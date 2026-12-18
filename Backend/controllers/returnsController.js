'use strict';
/**
 * Sales returns (credit notes) and customer advance receipts.
 */
const models = require('../models');
const { Op } = require('sequelize');
const { responseHandler, Logger } = require('../utils');
const { round2, addStock } = require('../utils/billing');

const REFUND_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Credit Note'];
const RECEIPT_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];

const userIdOf = (req) => (req.user && (req.user.employee_id || req.user.id)) || null;
const fail = (res, statusCode, message) =>
  responseHandler(res, { data: null, status: 'error', message, statusCode, error: message });
const done = (res, data, message) =>
  responseHandler(res, { data, status: 'success', message, statusCode: 200, error: null });

/** Next running number such as CN-0007, read inside the caller's transaction. */
async function nextNumber(Model, pk, field, prefix, transaction) {
  const last = await Model.findOne({ order: [[pk, 'DESC']], attributes: [field], transaction, lock: transaction.LOCK.UPDATE });
  const n = last ? parseInt(String(last[field]).replace(/\D/g, ''), 10) || 0 : 0;
  return `${prefix}-${String(n + 1).padStart(4, '0')}`;
}

/** Quantity already returned per sale line. */
async function returnedBySaleItem(saleId, transaction) {
  const rows = await models.SaleReturnItem.findAll({
    include: [{ model: models.SaleReturn, attributes: [], where: { sale_id: saleId } }],
    attributes: ['sale_item_id', [models.sequelize.fn('SUM', models.sequelize.col('quantity')), 'qty']],
    group: ['sale_item_id'],
    raw: true,
    transaction,
  });
  return new Map(rows.map((r) => [r.sale_item_id, parseInt(r.qty, 10) || 0]));
}

// ---------------------------------------------------------------- returns

/** GET /returns?from&to  — list of credit notes */
const listReturns = async (req, res) => {
  try {
    const where = {};
    if (req.query.from || req.query.to) {
      where.return_date = {};
      if (req.query.from) where.return_date[Op.gte] = new Date(`${req.query.from}T00:00:00`);
      if (req.query.to) where.return_date[Op.lte] = new Date(`${req.query.to}T23:59:59`);
    }
    const rows = await models.SaleReturn.findAll({
      where,
      include: [
        { model: models.Customer, attributes: ['customer_id', 'name', 'phone'] },
        { model: models.Sale, attributes: ['sale_id', 'invoice_id', 'sale_date'] },
        { model: models.SaleReturnItem, as: 'Items' },
      ],
      order: [['return_id', 'DESC']],
    });
    return done(res, rows, 'Returns fetched');
  } catch (error) {
    Logger.error(`listReturns: ${error.message}`);
    return fail(res, 500, 'Could not load returns');
  }
};

/** GET /returns/sale/:saleId — the bill's lines with how many pieces can still be returned */
const getReturnableLines = async (req, res) => {
  try {
    const saleId = parseInt(req.params.saleId, 10);
    const sale = await models.Sale.findByPk(saleId, {
      include: [
        { model: models.SaleItems },
        { model: models.Customer, attributes: ['customer_id', 'name', 'phone'] },
      ],
    });
    if (!sale) return fail(res, 404, 'Invoice not found');
    const returned = await returnedBySaleItem(saleId);
    const productIds = sale.SaleItems.map((i) => i.product_id);
    const products = await models.Product.findAll({
      where: { product_id: productIds },
      attributes: ['product_id', 'product_name', 'product_code'],
      paranoid: false,
    });
    const names = new Map(products.map((p) => [p.product_id, p]));
    const lines = sale.SaleItems.map((i) => {
      const sold = parseInt(i.quantity, 10) || 0;
      const back = returned.get(i.sale_item_id) || 0;
      return {
        sale_item_id: i.sale_item_id,
        product_id: i.product_id,
        product_name: names.get(i.product_id)?.product_name || `Product ${i.product_id}`,
        product_code: names.get(i.product_id)?.product_code || '',
        huid: i.huid,
        weight: i.weight,
        sold_quantity: sold,
        returned_quantity: back,
        returnable_quantity: Math.max(0, sold - back),
        unit_price: round2((parseFloat(i.item_price) || 0) / (sold || 1)),
        unit_gst: round2(parseFloat(i.gst_amount) || 0),
      };
    });
    return done(res, { sale, lines }, 'Returnable lines');
  } catch (error) {
    Logger.error(`getReturnableLines: ${error.message}`);
    return fail(res, 500, 'Could not load the invoice');
  }
};

/**
 * POST /returns  body: { sale_id, items: [{ sale_item_id, quantity }], reason, refund_mode, refund_reference }
 * Puts the pieces back into stock and issues a credit note.
 */
const createReturn = async (req, res) => {
  const { sale_id, items, reason, refund_mode = 'Cash', refund_reference } = req.body || {};
  if (!sale_id || !Array.isArray(items) || !items.length) return fail(res, 400, 'Choose the invoice and the items being returned');
  if (!REFUND_MODES.includes(refund_mode)) return fail(res, 400, 'Invalid refund mode');

  const transaction = await models.sequelize.transaction();
  try {
    const sale = await models.Sale.findByPk(sale_id, { include: [{ model: models.SaleItems }], transaction });
    if (!sale) {
      await transaction.rollback();
      return fail(res, 404, 'Invoice not found');
    }
    if (sale.status === 'Cancelled') {
      await transaction.rollback();
      return fail(res, 400, 'This invoice is cancelled; nothing can be returned against it');
    }

    const returned = await returnedBySaleItem(sale.sale_id, transaction);
    const byId = new Map(sale.SaleItems.map((i) => [i.sale_item_id, i]));
    const lines = [];
    for (const req_line of items) {
      const qty = parseInt(req_line.quantity, 10) || 0;
      if (qty <= 0) continue;
      const line = byId.get(parseInt(req_line.sale_item_id, 10));
      if (!line) {
        await transaction.rollback();
        return fail(res, 400, 'A returned item is not on this invoice');
      }
      const sold = parseInt(line.quantity, 10) || 0;
      const left = sold - (returned.get(line.sale_item_id) || 0);
      if (qty > left) {
        await transaction.rollback();
        return fail(res, 400, `Only ${left} piece(s) of one item can still be returned`);
      }
      const amount = round2(((parseFloat(line.item_price) || 0) / (sold || 1)) * qty);
      const gst = round2((parseFloat(line.gst_amount) || 0) * qty);
      lines.push({ line, qty, amount, gst });
    }
    if (!lines.length) {
      await transaction.rollback();
      return fail(res, 400, 'Enter how many pieces are being returned');
    }

    const userId = userIdOf(req);
    const total = round2(lines.reduce((t, l) => t + l.amount, 0));
    const gstTotal = round2(lines.reduce((t, l) => t + l.gst, 0));
    const ret = await models.SaleReturn.create({
      credit_note_number: await nextNumber(models.SaleReturn, 'return_id', 'credit_note_number', 'CN', transaction),
      sale_id: sale.sale_id,
      store_id: sale.store_id,
      customer_id: sale.customer_id,
      return_date: new Date(),
      reason: reason ? String(reason).slice(0, 1000) : null,
      taxable_amount: round2(total - gstTotal),
      gst_amount: gstTotal,
      total_amount: total,
      refund_mode,
      refund_reference: refund_reference ? String(refund_reference).slice(0, 100) : null,
      created_by: userId,
    }, { transaction });

    for (const l of lines) {
      await models.SaleReturnItem.create({
        return_id: ret.return_id,
        sale_item_id: l.line.sale_item_id,
        product_id: l.line.product_id,
        quantity: l.qty,
        weight: round2(((parseFloat(l.line.weight) || 0) / ((parseInt(l.line.quantity, 10) || 1))) * l.qty),
        gst_amount: l.gst,
        amount: l.amount,
      }, { transaction });
      await addStock({ store_id: sale.store_id, product_id: l.line.product_id, quantity: l.qty, user_id: userId }, transaction);
      // a returned tagged piece is back on the shelf
      if (l.line.piece_id) await require('../utils/pieces').releasePieces(sale.sale_id, transaction, [l.line.piece_id]);
    }

    // Returned value no longer earns points
    await require('../utils/loyalty').addPoints({
      customer_id: sale.customer_id,
      points: -require('../utils/loyalty').pointsFor(total),
      reason: 'Items returned',
      reference_type: 'Return',
      reference_id: ret.return_id,
      user_id: userId,
    }, transaction);

    await transaction.commit();
    const full = await models.SaleReturn.findByPk(ret.return_id, {
      include: [{ model: models.SaleReturnItem, as: 'Items' }, { model: models.Customer, attributes: ['name', 'phone'] }],
    });
    return done(res, full, `Credit note ${ret.credit_note_number} created`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`createReturn: ${error.message}`, { stack: error.stack });
    return fail(res, error.statusCode || 500, error.statusCode ? error.message : 'Could not save the return');
  }
};

// ---------------------------------------------------------------- advances

/** GET /returns/advances?status=Open */
const listAdvances = async (req, res) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.customer_id) where.customer_id = req.query.customer_id;
    const rows = await models.AdvanceReceipt.findAll({
      where,
      include: [
        { model: models.Customer, attributes: ['customer_id', 'name', 'phone'] },
        { model: models.Category, attributes: ['category_id', 'category_name'] },
      ],
      order: [['receipt_id', 'DESC']],
    });
    return done(res, rows, 'Advances fetched');
  } catch (error) {
    Logger.error(`listAdvances: ${error.message}`);
    return fail(res, 500, 'Could not load advances');
  }
};

/** POST /returns/advances  body: { customer_id, store_id, amount, payment_mode, reference_no, category_id, booked_rate, purpose, notes } */
const createAdvance = async (req, res) => {
  const b = req.body || {};
  const amount = round2(b.amount);
  if (!b.customer_id || !b.store_id) return fail(res, 400, 'Choose the customer and store');
  if (!(amount > 0)) return fail(res, 400, 'Enter the amount received');
  if (!RECEIPT_MODES.includes(b.payment_mode)) return fail(res, 400, 'Choose how the money was received');
  if (b.payment_mode === 'Cash' && amount >= 200000) {
    return fail(res, 400, 'Cash of Rs 2,00,000 or more cannot be accepted in one receipt (Income-tax Sec. 269ST)');
  }
  const transaction = await models.sequelize.transaction();
  try {
    const row = await models.AdvanceReceipt.create({
      receipt_number: await nextNumber(models.AdvanceReceipt, 'receipt_id', 'receipt_number', 'ADV', transaction),
      store_id: b.store_id,
      customer_id: b.customer_id,
      receipt_date: b.receipt_date ? new Date(b.receipt_date) : new Date(),
      amount,
      payment_mode: b.payment_mode,
      reference_no: b.reference_no || null,
      category_id: b.category_id || null,
      booked_rate: b.booked_rate ? round2(b.booked_rate) : null,
      purpose: b.purpose ? String(b.purpose).slice(0, 200) : null,
      notes: b.notes || null,
      created_by: userIdOf(req),
    }, { transaction });
    await transaction.commit();
    return done(res, row, `Advance receipt ${row.receipt_number} saved`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`createAdvance: ${error.message}`);
    return fail(res, 500, 'Could not save the advance');
  }
};

/** POST /returns/advances/:id/close  body: { action: 'adjust' | 'refund', sale_id?, notes? } */
const closeAdvance = async (req, res) => {
  try {
    const row = await models.AdvanceReceipt.findByPk(req.params.id);
    if (!row) return fail(res, 404, 'Advance not found');
    if (row.status !== 'Open') return fail(res, 400, `This advance is already ${row.status.toLowerCase()}`);
    const { action, sale_id, notes } = req.body || {};
    if (action === 'adjust') {
      const sale = sale_id ? await models.Sale.findByPk(sale_id) : null;
      if (!sale) return fail(res, 400, 'Choose the invoice this advance was adjusted against');
      if (sale.customer_id !== row.customer_id) return fail(res, 400, 'That invoice belongs to a different customer');
      await row.update({ status: 'Adjusted', adjusted_sale_id: sale.sale_id, closed_at: new Date(), notes: notes || row.notes, updated_at: new Date() });
    } else if (action === 'refund') {
      await row.update({ status: 'Refunded', closed_at: new Date(), notes: notes || row.notes, updated_at: new Date() });
    } else {
      return fail(res, 400, 'Unknown action');
    }
    return done(res, row, `Advance ${row.receipt_number} ${row.status.toLowerCase()}`);
  } catch (error) {
    Logger.error(`closeAdvance: ${error.message}`);
    return fail(res, 500, 'Could not update the advance');
  }
};

module.exports = {
  nextNumber,
  listReturns,
  getReturnableLines,
  createReturn,
  listAdvances,
  createAdvance,
  closeAdvance,
};

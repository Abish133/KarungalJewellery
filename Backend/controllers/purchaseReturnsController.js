'use strict';
/**
 * Purchase returns and debit notes.
 * Returned pieces leave stock; the debit note first reduces what is still owed to the vendor
 * on that purchase, and anything beyond that is recorded as a refund due from the vendor.
 */
const models = require('../models');
const { Logger } = require('../utils');
const { round2, removeStock } = require('../utils/billing');
const { nextNumber } = require('./returnsController');
const { userIdOf, fail, done } = require('./stockOpsController');

/** Quantity already returned per purchase line. */
async function returnedByLine(purchaseId, transaction) {
  const rows = await models.PurchaseReturnItem.findAll({
    include: [{ model: models.PurchaseReturn, attributes: [], where: { purchase_id: purchaseId } }],
    attributes: ['purchase_item_id', [models.sequelize.fn('SUM', models.sequelize.col('quantity')), 'qty']],
    group: ['purchase_item_id'],
    raw: true,
    transaction,
  });
  return new Map(rows.map((r) => [r.purchase_item_id, parseInt(r.qty, 10) || 0]));
}

const hasReturns = async (purchaseId, transaction) =>
  (await models.PurchaseReturn.count({ where: { purchase_id: purchaseId }, transaction })) > 0;

/** GET /purchase-returns */
const listReturns = async (req, res) => {
  try {
    const rows = await models.PurchaseReturn.findAll({
      include: [
        { model: models.Vendor, attributes: ['vendor_id', 'name', 'phone'] },
        { model: models.Purchase, attributes: ['purchase_id', 'purchase_date', 'final_amount'] },
        { model: models.PurchaseReturnItem, as: 'Items' },
      ],
      order: [['return_id', 'DESC']],
      limit: 500,
    });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listPurchaseReturns: ${error.message}`);
    return fail(res, 500, 'Could not load purchase returns');
  }
};

/** GET /purchase-returns/purchase/:purchaseId — lines with what can still be returned */
const returnableLines = async (req, res) => {
  try {
    const purchase = await models.Purchase.findByPk(req.params.purchaseId, {
      include: [{ model: models.purchase_item, as: 'PurchaseItems' }, { model: models.Vendor, attributes: ['vendor_id', 'name', 'phone'] }],
    });
    if (!purchase) return fail(res, 404, 'Purchase not found');
    const returned = await returnedByLine(purchase.purchase_id);
    const lines = (purchase.PurchaseItems || []).map((l) => {
      const qty = parseInt(l.quantity, 10) || 0;
      const perPiece = qty ? round2(parseFloat(l.item_price) / qty) : 0;
      return {
        purchase_item_id: l.purchase_item_id,
        product_id: l.product_id,
        description: l.item_description,
        hsn_code: l.hsn_code,
        weight: parseFloat(l.weight) || 0,
        purity_percentage: parseFloat(l.purity_percentage) || 0,
        quantity: qty,
        returned: returned.get(l.purchase_item_id) || 0,
        returnable: Math.max(0, qty - (returned.get(l.purchase_item_id) || 0)),
        per_piece_amount: perPiece,
        per_piece_gst: round2(l.gst_amount),
      };
    });
    return done(res, { purchase, lines });
  } catch (error) {
    Logger.error(`returnablePurchaseLines: ${error.message}`);
    return fail(res, 500, 'Could not load the purchase');
  }
};

/** POST /purchase-returns  body: { purchase_id, reason, lines: [{ purchase_item_id, quantity }] } */
const createReturn = async (req, res) => {
  const { purchase_id, reason, lines } = req.body || {};
  if (!purchase_id || !Array.isArray(lines) || !lines.length) return fail(res, 400, 'Choose the purchase and the items going back');
  const transaction = await models.sequelize.transaction();
  try {
    const purchase = await models.Purchase.findByPk(purchase_id, {
      include: [{ model: models.purchase_item, as: 'PurchaseItems' }],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!purchase) {
      await transaction.rollback();
      return fail(res, 404, 'Purchase not found');
    }
    const byId = new Map((purchase.PurchaseItems || []).map((l) => [l.purchase_item_id, l]));
    const returned = await returnedByLine(purchase.purchase_id, transaction);

    const items = [];
    for (const req_ of lines) {
      const qty = parseInt(req_.quantity, 10) || 0;
      if (qty <= 0) continue;
      const line = byId.get(Number(req_.purchase_item_id));
      if (!line) {
        await transaction.rollback();
        return fail(res, 400, 'An item does not belong to this purchase');
      }
      const lineQty = parseInt(line.quantity, 10) || 0;
      const left = lineQty - (returned.get(line.purchase_item_id) || 0);
      if (qty > left) {
        await transaction.rollback();
        return fail(res, 400, `Only ${left} piece(s) of "${line.item_description || 'item'}" can still be returned`);
      }
      const perPiece = lineQty ? parseFloat(line.item_price) / lineQty : 0;
      const amount = round2(perPiece * qty);
      const gst = round2((parseFloat(line.gst_amount) || 0) * qty);
      items.push({
        purchase_item_id: line.purchase_item_id,
        product_id: line.product_id || null,
        description: line.item_description || null,
        quantity: qty,
        weight: Math.round((parseFloat(line.weight) || 0) * (qty / (lineQty || 1)) * 1000) / 1000,
        taxable_amount: round2(amount - gst),
        gst_amount: gst,
        amount,
      });
      if (line.product_id) {
        await removeStock({ store_id: purchase.store_id, product_id: line.product_id, quantity: qty }, transaction);
      }
    }
    if (!items.length) {
      await transaction.rollback();
      return fail(res, 400, 'Enter how many pieces go back');
    }

    const total = round2(items.reduce((t, i) => t + i.amount, 0));
    const number = await nextNumber(models.PurchaseReturn, 'return_id', 'debit_note_number', 'DN', transaction);

    // Reduce what we still owe on this purchase
    let adjusted = 0;
    const credit = await models.CreditLedger.findOne({
      where: { reference_type: 'Purchase', reference_id: purchase.purchase_id, parent_credit_id: null, is_deleted: false },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const open = credit ? parseFloat(credit.balance_amount) || 0 : 0;
    if (open > 0) {
      adjusted = round2(Math.min(open, total));
      await models.CreditLedger.create({
        store_id: credit.store_id,
        reference_type: credit.reference_type,
        reference_id: credit.reference_id,
        vendor_id: credit.vendor_id,
        parent_credit_id: credit.credit_id,
        due_amount: 0,
        paid_amount: adjusted,
        balance_amount: 0,
        payment_date: new Date(),
        payment_mode: null,
        payment_reference: number,
        notes: `Debit note ${number}${reason ? ` — ${String(reason).slice(0, 200)}` : ''}`,
        created_by: userIdOf(req),
        updated_by: userIdOf(req),
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false,
      }, { transaction });
      await credit.update({ balance_amount: round2(open - adjusted), updated_at: new Date(), updated_by: userIdOf(req) }, { transaction });
    }

    const ret = await models.PurchaseReturn.create({
      debit_note_number: number,
      purchase_id: purchase.purchase_id,
      vendor_id: purchase.vendor_id,
      store_id: purchase.store_id,
      return_date: new Date(),
      reason: reason ? String(reason).slice(0, 255) : null,
      taxable_amount: round2(items.reduce((t, i) => t + i.taxable_amount, 0)),
      gst_amount: round2(items.reduce((t, i) => t + i.gst_amount, 0)),
      total_amount: total,
      adjusted_amount: adjusted,
      refund_due: round2(total - adjusted),
      created_by: userIdOf(req),
    }, { transaction });
    await models.PurchaseReturnItem.bulkCreate(items.map((i) => ({ ...i, return_id: ret.return_id })), { transaction });
    await transaction.commit();

    const full = await models.PurchaseReturn.findByPk(ret.return_id, {
      include: [{ model: models.PurchaseReturnItem, as: 'Items' }, { model: models.Vendor, attributes: ['vendor_id', 'name', 'phone'] }],
    });
    const parts = [`Debit note ${number} for Rs ${total}`];
    if (adjusted) parts.push(`Rs ${adjusted} taken off the vendor balance`);
    if (total - adjusted > 0.009) parts.push(`Rs ${round2(total - adjusted)} to be refunded by the vendor`);
    return done(res, full, parts.join(' · '));
  } catch (error) {
    await transaction.rollback();
    if (error.statusCode) return fail(res, error.statusCode, error.message);
    Logger.error(`createPurchaseReturn: ${error.message}`);
    return fail(res, 500, 'Could not save the purchase return');
  }
};

module.exports = { listReturns, returnableLines, createReturn, hasReturns };

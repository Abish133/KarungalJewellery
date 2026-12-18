'use strict';
/**
 * Stock detail and old gold:
 *  - piece tags (one barcode per physical piece)
 *  - diamonds / gemstones on products
 *  - melting / refining of old gold
 *  - buy-back of jewellery the shop sold earlier
 */
const { Op } = require('sequelize');
const models = require('../models');
const { Logger } = require('../utils');
const { round2, addStock } = require('../utils/billing');
const { nextNumber } = require('./returnsController');
const { userIdOf, fail, done } = require('./stockOpsController');

const grams = (n) => Math.round((Number(n) || 0) * 1000) / 1000;
const PAY_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];
const CARAT_TO_GRAM = 0.2;

// ================================================================ piece tags
/** GET /stockdetail/pieces?product_id=&status=&store_id= */
const listPieces = async (req, res) => {
  try {
    const where = {};
    if (req.query.product_id) where.product_id = req.query.product_id;
    if (req.query.status) where.status = req.query.status;
    if (req.query.store_id) where.store_id = req.query.store_id;
    const rows = await models.ProductPiece.findAll({
      where,
      include: [{ model: models.Product, attributes: ['product_id', 'product_code', 'product_name', 'purity_percentage', 'category_id', 'hsn_code'] }],
      order: [['piece_id', 'DESC']],
      limit: 5000,
    });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listPieces: ${error.message}`);
    return fail(res, 500, 'Could not load tags');
  }
};

/**
 * POST /stockdetail/pieces/generate  body: { product_id, store_id, count?, weights?: [g, g, …] }
 * Creates one tag per untagged piece in stock (or `count` tags). Codes: <product code>-<n>.
 */
const generatePieces = async (req, res) => {
  const { product_id, store_id } = req.body || {};
  if (!product_id || !store_id) return fail(res, 400, 'Choose the product and store');
  const transaction = await models.sequelize.transaction();
  try {
    const product = await models.Product.findByPk(product_id, { transaction });
    if (!product) {
      await transaction.rollback();
      return fail(res, 404, 'Product not found');
    }
    const inStock = (await models.Inventory.sum('available_quantity', { where: { product_id, store_id, is_deleted: false }, transaction })) || 0;
    const tagged = await models.ProductPiece.count({ where: { product_id, store_id, status: 'In Stock' }, transaction });
    const weights = Array.isArray(req.body.weights) ? req.body.weights.map((w) => grams(w)).filter((w) => w > 0) : [];
    const count = parseInt(req.body.count, 10) || weights.length || Math.max(0, inStock - tagged);
    if (count <= 0) {
      await transaction.rollback();
      return fail(res, 400, `All ${inStock} piece(s) in stock already have tags`);
    }
    if (count > 500) {
      await transaction.rollback();
      return fail(res, 400, 'At most 500 tags at a time');
    }
    const base = String(product.product_code || `P${product.product_id}`).replace(/\s+/g, '').slice(0, 22).toUpperCase();
    const existing = await models.ProductPiece.findAll({ where: { tag_code: { [Op.like]: `${base}-%` } }, attributes: ['tag_code'], transaction });
    let n = existing.reduce((mx, p) => Math.max(mx, parseInt(p.tag_code.slice(base.length + 1), 10) || 0), 0);
    const stoneWeight = grams(product.stone_weight);
    const rows = [];
    for (let i = 0; i < count; i += 1) {
      n += 1;
      const gross = weights[i] || grams(product.weight);
      rows.push({
        tag_code: `${base}-${String(n).padStart(3, '0')}`,
        product_id: product.product_id,
        store_id,
        gross_weight: gross,
        stone_weight: stoneWeight,
        net_weight: grams(Math.max(0, gross - stoneWeight)),
        // a product's HUID belongs to a single piece
        huid: count === 1 && tagged === 0 ? product.huid || null : null,
        status: 'In Stock',
        created_by: userIdOf(req),
      });
    }
    const created = await models.ProductPiece.bulkCreate(rows, { transaction });
    await transaction.commit();
    return done(res, created, `${created.length} tag(s) created`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`generatePieces: ${error.message}`);
    return fail(res, 500, 'Could not create tags');
  }
};

/** PUT /stockdetail/pieces/:id  body: { gross_weight, stone_weight, huid, status } */
const updatePiece = async (req, res) => {
  try {
    const piece = await models.ProductPiece.findByPk(req.params.id);
    if (!piece) return fail(res, 404, 'Tag not found');
    const b = req.body || {};
    const fields = { updated_at: new Date() };
    if (b.gross_weight !== undefined) fields.gross_weight = grams(b.gross_weight);
    if (b.stone_weight !== undefined) fields.stone_weight = grams(b.stone_weight);
    fields.net_weight = grams(Math.max(0, (fields.gross_weight ?? piece.gross_weight) - (fields.stone_weight ?? piece.stone_weight)));
    if (b.huid !== undefined) {
      const huid = String(b.huid || '').toUpperCase().trim();
      if (huid && !/^[A-Z0-9]{6}$/.test(huid)) return fail(res, 400, 'HUID is 6 letters / digits');
      fields.huid = huid || null;
    }
    if (b.status !== undefined) {
      if (!['In Stock', 'Removed'].includes(b.status)) return fail(res, 400, 'A tag can only be marked In Stock or Removed here');
      if (piece.status === 'Sold') return fail(res, 400, 'This piece was sold; cancel or return the bill instead');
      fields.status = b.status;
    }
    await piece.update(fields);
    return done(res, piece, 'Tag updated');
  } catch (error) {
    Logger.error(`updatePiece: ${error.message}`);
    return fail(res, 500, 'Could not update the tag');
  }
};

/** GET /stockdetail/pieces/lookup/:code — what a scanned piece tag is */
const lookupPiece = async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const piece = await models.ProductPiece.findOne({
      where: { tag_code: code },
      include: [{ model: models.Product }],
    });
    if (!piece) return fail(res, 404, 'Tag not found');
    return done(res, piece);
  } catch (error) {
    Logger.error(`lookupPiece: ${error.message}`);
    return fail(res, 500, 'Could not look up the tag');
  }
};

// ================================================================ stones
/** GET /stockdetail/stones?product_ids=1,2,3 */
const listStones = async (req, res) => {
  try {
    const ids = String(req.query.product_ids || '').split(',').map((x) => parseInt(x, 10)).filter(Boolean);
    if (!ids.length) return done(res, []);
    const rows = await models.ProductStone.findAll({ where: { product_id: ids.slice(0, 500) }, order: [['stone_id', 'ASC']] });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listStones: ${error.message}`);
    return fail(res, 500, 'Could not load stones');
  }
};

/**
 * PUT /stockdetail/stones/:productId  body: { stones: [...], update_product: true }
 * Replaces the product's stone list. With update_product the product's stone weight (grams)
 * and stone charges are set from the list, so bills price the stones.
 */
const saveStones = async (req, res) => {
  const list = Array.isArray(req.body?.stones) ? req.body.stones : null;
  if (!list) return fail(res, 400, 'Send the stone list');
  const transaction = await models.sequelize.transaction();
  try {
    const product = await models.Product.findByPk(req.params.productId, { transaction });
    if (!product) {
      await transaction.rollback();
      return fail(res, 404, 'Product not found');
    }
    const clean = [];
    for (const s of list.slice(0, 100)) {
      const type = String(s.stone_type || '').trim().slice(0, 40);
      if (!type) continue;
      const carat = Math.max(0, Number(s.carat_weight) || 0);
      const rate = Math.max(0, Number(s.rate_per_carat) || 0);
      const value = s.value !== undefined && s.value !== '' && Number(s.value) > 0 ? round2(s.value) : round2(carat * rate);
      clean.push({
        product_id: product.product_id,
        stone_type: type,
        shape: s.shape ? String(s.shape).slice(0, 30) : null,
        pieces: Math.max(1, parseInt(s.pieces, 10) || 1),
        carat_weight: Math.round(carat * 1000) / 1000,
        color: s.color ? String(s.color).slice(0, 20) : null,
        clarity: s.clarity ? String(s.clarity).slice(0, 20) : null,
        cut: s.cut ? String(s.cut).slice(0, 20) : null,
        certificate_lab: s.certificate_lab ? String(s.certificate_lab).slice(0, 30) : null,
        certificate_no: s.certificate_no ? String(s.certificate_no).slice(0, 60) : null,
        rate_per_carat: rate,
        value,
      });
    }
    await models.ProductStone.destroy({ where: { product_id: product.product_id }, transaction });
    const saved = clean.length ? await models.ProductStone.bulkCreate(clean, { transaction }) : [];
    const totals = {
      carats: Math.round(clean.reduce((t, s) => t + s.carat_weight, 0) * 1000) / 1000,
      grams: grams(clean.reduce((t, s) => t + s.carat_weight * CARAT_TO_GRAM, 0)),
      value: round2(clean.reduce((t, s) => t + s.value, 0)),
    };
    if (req.body.update_product) {
      await product.update({ stone_weight: totals.grams, stone_charges: totals.value }, { transaction, hooks: false });
    }
    await transaction.commit();
    return done(res, { stones: saved, totals }, `${saved.length} stone line(s) saved`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`saveStones: ${error.message}`);
    return fail(res, 500, 'Could not save stones');
  }
};

// ================================================================ melting / refining
const fineOf = (weight, purity) => grams((Number(weight) || 0) * (Number(purity) || 0) / 100);

/** GET /stockdetail/oldgold — old gold not yet melted */
const listOldGold = async (req, res) => {
  try {
    const where = { melt_batch_id: null };
    if (req.query.store_id) where.store_id = req.query.store_id;
    const rows = await models.ExchangeProduct.findAll({
      where,
      include: [
        { model: models.Customer, attributes: ['customer_id', 'name', 'phone'] },
        { model: models.Category, attributes: ['category_id', 'category_name'] },
      ],
      order: [['exchange_id', 'DESC']],
      limit: 2000,
    });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listOldGold: ${error.message}`);
    return fail(res, 500, 'Could not load old gold');
  }
};

/** PUT /stockdetail/oldgold/:id  body: { purity_percentage } — set the tested purity of an old-gold item */
const setOldGoldPurity = async (req, res) => {
  try {
    const item = await models.ExchangeProduct.findByPk(req.params.id);
    if (!item) return fail(res, 404, 'Not found');
    if (item.melt_batch_id) return fail(res, 400, 'Already sent for melting');
    const p = Number(req.body?.purity_percentage);
    if (!(p > 0 && p <= 100)) return fail(res, 400, 'Purity must be between 0 and 100');
    await item.update({ purity_percentage: p });
    return done(res, item, 'Purity saved');
  } catch (error) {
    Logger.error(`setOldGoldPurity: ${error.message}`);
    return fail(res, 500, 'Could not save');
  }
};

/** GET /stockdetail/melting */
const listBatches = async (req, res) => {
  try {
    const rows = await models.MeltBatch.findAll({
      include: [
        { model: models.Karigar, attributes: ['karigar_id', 'name'] },
        { model: models.ExchangeProduct, as: 'Items', attributes: ['exchange_id', 'exchange_product_name', 'weight', 'purity_percentage', 'source'] },
      ],
      order: [['batch_id', 'DESC']],
      limit: 500,
    });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listBatches: ${error.message}`);
    return fail(res, 500, 'Could not load melting batches');
  }
};

/** POST /stockdetail/melting  body: { store_id, exchange_ids: [], refiner_name, karigar_id, notes } */
const createBatch = async (req, res) => {
  const b = req.body || {};
  const ids = (Array.isArray(b.exchange_ids) ? b.exchange_ids : []).map((x) => parseInt(x, 10)).filter(Boolean);
  if (!b.store_id || !ids.length) return fail(res, 400, 'Choose the old gold to melt');
  if (!b.refiner_name && !b.karigar_id) return fail(res, 400, 'Who is melting it? Enter the refiner or choose a karigar');
  const transaction = await models.sequelize.transaction();
  try {
    const items = await models.ExchangeProduct.findAll({ where: { exchange_id: ids, melt_batch_id: null }, transaction, lock: transaction.LOCK.UPDATE });
    if (items.length !== ids.length) {
      await transaction.rollback();
      return fail(res, 400, 'Some items were already sent for melting');
    }
    const batch = await models.MeltBatch.create({
      batch_number: await nextNumber(models.MeltBatch, 'batch_id', 'batch_number', 'MLT', transaction),
      store_id: b.store_id,
      refiner_name: b.refiner_name ? String(b.refiner_name).slice(0, 120) : null,
      karigar_id: b.karigar_id || null,
      status: 'Sent',
      sent_at: new Date(),
      gross_weight: grams(items.reduce((t, i) => t + (Number(i.weight) || 0), 0)),
      expected_fine_weight: grams(items.reduce((t, i) => t + fineOf(i.weight, i.purity_percentage), 0)),
      notes: b.notes ? String(b.notes).slice(0, 2000) : null,
      created_by: userIdOf(req),
    }, { transaction });
    await models.ExchangeProduct.update({ melt_batch_id: batch.batch_id }, { where: { exchange_id: ids }, transaction });
    await transaction.commit();
    const unknown = items.filter((i) => !(Number(i.purity_percentage) > 0)).length;
    return done(res, batch, `${batch.batch_number} sent · ${batch.gross_weight} g${unknown ? ` (${unknown} item(s) without purity)` : ''}`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`createBatch: ${error.message}`);
    return fail(res, 500, 'Could not create the melting batch');
  }
};

/** POST /stockdetail/melting/:id/receive  body: { received_fine_weight, received_purity, charges, notes } */
const receiveBatch = async (req, res) => {
  try {
    const batch = await models.MeltBatch.findByPk(req.params.id);
    if (!batch) return fail(res, 404, 'Batch not found');
    if (batch.status !== 'Sent') return fail(res, 400, 'Already received');
    const fine = grams(req.body?.received_fine_weight);
    if (!(fine > 0)) return fail(res, 400, 'Enter the fine gold received');
    const expected = Number(batch.expected_fine_weight) || 0;
    await batch.update({
      status: 'Received',
      received_at: new Date(),
      received_fine_weight: fine,
      received_purity: Number(req.body?.received_purity) || null,
      charges: round2(req.body?.charges),
      loss_weight: expected > 0 ? grams(expected - fine) : 0,
      notes: req.body?.notes ? [batch.notes, String(req.body.notes).slice(0, 1000)].filter(Boolean).join('\n') : batch.notes,
      updated_at: new Date(),
    });
    return done(res, batch, `${batch.batch_number} received: ${fine} g fine${expected ? ` (expected ${expected} g)` : ''}`);
  } catch (error) {
    Logger.error(`receiveBatch: ${error.message}`);
    return fail(res, 500, 'Could not receive the batch');
  }
};

// ================================================================ buy-back
/** Quantity per sale line already returned or bought back. */
async function usedQty(saleItemIds, transaction) {
  if (!saleItemIds.length) return new Map();
  const [returned, bought] = await Promise.all([
    models.SaleReturnItem.findAll({
      where: { sale_item_id: saleItemIds },
      attributes: ['sale_item_id', [models.sequelize.fn('SUM', models.sequelize.col('quantity')), 'qty']],
      group: ['sale_item_id'], raw: true, transaction,
    }),
    models.Buyback.findAll({
      where: { sale_item_id: saleItemIds },
      attributes: ['sale_item_id', [models.sequelize.fn('SUM', models.sequelize.col('quantity')), 'qty']],
      group: ['sale_item_id'], raw: true, transaction,
    }),
  ]);
  const m = new Map();
  for (const r of [...returned, ...bought]) m.set(r.sale_item_id, (m.get(r.sale_item_id) || 0) + (parseInt(r.qty, 10) || 0));
  return m;
}

/** GET /stockdetail/buybacks */
const listBuybacks = async (req, res) => {
  try {
    const rows = await models.Buyback.findAll({
      include: [
        { model: models.Customer, attributes: ['customer_id', 'name', 'phone'] },
        { model: models.Sale, attributes: ['sale_id', 'invoice_id', 'sale_date'] },
      ],
      order: [['buyback_id', 'DESC']],
      limit: 1000,
    });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listBuybacks: ${error.message}`);
    return fail(res, 500, 'Could not load buy-backs');
  }
};

/** GET /stockdetail/buybacks/lines?customer_id= — pieces this customer bought that can come back */
const buybackLines = async (req, res) => {
  try {
    if (!req.query.customer_id) return fail(res, 400, 'Choose the customer');
    const sales = await models.Sale.findAll({
      where: { customer_id: req.query.customer_id, status: { [Op.ne]: 'Cancelled' } },
      include: [{ model: models.SaleItems, include: [{ model: models.Product, attributes: ['product_id', 'product_name', 'product_code', 'category_id'] }] }],
      order: [['sale_id', 'DESC']],
    });
    const items = sales.flatMap((s) => (s.SaleItems || []).map((it) => ({ s, it })));
    const used = await usedQty(items.map(({ it }) => it.sale_item_id));
    const lines = items.map(({ s, it }) => {
      const qty = parseInt(it.quantity, 10) || 0;
      return {
        sale_id: s.sale_id,
        invoice_id: s.invoice_id,
        sale_date: s.sale_date,
        sale_item_id: it.sale_item_id,
        product_id: it.product_id,
        category_id: it.Product?.category_id,
        description: it.Product?.product_name || 'Item',
        huid: it.huid,
        weight: Number(it.weight) || 0,
        stone_weight: Number(it.stone_weight) || 0,
        purity_percentage: Number(it.purity_percentage) || 0,
        price_per_piece: qty ? round2(Number(it.item_price) / qty) : 0,
        quantity: qty,
        available: Math.max(0, qty - (used.get(it.sale_item_id) || 0)),
      };
    }).filter((l) => l.available > 0);
    return done(res, lines);
  } catch (error) {
    Logger.error(`buybackLines: ${error.message}`);
    return fail(res, 500, 'Could not load the customer\'s purchases');
  }
};

/**
 * POST /stockdetail/buybacks
 * body: { customer_id, store_id, sale_item_id?, description?, quantity, gross_weight?, purity_percentage?,
 *         rate_per_gram, deduction_percent, stone_value, payment_mode, payment_reference, disposition, notes }
 * Value = fine weight × rate × (1 − deduction %) + stone value. Nothing is charged as GST.
 */
const createBuyback = async (req, res) => {
  const b = req.body || {};
  if (!b.customer_id || !b.store_id) return fail(res, 400, 'Choose the customer');
  if (!PAY_MODES.includes(b.payment_mode)) return fail(res, 400, 'Choose how the customer is paid');
  if (!['Back to stock', 'Old gold'].includes(b.disposition)) return fail(res, 400, 'Choose what happens to the piece');
  const rate = Number(b.rate_per_gram) || 0;
  if (!(rate > 0)) return fail(res, 400, 'Enter today\'s rate');
  const deduction = Math.min(100, Math.max(0, Number(b.deduction_percent) || 0));
  const quantity = Math.max(1, parseInt(b.quantity, 10) || 1);

  const transaction = await models.sequelize.transaction();
  try {
    let line = null;
    let sale = null;
    if (b.sale_item_id) {
      line = await models.SaleItems.findByPk(b.sale_item_id, { include: [{ model: models.Product, attributes: ['product_name', 'category_id'] }], transaction });
      if (line) sale = await models.Sale.findByPk(line.sale_id, { transaction });
      if (!line || !sale || String(sale.customer_id) !== String(b.customer_id)) {
        await transaction.rollback();
        return fail(res, 400, 'That piece was not sold to this customer');
      }
      if (sale.status === 'Cancelled') {
        await transaction.rollback();
        return fail(res, 400, 'That bill was cancelled');
      }
      const used = (await usedQty([line.sale_item_id], transaction)).get(line.sale_item_id) || 0;
      if (quantity > (parseInt(line.quantity, 10) || 0) - used) {
        await transaction.rollback();
        return fail(res, 400, `Only ${(parseInt(line.quantity, 10) || 0) - used} piece(s) of this line can come back`);
      }
    } else if (b.disposition === 'Back to stock') {
      await transaction.rollback();
      return fail(res, 400, 'Only a piece sold by the shop can go back to stock');
    }

    const perPieceWeight = line ? Number(line.weight) || 0 : 0;
    const gross = grams(b.gross_weight !== undefined && b.gross_weight !== '' ? b.gross_weight : perPieceWeight * quantity);
    const stoneWeight = line ? grams((Number(line.stone_weight) || 0) * quantity) : 0;
    const purity = Number(b.purity_percentage) || (line ? Number(line.purity_percentage) : 0);
    if (!(gross > 0) || !(purity > 0)) {
      await transaction.rollback();
      return fail(res, 400, 'Enter the weight and purity');
    }
    const fine = fineOf(Math.max(0, gross - stoneWeight), purity);
    const stoneValue = round2(b.stone_value);
    const amount = round2(fine * rate * (1 - deduction / 100) + stoneValue);
    const number = await nextNumber(models.Buyback, 'buyback_id', 'buyback_number', 'BB', transaction);
    const description = (line?.Product?.product_name || b.description || 'Old jewellery').slice(0, 255);

    const row = await models.Buyback.create({
      buyback_number: number,
      store_id: b.store_id,
      customer_id: b.customer_id,
      sale_id: sale?.sale_id || null,
      sale_item_id: line?.sale_item_id || null,
      product_id: line?.product_id || null,
      description,
      quantity,
      gross_weight: gross,
      purity_percentage: purity,
      fine_weight: fine,
      rate_per_gram: rate,
      deduction_percent: deduction,
      stone_value: stoneValue,
      amount,
      original_price: line ? round2((Number(line.item_price) / (parseInt(line.quantity, 10) || 1)) * quantity) : 0,
      payment_mode: b.payment_mode,
      payment_reference: b.payment_reference ? String(b.payment_reference).slice(0, 60) : null,
      disposition: b.disposition,
      notes: b.notes ? String(b.notes).slice(0, 2000) : null,
      created_by: userIdOf(req),
    }, { transaction });

    if (b.disposition === 'Back to stock') {
      await addStock({ store_id: b.store_id, product_id: line.product_id, quantity, user_id: userIdOf(req) }, transaction);
      if (line.piece_id) {
        await models.ProductPiece.update({ status: 'In Stock', sale_id: null, updated_at: new Date() }, { where: { piece_id: line.piece_id }, transaction });
      }
    } else {
      await models.ExchangeProduct.create({
        store_id: b.store_id,
        customer_id: b.customer_id,
        exchange_product_name: `${description} (${number})`,
        category_id: line?.Product?.category_id || b.category_id || null,
        weight: gross,
        purity_percentage: purity,
        value: amount,
        source: 'Buy-back',
        created_by: userIdOf(req),
        created_at: new Date(),
        updated_at: new Date(),
      }, { transaction });
    }
    await transaction.commit();
    const warn = b.payment_mode === 'Cash' && amount > 10000 ? ' · Note: cash payments above Rs 10,000 are not allowed as a business expense (Sec 40A(3))' : '';
    return done(res, row, `${number}: pay Rs ${amount} to the customer${warn}`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`createBuyback: ${error.message}`);
    return fail(res, 500, 'Could not save the buy-back');
  }
};

module.exports = {
  listPieces, generatePieces, updatePiece, lookupPiece,
  listStones, saveStones,
  listOldGold, setOldGoldPurity, listBatches, createBatch, receiveBatch,
  listBuybacks, buybackLines, createBuyback,
};

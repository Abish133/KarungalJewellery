'use strict';
/** Stock verification sessions and stock transfers between stores. */
const models = require('../models');
const { responseHandler, Logger } = require('../utils');
const { addStock, removeStock } = require('../utils/billing');

const userIdOf = (req) => (req.user && (req.user.employee_id || req.user.id)) || null;
const fail = (res, statusCode, message) => responseHandler(res, { data: null, status: 'error', message, statusCode, error: message });
const done = (res, data, message = 'ok') => responseHandler(res, { data, status: 'success', message, statusCode: 200, error: null });

/** GET /stockops/checks */
const listChecks = async (req, res) => {
  try {
    const rows = await models.StockCheck.findAll({
      include: [
        { model: models.Store, attributes: ['store_id', 'store_name'] },
        { model: models.EmployeeMaster, as: 'checker', attributes: ['employee_id', 'full_name'] },
      ],
      order: [['check_id', 'DESC']],
      limit: 200,
    });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listChecks: ${error.message}`);
    return fail(res, 500, 'Could not load stock checks');
  }
};

/**
 * POST /stockops/checks  body: { store_id, notes, lines: [{ product_id, product_code, product_name, expected, counted }] }
 * The client does the scanning; the server stores the result.
 */
const saveCheck = async (req, res) => {
  try {
    const { store_id, notes, lines } = req.body || {};
    if (!store_id || !Array.isArray(lines)) return fail(res, 400, 'Store and counted lines are required');
    const clean = lines.slice(0, 20000).map((l) => ({
      product_id: l.product_id || null,
      product_code: String(l.product_code || '').slice(0, 60),
      product_name: String(l.product_name || '').slice(0, 120),
      expected: Math.max(0, parseInt(l.expected, 10) || 0),
      counted: Math.max(0, parseInt(l.counted, 10) || 0),
    }));
    const sum = (f) => clean.reduce((t, l) => t + f(l), 0);
    const row = await models.StockCheck.create({
      store_id,
      checked_at: new Date(),
      expected_pieces: sum((l) => l.expected),
      counted_pieces: sum((l) => l.counted),
      short_pieces: sum((l) => Math.max(0, l.expected - l.counted)),
      extra_pieces: sum((l) => Math.max(0, l.counted - l.expected)),
      details: clean.filter((l) => l.expected !== l.counted),
      notes: notes ? String(notes).slice(0, 2000) : null,
      created_by: userIdOf(req),
    });
    return done(res, row, 'Stock check saved');
  } catch (error) {
    Logger.error(`saveCheck: ${error.message}`);
    return fail(res, 500, 'Could not save the stock check');
  }
};

// ---------------------------------------------------------------- stock transfers
const transferInclude = [
  { model: models.Store, as: 'fromStore', attributes: ['store_id', 'store_name'] },
  { model: models.Store, as: 'toStore', attributes: ['store_id', 'store_name'] },
  { model: models.EmployeeMaster, as: 'sender', attributes: ['employee_id', 'full_name'] },
  { model: models.EmployeeMaster, as: 'receiver', attributes: ['employee_id', 'full_name'] },
];

/** GET /stockops/transfers?status= */
const listTransfers = async (req, res) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    const rows = await models.StockTransfer.findAll({ where, include: transferInclude, order: [['transfer_id', 'DESC']], limit: 500 });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listTransfers: ${error.message}`);
    return fail(res, 500, 'Could not load transfers');
  }
};

/**
 * POST /stockops/transfers  body: { from_store_id, to_store_id, notes, items: [{ product_id, quantity }] }
 * Stock leaves the sending store now and is "in transit" until the other store receives it.
 */
const createTransfer = async (req, res) => {
  const { from_store_id, to_store_id, notes, items } = req.body || {};
  if (!from_store_id || !to_store_id) return fail(res, 400, 'Choose both stores');
  if (String(from_store_id) === String(to_store_id)) return fail(res, 400, 'Choose two different stores');
  // merge repeated products
  const qtyById = new Map();
  for (const it of Array.isArray(items) ? items : []) {
    const q = parseInt(it.quantity, 10) || 0;
    if (it.product_id && q > 0) qtyById.set(Number(it.product_id), (qtyById.get(Number(it.product_id)) || 0) + q);
  }
  if (!qtyById.size) return fail(res, 400, 'Add at least one item');

  const transaction = await models.sequelize.transaction();
  try {
    const stores = await models.Store.count({ where: { store_id: [from_store_id, to_store_id] }, transaction });
    if (stores !== 2) {
      await transaction.rollback();
      return fail(res, 400, 'Store not found');
    }
    const products = await models.Product.findAll({ where: { product_id: [...qtyById.keys()] }, transaction });
    if (products.length !== qtyById.size) {
      await transaction.rollback();
      return fail(res, 400, 'One of the items was not found');
    }
    const lines = [];
    for (const p of products) {
      const quantity = qtyById.get(p.product_id);
      await removeStock({ store_id: from_store_id, product_id: p.product_id, quantity }, transaction);
      lines.push({
        product_id: p.product_id,
        product_code: p.product_code,
        product_name: p.product_name,
        huid: p.huid || null,
        quantity,
        weight: Math.round((parseFloat(p.weight) || 0) * quantity * 1000) / 1000,
      });
    }
    const { nextNumber } = require('./returnsController');
    const row = await models.StockTransfer.create({
      transfer_number: await nextNumber(models.StockTransfer, 'transfer_id', 'transfer_number', 'TRF', transaction),
      from_store_id,
      to_store_id,
      status: 'In Transit',
      items: lines,
      total_pieces: lines.reduce((t, l) => t + l.quantity, 0),
      total_weight: Math.round(lines.reduce((t, l) => t + l.weight, 0) * 1000) / 1000,
      notes: notes ? String(notes).slice(0, 2000) : null,
      sent_at: new Date(),
      created_by: userIdOf(req),
    }, { transaction });
    await transaction.commit();
    const full = await models.StockTransfer.findByPk(row.transfer_id, { include: transferInclude });
    return done(res, full, `${row.transfer_number} dispatched`);
  } catch (error) {
    await transaction.rollback();
    if (error.statusCode) return fail(res, error.statusCode, error.message);
    Logger.error(`createTransfer: ${error.message}`);
    return fail(res, 500, 'Could not create the transfer');
  }
};

/** POST /stockops/transfers/:id/receive — stock arrives in the receiving store. */
/** POST /stockops/transfers/:id/cancel  — stock goes back to the sending store. */
const finishTransfer = (action) => async (req, res) => {
  const transaction = await models.sequelize.transaction();
  try {
    const t = await models.StockTransfer.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!t) {
      await transaction.rollback();
      return fail(res, 404, 'Transfer not found');
    }
    if (t.status !== 'In Transit') {
      await transaction.rollback();
      return fail(res, 400, `This transfer is already ${t.status.toLowerCase()}`);
    }
    const store_id = action === 'receive' ? t.to_store_id : t.from_store_id;
    for (const l of t.items) {
      await addStock({ store_id, product_id: l.product_id, quantity: l.quantity, user_id: userIdOf(req) }, transaction);
    }
    await t.update({
      status: action === 'receive' ? 'Received' : 'Cancelled',
      received_at: new Date(),
      received_by: userIdOf(req),
      notes: req.body?.notes ? [t.notes, String(req.body.notes).slice(0, 1000)].filter(Boolean).join('\n') : t.notes,
      updated_at: new Date(),
    }, { transaction });
    await transaction.commit();
    return done(res, t, `${t.transfer_number} ${action === 'receive' ? 'received' : 'cancelled — stock returned'}`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`finishTransfer: ${error.message}`);
    return fail(res, 500, 'Could not update the transfer');
  }
};

module.exports = {
  listChecks,
  saveCheck,
  listTransfers,
  createTransfer,
  receiveTransfer: finishTransfer('receive'),
  cancelTransfer: finishTransfer('cancel'),
  userIdOf,
  fail,
  done,
};

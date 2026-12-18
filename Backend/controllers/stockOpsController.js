'use strict';
/** Stock verification sessions and stock transfers between stores. */
const models = require('../models');
const { responseHandler, Logger } = require('../utils');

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

module.exports = { listChecks, saveCheck, userIdOf, fail, done };

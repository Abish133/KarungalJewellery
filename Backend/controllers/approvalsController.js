'use strict';
/** Approval requests for big discounts / low rates, and the per-store limits. */
const models = require('../models');
const { Logger } = require('../utils');
const { evaluate, overLimits, settingsFor, canApprove, userIdOf } = require('../utils/approvals');
const { fail, done } = require('./stockOpsController');

/** GET /approvals/settings?store_id= */
const getSettings = async (req, res) => {
  try {
    const s = await settingsFor(req.query.store_id);
    return done(res, s || { store_id: Number(req.query.store_id) || null, enabled: false, max_discount_percent: 5, max_rate_drop_percent: 2 });
  } catch (error) {
    Logger.error(`approval settings: ${error.message}`);
    return fail(res, 500, 'Could not load the limits');
  }
};

/** PUT /approvals/settings  body: { store_id, enabled, max_discount_percent, max_rate_drop_percent } — owner / approver only */
const saveSettings = async (req, res) => {
  if (!canApprove(req.user)) return fail(res, 403, 'Only an admin or approver can change the limits');
  const b = req.body || {};
  if (!b.store_id) return fail(res, 400, 'Choose the store');
  const d = Number(b.max_discount_percent);
  const r = Number(b.max_rate_drop_percent);
  if (!(d >= 0 && d <= 100) || !(r >= 0 && r <= 100)) return fail(res, 400, 'Limits are percentages between 0 and 100');
  try {
    const [row] = await models.ApprovalSetting.findOrCreate({ where: { store_id: b.store_id }, defaults: { store_id: b.store_id } });
    await row.update({ enabled: !!b.enabled, max_discount_percent: d, max_rate_drop_percent: r, updated_by: userIdOf(req), updated_at: new Date() });
    return done(res, row, b.enabled ? 'Approval limits are on' : 'Approval limits are off');
  } catch (error) {
    Logger.error(`save approval settings: ${error.message}`);
    return fail(res, 500, 'Could not save the limits');
  }
};

/** GET /approvals?status=Pending — approvers see all, others their own */
const listRequests = async (req, res) => {
  try {
    const where = {};
    if (['Pending', 'Approved', 'Rejected'].includes(req.query.status)) where.status = req.query.status;
    if (!canApprove(req.user)) where.requested_by = userIdOf(req);
    const rows = await models.ApprovalRequest.findAll({
      where,
      include: [{ model: models.Customer, attributes: ['customer_id', 'name', 'phone'] }],
      order: [['request_id', 'DESC']],
      limit: 300,
    });
    const ids = [...new Set(rows.flatMap((x) => [x.requested_by, x.decided_by]).filter(Boolean))];
    const people = ids.length ? await models.EmployeeMaster.findAll({ where: { employee_id: ids }, attributes: ['employee_id', 'full_name'] }) : [];
    const name = new Map(people.map((p) => [p.employee_id, p.full_name]));
    return done(res, rows.map((x) => ({ ...x.toJSON(), requested_by_name: name.get(x.requested_by) || null, decided_by_name: name.get(x.decided_by) || null })));
  } catch (error) {
    Logger.error(`list approvals: ${error.message}`);
    return fail(res, 500, 'Could not load approval requests');
  }
};

/** GET /approvals/:id — the requester polls this */
const getRequest = async (req, res) => {
  try {
    const row = await models.ApprovalRequest.findByPk(req.params.id);
    if (!row) return fail(res, 404, 'Request not found');
    if (!canApprove(req.user) && row.requested_by !== userIdOf(req)) return fail(res, 403, 'Not your request');
    return done(res, row);
  } catch (error) {
    Logger.error(`get approval: ${error.message}`);
    return fail(res, 500, 'Could not load the request');
  }
};

/** POST /approvals  body: { kind, sale, sale_items, reason } — the bill as it would be saved */
const createRequest = async (req, res) => {
  const b = req.body || {};
  if (!b.sale || !Array.isArray(b.sale_items) || !b.sale.store_id) return fail(res, 400, 'Send the bill');
  try {
    const settings = await settingsFor(b.sale.store_id);
    const ev = await evaluate(b.sale, b.sale_items);
    const reasons = settings && settings.enabled ? overLimits(ev, settings) : [];
    if (!reasons.length) return fail(res, 400, 'This bill is within the limits — no approval needed');
    const row = await models.ApprovalRequest.create({
      store_id: b.sale.store_id,
      kind: String(b.kind || 'Sale').slice(0, 20),
      customer_id: b.sale.customer_id || null,
      requested_by: userIdOf(req),
      discount_percent: ev.discount_percent,
      discount_amount: ev.discount_amount,
      rate_drop_percent: ev.rate_drop_percent,
      bill_amount: ev.bill_amount,
      details: { reasons, rate_drops: ev.rate_drops },
      reason: b.reason ? String(b.reason).slice(0, 500) : null,
      status: 'Pending',
      created_at: new Date(),
    });
    return done(res, row, 'Sent for approval');
  } catch (error) {
    Logger.error(`create approval: ${error.message}`);
    return fail(res, 500, 'Could not send the request');
  }
};

/** POST /approvals/:id/decide  body: { decision: 'Approved'|'Rejected', note } */
const decide = async (req, res) => {
  if (!canApprove(req.user)) return fail(res, 403, 'Only an admin or approver can decide');
  const decision = req.body?.decision;
  if (!['Approved', 'Rejected'].includes(decision)) return fail(res, 400, 'Approve or reject');
  try {
    const row = await models.ApprovalRequest.findByPk(req.params.id);
    if (!row) return fail(res, 404, 'Request not found');
    if (row.status !== 'Pending') return fail(res, 400, `Already ${row.status.toLowerCase()}`);
    if (row.requested_by && row.requested_by === userIdOf(req) && !req.user.isAdmin) return fail(res, 403, 'You cannot approve your own request');
    await row.update({ status: decision, decided_by: userIdOf(req), decided_at: new Date(), decision_note: req.body?.note ? String(req.body.note).slice(0, 500) : null });
    return done(res, row, decision === 'Approved' ? 'Approved — valid for one hour' : 'Rejected');
  } catch (error) {
    Logger.error(`decide approval: ${error.message}`);
    return fail(res, 500, 'Could not save the decision');
  }
};

module.exports = { getSettings, saveSettings, listRequests, getRequest, createRequest, decide };

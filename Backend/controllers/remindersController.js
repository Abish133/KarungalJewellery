'use strict';
/** Customer reminders: today's list, sending, the log, and marking WhatsApp sends. */
const models = require('../models');
const { Logger } = require('../utils');
const reminders = require('../utils/reminders');
const sms = require('../utils/sms');
const { fail, done } = require('./stockOpsController');

/** GET /reminders — today's reminders and whether SMS is set up */
const today = async (req, res) => {
  try {
    const items = await reminders.preview();
    return done(res, {
      sms: sms.describe(),
      auto: String(process.env.REMINDERS_AUTO || 'on').toLowerCase() !== 'off',
      hour: parseInt(process.env.REMINDER_HOUR, 10) || 10,
      items,
    });
  } catch (error) {
    Logger.error(`reminders today: ${error.message}`);
    return fail(res, 500, 'Could not load reminders');
  }
};

/** POST /reminders/run — log today's reminders and send them by SMS if set up */
const runNow = async (req, res) => {
  try {
    const c = await reminders.run();
    const msg = sms.isConfigured()
      ? `${c.sent} sent by SMS${c.failed ? `, ${c.failed} failed` : ''}`
      : `${c.waiting} reminder(s) ready to send on WhatsApp (SMS is not set up)`;
    return done(res, c, msg);
  } catch (error) {
    Logger.error(`reminders run: ${error.message}`);
    return fail(res, 500, 'Could not run reminders');
  }
};

/**
 * POST /reminders/mark  body: { kind, ref_type, ref_id, period_key, customer_id, phone, message, channel, status }
 * Records a reminder sent by hand (WhatsApp) or skipped.
 */
const mark = async (req, res) => {
  const b = req.body || {};
  if (!b.kind || !b.ref_type || !b.ref_id || !b.period_key || !b.message) return fail(res, 400, 'Missing reminder details');
  const status = ['Sent', 'Skipped'].includes(b.status) ? b.status : 'Sent';
  try {
    const where = { kind: b.kind, ref_type: b.ref_type, ref_id: b.ref_id, period_key: b.period_key };
    const [log] = await models.ReminderLog.findOrCreate({
      where,
      defaults: { ...where, customer_id: b.customer_id || null, phone: b.phone || null, message: String(b.message).slice(0, 2000), status: 'Pending', created_at: new Date() },
    });
    await log.update({ status, channel: String(b.channel || 'WhatsApp').slice(0, 20), sent_at: status === 'Sent' ? new Date() : null, error: null });
    return done(res, log, status === 'Sent' ? 'Marked as sent' : 'Skipped');
  } catch (error) {
    Logger.error(`reminders mark: ${error.message}`);
    return fail(res, 500, 'Could not save');
  }
};

/** GET /reminders/log?status= */
const log = async (req, res) => {
  try {
    const where = {};
    if (['Pending', 'Sent', 'Failed', 'Skipped'].includes(req.query.status)) where.status = req.query.status;
    const rows = await models.ReminderLog.findAll({
      where, include: [{ model: models.Customer, attributes: ['customer_id', 'name', 'phone'] }], order: [['log_id', 'DESC']], limit: 500,
    });
    return done(res, rows);
  } catch (error) {
    Logger.error(`reminders log: ${error.message}`);
    return fail(res, 500, 'Could not load the log');
  }
};

/** POST /reminders/test-sms  body: { phone } — check the SMS set-up */
const testSms = async (req, res) => {
  if (!sms.isConfigured()) return fail(res, 400, 'SMS is not set up — see Backend/utils/sms.js for the settings');
  const r = await sms.sendSms(req.body?.phone, 'Test message from your jewellery shop software.', 'test');
  return r.ok ? done(res, null, 'Test SMS sent') : fail(res, 400, `SMS failed: ${r.error}`);
};

module.exports = { today, runNow, mark, log, testSms };

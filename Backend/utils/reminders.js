'use strict';
/**
 * Automatic customer reminders. Each one is logged once per period, so nobody gets
 * the same reminder twice:
 *   credit_due    bill balance unpaid 7+ days          once a week
 *   scheme_due    savings-scheme instalment not paid    once a month
 *   loan_due      gold loan due in 7 days or overdue    once a week
 *   order_ready   order / repair is ready               once
 *   birthday / anniversary                              once a year, on the day
 * With SMS set up they are sent; otherwise they wait on the Reminders screen to be sent
 * on WhatsApp.
 */
const models = require('../models');
const Logger = require('./logger');
const { sendSms, isConfigured } = require('./sms');

const { sequelize } = models;
const q = (sql, replacements = {}) => sequelize.query(sql, { replacements, type: sequelize.QueryTypes.SELECT });
const money = (v) => `Rs ${Math.round(Number(v) || 0).toLocaleString('en-IN')}`;
const pad = (x) => String(x).padStart(2, '0');

const localDay = (d = new Date()) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10);
};
/** ISO week key like 2026-W51 */
const weekKey = (day) => {
  const d = new Date(`${day}T00:00:00Z`);
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}-W${pad(w)}`;
};
const monthsBetween = (from, to) => {
  const [y1, m1] = String(from).slice(0, 7).split('-').map(Number);
  const [y2, m2] = String(to).slice(0, 7).split('-').map(Number);
  return (y2 - y1) * 12 + (m2 - m1);
};

async function shopName() {
  const [s] = await q('SELECT store_name FROM stores WHERE COALESCE(is_deleted,0)=0 ORDER BY store_id LIMIT 1');
  return (s && s.store_name) || 'our shop';
}

/** Everything due on `day`, before checking what was already sent. */
async function collect(day = localDay()) {
  const shop = await shopName();
  const week = weekKey(day);
  const out = [];
  const push = (r) => out.push({ ...r, phone: r.phone || null });

  // unpaid bill balances, a week or more old
  const dues = await q(`
    SELECT s.sale_id, s.invoice_id, s.sale_date, cl.balance_amount, c.customer_id, c.name, c.phone
    FROM credit_ledgers cl
    JOIN sales s ON s.sale_id = cl.reference_id AND cl.reference_type = 'Sale' AND s.status = 'Active'
    JOIN customers c ON c.customer_id = s.customer_id
    WHERE cl.parent_credit_id IS NULL AND COALESCE(cl.is_deleted,0) = 0 AND cl.balance_amount > 0
      AND s.sale_date <= DATE_SUB(:day, INTERVAL 7 DAY)`, { day });
  for (const d of dues) {
    push({
      kind: 'credit_due', ref_type: 'Sale', ref_id: d.sale_id, period_key: week, customer_id: d.customer_id, name: d.name, phone: d.phone,
      amount: Number(d.balance_amount),
      message: `Dear ${d.name}, ${money(d.balance_amount)} is pending on bill ${d.invoice_id} at ${shop}. Kindly pay at your convenience. Thank you.`,
    });
  }

  // savings-scheme instalments behind schedule
  const members = await q(`
    SELECT sm.member_id, sm.member_number, sm.start_date, sm.installment_amount, ss.name scheme_name, ss.duration_months,
      c.customer_id, c.name, c.phone,
      (SELECT COALESCE(SUM(sp.amount),0) FROM scheme_payments sp WHERE sp.member_id = sm.member_id) paid
    FROM scheme_members sm JOIN savings_schemes ss ON ss.scheme_id = sm.scheme_id JOIN customers c ON c.customer_id = sm.customer_id
    WHERE sm.status = 'Active'`);
  for (const mbr of members) {
    const inst = Number(mbr.installment_amount) || 0;
    if (!(inst > 0)) continue;
    const paidCount = Math.floor(Number(mbr.paid) / inst + 0.0001);
    const dueCount = Math.min(Number(mbr.duration_months) || 0, monthsBetween(mbr.start_date, day) + 1);
    if (paidCount >= dueCount) continue;
    const owing = (dueCount - paidCount) * inst;
    push({
      kind: 'scheme_due', ref_type: 'SchemeMember', ref_id: mbr.member_id, period_key: day.slice(0, 7), customer_id: mbr.customer_id, name: mbr.name, phone: mbr.phone,
      amount: owing,
      message: `Dear ${mbr.name}, your ${mbr.scheme_name} instalment of ${money(owing)} (${mbr.member_number}) is due at ${shop}. Thank you.`,
    });
  }

  // gold loans due within a week or overdue
  const loans = await q(`
    SELECT gl.loan_id, gl.loan_number, gl.due_date, gl.principal_outstanding, c.customer_id, c.name, c.phone
    FROM girvi_loans gl JOIN customers c ON c.customer_id = gl.customer_id
    WHERE gl.status = 'Active' AND gl.due_date <= DATE_ADD(:day, INTERVAL 7 DAY)`, { day });
  for (const l of loans) {
    const due = String(l.due_date).slice(0, 10);
    const overdue = due < day;
    push({
      kind: 'loan_due', ref_type: 'GirviLoan', ref_id: l.loan_id, period_key: week, customer_id: l.customer_id, name: l.name, phone: l.phone,
      amount: Number(l.principal_outstanding),
      message: overdue
        ? `Dear ${l.name}, your gold loan ${l.loan_number} at ${shop} was due on ${due}. Please renew or repay to avoid further action.`
        : `Dear ${l.name}, your gold loan ${l.loan_number} at ${shop} is due on ${due}. Please renew or repay. Thank you.`,
    });
  }

  // orders and repairs ready for pickup
  const jobs = await q(`
    SELECT j.job_id, j.job_number, j.job_type, c.customer_id, c.name, c.phone
    FROM job_cards j JOIN customers c ON c.customer_id = j.customer_id WHERE j.status = 'Ready'`);
  for (const j of jobs) {
    push({
      kind: 'order_ready', ref_type: 'JobCard', ref_id: j.job_id, period_key: 'once', customer_id: j.customer_id, name: j.name, phone: j.phone,
      message: `Dear ${j.name}, your ${j.job_type === 'Repair' ? 'repair' : 'order'} ${j.job_number} is ready for pickup at ${shop}.`,
    });
  }

  // birthdays and anniversaries today
  const md = day.slice(5);
  const people = await q(`
    SELECT customer_id, name, phone, date_of_birth, anniversary_date FROM customers
    WHERE COALESCE(is_deleted,0)=0 AND (DATE_FORMAT(date_of_birth,'%m-%d') = :md OR DATE_FORMAT(anniversary_date,'%m-%d') = :md)`, { md });
  for (const p of people) {
    if (p.date_of_birth && localDay(p.date_of_birth).slice(5) === md) {
      push({ kind: 'birthday', ref_type: 'Customer', ref_id: p.customer_id, period_key: day.slice(0, 4), customer_id: p.customer_id, name: p.name, phone: p.phone,
        message: `Happy birthday, ${p.name}! Warm wishes from all of us at ${shop}.` });
    }
    if (p.anniversary_date && localDay(p.anniversary_date).slice(5) === md) {
      push({ kind: 'anniversary', ref_type: 'Customer', ref_id: p.customer_id, period_key: day.slice(0, 4), customer_id: p.customer_id, name: p.name, phone: p.phone,
        message: `Happy anniversary, ${p.name}! Warm wishes from all of us at ${shop}.` });
    }
  }
  return out;
}

const keyOf = (r) => `${r.kind}|${r.ref_type}|${r.ref_id}|${r.period_key}`;

/** Today's reminders with what was already logged for each. */
async function preview(day = localDay()) {
  const due = await collect(day);
  if (!due.length) return [];
  const logs = await models.ReminderLog.findAll({
    where: { kind: [...new Set(due.map((d) => d.kind))], period_key: [...new Set(due.map((d) => d.period_key))] },
  });
  const byKey = new Map(logs.map((l) => [keyOf(l), l]));
  return due.map((d) => {
    const l = byKey.get(keyOf(d));
    return { ...d, log_id: l ? l.log_id : null, status: l ? l.status : 'New', channel: l ? l.channel : null, sent_at: l ? l.sent_at : null };
  });
}

/**
 * Log every new reminder for today and, when SMS is set up and `send` is true, send it.
 * Returns counts.
 */
async function run(day = localDay(), { send = true } = {}) {
  const items = await preview(day);
  const sms = send && isConfigured();
  const counts = { due: items.length, new: 0, sent: 0, failed: 0, waiting: 0, already: 0 };
  for (const it of items) {
    if (it.status !== 'New' && it.status !== 'Pending' && it.status !== 'Failed') { counts.already += 1; continue; }
    let log = it.log_id ? await models.ReminderLog.findByPk(it.log_id) : null;
    if (!log) {
      try {
        log = await models.ReminderLog.create({
          customer_id: it.customer_id, kind: it.kind, ref_type: it.ref_type, ref_id: it.ref_id, period_key: it.period_key,
          phone: it.phone, message: it.message, status: 'Pending', created_at: new Date(),
        });
        counts.new += 1;
      } catch (e) {
        counts.already += 1; // logged meanwhile by another run
        continue;
      }
    }
    if (!sms) { counts.waiting += 1; continue; }
    if (log.status === 'Failed' && log.error && /valid mobile/.test(log.error)) { counts.failed += 1; continue; }
    const r = await sendSms(it.phone, it.message, it.kind);
    await log.update(r.ok
      ? { status: 'Sent', channel: 'SMS', sent_at: new Date(), error: null }
      : { status: 'Failed', channel: 'SMS', error: r.error });
    counts[r.ok ? 'sent' : 'failed'] += 1;
  }
  return counts;
}

/** Runs once a day, after REMINDER_HOUR (default 10), unless REMINDERS_AUTO=off. */
function startScheduler() {
  if (String(process.env.REMINDERS_AUTO || 'on').toLowerCase() === 'off') return;
  const hour = Math.min(23, Math.max(0, parseInt(process.env.REMINDER_HOUR, 10) || 10));
  let lastDay = null;
  const tick = async () => {
    const now = new Date();
    const day = localDay(now);
    if (lastDay === day || now.getHours() < hour) return;
    lastDay = day;
    try {
      const c = await run(day);
      Logger.info(`Reminders ${day}: ${JSON.stringify(c)}`);
    } catch (error) {
      lastDay = null;
      Logger.error(`Reminders failed: ${error.message}`);
    }
  };
  setTimeout(tick, 60 * 1000);
  setInterval(tick, 15 * 60 * 1000).unref();
}

module.exports = { collect, preview, run, startScheduler, localDay, weekKey };

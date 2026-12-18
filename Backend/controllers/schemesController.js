'use strict';
/** Gold savings schemes, member instalments, maturity / redemption, and loyalty points. */
const models = require('../models');
const { Logger } = require('../utils');
const { round2 } = require('../utils/billing');
const loyalty = require('../utils/loyalty');
const { nextNumber } = require('./returnsController');
const { userIdOf, fail, done } = require('./stockOpsController');

const MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];

/** yyyy-mm-dd + N months, without time-zone drift */
const addMonths = (dateStr, months) => {
  const [y, m, d] = String(dateStr).slice(0, 10).split('-').map(Number);
  const dt = new Date(y, m - 1 + months, d);
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
};

/** Paid so far, bonus earned and what the member can redeem today. */
function summarize(member) {
  const scheme = member.SavingsScheme;
  const payments = member.Payments || [];
  const paid = round2(payments.reduce((t, p) => t + (parseFloat(p.amount) || 0), 0));
  const weight = Math.round(payments.reduce((t, p) => t + (parseFloat(p.weight_credited) || 0), 0) * 1000) / 1000;
  const duration = scheme ? scheme.duration_months : 0;
  const installment = parseFloat(member.installment_amount) || 0;
  const paidCount = installment > 0 ? Math.floor(paid / installment + 0.0001) : payments.length;
  const complete = paidCount >= duration;
  let bonus = 0;
  if (scheme && scheme.bonus_type === 'Installments') bonus = round2(installment * (parseFloat(scheme.bonus_value) || 0));
  if (scheme && scheme.bonus_type === 'Percent') bonus = round2((paid * (parseFloat(scheme.bonus_value) || 0)) / 100);
  const maturity = addMonths(member.start_date, duration);
  return {
    paid_total: paid,
    installments_paid: paidCount,
    installments_due: Math.max(0, duration - paidCount),
    weight_total: weight,
    maturity_date: maturity,
    bonus_on_completion: bonus,
    is_complete: complete,
    redeemable_value: round2(paid + (complete ? bonus : 0)),
  };
}

const memberInclude = [
  { model: models.SavingsScheme },
  { model: models.Customer, attributes: ['customer_id', 'name', 'phone'] },
  { model: models.SchemePayment, as: 'Payments' },
];

// ---------------------------------------------------------------- plans
const listSchemes = async (req, res) => {
  try {
    const rows = await models.SavingsScheme.findAll({ order: [['is_active', 'DESC'], ['name', 'ASC']] });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listSchemes: ${error.message}`);
    return fail(res, 500, 'Could not load schemes');
  }
};

const saveScheme = async (req, res) => {
  try {
    const b = req.body || {};
    const months = parseInt(b.duration_months, 10);
    if (!b.name || !String(b.name).trim()) return fail(res, 400, 'Name the scheme');
    if (!(months > 0 && months <= 60)) return fail(res, 400, 'Duration must be 1–60 months');
    if (!['Installments', 'Percent', 'None'].includes(b.bonus_type || 'Installments')) return fail(res, 400, 'Invalid bonus type');
    const fields = {
      name: String(b.name).trim().slice(0, 100),
      duration_months: months,
      installment_amount: b.installment_amount ? round2(b.installment_amount) : null,
      bonus_type: b.bonus_type || 'Installments',
      bonus_value: round2(b.bonus_value ?? 1),
      accumulate_weight: !!b.accumulate_weight,
      terms: b.terms || null,
      is_active: b.is_active === undefined ? true : !!b.is_active,
      updated_at: new Date(),
    };
    if (req.params.id) {
      const s = await models.SavingsScheme.findByPk(req.params.id);
      if (!s) return fail(res, 404, 'Not found');
      await s.update(fields);
      return done(res, s, 'Scheme saved');
    }
    return done(res, await models.SavingsScheme.create(fields), 'Scheme created');
  } catch (error) {
    Logger.error(`saveScheme: ${error.message}`);
    return fail(res, 500, 'Could not save the scheme');
  }
};

// ---------------------------------------------------------------- members
const listMembers = async (req, res) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.scheme_id) where.scheme_id = req.query.scheme_id;
    const rows = await models.SchemeMember.findAll({ where, include: memberInclude, order: [['member_id', 'DESC']] });
    return done(res, rows.map((m) => ({ ...m.toJSON(), summary: summarize(m) })));
  } catch (error) {
    Logger.error(`listMembers: ${error.message}`);
    return fail(res, 500, 'Could not load members');
  }
};

const enroll = async (req, res) => {
  const b = req.body || {};
  const transaction = await models.sequelize.transaction();
  try {
    const scheme = await models.SavingsScheme.findByPk(b.scheme_id, { transaction });
    if (!scheme || !scheme.is_active) {
      await transaction.rollback();
      return fail(res, 400, 'Choose an active scheme');
    }
    if (!b.customer_id || !b.store_id) {
      await transaction.rollback();
      return fail(res, 400, 'Choose the customer');
    }
    const installment = round2(b.installment_amount || scheme.installment_amount);
    if (!(installment > 0)) {
      await transaction.rollback();
      return fail(res, 400, 'Enter the monthly instalment');
    }
    const member = await models.SchemeMember.create({
      member_number: await nextNumber(models.SchemeMember, 'member_id', 'member_number', 'SCH', transaction),
      scheme_id: scheme.scheme_id,
      customer_id: b.customer_id,
      store_id: b.store_id,
      start_date: /^\d{4}-\d{2}-\d{2}$/.test(b.start_date || '') ? b.start_date : new Date().toISOString().slice(0, 10),
      installment_amount: installment,
      notes: b.notes || null,
      created_by: userIdOf(req),
    }, { transaction });
    await transaction.commit();
    const full = await models.SchemeMember.findByPk(member.member_id, { include: memberInclude });
    return done(res, { ...full.toJSON(), summary: summarize(full) }, `Enrolled as ${member.member_number}`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`enroll: ${error.message}`);
    return fail(res, 500, 'Could not enrol the customer');
  }
};

/** POST /schemes/members/:id/payments  body: { amount, payment_mode, reference_no, gold_rate } */
const payInstallment = async (req, res) => {
  const b = req.body || {};
  const amount = round2(b.amount);
  if (!(amount > 0)) return fail(res, 400, 'Enter the amount');
  if (!MODES.includes(b.payment_mode)) return fail(res, 400, 'Choose how it was paid');
  if (b.payment_mode === 'Cash' && amount >= 200000) return fail(res, 400, 'Cash of Rs 2,00,000 or more cannot be accepted (Sec. 269ST)');
  const transaction = await models.sequelize.transaction();
  try {
    const member = await models.SchemeMember.findByPk(req.params.id, { include: [{ model: models.SavingsScheme }], transaction });
    if (!member) {
      await transaction.rollback();
      return fail(res, 404, 'Member not found');
    }
    if (member.status !== 'Active') {
      await transaction.rollback();
      return fail(res, 400, `This membership is ${member.status.toLowerCase()}`);
    }
    const rate = parseFloat(b.gold_rate) || null;
    const payment = await models.SchemePayment.create({
      receipt_number: await nextNumber(models.SchemePayment, 'payment_id', 'receipt_number', 'SP', transaction),
      member_id: member.member_id,
      paid_on: new Date(),
      amount,
      payment_mode: b.payment_mode,
      reference_no: b.reference_no || null,
      gold_rate: rate,
      weight_credited: member.SavingsScheme.accumulate_weight && rate ? Math.round((amount / rate) * 1000) / 1000 : 0,
      created_by: userIdOf(req),
    }, { transaction });

    // Mark matured once every instalment is in
    const full = await models.SchemeMember.findByPk(member.member_id, { include: memberInclude, transaction });
    const s = summarize(full);
    if (s.is_complete) await member.update({ status: 'Matured', updated_at: new Date() }, { transaction });
    await transaction.commit();
    return done(res, { payment, summary: s }, `Receipt ${payment.receipt_number} saved${s.is_complete ? ' — scheme matured' : ''}`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`payInstallment: ${error.message}`);
    return fail(res, 500, 'Could not save the instalment');
  }
};

/** POST /schemes/members/:id/redeem  body: { sale_id?, close_early?: boolean, notes } */
const redeem = async (req, res) => {
  try {
    const b = req.body || {};
    const member = await models.SchemeMember.findByPk(req.params.id, { include: memberInclude });
    if (!member) return fail(res, 404, 'Member not found');
    if (!['Active', 'Matured'].includes(member.status)) return fail(res, 400, `Already ${member.status.toLowerCase()}`);
    const s = summarize(member);
    if (!s.is_complete && !b.close_early) return fail(res, 400, `${s.installments_due} instalment(s) still due. Close early to refund without bonus.`);
    if (b.sale_id) {
      const sale = await models.Sale.findByPk(b.sale_id);
      if (!sale || sale.customer_id !== member.customer_id) return fail(res, 400, 'Choose an invoice of the same customer');
    }
    await member.update({
      status: s.is_complete ? 'Redeemed' : 'Closed',
      redeemed_sale_id: b.sale_id || null,
      redeemed_at: new Date(),
      redeemed_value: s.redeemable_value,
      notes: b.notes || member.notes,
      updated_at: new Date(),
    });
    return done(res, { ...member.toJSON(), summary: s }, `${member.member_number} ${s.is_complete ? 'redeemed' : 'closed'} for Rs ${s.redeemable_value}`);
  } catch (error) {
    Logger.error(`redeem: ${error.message}`);
    return fail(res, 500, 'Could not redeem');
  }
};

// ---------------------------------------------------------------- loyalty
/** GET /schemes/loyalty/:customerId — balance and history */
const loyaltyHistory = async (req, res) => {
  try {
    const customer = await models.Customer.findByPk(req.params.customerId, { attributes: ['customer_id', 'name', 'phone', 'loyalty_points'] });
    if (!customer) return fail(res, 404, 'Customer not found');
    const entries = await models.LoyaltyEntry.findAll({ where: { customer_id: customer.customer_id }, order: [['entry_id', 'DESC']], limit: 200 });
    return done(res, {
      customer,
      entries,
      rules: { rupees_per_point: loyalty.RUPEES_PER_POINT, point_value: loyalty.POINT_VALUE },
      value: (customer.loyalty_points || 0) * loyalty.POINT_VALUE,
    });
  } catch (error) {
    Logger.error(`loyaltyHistory: ${error.message}`);
    return fail(res, 500, 'Could not load points');
  }
};

/** POST /schemes/loyalty/:customerId/redeem  body: { points } — returns the discount to give on the bill */
const redeemPoints = async (req, res) => {
  const points = parseInt((req.body || {}).points, 10) || 0;
  if (points <= 0) return fail(res, 400, 'Enter the points to use');
  const transaction = await models.sequelize.transaction();
  try {
    const customer = await models.Customer.findByPk(req.params.customerId, { transaction });
    if (!customer) {
      await transaction.rollback();
      return fail(res, 404, 'Customer not found');
    }
    if ((customer.loyalty_points || 0) < points) {
      await transaction.rollback();
      return fail(res, 400, `Only ${customer.loyalty_points || 0} points available`);
    }
    await loyalty.addPoints({ customer_id: customer.customer_id, points: -points, reason: 'Used as discount', reference_type: 'Redeem', user_id: userIdOf(req) }, transaction);
    await transaction.commit();
    const discount = points * loyalty.POINT_VALUE;
    return done(res, { points, discount, balance: (customer.loyalty_points || 0) - points }, `Give a discount of Rs ${discount} on the bill`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`redeemPoints: ${error.message}`);
    return fail(res, 500, 'Could not use points');
  }
};

module.exports = { listSchemes, saveScheme, listMembers, enroll, payInstallment, redeem, loyaltyHistory, redeemPoints, summarize };

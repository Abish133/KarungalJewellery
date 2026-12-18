'use strict';
/**
 * Girvi — gold loans against pledged jewellery.
 *
 * Interest is simple interest on the principal still owed, at a rate per month,
 * counted per day (a month = 30 days). Interest that is due but unpaid is kept in
 * `interest_carry`; `interest_from` is the day from which new interest is counted.
 * Money received goes to interest first, then principal. Closing a loan early still
 * charges the minimum period (`min_months`).
 */
const models = require('../models');
const { Logger } = require('../utils');
const { round2 } = require('../utils/billing');
const { nextNumber } = require('./returnsController');
const { userIdOf, fail, done } = require('./stockOpsController');

const PAY_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];
const DAY = 86400000;
const CASH_LIMIT = 20000; // Sec 269SS / 269T: loans and their repayment of Rs 20,000 or more not in cash
const grams = (v) => Math.round((Number(v) || 0) * 1000) / 1000;
const n = (v) => Number(v) || 0;

/** Today as YYYY-MM-DD in the server's local time. */
const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const dayNum = (s) => Math.floor(Date.parse(`${String(s).slice(0, 10)}T00:00:00Z`) / DAY);
const daysBetween = (from, to) => Math.max(0, dayNum(to) - dayNum(from));
const addMonths = (day, months) => {
  const d = new Date(`${String(day).slice(0, 10)}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + (parseInt(months, 10) || 0));
  return d.toISOString().slice(0, 10);
};

/** What the customer owes on `asOf`. */
function dues(loan, asOf = today()) {
  const principal = n(loan.principal_outstanding);
  const rate = n(loan.interest_rate);
  const perDay = (principal * rate) / 100 / 30;
  const days = daysBetween(loan.interest_from, asOf);
  const sinceStart = daysBetween(loan.loan_date, asOf);
  // closing before the minimum period still pays for the whole minimum period
  const extraDays = Math.max(0, n(loan.min_months) * 30 - sinceStart);
  const interest = round2(n(loan.interest_carry) + perDay * days);
  const closeInterest = round2(n(loan.interest_carry) + perDay * (days + extraDays));
  const overdueDays = loan.status === 'Active' ? daysBetween(loan.due_date, asOf) : 0;
  return {
    as_of: asOf,
    days,
    days_since_loan: sinceStart,
    principal,
    interest,
    payable: round2(principal + interest),
    close_interest: closeInterest,
    close_amount: round2(principal + closeInterest),
    minimum_days_charged: extraDays,
    per_month_interest: round2((principal * rate) / 100),
    overdue_days: overdueDays,
    ltv_percent: n(loan.appraised_value) > 0 ? round2((principal / n(loan.appraised_value)) * 100) : 0,
  };
}

const withDues = (loan, asOf) => ({ ...loan.toJSON(), dues: dues(loan, asOf) });

const cashNote = (mode, amount) => (mode === 'Cash' && amount >= CASH_LIMIT
  ? ` · Note: loans and repayments of Rs ${CASH_LIMIT.toLocaleString('en-IN')} or more should not be in cash (Sec 269SS / 269T)`
  : '');

const loanIncludes = () => [
  { model: models.Customer, attributes: ['customer_id', 'name', 'phone', 'address'] },
  { model: models.GirviItem, as: 'Items', include: [{ model: models.Category, attributes: ['category_id', 'category_name'] }] },
];

// ---------------------------------------------------------------- read
/** GET /girvi?status=Active&store_id= */
const listLoans = async (req, res) => {
  try {
    const where = {};
    if (['Active', 'Closed', 'Auctioned'].includes(req.query.status)) where.status = req.query.status;
    if (req.query.store_id) where.store_id = req.query.store_id;
    if (req.query.customer_id) where.customer_id = req.query.customer_id;
    const rows = await models.GirviLoan.findAll({ where, include: loanIncludes(), order: [['loan_id', 'DESC']], limit: 2000 });
    const asOf = today();
    return done(res, rows.map((l) => withDues(l, asOf)));
  } catch (error) {
    Logger.error(`listLoans: ${error.message}`);
    return fail(res, 500, 'Could not load gold loans');
  }
};

/** GET /girvi/:id?as_of=YYYY-MM-DD */
const getLoan = async (req, res) => {
  try {
    const loan = await models.GirviLoan.findByPk(req.params.id, {
      include: [...loanIncludes(), { model: models.GirviPayment, as: 'Payments' }],
      order: [[{ model: models.GirviPayment, as: 'Payments' }, 'payment_id', 'ASC']],
    });
    if (!loan) return fail(res, 404, 'Loan not found');
    const asOf = isDay(req.query.as_of) ? req.query.as_of : today();
    return done(res, withDues(loan, asOf));
  } catch (error) {
    Logger.error(`getLoan: ${error.message}`);
    return fail(res, 500, 'Could not load the loan');
  }
};

// ---------------------------------------------------------------- create
/**
 * POST /girvi
 * body: { customer_id, store_id, loan_date?, items: [{ description, category_id, quantity, gross_weight,
 *         stone_weight, purity_percentage, huid }], gold_rate, principal, interest_rate, tenure_months,
 *         min_months, payment_mode, payment_reference, notes }
 */
const createLoan = async (req, res) => {
  const b = req.body || {};
  if (!b.customer_id || !b.store_id) return fail(res, 400, 'Choose the customer');
  const items = Array.isArray(b.items) ? b.items.filter((i) => String(i.description || '').trim()) : [];
  if (!items.length) return fail(res, 400, 'Add the pledged items');
  const rate = n(b.gold_rate);
  if (!(rate > 0)) return fail(res, 400, 'Enter the gold rate used to value the items');
  const principal = round2(b.principal);
  if (!(principal > 0)) return fail(res, 400, 'Enter the loan amount');
  const interestRate = n(b.interest_rate);
  if (!(interestRate > 0 && interestRate <= 10)) return fail(res, 400, 'Interest is a rate per month between 0 and 10%');
  if (!PAY_MODES.includes(b.payment_mode)) return fail(res, 400, 'Choose how the loan is paid out');
  const loanDate = isDay(b.loan_date) ? b.loan_date : today();
  if (loanDate > today()) return fail(res, 400, 'The loan date cannot be in the future');
  const tenure = Math.min(60, Math.max(1, parseInt(b.tenure_months, 10) || 12));
  const minMonths = Math.min(12, Math.max(0, parseInt(b.min_months, 10) || 0));

  const clean = [];
  for (const i of items.slice(0, 50)) {
    const gross = grams(i.gross_weight);
    const stone = grams(i.stone_weight);
    const purity = n(i.purity_percentage);
    if (!(gross > 0)) return fail(res, 400, `Enter the weight of "${i.description}"`);
    if (stone >= gross) return fail(res, 400, `Stone weight of "${i.description}" is more than its weight`);
    if (!(purity > 0 && purity <= 100)) return fail(res, 400, `Enter the tested purity of "${i.description}"`);
    const huid = String(i.huid || '').toUpperCase().trim();
    if (huid && !/^[A-Z0-9]{6}$/.test(huid)) return fail(res, 400, `HUID of "${i.description}" must be 6 letters / digits`);
    const net = grams(gross - stone);
    const fine = grams((net * purity) / 100);
    clean.push({
      description: String(i.description).trim().slice(0, 255),
      category_id: i.category_id || null,
      quantity: Math.max(1, parseInt(i.quantity, 10) || 1),
      gross_weight: gross,
      stone_weight: stone,
      net_weight: net,
      purity_percentage: purity,
      fine_weight: fine,
      value: round2(fine * rate),
      huid: huid || null,
    });
  }
  const appraised = round2(clean.reduce((t, i) => t + i.value, 0));
  if (principal > appraised) return fail(res, 400, `The loan (Rs ${principal}) is more than the gold is worth (Rs ${appraised})`);

  const transaction = await models.sequelize.transaction();
  try {
    const customer = await models.Customer.findByPk(b.customer_id, { transaction });
    if (!customer) {
      await transaction.rollback();
      return fail(res, 404, 'Customer not found');
    }
    const loan = await models.GirviLoan.create({
      loan_number: await nextNumber(models.GirviLoan, 'loan_id', 'loan_number', 'GL', transaction),
      store_id: b.store_id,
      customer_id: b.customer_id,
      loan_date: loanDate,
      due_date: addMonths(loanDate, tenure),
      principal,
      principal_outstanding: principal,
      interest_rate: interestRate,
      min_months: minMonths,
      interest_from: loanDate,
      interest_carry: 0,
      interest_paid: 0,
      gold_rate: rate,
      appraised_value: appraised,
      gross_weight: grams(clean.reduce((t, i) => t + i.gross_weight, 0)),
      net_weight: grams(clean.reduce((t, i) => t + i.net_weight, 0)),
      fine_weight: grams(clean.reduce((t, i) => t + i.fine_weight, 0)),
      status: 'Active',
      notes: b.notes ? String(b.notes).slice(0, 2000) : null,
      created_by: userIdOf(req),
    }, { transaction });
    await models.GirviItem.bulkCreate(clean.map((i) => ({ ...i, loan_id: loan.loan_id })), { transaction });
    await models.GirviPayment.create({
      loan_id: loan.loan_id,
      store_id: loan.store_id,
      // a loan entered later is recorded on the day the money was lent
      payment_date: loanDate === today() ? new Date() : new Date(`${loanDate}T12:00:00`),
      type: 'Loan',
      amount: principal,
      principal_amount: principal,
      payment_mode: b.payment_mode,
      payment_reference: b.payment_reference ? String(b.payment_reference).slice(0, 60) : null,
      created_by: userIdOf(req),
    }, { transaction });
    await transaction.commit();
    const ltv = round2((principal / appraised) * 100);
    const ltvNote = ltv > 75 ? ` · Loan is ${ltv}% of the gold value (above 75%)` : '';
    return done(res, loan, `${loan.loan_number}: pay Rs ${principal} to the customer${ltvNote}${cashNote(b.payment_mode, principal)}`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`createLoan: ${error.message}`);
    return fail(res, 500, 'Could not save the loan');
  }
};

// ---------------------------------------------------------------- money
async function lockActive(id, transaction) {
  const loan = await models.GirviLoan.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
  if (!loan) return { error: [404, 'Loan not found'] };
  if (loan.status !== 'Active') return { error: [400, `This loan is ${loan.status.toLowerCase()}`] };
  return { loan };
}

/**
 * POST /girvi/:id/pay  body: { amount, payment_mode, payment_reference, notes, close }
 * Interest first, then principal. With close: true the amount must clear the loan
 * (including the minimum period) and the items are handed back.
 */
const receivePayment = async (req, res) => {
  const b = req.body || {};
  if (!PAY_MODES.includes(b.payment_mode)) return fail(res, 400, 'Choose how the customer paid');
  const amount = round2(b.amount);
  const transaction = await models.sequelize.transaction();
  try {
    const { loan, error } = await lockActive(req.params.id, transaction);
    if (error) {
      await transaction.rollback();
      return fail(res, error[0], error[1]);
    }
    const d = dues(loan);
    let interestPart;
    let principalPart;
    let type;
    if (b.close) {
      if (Math.abs(amount - d.close_amount) > 0.5) {
        await transaction.rollback();
        return fail(res, 400, `To close the loan today collect Rs ${d.close_amount} (principal ${d.principal} + interest ${d.close_interest})`);
      }
      interestPart = d.close_interest;
      principalPart = d.principal;
      type = 'Closure';
    } else {
      if (!(amount > 0)) {
        await transaction.rollback();
        return fail(res, 400, 'Enter the amount received');
      }
      if (amount >= d.payable) {
        await transaction.rollback();
        return fail(res, 400, `That clears the loan — use Release to close it (Rs ${d.close_amount} today)`);
      }
      interestPart = Math.min(amount, d.interest);
      principalPart = round2(amount - interestPart);
      type = 'Payment';
    }
    await models.GirviPayment.create({
      loan_id: loan.loan_id,
      store_id: loan.store_id,
      payment_date: new Date(),
      type,
      amount: round2(interestPart + principalPart),
      interest_amount: round2(interestPart),
      principal_amount: principalPart,
      payment_mode: b.payment_mode,
      payment_reference: b.payment_reference ? String(b.payment_reference).slice(0, 60) : null,
      notes: b.notes ? String(b.notes).slice(0, 500) : null,
      created_by: userIdOf(req),
    }, { transaction });
    const fields = {
      principal_outstanding: round2(d.principal - principalPart),
      interest_carry: b.close ? 0 : round2(d.interest - interestPart),
      interest_from: d.as_of,
      interest_paid: round2(n(loan.interest_paid) + interestPart),
      updated_at: new Date(),
    };
    if (b.close) Object.assign(fields, { status: 'Closed', closed_at: new Date() });
    await loan.update(fields, { transaction });
    await transaction.commit();
    const msg = b.close
      ? `${loan.loan_number} closed · hand back the pledged items`
      : `Received Rs ${round2(interestPart + principalPart)}: interest ${round2(interestPart)}, principal ${principalPart}. Still owed Rs ${fields.principal_outstanding}`;
    return done(res, loan, msg + cashNote(b.payment_mode, amount));
  } catch (error) {
    await transaction.rollback();
    Logger.error(`receivePayment: ${error.message}`);
    return fail(res, 500, 'Could not save the payment');
  }
};

/** POST /girvi/:id/topup  body: { amount, payment_mode, payment_reference, notes } — lend more on the same pledge */
const topUp = async (req, res) => {
  const b = req.body || {};
  if (!PAY_MODES.includes(b.payment_mode)) return fail(res, 400, 'Choose how the money is paid out');
  const amount = round2(b.amount);
  if (!(amount > 0)) return fail(res, 400, 'Enter the extra amount');
  const transaction = await models.sequelize.transaction();
  try {
    const { loan, error } = await lockActive(req.params.id, transaction);
    if (error) {
      await transaction.rollback();
      return fail(res, error[0], error[1]);
    }
    const d = dues(loan);
    const principal = round2(d.principal + amount);
    if (principal > n(loan.appraised_value)) {
      await transaction.rollback();
      return fail(res, 400, `At most Rs ${round2(n(loan.appraised_value) - d.principal)} more can be lent on these items`);
    }
    // interest so far is kept; new interest is on the larger principal from today
    await loan.update({
      principal_outstanding: principal,
      interest_carry: d.interest,
      interest_from: d.as_of,
      updated_at: new Date(),
    }, { transaction });
    await models.GirviPayment.create({
      loan_id: loan.loan_id,
      store_id: loan.store_id,
      payment_date: new Date(),
      type: 'Top-up',
      amount,
      principal_amount: amount,
      payment_mode: b.payment_mode,
      payment_reference: b.payment_reference ? String(b.payment_reference).slice(0, 60) : null,
      notes: b.notes ? String(b.notes).slice(0, 500) : null,
      created_by: userIdOf(req),
    }, { transaction });
    await transaction.commit();
    const ltv = round2((principal / n(loan.appraised_value)) * 100);
    return done(res, loan, `Pay Rs ${amount} more · loan now Rs ${principal}${ltv > 75 ? ` (${ltv}% of gold value)` : ''}${cashNote(b.payment_mode, amount)}`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`topUp: ${error.message}`);
    return fail(res, 500, 'Could not top up the loan');
  }
};

/** POST /girvi/:id/renew  body: { months } — extend the due date */
const renewLoan = async (req, res) => {
  const months = Math.min(36, Math.max(1, parseInt(req.body?.months, 10) || 0));
  if (!req.body?.months) return fail(res, 400, 'For how many months?');
  try {
    const loan = await models.GirviLoan.findByPk(req.params.id);
    if (!loan) return fail(res, 404, 'Loan not found');
    if (loan.status !== 'Active') return fail(res, 400, `This loan is ${loan.status.toLowerCase()}`);
    const from = loan.due_date > today() ? loan.due_date : today();
    const d = dues(loan);
    await loan.update({ due_date: addMonths(from, months), updated_at: new Date() });
    return done(res, loan, `Due date moved to ${loan.due_date}${d.interest > 0 ? ` · interest of Rs ${d.interest} is still unpaid` : ''}`);
  } catch (error) {
    Logger.error(`renewLoan: ${error.message}`);
    return fail(res, 500, 'Could not renew the loan');
  }
};

/**
 * POST /girvi/:id/auction  body: { amount, payment_mode, payment_reference, notes }
 * Only for overdue loans. What the items fetched settles the loan; anything above what
 * is owed belongs to the customer.
 */
const auctionLoan = async (req, res) => {
  const b = req.body || {};
  const amount = round2(b.amount);
  if (!(amount > 0)) return fail(res, 400, 'Enter what the items were sold for');
  if (!PAY_MODES.includes(b.payment_mode)) return fail(res, 400, 'Choose how the money was received');
  const transaction = await models.sequelize.transaction();
  try {
    const { loan, error } = await lockActive(req.params.id, transaction);
    if (error) {
      await transaction.rollback();
      return fail(res, error[0], error[1]);
    }
    const d = dues(loan);
    if (!(d.overdue_days > 0)) {
      await transaction.rollback();
      return fail(res, 400, `This loan is not overdue (due ${loan.due_date})`);
    }
    const owed = d.close_amount;
    const kept = Math.min(amount, owed);
    const interestPart = Math.min(kept, d.close_interest);
    const principalPart = round2(kept - interestPart);
    const surplus = round2(amount - owed);
    const note = [
      surplus > 0 ? `Sold for Rs ${amount}; Rs ${surplus} above the dues is payable to the customer` : null,
      surplus < 0 ? `Sold for Rs ${amount}; Rs ${-surplus} of the dues was not recovered` : null,
      b.notes ? String(b.notes) : null,
    ].filter(Boolean).join(' · ').slice(0, 500);
    await models.GirviPayment.create({
      loan_id: loan.loan_id,
      store_id: loan.store_id,
      payment_date: new Date(),
      type: 'Auction',
      amount: round2(kept),
      interest_amount: round2(interestPart),
      principal_amount: principalPart,
      payment_mode: b.payment_mode,
      payment_reference: b.payment_reference ? String(b.payment_reference).slice(0, 60) : null,
      notes: note || null,
      created_by: userIdOf(req),
    }, { transaction });
    await loan.update({
      status: 'Auctioned',
      closed_at: new Date(),
      auction_amount: amount,
      principal_outstanding: 0,
      interest_carry: 0,
      interest_from: d.as_of,
      interest_paid: round2(n(loan.interest_paid) + interestPart),
      notes: [loan.notes, note].filter(Boolean).join('\n'),
      updated_at: new Date(),
    }, { transaction });
    await transaction.commit();
    return done(res, loan, `${loan.loan_number} auctioned${surplus > 0 ? ` · pay Rs ${surplus} surplus to the customer` : surplus < 0 ? ` · Rs ${-surplus} not recovered` : ''}`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`auctionLoan: ${error.message}`);
    return fail(res, 500, 'Could not record the auction');
  }
};

/** GET /girvi/summary — figures for the top of the screen */
const summary = async (req, res) => {
  try {
    const where = { status: 'Active' };
    if (req.query.store_id) where.store_id = req.query.store_id;
    const loans = await models.GirviLoan.findAll({ where });
    const asOf = today();
    const all = loans.map((l) => dues(l, asOf));
    return done(res, {
      active: loans.length,
      principal: round2(all.reduce((t, x) => t + x.principal, 0)),
      interest_due: round2(all.reduce((t, x) => t + x.interest, 0)),
      overdue: all.filter((x) => x.overdue_days > 0).length,
      fine_weight: grams(loans.reduce((t, l) => t + n(l.fine_weight), 0)),
      due_in_7_days: loans.filter((l) => l.due_date >= asOf && daysBetween(asOf, l.due_date) <= 7).length,
    });
  } catch (error) {
    Logger.error(`girvi summary: ${error.message}`);
    return fail(res, 500, 'Could not load the summary');
  }
};

module.exports = { listLoans, getLoan, createLoan, receivePayment, topUp, renewLoan, auctionLoan, summary, dues };

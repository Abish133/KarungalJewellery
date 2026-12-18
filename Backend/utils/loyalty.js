'use strict';
/**
 * Loyalty points: 1 point for every Rs 1,000 billed; 1 point is worth Rs 10 when used
 * (about 1% back). Change the two numbers below to change the programme.
 */
const models = require('../models');

const RUPEES_PER_POINT = 1000;
const POINT_VALUE = 10;

const pointsFor = (amount) => Math.floor((parseFloat(amount) || 0) / RUPEES_PER_POINT);

/** Add (or with negative points, remove) points and keep the customer's balance in step. */
async function addPoints({ customer_id, points, reason, reference_type, reference_id, user_id }, transaction) {
  const p = parseInt(points, 10) || 0;
  if (!customer_id || !p) return 0;
  const customer = await models.Customer.findByPk(customer_id, { transaction });
  if (!customer) return 0;
  const current = parseInt(customer.loyalty_points, 10) || 0;
  const applied = p < 0 ? -Math.min(current, -p) : p; // never below zero
  if (!applied) return 0;
  await models.LoyaltyEntry.create({
    customer_id, points: applied, reason, reference_type: reference_type || null, reference_id: reference_id || null,
    created_by: user_id || null, created_at: new Date(),
  }, { transaction });
  await customer.update({ loyalty_points: current + applied }, { transaction });
  return applied;
}

/** Points earned on a bill. */
const awardForSale = (sale, user_id, transaction) =>
  addPoints({ customer_id: sale.customer_id, points: pointsFor(sale.final_amount), reason: 'Earned on bill', reference_type: 'Sale', reference_id: sale.sale_id, user_id }, transaction);

/** Take back whatever a bill earned (used when the bill is cancelled). */
async function reverseForSale(sale, user_id, transaction) {
  const earned = await models.LoyaltyEntry.sum('points', { where: { reference_type: 'Sale', reference_id: sale.sale_id }, transaction });
  if (earned > 0) {
    await addPoints({ customer_id: sale.customer_id, points: -earned, reason: 'Bill cancelled', reference_type: 'Sale', reference_id: sale.sale_id, user_id }, transaction);
  }
}

module.exports = { RUPEES_PER_POINT, POINT_VALUE, pointsFor, addPoints, awardForSale, reverseForSale };

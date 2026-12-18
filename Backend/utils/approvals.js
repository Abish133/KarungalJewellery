'use strict';
/**
 * Approval for big discounts and prices below today's rate.
 *
 * A bill needs approval when its total discount is more than the store's limit
 * (as % of the value before discount and GST), or a line is priced at a rate more
 * than the limit below today's rate. Admins and approvers are never stopped. Others
 * need an approved request for the same customer, made in the last hour, that covers
 * the bill's discount and rate drop.
 */
const { Op } = require('sequelize');
const models = require('../models');

const VALID_MINUTES = 60;
const n = (v) => Number(v) || 0;
const r2 = (v) => Math.round(n(v) * 100) / 100;

const userIdOf = (req) => (req.user && (req.user.employee_id || req.user.id)) || null;
const canApprove = (user) => !!user && (user.isAdmin
  || (Array.isArray(user.screenAccess) && user.screenAccess.includes('approvals'))
  || (Array.isArray(user.permissions) && (user.permissions.includes('all') || user.permissions.includes('approve'))));

async function settingsFor(storeId) {
  if (!storeId) return null;
  return models.ApprovalSetting.findOne({ where: { store_id: storeId } });
}

/** Today's rate for each (category, purity): the purity's own rate, else the pure-metal rate. */
async function todaysRates(categoryIds) {
  if (!categoryIds.length) return [];
  return models.sequelize.query(`
    SELECT category_id, purity_percentage, rate_per_gram FROM rate_masters
    WHERE is_deleted = 0 AND category_id IN (:ids) ORDER BY rate_date DESC, rate_id DESC`,
  { replacements: { ids: categoryIds }, type: models.sequelize.QueryTypes.SELECT });
}

/** How much discount and rate cut a bill carries. */
async function evaluate(sale, items) {
  const lines = Array.isArray(items) ? items : [];
  let base = 0;
  let lineDiscount = 0;
  for (const it of lines) {
    const qty = parseInt(it.quantity, 10) || 1;
    const taxable = n(it.item_price) - n(it.gst_amount) * qty;
    base += taxable + n(it.discount_amount);
    lineDiscount += n(it.discount_amount);
  }
  const discount = r2(lineDiscount + n(sale && sale.discount_amount));
  const discountPercent = base > 0 ? r2((discount / base) * 100) : 0;

  const productIds = [...new Set(lines.map((l) => parseInt(l.product_id, 10)).filter(Boolean))];
  const products = productIds.length
    ? await models.Product.findAll({ where: { product_id: productIds }, attributes: ['product_id', 'product_name', 'category_id'] })
    : [];
  const byId = new Map(products.map((p) => [p.product_id, p]));
  const rates = await todaysRates([...new Set(products.map((p) => p.category_id).filter(Boolean))]);

  const drops = [];
  for (const it of lines) {
    const p = byId.get(parseInt(it.product_id, 10));
    const rate = n(it.rate_per_gram);
    if (!p || !(rate > 0)) continue;
    const mine = rates.filter((x) => x.category_id === p.category_id);
    const purity = n(it.purity_percentage);
    const exact = it.rate_basis === 'purity'
      && mine.find((x) => x.purity_percentage !== null && Math.abs(n(x.purity_percentage) - purity) < 0.05);
    const ref = exact || mine.find((x) => x.purity_percentage === null);
    if (!ref || !(n(ref.rate_per_gram) > 0)) continue;
    const today = n(ref.rate_per_gram);
    const drop = r2(((today - rate) / today) * 100);
    if (drop > 0) drops.push({ product_id: p.product_id, product_name: p.product_name, rate, today_rate: today, drop_percent: drop });
  }
  return {
    discount_amount: discount,
    discount_percent: discountPercent,
    rate_drops: drops,
    rate_drop_percent: drops.reduce((m, d) => Math.max(m, d.drop_percent), 0),
    bill_amount: r2(sale && sale.final_amount),
  };
}

/** What in the bill is over the store's limits (empty when nothing is). */
function overLimits(ev, settings) {
  const reasons = [];
  if (ev.discount_percent > n(settings.max_discount_percent)) {
    reasons.push(`discount ${ev.discount_percent}% is above ${n(settings.max_discount_percent)}%`);
  }
  if (ev.rate_drop_percent > n(settings.max_rate_drop_percent)) {
    reasons.push(`rate is ${ev.rate_drop_percent}% below today's (limit ${n(settings.max_rate_drop_percent)}%)`);
  }
  return reasons;
}

/**
 * Call before saving a bill. Returns null when it may be saved, otherwise the details
 * to send back ({ approval_required: true, ... }).
 */
async function gate(req, kind = 'Sale') {
  const sale = req.body && req.body.sale;
  const items = req.body && req.body.sale_items;
  if (!sale || !Array.isArray(items)) return null;
  const settings = await settingsFor(sale.store_id);
  if (!settings || !settings.enabled) return null;
  if (canApprove(req.user)) return null;
  const ev = await evaluate(sale, items);
  const reasons = overLimits(ev, settings);
  if (!reasons.length) return null;

  const since = new Date(Date.now() - VALID_MINUTES * 60000);
  const approved = await models.ApprovalRequest.findAll({
    where: {
      status: 'Approved',
      store_id: sale.store_id,
      customer_id: sale.customer_id || null,
      requested_by: userIdOf(req),
      decided_at: { [Op.gte]: since },
    },
  });
  const covered = approved.some((a) => n(a.discount_percent) + 0.01 >= ev.discount_percent && n(a.rate_drop_percent) + 0.01 >= ev.rate_drop_percent);
  if (covered) return null;
  return { approval_required: true, kind, reasons, ...ev, limits: { max_discount_percent: n(settings.max_discount_percent), max_rate_drop_percent: n(settings.max_rate_drop_percent) } };
}

module.exports = { gate, evaluate, overLimits, settingsFor, canApprove, userIdOf, VALID_MINUTES };

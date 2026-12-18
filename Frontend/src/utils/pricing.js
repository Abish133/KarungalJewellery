/**
 * One price calculation for every bill screen (new sale, edit sale, new estimate, edit estimate).
 *
 *   net weight   = gross weight − stone weight
 *   fine weight  = net weight × purity %
 *   metal value  = fine weight × pure-metal rate      (rate_basis 'fine')
 *               or net weight × rate for that purity  (rate_basis 'purity', e.g. a 22K rate)
 *   VA           = metal value × VA %
 *   taxable      = metal value + VA + stone charges − discount            (per piece)
 *   GST          = taxable × GST %                                         (per piece, stored as gst_amount)
 *   item price   = (taxable + GST) × quantity                              (whole line, stored as item_price)
 *
 * discount_amount is for the whole line and is spread over its pieces before GST.
 */
const n = (v) => {
  const x = parseFloat(v);
  return Number.isFinite(x) ? x : 0;
};

export function priceLine(item) {
  const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
  const weight = n(item.weight);
  const stoneWeight = n(item.stone_weight);
  const purity = n(item.purity_percentage);
  const rate = n(item.rate_per_gram);
  const vaPercent = n(item.value_added);
  const stoneCharges = n(item.stone_charges);
  const gstPercent = n(item.gst_percentage);
  const discount = Math.max(0, n(item.discount_amount));
  const basis = item.rate_basis === 'purity' ? 'purity' : 'fine';

  const netWeight = Math.max(0, weight - stoneWeight);
  const fineWeight = (netWeight * purity) / 100;
  const metalValue = basis === 'purity' ? netWeight * rate : fineWeight * rate;
  const vaAmount = (metalValue * vaPercent) / 100;
  const beforeDiscount = metalValue + vaAmount + stoneCharges;
  const discountPerPiece = Math.min(discount / quantity, beforeDiscount);
  const taxable = beforeDiscount - discountPerPiece;
  const gst = (taxable * gstPercent) / 100;
  const unit = taxable + gst;

  return {
    ...item,
    rate_basis: basis,
    net_weight: netWeight.toFixed(3),
    fine_weight: fineWeight.toFixed(3),
    gold_value: metalValue.toFixed(2),
    value_added_amount: vaAmount.toFixed(2),
    discount_amount: (discountPerPiece * quantity).toFixed(2),
    taxable_amount: (taxable * quantity).toFixed(2),
    gst_amount: gst.toFixed(2),
    unit_price: unit.toFixed(2),
    total_price: (unit * quantity).toFixed(2),
    item_price: (unit * quantity).toFixed(2),
  };
}

/** Fields that change the price of a line. */
export const PRICE_FIELDS = [
  'weight', 'stone_weight', 'purity_percentage', 'rate_per_gram', 'rate_basis',
  'value_added', 'stone_charges', 'gst_percentage', 'discount_amount', 'quantity',
];

const rateList = (rates) => {
  if (Array.isArray(rates)) return rates;
  return rates?.data || rates?.results || [];
};

/**
 * The rate to use for a metal and purity:
 *  1. the latest rate entered for exactly this purity → priced on net weight
 *  2. otherwise the latest pure-metal rate (no purity) → priced on fine weight
 * Returns null when the metal has no rate yet.
 */
export function pickRate(rates, categoryId, purity) {
  const list = rateList(rates)
    .filter((r) => String(r.category_id) === String(categoryId) && !r.is_deleted)
    .sort((a, b) => String(b.rate_date || '').localeCompare(String(a.rate_date || '')) || (b.rate_id || 0) - (a.rate_id || 0));
  if (!list.length) return null;
  const p = n(purity);
  const exact = p > 0 && list.find((r) => r.purity_percentage !== null && r.purity_percentage !== undefined && Math.abs(n(r.purity_percentage) - p) < 0.05);
  if (exact) return { rate: n(exact.rate_per_gram), basis: 'purity', label: `${n(exact.purity_percentage)}% rate` };
  const base = list.find((r) => r.purity_percentage === null || r.purity_percentage === undefined);
  if (base) return { rate: n(base.rate_per_gram), basis: 'fine', label: 'pure-metal rate' };
  return null;
}

/** Apply pickRate to a line (keeps the typed rate when the metal has no rate). */
export function withRate(item, rates, categoryId) {
  const picked = pickRate(rates, categoryId, item.purity_percentage);
  if (!picked) return item;
  return { ...item, rate_per_gram: picked.rate.toFixed(2), rate_basis: picked.basis };
}

/** Common karat purities for the rate screen. */
export const PURITY_PRESETS = [
  { label: '24K (99.9%)', value: 99.9 },
  { label: '22K (91.6%)', value: 91.6 },
  { label: '20K (83.3%)', value: 83.3 },
  { label: '18K (75%)', value: 75 },
  { label: '14K (58.5%)', value: 58.5 },
];

'use strict';
/**
 * Shared billing helpers used by sales, estimates and purchases.
 * Every function takes the caller's transaction so it joins the same unit of work.
 */
const models = require('../models');

const PAYMENT_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** Weight that belongs to `qty` pieces of a "seconds" product (weight-tracked stock). */
const secondsWeight = (product, qty) => {
  if (!product || !product.is_Seconds) return 0;
  const perPiece = (parseFloat(product.overall_weight) || 0) / (parseInt(product.quantity, 10) || 1);
  return perPiece * qty;
};

/**
 * Put `quantity` pieces of a product back into a store's stock (cancel, return, purchase).
 * Adds to the newest inventory row, or creates one when the product has none in that store.
 */
async function addStock({ store_id, product_id, quantity, weight, user_id }, transaction) {
  const qty = parseInt(quantity, 10) || 0;
  if (!product_id || !store_id || qty <= 0) return null;

  const product = await models.Product.findByPk(product_id, { transaction });
  const extraWeight = weight !== undefined && weight !== null ? parseFloat(weight) || 0 : secondsWeight(product, qty);

  let row = await models.Inventory.findOne({
    where: { store_id, product_id, is_deleted: false },
    order: [['created_at', 'DESC']],
    transaction,
  });

  if (row) {
    row.available_quantity = (parseInt(row.available_quantity, 10) || 0) + qty;
    row.overall_weight = (parseFloat(row.overall_weight) || 0) + extraWeight;
    row.updated_at = new Date();
    await row.save({ transaction });
  } else {
    row = await models.Inventory.create({
      store_id,
      product_id,
      available_quantity: qty,
      reserved_quantity: 0,
      overall_weight: extraWeight || secondsWeight(product, qty) || parseFloat(product?.weight || 0) * qty,
      created_by: user_id || null,
      updated_by: user_id || null,
      created_at: new Date(),
      updated_at: new Date(),
    }, { transaction });
  }
  return row;
}

/**
 * Take `quantity` pieces out of a store's stock following the store's FIFO/LIFO setting.
 * Throws when there is not enough stock, so the caller's transaction rolls back.
 */
async function removeStock({ store_id, product_id, quantity }, transaction) {
  let remaining = parseInt(quantity, 10) || 0;
  if (!product_id || !store_id || remaining <= 0) return;

  const settings = await models.InventorySettings.findOne({
    where: { store_id, is_deleted: false },
    transaction,
  });
  const order = settings && settings.inventory_stock_type === 1 ? 'DESC' : 'ASC';
  const product = await models.Product.findByPk(product_id, { transaction });

  const rows = await models.Inventory.findAll({
    where: {
      store_id,
      product_id,
      is_deleted: false,
      available_quantity: { [models.Sequelize.Op.gt]: 0 },
    },
    order: [['created_at', order]],
    transaction,
  });

  for (const row of rows) {
    if (remaining <= 0) break;
    const take = Math.min(row.available_quantity, remaining);
    row.available_quantity -= take;
    if (product && product.is_Seconds) {
      row.overall_weight = (parseFloat(row.overall_weight) || 0) - secondsWeight(product, take);
    }
    remaining -= take;
    await row.save({ transaction });
  }

  if (remaining > 0) {
    const name = product ? product.product_name : `product ${product_id}`;
    const err = new Error(`Not enough stock for ${name} (short by ${remaining})`);
    err.statusCode = 400;
    throw err;
  }
}

/** Copy each product's HUID (and HSN when missing) onto bill lines. */
async function stampHuid(items, transaction) {
  const ids = [...new Set(items.map((i) => i.product_id).filter(Boolean))];
  if (!ids.length) return items;
  const products = await models.Product.findAll({
    where: { product_id: ids },
    attributes: ['product_id', 'huid', 'hsn_code'],
    transaction,
  });
  const byId = new Map(products.map((p) => [p.product_id, p]));
  // A scanned piece tag carries that piece's own HUID
  const pieceIds = items.map((i) => parseInt(i.piece_id, 10)).filter(Boolean);
  const pieces = pieceIds.length && models.ProductPiece
    ? await models.ProductPiece.findAll({ where: { piece_id: pieceIds }, attributes: ['piece_id', 'huid'], transaction })
    : [];
  const pieceHuid = new Map(pieces.map((p) => [p.piece_id, p.huid]));
  return items.map((item) => {
    const p = byId.get(parseInt(item.product_id, 10));
    return {
      ...item,
      huid: item.huid || pieceHuid.get(parseInt(item.piece_id, 10)) || (p && p.huid) || null,
      hsn_code: item.hsn_code || (p && p.hsn_code) || null,
    };
  });
}

/** GST of a whole line: bill lines carry GST per piece and the price for the whole line. */
const lineGst = (item) => (parseFloat(item.gst_amount) || 0) * (parseInt(item.quantity, 10) || 1);

/**
 * Split the GST on a bill. Intra-state: half CGST, half SGST. Inter-state: all IGST.
 * taxable = sum of line prices before GST.
 */
function gstSplit(items, isInterstate) {
  let gst = 0;
  let gross = 0;
  for (const item of items) {
    gst += lineGst(item);
    gross += parseFloat(item.item_price) || 0;
  }
  gst = round2(gst);
  const taxable = round2(gross - gst);
  if (isInterstate) {
    return { taxable_amount: taxable, cgst_amount: 0, sgst_amount: 0, igst_amount: gst };
  }
  const cgst = round2(gst / 2);
  return { taxable_amount: taxable, cgst_amount: cgst, sgst_amount: round2(gst - cgst), igst_amount: 0 };
}

/** Clean a payments array coming from the client: valid modes, positive amounts. */
function normalizePayments(payments) {
  if (!Array.isArray(payments)) return [];
  return payments
    .map((p) => ({
      payment_mode: p.payment_mode,
      amount: round2(p.amount),
      reference_no: p.reference_no ? String(p.reference_no).slice(0, 100) : null,
    }))
    .filter((p) => PAYMENT_MODES.includes(p.payment_mode) && p.amount > 0);
}

/** Replace the stored payment split of a bill. */
async function savePayments({ reference_type, reference_id, store_id, payments, user_id }, transaction) {
  await models.BillPayment.destroy({ where: { reference_type, reference_id }, transaction });
  const rows = normalizePayments(payments);
  if (!rows.length) return [];
  return models.BillPayment.bulkCreate(
    rows.map((p) => ({
      ...p,
      reference_type,
      reference_id,
      store_id: store_id || null,
      created_by: user_id || null,
      created_at: new Date(),
      updated_at: new Date(),
    })),
    { transaction },
  );
}

module.exports = {
  PAYMENT_MODES,
  round2,
  lineGst,
  addStock,
  removeStock,
  stampHuid,
  gstSplit,
  normalizePayments,
  savePayments,
};

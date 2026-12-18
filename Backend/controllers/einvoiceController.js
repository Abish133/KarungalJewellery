'use strict';
/**
 * GST e-invoice: builds the IRP JSON (schema 1.1) for B2B bills so it can be uploaded on
 * the e-invoice portal or through a GSP, and stores the IRN / acknowledgement / signed QR
 * that the portal returns. (Gold jewellery, HSN chapter 71, does not need an e-way bill.)
 */
const { Op } = require('sequelize');
const models = require('../models');
const { Logger } = require('../utils');
const { fail, done } = require('./stockOpsController');

const r2 = (v) => Math.round((Number(v) || 0) * 100) / 100;
const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const pinOf = (addr) => (String(addr || '').match(/\b[1-9]\d{5}\b/) || [])[0] || null;
const ddmmyyyy = (d) => {
  const x = new Date(d);
  return `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}`;
};
const clip = (s, max) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, max);
/** A place name of at least 3 characters for "Loc". */
const placeOf = (state, address) => {
  const parts = String(address || '').split(/[,\n]/).map((x) => x.replace(/\b\d{6}\b/, '').trim()).filter((x) => x.length >= 3 && !/^\d+$/.test(x));
  return clip(parts[parts.length - 1] || state || '', 50);
};

async function loadSale(saleId) {
  return models.Sale.findByPk(saleId, {
    include: [
      { model: models.Customer, attributes: ['customer_id', 'name', 'phone', 'address', 'gstin', 'state', 'email'] },
      { model: models.SaleItems, include: [{ model: models.Product, attributes: ['product_name', 'product_code'] }] },
    ],
  });
}

/** Build one invoice's JSON, or the reasons it cannot be built. */
function build(sale, store) {
  const problems = [];
  const buyer = sale.Customer || {};
  const buyerGstin = String(buyer.gstin || '').toUpperCase();
  const sellerGstin = String(store?.GSTIN || '').toUpperCase();
  if (!GSTIN_RE.test(sellerGstin)) problems.push('Shop GSTIN missing or invalid (Store screen)');
  if (!GSTIN_RE.test(buyerGstin)) problems.push('Customer GSTIN missing or invalid');
  const sellerPin = pinOf(store?.address);
  const buyerPin = pinOf(buyer.address);
  if (!sellerPin) problems.push('Shop address has no 6-digit PIN code');
  if (!buyerPin) problems.push('Customer address has no 6-digit PIN code');
  if (sale.status !== 'Active') problems.push('Bill is cancelled');

  const inter = !!sale.is_interstate;
  const items = (sale.SaleItems || []).map((it, i) => {
    const qty = parseInt(it.quantity, 10) || 1;
    const gstTotal = r2(Number(it.gst_amount) * qty);
    const ass = r2(Number(it.item_price) - gstTotal);
    const disc = r2(it.discount_amount);
    const tot = r2(ass + disc);
    const hsn = String(it.hsn_code || '').replace(/\D/g, '');
    if (hsn.length < 4) problems.push(`Item ${i + 1}: HSN code missing`);
    const cgst = inter ? 0 : r2(gstTotal / 2);
    return {
      SlNo: String(i + 1),
      PrdDesc: clip(it.Product?.product_name || 'Jewellery', 300),
      IsServc: 'N',
      HsnCd: hsn,
      Qty: qty,
      Unit: 'PCS',
      UnitPrice: r2(tot / qty),
      TotAmt: tot,
      Discount: disc,
      AssAmt: ass,
      GstRt: Number(it.gst_percentage) || 3,
      IgstAmt: inter ? gstTotal : 0,
      CgstAmt: cgst,
      SgstAmt: inter ? 0 : r2(gstTotal - cgst),
      TotItemVal: r2(ass + gstTotal),
    };
  });
  if (!items.length) problems.push('Bill has no items');

  const assVal = r2(items.reduce((t, x) => t + x.AssAmt, 0));
  const cg = r2(items.reduce((t, x) => t + x.CgstAmt, 0));
  const sg = r2(items.reduce((t, x) => t + x.SgstAmt, 0));
  const ig = r2(items.reduce((t, x) => t + x.IgstAmt, 0));
  const billDisc = r2(sale.discount_amount);
  const total = r2(sale.final_amount);
  const rnd = r2(total - (assVal + cg + sg + ig - billDisc));

  const json = {
    Version: '1.1',
    TranDtls: { TaxSch: 'GST', SupTyp: 'B2B', RegRev: 'N', IgstOnIntra: 'N' },
    DocDtls: { Typ: 'INV', No: clip(sale.invoice_id, 16), Dt: ddmmyyyy(sale.sale_date) },
    SellerDtls: {
      Gstin: sellerGstin, LglNm: clip(store?.store_name, 100), Addr1: clip(store?.address, 100) || 'NA',
      Loc: placeOf(store?.state, store?.address) || 'NA', Pin: Number(sellerPin) || 0, Stcd: sellerGstin.slice(0, 2),
      ...(store?.phone ? { Ph: String(store.phone).replace(/\D/g, '').slice(-12) } : {}),
      ...(store?.email ? { Em: clip(store.email, 100) } : {}),
    },
    BuyerDtls: {
      Gstin: buyerGstin, LglNm: clip(buyer.name, 100), Pos: (inter ? buyerGstin : sellerGstin).slice(0, 2),
      Addr1: clip(buyer.address, 100) || 'NA', Loc: placeOf(buyer.state, buyer.address) || 'NA', Pin: Number(buyerPin) || 0, Stcd: buyerGstin.slice(0, 2),
      ...(buyer.phone ? { Ph: String(buyer.phone).replace(/\D/g, '').slice(-12) } : {}),
    },
    ItemList: items,
    ValDtls: { AssVal: assVal, CgstVal: cg, SgstVal: sg, IgstVal: ig, Discount: billDisc, RndOffAmt: rnd, TotInvVal: total },
  };
  if (Math.abs(rnd) > 10) problems.push(`Bill total differs from the items by Rs ${rnd}`);
  if (!inter && buyerGstin && sellerGstin && buyerGstin.slice(0, 2) !== sellerGstin.slice(0, 2)) problems.push('Customer is in another state but the bill has CGST/SGST');
  return { json, problems };
}

async function storeFor(sale) {
  return models.Store.findByPk(sale.store_id);
}

/** GET /einvoice?from=&to=&store_id= — B2B bills (customer has a GSTIN) and their e-invoice status */
const listBills = async (req, res) => {
  try {
    const from = /^\d{4}-\d{2}-\d{2}$/.test(req.query.from || '') ? req.query.from : null;
    const to = /^\d{4}-\d{2}-\d{2}$/.test(req.query.to || '') ? req.query.to : from;
    if (!from) return fail(res, 400, 'Choose the period');
    const where = { sale_date: { [Op.between]: [`${from} 00:00:00`, `${to} 23:59:59`] }, status: 'Active' };
    if (req.query.store_id) where.store_id = req.query.store_id;
    const sales = await models.Sale.findAll({
      where,
      include: [
        { model: models.Customer, attributes: ['customer_id', 'name', 'phone', 'address', 'gstin', 'state'], where: { gstin: { [Op.and]: [{ [Op.ne]: null }, { [Op.ne]: '' }] } } },
        { model: models.SaleItems, include: [{ model: models.Product, attributes: ['product_name'] }] },
      ],
      order: [['sale_date', 'ASC'], ['sale_id', 'ASC']],
    });
    const stores = new Map();
    const rows = [];
    for (const s of sales) {
      if (!stores.has(s.store_id)) stores.set(s.store_id, await storeFor(s));
      const { problems } = build(s, stores.get(s.store_id));
      rows.push({
        sale_id: s.sale_id, invoice_id: s.invoice_id, sale_date: s.sale_date, final_amount: s.final_amount,
        customer_name: s.Customer?.name, customer_gstin: s.Customer?.gstin,
        irn: s.irn, irn_ack_no: s.irn_ack_no, irn_ack_date: s.irn_ack_date, has_qr: !!s.irn_signed_qr, problems,
      });
    }
    return done(res, rows);
  } catch (error) {
    Logger.error(`einvoice list: ${error.message}`);
    return fail(res, 500, 'Could not load the bills');
  }
};

/** GET /einvoice/json?sale_ids=1,2 — the IRP upload file (an array of invoices) */
const exportJson = async (req, res) => {
  try {
    const ids = String(req.query.sale_ids || '').split(',').map((x) => parseInt(x, 10)).filter(Boolean).slice(0, 100);
    if (!ids.length) return fail(res, 400, 'Choose the bills');
    const out = [];
    const skipped = [];
    for (const id of ids) {
      const sale = await loadSale(id);
      if (!sale) { skipped.push({ sale_id: id, problems: ['Bill not found'] }); continue; }
      const { json, problems } = build(sale, await storeFor(sale));
      if (problems.length) skipped.push({ sale_id: id, invoice_id: sale.invoice_id, problems });
      else out.push(json);
    }
    return done(res, { invoices: out, skipped }, `${out.length} invoice(s) ready${skipped.length ? `, ${skipped.length} need fixing` : ''}`);
  } catch (error) {
    Logger.error(`einvoice json: ${error.message}`);
    return fail(res, 500, 'Could not build the e-invoice file');
  }
};

/** PUT /einvoice/:saleId  body: { irn, ack_no, ack_date, signed_qr } — what the portal returned */
const saveIrn = async (req, res) => {
  try {
    const sale = await models.Sale.findByPk(req.params.saleId);
    if (!sale) return fail(res, 404, 'Bill not found');
    const b = req.body || {};
    const irn = String(b.irn || '').trim().toLowerCase();
    if (irn && !/^[0-9a-f]{64}$/.test(irn)) return fail(res, 400, 'IRN is 64 letters/digits (0-9, a-f)');
    const ackDate = b.ack_date ? new Date(b.ack_date) : null;
    if (ackDate && Number.isNaN(ackDate.getTime())) return fail(res, 400, 'Acknowledgement date is not a date');
    await sale.update({
      irn: irn || null,
      irn_ack_no: b.ack_no ? String(b.ack_no).trim().slice(0, 30) : null,
      irn_ack_date: ackDate,
      irn_signed_qr: b.signed_qr ? String(b.signed_qr).trim().slice(0, 8000) : null,
    }, { hooks: false });
    return done(res, { sale_id: sale.sale_id, irn: sale.irn }, irn ? 'IRN saved — it now prints on the invoice' : 'IRN cleared');
  } catch (error) {
    Logger.error(`einvoice save: ${error.message}`);
    return fail(res, 500, 'Could not save the IRN');
  }
};

module.exports = { listBills, exportJson, saveIrn, build };

'use strict';
/**
 * Read-only business reports. Every report takes ?from=YYYY-MM-DD&to=YYYY-MM-DD
 * (defaults: today) and optional ?store_id.
 */
const models = require('../models');
const { responseHandler, Logger } = require('../utils');

const { sequelize } = models;
const q = (sql, replacements) => sequelize.query(sql, { replacements, type: sequelize.QueryTypes.SELECT });
const n = (v) => Math.round((parseFloat(v) || 0) * 100) / 100;

const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

/** Date range + optional store filter shared by all reports. */
const range = (req) => {
  const from = /^\d{4}-\d{2}-\d{2}$/.test(req.query.from || '') ? req.query.from : today();
  const to = /^\d{4}-\d{2}-\d{2}$/.test(req.query.to || '') ? req.query.to : from;
  const storeId = parseInt(req.query.store_id, 10) || null;
  return { from: `${from} 00:00:00`, to: `${to} 23:59:59`, fromDay: from, toDay: to, storeId };
};
const storeClause = (alias, storeId) => (storeId ? ` AND ${alias}.store_id = :storeId` : '');

const send = (res, data) => responseHandler(res, { data, status: 'success', message: 'ok', statusCode: 200, error: null });
const wrap = (name, fn) => async (req, res) => {
  try {
    return send(res, await fn(req));
  } catch (error) {
    Logger.error(`report ${name}: ${error.message}`, { stack: error.stack });
    return responseHandler(res, { data: null, status: 'error', message: `Could not build the ${name} report`, statusCode: 500, error: error.message });
  }
};

// ------------------------------------------------------------------ day book
/** Money in and out for the period, split by payment mode. */
const dayBook = wrap('day book', async (req) => {
  const r = range(req);
  const p = { from: r.from, to: r.to, storeId: r.storeId };

  const [sales] = await q(`
    SELECT COUNT(*) bills, COALESCE(SUM(s.final_amount),0) amount, COALESCE(SUM(s.cgst_amount+s.sgst_amount+s.igst_amount),0) gst
    FROM sales s WHERE s.status='Active' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}`, p);
  const [cancelled] = await q(`
    SELECT COUNT(*) bills, COALESCE(SUM(s.final_amount),0) amount
    FROM sales s WHERE s.status='Cancelled' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}`, p);
  const [estimates] = await q(`
    SELECT COUNT(*) bills, COALESCE(SUM(e.final_amount),0) amount
    FROM estimates e WHERE e.status IN ('Active','Expired') AND e.estimate_date BETWEEN :from AND :to ${storeClause('e', r.storeId)}`, p);

  // Money received, by mode
  const salePayments = await q(`
    SELECT bp.payment_mode mode, SUM(bp.amount) amount FROM bill_payments bp
    JOIN sales s ON s.sale_id = bp.reference_id AND bp.reference_type='Sale'
    WHERE s.status='Active' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}
    GROUP BY bp.payment_mode`, p);
  const estimatePayments = await q(`
    SELECT e.payment_mode mode,
      SUM(CASE WHEN e.is_credit THEN COALESCE((SELECT cl.paid_amount FROM credit_ledgers cl WHERE cl.reference_type='Estimate'
        AND cl.reference_id=e.estimate_id AND cl.parent_credit_id IS NULL LIMIT 1),0) ELSE e.final_amount END) amount
    FROM estimates e WHERE e.status IN ('Active','Expired') AND e.estimate_date BETWEEN :from AND :to ${storeClause('e', r.storeId)}
    GROUP BY e.payment_mode`, p);
  // Settlement entries; debit notes (purchase returns) reduce vendor dues without any money moving
  const settlements = await q(`
    SELECT COALESCE(cl.payment_mode,'Cash') mode, cl.reference_type ref, SUM(cl.paid_amount) amount FROM credit_ledgers cl
    WHERE cl.parent_credit_id IS NOT NULL AND cl.is_deleted=0 AND cl.payment_date BETWEEN :from AND :to ${storeClause('cl', r.storeId)}
      AND NOT (cl.payment_mode IS NULL AND cl.payment_reference LIKE 'DN-%')
    GROUP BY COALESCE(cl.payment_mode,'Cash'), cl.reference_type`, p);
  const schemePayments = await q(`
    SELECT sp.payment_mode mode, SUM(sp.amount) amount FROM scheme_payments sp
    JOIN scheme_members sm ON sm.member_id = sp.member_id
    WHERE sp.paid_on BETWEEN :from AND :to ${storeClause('sm', r.storeId)} GROUP BY sp.payment_mode`, p);
  // What was paid when purchases were made (credit purchases: only the amount paid up front)
  const purchasePaid = await q(`
    SELECT pu.payment_mode mode,
      SUM(CASE WHEN pu.is_credit THEN COALESCE((SELECT cl.paid_amount FROM credit_ledgers cl WHERE cl.reference_type='Purchase'
        AND cl.reference_id=pu.purchase_id AND cl.parent_credit_id IS NULL LIMIT 1),0) ELSE pu.final_amount END) amount
    FROM purchases pu WHERE pu.deleted_at IS NULL AND pu.purchase_date BETWEEN :from AND :to ${storeClause('pu', r.storeId)}
    GROUP BY pu.payment_mode`, p);
  const buybacks = await q(`
    SELECT b.payment_mode mode, SUM(b.amount) amount FROM buybacks b
    WHERE b.created_at BETWEEN :from AND :to ${storeClause('b', r.storeId)} GROUP BY b.payment_mode`, p);
  // Gold loans: money lent (loan, top-up) and money received (interest, principal, auction)
  const girvi = await q(`
    SELECT gp.payment_mode mode, CASE WHEN gp.type IN ('Loan','Top-up') THEN 'out' ELSE 'in' END dir, SUM(gp.amount) amount
    FROM girvi_payments gp WHERE gp.payment_date BETWEEN :from AND :to ${storeClause('gp', r.storeId)}
    GROUP BY gp.payment_mode, dir`, p);
  const advances = await q(`
    SELECT a.payment_mode mode, SUM(a.amount) amount FROM advance_receipts a
    WHERE a.receipt_date BETWEEN :from AND :to ${storeClause('a', r.storeId)} GROUP BY a.payment_mode`, p);
  const refunds = await q(`
    SELECT sr.refund_mode mode, SUM(sr.total_amount) amount FROM sale_returns sr
    WHERE sr.return_date BETWEEN :from AND :to ${storeClause('sr', r.storeId)} GROUP BY sr.refund_mode`, p);
  const finance = await q(`
    SELECT f.type, SUM(f.amount) amount, COUNT(*) entries FROM finance_transactions f
    WHERE COALESCE(f.is_deleted,0)=0 AND f.transaction_date BETWEEN :from AND :to ${storeClause('f', r.storeId)} GROUP BY f.type`, p);
  const [purchases] = await q(`
    SELECT COUNT(*) bills, COALESCE(SUM(pu.final_amount),0) amount FROM purchases pu
    WHERE pu.deleted_at IS NULL AND pu.purchase_date BETWEEN :from AND :to ${storeClause('pu', r.storeId)}`, p);

  const modes = {};
  const addMode = (rows, key, sign = 1) => rows.forEach((row) => {
    const m = row.mode || 'Cash';
    modes[m] = modes[m] || { mode: m, sales: 0, estimates: 0, collections: 0, advances: 0, schemes: 0, refunds: 0, buybacks: 0, vendor_paid: 0, girvi_in: 0, girvi_out: 0 };
    modes[m][key] += sign * n(row.amount);
  });
  addMode(salePayments, 'sales');
  addMode(estimatePayments, 'estimates');
  addMode(settlements.filter((s) => s.ref !== 'Purchase'), 'collections');
  addMode(settlements.filter((s) => s.ref === 'Purchase'), 'vendor_paid');
  addMode(purchasePaid, 'vendor_paid');
  addMode(advances, 'advances');
  addMode(schemePayments, 'schemes');
  addMode(refunds, 'refunds');
  addMode(buybacks, 'buybacks');
  addMode(girvi.filter((g) => g.dir === 'in'), 'girvi_in');
  addMode(girvi.filter((g) => g.dir === 'out'), 'girvi_out');
  const byMode = Object.values(modes).map((m) => ({
    ...m,
    net: n(m.sales + m.estimates + m.collections + m.advances + m.schemes + m.girvi_in - m.refunds - m.buybacks - m.vendor_paid - m.girvi_out),
  }));

  const income = n(finance.find((f) => f.type === 'Income')?.amount);
  const expense = n(finance.find((f) => f.type === 'Expense')?.amount);
  const totalIn = n(byMode.reduce((t, m) => t + m.sales + m.estimates + m.collections + m.advances + m.schemes + m.girvi_in, 0) + income);
  const totalOut = n(byMode.reduce((t, m) => t + m.refunds + m.buybacks + m.vendor_paid + m.girvi_out, 0) + expense);
  const cashRow = byMode.find((m) => m.mode === 'Cash');

  return {
    range: { from: r.fromDay, to: r.toDay },
    summary: {
      sales_bills: Number(sales.bills), sales_amount: n(sales.amount), sales_gst: n(sales.gst),
      cancelled_bills: Number(cancelled.bills), cancelled_amount: n(cancelled.amount),
      estimate_bills: Number(estimates.bills), estimate_amount: n(estimates.amount),
      purchase_bills: Number(purchases.bills), purchase_amount: n(purchases.amount),
      other_income: income, expenses: expense,
      refunds: n(refunds.reduce((t, x) => t + n(x.amount), 0)),
      advances: n(advances.reduce((t, x) => t + n(x.amount), 0)),
      collections: n(settlements.filter((s) => s.ref !== 'Purchase').reduce((t, x) => t + n(x.amount), 0)),
      vendor_payments: n(byMode.reduce((t, m) => t + m.vendor_paid, 0)),
      scheme_collections: n(schemePayments.reduce((t, x) => t + n(x.amount), 0)),
      buybacks: n(buybacks.reduce((t, x) => t + n(x.amount), 0)),
      girvi_received: n(byMode.reduce((t, m) => t + m.girvi_in, 0)),
      girvi_lent: n(byMode.reduce((t, m) => t + m.girvi_out, 0)),
      total_in: totalIn,
      total_out: totalOut,
      cash_in_hand_change: n((cashRow ? cashRow.net : 0) + income - expense),
    },
    by_mode: byMode,
  };
});

// ------------------------------------------------------------ sales register
const salesRegister = wrap('sales register', async (req) => {
  const r = range(req);
  const rows = await q(`
    SELECT s.sale_id, s.invoice_id, s.sale_date, s.status, s.payment_mode, s.is_credit, s.is_interstate,
      c.name customer_name, c.phone customer_phone, c.gstin customer_gstin,
      s.total_amount, s.discount_amount, s.taxable_amount, s.cgst_amount, s.sgst_amount, s.igst_amount,
      s.round_off, s.final_amount, e.full_name employee_name,
      (SELECT COALESCE(SUM(si.quantity),0) FROM sale_items si WHERE si.sale_id=s.sale_id) pieces,
      (SELECT COALESCE(SUM(si.weight*si.quantity),0) FROM sale_items si WHERE si.sale_id=s.sale_id) weight
    FROM sales s
    LEFT JOIN customers c ON c.customer_id = s.customer_id
    LEFT JOIN employee_masters e ON e.employee_id = s.employee_id
    WHERE s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}
    ORDER BY s.sale_date, s.sale_id`, { from: r.from, to: r.to, storeId: r.storeId });
  const active = rows.filter((x) => x.status === 'Active');
  const sum = (k) => n(active.reduce((t, x) => t + n(x[k]), 0));
  return {
    range: { from: r.fromDay, to: r.toDay },
    rows,
    totals: {
      bills: active.length, pieces: active.reduce((t, x) => t + Number(x.pieces || 0), 0), weight: sum('weight'),
      taxable: sum('taxable_amount'), cgst: sum('cgst_amount'), sgst: sum('sgst_amount'), igst: sum('igst_amount'),
      round_off: sum('round_off'), amount: sum('final_amount'),
    },
  };
});

// ----------------------------------------------------------- GST / HSN summary
const gstSummary = wrap('GST', async (req) => {
  const r = range(req);
  const p = { from: r.from, to: r.to, storeId: r.storeId };
  const split = await q(`
    SELECT CASE WHEN c.gstin IS NOT NULL AND c.gstin <> '' THEN 'B2B' ELSE 'B2C' END kind,
      COUNT(*) bills, SUM(s.taxable_amount) taxable, SUM(s.cgst_amount) cgst, SUM(s.sgst_amount) sgst, SUM(s.igst_amount) igst,
      SUM(s.final_amount) amount
    FROM sales s LEFT JOIN customers c ON c.customer_id = s.customer_id
    WHERE s.status='Active' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}
    GROUP BY kind`, p);
  const hsn = await q(`
    SELECT COALESCE(NULLIF(si.hsn_code,''),'(none)') hsn_code, SUM(si.quantity) quantity, SUM(si.weight*si.quantity) weight,
      SUM(si.item_price - si.gst_amount*si.quantity) taxable, SUM(si.gst_amount*si.quantity) gst, SUM(si.item_price) amount,
      MAX(si.gst_percentage) rate
    FROM sale_items si JOIN sales s ON s.sale_id = si.sale_id
    WHERE s.status='Active' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}
    GROUP BY COALESCE(NULLIF(si.hsn_code,''),'(none)') ORDER BY amount DESC`, p);
  const [credit] = await q(`
    SELECT COUNT(*) notes, COALESCE(SUM(sr.taxable_amount),0) taxable, COALESCE(SUM(sr.gst_amount),0) gst, COALESCE(SUM(sr.total_amount),0) amount
    FROM sale_returns sr WHERE sr.return_date BETWEEN :from AND :to ${storeClause('sr', r.storeId)}`, p);
  const [inward] = await q(`
    SELECT COALESCE(SUM(pi.gst_amount),0) gst, COALESCE(SUM(pi.item_price),0) amount FROM purchase_items pi
    JOIN purchases pu ON pu.purchase_id = pi.purchase_id
    WHERE pu.deleted_at IS NULL AND pu.purchase_date BETWEEN :from AND :to ${storeClause('pu', r.storeId)}`, p);
  const out = split.reduce((t, x) => t + n(x.cgst) + n(x.sgst) + n(x.igst), 0);
  return {
    range: { from: r.fromDay, to: r.toDay },
    outward: split.map((x) => ({ ...x, taxable: n(x.taxable), cgst: n(x.cgst), sgst: n(x.sgst), igst: n(x.igst), amount: n(x.amount) })),
    hsn: hsn.map((x) => ({ ...x, weight: n(x.weight), taxable: n(x.taxable), gst: n(x.gst), amount: n(x.amount) })),
    credit_notes: { notes: Number(credit.notes), taxable: n(credit.taxable), gst: n(credit.gst), amount: n(credit.amount) },
    inward: { gst: n(inward.gst), amount: n(inward.amount) },
    net_gst_payable: n(out - n(credit.gst) - n(inward.gst)),
  };
});

// ------------------------------------------------------------ stock & ageing
const stockReport = wrap('stock', async (req) => {
  const r = range(req);
  const rows = await q(`
    SELECT p.product_id, p.product_code, p.product_name, p.huid, p.hsn_code, p.weight, p.purity_percentage, p.fine_weight,
      p.is_Seconds, c.category_name, sc.subcategory_name, p.category_id, p.created_at,
      COALESCE(SUM(i.available_quantity),0) quantity, COALESCE(SUM(i.overall_weight),0) seconds_weight,
      MIN(i.created_at) first_stocked,
      (SELECT rm.rate_per_gram FROM rate_masters rm WHERE rm.category_id = p.category_id AND rm.is_deleted = false AND rm.purity_percentage IS NULL ORDER BY rm.rate_date DESC, rm.rate_id DESC LIMIT 1) rate
    FROM products p
    LEFT JOIN inventories i ON i.product_id = p.product_id AND i.is_deleted = 0 ${storeClause('i', r.storeId)}
    LEFT JOIN categories c ON c.category_id = p.category_id
    LEFT JOIN subcategories sc ON sc.subcategory_id = p.subcategory_id
    WHERE COALESCE(p.is_deleted,0) = 0
    GROUP BY p.product_id ORDER BY c.category_name, p.product_name`, { storeId: r.storeId });
  const now = Date.now();
  const bucket = (days) => (days <= 30 ? '0-30 days' : days <= 90 ? '31-90 days' : days <= 180 ? '91-180 days' : 'Over 180 days');
  const items = rows.map((x) => {
    const qty = Number(x.quantity) || 0;
    const gross = x.is_Seconds ? n(x.seconds_weight) : n((parseFloat(x.weight) || 0) * qty);
    const fine = x.is_Seconds ? n((gross * (parseFloat(x.purity_percentage) || 0)) / 100) : n((parseFloat(x.fine_weight) || 0) * qty);
    const days = Math.floor((now - new Date(x.first_stocked || x.created_at).getTime()) / 86400000);
    return { ...x, quantity: qty, gross_weight: gross, fine_weight_total: fine, rate: n(x.rate), metal_value: n(fine * (parseFloat(x.rate) || 0)), age_days: days, age_bucket: bucket(days) };
  });
  const inStock = items.filter((x) => x.quantity > 0 || x.gross_weight > 0);
  const byCategory = {};
  inStock.forEach((x) => {
    const k = x.category_name || 'Uncategorised';
    byCategory[k] = byCategory[k] || { category: k, pieces: 0, gross_weight: 0, fine_weight: 0, metal_value: 0 };
    byCategory[k].pieces += x.quantity;
    byCategory[k].gross_weight = n(byCategory[k].gross_weight + x.gross_weight);
    byCategory[k].fine_weight = n(byCategory[k].fine_weight + x.fine_weight_total);
    byCategory[k].metal_value = n(byCategory[k].metal_value + x.metal_value);
  });
  const ageing = {};
  inStock.forEach((x) => {
    ageing[x.age_bucket] = ageing[x.age_bucket] || { bucket: x.age_bucket, pieces: 0, gross_weight: 0, metal_value: 0 };
    ageing[x.age_bucket].pieces += x.quantity;
    ageing[x.age_bucket].gross_weight = n(ageing[x.age_bucket].gross_weight + x.gross_weight);
    ageing[x.age_bucket].metal_value = n(ageing[x.age_bucket].metal_value + x.metal_value);
  });
  const order = ['0-30 days', '31-90 days', '91-180 days', 'Over 180 days'];
  return {
    items: inStock,
    out_of_stock: items.filter((x) => !(x.quantity > 0 || x.gross_weight > 0)).length,
    by_category: Object.values(byCategory),
    ageing: order.map((b) => ageing[b] || { bucket: b, pieces: 0, gross_weight: 0, metal_value: 0 }),
  };
});

// ------------------------------------------------------- weight reconciliation
/** Gold movement for the period: opening is not stored, so this shows in vs out by weight. */
const weightMovement = wrap('weight movement', async (req) => {
  const r = range(req);
  const p = { from: r.from, to: r.to, storeId: r.storeId };
  const sold = await q(`
    SELECT c.category_name category, SUM(si.weight*si.quantity) gross, SUM(si.fine_weight*si.quantity) fine
    FROM sale_items si JOIN sales s ON s.sale_id=si.sale_id JOIN products pr ON pr.product_id=si.product_id
    LEFT JOIN categories c ON c.category_id=pr.category_id
    WHERE s.status='Active' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)} GROUP BY c.category_name`, p);
  const returned = await q(`
    SELECT c.category_name category, SUM(ri.weight) gross FROM sale_return_items ri JOIN sale_returns sr ON sr.return_id=ri.return_id
    JOIN products pr ON pr.product_id=ri.product_id LEFT JOIN categories c ON c.category_id=pr.category_id
    WHERE sr.return_date BETWEEN :from AND :to ${storeClause('sr', r.storeId)} GROUP BY c.category_name`, p);
  const purchased = await q(`
    SELECT c.category_name category, SUM(pi.weight*pi.quantity) gross, SUM(pi.fine_weight*pi.quantity) fine
    FROM purchase_items pi JOIN purchases pu ON pu.purchase_id=pi.purchase_id LEFT JOIN categories c ON c.category_id=pi.category_id
    WHERE pu.deleted_at IS NULL AND pu.purchase_date BETWEEN :from AND :to ${storeClause('pu', r.storeId)} GROUP BY c.category_name`, p);
  const oldGold = await q(`
    SELECT c.category_name category, SUM(x.weight) gross FROM exchange_products x LEFT JOIN categories c ON c.category_id=x.category_id
    WHERE COALESCE(x.is_deleted,0)=0 AND x.created_at BETWEEN :from AND :to ${storeClause('x', r.storeId)} GROUP BY c.category_name`, p);
  const cats = new Set([...sold, ...returned, ...purchased, ...oldGold].map((x) => x.category || 'Uncategorised'));
  const pick = (rows, cat, k = 'gross') => n(rows.find((x) => (x.category || 'Uncategorised') === cat)?.[k]);
  return {
    range: { from: r.fromDay, to: r.toDay },
    rows: [...cats].map((cat) => {
      const row = { category: cat, purchased: pick(purchased, cat), old_gold_in: pick(oldGold, cat), returned_in: pick(returned, cat), sold_out: pick(sold, cat), sold_fine: pick(sold, cat, 'fine') };
      row.net_change = n(row.purchased + row.old_gold_in + row.returned_in - row.sold_out);
      return row;
    }),
  };
});

// ---------------------------------------------------------------- outstanding
const outstanding = wrap('outstanding', async (req) => {
  const r = range(req);
  const rows = await q(`
    SELECT cl.credit_id, cl.reference_type, cl.reference_id, cl.due_amount, cl.paid_amount, cl.balance_amount, cl.created_at,
      COALESCE(c.name, v.name) party, COALESCE(c.phone, v.phone) phone, cl.customer_id, cl.vendor_id,
      CASE cl.reference_type WHEN 'Sale' THEN (SELECT invoice_id FROM sales WHERE sale_id=cl.reference_id)
        WHEN 'Estimate' THEN (SELECT estimate_number FROM estimates WHERE estimate_id=cl.reference_id)
        ELSE CONCAT('PUR-', cl.reference_id) END bill_no,
      DATEDIFF(NOW(), cl.created_at) days
    FROM credit_ledgers cl
    LEFT JOIN customers c ON c.customer_id = cl.customer_id
    LEFT JOIN vendors v ON v.vendor_id = cl.vendor_id
    WHERE cl.parent_credit_id IS NULL AND cl.is_deleted = 0 AND cl.balance_amount > 0 ${storeClause('cl', r.storeId)}
    ORDER BY cl.created_at`, { storeId: r.storeId });
  const clean = rows.map((x) => ({ ...x, due_amount: n(x.due_amount), paid_amount: n(x.paid_amount), balance_amount: n(x.balance_amount) }));
  const receivable = clean.filter((x) => x.reference_type !== 'Purchase');
  const payable = clean.filter((x) => x.reference_type === 'Purchase');
  return {
    receivable,
    payable,
    totals: {
      receivable: n(receivable.reduce((t, x) => t + x.balance_amount, 0)),
      payable: n(payable.reduce((t, x) => t + x.balance_amount, 0)),
      overdue_30: n(receivable.filter((x) => x.days > 30).reduce((t, x) => t + x.balance_amount, 0)),
    },
  };
});

// --------------------------------------------------------- staff performance
const staffPerformance = wrap('staff', async (req) => {
  const r = range(req);
  const rows = await q(`
    SELECT e.employee_id, e.full_name, COUNT(s.sale_id) bills, COALESCE(SUM(s.final_amount),0) amount,
      COALESCE(SUM((SELECT SUM(si.quantity) FROM sale_items si WHERE si.sale_id=s.sale_id)),0) pieces,
      COALESCE(SUM((SELECT SUM(si.weight*si.quantity) FROM sale_items si WHERE si.sale_id=s.sale_id)),0) weight,
      COALESCE(SUM(s.discount_amount),0) discounts
    FROM sales s JOIN employee_masters e ON e.employee_id = s.employee_id
    WHERE s.status='Active' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}
    GROUP BY e.employee_id, e.full_name ORDER BY amount DESC`, { from: r.from, to: r.to, storeId: r.storeId });
  return {
    range: { from: r.fromDay, to: r.toDay },
    rows: rows.map((x) => ({ ...x, amount: n(x.amount), weight: n(x.weight), discounts: n(x.discounts), avg_bill: x.bills ? n(x.amount / x.bills) : 0 })),
  };
});

// ------------------------------------------------------- customer greetings
/** Birthdays and anniversaries in the next N days (default 7). */
const upcomingOccasions = wrap('occasions', async (req) => {
  const days = Math.min(60, Math.max(1, parseInt(req.query.days, 10) || 7));
  const rows = await q(`
    SELECT customer_id, name, phone, date_of_birth, anniversary_date FROM customers
    WHERE COALESCE(is_deleted,0)=0 AND (date_of_birth IS NOT NULL OR anniversary_date IS NOT NULL)`);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const out = [];
  rows.forEach((c) => {
    [['Birthday', c.date_of_birth], ['Anniversary', c.anniversary_date]].forEach(([kind, d]) => {
      if (!d) return;
      const src = new Date(d);
      const next = new Date(start.getFullYear(), src.getMonth(), src.getDate());
      if (next < start) next.setFullYear(next.getFullYear() + 1);
      const inDays = Math.round((next - start) / 86400000);
      if (inDays <= days) out.push({ customer_id: c.customer_id, name: c.name, phone: c.phone, kind, date: next.toISOString().slice(0, 10), in_days: inDays });
    });
  });
  return out.sort((a, b) => a.in_days - b.in_days);
});

// ----------------------------------------------------------- profit per bill and item
/**
 * Revenue is the value before GST. Cost is the average purchase cost per piece of the
 * product (before GST); a product never bought through Purchases is costed at its fine
 * metal at the pure rate on the sale date, and marked "estimated".
 */
const profitReport = wrap('profit', async (req) => {
  const r = range(req);
  const items = await q(`
    SELECT si.sale_item_id, si.sale_id, s.invoice_id, s.sale_date, c.name customer_name, e.full_name employee_name,
      p.product_name, p.product_code, cat.category_name, si.quantity, si.weight, si.fine_weight,
      si.item_price, si.gst_amount, si.discount_amount,
      cost.avg_cost,
      (SELECT rm.rate_per_gram FROM rate_masters rm WHERE rm.category_id = p.category_id AND rm.purity_percentage IS NULL
        AND rm.is_deleted = 0 AND rm.rate_date <= DATE(s.sale_date) ORDER BY rm.rate_date DESC, rm.rate_id DESC LIMIT 1) metal_rate
    FROM sale_items si
    JOIN sales s ON s.sale_id = si.sale_id
    LEFT JOIN products p ON p.product_id = si.product_id
    LEFT JOIN categories cat ON cat.category_id = p.category_id
    LEFT JOIN customers c ON c.customer_id = s.customer_id
    LEFT JOIN employee_masters e ON e.employee_id = s.employee_id
    LEFT JOIN (
      SELECT pi.product_id, SUM(pi.item_price - pi.gst_amount * pi.quantity) / NULLIF(SUM(pi.quantity), 0) avg_cost
      FROM purchase_items pi JOIN purchases pu ON pu.purchase_id = pi.purchase_id AND pu.deleted_at IS NULL
      WHERE pi.deleted_at IS NULL AND pi.product_id IS NOT NULL GROUP BY pi.product_id
    ) cost ON cost.product_id = si.product_id
    WHERE s.status = 'Active' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}
    ORDER BY s.sale_date, s.sale_id, si.sale_item_id`, { from: r.from, to: r.to, storeId: r.storeId });

  const rows = items.map((x) => {
    const qty = Number(x.quantity) || 0;
    const revenue = n(n(x.item_price) - n(x.gst_amount) * qty);
    const hasCost = x.avg_cost !== null && x.avg_cost !== undefined;
    const cost = hasCost ? n(n(x.avg_cost) * qty) : n(n(x.fine_weight) * qty * n(x.metal_rate));
    const profit = n(revenue - cost);
    return {
      ...x,
      revenue,
      cost,
      cost_basis: hasCost ? 'Purchase' : x.metal_rate ? 'Estimated' : 'Unknown',
      profit,
      margin: revenue > 0 ? n((profit / revenue) * 100) : 0,
    };
  });

  const bills = new Map();
  for (const x of rows) {
    const b = bills.get(x.sale_id) || {
      sale_id: x.sale_id, invoice_id: x.invoice_id, sale_date: x.sale_date, customer_name: x.customer_name,
      employee_name: x.employee_name, pieces: 0, revenue: 0, cost: 0, estimated: false,
    };
    b.pieces += Number(x.quantity) || 0;
    b.revenue = n(b.revenue + x.revenue);
    b.cost = n(b.cost + x.cost);
    b.estimated = b.estimated || x.cost_basis !== 'Purchase';
    bills.set(x.sale_id, b);
  }
  // a discount on the whole bill lowers the bill's revenue
  const billRows = await q(`SELECT s.sale_id, s.taxable_amount FROM sales s
    WHERE s.status = 'Active' AND s.sale_date BETWEEN :from AND :to ${storeClause('s', r.storeId)}`, { from: r.from, to: r.to, storeId: r.storeId });
  for (const s of billRows) {
    const b = bills.get(s.sale_id);
    if (b && n(s.taxable_amount) > 0 && n(s.taxable_amount) < b.revenue) b.revenue = n(s.taxable_amount);
  }
  const billList = [...bills.values()].map((b) => ({
    ...b, profit: n(b.revenue - b.cost), margin: b.revenue > 0 ? n(((b.revenue - b.cost) / b.revenue) * 100) : 0,
  }));
  const revenue = n(billList.reduce((t, b) => t + b.revenue, 0));
  const cost = n(billList.reduce((t, b) => t + b.cost, 0));
  return {
    range: { from: r.fromDay, to: r.toDay },
    bills: billList,
    items: rows,
    totals: {
      bills: billList.length, revenue, cost, profit: n(revenue - cost),
      margin: revenue > 0 ? n(((revenue - cost) / revenue) * 100) : 0,
      estimated_items: rows.filter((x) => x.cost_basis !== 'Purchase').length,
    },
  };
});

// ----------------------------------------------------------- one customer's history
const customerHistory = wrap('customer history', async (req) => {
  const id = parseInt(req.query.customer_id, 10);
  if (!id) throw new Error('customer_id is required');
  const p = { id };
  const [customer] = await q('SELECT customer_id, name, phone, email, address, gstin, created_at FROM customers WHERE customer_id = :id', p);
  const sales = await q(`
    SELECT s.sale_id, s.invoice_id, s.sale_date, s.status, s.final_amount, s.payment_mode, s.is_credit,
      (SELECT COALESCE(SUM(si.quantity),0) FROM sale_items si WHERE si.sale_id = s.sale_id) pieces,
      (SELECT COALESCE(SUM(si.weight*si.quantity),0) FROM sale_items si WHERE si.sale_id = s.sale_id) weight,
      (SELECT GROUP_CONCAT(DISTINCT pr.product_name SEPARATOR ', ') FROM sale_items si JOIN products pr ON pr.product_id = si.product_id WHERE si.sale_id = s.sale_id) items,
      (SELECT cl.balance_amount FROM credit_ledgers cl WHERE cl.reference_type='Sale' AND cl.reference_id = s.sale_id AND cl.parent_credit_id IS NULL LIMIT 1) balance
    FROM sales s WHERE s.customer_id = :id ORDER BY s.sale_date DESC, s.sale_id DESC LIMIT 500`, p);
  const estimates = await q(`SELECT estimate_id, estimate_number, estimate_date, status, final_amount FROM estimates WHERE customer_id = :id ORDER BY estimate_id DESC LIMIT 200`, p);
  const returns = await q(`SELECT return_id, credit_note_number, return_date, total_amount, sale_id FROM sale_returns WHERE customer_id = :id ORDER BY return_id DESC`, p);
  const advances = await q(`SELECT receipt_id, receipt_number, receipt_date, amount, status, purpose FROM advance_receipts WHERE customer_id = :id ORDER BY receipt_id DESC`, p);
  const schemes = await q(`
    SELECT sm.member_id, sm.member_number, sm.status, sm.start_date, ss.name scheme_name,
      (SELECT COALESCE(SUM(sp.amount),0) FROM scheme_payments sp WHERE sp.member_id = sm.member_id) paid
    FROM scheme_members sm JOIN savings_schemes ss ON ss.scheme_id = sm.scheme_id WHERE sm.customer_id = :id ORDER BY sm.member_id DESC`, p);
  const jobs = await q(`SELECT job_id, job_number, job_type, status, description, due_date, created_at FROM job_cards WHERE customer_id = :id ORDER BY job_id DESC`, p);
  const loans = await q(`SELECT loan_id, loan_number, loan_date, due_date, principal, principal_outstanding, status FROM girvi_loans WHERE customer_id = :id ORDER BY loan_id DESC`, p);
  const buybacks = await q(`SELECT buyback_id, buyback_number, created_at, description, amount, disposition FROM buybacks WHERE customer_id = :id ORDER BY buyback_id DESC`, p);
  const [loyalty] = await q('SELECT COALESCE(SUM(points),0) points FROM loyalty_entries WHERE customer_id = :id', p);
  const active = sales.filter((s) => s.status === 'Active');
  const returned = n(returns.reduce((t, x) => t + n(x.total_amount), 0));
  return {
    customer,
    summary: {
      bills: active.length,
      spent: n(active.reduce((t, s) => t + n(s.final_amount), 0)),
      returned,
      weight: Math.round(active.reduce((t, s) => t + Number(s.weight || 0), 0) * 1000) / 1000,
      outstanding: n(active.reduce((t, s) => t + n(s.balance), 0)),
      first_visit: active.length ? active[active.length - 1].sale_date : null,
      last_visit: active.length ? active[0].sale_date : null,
      loyalty_points: Number(loyalty?.points || 0),
      active_loans: loans.filter((l) => l.status === 'Active').length,
    },
    sales, estimates, returns, advances, schemes, jobs, loans, buybacks,
  };
});

module.exports = { dayBook, salesRegister, gstSummary, stockReport, weightMovement, outstanding, staffPerformance, upcomingOccasions, profitReport, customerHistory };

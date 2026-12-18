'use strict';
/**
 * Tally export: sales, purchases and credit notes for a period as a Tally XML file
 * (Gateway of Tally → Import → Vouchers). Party ledgers are included as masters under
 * Sundry Debtors / Sundry Creditors; the account and tax ledgers must exist in Tally
 * with the names given (defaults below, can be changed in the request).
 */
const models = require('../models');
const { Logger } = require('../utils');

const { sequelize } = models;
const q = (sql, replacements) => sequelize.query(sql, { replacements, type: sequelize.QueryTypes.SELECT });
const r2 = (v) => Math.round((parseFloat(v) || 0) * 100) / 100;
const amt = (v) => r2(v).toFixed(2);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const ymd = (d) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10).replace(/-/g, '');
};
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));

const DEFAULT_LEDGERS = {
  sales: 'Sales Account',
  purchase: 'Purchase Account',
  cgst_out: 'Output CGST',
  sgst_out: 'Output SGST',
  igst_out: 'Output IGST',
  cgst_in: 'Input CGST',
  sgst_in: 'Input SGST',
  round_off: 'Round Off',
  cash: 'Cash',
};

/** One ledger line. Tally: debit = negative amount with ISDEEMEDPOSITIVE Yes. */
const line = (ledger, debit, amount) => (r2(amount) === 0 ? '' : `
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${esc(ledger)}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>${debit ? 'Yes' : 'No'}</ISDEEMEDPOSITIVE>
        <AMOUNT>${debit ? `-${amt(Math.abs(amount))}` : amt(Math.abs(amount))}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>`);

/** A ledger line whose side follows the sign: positive = credit, negative = debit. */
const signed = (ledger, creditAmount) => (creditAmount >= 0 ? line(ledger, false, creditAmount) : line(ledger, true, -creditAmount));

const voucher = ({ type, date, number, party, narration, lines }) => `
  <TALLYMESSAGE xmlns:UDF="TallyUDF">
    <VOUCHER VCHTYPE="${esc(type)}" ACTION="Create" OBJVIEW="Accounting Voucher View">
      <DATE>${ymd(date)}</DATE>
      <VOUCHERTYPENAME>${esc(type)}</VOUCHERTYPENAME>
      <VOUCHERNUMBER>${esc(number)}</VOUCHERNUMBER>
      <PARTYLEDGERNAME>${esc(party)}</PARTYLEDGERNAME>
      <NARRATION>${esc(narration)}</NARRATION>
      <PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>${lines.join('')}
    </VOUCHER>
  </TALLYMESSAGE>`;

const ledgerMaster = (name, parent, gstin) => `
  <TALLYMESSAGE xmlns:UDF="TallyUDF">
    <LEDGER NAME="${esc(name)}">
      <NAME.LIST><NAME>${esc(name)}</NAME></NAME.LIST>
      <PARENT>${esc(parent)}</PARENT>${gstin ? `
      <PARTYGSTIN>${esc(gstin)}</PARTYGSTIN>` : ''}
    </LEDGER>
  </TALLYMESSAGE>`;

/** Customer / vendor ledger name: their name and phone, so two people with one name stay apart. */
const partyName = (name, phone) => (name ? `${String(name).trim()}${phone ? ` (${phone})` : ''}` : null);

/** GET /tally/export?from=&to=&store_id=&include=sales,purchases,returns&ledger_sales=… */
const exportVouchers = async (req, res) => {
  try {
    const from = isDay(req.query.from) ? req.query.from : null;
    const to = isDay(req.query.to) ? req.query.to : from;
    if (!from) return res.status(400).json({ status: 'error', message: 'Choose the period', statusCode: 400 });
    const storeId = parseInt(req.query.store_id, 10) || null;
    const include = String(req.query.include || 'sales,purchases,returns').split(',');
    const L = { ...DEFAULT_LEDGERS };
    for (const k of Object.keys(L)) if (req.query[`ledger_${k}`]) L[k] = String(req.query[`ledger_${k}`]).slice(0, 100);
    const p = { from: `${from} 00:00:00`, to: `${to} 23:59:59`, storeId };
    const sc = (a) => (storeId ? ` AND ${a}.store_id = :storeId` : '');

    const masters = new Map();
    const vouchers = [];

    if (include.includes('sales')) {
      const sales = await q(`
        SELECT s.sale_id, s.invoice_id, s.sale_date, s.final_amount, s.taxable_amount, s.cgst_amount, s.sgst_amount, s.igst_amount,
          s.payment_mode, c.name, c.phone, c.gstin
        FROM sales s LEFT JOIN customers c ON c.customer_id = s.customer_id
        WHERE s.status = 'Active' AND s.sale_date BETWEEN :from AND :to ${sc('s')} ORDER BY s.sale_date, s.sale_id`, p);
      for (const s of sales) {
        const party = partyName(s.name, s.phone) || L.cash;
        if (party !== L.cash) masters.set(party, ledgerMaster(party, 'Sundry Debtors', s.gstin));
        const taxes = r2(s.cgst_amount) + r2(s.sgst_amount) + r2(s.igst_amount);
        const roundOff = r2(r2(s.final_amount) - r2(s.taxable_amount) - taxes);
        vouchers.push(voucher({
          type: 'Sales', date: s.sale_date, number: s.invoice_id, party,
          narration: `Invoice ${s.invoice_id} · ${s.payment_mode || ''}`,
          lines: [
            line(party, true, s.final_amount),
            line(L.sales, false, s.taxable_amount),
            line(L.cgst_out, false, s.cgst_amount),
            line(L.sgst_out, false, s.sgst_amount),
            line(L.igst_out, false, s.igst_amount),
            signed(L.round_off, roundOff),
          ],
        }));
      }
    }

    if (include.includes('returns')) {
      const rets = await q(`
        SELECT sr.credit_note_number, sr.return_date, sr.taxable_amount, sr.gst_amount, sr.total_amount, s.invoice_id, s.is_interstate,
          c.name, c.phone, c.gstin
        FROM sale_returns sr LEFT JOIN sales s ON s.sale_id = sr.sale_id LEFT JOIN customers c ON c.customer_id = sr.customer_id
        WHERE sr.return_date BETWEEN :from AND :to ${sc('sr')} ORDER BY sr.return_date, sr.return_id`, p);
      for (const r of rets) {
        const party = partyName(r.name, r.phone) || L.cash;
        if (party !== L.cash) masters.set(party, ledgerMaster(party, 'Sundry Debtors', r.gstin));
        const gst = r2(r.gst_amount);
        const half = r2(gst / 2);
        const taxLines = r.is_interstate ? [line(L.igst_out, true, gst)] : [line(L.cgst_out, true, half), line(L.sgst_out, true, r2(gst - half))];
        const roundOff = r2(r2(r.total_amount) - r2(r.taxable_amount) - gst);
        vouchers.push(voucher({
          type: 'Credit Note', date: r.return_date, number: r.credit_note_number, party,
          narration: `Return against ${r.invoice_id || ''}`,
          lines: [line(party, false, r.total_amount), line(L.sales, true, r.taxable_amount), ...taxLines, signed(L.round_off, -roundOff)],
        }));
      }
    }

    if (include.includes('purchases')) {
      const purchases = await q(`
        SELECT pu.purchase_id, pu.purchase_date, pu.final_amount, v.name, v.phone, NULL gstin,
          (SELECT COALESCE(SUM(pi.gst_amount * pi.quantity),0) FROM purchase_items pi WHERE pi.purchase_id = pu.purchase_id AND pi.deleted_at IS NULL) gst
        FROM purchases pu LEFT JOIN vendors v ON v.vendor_id = pu.vendor_id
        WHERE pu.deleted_at IS NULL AND pu.purchase_date BETWEEN :from AND :to ${sc('pu')} ORDER BY pu.purchase_date, pu.purchase_id`, p);
      for (const pu of purchases) {
        const party = partyName(pu.name, pu.phone) || L.cash;
        if (party !== L.cash) masters.set(party, ledgerMaster(party, 'Sundry Creditors', pu.gstin));
        const gst = r2(pu.gst);
        const half = r2(gst / 2);
        vouchers.push(voucher({
          type: 'Purchase', date: pu.purchase_date, number: `PUR-${pu.purchase_id}`, party,
          narration: `Purchase #${pu.purchase_id}`,
          lines: [line(party, false, pu.final_amount), line(L.purchase, true, r2(pu.final_amount) - gst), line(L.cgst_in, true, half), line(L.sgst_in, true, r2(gst - half))],
        }));
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
 <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
 <BODY>
  <IMPORTDATA>
   <REQUESTDESC><REPORTNAME>All Masters</REPORTNAME></REQUESTDESC>
   <REQUESTDATA>${[...masters.values()].join('')}${vouchers.join('')}
   </REQUESTDATA>
  </IMPORTDATA>
 </BODY>
</ENVELOPE>
`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="tally-${from}-to-${to}.xml"`);
    res.setHeader('X-Voucher-Count', String(vouchers.length));
    return res.status(200).send(xml);
  } catch (error) {
    Logger.error(`tally export: ${error.message}`);
    return res.status(500).json({ status: 'error', message: 'Could not build the Tally file', statusCode: 500 });
  }
};

module.exports = { exportVouchers, DEFAULT_LEDGERS };

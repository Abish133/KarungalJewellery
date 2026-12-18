import { useMemo, useState } from 'react';
import { FiDownload, FiPrinter, FiRefreshCw, FiShare } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useGetReportQuery } from '../../store/api/opsApi';
import { useGetStoresQuery } from '../../store/api/salesApi';
import { inr, num, fmtDate, toList, isoDay, downloadCsv } from '../../utils/format';

const TABS = [
  { key: 'daybook', label: 'Day Book', dated: true },
  { key: 'sales-register', label: 'Sales Register', dated: true },
  { key: 'gst', label: 'GST Summary', dated: true },
  { key: 'profit', label: 'Profit', dated: true },
  { key: 'stock', label: 'Stock & Ageing', dated: false },
  { key: 'weight', label: 'Gold Movement', dated: true },
  { key: 'outstanding', label: 'Outstanding', dated: false },
  { key: 'staff', label: 'Staff', dated: true },
  { key: 'occasions', label: 'Birthdays', dated: false },
];

const PRESETS = [
  { label: 'Today', range: () => [isoDay(), isoDay()] },
  { label: 'Yesterday', range: () => { const d = new Date(Date.now() - 86400000); return [isoDay(d), isoDay(d)]; } },
  { label: 'This month', range: () => { const d = new Date(); return [isoDay(new Date(d.getFullYear(), d.getMonth(), 1)), isoDay()]; } },
  { label: 'Last month', range: () => { const d = new Date(); return [isoDay(new Date(d.getFullYear(), d.getMonth() - 1, 1)), isoDay(new Date(d.getFullYear(), d.getMonth(), 0))]; } },
  { label: 'This FY', range: () => { const d = new Date(); const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; return [isoDay(new Date(y, 3, 1)), isoDay()]; } },
];

/* ---------- small building blocks ---------- */
const Stat = ({ label, value, hint, dark }) => (
  <div className={`rounded-2xl border p-4 ${dark ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white'}`}>
    <div className={`text-[11px] font-semibold uppercase tracking-wider ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>{label}</div>
    <div className="num mt-1 text-xl font-bold">{value}</div>
    {hint && <div className={`mt-0.5 text-xs ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>{hint}</div>}
  </div>
);

/** Plain table with right-aligned numeric columns and an optional totals row. */
const Table = ({ columns, rows, totals, empty = 'Nothing for this period' }) => (
  <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
    <table className="w-full text-sm">
      <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
        <tr>{columns.map((c) => <th key={c.key} className={`whitespace-nowrap px-3 py-2.5 font-semibold ${c.num ? 'text-right' : 'text-left'}`}>{c.header}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-zinc-100">
        {rows.length === 0 && <tr><td colSpan={columns.length} className="px-3 py-10 text-center text-zinc-400">{empty}</td></tr>}
        {rows.map((r, i) => (
          <tr key={i} className={`hover:bg-zinc-50 ${r.status === 'Cancelled' ? 'text-zinc-400 line-through' : ''}`}>
            {columns.map((c) => (
              <td key={c.key} className={`whitespace-nowrap px-3 py-2 ${c.num ? 'num text-right' : ''}`}>
                {c.render ? c.render(r) : c.value ? c.value(r) : r[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      {totals && rows.length > 0 && (
        <tfoot className="border-t-2 border-zinc-900 bg-zinc-50 font-semibold">
          <tr>{columns.map((c, i) => <td key={c.key} className={`whitespace-nowrap px-3 py-2.5 ${c.num ? 'num text-right' : ''}`}>{i === 0 ? 'Total' : totals[c.key] ?? ''}</td>)}</tr>
        </tfoot>
      )}
    </table>
  </div>
);

const Section = ({ title, children, action }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <h3 className="section-title mb-0">{title}</h3>
      {action}
    </div>
    {children}
  </div>
);

const csvButton = (name, cols, rows) => (
  <button className="btn btn-secondary h-8 px-3 text-xs" onClick={() => downloadCsv(name, cols, rows)} disabled={!rows?.length}>
    <FiDownload size={13} /> Excel (CSV)
  </button>
);

/* ---------- report bodies ---------- */
const DayBook = ({ data }) => {
  const s = data.summary;
  const cols = [
    { key: 'mode', header: 'Mode' },
    { key: 'sales', header: 'Sales', num: true, render: (r) => inr(r.sales) },
    { key: 'estimates', header: 'Estimates', num: true, render: (r) => inr(r.estimates) },
    { key: 'collections', header: 'Dues collected', num: true, render: (r) => inr(r.collections) },
    { key: 'advances', header: 'Advances', num: true, render: (r) => inr(r.advances) },
    { key: 'schemes', header: 'Schemes', num: true, render: (r) => inr(r.schemes || 0) },
    { key: 'girvi_in', header: 'Gold loans in', num: true, render: (r) => inr(r.girvi_in || 0) },
    { key: 'refunds', header: 'Refunds', num: true, render: (r) => inr(-r.refunds) },
    { key: 'buybacks', header: 'Buy-backs', num: true, render: (r) => inr(-(r.buybacks || 0)) },
    { key: 'vendor_paid', header: 'Paid to vendors', num: true, render: (r) => inr(-(r.vendor_paid || 0)) },
    { key: 'girvi_out', header: 'Gold loans lent', num: true, render: (r) => inr(-(r.girvi_out || 0)) },
    { key: 'net', header: 'Net', num: true, render: (r) => <b>{inr(r.net)}</b> },
  ];
  const OUT = ['refunds', 'buybacks', 'vendor_paid', 'girvi_out'];
  const tot = (k) => inr(data.by_mode.reduce((t, r) => t + (r[k] || 0), 0) * (OUT.includes(k) ? -1 : 1));
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat dark label="Sales" value={inr(s.sales_amount)} hint={`${s.sales_bills} bills · GST ${inr(s.sales_gst)}`} />
        <Stat label="Estimates" value={inr(s.estimate_amount)} hint={`${s.estimate_bills} bills`} />
        <Stat label="Money in" value={inr(s.total_in)} hint={`Dues ${inr(s.collections)} · Advances ${inr(s.advances)} · Schemes ${inr(s.scheme_collections || 0)}${s.girvi_received ? ` · Loans ${inr(s.girvi_received)}` : ''}`} />
        <Stat label="Money out" value={inr(s.total_out)} hint={`Vendors ${inr(s.vendor_payments)} · Buy-backs ${inr(s.buybacks || 0)}${s.girvi_lent ? ` · Loans ${inr(s.girvi_lent)}` : ''} · Expenses ${inr(s.expenses)}`} />
        <Stat label="Cash in hand change" value={inr(s.cash_in_hand_change)} hint="Cash in − cash paid out ± other income/expense" />
        <Stat label="Refunds (returns)" value={inr(s.refunds)} />
        <Stat label="Purchases billed" value={inr(s.purchase_amount)} hint={`${s.purchase_bills} bills`} />
        <Stat label="Cancelled bills" value={s.cancelled_bills} hint={inr(s.cancelled_amount)} />
      </div>
      <Section title="By payment mode" action={csvButton(`daybook-${data.range.from}.csv`, cols.map((c) => ({ ...c, value: (r) => r[c.key] })), data.by_mode)}>
        <Table columns={cols} rows={data.by_mode} totals={{ sales: tot('sales'), estimates: tot('estimates'), collections: tot('collections'), advances: tot('advances'), schemes: tot('schemes'), girvi_in: tot('girvi_in'), refunds: tot('refunds'), buybacks: tot('buybacks'), vendor_paid: tot('vendor_paid'), girvi_out: tot('girvi_out'), net: tot('net') }} />
      </Section>
    </div>
  );
};

const SalesRegister = ({ data }) => {
  const cols = [
    { key: 'invoice_id', header: 'Invoice' },
    { key: 'sale_date', header: 'Date', value: (r) => fmtDate(r.sale_date) },
    { key: 'customer_name', header: 'Customer' },
    { key: 'customer_gstin', header: 'GSTIN', value: (r) => r.customer_gstin || '' },
    { key: 'pieces', header: 'Pcs', num: true },
    { key: 'weight', header: 'Wt (g)', num: true, value: (r) => num(r.weight, 3) },
    { key: 'taxable_amount', header: 'Taxable', num: true, value: (r) => num(r.taxable_amount) },
    { key: 'cgst_amount', header: 'CGST', num: true, value: (r) => num(r.cgst_amount) },
    { key: 'sgst_amount', header: 'SGST', num: true, value: (r) => num(r.sgst_amount) },
    { key: 'igst_amount', header: 'IGST', num: true, value: (r) => num(r.igst_amount) },
    { key: 'round_off', header: 'R/off', num: true, value: (r) => num(r.round_off) },
    { key: 'final_amount', header: 'Amount', num: true, value: (r) => num(r.final_amount) },
    { key: 'payment_mode', header: 'Mode' },
    { key: 'status', header: 'Status' },
  ];
  const t = data.totals;
  return (
    <Section title={`${t.bills} bills`} action={csvButton(`sales-register-${data.range.from}-${data.range.to}.csv`, cols, data.rows)}>
      <Table columns={cols} rows={data.rows} totals={{ pieces: t.pieces, weight: num(t.weight, 3), taxable_amount: num(t.taxable), cgst_amount: num(t.cgst), sgst_amount: num(t.sgst), igst_amount: num(t.igst), round_off: num(t.round_off), final_amount: num(t.amount) }} />
      <p className="text-xs text-zinc-500">Cancelled bills are shown struck through and are left out of the totals.</p>
    </Section>
  );
};

const GstSummary = ({ data }) => {
  const outCols = [
    { key: 'kind', header: 'Type' },
    { key: 'bills', header: 'Bills', num: true },
    { key: 'taxable', header: 'Taxable', num: true, value: (r) => num(r.taxable) },
    { key: 'cgst', header: 'CGST', num: true, value: (r) => num(r.cgst) },
    { key: 'sgst', header: 'SGST', num: true, value: (r) => num(r.sgst) },
    { key: 'igst', header: 'IGST', num: true, value: (r) => num(r.igst) },
    { key: 'amount', header: 'Invoice value', num: true, value: (r) => num(r.amount) },
  ];
  const hsnCols = [
    { key: 'hsn_code', header: 'HSN' },
    { key: 'rate', header: 'Rate %', num: true, value: (r) => num(r.rate) },
    { key: 'quantity', header: 'Qty', num: true },
    { key: 'weight', header: 'Weight (g)', num: true, value: (r) => num(r.weight, 3) },
    { key: 'taxable', header: 'Taxable', num: true, value: (r) => num(r.taxable) },
    { key: 'gst', header: 'GST', num: true, value: (r) => num(r.gst) },
    { key: 'amount', header: 'Value', num: true, value: (r) => num(r.amount) },
  ];
  const outGst = data.outward.reduce((t, r) => t + r.cgst + r.sgst + r.igst, 0);
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Output GST" value={inr(outGst)} hint="On sales (GSTR-1)" />
        <Stat label="Credit notes" value={inr(data.credit_notes.gst)} hint={`${data.credit_notes.notes} notes · ${inr(data.credit_notes.amount)}`} />
        <Stat label="Input GST" value={inr(data.inward.gst)} hint="On purchases" />
        <Stat dark label="Net GST payable" value={inr(data.net_gst_payable)} hint="Estimate for GSTR-3B — confirm with your accountant" />
      </div>
      <Section title="Outward supplies (B2B / B2C)" action={csvButton(`gst-outward-${data.range.from}.csv`, outCols, data.outward)}>
        <Table columns={outCols} rows={data.outward} />
      </Section>
      <Section title="HSN summary" action={csvButton(`hsn-summary-${data.range.from}.csv`, hsnCols, data.hsn)}>
        <Table columns={hsnCols} rows={data.hsn} />
      </Section>
    </div>
  );
};

const StockReport = ({ data }) => {
  const catCols = [
    { key: 'category', header: 'Metal' },
    { key: 'pieces', header: 'Pieces', num: true },
    { key: 'gross_weight', header: 'Gross (g)', num: true, value: (r) => num(r.gross_weight, 3) },
    { key: 'fine_weight', header: 'Fine (g)', num: true, value: (r) => num(r.fine_weight, 3) },
    { key: 'metal_value', header: 'Metal value', num: true, value: (r) => inr(r.metal_value) },
  ];
  const ageCols = [
    { key: 'bucket', header: 'In stock for' },
    { key: 'pieces', header: 'Pieces', num: true },
    { key: 'gross_weight', header: 'Gross (g)', num: true, value: (r) => num(r.gross_weight, 3) },
    { key: 'metal_value', header: 'Metal value', num: true, value: (r) => inr(r.metal_value) },
  ];
  const itemCols = [
    { key: 'product_code', header: 'Code' },
    { key: 'product_name', header: 'Item' },
    { key: 'category_name', header: 'Metal' },
    { key: 'huid', header: 'HUID', value: (r) => r.huid || '' },
    { key: 'quantity', header: 'Qty', num: true },
    { key: 'gross_weight', header: 'Gross (g)', num: true, value: (r) => num(r.gross_weight, 3) },
    { key: 'fine_weight_total', header: 'Fine (g)', num: true, value: (r) => num(r.fine_weight_total, 3) },
    { key: 'metal_value', header: 'Metal value', num: true, value: (r) => num(r.metal_value) },
    { key: 'age_days', header: 'Age (days)', num: true },
  ];
  const total = data.by_category.reduce((t, r) => ({ p: t.p + r.pieces, g: t.g + r.gross_weight, f: t.f + r.fine_weight, v: t.v + r.metal_value }), { p: 0, g: 0, f: 0, v: 0 });
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat dark label="Pieces in stock" value={total.p} hint={`${data.out_of_stock} items out of stock`} />
        <Stat label="Gross weight" value={`${num(total.g, 3)} g`} />
        <Stat label="Fine weight" value={`${num(total.f, 3)} g`} />
        <Stat label="Metal value" value={inr(total.v)} hint="Fine weight × latest rate" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="By metal"><Table columns={catCols} rows={data.by_category} /></Section>
        <Section title="Stock ageing"><Table columns={ageCols} rows={data.ageing} /></Section>
      </div>
      <Section title="Items" action={csvButton(`stock-${isoDay()}.csv`, itemCols, data.items)}>
        <Table columns={itemCols} rows={data.items} empty="No stock" />
      </Section>
    </div>
  );
};

const WeightMovement = ({ data }) => {
  const cols = [
    { key: 'category', header: 'Metal' },
    { key: 'purchased', header: 'Purchased', num: true, value: (r) => num(r.purchased, 3) },
    { key: 'old_gold_in', header: 'Old gold in', num: true, value: (r) => num(r.old_gold_in, 3) },
    { key: 'returned_in', header: 'Returns in', num: true, value: (r) => num(r.returned_in, 3) },
    { key: 'sold_out', header: 'Sold out', num: true, value: (r) => num(r.sold_out, 3) },
    { key: 'sold_fine', header: 'Sold (fine)', num: true, value: (r) => num(r.sold_fine, 3) },
    { key: 'net_change', header: 'Net change', num: true, value: (r) => <b>{num(r.net_change, 3)}</b> },
  ];
  return (
    <Section title="Gold movement by weight (grams)" action={csvButton(`gold-movement-${data.range.from}.csv`, cols.map((c) => ({ ...c, value: (r) => r[c.key] })), data.rows)}>
      <Table columns={cols} rows={data.rows} />
      <p className="text-xs text-zinc-500">Use this at day end to reconcile the gold weight in the locker against the books.</p>
    </Section>
  );
};

const Outstanding = ({ data }) => {
  const cols = [
    { key: 'bill_no', header: 'Bill' },
    { key: 'party', header: 'Party' },
    { key: 'phone', header: 'Phone' },
    { key: 'created_at', header: 'Since', value: (r) => fmtDate(r.created_at) },
    { key: 'days', header: 'Days', num: true },
    { key: 'due_amount', header: 'Bill amount', num: true, value: (r) => num(r.due_amount) },
    { key: 'paid_amount', header: 'Paid', num: true, value: (r) => num(r.paid_amount) },
    { key: 'balance_amount', header: 'Balance', num: true, value: (r) => <b>{num(r.balance_amount)}</b> },
  ];
  const csvCols = cols.map((c) => ({ ...c, value: c.key === 'created_at' ? (r) => fmtDate(r.created_at) : (r) => r[c.key] }));
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <Stat dark label="To collect from customers" value={inr(data.totals.receivable)} hint={`${data.receivable.length} bills`} />
        <Stat label="Over 30 days" value={inr(data.totals.overdue_30)} />
        <Stat label="To pay vendors" value={inr(data.totals.payable)} hint={`${data.payable.length} bills`} />
      </div>
      <Section title="Customer dues" action={csvButton('customer-dues.csv', csvCols, data.receivable)}><Table columns={cols} rows={data.receivable} empty="No pending dues" /></Section>
      <Section title="Vendor dues" action={csvButton('vendor-dues.csv', csvCols, data.payable)}><Table columns={cols} rows={data.payable} empty="No pending dues" /></Section>
    </div>
  );
};

const Staff = ({ data }) => {
  const cols = [
    { key: 'full_name', header: 'Staff' },
    { key: 'bills', header: 'Bills', num: true },
    { key: 'pieces', header: 'Pieces', num: true },
    { key: 'weight', header: 'Weight (g)', num: true, value: (r) => num(r.weight, 3) },
    { key: 'discounts', header: 'Discounts', num: true, value: (r) => num(r.discounts) },
    { key: 'avg_bill', header: 'Avg bill', num: true, value: (r) => num(r.avg_bill) },
    { key: 'amount', header: 'Sales', num: true, value: (r) => <b>{num(r.amount)}</b> },
  ];
  return (
    <Section title="Sales by staff" action={csvButton(`staff-${data.range.from}.csv`, cols.map((c) => ({ ...c, value: (r) => r[c.key] })), data.rows)}>
      <Table columns={cols} rows={data.rows} />
    </Section>
  );
};

const Occasions = ({ data }) => {
  const cols = [
    { key: 'date', header: 'Date', value: (r) => fmtDate(r.date) },
    { key: 'in_days', header: 'In', value: (r) => (r.in_days === 0 ? 'Today' : `${r.in_days} day${r.in_days > 1 ? 's' : ''}`) },
    { key: 'kind', header: 'Occasion' },
    { key: 'name', header: 'Customer' },
    { key: 'phone', header: 'Phone' },
    { key: 'wish', header: '', render: (r) => (
      <a
        className="text-xs font-semibold text-zinc-900 underline"
        target="_blank"
        rel="noreferrer"
        href={`https://wa.me/91${String(r.phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Dear ${r.name}, wishing you a very happy ${r.kind.toLowerCase()}!`)}`}
      >
        Send wishes on WhatsApp
      </a>
    ) },
  ];
  return <Section title="Birthdays & anniversaries (next 15 days)"><Table columns={cols} rows={data} empty="No occasions coming up" /></Section>;
};

const Profit = ({ data }) => {
  const [view, setView] = useState('bills');
  const t = data.totals;
  const tone = (v) => (v < 0 ? 'text-rose-600' : 'text-emerald-700');
  const billCols = [
    { key: 'invoice_id', header: 'Invoice' },
    { key: 'sale_date', header: 'Date', value: (r) => fmtDate(r.sale_date) },
    { key: 'customer_name', header: 'Customer' },
    { key: 'employee_name', header: 'Sold by', value: (r) => r.employee_name || '' },
    { key: 'pieces', header: 'Pcs', num: true },
    { key: 'revenue', header: 'Sale value', num: true, value: (r) => num(r.revenue) },
    { key: 'cost', header: 'Cost', num: true, value: (r) => `${num(r.cost)}${r.estimated ? ' *' : ''}` },
    { key: 'profit', header: 'Profit', num: true, value: (r) => num(r.profit), render: (r) => <span className={tone(r.profit)}>{num(r.profit)}</span> },
    { key: 'margin', header: 'Margin %', num: true, value: (r) => num(r.margin) },
  ];
  const itemCols = [
    { key: 'invoice_id', header: 'Invoice' },
    { key: 'sale_date', header: 'Date', value: (r) => fmtDate(r.sale_date) },
    { key: 'product_name', header: 'Item', value: (r) => `${r.product_name || ''}${r.product_code ? ` (${r.product_code})` : ''}` },
    { key: 'category_name', header: 'Metal', value: (r) => r.category_name || '' },
    { key: 'quantity', header: 'Qty', num: true },
    { key: 'revenue', header: 'Sale value', num: true, value: (r) => num(r.revenue) },
    { key: 'cost', header: 'Cost', num: true, value: (r) => num(r.cost) },
    { key: 'cost_basis', header: 'Cost from' },
    { key: 'profit', header: 'Profit', num: true, value: (r) => num(r.profit), render: (r) => <span className={tone(r.profit)}>{num(r.profit)}</span> },
    { key: 'margin', header: 'Margin %', num: true, value: (r) => num(r.margin) },
  ];
  const cols = view === 'bills' ? billCols : itemCols;
  const rows = view === 'bills' ? data.bills : data.items;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat dark label="Profit" value={inr(t.profit)} hint={`${t.bills} bills`} />
        <Stat label="Sale value (before GST)" value={inr(t.revenue)} />
        <Stat label="Cost" value={inr(t.cost)} />
        <Stat label="Margin" value={`${num(t.margin)}%`} hint={t.estimated_items ? `${t.estimated_items} item(s) costed at metal value` : 'All costs from purchases'} />
      </div>
      <Section
        title={view === 'bills' ? 'Profit per bill' : 'Profit per item'}
        action={(
          <div className="flex items-center gap-2">
            <div className="flex gap-1 rounded-lg border border-zinc-200 bg-white p-0.5 text-xs">
              {['bills', 'items'].map((v) => (
                <button key={v} onClick={() => setView(v)} className={`rounded-md px-2.5 py-1 font-medium ${view === v ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}>{v === 'bills' ? 'Bills' : 'Items'}</button>
              ))}
            </div>
            {csvButton(`profit-${view}-${data.range.from}-${data.range.to}.csv`, cols, rows)}
          </div>
        )}
      >
        <Table columns={cols} rows={rows} totals={{ revenue: num(t.revenue), cost: num(t.cost), profit: num(t.profit), margin: num(t.margin) }} />
        <p className="text-xs text-zinc-500">Cost is the average purchase price of the product before GST. * Items never bought through Purchases are costed at their fine metal × the pure rate on the sale day, without making or stones.</p>
      </Section>
    </div>
  );
};

const BODIES = { profit: Profit, daybook: DayBook, 'sales-register': SalesRegister, gst: GstSummary, stock: StockReport, weight: WeightMovement, outstanding: Outstanding, staff: Staff, occasions: Occasions };

const Reports = () => {
  const [tab, setTab] = useState('daybook');
  const [from, setFrom] = useState(isoDay());
  const [to, setTo] = useState(isoDay());
  const [storeId, setStoreId] = useState('');
  const { data: storesRes } = useGetStoresQuery();
  const stores = toList(storesRes);
  const meta = TABS.find((t) => t.key === tab);

  const params = useMemo(() => {
    const p = { name: tab };
    if (meta.dated) Object.assign(p, { from, to });
    if (storeId) p.store_id = storeId;
    if (tab === 'occasions') p.days = 15;
    return p;
  }, [tab, from, to, storeId, meta.dated]);
  // currentData is only ever the data for the tab on screen (data would keep the previous tab's while loading)
  const { currentData: data, isFetching, isError, refetch } = useGetReportQuery(params);
  const Body = BODIES[tab];

  // Sales, purchases and credit notes for the period as a Tally import file
  const [tallyBusy, setTallyBusy] = useState(false);
  const exportTally = async () => {
    setTallyBusy(true);
    try {
      const qs = new URLSearchParams({ from, to, ...(storeId ? { store_id: storeId } : {}) });
      const res = await fetch(`http://localhost:8000/api/tally/export?${qs}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `Export failed (${res.status})`);
      const text = await res.text();
      const count = (text.match(/<VOUCHER /g) || []).length;
      if (!count) return toast.error('No sales, purchases or returns in this period');
      const url = URL.createObjectURL(new Blob([text], { type: 'application/xml' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `tally-${from}-to-${to}.xml`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`${count} voucher(s) exported. In Tally: Import → Vouchers`, { duration: 6000 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setTallyBusy(false);
    }
    return undefined;
  };

  return (
    <div className="w-full space-y-5">
      <div className="page-head print:hidden">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="text-sm text-zinc-500">Day book, registers, GST, stock and dues — export any table to Excel.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {stores.length > 1 && (
            <select className="input-field w-44" value={storeId} onChange={(e) => setStoreId(e.target.value)}>
              <option value="">All stores</option>
              {stores.map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name}</option>)}
            </select>
          )}
          <button className="btn btn-secondary" onClick={refetch} title="Refresh"><FiRefreshCw className={isFetching ? 'animate-spin' : ''} /></button>
          <button className="btn btn-secondary" onClick={exportTally} disabled={tallyBusy} title={`Sales, purchases and credit notes from ${fmtDate(from)} to ${fmtDate(to)} as a Tally XML file`}>
            <FiShare /> {tallyBusy ? 'Exporting…' : 'Tally export'}
          </button>
          <button className="btn btn-secondary" onClick={() => window.print()}><FiPrinter /> Print</button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <div className="flex flex-wrap gap-1 rounded-xl border border-zinc-200 bg-white p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${tab === t.key ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {meta.dated && (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-zinc-900 hover:text-zinc-900" onClick={() => { const [a, b] = p.range(); setFrom(a); setTo(b); }}>
                {p.label}
              </button>
            ))}
            <input type="date" className="input-field h-9 w-40" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
            <span className="text-zinc-400">→</span>
            <input type="date" className="input-field h-9 w-40" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
          </div>
        )}
      </div>

      <div className="hidden print:block">
        <h2 className="text-lg font-bold">{meta.label}{meta.dated ? ` · ${fmtDate(from)} – ${fmtDate(to)}` : ''}</h2>
      </div>

      {isError && <div className="card text-sm text-rose-600">Could not load this report. Check that the server is running.</div>}
      {!data && isFetching && <div className="card animate-pulse text-sm text-zinc-400">Building report…</div>}
      {data && <div className={isFetching ? 'opacity-60 transition' : 'transition'}><Body data={data} /></div>}
    </div>
  );
};

export default Reports;

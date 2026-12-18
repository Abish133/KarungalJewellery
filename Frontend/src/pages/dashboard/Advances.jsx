import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiDollarSign, FiPlus, FiRotateCcw } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import Drawer from '../../components/ui/Drawer';
import { useGetAdvancesQuery, useCreateAdvanceMutation, useCloseAdvanceMutation } from '../../store/api/opsApi';
import { useGetCustomersQuery } from '../../store/api/customerApi';
import { useGetStoresQuery, useGetAllSalesQuery } from '../../store/api/salesApi';
import { useGetCategoriesQuery } from '../../store/api/categoryApi';
import { inr, fmtDate, toList } from '../../utils/format';

const MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];
const EMPTY = { customer_id: '', store_id: '', amount: '', payment_mode: 'Cash', reference_no: '', category_id: '', booked_rate: '', purpose: '', notes: '' };
const STATUS_STYLE = {
  Open: 'bg-amber-100 text-amber-800',
  Adjusted: 'bg-zinc-900 text-white',
  Refunded: 'bg-zinc-100 text-zinc-600',
};

const Advances = () => {
  const [statusFilter, setStatusFilter] = useState('Open');
  const { data: rows = [], isLoading } = useGetAdvancesQuery(statusFilter ? { status: statusFilter } : {});
  const { data: customersRes } = useGetCustomersQuery();
  const { data: storesRes } = useGetStoresQuery();
  const { data: catRes } = useGetCategoriesQuery();
  const { data: salesRes } = useGetAllSalesQuery();
  const [createAdvance, { isLoading: saving }] = useCreateAdvanceMutation();
  const [closeAdvance, { isLoading: closing }] = useCloseAdvanceMutation();

  const customers = toList(customersRes).filter((c) => !c.is_deleted);
  const stores = toList(storesRes);
  const categories = toList(catRes);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [closing_, setClosing] = useState(null); // { row, action }
  const [closeSale, setCloseSale] = useState('');
  const [closeNotes, setCloseNotes] = useState('');

  const customerSales = useMemo(
    () => toList(salesRes).filter((s) => closing_ && s.customer_id === closing_.row.customer_id && s.status !== 'Cancelled'),
    [salesRes, closing_],
  );
  const openTotal = rows.filter((r) => r.status === 'Open').reduce((t, r) => t + (parseFloat(r.amount) || 0), 0);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await createAdvance({ ...form, store_id: form.store_id || stores[0]?.store_id }).unwrap();
      toast.success(res?.message || 'Advance saved');
      setOpen(false);
      setForm(EMPTY);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save the advance');
    }
  };

  const confirmClose = async () => {
    try {
      const res = await closeAdvance({ id: closing_.row.receipt_id, action: closing_.action, sale_id: closeSale || undefined, notes: closeNotes || undefined }).unwrap();
      toast.success(res?.message || 'Updated');
      setClosing(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update');
    }
  };

  const columns = [
    { key: 'receipt_number', header: 'Receipt', sortable: true, render: (r) => <span className="font-semibold text-zinc-900">{r.receipt_number}</span> },
    { key: 'receipt_date', header: 'Date', sortable: true, render: (r) => fmtDate(r.receipt_date) },
    { key: 'customer', header: 'Customer', render: (r) => (
      <div>
        <div className="font-medium text-zinc-900">{r.Customer?.name}</div>
        <div className="text-xs text-zinc-500">{r.Customer?.phone}</div>
      </div>
    ) },
    { key: 'purpose', header: 'For', render: (r) => (
      <div className="text-sm">
        <div>{r.purpose || '-'}</div>
        {r.booked_rate && <div className="text-xs text-zinc-500">Rate locked {inr(r.booked_rate)}/g{r.Category ? ` · ${r.Category.category_name}` : ''}</div>}
      </div>
    ) },
    { key: 'amount', header: 'Amount', sortable: true, render: (r) => <span className="num font-semibold">{inr(r.amount)}</span> },
    { key: 'payment_mode', header: 'Mode' },
    { key: 'status', header: 'Status', render: (r) => <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status]}`}>{r.status}</span> },
    { key: 'act', header: '', render: (r) => r.status === 'Open' && (
      <div className="flex gap-1">
        <button className="icon-btn" title="Adjust against an invoice" onClick={() => { setCloseSale(''); setCloseNotes(''); setClosing({ row: r, action: 'adjust' }); }}><FiCheckCircle size={15} /></button>
        <button className="icon-btn" title="Refund to customer" onClick={() => { setCloseNotes(''); setClosing({ row: r, action: 'refund' }); }}><FiRotateCcw size={15} /></button>
      </div>
    ) },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Advance Receipts</h1>
          <p className="text-sm text-zinc-500">Booking and rate-lock money held for customers · Open: <span className="num font-semibold text-zinc-900">{inr(openTotal)}</span></p>
        </div>
        <div className="flex items-center gap-2">
          <select className="input-field w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="Open">Open</option>
            <option value="Adjusted">Adjusted</option>
            <option value="Refunded">Refunded</option>
            <option value="">All</option>
          </select>
          <button className="btn btn-primary" onClick={() => { setForm({ ...EMPTY, store_id: stores[0]?.store_id || '' }); setOpen(true); }}>
            <FiPlus /> New Advance
          </button>
        </div>
      </div>

      <DataTable data={rows} columns={columns} isLoading={isLoading} searchable pagination />

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="New Advance Receipt"
        subtitle="Money received before billing"
        icon={FiDollarSign}
        footer={
          <div className="flex w-full justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" form="advanceForm" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Receipt'}</button>
          </div>
        }
      >
        <form id="advanceForm" onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Customer</label>
            <select className="input-field" value={form.customer_id} onChange={set('customer_id')} required>
              <option value="">Choose customer…</option>
              {customers.map((c) => <option key={c.customer_id} value={c.customer_id}>{c.name} · {c.phone}</option>)}
            </select>
          </div>
          {stores.length > 1 && (
            <div>
              <label className="label">Store</label>
              <select className="input-field" value={form.store_id} onChange={set('store_id')}>
                {stores.map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name}</option>)}
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Amount</label>
              <input className="input-field num text-right" inputMode="decimal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value.replace(/[^0-9.]/g, '') })} placeholder="0.00" required />
            </div>
            <div>
              <label className="label">Received by</label>
              <select className="input-field" value={form.payment_mode} onChange={set('payment_mode')}>
                {MODES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Reference</label>
            <input className="input-field" value={form.reference_no} onChange={set('reference_no')} placeholder="UTR / cheque no. (optional)" />
          </div>
          <div>
            <label className="label">Purpose</label>
            <input className="input-field" value={form.purpose} onChange={set('purpose')} placeholder="e.g. Wedding order booking" />
          </div>
          <div className="rounded-xl border border-dashed border-zinc-300 p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Rate lock (optional)</div>
            <div className="grid grid-cols-2 gap-4">
              <select className="input-field" value={form.category_id} onChange={set('category_id')}>
                <option value="">Metal…</option>
                {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
              </select>
              <input className="input-field num text-right" inputMode="decimal" value={form.booked_rate} onChange={(e) => setForm({ ...form, booked_rate: e.target.value.replace(/[^0-9.]/g, '') })} placeholder="Rate / gram" />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={2} value={form.notes} onChange={set('notes')} />
          </div>
        </form>
      </Drawer>

      <Drawer
        open={!!closing_}
        onClose={() => setClosing(null)}
        title={closing_?.action === 'adjust' ? 'Adjust Advance' : 'Refund Advance'}
        subtitle={closing_ ? `${closing_.row.receipt_number} · ${inr(closing_.row.amount)}` : ''}
        size="sm"
        footer={
          <div className="flex w-full justify-end gap-2">
            <button className="btn btn-secondary" onClick={() => setClosing(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={confirmClose} disabled={closing || (closing_?.action === 'adjust' && !closeSale)}>
              {closing ? 'Saving…' : closing_?.action === 'adjust' ? 'Mark Adjusted' : 'Mark Refunded'}
            </button>
          </div>
        }
      >
        {closing_?.action === 'adjust' && (
          <div className="mb-4">
            <label className="label">Adjusted against invoice</label>
            <select className="input-field" value={closeSale} onChange={(e) => setCloseSale(e.target.value)}>
              <option value="">Choose invoice…</option>
              {customerSales.map((s) => <option key={s.sale_id} value={s.sale_id}>{s.invoice_id} · {fmtDate(s.sale_date)} · {inr(s.final_amount)}</option>)}
            </select>
            {!customerSales.length && <p className="mt-1 text-xs text-zinc-500">This customer has no invoices yet.</p>}
          </div>
        )}
        <label className="label">Notes</label>
        <textarea className="input-field" rows={3} value={closeNotes} onChange={(e) => setCloseNotes(e.target.value)} />
      </Drawer>
    </div>
  );
};

export default Advances;

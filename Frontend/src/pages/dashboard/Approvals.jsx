import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheck, FiX } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import {
  useGetApprovalsQuery, useDecideApprovalMutation, useGetApprovalSettingsQuery, useSaveApprovalSettingsMutation,
} from '../../store/api/opsApi';
import { useGetStoresQuery } from '../../store/api/salesApi';
import { inr, fmtDateTime, toList } from '../../utils/format';

const TONE = { Pending: 'bg-amber-50 text-amber-700', Approved: 'bg-emerald-50 text-emerald-700', Rejected: 'bg-rose-50 text-rose-700' };

/** Managers approve big discounts and below-rate prices, and set the limits. */
const Approvals = () => {
  const [status, setStatus] = useState('Pending');
  const { data: rows = [], isLoading } = useGetApprovalsQuery({ status: status || undefined }, { pollingInterval: 10000 });
  const [decide, { isLoading: deciding }] = useDecideApprovalMutation();
  const [notes, setNotes] = useState({});

  const { data: storesRes } = useGetStoresQuery();
  const stores = toList(storesRes);
  const [storeId, setStoreId] = useState(localStorage.getItem('storeId') || '');
  const effectiveStore = storeId || stores[0]?.store_id || '';
  const { data: settings } = useGetApprovalSettingsQuery(effectiveStore, { skip: !effectiveStore });
  const [saveSettings, { isLoading: saving }] = useSaveApprovalSettingsMutation();
  const [form, setForm] = useState({ enabled: false, max_discount_percent: '5', max_rate_drop_percent: '2' });
  useEffect(() => {
    if (settings) setForm({ enabled: !!settings.enabled, max_discount_percent: String(Number(settings.max_discount_percent)), max_rate_drop_percent: String(Number(settings.max_rate_drop_percent)) });
  }, [settings]);

  const save = async () => {
    try {
      const res = await saveSettings({ store_id: effectiveStore, ...form }).unwrap();
      toast.success(res?.message || 'Saved');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save');
    }
  };

  const act = async (r, decision) => {
    try {
      const res = await decide({ request_id: r.request_id, decision, note: notes[r.request_id] || undefined }).unwrap();
      toast.success(res?.message || decision);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save');
    }
  };

  const columns = [
    { key: 'created_at', header: 'Asked', sortable: true, render: (r) => (
      <div>
        <div className="font-medium text-zinc-900">{r.requested_by_name || `#${r.requested_by}`}</div>
        <div className="text-xs text-zinc-500">{fmtDateTime(r.created_at)} · {r.kind}</div>
      </div>
    ) },
    { key: 'customer', header: 'Customer', render: (r) => (
      <div>
        <div>{r.Customer?.name || '-'}</div>
        <div className="text-xs text-zinc-500">{r.Customer?.phone}</div>
      </div>
    ) },
    { key: 'what', header: 'Asking for', render: (r) => (
      <div className="text-xs">
        <div className="text-sm">Bill {inr(r.bill_amount)}</div>
        {Number(r.discount_amount) > 0 && <div>Discount {inr(r.discount_amount)} ({Number(r.discount_percent)}%)</div>}
        {(r.details?.rate_drops || []).map((d) => <div key={d.product_id}>{d.product_name}: ₹{d.rate}/g (today ₹{d.today_rate}, −{d.drop_percent}%)</div>)}
        {r.reason && <div className="mt-1 italic text-zinc-500">“{r.reason}”</div>}
      </div>
    ) },
    { key: 'status', header: 'Decision', render: (r) => (r.status === 'Pending' ? (
      <div className="flex flex-col gap-1.5">
        <input className="input-field !py-1 text-xs" placeholder="Note (optional)" value={notes[r.request_id] || ''} onChange={(e) => setNotes({ ...notes, [r.request_id]: e.target.value })} />
        <div className="flex gap-1">
          <button className="btn btn-primary !py-1 text-xs" disabled={deciding} onClick={() => act(r, 'Approved')}><FiCheck /> Approve</button>
          <button className="btn btn-secondary !py-1 text-xs" disabled={deciding} onClick={() => act(r, 'Rejected')}><FiX /> Reject</button>
        </div>
      </div>
    ) : (
      <div>
        <span className={`badge ${TONE[r.status]}`}>{r.status}</span>
        <div className="mt-1 text-xs text-zinc-500">{r.decided_by_name || ''} · {fmtDateTime(r.decided_at)}</div>
        {r.decision_note && <div className="text-xs text-zinc-500">{r.decision_note}</div>}
      </div>
    )) },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Approvals</h1>
          <p className="text-sm text-zinc-500">Big discounts and prices below today's rate wait here for a manager</p>
        </div>
      </div>

      <div className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="section-title mb-0">Limits</h3>
          {stores.length > 1 && (
            <select className="input-field !w-auto" value={effectiveStore} onChange={(e) => setStoreId(e.target.value)}>
              {stores.map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name}</option>)}
            </select>
          )}
        </div>
        <div className="flex flex-wrap items-end gap-4 text-sm">
          <label className="flex items-center gap-2 pb-2">
            <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />
            Ask for approval above these limits
          </label>
          <label className="text-xs text-zinc-500">Max discount (% of bill before GST)
            <input className="input-field num w-28" inputMode="decimal" value={form.max_discount_percent} onChange={(e) => setForm({ ...form, max_discount_percent: e.target.value })} />
          </label>
          <label className="text-xs text-zinc-500">Max rate below today's (%)
            <input className="input-field num w-28" inputMode="decimal" value={form.max_rate_drop_percent} onChange={(e) => setForm({ ...form, max_rate_drop_percent: e.target.value })} />
          </label>
          <button className="btn btn-primary" onClick={save} disabled={saving || !effectiveStore}>{saving ? 'Saving…' : 'Save limits'}</button>
        </div>
        <p className="text-xs text-zinc-500">Admins and anyone with the Approvals screen are never stopped. An approval lets that salesperson save that customer's bill within one hour.</p>
      </div>

      <div className="flex w-fit gap-1 rounded-xl bg-zinc-100 p-1">
        {['Pending', 'Approved', 'Rejected', ''].map((s) => (
          <button key={s || 'all'} onClick={() => setStatus(s)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${status === s ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'}`}>{s || 'All'}</button>
        ))}
      </div>
      <DataTable data={rows} columns={columns} isLoading={isLoading} searchable pagination />
    </div>
  );
};

export default Approvals;

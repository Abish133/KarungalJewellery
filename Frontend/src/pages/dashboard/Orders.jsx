import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiClipboard, FiEdit2, FiPlus, FiPrinter, FiTool, FiUser } from 'react-icons/fi';
import Drawer from '../../components/ui/Drawer';
import {
  useGetJobsQuery, useCreateJobMutation, useUpdateJobMutation, useMoveJobMutation, useGetKarigarsQuery, useSaveKarigarMutation,
} from '../../store/api/opsApi';
import { useGetCustomersQuery } from '../../store/api/customerApi';
import { useGetStoresQuery } from '../../store/api/salesApi';
import { useGetCategoriesQuery } from '../../store/api/categoryApi';
import { inr, num, fmtDate, fmtDateTime, toList, isoDay } from '../../utils/format';

const STATUS_STYLE = {
  Received: 'bg-zinc-100 text-zinc-700',
  'With Karigar': 'bg-amber-100 text-amber-800',
  Ready: 'bg-emerald-100 text-emerald-800',
  Delivered: 'bg-zinc-900 text-white',
  Cancelled: 'bg-rose-100 text-rose-700',
};
const NEXT = {
  Received: ['With Karigar', 'Ready', 'Cancelled'],
  'With Karigar': ['Ready', 'Received', 'Cancelled'],
  Ready: ['Delivered', 'With Karigar', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};
const EMPTY_JOB = {
  job_type: 'Order', customer_id: '', store_id: '', description: '', design_ref: '', category_id: '', purity: '',
  approx_weight: '', customer_metal_weight: '', estimated_amount: '', advance_amount: '', advance_mode: 'Cash', due_date: '', notes: '',
};
const decimal = (v) => v.replace(/[^0-9.]/g, '');

const Badge = ({ status }) => <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>{status}</span>;

/** Slip handed to the customer when the piece is taken in. */
const JobSlip = ({ job, store }) => (
  <div id="job-slip" className="space-y-3 text-sm">
    <div className="flex items-start justify-between border-b-2 border-zinc-900 pb-2">
      <div>
        <div className="text-base font-bold">{store?.store_name || 'Store'}</div>
        <div className="text-xs text-zinc-500">{store?.phone}</div>
      </div>
      <div className="text-right">
        <div className="font-bold">{job.job_type} slip</div>
        <div className="font-mono">{job.job_number}</div>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <div><span className="text-zinc-500">Customer:</span> {job.Customer?.name} ({job.Customer?.phone})</div>
      <div className="text-right"><span className="text-zinc-500">Date:</span> {fmtDate(job.created_at)}</div>
      <div><span className="text-zinc-500">Due:</span> {job.due_date ? fmtDate(job.due_date) : '-'}</div>
      <div className="text-right"><span className="text-zinc-500">Metal:</span> {job.Category?.category_name || '-'} {job.purity || ''}</div>
    </div>
    <div className="rounded border border-zinc-300 p-2">{job.description}</div>
    <div className="grid grid-cols-2 gap-2">
      <div><span className="text-zinc-500">Approx. weight:</span> {num(job.approx_weight, 3)} g</div>
      <div className="text-right"><span className="text-zinc-500">Customer metal received:</span> {num(job.customer_metal_weight, 3)} g</div>
      <div><span className="text-zinc-500">Estimate:</span> {inr(job.estimated_amount)}</div>
      <div className="text-right"><span className="text-zinc-500">Advance paid:</span> {inr(job.advance_amount)}</div>
    </div>
    <div className="pt-6 text-xs text-zinc-500">Please bring this slip when collecting. Customer signature: ____________________</div>
  </div>
);

const printSlip = () => {
  const el = document.getElementById('job-slip');
  if (!el) return;
  const w = window.open('', '_blank', 'width=700,height=800');
  if (!w) return toast.error('Allow pop-ups to print');
  w.document.write(`<html><head><title>Job slip</title><style>body{font-family:Inter,Arial,sans-serif;padding:20px;font-size:13px;color:#18181b}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.flex{display:flex}.justify-between{justify-content:space-between}.text-right{text-align:right}
  .border-b-2{border-bottom:2px solid #18181b;padding-bottom:8px;margin-bottom:8px}.rounded{border:1px solid #d4d4d8;padding:8px;margin:8px 0}
  .font-bold{font-weight:700}.font-mono{font-family:monospace}.text-zinc-500{color:#71717a}.text-xs{font-size:11px}.pt-6{padding-top:24px}</style></head>
  <body>${el.innerHTML}</body></html>`);
  w.document.close();
  w.focus();
  w.print();
};

const Orders = () => {
  const [tab, setTab] = useState('open');
  const [type, setType] = useState('');
  const queryArgs = tab === 'karigars' ? {} : { ...(tab === 'open' ? { status: 'open' } : tab === 'all' ? {} : { status: tab }), ...(type ? { type } : {}) };
  const { data: jobs = [], isFetching } = useGetJobsQuery(queryArgs, { skip: tab === 'karigars' });
  const { data: karigars = [] } = useGetKarigarsQuery();
  const { data: customersRes } = useGetCustomersQuery();
  const { data: storesRes } = useGetStoresQuery();
  const { data: catRes } = useGetCategoriesQuery();
  const [createJob, { isLoading: creating }] = useCreateJobMutation();
  const [updateJob, { isLoading: updating }] = useUpdateJobMutation();
  const [moveJob, { isLoading: moving }] = useMoveJobMutation();
  const [saveKarigar, { isLoading: savingK }] = useSaveKarigarMutation();

  const customers = toList(customersRes).filter((c) => !c.is_deleted);
  const stores = toList(storesRes);
  const categories = toList(catRes);
  const activeKarigars = karigars.filter((k) => k.is_active);

  const [form, setForm] = useState(null); // job being created / edited
  const [detail, setDetail] = useState(null);
  const [move, setMove] = useState(null); // { status, karigar_id, issued_weight, received_weight, labour_charge, final_amount, note }
  const [kForm, setKForm] = useState(null);

  const counts = useMemo(() => {
    const c = { overdue: 0 };
    jobs.forEach((j) => {
      if (j.due_date && j.due_date < isoDay() && !['Delivered', 'Cancelled'].includes(j.status)) c.overdue += 1;
    });
    return c;
  }, [jobs]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submitJob = async (e) => {
    e.preventDefault();
    try {
      const body = { ...form, store_id: form.store_id || stores[0]?.store_id };
      const res = form.job_id ? await updateJob({ id: form.job_id, ...body }).unwrap() : await createJob(body).unwrap();
      toast.success(res?.message || 'Saved');
      setForm(null);
      if (!form.job_id && res?.data) setDetail(res.data);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save');
    }
  };

  const submitMove = async () => {
    try {
      const res = await moveJob({ id: detail.job_id, ...move }).unwrap();
      toast.success(res?.message || 'Updated');
      setDetail(res.data);
      setMove(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update');
    }
  };

  const submitKarigar = async (e) => {
    e.preventDefault();
    try {
      const res = await saveKarigar(kForm).unwrap();
      toast.success(res?.message || 'Saved');
      setKForm(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save');
    }
  };

  const store = stores.find((s) => s.store_id === detail?.store_id) || stores[0];

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Orders & Repairs</h1>
          <p className="text-sm text-zinc-500">Custom orders and repairs from intake, through the karigar, to delivery.{counts.overdue ? ` · ${counts.overdue} overdue` : ''}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={() => setKForm({ name: '', phone: '', specialty: '', address: '', is_active: true })}><FiUser /> Add Karigar</button>
          <button className="btn btn-primary" onClick={() => setForm({ ...EMPTY_JOB, store_id: stores[0]?.store_id || '' })}><FiPlus /> New Order / Repair</button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1 rounded-xl border border-zinc-200 bg-white p-1">
          {[['open', 'Open'], ['Received', 'Received'], ['With Karigar', 'With Karigar'], ['Ready', 'Ready'], ['Delivered', 'Delivered'], ['all', 'All'], ['karigars', 'Karigars']].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${tab === k ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'}`}>{l}</button>
          ))}
        </div>
        {tab !== 'karigars' && (
          <select className="input-field ml-auto h-9 w-36" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Orders & repairs</option>
            <option value="Order">Orders</option>
            <option value="Repair">Repairs</option>
          </select>
        )}
      </div>

      {tab === 'karigars' ? (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-3 py-2 text-left">Karigar</th>
                <th className="px-3 py-2 text-left">Speciality</th>
                <th className="px-3 py-2 text-right">Jobs with them</th>
                <th className="px-3 py-2 text-right">Gold with them (g)</th>
                <th className="px-3 py-2 text-right">Wastage so far (g)</th>
                <th className="px-3 py-2 text-right">Labour</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {!karigars.length && <tr><td colSpan={7} className="px-3 py-8 text-center text-zinc-400">No karigars yet</td></tr>}
              {karigars.map((k) => (
                <tr key={k.karigar_id} className={k.is_active ? '' : 'text-zinc-400'}>
                  <td className="px-3 py-2"><div className="font-medium text-zinc-900">{k.name}</div><div className="text-xs text-zinc-500">{k.phone}</div></td>
                  <td className="px-3 py-2">{k.specialty || '-'}</td>
                  <td className="num px-3 py-2 text-right">{k.open_jobs}</td>
                  <td className="num px-3 py-2 text-right font-semibold">{num(k.gold_with_karigar, 3)}</td>
                  <td className="num px-3 py-2 text-right">{num(k.wastage, 3)}</td>
                  <td className="num px-3 py-2 text-right">{inr(k.labour)}</td>
                  <td className="px-3 py-2 text-right"><button className="icon-btn" onClick={() => setKForm(k)}><FiEdit2 size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-3 py-2 text-left">Job</th>
                <th className="px-3 py-2 text-left">Customer</th>
                <th className="px-3 py-2 text-left">Work</th>
                <th className="px-3 py-2 text-left">Karigar</th>
                <th className="px-3 py-2 text-left">Due</th>
                <th className="px-3 py-2 text-right">Estimate</th>
                <th className="px-3 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isFetching && !jobs.length && <tr><td colSpan={7} className="px-3 py-8 text-center text-zinc-400">Loading…</td></tr>}
              {!isFetching && !jobs.length && <tr><td colSpan={7} className="px-3 py-8 text-center text-zinc-400">Nothing here</td></tr>}
              {jobs.map((j) => {
                const overdue = j.due_date && j.due_date < isoDay() && !['Delivered', 'Cancelled'].includes(j.status);
                return (
                  <tr key={j.job_id} className="cursor-pointer hover:bg-zinc-50" onClick={() => setDetail(j)}>
                    <td className="px-3 py-2"><div className="font-semibold text-zinc-900">{j.job_number}</div><div className="text-xs text-zinc-500">{j.job_type}</div></td>
                    <td className="px-3 py-2"><div>{j.Customer?.name}</div><div className="text-xs text-zinc-500">{j.Customer?.phone}</div></td>
                    <td className="max-w-xs truncate px-3 py-2">{j.description}</td>
                    <td className="px-3 py-2">{j.Karigar?.name || '-'}</td>
                    <td className={`px-3 py-2 ${overdue ? 'font-semibold text-rose-600' : ''}`}>{j.due_date ? fmtDate(j.due_date) : '-'}</td>
                    <td className="num px-3 py-2 text-right">{inr(j.estimated_amount)}</td>
                    <td className="px-3 py-2"><Badge status={j.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* create / edit */}
      <Drawer
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.job_id ? `Edit ${form.job_number}` : 'New Order / Repair'}
        icon={FiTool}
        size="lg"
        footer={
          <div className="flex w-full justify-end gap-2">
            <button className="btn btn-secondary" onClick={() => setForm(null)}>Cancel</button>
            <button type="submit" form="jobForm" className="btn btn-primary" disabled={creating || updating}>{creating || updating ? 'Saving…' : 'Save'}</button>
          </div>
        }
      >
        {form && (
          <form id="jobForm" onSubmit={submitJob} className="space-y-4">
            {!form.job_id && (
              <div className="flex gap-2">
                {['Order', 'Repair'].map((t) => (
                  <button type="button" key={t} onClick={() => setForm({ ...form, job_type: t })} className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold ${form.job_type === t ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 text-zinc-600'}`}>
                    {t === 'Order' ? 'Custom order' : 'Repair / polish'}
                  </button>
                ))}
              </div>
            )}
            {!form.job_id && (
              <div>
                <label className="label">Customer</label>
                <select className="input-field" value={form.customer_id} onChange={set('customer_id')} required>
                  <option value="">Choose customer…</option>
                  {customers.map((c) => <option key={c.customer_id} value={c.customer_id}>{c.name} · {c.phone}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="label">{form.job_type === 'Order' ? 'Design / item to make' : 'What needs repairing'}</label>
              <textarea className="input-field" rows={3} value={form.description} onChange={set('description')} required placeholder={form.job_type === 'Order' ? 'e.g. 22K bangle pair, size 2.6, design as photo' : 'e.g. Chain broken near clasp, solder + polish'} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Metal</label>
                <select className="input-field" value={form.category_id || ''} onChange={set('category_id')}>
                  <option value="">-</option>
                  {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
                </select>
              </div>
              <div><label className="label">Purity</label><input className="input-field" value={form.purity || ''} onChange={set('purity')} placeholder="22K / 916" /></div>
              <div><label className="label">Due date</label><input type="date" className="input-field" value={form.due_date || ''} onChange={set('due_date')} /></div>
              <div><label className="label">Approx. weight (g)</label><input className="input-field num text-right" value={form.approx_weight} onChange={(e) => setForm({ ...form, approx_weight: decimal(e.target.value) })} /></div>
              <div><label className="label">Customer's metal received (g)</label><input className="input-field num text-right" value={form.customer_metal_weight} onChange={(e) => setForm({ ...form, customer_metal_weight: decimal(e.target.value) })} /></div>
              <div><label className="label">Estimate (₹)</label><input className="input-field num text-right" value={form.estimated_amount} onChange={(e) => setForm({ ...form, estimated_amount: decimal(e.target.value) })} /></div>
              <div><label className="label">Advance (₹)</label><input className="input-field num text-right" value={form.advance_amount} onChange={(e) => setForm({ ...form, advance_amount: decimal(e.target.value) })} /></div>
              <div>
                <label className="label">Advance by</label>
                <select className="input-field" value={form.advance_mode || 'Cash'} onChange={set('advance_mode')}>
                  {['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'].map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div><label className="label">Design ref / photo link</label><input className="input-field" value={form.design_ref || ''} onChange={set('design_ref')} /></div>
            </div>
            <div><label className="label">Notes</label><textarea className="input-field" rows={2} value={form.notes || ''} onChange={set('notes')} /></div>
          </form>
        )}
      </Drawer>

      {/* detail */}
      <Drawer
        open={!!detail}
        onClose={() => { setDetail(null); setMove(null); }}
        title={detail ? `${detail.job_number} · ${detail.job_type}` : ''}
        subtitle={detail ? `${detail.Customer?.name} · ${detail.Customer?.phone}` : ''}
        icon={FiClipboard}
        size="lg"
        footer={detail && (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={printSlip}><FiPrinter /> Slip</button>
              {!['Delivered', 'Cancelled'].includes(detail.status) && (
                <button className="btn btn-secondary" onClick={() => { setForm({ ...detail, approx_weight: String(detail.approx_weight), customer_metal_weight: String(detail.customer_metal_weight), estimated_amount: String(detail.estimated_amount), advance_amount: String(detail.advance_amount) }); setDetail(null); }}><FiEdit2 /> Edit</button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {NEXT[detail.status].map((s) => (
                <button key={s} className={s === 'Cancelled' ? 'btn btn-soft-danger' : 'btn btn-primary'} onClick={() => setMove({
                  status: s,
                  karigar_id: detail.karigar_id || '',
                  issued_weight: String(detail.issued_weight || detail.customer_metal_weight || ''),
                  received_weight: '',
                  labour_charge: '',
                  final_amount: String(detail.estimated_amount || ''),
                  note: '',
                })}>
                  {s === 'With Karigar' ? 'Send to karigar' : s === 'Ready' ? 'Mark ready' : s === 'Delivered' ? 'Deliver' : s === 'Received' ? 'Back to shop' : 'Cancel job'}
                </button>
              ))}
            </div>
          </div>
        )}
      >
        {detail && (
          <div className="space-y-5">
            <div className="flex items-center gap-2"><Badge status={detail.status} />{detail.Karigar && <span className="text-sm text-zinc-500">with {detail.Karigar.name}</span>}</div>

            {move && (
              <div className="space-y-3 rounded-xl border-2 border-zinc-900 p-4">
                <div className="font-semibold">Move to “{move.status}”</div>
                {move.status === 'With Karigar' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label">Karigar</label>
                      <select className="input-field" value={move.karigar_id} onChange={(e) => setMove({ ...move, karigar_id: e.target.value })}>
                        <option value="">Choose…</option>
                        {activeKarigars.map((k) => <option key={k.karigar_id} value={k.karigar_id}>{k.name}</option>)}
                      </select>
                    </div>
                    <div><label className="label">Gold issued (g)</label><input className="input-field num text-right" value={move.issued_weight} onChange={(e) => setMove({ ...move, issued_weight: decimal(e.target.value) })} /></div>
                  </div>
                )}
                {move.status === 'Ready' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="label">Weight received back (g)</label><input className="input-field num text-right" value={move.received_weight} onChange={(e) => setMove({ ...move, received_weight: decimal(e.target.value) })} /></div>
                    <div><label className="label">Karigar labour (₹)</label><input className="input-field num text-right" value={move.labour_charge} onChange={(e) => setMove({ ...move, labour_charge: decimal(e.target.value) })} /></div>
                  </div>
                )}
                {move.status === 'Delivered' && (
                  <div><label className="label">Final amount charged (₹)</label><input className="input-field num text-right" value={move.final_amount} onChange={(e) => setMove({ ...move, final_amount: decimal(e.target.value) })} /></div>
                )}
                <div><label className="label">Note</label><input className="input-field" value={move.note} onChange={(e) => setMove({ ...move, note: e.target.value })} /></div>
                <div className="flex justify-end gap-2">
                  <button className="btn btn-secondary" onClick={() => setMove(null)}>Back</button>
                  <button className="btn btn-primary" onClick={submitMove} disabled={moving}>{moving ? 'Saving…' : 'Confirm'}</button>
                </div>
              </div>
            )}

            <JobSlip job={detail} store={store} />

            {(detail.issued_weight > 0 || detail.received_weight > 0) && (
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl border border-zinc-200 p-3"><div className="label">Issued</div><div className="num font-semibold">{num(detail.issued_weight, 3)} g</div></div>
                <div className="rounded-xl border border-zinc-200 p-3"><div className="label">Received</div><div className="num font-semibold">{num(detail.received_weight, 3)} g</div></div>
                <div className="rounded-xl border border-zinc-200 p-3"><div className="label">Wastage</div><div className="num font-semibold">{detail.received_weight > 0 ? num(detail.issued_weight - detail.received_weight, 3) : '-'} g</div></div>
              </div>
            )}

            <div>
              <div className="section-title">History</div>
              <ol className="space-y-2 border-l-2 border-zinc-200 pl-4 text-sm">
                {(detail.history || []).map((h, i) => (
                  <li key={i}>
                    <div className="font-medium">{h.status}</div>
                    <div className="text-xs text-zinc-500">{fmtDateTime(h.at)}{h.note ? ` · ${h.note}` : ''}</div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Drawer>

      {/* karigar */}
      <Drawer
        open={!!kForm}
        onClose={() => setKForm(null)}
        title={kForm?.karigar_id ? 'Edit Karigar' : 'Add Karigar'}
        icon={FiUser}
        size="sm"
        footer={
          <div className="flex w-full justify-end gap-2">
            <button className="btn btn-secondary" onClick={() => setKForm(null)}>Cancel</button>
            <button type="submit" form="karigarForm" className="btn btn-primary" disabled={savingK}>{savingK ? 'Saving…' : 'Save'}</button>
          </div>
        }
      >
        {kForm && (
          <form id="karigarForm" onSubmit={submitKarigar} className="space-y-3">
            <div><label className="label">Name</label><input className="input-field" value={kForm.name} onChange={(e) => setKForm({ ...kForm, name: e.target.value })} required /></div>
            <div><label className="label">Phone</label><input className="input-field" value={kForm.phone || ''} onChange={(e) => setKForm({ ...kForm, phone: e.target.value })} /></div>
            <div><label className="label">Speciality</label><input className="input-field" value={kForm.specialty || ''} onChange={(e) => setKForm({ ...kForm, specialty: e.target.value })} placeholder="Bangles, stone setting, repairs…" /></div>
            <div><label className="label">Address</label><textarea className="input-field" rows={2} value={kForm.address || ''} onChange={(e) => setKForm({ ...kForm, address: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!kForm.is_active} onChange={(e) => setKForm({ ...kForm, is_active: e.target.checked })} className="rounded border-zinc-300" /> Active</label>
          </form>
        )}
      </Drawer>
    </div>
  );
};

export default Orders;

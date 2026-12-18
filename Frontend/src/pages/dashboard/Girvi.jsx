import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiPrinter, FiBriefcase } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import Drawer from '../../components/ui/Drawer';
import {
  useGetGirviLoansQuery, useGetGirviSummaryQuery, useGetGirviLoanQuery,
  useCreateGirviLoanMutation, useGirviActionMutation,
} from '../../store/api/opsApi';
import { useGetStoresQuery, useGetRatesQuery } from '../../store/api/salesApi';
import { useGetCustomersQuery } from '../../store/api/customerApi';
import { useGetCategoriesQuery } from '../../store/api/categoryApi';
import { pickRate } from '../../utils/pricing';
import { inr, num, fmtDate, fmtDateTime, toList } from '../../utils/format';

const PAY_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];
const n = (v) => Number(v) || 0;
const blankItem = () => ({ description: '', category_id: '', quantity: '1', gross_weight: '', stone_weight: '', purity_percentage: '91.6', huid: '' });
const EMPTY_LOAN = {
  customer_id: '', gold_rate: '', principal: '', interest_rate: '1.5', tenure_months: '12', min_months: '1',
  payment_mode: 'Bank Transfer', payment_reference: '', notes: '',
};
const STATUS_TONE = { Active: 'bg-emerald-50 text-emerald-700', Closed: 'bg-zinc-100 text-zinc-600', Auctioned: 'bg-amber-50 text-amber-700' };
const itemFine = (i) => (Math.max(0, n(i.gross_weight) - n(i.stone_weight)) * n(i.purity_percentage)) / 100;

const printTicket = (loan) => {
  const w = window.open('', '_blank', 'width=800,height=900');
  if (!w) return toast.error('Allow pop-ups to print');
  const rows = (loan.Items || []).map((i) => `<tr><td>${i.description}${i.quantity > 1 ? ` × ${i.quantity}` : ''}${i.huid ? ` (HUID ${i.huid})` : ''}</td>
    <td class="num">${num(i.gross_weight, 3)}</td><td class="num">${num(i.net_weight, 3)}</td><td class="num">${n(i.purity_percentage)}%</td><td class="num">${num(i.fine_weight, 3)}</td></tr>`).join('');
  const esc = (s) => String(s || '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  w.document.write(`<html><head><title>${loan.loan_number}</title>
    <style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#18181b;font-size:13px}table{border-collapse:collapse;width:100%;margin:12px 0}
    td,th{border:1px solid #d4d4d8;padding:6px;text-align:left}.num{text-align:right}.row{display:flex;justify-content:space-between;padding:3px 0}
    h2{margin:0 0 4px}.muted{color:#71717a}.sign{margin-top:48px;display:flex;justify-content:space-between}</style></head><body>
    <h2>Pledge Receipt · ${loan.loan_number}</h2><div class="muted">Loan date ${fmtDate(loan.loan_date)} · Due ${fmtDate(loan.due_date)}</div>
    <p><b>${esc(loan.Customer?.name)}</b><br/>${esc(loan.Customer?.phone)}<br/>${esc(loan.Customer?.address)}</p>
    <table><tr><th>Item</th><th class="num">Gross g</th><th class="num">Net g</th><th class="num">Purity</th><th class="num">Fine g</th></tr>${rows}</table>
    <div class="row"><span>Value of pledged gold (@ ₹${n(loan.gold_rate)}/g fine)</span><b>${inr(loan.appraised_value)}</b></div>
    <div class="row"><span>Loan amount</span><b>${inr(loan.principal)}</b></div>
    <div class="row"><span>Interest</span><b>${n(loan.interest_rate)}% per month, simple, minimum ${loan.min_months} month(s)</b></div>
    <p class="muted">The pledged items are returned when the loan and interest are paid in full. If the loan is not repaid or renewed by the due date, the items may be sold after notice to recover the dues; any amount above the dues is paid to the customer.</p>
    <div class="sign"><span>Customer signature</span><span>For the shop</span></div></body></html>`);
  w.document.close();
  w.focus();
  w.print();
  return undefined;
};

/** Girvi — gold loans against pledged jewellery. */
const Girvi = () => {
  const [status, setStatus] = useState('Active');
  const { data: storesRes } = useGetStoresQuery();
  const stores = toList(storesRes);
  const storeId = localStorage.getItem('storeId') || stores[0]?.store_id || '';
  const { data: loans = [], isLoading } = useGetGirviLoansQuery({ status: status || undefined });
  const { data: sum = {} } = useGetGirviSummaryQuery({});
  const { data: customersRes } = useGetCustomersQuery();
  const customers = toList(customersRes).filter((c) => !c.is_deleted);
  const { data: categoriesRes } = useGetCategoriesQuery();
  const categories = toList(categoriesRes);
  const { data: ratesData } = useGetRatesQuery();
  const [createLoan, { isLoading: saving }] = useCreateGirviLoanMutation();
  const [act, { isLoading: acting }] = useGirviActionMutation();

  // ---------------------------------------------------------- new loan
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_LOAN);
  const [items, setItems] = useState([blankItem()]);
  const setItem = (i, k, v) => setItems((all) => all.map((x, j) => {
    if (j !== i) return x;
    const next = { ...x, [k]: v };
    if (k === 'category_id' && !form.gold_rate) {
      const r = pickRate(ratesData, v, 0);
      if (r) setForm((f) => ({ ...f, gold_rate: r.rate.toFixed(2) }));
    }
    return next;
  }));
  const fineTotal = items.reduce((t, i) => t + itemFine(i), 0);
  const appraised = fineTotal * n(form.gold_rate);
  const ltv = appraised > 0 ? (n(form.principal) / appraised) * 100 : 0;
  const monthly = (n(form.principal) * n(form.interest_rate)) / 100;

  const submit = async () => {
    try {
      const res = await createLoan({ ...form, store_id: storeId, items: items.filter((i) => i.description.trim()) }).unwrap();
      toast.success(res?.message || 'Loan saved', { duration: 8000 });
      setOpen(false);
      setForm(EMPTY_LOAN);
      setItems([blankItem()]);
      setViewId(res.data.loan_id);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save the loan');
    }
  };

  // ---------------------------------------------------------- one loan
  const [viewId, setViewId] = useState(null);
  const { data: loan, isFetching: loadingLoan } = useGetGirviLoanQuery(viewId, { skip: !viewId });
  const [action, setAction] = useState('pay');
  const [money, setMoney] = useState({ amount: '', payment_mode: 'Bank Transfer', payment_reference: '', notes: '', months: '12' });
  const d = loan?.dues;

  const run = async () => {
    const body = { loan_id: loan.loan_id, payment_mode: money.payment_mode, payment_reference: money.payment_reference, notes: money.notes };
    if (action === 'close') Object.assign(body, { action: 'pay', close: true, amount: d.close_amount });
    else if (action === 'renew') Object.assign(body, { action: 'renew', months: money.months });
    else Object.assign(body, { action: action === 'pay' ? 'pay' : action, amount: money.amount });
    try {
      const res = await act(body).unwrap();
      toast.success(res?.message || 'Saved', { duration: 8000 });
      setMoney({ ...money, amount: '', payment_reference: '', notes: '' });
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save');
    }
  };

  const columns = [
    { key: 'loan_number', header: 'Loan', sortable: true, render: (l) => (
      <div>
        <div className="font-semibold text-zinc-900">{l.loan_number}</div>
        <div className="text-xs text-zinc-500">{fmtDate(l.loan_date)}</div>
      </div>
    ) },
    { key: 'customer', header: 'Customer', render: (l) => (
      <div>
        <div className="font-medium text-zinc-900">{l.Customer?.name}</div>
        <div className="text-xs text-zinc-500">{l.Customer?.phone}</div>
      </div>
    ) },
    { key: 'gold', header: 'Pledged', render: (l) => (
      <div className="text-xs">
        <div>{(l.Items || []).map((i) => i.description).join(', ')}</div>
        <div className="text-zinc-500 num">{num(l.gross_weight, 3)} g · {num(l.fine_weight, 3)} g fine</div>
      </div>
    ) },
    { key: 'principal', header: 'Principal', render: (l) => <span className="num font-semibold">{inr(l.dues.principal)}</span> },
    { key: 'interest', header: 'Interest due', render: (l) => (
      <div>
        <div className="num">{inr(l.dues.interest)}</div>
        <div className="text-xs text-zinc-500">{n(l.interest_rate)}%/month</div>
      </div>
    ) },
    { key: 'due_date', header: 'Due', sortable: true, render: (l) => (
      <div>
        <div>{fmtDate(l.due_date)}</div>
        {l.dues.overdue_days > 0 && <div className="text-xs font-medium text-red-600">{l.dues.overdue_days} days overdue</div>}
      </div>
    ) },
    { key: 'status', header: 'Status', render: (l) => <span className={`badge ${STATUS_TONE[l.status]}`}>{l.status}</span> },
    { key: 'open', header: '', render: (l) => <button className="btn btn-secondary !py-1 text-xs" onClick={() => { setViewId(l.loan_id); setAction('pay'); }}>Open</button> },
  ];

  const input = 'input-field !py-1.5 text-sm';

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Gold Loans (Girvi)</h1>
          <p className="text-sm text-zinc-500">Loans against pledged jewellery · interest, renewals, release and auction</p>
        </div>
        <button className="btn btn-primary" onClick={() => setOpen(true)}><FiPlus /> New Loan</button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <div className="card !p-4"><div className="text-xs text-zinc-500">Active loans</div><div className="text-xl font-semibold">{sum.active ?? 0}</div></div>
        <div className="card !p-4"><div className="text-xs text-zinc-500">Lent out</div><div className="text-xl font-semibold num">{inr(sum.principal || 0)}</div></div>
        <div className="card !p-4"><div className="text-xs text-zinc-500">Interest due today</div><div className="text-xl font-semibold num">{inr(sum.interest_due || 0)}</div></div>
        <div className="card !p-4"><div className="text-xs text-zinc-500">Gold held</div><div className="text-xl font-semibold num">{num(sum.fine_weight || 0, 3)} g</div></div>
        <div className="card !p-4"><div className="text-xs text-zinc-500">Overdue · due in 7 days</div><div className={`text-xl font-semibold ${sum.overdue ? 'text-red-600' : ''}`}>{sum.overdue ?? 0} · {sum.due_in_7_days ?? 0}</div></div>
      </div>

      <div className="flex w-fit gap-1 rounded-xl bg-zinc-100 p-1">
        {['Active', 'Closed', 'Auctioned', ''].map((s) => (
          <button key={s || 'all'} onClick={() => setStatus(s)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${status === s ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <DataTable data={loans} columns={columns} isLoading={isLoading} searchable pagination />

      {/* new loan */}
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="New gold loan"
        subtitle="Weigh and test each piece; the loan cannot be more than the gold is worth"
        icon={FiBriefcase}
        size="xl"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-zinc-500">
              Gold value <span className="num font-semibold text-zinc-900">{inr(appraised)}</span>
              {n(form.principal) > 0 && <> · Loan <span className={`num font-semibold ${ltv > 100 ? 'text-red-600' : ltv > 75 ? 'text-amber-600' : 'text-zinc-900'}`}>{ltv.toFixed(1)}%</span> of value · Interest {inr(monthly)}/month</>}
              {form.payment_mode === 'Cash' && n(form.principal) >= 20000 && <span className="ml-2 text-xs text-amber-700">₹20,000 or more should not be paid in cash</span>}
            </span>
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit} disabled={saving || !(n(form.principal) > 0) || ltv > 100}>{saving ? 'Saving…' : 'Save loan'}</button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label">Customer</label>
            <select className="input-field" value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
              <option value="">Choose customer…</option>
              {customers.map((c) => <option key={c.customer_id} value={c.customer_id}>{c.name} · {c.phone}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <div className="label">Pledged items</div>
            {items.map((it, i) => (
              <div key={i} className="grid grid-cols-2 items-end gap-2 rounded-xl border border-zinc-200 p-3 sm:grid-cols-8">
                <label className="col-span-2 text-xs text-zinc-500">Description
                  <input className={input} value={it.description} onChange={(e) => setItem(i, 'description', e.target.value)} placeholder="e.g. Chain" />
                </label>
                <label className="text-xs text-zinc-500">Metal
                  <select className={input} value={it.category_id} onChange={(e) => setItem(i, 'category_id', e.target.value)}>
                    <option value="">—</option>
                    {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
                  </select>
                </label>
                <label className="text-xs text-zinc-500">Pcs
                  <input className={`${input} num`} inputMode="numeric" value={it.quantity} onChange={(e) => setItem(i, 'quantity', e.target.value)} />
                </label>
                <label className="text-xs text-zinc-500">Gross g
                  <input className={`${input} num`} inputMode="decimal" value={it.gross_weight} onChange={(e) => setItem(i, 'gross_weight', e.target.value)} />
                </label>
                <label className="text-xs text-zinc-500">Stone g
                  <input className={`${input} num`} inputMode="decimal" value={it.stone_weight} onChange={(e) => setItem(i, 'stone_weight', e.target.value)} />
                </label>
                <label className="text-xs text-zinc-500">Purity %
                  <input className={`${input} num`} inputMode="decimal" value={it.purity_percentage} onChange={(e) => setItem(i, 'purity_percentage', e.target.value)} />
                </label>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span className="num">{itemFine(it).toFixed(3)} g</span>
                  <button type="button" className="text-red-600" title="Remove" onClick={() => setItems((all) => (all.length > 1 ? all.filter((_, j) => j !== i) : [blankItem()]))}><FiTrash2 /></button>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-secondary" onClick={() => setItems((all) => [...all, blankItem()])}><FiPlus /> Add item</button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="label">Pure gold rate (₹/g)</label>
              <input className="input-field num" inputMode="decimal" value={form.gold_rate} onChange={(e) => setForm({ ...form, gold_rate: e.target.value })} />
            </div>
            <div>
              <label className="label">Loan amount (₹)</label>
              <input className="input-field num" inputMode="decimal" value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })}
                placeholder={appraised > 0 ? `≤ ${Math.floor(appraised * 0.75)} at 75%` : ''} />
            </div>
            <div>
              <label className="label">Interest (% per month)</label>
              <input className="input-field num" inputMode="decimal" value={form.interest_rate} onChange={(e) => setForm({ ...form, interest_rate: e.target.value })} />
            </div>
            <div>
              <label className="label">Tenure (months)</label>
              <input className="input-field num" inputMode="numeric" value={form.tenure_months} onChange={(e) => setForm({ ...form, tenure_months: e.target.value })} />
            </div>
            <div>
              <label className="label">Minimum interest (months)</label>
              <input className="input-field num" inputMode="numeric" value={form.min_months} onChange={(e) => setForm({ ...form, min_months: e.target.value })} />
            </div>
            <div>
              <label className="label">Paid out by</label>
              <select className="input-field" value={form.payment_mode} onChange={(e) => setForm({ ...form, payment_mode: e.target.value })}>
                {PAY_MODES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Reference</label>
              <input className="input-field" value={form.payment_reference} onChange={(e) => setForm({ ...form, payment_reference: e.target.value })} placeholder="UTR / cheque no." />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </div>
      </Drawer>

      {/* one loan */}
      <Drawer
        open={!!viewId}
        onClose={() => setViewId(null)}
        title={loan ? `${loan.loan_number} · ${loan.Customer?.name || ''}` : 'Loan'}
        subtitle={loan ? `Lent ${inr(loan.principal)} on ${fmtDate(loan.loan_date)} · ${n(loan.interest_rate)}% per month · due ${fmtDate(loan.due_date)}` : ''}
        icon={FiBriefcase}
        size="lg"
        footer={loan && (
          <div className="flex w-full justify-between">
            <button className="btn btn-secondary" onClick={() => printTicket(loan)}><FiPrinter /> Pledge receipt</button>
            <button className="btn btn-secondary" onClick={() => setViewId(null)}>Close</button>
          </div>
        )}
      >
        {loadingLoan && !loan && <p className="text-sm text-zinc-500">Loading…</p>}
        {loan && d && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="card !p-3"><div className="text-xs text-zinc-500">Principal owed</div><div className="text-lg font-semibold num">{inr(d.principal)}</div></div>
              <div className="card !p-3"><div className="text-xs text-zinc-500">Interest today ({d.days} days)</div><div className="text-lg font-semibold num">{inr(d.interest)}</div></div>
              <div className="card !p-3"><div className="text-xs text-zinc-500">To release today</div><div className="text-lg font-semibold num">{inr(d.close_amount)}</div>{d.minimum_days_charged > 0 && <div className="text-[11px] text-zinc-500">incl. minimum period</div>}</div>
              <div className="card !p-3"><div className="text-xs text-zinc-500">Loan to value</div><div className={`text-lg font-semibold ${d.ltv_percent > 75 ? 'text-amber-600' : ''}`}>{d.ltv_percent}%</div>{d.overdue_days > 0 && <div className="text-[11px] font-medium text-red-600">{d.overdue_days} days overdue</div>}</div>
            </div>

            <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-sm">
              {(loan.Items || []).map((i) => (
                <div key={i.item_id} className="flex justify-between px-4 py-2">
                  <span>{i.description}{i.quantity > 1 ? ` × ${i.quantity}` : ''}{i.huid ? <span className="text-xs text-zinc-500"> · HUID {i.huid}</span> : null}</span>
                  <span className="num text-xs text-zinc-600">{num(i.gross_weight, 3)} g @ {n(i.purity_percentage)}% = {num(i.fine_weight, 3)} g · {inr(i.value)}</span>
                </div>
              ))}
            </div>

            {loan.status === 'Active' && (
              <div className="space-y-3 rounded-xl border border-zinc-200 p-4">
                <div className="flex flex-wrap gap-1">
                  {[['pay', 'Receive payment'], ['close', 'Release (close)'], ['topup', 'Top-up'], ['renew', 'Renew'], ...(d.overdue_days > 0 ? [['auction', 'Auction']] : [])].map(([k, label]) => (
                    <button key={k} onClick={() => setAction(k)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${action === k ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'}`}>{label}</button>
                  ))}
                </div>
                {action === 'renew' ? (
                  <div className="flex items-end gap-3">
                    <label className="text-xs text-zinc-500">Extend by (months)
                      <input className="input-field num w-28" inputMode="numeric" value={money.months} onChange={(e) => setMoney({ ...money, months: e.target.value })} />
                    </label>
                    {d.interest > 0 && <p className="pb-2 text-xs text-amber-700">Interest of {inr(d.interest)} is unpaid — collect it with “Receive payment”.</p>}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <label className="text-xs text-zinc-500">{action === 'auction' ? 'Sold for (₹)' : action === 'topup' ? 'Extra loan (₹)' : 'Amount (₹)'}
                      {action === 'close'
                        ? <div className="input-field num bg-zinc-50">{inr(d.close_amount)}</div>
                        : <input className="input-field num" inputMode="decimal" value={money.amount} onChange={(e) => setMoney({ ...money, amount: e.target.value })}
                            placeholder={action === 'pay' ? `interest ${d.interest}` : ''} />}
                    </label>
                    <label className="text-xs text-zinc-500">{action === 'topup' ? 'Paid out by' : 'Received by'}
                      <select className="input-field" value={money.payment_mode} onChange={(e) => setMoney({ ...money, payment_mode: e.target.value })}>
                        {PAY_MODES.map((m) => <option key={m}>{m}</option>)}
                      </select>
                    </label>
                    <label className="text-xs text-zinc-500">Reference
                      <input className="input-field" value={money.payment_reference} onChange={(e) => setMoney({ ...money, payment_reference: e.target.value })} />
                    </label>
                  </div>
                )}
                {action === 'pay' && <p className="text-xs text-zinc-500">Goes to interest first ({inr(d.interest)}), the rest reduces the principal.</p>}
                {action === 'close' && <p className="text-xs text-zinc-500">Collect {inr(d.close_amount)} and hand back all pledged items.</p>}
                {action === 'auction' && <p className="text-xs text-zinc-500">Dues today {inr(d.close_amount)}. Anything above the dues belongs to the customer. Give the customer notice before selling.</p>}
                <div className="flex justify-end">
                  <button className="btn btn-primary" onClick={run} disabled={acting}>{acting ? 'Saving…' : 'Save'}</button>
                </div>
              </div>
            )}

            <div>
              <div className="label">History</div>
              <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-sm">
                {(loan.Payments || []).map((p) => (
                  <div key={p.payment_id} className="flex justify-between gap-3 px-4 py-2">
                    <div>
                      <div className="font-medium">{p.type}{p.payment_mode ? <span className="text-xs text-zinc-500"> · {p.payment_mode}{p.payment_reference ? ` ${p.payment_reference}` : ''}</span> : null}</div>
                      <div className="text-xs text-zinc-500">{fmtDateTime(p.payment_date)}{p.notes ? ` · ${p.notes}` : ''}</div>
                    </div>
                    <div className="text-right">
                      <div className={`num font-semibold ${['Loan', 'Top-up'].includes(p.type) ? 'text-red-600' : 'text-emerald-700'}`}>
                        {['Loan', 'Top-up'].includes(p.type) ? '−' : '+'}{inr(p.amount)}
                      </div>
                      {n(p.interest_amount) > 0 && <div className="text-xs text-zinc-500">interest {inr(p.interest_amount)} · principal {inr(p.principal_amount)}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default Girvi;

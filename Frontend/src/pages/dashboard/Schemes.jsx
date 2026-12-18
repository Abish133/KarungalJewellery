import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiAward, FiCheckCircle, FiEdit2, FiList, FiPlus, FiPrinter, FiSend, FiXCircle } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import Drawer from '../../components/ui/Drawer';
import {
  useGetSchemesQuery,
  useSaveSchemeMutation,
  useGetSchemeMembersQuery,
  useEnrollSchemeMutation,
  usePayInstallmentMutation,
  useRedeemSchemeMutation,
} from '../../store/api/opsApi';
import { useGetCustomersQuery } from '../../store/api/customerApi';
import { useGetStoresQuery, useGetAllSalesQuery } from '../../store/api/salesApi';
import { inr, fmtDate, fmtDateTime, toList, isoDay } from '../../utils/format';

const MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];
const EMPTY_PLAN = { scheme_id: null, name: '', duration_months: 11, installment_amount: '', bonus_type: 'Installments', bonus_value: 1, accumulate_weight: false, terms: '', is_active: true };
const EMPTY_ENROL = { scheme_id: '', customer_id: '', store_id: '', installment_amount: '', start_date: isoDay(new Date()), notes: '' };
const EMPTY_PAY = { amount: '', payment_mode: 'Cash', reference_no: '', gold_rate: '' };
const STATUS_STYLE = {
  Active: 'bg-amber-100 text-amber-800',
  Matured: 'bg-emerald-100 text-emerald-800',
  Redeemed: 'bg-zinc-900 text-white',
  Closed: 'bg-zinc-100 text-zinc-600',
};

const bonusText = (s) => {
  if (!s) return '';
  if (s.bonus_type === 'Installments') return `${parseFloat(s.bonus_value)} instalment(s) free`;
  if (s.bonus_type === 'Percent') return `${parseFloat(s.bonus_value)}% bonus`;
  return 'No bonus';
};

/** Opens WhatsApp with a ready message (customer's number if present). */
const shareOnWhatsApp = (phone, text) => {
  const digits = String(phone || '').replace(/\D/g, '');
  const to = digits.length === 10 ? `91${digits}` : digits;
  window.open(`https://wa.me/${to}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
};

const printReceipt = () => {
  const el = document.getElementById('scheme-receipt');
  if (!el) return;
  const w = window.open('', '_blank', 'width=480,height=700');
  if (!w) return toast.error('Allow pop-ups to print');
  w.document.write(`<html><head><title>Scheme Receipt</title>
    <style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#18181b;font-size:13px}
    #r>div{display:flex;justify-content:space-between;padding:4px 0}.text-zinc-500{color:#71717a}
    .border-t{border-top:1px solid #d4d4d8;margin-top:6px;padding-top:8px!important}.font-semibold{font-weight:600}
    .text-lg{font-size:17px}.num{font-variant-numeric:tabular-nums}h2{margin:0 0 12px;font-size:16px}</style></head>
    <body><h2>Savings Scheme Receipt</h2><div id="r">${el.innerHTML}</div></body></html>`);
  w.document.close();
  w.focus();
  w.print();
};

const receiptText = (m, p) => [
  `Dear ${m.Customer?.name || 'Customer'},`,
  `We have received ${inr(p.amount)} (${p.payment_mode}) towards your savings scheme ${m.member_number} (${m.SavingsScheme?.name}).`,
  `Receipt: ${p.receipt_number} · ${fmtDate(p.paid_on)}`,
  `Paid so far: ${inr(m.summary.paid_total)} · ${m.summary.installments_paid}/${m.SavingsScheme?.duration_months} instalments.`,
  'Thank you!',
].join('\n');

const Schemes = () => {
  const [tab, setTab] = useState('members');
  const [statusFilter, setStatusFilter] = useState('');
  const { data: plans = [], isLoading: plansLoading } = useGetSchemesQuery();
  const { data: members = [], isLoading: membersLoading } = useGetSchemeMembersQuery(statusFilter ? { status: statusFilter } : {});
  const { data: customersRes } = useGetCustomersQuery();
  const { data: storesRes } = useGetStoresQuery();
  const { data: salesRes } = useGetAllSalesQuery();
  const [saveScheme, { isLoading: savingPlan }] = useSaveSchemeMutation();
  const [enrollScheme, { isLoading: enrolling }] = useEnrollSchemeMutation();
  const [payInstallment, { isLoading: paying }] = usePayInstallmentMutation();
  const [redeemScheme, { isLoading: redeeming }] = useRedeemSchemeMutation();

  const customers = toList(customersRes).filter((c) => !c.is_deleted);
  const stores = toList(storesRes);
  const activePlans = plans.filter((p) => p.is_active);

  const [plan, setPlan] = useState(null);
  const [enrol, setEnrol] = useState(null);
  const [payFor, setPayFor] = useState(null);
  const [pay, setPay] = useState(EMPTY_PAY);
  const [redeemFor, setRedeemFor] = useState(null);
  const [redeemSale, setRedeemSale] = useState('');
  const [redeemNotes, setRedeemNotes] = useState('');
  const [viewing, setViewing] = useState(null);
  const [lastReceipt, setLastReceipt] = useState(null);

  const memberSales = useMemo(
    () => toList(salesRes).filter((s) => redeemFor && s.customer_id === redeemFor.customer_id && s.status !== 'Cancelled'),
    [salesRes, redeemFor],
  );

  const totals = useMemo(() => {
    const live = members.filter((m) => ['Active', 'Matured'].includes(m.status));
    return {
      live: live.length,
      held: live.reduce((t, m) => t + (m.summary?.paid_total || 0), 0),
      matured: members.filter((m) => m.status === 'Matured').length,
    };
  }, [members]);

  // -------------------------------------------------------------- actions
  const submitPlan = async (e) => {
    e.preventDefault();
    try {
      const res = await saveScheme(plan).unwrap();
      toast.success(res?.message || 'Saved');
      setPlan(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save the scheme');
    }
  };

  const submitEnrol = async (e) => {
    e.preventDefault();
    try {
      const res = await enrollScheme({ ...enrol, store_id: enrol.store_id || stores[0]?.store_id }).unwrap();
      toast.success(res?.message || 'Enrolled');
      setEnrol(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not enrol');
    }
  };

  const submitPay = async (e) => {
    e.preventDefault();
    try {
      const res = await payInstallment({ member_id: payFor.member_id, ...pay }).unwrap();
      toast.success(res?.message || 'Saved');
      const updated = { ...payFor, summary: res.data.summary, Payments: [...(payFor.Payments || []), res.data.payment] };
      setLastReceipt({ member: updated, payment: res.data.payment });
      setPayFor(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save the instalment');
    }
  };

  const submitRedeem = async () => {
    try {
      const res = await redeemScheme({
        member_id: redeemFor.member_id,
        sale_id: redeemSale || undefined,
        close_early: !redeemFor.summary.is_complete,
        notes: redeemNotes || undefined,
      }).unwrap();
      toast.success(res?.message || 'Done');
      setRedeemFor(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not redeem');
    }
  };

  // -------------------------------------------------------------- tables
  const memberColumns = [
    { key: 'member_number', header: 'Member', sortable: true, render: (m) => (
      <div>
        <div className="font-semibold text-zinc-900">{m.member_number}</div>
        <div className="text-xs text-zinc-500">{m.SavingsScheme?.name}</div>
      </div>
    ) },
    { key: 'customer', header: 'Customer', render: (m) => (
      <div>
        <div className="font-medium text-zinc-900">{m.Customer?.name}</div>
        <div className="text-xs text-zinc-500">{m.Customer?.phone}</div>
      </div>
    ) },
    { key: 'installment_amount', header: 'Monthly', render: (m) => <span className="num">{inr(m.installment_amount)}</span> },
    { key: 'progress', header: 'Progress', render: (m) => {
      const total = m.SavingsScheme?.duration_months || 1;
      const pct = Math.min(100, Math.round((m.summary.installments_paid / total) * 100));
      return (
        <div className="w-36">
          <div className="mb-1 flex justify-between text-xs text-zinc-500"><span>{m.summary.installments_paid}/{total}</span><span>{pct}%</span></div>
          <div className="h-1.5 rounded-full bg-zinc-100"><div className="h-1.5 rounded-full bg-zinc-900" style={{ width: `${pct}%` }} /></div>
        </div>
      );
    } },
    { key: 'paid', header: 'Paid', render: (m) => (
      <div className="text-right">
        <div className="num font-semibold">{inr(m.summary.paid_total)}</div>
        {m.summary.weight_total > 0 && <div className="num text-xs text-zinc-500">{m.summary.weight_total.toFixed(3)} g</div>}
      </div>
    ) },
    { key: 'maturity', header: 'Matures', render: (m) => fmtDate(m.summary.maturity_date) },
    { key: 'status', header: 'Status', render: (m) => <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[m.status]}`}>{m.status}</span> },
    { key: 'act', header: '', render: (m) => (
      <div className="flex gap-1">
        <button className="icon-btn" title="Payments" onClick={() => setViewing(m)}><FiList size={15} /></button>
        {m.status === 'Active' && (
          <button className="icon-btn" title="Collect instalment" onClick={() => { setPay({ ...EMPTY_PAY, amount: m.installment_amount }); setPayFor(m); }}><FiPlus size={15} /></button>
        )}
        {['Active', 'Matured'].includes(m.status) && (
          <button
            className="icon-btn"
            title={m.summary.is_complete ? 'Redeem' : 'Close early (refund, no bonus)'}
            onClick={() => { setRedeemSale(''); setRedeemNotes(''); setRedeemFor(m); }}
          >
            {m.summary.is_complete ? <FiAward size={15} /> : <FiXCircle size={15} />}
          </button>
        )}
      </div>
    ) },
  ];

  const planColumns = [
    { key: 'name', header: 'Scheme', sortable: true, render: (p) => <span className="font-semibold text-zinc-900">{p.name}</span> },
    { key: 'duration_months', header: 'Months' },
    { key: 'installment_amount', header: 'Default monthly', render: (p) => (p.installment_amount ? <span className="num">{inr(p.installment_amount)}</span> : 'Customer chooses') },
    { key: 'bonus', header: 'Bonus', render: (p) => bonusText(p) },
    { key: 'accumulate_weight', header: 'Gold weight', render: (p) => (p.accumulate_weight ? 'Credited at day rate' : '-') },
    { key: 'is_active', header: 'Status', render: (p) => <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${p.is_active ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500'}`}>{p.is_active ? 'Open' : 'Stopped'}</span> },
    { key: 'act', header: '', render: (p) => (
      <button className="icon-btn" title="Edit" onClick={() => setPlan({ ...EMPTY_PLAN, ...p, installment_amount: p.installment_amount || '', terms: p.terms || '' })}><FiEdit2 size={15} /></button>
    ) },
  ];

  const enrolPlan = plans.find((p) => String(p.scheme_id) === String(enrol?.scheme_id));

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Savings Schemes</h1>
          <p className="text-sm text-zinc-500">
            Monthly gold savings plans · {totals.live} running · held <span className="num font-semibold text-zinc-900">{inr(totals.held)}</span>
            {totals.matured > 0 && <> · <span className="font-semibold text-emerald-700">{totals.matured} ready to redeem</span></>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {tab === 'members' ? (
            <>
              <select className="input-field w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">All</option>
                <option value="Active">Active</option>
                <option value="Matured">Matured</option>
                <option value="Redeemed">Redeemed</option>
                <option value="Closed">Closed</option>
              </select>
              <button
                className="btn btn-primary"
                disabled={!activePlans.length}
                title={activePlans.length ? '' : 'Create a scheme first'}
                onClick={() => setEnrol({ ...EMPTY_ENROL, store_id: stores[0]?.store_id || '', scheme_id: activePlans[0]?.scheme_id || '', installment_amount: activePlans[0]?.installment_amount || '' })}
              >
                <FiPlus /> Enrol Customer
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => setPlan({ ...EMPTY_PLAN })}><FiPlus /> New Scheme</button>
          )}
        </div>
      </div>

      <div className="flex gap-1 border-b border-zinc-200">
        {[['members', 'Members'], ['plans', 'Schemes']].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === k ? 'border-zinc-900 text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'members'
        ? <DataTable data={members} columns={memberColumns} isLoading={membersLoading} searchable pagination />
        : <DataTable data={plans} columns={planColumns} isLoading={plansLoading} searchable pagination />}

      {/* ---------------------------------------------------------- plan */}
      <Drawer
        open={!!plan}
        onClose={() => setPlan(null)}
        title={plan?.scheme_id ? 'Edit Scheme' : 'New Scheme'}
        subtitle="Plan rules apply to new members"
        icon={FiAward}
        footer={
          <div className="flex w-full justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setPlan(null)}>Cancel</button>
            <button type="submit" form="planForm" className="btn btn-primary" disabled={savingPlan}>{savingPlan ? 'Saving…' : 'Save Scheme'}</button>
          </div>
        }
      >
        {plan && (
          <form id="planForm" onSubmit={submitPlan} className="space-y-4">
            <div>
              <label className="label">Name</label>
              <input className="input-field" value={plan.name} onChange={(e) => setPlan({ ...plan, name: e.target.value })} placeholder="e.g. Swarna 11+1" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Months</label>
                <input className="input-field num text-right" inputMode="numeric" value={plan.duration_months} onChange={(e) => setPlan({ ...plan, duration_months: e.target.value.replace(/\D/g, '') })} required />
              </div>
              <div>
                <label className="label">Default monthly amount</label>
                <input className="input-field num text-right" inputMode="decimal" value={plan.installment_amount} onChange={(e) => setPlan({ ...plan, installment_amount: e.target.value.replace(/[^0-9.]/g, '') })} placeholder="Optional" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Bonus on completion</label>
                <select className="input-field" value={plan.bonus_type} onChange={(e) => setPlan({ ...plan, bonus_type: e.target.value })}>
                  <option value="Installments">Free instalments</option>
                  <option value="Percent">Percent of amount paid</option>
                  <option value="None">No bonus</option>
                </select>
              </div>
              {plan.bonus_type !== 'None' && (
                <div>
                  <label className="label">{plan.bonus_type === 'Percent' ? 'Bonus %' : 'Free instalments'}</label>
                  <input className="input-field num text-right" inputMode="decimal" value={plan.bonus_value} onChange={(e) => setPlan({ ...plan, bonus_value: e.target.value.replace(/[^0-9.]/g, '') })} />
                </div>
              )}
            </div>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-0.5" checked={!!plan.accumulate_weight} onChange={(e) => setPlan({ ...plan, accumulate_weight: e.target.checked })} />
              <span>Credit gold weight at the day&apos;s rate with every instalment</span>
            </label>
            <div>
              <label className="label">Terms</label>
              <textarea className="input-field" rows={3} value={plan.terms} onChange={(e) => setPlan({ ...plan, terms: e.target.value })} />
            </div>
            {plan.scheme_id && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={!!plan.is_active} onChange={(e) => setPlan({ ...plan, is_active: e.target.checked })} />
                Open for new members
              </label>
            )}
          </form>
        )}
      </Drawer>

      {/* ---------------------------------------------------------- enrol */}
      <Drawer
        open={!!enrol}
        onClose={() => setEnrol(null)}
        title="Enrol Customer"
        subtitle={enrolPlan ? `${enrolPlan.duration_months} months · ${bonusText(enrolPlan)}` : ''}
        icon={FiPlus}
        footer={
          <div className="flex w-full justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setEnrol(null)}>Cancel</button>
            <button type="submit" form="enrolForm" className="btn btn-primary" disabled={enrolling}>{enrolling ? 'Saving…' : 'Enrol'}</button>
          </div>
        }
      >
        {enrol && (
          <form id="enrolForm" onSubmit={submitEnrol} className="space-y-4">
            <div>
              <label className="label">Scheme</label>
              <select
                className="input-field"
                value={enrol.scheme_id}
                onChange={(e) => {
                  const p = plans.find((x) => String(x.scheme_id) === e.target.value);
                  setEnrol({ ...enrol, scheme_id: e.target.value, installment_amount: p?.installment_amount || enrol.installment_amount });
                }}
                required
              >
                {activePlans.map((p) => <option key={p.scheme_id} value={p.scheme_id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Customer</label>
              <select className="input-field" value={enrol.customer_id} onChange={(e) => setEnrol({ ...enrol, customer_id: e.target.value })} required>
                <option value="">Choose customer…</option>
                {customers.map((c) => <option key={c.customer_id} value={c.customer_id}>{c.name} · {c.phone}</option>)}
              </select>
            </div>
            {stores.length > 1 && (
              <div>
                <label className="label">Store</label>
                <select className="input-field" value={enrol.store_id} onChange={(e) => setEnrol({ ...enrol, store_id: e.target.value })}>
                  {stores.map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name}</option>)}
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Monthly amount</label>
                <input className="input-field num text-right" inputMode="decimal" value={enrol.installment_amount} onChange={(e) => setEnrol({ ...enrol, installment_amount: e.target.value.replace(/[^0-9.]/g, '') })} required />
              </div>
              <div>
                <label className="label">Start date</label>
                <input type="date" className="input-field" value={enrol.start_date} onChange={(e) => setEnrol({ ...enrol, start_date: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Notes</label>
              <textarea className="input-field" rows={2} value={enrol.notes} onChange={(e) => setEnrol({ ...enrol, notes: e.target.value })} />
            </div>
          </form>
        )}
      </Drawer>

      {/* ---------------------------------------------------------- pay */}
      <Drawer
        open={!!payFor}
        onClose={() => setPayFor(null)}
        title="Collect Instalment"
        subtitle={payFor ? `${payFor.member_number} · ${payFor.Customer?.name} · ${payFor.summary.installments_paid}/${payFor.SavingsScheme?.duration_months} paid` : ''}
        size="sm"
        footer={
          <div className="flex w-full justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setPayFor(null)}>Cancel</button>
            <button type="submit" form="payForm" className="btn btn-primary" disabled={paying}>{paying ? 'Saving…' : 'Save Receipt'}</button>
          </div>
        }
      >
        {payFor && (
          <form id="payForm" onSubmit={submitPay} className="space-y-4">
            <div>
              <label className="label">Amount</label>
              <input className="input-field num text-right" inputMode="decimal" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value.replace(/[^0-9.]/g, '') })} required />
            </div>
            <div>
              <label className="label">Received by</label>
              <select className="input-field" value={pay.payment_mode} onChange={(e) => setPay({ ...pay, payment_mode: e.target.value })}>
                {MODES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            {pay.payment_mode !== 'Cash' && (
              <div>
                <label className="label">Reference</label>
                <input className="input-field" value={pay.reference_no} onChange={(e) => setPay({ ...pay, reference_no: e.target.value })} placeholder="UTR / cheque no." />
              </div>
            )}
            {payFor.SavingsScheme?.accumulate_weight && (
              <div>
                <label className="label">Today&apos;s gold rate / gram</label>
                <input className="input-field num text-right" inputMode="decimal" value={pay.gold_rate} onChange={(e) => setPay({ ...pay, gold_rate: e.target.value.replace(/[^0-9.]/g, '') })} required />
                {parseFloat(pay.gold_rate) > 0 && parseFloat(pay.amount) > 0 && (
                  <p className="mt-1 text-xs text-zinc-500">Credits {(parseFloat(pay.amount) / parseFloat(pay.gold_rate)).toFixed(3)} g</p>
                )}
              </div>
            )}
          </form>
        )}
      </Drawer>

      {/* ---------------------------------------------------------- receipt after payment */}
      <Drawer
        open={!!lastReceipt}
        onClose={() => setLastReceipt(null)}
        title="Instalment Received"
        subtitle={lastReceipt?.payment.receipt_number}
        size="sm"
        footer={
          <div className="flex w-full justify-end gap-2">
            <button className="btn btn-secondary" onClick={printReceipt}><FiPrinter /> Print</button>
            <button className="btn btn-primary" onClick={() => shareOnWhatsApp(lastReceipt.member.Customer?.phone, receiptText(lastReceipt.member, lastReceipt.payment))}>
              <FiSend /> WhatsApp
            </button>
          </div>
        }
      >
        {lastReceipt && (
          <div id="scheme-receipt" className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-zinc-500">Member</span><span className="font-medium">{lastReceipt.member.member_number}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Customer</span><span className="font-medium">{lastReceipt.member.Customer?.name}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Scheme</span><span>{lastReceipt.member.SavingsScheme?.name}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Date</span><span>{fmtDateTime(lastReceipt.payment.paid_on)}</span></div>
            <div className="flex justify-between border-t border-zinc-200 pt-3"><span className="text-zinc-500">Amount</span><span className="num text-lg font-semibold">{inr(lastReceipt.payment.amount)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Mode</span><span>{lastReceipt.payment.payment_mode}{lastReceipt.payment.reference_no ? ` · ${lastReceipt.payment.reference_no}` : ''}</span></div>
            {parseFloat(lastReceipt.payment.weight_credited) > 0 && (
              <div className="flex justify-between"><span className="text-zinc-500">Gold credited</span><span className="num">{parseFloat(lastReceipt.payment.weight_credited).toFixed(3)} g</span></div>
            )}
            <div className="flex justify-between border-t border-zinc-200 pt-3"><span className="text-zinc-500">Paid so far</span><span className="num font-semibold">{inr(lastReceipt.member.summary.paid_total)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Instalments</span><span>{lastReceipt.member.summary.installments_paid} of {lastReceipt.member.SavingsScheme?.duration_months}</span></div>
            {lastReceipt.member.summary.is_complete && (
              <div className="rounded-lg bg-emerald-50 p-3 text-emerald-800">Scheme complete — redeemable value {inr(lastReceipt.member.summary.redeemable_value)}</div>
            )}
          </div>
        )}
      </Drawer>

      {/* ---------------------------------------------------------- redeem / close */}
      <Drawer
        open={!!redeemFor}
        onClose={() => setRedeemFor(null)}
        title={redeemFor?.summary.is_complete ? 'Redeem Scheme' : 'Close Scheme Early'}
        subtitle={redeemFor ? `${redeemFor.member_number} · ${redeemFor.Customer?.name}` : ''}
        size="sm"
        footer={
          <div className="flex w-full justify-end gap-2">
            <button className="btn btn-secondary" onClick={() => setRedeemFor(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={submitRedeem} disabled={redeeming}>
              <FiCheckCircle /> {redeeming ? 'Saving…' : redeemFor?.summary.is_complete ? 'Redeem' : 'Close & Refund'}
            </button>
          </div>
        }
      >
        {redeemFor && (
          <div className="space-y-4 text-sm">
            <div className="space-y-2 rounded-xl border border-zinc-200 p-4">
              <div className="flex justify-between"><span className="text-zinc-500">Paid</span><span className="num">{inr(redeemFor.summary.paid_total)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Bonus</span><span className="num">{redeemFor.summary.is_complete ? inr(redeemFor.summary.bonus_on_completion) : 'Not eligible'}</span></div>
              {redeemFor.summary.weight_total > 0 && (
                <div className="flex justify-between"><span className="text-zinc-500">Gold accumulated</span><span className="num">{redeemFor.summary.weight_total.toFixed(3)} g</span></div>
              )}
              <div className="flex justify-between border-t border-zinc-200 pt-2 font-semibold"><span>{redeemFor.summary.is_complete ? 'Redeemable value' : 'Refund'}</span><span className="num">{inr(redeemFor.summary.redeemable_value)}</span></div>
            </div>
            {!redeemFor.summary.is_complete && (
              <p className="rounded-lg bg-amber-50 p-3 text-amber-800">{redeemFor.summary.installments_due} instalment(s) are still due. Closing now refunds what was paid, without the bonus.</p>
            )}
            <div>
              <label className="label">Used against invoice (optional)</label>
              <select className="input-field" value={redeemSale} onChange={(e) => setRedeemSale(e.target.value)}>
                <option value="">Not linked</option>
                {memberSales.map((s) => <option key={s.sale_id} value={s.sale_id}>{s.invoice_id} · {fmtDate(s.sale_date)} · {inr(s.final_amount)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Notes</label>
              <textarea className="input-field" rows={2} value={redeemNotes} onChange={(e) => setRedeemNotes(e.target.value)} />
            </div>
          </div>
        )}
      </Drawer>

      {/* ---------------------------------------------------------- payment history */}
      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title="Instalments"
        subtitle={viewing ? `${viewing.member_number} · ${viewing.Customer?.name} · started ${fmtDate(viewing.start_date)}` : ''}
        icon={FiList}
      >
        {viewing && (
          <div className="space-y-2">
            {!(viewing.Payments || []).length && <p className="text-sm text-zinc-500">No instalments yet.</p>}
            {[...(viewing.Payments || [])].sort((a, b) => b.payment_id - a.payment_id).map((p) => (
              <div key={p.payment_id} className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3 text-sm">
                <div>
                  <div className="font-medium text-zinc-900">{p.receipt_number}</div>
                  <div className="text-xs text-zinc-500">{fmtDate(p.paid_on)} · {p.payment_mode}{p.reference_no ? ` · ${p.reference_no}` : ''}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="num font-semibold">{inr(p.amount)}</div>
                    {parseFloat(p.weight_credited) > 0 && <div className="num text-xs text-zinc-500">{parseFloat(p.weight_credited).toFixed(3)} g</div>}
                  </div>
                  <button className="icon-btn" title="Share on WhatsApp" onClick={() => shareOnWhatsApp(viewing.Customer?.phone, receiptText(viewing, p))}><FiSend size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default Schemes;

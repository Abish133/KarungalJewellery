import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiClock } from 'react-icons/fi';
import Drawer from './ui/Drawer';
import { useGetReportQuery } from '../store/api/opsApi';
import { inr, num, fmtDate } from '../utils/format';

const Stat = ({ label, value, hint }) => (
  <div className="rounded-xl border border-zinc-200 p-3">
    <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{label}</div>
    <div className="num mt-0.5 text-lg font-semibold">{value}</div>
    {hint && <div className="text-xs text-zinc-500">{hint}</div>}
  </div>
);

const List = ({ rows, empty, render }) => (
  <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-sm">
    {rows.length === 0 && <div className="px-4 py-6 text-center text-zinc-400">{empty}</div>}
    {rows.map(render)}
  </div>
);

const Row = ({ left, sub, right, rightSub, to }) => (
  <div className="flex items-start justify-between gap-3 px-4 py-2.5">
    <div className="min-w-0">
      <div className="font-medium text-zinc-900">{to ? <Link className="hover:underline" to={to}>{left}</Link> : left}</div>
      {sub && <div className="truncate text-xs text-zinc-500">{sub}</div>}
    </div>
    <div className="shrink-0 text-right">
      <div className="num font-semibold">{right}</div>
      {rightSub && <div className="text-xs text-zinc-500">{rightSub}</div>}
    </div>
  </div>
);

/** Everything one customer has done with the shop: bills, returns, orders, schemes, loans. */
export default function CustomerHistoryDrawer({ customer, onClose }) {
  const id = customer?.customer_id;
  const { currentData: data, isFetching } = useGetReportQuery({ name: 'customer-history', customer_id: id }, { skip: !id });
  const [tab, setTab] = useState('bills');
  const s = data?.summary;

  const tabs = data ? [
    ['bills', `Bills (${data.sales.length})`],
    ['estimates', `Estimates (${data.estimates.length})`],
    ['returns', `Returns (${data.returns.length})`],
    ['orders', `Orders & repairs (${data.jobs.length})`],
    ['money', `Advances & schemes (${data.advances.length + data.schemes.length})`],
    ['gold', `Loans & buy-backs (${data.loans.length + data.buybacks.length})`],
  ] : [];

  return (
    <Drawer
      open={!!customer}
      onClose={onClose}
      title={customer?.name || 'Customer'}
      subtitle={[customer?.phone, s?.first_visit ? `customer since ${fmtDate(s.first_visit)}` : null].filter(Boolean).join(' · ')}
      icon={FiClock}
      size="lg"
    >
      {isFetching && !data && <p className="text-sm text-zinc-500">Loading…</p>}
      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Bought" value={inr(s.spent)} hint={`${s.bills} bills · ${num(s.weight, 3)} g`} />
            <Stat label="Returned" value={inr(s.returned)} />
            <Stat label="Owes" value={inr(s.outstanding)} hint={s.active_loans ? `${s.active_loans} gold loan(s) open` : null} />
            <Stat label="Loyalty points" value={s.loyalty_points} hint={s.last_visit ? `last bill ${fmtDate(s.last_visit)}` : null} />
          </div>

          <div className="flex flex-wrap gap-1">
            {tabs.map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${tab === k ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'}`}>{label}</button>
            ))}
          </div>

          {tab === 'bills' && (
            <List rows={data.sales} empty="No bills yet" render={(x) => (
              <Row key={x.sale_id} to={`/invoice/${x.sale_id}`}
                left={<span className={x.status === 'Cancelled' ? 'line-through text-zinc-400' : ''}>{x.invoice_id}</span>}
                sub={`${fmtDate(x.sale_date)} · ${x.items || ''}`}
                right={inr(x.final_amount)}
                rightSub={[`${x.pieces} pcs · ${num(x.weight, 3)} g`, Number(x.balance) > 0 ? `owes ${inr(x.balance)}` : null, x.status === 'Cancelled' ? 'cancelled' : null].filter(Boolean).join(' · ')} />
            )} />
          )}
          {tab === 'estimates' && (
            <List rows={data.estimates} empty="No estimates" render={(x) => (
              <Row key={x.estimate_id} left={x.estimate_number} sub={`${fmtDate(x.estimate_date)} · ${x.status}`} right={inr(x.final_amount)} />
            )} />
          )}
          {tab === 'returns' && (
            <List rows={data.returns} empty="No returns" render={(x) => (
              <Row key={x.return_id} left={x.credit_note_number} sub={fmtDate(x.return_date)} right={inr(x.total_amount)} />
            )} />
          )}
          {tab === 'orders' && (
            <List rows={data.jobs} empty="No orders or repairs" render={(x) => (
              <Row key={x.job_id} left={`${x.job_number} · ${x.job_type}`} sub={x.description} right={x.status} rightSub={x.due_date ? `due ${fmtDate(x.due_date)}` : null} />
            )} />
          )}
          {tab === 'money' && (
            <div className="space-y-3">
              <List rows={data.advances} empty="No advance receipts" render={(x) => (
                <Row key={x.receipt_id} left={x.receipt_number} sub={`${fmtDate(x.receipt_date)} · ${x.purpose || ''}`} right={inr(x.amount)} rightSub={x.status} />
              )} />
              <List rows={data.schemes} empty="Not in any savings scheme" render={(x) => (
                <Row key={x.member_id} left={`${x.member_number} · ${x.scheme_name}`} sub={`started ${fmtDate(x.start_date)}`} right={inr(x.paid)} rightSub={x.status} />
              )} />
            </div>
          )}
          {tab === 'gold' && (
            <div className="space-y-3">
              <List rows={data.loans} empty="No gold loans" render={(x) => (
                <Row key={x.loan_id} left={x.loan_number} sub={`${fmtDate(x.loan_date)} · due ${fmtDate(x.due_date)}`} right={inr(x.principal)} rightSub={x.status === 'Active' ? `owes ${inr(x.principal_outstanding)}` : x.status} />
              )} />
              <List rows={data.buybacks} empty="No buy-backs" render={(x) => (
                <Row key={x.buyback_id} left={x.buyback_number} sub={`${fmtDate(x.created_at)} · ${x.description}`} right={inr(x.amount)} rightSub={x.disposition} />
              )} />
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}

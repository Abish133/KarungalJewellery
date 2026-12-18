import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiBell, FiCheck, FiMessageSquare, FiSend, FiSkipForward } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import { useGetRemindersQuery, useGetReminderLogQuery, useRunRemindersMutation, useMarkReminderMutation, useTestSmsMutation } from '../../store/api/opsApi';
import { inr, fmtDateTime } from '../../utils/format';

const KIND = {
  credit_due: 'Bill dues',
  scheme_due: 'Scheme instalment',
  loan_due: 'Gold loan due',
  order_ready: 'Order ready',
  birthday: 'Birthday',
  anniversary: 'Anniversary',
};
const TONE = { New: 'bg-sky-50 text-sky-700', Pending: 'bg-amber-50 text-amber-700', Sent: 'bg-emerald-50 text-emerald-700', Failed: 'bg-rose-50 text-rose-700', Skipped: 'bg-zinc-100 text-zinc-500' };

const waLink = (phone, text) => {
  const d = String(phone || '').replace(/\D/g, '');
  const num = d.length === 10 ? `91${d}` : d;
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
};

/** Today's customer reminders: send by SMS (when set up) or WhatsApp, and the history. */
const Reminders = () => {
  const [tab, setTab] = useState('today');
  const { data, isFetching } = useGetRemindersQuery();
  const { data: log = [], isLoading: loadingLog } = useGetReminderLogQuery({}, { skip: tab !== 'log' });
  const [runNow, { isLoading: running }] = useRunRemindersMutation();
  const [mark] = useMarkReminderMutation();
  const [testSms, { isLoading: testing }] = useTestSmsMutation();
  const [testPhone, setTestPhone] = useState('');
  const items = data?.items || [];
  const open = items.filter((i) => !['Sent', 'Skipped'].includes(i.status));

  const run = async () => {
    try {
      const res = await runNow().unwrap();
      toast.success(res?.message || 'Done', { duration: 6000 });
    } catch (err) {
      toast.error(err?.data?.message || 'Could not run');
    }
  };
  const record = async (it, status, channel = 'WhatsApp') => {
    try {
      await mark({ ...it, status, channel }).unwrap();
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save');
    }
  };
  const test = async () => {
    try {
      const res = await testSms(testPhone).unwrap();
      toast.success(res?.message || 'Sent');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed');
    }
  };

  const logCols = [
    { key: 'created_at', header: 'When', sortable: true, render: (r) => fmtDateTime(r.sent_at || r.created_at) },
    { key: 'kind', header: 'Reminder', render: (r) => KIND[r.kind] || r.kind },
    { key: 'customer', header: 'Customer', render: (r) => <div><div>{r.Customer?.name || '-'}</div><div className="text-xs text-zinc-500">{r.phone}</div></div> },
    { key: 'message', header: 'Message', render: (r) => <span className="text-xs">{r.message}</span> },
    { key: 'status', header: 'Status', render: (r) => <div><span className={`badge ${TONE[r.status]}`}>{r.status}</span>{r.channel && <span className="ml-1 text-xs text-zinc-500">{r.channel}</span>}{r.error && <div className="text-xs text-rose-600">{r.error}</div>}</div> },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Reminders</h1>
          <p className="text-sm text-zinc-500">Dues, scheme instalments, gold loans, ready orders, birthdays and anniversaries</p>
        </div>
        <button className="btn btn-primary" onClick={run} disabled={running}><FiSend /> {running ? 'Working…' : data?.sms?.configured ? 'Send all by SMS now' : 'Prepare today’s reminders'}</button>
      </div>

      <div className={`card text-sm ${data?.sms?.configured ? '' : 'border-amber-200 bg-amber-50'}`}>
        {data?.sms?.configured ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>SMS is on ({data.sms.provider}). {data.auto ? `Reminders go out automatically every day after ${data.hour}:00.` : 'Automatic sending is off.'}</span>
            <span className="flex gap-2"><input className="input-field h-9 w-40" placeholder="Mobile for a test" value={testPhone} onChange={(e) => setTestPhone(e.target.value)} /><button className="btn btn-secondary" onClick={test} disabled={testing || !testPhone}>Test SMS</button></span>
          </div>
        ) : (
          <span className="text-amber-800">SMS is not set up, so reminders wait here — send each on WhatsApp with one click. To send SMS automatically, add your SMS gateway (MSG91 with DLT-approved templates, or your own gateway URL) to the server settings; the steps are in Backend/utils/sms.js.</span>
        )}
      </div>

      <div className="flex w-fit gap-1 rounded-xl bg-zinc-100 p-1">
        {[['today', `Today (${open.length} to send)`], ['log', 'History']].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-lg px-4 py-1.5 text-sm font-medium ${tab === k ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'}`}>{label}</button>
        ))}
      </div>

      {tab === 'today' && (
        <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white">
          {!items.length && <div className="px-4 py-10 text-center text-sm text-zinc-400">{isFetching ? 'Loading…' : 'Nothing to remind today'}</div>}
          {items.map((it) => (
            <div key={`${it.kind}-${it.ref_type}-${it.ref_id}`} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-zinc-900">{it.name}</span>
                  <span className="text-xs text-zinc-500">{it.phone || 'no phone'}</span>
                  <span className="badge bg-zinc-100 text-zinc-600">{KIND[it.kind]}</span>
                  {it.amount ? <span className="num text-xs text-zinc-500">{inr(it.amount)}</span> : null}
                </div>
                <p className="mt-1 text-sm text-zinc-600">{it.message}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`badge ${TONE[it.status]}`}>{it.status === 'New' ? 'Not sent' : it.status}{it.channel ? ` · ${it.channel}` : ''}</span>
                {!['Sent', 'Skipped'].includes(it.status) && it.phone && (
                  <a className="btn btn-secondary !py-1 text-xs" href={waLink(it.phone, it.message)} target="_blank" rel="noreferrer" onClick={() => record(it, 'Sent')}>
                    <FiMessageSquare /> WhatsApp
                  </a>
                )}
                {!['Sent', 'Skipped'].includes(it.status) && (
                  <>
                    <button className="icon-btn" title="Mark as sent" onClick={() => record(it, 'Sent', 'Other')}><FiCheck size={15} /></button>
                    <button className="icon-btn" title="Skip" onClick={() => record(it, 'Skipped', null)}><FiSkipForward size={15} /></button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'log' && <DataTable data={log} columns={logCols} isLoading={loadingLog} searchable pagination />}
      <p className="flex items-center gap-1 text-xs text-zinc-400"><FiBell /> Each reminder goes once: dues and loans once a week, scheme instalments once a month, wishes once a year.</p>
    </div>
  );
};

export default Reminders;

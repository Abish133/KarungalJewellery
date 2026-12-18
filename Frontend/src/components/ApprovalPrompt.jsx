import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiShield, FiXCircle } from 'react-icons/fi';
import Drawer from './ui/Drawer';
import { useCreateApprovalMutation, useGetApprovalQuery } from '../store/api/opsApi';
import { inr } from '../utils/format';

/**
 * Shown when a bill is over the store's discount / rate limits. Sends the bill to a
 * manager, waits for the decision, and lets the salesperson save again once approved.
 * ask: { payload: { kind, sale, sale_items }, info: { reasons, discount_percent, rate_drops, limits } }
 */
export default function ApprovalPrompt({ ask, onClose, onApproved }) {
  const [reason, setReason] = useState('');
  const [requestId, setRequestId] = useState(null);
  const [createApproval, { isLoading: sending }] = useCreateApprovalMutation();
  const { data: req } = useGetApprovalQuery(requestId, { skip: !requestId, pollingInterval: 4000 });
  const status = req?.status || (requestId ? 'Pending' : null);
  const info = ask?.info;

  const close = () => {
    setReason('');
    setRequestId(null);
    onClose();
  };

  const send = async () => {
    try {
      const res = await createApproval({ ...ask.payload, reason }).unwrap();
      setRequestId(res.data.request_id);
      toast.success('Sent to the manager');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not send the request');
    }
  };

  return (
    <Drawer
      open={!!ask}
      onClose={close}
      title="Manager's approval needed"
      subtitle="This bill is over the shop's discount or rate limit"
      icon={FiShield}
      size="md"
      footer={
        <div className="flex w-full justify-end gap-2">
          <button className="btn btn-secondary" onClick={close}>{status === 'Approved' ? 'Later' : 'Change the bill'}</button>
          {!requestId && <button className="btn btn-primary" onClick={send} disabled={sending}>{sending ? 'Sending…' : 'Ask for approval'}</button>}
          {status === 'Approved' && (
            <button className="btn btn-primary" onClick={() => { close(); onApproved(); }}><FiCheckCircle /> Save the bill now</button>
          )}
        </div>
      }
    >
      {info && (
        <div className="space-y-4 text-sm">
          <ul className="list-disc space-y-1 pl-5 text-zinc-700">
            {info.reasons.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <div className="rounded-xl border border-zinc-200 p-3">
            <div className="flex justify-between"><span className="text-zinc-500">Discount</span><span className="num font-medium">{inr(info.discount_amount)} ({info.discount_percent}%)</span></div>
            {info.rate_drops?.map((d) => (
              <div key={d.product_id} className="flex justify-between text-xs">
                <span className="text-zinc-500">{d.product_name}</span>
                <span className="num">₹{d.rate}/g vs today ₹{d.today_rate} (−{d.drop_percent}%)</span>
              </div>
            ))}
          </div>
          {!requestId && (
            <div>
              <label className="label">Why? (for the manager)</label>
              <textarea className="input-field" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. regular customer, matching another shop's price" />
            </div>
          )}
          {status === 'Pending' && <p className="rounded-lg bg-amber-50 p-3 text-amber-800">Waiting for the manager… they can approve it on the Approvals screen. Keep this open.</p>}
          {status === 'Approved' && <p className="rounded-lg bg-emerald-50 p-3 text-emerald-800">Approved{req?.decision_note ? ` — ${req.decision_note}` : ''}. Save the bill within an hour.</p>}
          {status === 'Rejected' && (
            <p className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-rose-800"><FiXCircle className="mt-0.5" /> Not approved{req?.decision_note ? ` — ${req.decision_note}` : ''}. Change the discount or rate.</p>
          )}
        </div>
      )}
    </Drawer>
  );
}

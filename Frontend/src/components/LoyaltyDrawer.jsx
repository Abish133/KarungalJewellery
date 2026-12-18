import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiGift } from 'react-icons/fi';
import Drawer from './ui/Drawer';
import { useGetLoyaltyQuery, useRedeemPointsMutation } from '../store/api/opsApi';
import { inr, fmtDateTime } from '../utils/format';

/** Points balance, history and "use points as a bill discount" for one customer. */
const LoyaltyDrawer = ({ customer, onClose }) => {
  const id = customer?.customer_id;
  const { data, isFetching } = useGetLoyaltyQuery(id, { skip: !id });
  const [redeemPoints, { isLoading }] = useRedeemPointsMutation();
  const [points, setPoints] = useState('');
  const [granted, setGranted] = useState(null);

  const balance = data?.customer?.loyalty_points ?? customer?.loyalty_points ?? 0;
  const pointValue = data?.rules?.point_value || 10;
  const perPoint = data?.rules?.rupees_per_point || 1000;

  const close = () => {
    setPoints('');
    setGranted(null);
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await redeemPoints({ customer_id: id, points: parseInt(points, 10) }).unwrap();
      setGranted(res.data);
      setPoints('');
      toast.success(res?.message || 'Points used');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not use points');
    }
  };

  return (
    <Drawer
      open={!!customer}
      onClose={close}
      title="Loyalty Points"
      subtitle={customer ? `${customer.name} · ${customer.phone || ''}` : ''}
      icon={FiGift}
    >
      <div className="space-y-5">
        <div className="rounded-2xl bg-zinc-900 p-5 text-white">
          <div className="text-xs uppercase tracking-wider text-zinc-400">Balance</div>
          <div className="num mt-1 text-3xl font-semibold">{balance} <span className="text-base font-normal text-zinc-400">points</span></div>
          <div className="mt-1 text-sm text-zinc-300">Worth {inr(balance * pointValue)} · earns 1 point per {inr(perPoint)} billed</div>
        </div>

        {granted && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            Give a discount of <span className="num font-semibold">{inr(granted.discount)}</span> on this bill ({granted.points} points used).
          </div>
        )}

        {balance > 0 && (
          <form onSubmit={submit} className="flex items-end gap-2">
            <div className="flex-1">
              <label className="label">Use points as discount</label>
              <input
                className="input-field num text-right"
                inputMode="numeric"
                value={points}
                onChange={(e) => setPoints(e.target.value.replace(/\D/g, ''))}
                placeholder={`Up to ${balance}`}
              />
              {parseInt(points, 10) > 0 && <p className="mt-1 text-xs text-zinc-500">Discount {inr(parseInt(points, 10) * pointValue)}</p>}
            </div>
            <button className="btn btn-primary" disabled={isLoading || !(parseInt(points, 10) > 0) || parseInt(points, 10) > balance}>
              {isLoading ? 'Saving…' : 'Use'}
            </button>
          </form>
        )}

        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">History</div>
          {isFetching && <p className="text-sm text-zinc-500">Loading…</p>}
          {!isFetching && !(data?.entries || []).length && <p className="text-sm text-zinc-500">No points yet.</p>}
          <div className="space-y-2">
            {(data?.entries || []).map((en) => (
              <div key={en.entry_id} className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-2.5 text-sm">
                <div>
                  <div className="font-medium text-zinc-900">{en.reason}</div>
                  <div className="text-xs text-zinc-500">{fmtDateTime(en.created_at)}</div>
                </div>
                <span className={`num font-semibold ${en.points < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                  {en.points > 0 ? '+' : ''}{en.points}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
};

export default LoyaltyDrawer;

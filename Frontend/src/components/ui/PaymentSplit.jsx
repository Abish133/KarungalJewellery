import { FiPlus, FiX } from 'react-icons/fi';

export const SPLIT_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];

export const sumPayments = (rows) =>
  Math.round((rows || []).reduce((t, r) => t + (parseFloat(r.amount) || 0), 0) * 100) / 100;

/**
 * Payment split editor for "Mixed" bills: one row per mode with amount and optional reference
 * (UPI ref / card last digits / cheque no.). `amountDue` is what the rows must add up to.
 */
const PaymentSplit = ({ rows, onChange, amountDue }) => {
  const total = sumPayments(rows);
  const diff = Math.round(((parseFloat(amountDue) || 0) - total) * 100) / 100;

  const update = (index, field, value) => {
    onChange(rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  };
  const add = () => {
    const used = new Set(rows.map((r) => r.payment_mode));
    const next = SPLIT_MODES.find((m) => !used.has(m)) || 'Cash';
    onChange([...rows, { payment_mode: next, amount: diff > 0 ? diff.toFixed(2) : '', reference_no: '' }]);
  };
  const remove = (index) => onChange(rows.filter((_, i) => i !== index));

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="label mb-0">Payment split</span>
        <button type="button" onClick={add} className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-800 hover:text-black">
          <FiPlus size={14} /> Add mode
        </button>
      </div>
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={i} className="grid grid-cols-12 gap-2">
            <select
              className="input-field col-span-4"
              value={row.payment_mode}
              onChange={(e) => update(i, 'payment_mode', e.target.value)}
            >
              {SPLIT_MODES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              className="input-field col-span-3 text-right num"
              inputMode="decimal"
              placeholder="0.00"
              value={row.amount}
              onChange={(e) => update(i, 'amount', e.target.value.replace(/[^0-9.]/g, ''))}
            />
            <input
              className="input-field col-span-4"
              placeholder={row.payment_mode === 'Cash' ? 'Note (optional)' : 'Ref / last 4 / cheque no.'}
              value={row.reference_no || ''}
              onChange={(e) => update(i, 'reference_no', e.target.value)}
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="col-span-1 flex items-center justify-center rounded-lg text-zinc-400 hover:bg-white hover:text-rose-600"
              title="Remove"
              disabled={rows.length <= 1}
            >
              <FiX size={16} />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-zinc-500">
          Split total <span className="num font-semibold text-zinc-900">₹{total.toFixed(2)}</span> of{' '}
          <span className="num font-semibold text-zinc-900">₹{(parseFloat(amountDue) || 0).toFixed(2)}</span>
        </span>
        {Math.abs(diff) > 0.009 && (
          <span className={`font-semibold ${diff > 0 ? 'text-amber-700' : 'text-rose-600'}`}>
            {diff > 0 ? `₹${diff.toFixed(2)} left` : `₹${Math.abs(diff).toFixed(2)} over`}
          </span>
        )}
      </div>
    </div>
  );
};

export default PaymentSplit;

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { GiCutDiamond } from 'react-icons/gi';
import Drawer from './ui/Drawer';
import { useGetStonesQuery, useSaveStonesMutation } from '../store/api/opsApi';

const CARAT_TO_GRAM = 0.2;
const TYPES = ['Diamond', 'Ruby', 'Emerald', 'Sapphire', 'Pearl', 'CZ', 'Polki', 'Kundan', 'Other'];
const SHAPES = ['', 'Round', 'Princess', 'Oval', 'Pear', 'Marquise', 'Cushion', 'Emerald', 'Heart', 'Baguette'];
const LABS = ['', 'IGI', 'GIA', 'SGL', 'HRD', 'GII', 'Other'];

const blank = () => ({
  stone_type: 'Diamond', shape: 'Round', pieces: '1', carat_weight: '', color: '', clarity: '', cut: '',
  certificate_lab: '', certificate_no: '', rate_per_carat: '', value: '',
});

const num = (v) => Number(v) || 0;
const lineValue = (s) => (num(s.value) > 0 ? num(s.value) : num(s.carat_weight) * num(s.rate_per_carat));
const inr = (n) => `₹${num(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * Diamonds and gemstones set in a product: type, carats, 4C grading and certificate.
 * Saving can also set the product's stone weight (carats × 0.2 g) and stone charges,
 * so bills deduct the stone weight from the gold and charge the stones.
 */
export default function StonesDrawer({ product, onClose, onSaved }) {
  const productId = product?.product_id;
  const { data: saved = [], isFetching } = useGetStonesQuery(productId, { skip: !productId });
  const [saveStones, { isLoading: saving }] = useSaveStonesMutation();
  const [rows, setRows] = useState([]);
  const [updateProduct, setUpdateProduct] = useState(true);

  useEffect(() => {
    if (!productId || isFetching) return;
    const mine = saved.filter((s) => String(s.product_id) === String(productId));
    setRows(mine.length
      ? mine.map((s) => Object.fromEntries(Object.entries(blank()).map(([k]) => [k, s[k] == null ? '' : String(s[k])])))
      : [blank()]);
  }, [productId, saved, isFetching]);

  const set = (i, field, value) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [field]: value } : row)));
  const filled = rows.filter((r) => r.stone_type && num(r.carat_weight) > 0);
  const carats = filled.reduce((t, r) => t + num(r.carat_weight), 0);
  const value = filled.reduce((t, r) => t + lineValue(r), 0);

  const submit = async () => {
    const bad = rows.find((r) => r.stone_type && r.carat_weight !== '' && num(r.carat_weight) <= 0);
    if (bad) return toast.error('Carat weight must be more than 0');
    try {
      const res = await saveStones({ product_id: productId, stones: filled, update_product: updateProduct }).unwrap();
      toast.success(res?.message || 'Stones saved');
      if (updateProduct) onSaved?.();
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save stones');
    }
  };

  const input = 'input-field !py-1.5 text-sm';

  return (
    <Drawer
      open={!!product}
      onClose={onClose}
      title="Stones & diamonds"
      subtitle={product ? `${product.product_name} · ${product.product_code || ''}` : ''}
      icon={GiCutDiamond}
      size="xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-zinc-600">
            <input type="checkbox" checked={updateProduct} onChange={(e) => setUpdateProduct(e.target.checked)} />
            Set the product's stone weight ({(carats * CARAT_TO_GRAM).toFixed(3)} g) and stone charges ({inr(value)})
          </label>
          <div className="flex gap-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={submit} disabled={saving || isFetching}>
              {saving ? 'Saving…' : 'Save stones'}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="card !p-3"><div className="text-xs text-zinc-500">Stones</div><div className="text-lg font-semibold">{filled.reduce((t, r) => t + (parseInt(r.pieces, 10) || 1), 0)}</div></div>
          <div className="card !p-3"><div className="text-xs text-zinc-500">Total carats</div><div className="text-lg font-semibold">{carats.toFixed(3)} ct</div></div>
          <div className="card !p-3"><div className="text-xs text-zinc-500">Stone value</div><div className="text-lg font-semibold">{inr(value)}</div></div>
        </div>

        {rows.map((r, i) => (
          <div key={i} className="rounded-xl border border-zinc-200 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-700">Stone line {i + 1}</span>
              <button type="button" className="text-red-600 hover:text-red-800" title="Remove line"
                onClick={() => setRows((all) => (all.length > 1 ? all.filter((_, j) => j !== i) : [blank()]))}>
                <FiTrash2 />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label className="text-xs text-zinc-500">Type
                <select className={input} value={r.stone_type} onChange={(e) => set(i, 'stone_type', e.target.value)}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="text-xs text-zinc-500">Shape
                <select className={input} value={r.shape} onChange={(e) => set(i, 'shape', e.target.value)}>
                  {SHAPES.map((t) => <option key={t} value={t}>{t || '—'}</option>)}
                </select>
              </label>
              <label className="text-xs text-zinc-500">Pieces
                <input type="number" min="1" className={input} value={r.pieces} onChange={(e) => set(i, 'pieces', e.target.value)} />
              </label>
              <label className="text-xs text-zinc-500">Total carats
                <input type="number" min="0" step="0.001" className={input} value={r.carat_weight} onChange={(e) => set(i, 'carat_weight', e.target.value)} />
              </label>
              <label className="text-xs text-zinc-500">Colour
                <input className={input} placeholder="e.g. F" value={r.color} onChange={(e) => set(i, 'color', e.target.value)} />
              </label>
              <label className="text-xs text-zinc-500">Clarity
                <input className={input} placeholder="e.g. VS1" value={r.clarity} onChange={(e) => set(i, 'clarity', e.target.value)} />
              </label>
              <label className="text-xs text-zinc-500">Cut
                <input className={input} placeholder="e.g. Excellent" value={r.cut} onChange={(e) => set(i, 'cut', e.target.value)} />
              </label>
              <label className="text-xs text-zinc-500">Certificate
                <div className="flex gap-1">
                  <select className={`${input} !w-20`} value={r.certificate_lab} onChange={(e) => set(i, 'certificate_lab', e.target.value)}>
                    {LABS.map((t) => <option key={t} value={t}>{t || '—'}</option>)}
                  </select>
                  <input className={input} placeholder="No." value={r.certificate_no} onChange={(e) => set(i, 'certificate_no', e.target.value)} />
                </div>
              </label>
              <label className="text-xs text-zinc-500">Rate per carat (₹)
                <input type="number" min="0" className={input} value={r.rate_per_carat} onChange={(e) => set(i, 'rate_per_carat', e.target.value)} />
              </label>
              <label className="text-xs text-zinc-500">Value (₹) <span className="text-zinc-400">— blank = carats × rate</span>
                <input type="number" min="0" className={input} placeholder={(num(r.carat_weight) * num(r.rate_per_carat)).toFixed(2)}
                  value={r.value} onChange={(e) => set(i, 'value', e.target.value)} />
              </label>
              <div className="text-xs text-zinc-500 sm:col-span-2 flex items-end pb-2">
                {num(r.carat_weight) > 0 && <span>{(num(r.carat_weight) * CARAT_TO_GRAM).toFixed(3)} g · {inr(lineValue(r))}</span>}
              </div>
            </div>
          </div>
        ))}

        <button type="button" className="btn btn-secondary" onClick={() => setRows((r) => [...r, blank()])}>
          <FiPlus className="mr-1 inline" /> Add stone line
        </button>
      </div>
    </Drawer>
  );
}

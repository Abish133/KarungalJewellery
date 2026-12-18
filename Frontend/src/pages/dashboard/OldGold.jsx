import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheck, FiPlus, FiRepeat, FiSend, FiInbox } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import Drawer from '../../components/ui/Drawer';
import {
  useGetOldGoldQuery, useSetOldGoldPurityMutation,
  useGetMeltBatchesQuery, useCreateMeltBatchMutation, useReceiveMeltBatchMutation,
  useGetBuybacksQuery, useGetBuybackLinesQuery, useCreateBuybackMutation,
  useGetKarigarsQuery,
} from '../../store/api/opsApi';
import { useGetStoresQuery, useGetRatesQuery } from '../../store/api/salesApi';
import { useGetCustomersQuery } from '../../store/api/customerApi';
import { useGetCategoriesQuery } from '../../store/api/categoryApi';
import { pickRate } from '../../utils/pricing';
import { inr, num, fmtDate, toList } from '../../utils/format';

const PAY_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];
const n = (v) => Number(v) || 0;
const fine = (w, p) => (n(w) * n(p)) / 100;

const TABS = [
  { key: 'stock', label: 'Old gold in hand' },
  { key: 'melting', label: 'Melting / refining' },
  { key: 'buyback', label: 'Buy-backs' },
];

const EMPTY_BB = {
  customer_id: '', sale_item_id: '', description: '', category_id: '', quantity: '1', gross_weight: '', purity_percentage: '',
  rate_per_gram: '', deduction_percent: '2', stone_value: '', payment_mode: 'Bank Transfer', payment_reference: '',
  disposition: 'Old gold', notes: '',
};

/**
 * Old gold the shop holds (from exchanges and buy-backs), sending it for melting and
 * receiving the refined gold back, and buying back jewellery from customers.
 */
const OldGold = () => {
  const [tab, setTab] = useState('stock');
  const { data: storesRes } = useGetStoresQuery();
  const stores = toList(storesRes);
  const [storeId, setStoreId] = useState(localStorage.getItem('storeId') || '');
  const effectiveStore = storeId || stores[0]?.store_id || '';

  const { data: oldGold = [], isLoading: loadingOld } = useGetOldGoldQuery({ store_id: effectiveStore }, { skip: !effectiveStore });
  const { data: batches = [], isLoading: loadingBatches } = useGetMeltBatchesQuery();
  const { data: buybacks = [], isLoading: loadingBb } = useGetBuybacksQuery();
  const { data: karigars = [] } = useGetKarigarsQuery();
  const { data: customersRes } = useGetCustomersQuery();
  const customers = toList(customersRes).filter((c) => !c.is_deleted);
  const { data: categoriesRes } = useGetCategoriesQuery();
  const categories = toList(categoriesRes);
  const { data: ratesData } = useGetRatesQuery();

  const [setPurity] = useSetOldGoldPurityMutation();
  const [createBatch, { isLoading: sending }] = useCreateMeltBatchMutation();
  const [receiveBatch, { isLoading: receiving }] = useReceiveMeltBatchMutation();
  const [createBuyback, { isLoading: buying }] = useCreateBuybackMutation();

  // ------------------------------------------------------------ old gold in hand
  const [picked, setPicked] = useState({});
  const [meltOpen, setMeltOpen] = useState(false);
  const [melt, setMelt] = useState({ refiner_name: '', karigar_id: '', notes: '' });
  const chosen = oldGold.filter((g) => picked[g.exchange_id]);
  const chosenGross = chosen.reduce((t, g) => t + n(g.weight), 0);
  const chosenFine = chosen.reduce((t, g) => t + fine(g.weight, g.purity_percentage), 0);
  const totalGross = oldGold.reduce((t, g) => t + n(g.weight), 0);
  const totalFine = oldGold.reduce((t, g) => t + fine(g.weight, g.purity_percentage), 0);
  const noPurity = oldGold.filter((g) => !(n(g.purity_percentage) > 0)).length;

  const savePurity = async (g, value) => {
    const p = n(value);
    if (!p || p === n(g.purity_percentage)) return;
    try {
      await setPurity({ exchange_id: g.exchange_id, purity_percentage: p }).unwrap();
      toast.success('Purity saved');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save purity');
    }
  };

  const sendToMelt = async () => {
    if (!melt.refiner_name && !melt.karigar_id) return toast.error('Enter the refiner or choose a karigar');
    try {
      const res = await createBatch({ store_id: effectiveStore, exchange_ids: chosen.map((g) => g.exchange_id), ...melt, karigar_id: melt.karigar_id || null }).unwrap();
      toast.success(res?.message || 'Sent for melting', { duration: 6000 });
      setPicked({});
      setMeltOpen(false);
      setMelt({ refiner_name: '', karigar_id: '', notes: '' });
      setTab('melting');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not send for melting');
    }
    return undefined;
  };

  const stockColumns = [
    { key: 'pick', header: '', render: (g) => (
      <input type="checkbox" checked={!!picked[g.exchange_id]} onChange={(e) => setPicked({ ...picked, [g.exchange_id]: e.target.checked })} />
    ) },
    { key: 'exchange_product_name', header: 'Item', sortable: true, render: (g) => (
      <div>
        <div className="font-medium text-zinc-900">{g.exchange_product_name}</div>
        <div className="text-xs text-zinc-500">{g.source || 'Exchange'} · {fmtDate(g.created_at)}{g.Customer ? ` · ${g.Customer.name}` : ''}</div>
      </div>
    ) },
    { key: 'category', header: 'Metal', render: (g) => g.Category?.category_name || '-' },
    { key: 'weight', header: 'Weight (g)', render: (g) => <span className="num">{num(g.weight, 3)}</span> },
    { key: 'purity', header: 'Tested purity %', render: (g) => (
      <input
        key={`${g.exchange_id}-${g.purity_percentage}`}
        className={`input-field num w-24 !py-1 text-right ${n(g.purity_percentage) > 0 ? '' : 'border-amber-400'}`}
        inputMode="decimal"
        defaultValue={g.purity_percentage ?? ''}
        placeholder="test"
        onBlur={(e) => savePurity(g, e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
      />
    ) },
    { key: 'fine', header: 'Fine (g)', render: (g) => <span className="num">{n(g.purity_percentage) > 0 ? num(fine(g.weight, g.purity_percentage), 3) : '-'}</span> },
    { key: 'value', header: 'Paid / credited', render: (g) => <span className="num">{inr(g.value)}</span> },
  ];

  // ------------------------------------------------------------ melting batches
  const [receiving_, setReceivingBatch] = useState(null);
  const [recv, setRecv] = useState({ received_fine_weight: '', received_purity: '', charges: '', notes: '' });
  const doReceive = async () => {
    try {
      const res = await receiveBatch({ batch_id: receiving_.batch_id, ...recv }).unwrap();
      toast.success(res?.message || 'Received', { duration: 6000 });
      setReceivingBatch(null);
      setRecv({ received_fine_weight: '', received_purity: '', charges: '', notes: '' });
    } catch (err) {
      toast.error(err?.data?.message || 'Could not receive');
    }
  };

  const batchColumns = [
    { key: 'batch_number', header: 'Batch', sortable: true, render: (b) => (
      <div>
        <div className="font-semibold text-zinc-900">{b.batch_number}</div>
        <div className="text-xs text-zinc-500">{fmtDate(b.sent_at)} · {b.refiner_name || b.Karigar?.name || '-'}</div>
      </div>
    ) },
    { key: 'items', header: 'Items', render: (b) => <span className="text-xs">{(b.Items || []).length} item(s)</span> },
    { key: 'gross_weight', header: 'Sent (g)', render: (b) => <span className="num">{num(b.gross_weight, 3)}</span> },
    { key: 'expected', header: 'Expected fine (g)', render: (b) => <span className="num">{num(b.expected_fine_weight, 3)}</span> },
    { key: 'received', header: 'Received fine (g)', render: (b) => (b.status === 'Received'
      ? <span className="num">{num(b.received_fine_weight, 3)}{b.received_purity ? <span className="text-xs text-zinc-500"> @ {b.received_purity}%</span> : null}</span>
      : '-') },
    { key: 'loss', header: 'Loss (g)', render: (b) => (b.status === 'Received'
      ? <span className={`num ${n(b.loss_weight) > 0 ? 'text-red-600' : 'text-emerald-700'}`}>{num(b.loss_weight, 3)}</span>
      : '-') },
    { key: 'charges', header: 'Charges', render: (b) => (n(b.charges) ? <span className="num">{inr(b.charges)}</span> : '-') },
    { key: 'status', header: 'Status', render: (b) => (b.status === 'Received'
      ? <span className="badge bg-emerald-50 text-emerald-700">Received {fmtDate(b.received_at)}</span>
      : <button className="btn btn-secondary !py-1 text-xs" onClick={() => setReceivingBatch(b)}><FiInbox /> Receive</button>) },
  ];

  // ------------------------------------------------------------ buy-back
  const [bbOpen, setBbOpen] = useState(false);
  const [bb, setBb] = useState(EMPTY_BB);
  const { data: bbLines = [], isFetching: loadingLines } = useGetBuybackLinesQuery(bb.customer_id, { skip: !bb.customer_id });
  const line = bbLines.find((l) => String(l.sale_item_id) === String(bb.sale_item_id));

  const pureRate = (categoryId) => pickRate(ratesData, categoryId, 0)?.rate;
  const chooseLine = (id) => {
    const l = bbLines.find((x) => String(x.sale_item_id) === String(id));
    if (!l) return setBb({ ...bb, sale_item_id: '', disposition: 'Old gold' });
    const rate = pureRate(l.category_id);
    return setBb({
      ...bb,
      sale_item_id: id,
      quantity: '1',
      gross_weight: '',
      purity_percentage: String(l.purity_percentage || ''),
      category_id: l.category_id || '',
      rate_per_gram: rate ? rate.toFixed(2) : bb.rate_per_gram,
      disposition: 'Back to stock',
    });
  };

  const bbGross = bb.gross_weight !== '' ? n(bb.gross_weight) : line ? line.weight * (parseInt(bb.quantity, 10) || 1) : 0;
  const bbStone = line ? line.stone_weight * (parseInt(bb.quantity, 10) || 1) : 0;
  const bbFine = fine(Math.max(0, bbGross - bbStone), bb.purity_percentage || line?.purity_percentage);
  const bbAmount = bbFine * n(bb.rate_per_gram) * (1 - Math.min(100, n(bb.deduction_percent)) / 100) + n(bb.stone_value);
  const bbOriginal = line ? line.price_per_piece * (parseInt(bb.quantity, 10) || 1) : 0;

  const saveBuyback = async () => {
    if (!bb.customer_id) return toast.error('Choose the customer');
    if (!bb.sale_item_id && !bb.description) return toast.error('Describe the piece');
    try {
      const res = await createBuyback({
        ...bb,
        store_id: effectiveStore,
        sale_item_id: bb.sale_item_id || undefined,
        category_id: bb.category_id || undefined,
      }).unwrap();
      toast.success(res?.message || 'Buy-back saved', { duration: 8000 });
      setBbOpen(false);
      setBb(EMPTY_BB);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save the buy-back');
    }
    return undefined;
  };

  const bbColumns = [
    { key: 'buyback_number', header: 'No.', sortable: true, render: (r) => (
      <div>
        <div className="font-semibold text-zinc-900">{r.buyback_number}</div>
        <div className="text-xs text-zinc-500">{fmtDate(r.created_at)}</div>
      </div>
    ) },
    { key: 'customer', header: 'Customer', render: (r) => (
      <div>
        <div className="font-medium text-zinc-900">{r.Customer?.name || '-'}</div>
        <div className="text-xs text-zinc-500">{r.Customer?.phone}</div>
      </div>
    ) },
    { key: 'description', header: 'Piece', render: (r) => (
      <div>
        <div>{r.description}{r.quantity > 1 ? ` × ${r.quantity}` : ''}</div>
        <div className="text-xs text-zinc-500">{r.Sale ? `Bill ${r.Sale.invoice_id}` : 'Not from our bill'}</div>
      </div>
    ) },
    { key: 'weight', header: 'Weight / fine', render: (r) => <span className="num text-xs">{num(r.gross_weight, 3)} g @ {r.purity_percentage}% = {num(r.fine_weight, 3)} g</span> },
    { key: 'amount', header: 'Paid', render: (r) => (
      <div>
        <div className="num font-semibold">{inr(r.amount)}</div>
        <div className="text-xs text-zinc-500">{r.payment_mode}{n(r.deduction_percent) ? ` · ${r.deduction_percent}% deducted` : ''}</div>
      </div>
    ) },
    { key: 'disposition', header: 'Went to', render: (r) => <span className="badge bg-zinc-100 text-zinc-700">{r.disposition}</span> },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Old Gold</h1>
          <p className="text-sm text-zinc-500">Exchange and bought-back gold · melting and refining · buy-backs</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {stores.length > 1 && (
            <select className="input-field !w-auto" value={effectiveStore} onChange={(e) => { setStoreId(e.target.value); setPicked({}); }}>
              {stores.map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name || s.name}</option>)}
            </select>
          )}
          <button className="btn btn-primary" onClick={() => { setBb(EMPTY_BB); setBbOpen(true); }}><FiRepeat /> New Buy-back</button>
        </div>
      </div>

      <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 w-fit">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${tab === t.key ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'stock' && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="card !p-4"><div className="text-xs text-zinc-500">Items</div><div className="text-xl font-semibold">{oldGold.length}</div></div>
            <div className="card !p-4"><div className="text-xs text-zinc-500">Gross weight</div><div className="text-xl font-semibold num">{num(totalGross, 3)} g</div></div>
            <div className="card !p-4"><div className="text-xs text-zinc-500">Fine gold (tested)</div><div className="text-xl font-semibold num">{num(totalFine, 3)} g</div></div>
            <div className="card !p-4"><div className="text-xs text-zinc-500">Purity not tested</div><div className={`text-xl font-semibold ${noPurity ? 'text-amber-600' : ''}`}>{noPurity}</div></div>
          </div>
          {chosen.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3">
              <span className="text-sm">{chosen.length} selected · <span className="num">{num(chosenGross, 3)} g</span> gross · <span className="num">{num(chosenFine, 3)} g</span> fine expected</span>
              <button className="btn btn-primary" onClick={() => setMeltOpen(true)}><FiSend /> Send for melting</button>
            </div>
          )}
          <DataTable data={oldGold} columns={stockColumns} isLoading={loadingOld} searchable pagination />
        </>
      )}

      {tab === 'melting' && <DataTable data={batches} columns={batchColumns} isLoading={loadingBatches} searchable pagination />}
      {tab === 'buyback' && <DataTable data={buybacks} columns={bbColumns} isLoading={loadingBb} searchable pagination />}

      {/* send for melting */}
      <Drawer
        open={meltOpen}
        onClose={() => setMeltOpen(false)}
        title="Send for melting"
        subtitle={`${chosen.length} item(s) · ${num(chosenGross, 3)} g gross · ${num(chosenFine, 3)} g fine expected`}
        icon={FiSend}
        size="md"
        footer={
          <div className="flex w-full justify-end gap-2">
            <button className="btn btn-secondary" onClick={() => setMeltOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={sendToMelt} disabled={sending}>{sending ? 'Sending…' : 'Send'}</button>
          </div>
        }
      >
        <div className="space-y-4">
          {chosen.some((g) => !(n(g.purity_percentage) > 0)) && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Some items have no tested purity, so the expected fine gold is too low and the melting loss will look smaller than it is.</p>
          )}
          <div>
            <label className="label">Refiner</label>
            <input className="input-field" value={melt.refiner_name} onChange={(e) => setMelt({ ...melt, refiner_name: e.target.value })} placeholder="Refinery or melter name" />
          </div>
          <div>
            <label className="label">or Karigar</label>
            <select className="input-field" value={melt.karigar_id} onChange={(e) => setMelt({ ...melt, karigar_id: e.target.value })}>
              <option value="">—</option>
              {karigars.map((k) => <option key={k.karigar_id} value={k.karigar_id}>{k.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={3} value={melt.notes} onChange={(e) => setMelt({ ...melt, notes: e.target.value })} />
          </div>
        </div>
      </Drawer>

      {/* receive refined gold */}
      <Drawer
        open={!!receiving_}
        onClose={() => setReceivingBatch(null)}
        title={`Receive ${receiving_?.batch_number || ''}`}
        subtitle={receiving_ ? `Sent ${num(receiving_.gross_weight, 3)} g · expected ${num(receiving_.expected_fine_weight, 3)} g fine` : ''}
        icon={FiInbox}
        size="md"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-sm text-zinc-500">
              {n(recv.received_fine_weight) > 0 && receiving_ && (
                <>Loss <span className="num font-semibold text-zinc-900">{num(n(receiving_.expected_fine_weight) - n(recv.received_fine_weight), 3)} g</span></>
              )}
            </span>
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => setReceivingBatch(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={doReceive} disabled={receiving}><FiCheck /> {receiving ? 'Saving…' : 'Receive'}</button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label">Fine gold received (g)</label>
            <input className="input-field num" inputMode="decimal" value={recv.received_fine_weight} onChange={(e) => setRecv({ ...recv, received_fine_weight: e.target.value })} />
          </div>
          <div>
            <label className="label">Purity of the bar (%)</label>
            <input className="input-field num" inputMode="decimal" value={recv.received_purity} onChange={(e) => setRecv({ ...recv, received_purity: e.target.value })} placeholder="e.g. 99.5" />
          </div>
          <div>
            <label className="label">Refining charges (₹)</label>
            <input className="input-field num" inputMode="decimal" value={recv.charges} onChange={(e) => setRecv({ ...recv, charges: e.target.value })} />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={2} value={recv.notes} onChange={(e) => setRecv({ ...recv, notes: e.target.value })} />
          </div>
        </div>
      </Drawer>

      {/* buy-back */}
      <Drawer
        open={bbOpen}
        onClose={() => setBbOpen(false)}
        title="Buy back jewellery"
        subtitle="Value = fine weight × today's pure rate − deduction + stones. No GST."
        icon={FiRepeat}
        size="lg"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-zinc-500">
              Pay customer <span className="num text-base font-semibold text-zinc-900">{inr(bbAmount)}</span>
              {bbOriginal > 0 && <span className="ml-2 text-xs">(sold for {inr(bbOriginal)})</span>}
              {bb.payment_mode === 'Cash' && bbAmount > 10000 && <span className="ml-2 text-xs text-amber-700">Cash above ₹10,000 — prefer bank transfer</span>}
            </span>
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => setBbOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveBuyback} disabled={buying || bbAmount <= 0}>{buying ? 'Saving…' : 'Save buy-back'}</button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label">Customer</label>
            <select className="input-field" value={bb.customer_id} onChange={(e) => setBb({ ...EMPTY_BB, customer_id: e.target.value, payment_mode: bb.payment_mode })}>
              <option value="">Choose customer…</option>
              {customers.map((c) => <option key={c.customer_id} value={c.customer_id}>{c.name} · {c.phone}</option>)}
            </select>
          </div>

          {bb.customer_id && (
            <div>
              <label className="label">Piece bought from us</label>
              <select className="input-field" value={bb.sale_item_id} onChange={(e) => chooseLine(e.target.value)}>
                <option value="">{loadingLines ? 'Loading…' : bbLines.length ? 'Other jewellery (not from our bill)' : 'No earlier purchases — other jewellery'}</option>
                {bbLines.map((l) => (
                  <option key={l.sale_item_id} value={l.sale_item_id}>
                    {l.invoice_id} · {fmtDate(l.sale_date)} · {l.description} · {num(l.weight, 3)} g · {l.purity_percentage}%{l.huid ? ` · HUID ${l.huid}` : ''}{l.available > 1 ? ` · ${l.available} pcs` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {bb.customer_id && !bb.sale_item_id && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Description</label>
                <input className="input-field" value={bb.description} onChange={(e) => setBb({ ...bb, description: e.target.value })} placeholder="e.g. Old chain" />
              </div>
              <div>
                <label className="label">Metal</label>
                <select className="input-field" value={bb.category_id} onChange={(e) => {
                  const rate = pureRate(e.target.value);
                  setBb({ ...bb, category_id: e.target.value, rate_per_gram: rate ? rate.toFixed(2) : bb.rate_per_gram });
                }}>
                  <option value="">—</option>
                  {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
                </select>
              </div>
            </div>
          )}

          {bb.customer_id && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {line && line.available > 1 && (
                  <div>
                    <label className="label">Pieces</label>
                    <input className="input-field num" inputMode="numeric" value={bb.quantity}
                      onChange={(e) => setBb({ ...bb, quantity: String(Math.min(line.available, parseInt(e.target.value, 10) || 1)) })} />
                  </div>
                )}
                <div>
                  <label className="label">Gross weight (g)</label>
                  <input className="input-field num" inputMode="decimal" value={bb.gross_weight}
                    placeholder={line ? num(line.weight * (parseInt(bb.quantity, 10) || 1), 3) : ''}
                    onChange={(e) => setBb({ ...bb, gross_weight: e.target.value })} />
                </div>
                <div>
                  <label className="label">Purity (%)</label>
                  <input className="input-field num" inputMode="decimal" value={bb.purity_percentage} onChange={(e) => setBb({ ...bb, purity_percentage: e.target.value })} />
                </div>
                <div>
                  <label className="label">Pure rate (₹/g)</label>
                  <input className="input-field num" inputMode="decimal" value={bb.rate_per_gram} onChange={(e) => setBb({ ...bb, rate_per_gram: e.target.value })} />
                </div>
                <div>
                  <label className="label">Deduction (%)</label>
                  <input className="input-field num" inputMode="decimal" value={bb.deduction_percent} onChange={(e) => setBb({ ...bb, deduction_percent: e.target.value })} />
                </div>
                <div>
                  <label className="label">Stone value (₹)</label>
                  <input className="input-field num" inputMode="decimal" value={bb.stone_value} onChange={(e) => setBb({ ...bb, stone_value: e.target.value })} />
                </div>
              </div>
              <p className="text-xs text-zinc-500">
                {num(bbGross, 3)} g{bbStone > 0 ? ` − ${num(bbStone, 3)} g stones` : ''} @ {n(bb.purity_percentage || line?.purity_percentage)}% = <span className="num font-medium text-zinc-800">{num(bbFine, 3)} g fine</span>
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Paid by</label>
                  <select className="input-field" value={bb.payment_mode} onChange={(e) => setBb({ ...bb, payment_mode: e.target.value })}>
                    {PAY_MODES.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Reference</label>
                  <input className="input-field" value={bb.payment_reference} onChange={(e) => setBb({ ...bb, payment_reference: e.target.value })} placeholder="UTR / cheque no." />
                </div>
              </div>

              <div>
                <label className="label">What happens to the piece</label>
                <div className="flex flex-wrap gap-4 text-sm">
                  <label className={`flex items-center gap-2 ${bb.sale_item_id ? '' : 'opacity-50'}`}>
                    <input type="radio" disabled={!bb.sale_item_id} checked={bb.disposition === 'Back to stock'} onChange={() => setBb({ ...bb, disposition: 'Back to stock' })} />
                    Back to stock (resell as is)
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" checked={bb.disposition === 'Old gold'} onChange={() => setBb({ ...bb, disposition: 'Old gold' })} />
                    Old gold (for melting)
                  </label>
                </div>
              </div>

              <div>
                <label className="label">Notes</label>
                <textarea className="input-field" rows={2} value={bb.notes} onChange={(e) => setBb({ ...bb, notes: e.target.value })} />
              </div>
            </>
          )}
          {!bb.customer_id && <p className="text-sm text-zinc-500"><FiPlus className="inline" /> Choose the customer to see what they bought from you.</p>}
        </div>
      </Drawer>
    </div>
  );
};

export default OldGold;

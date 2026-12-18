import { useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiClipboard, FiDownload, FiRotateCcw, FiSave } from 'react-icons/fi';
import Drawer from '../../components/ui/Drawer';
import { useGetPiecesQuery, useGetReportQuery, useGetStockChecksQuery, useSaveStockCheckMutation } from '../../store/api/opsApi';
import { useGetStoresQuery } from '../../store/api/salesApi';
import { fmtDateTime, toList, downloadCsv } from '../../utils/format';
import { confirmDrawer } from '../../components/ui/ConfirmDrawer';

/**
 * Physical stock verification: scan each piece's barcode (or type the code),
 * then compare the count against the book stock and save the result.
 */
const StockCheck = () => {
  const { data: storesRes } = useGetStoresQuery();
  const stores = toList(storesRes);
  const [storeId, setStoreId] = useState('');
  const effectiveStore = storeId || stores[0]?.store_id || '';
  const { data: stock, isFetching } = useGetReportQuery({ name: 'stock', store_id: effectiveStore }, { skip: !effectiveStore });
  const { data: history = [] } = useGetStockChecksQuery();
  const { data: pieces = [] } = useGetPiecesQuery({ store_id: effectiveStore, status: 'In Stock' }, { skip: !effectiveStore });
  const [saveCheck, { isLoading: saving }] = useSaveStockCheckMutation();

  const [counts, setCounts] = useState({}); // code -> count
  const [seenTags, setSeenTags] = useState({}); // piece tag -> true, so a tag counts once
  const [code, setCode] = useState('');
  const [last, setLast] = useState(null);
  const [filter, setFilter] = useState('all');
  const [notes, setNotes] = useState('');
  const [viewing, setViewing] = useState(null);
  const inputRef = useRef(null);

  const items = useMemo(() => stock?.items || [], [stock]);
  const byCode = useMemo(() => new Map(items.map((i) => [String(i.product_code || '').toUpperCase(), i])), [items]);
  const byHuid = useMemo(() => new Map(items.filter((i) => i.huid).map((i) => [String(i.huid).toUpperCase(), i])), [items]);
  // Piece tags (and piece HUIDs) point at their product
  const pieceByCode = useMemo(() => {
    const m = new Map();
    pieces.forEach((p) => {
      m.set(String(p.tag_code).toUpperCase(), p);
      if (p.huid) m.set(String(p.huid).toUpperCase(), p);
    });
    return m;
  }, [pieces]);

  const lines = useMemo(() => {
    const known = items.map((i) => {
      const key = String(i.product_code || '').toUpperCase();
      const counted = counts[key] || 0;
      return { product_id: i.product_id, product_code: i.product_code, product_name: i.product_name, expected: i.quantity, counted };
    });
    const extra = Object.entries(counts)
      .filter(([k]) => !byCode.has(k))
      .map(([k, c]) => ({ product_id: null, product_code: k, product_name: 'Not in book stock', expected: 0, counted: c }));
    return [...known, ...extra];
  }, [items, counts, byCode]);

  const totals = lines.reduce(
    (t, l) => ({
      expected: t.expected + l.expected,
      counted: t.counted + l.counted,
      short: t.short + Math.max(0, l.expected - l.counted),
      extra: t.extra + Math.max(0, l.counted - l.expected),
    }),
    { expected: 0, counted: 0, short: 0, extra: 0 },
  );
  const shown = lines.filter((l) =>
    filter === 'all' ? true : filter === 'short' ? l.counted < l.expected : filter === 'extra' ? l.counted > l.expected : l.counted === l.expected,
  );

  const scan = (e) => {
    e.preventDefault();
    const raw = code.trim().toUpperCase();
    if (!raw) return;
    const piece = pieceByCode.get(raw);
    if (piece) {
      const tag = String(piece.tag_code).toUpperCase();
      if (seenTags[tag]) {
        toast.error(`${piece.tag_code} was already counted`);
        setCode('');
        inputRef.current?.focus();
        return;
      }
      setSeenTags((s) => ({ ...s, [tag]: true }));
    }
    const productCode = piece?.Product?.product_code;
    const item = byCode.get(raw) || byHuid.get(raw) || (productCode ? byCode.get(String(productCode).toUpperCase()) : undefined);
    const key = item ? String(item.product_code).toUpperCase() : productCode ? String(productCode).toUpperCase() : raw;
    setCounts((c) => ({ ...c, [key]: (c[key] || 0) + 1 }));
    setLast({ key, name: item ? `${item.product_name}${piece ? ` · ${piece.tag_code}` : ''}` : 'Unknown code', ok: !!item });
    setCode('');
    inputRef.current?.focus();
  };

  const reset = async () => {
    if (Object.keys(counts).length && !(await confirmDrawer({ title: 'Start over?', message: 'All scanned counts will be cleared.', confirmText: 'Clear counts', tone: 'danger' }))) return;
    setCounts({});
    setSeenTags({});
    setLast(null);
    setNotes('');
  };

  const save = async () => {
    try {
      await saveCheck({ store_id: effectiveStore, notes, lines }).unwrap();
      toast.success('Stock check saved');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save');
    }
  };

  const csvCols = [
    { key: 'product_code', header: 'Code' },
    { key: 'product_name', header: 'Item' },
    { key: 'expected', header: 'Book qty' },
    { key: 'counted', header: 'Counted' },
    { key: 'diff', header: 'Difference', value: (r) => r.counted - r.expected },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Stock Verification</h1>
          <p className="text-sm text-zinc-500">Scan every piece in the showroom and locker, then compare with the books.</p>
        </div>
        <div className="flex items-center gap-2">
          {stores.length > 1 && (
            <select className="input-field w-44" value={effectiveStore} onChange={(e) => { setStoreId(e.target.value); setCounts({}); }}>
              {stores.map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name}</option>)}
            </select>
          )}
          <button className="btn btn-secondary" onClick={reset}><FiRotateCcw /> Start over</button>
          <button className="btn btn-primary" onClick={save} disabled={saving || !totals.counted}><FiSave /> {saving ? 'Saving…' : 'Save result'}</button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <form onSubmit={scan} className="card space-y-3">
            <label className="label">Scan barcode / type code or HUID</label>
            <input
              ref={inputRef}
              autoFocus
              className="input-field h-12 text-lg font-mono"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Scan here…"
              disabled={isFetching}
            />
            {last && (
              <div className={`rounded-lg px-3 py-2 text-sm ${last.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>
                {last.ok ? '✓' : '!'} {last.key} — {last.name} · counted {counts[last.key]}
              </div>
            )}
          </form>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-zinc-200 bg-white p-4"><div className="label">Book</div><div className="num text-2xl font-bold">{totals.expected}</div></div>
            <div className="rounded-2xl border border-zinc-900 bg-zinc-900 p-4 text-white"><div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Counted</div><div className="num text-2xl font-bold">{totals.counted}</div></div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4"><div className="label text-rose-600">Short</div><div className="num text-2xl font-bold text-rose-700">{totals.short}</div></div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><div className="label text-amber-700">Extra / unknown</div><div className="num text-2xl font-bold text-amber-800">{totals.extra}</div></div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Who counted, locker / counter…" />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 rounded-xl border border-zinc-200 bg-white p-1">
              {[['all', 'All'], ['short', 'Short'], ['extra', 'Extra'], ['ok', 'Matched']].map(([k, l]) => (
                <button key={k} onClick={() => setFilter(k)} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${filter === k ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'}`}>{l}</button>
              ))}
            </div>
            <button className="btn btn-secondary ml-auto h-9" onClick={() => downloadCsv(`stock-check-${Date.now()}.csv`, csvCols, lines)} disabled={!lines.length}><FiDownload /> CSV</button>
          </div>
          <div className="max-h-[60vh] overflow-auto rounded-2xl border border-zinc-200 bg-white">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-3 py-2 text-left">Item</th>
                  <th className="px-3 py-2 text-right">Book</th>
                  <th className="px-3 py-2 text-right">Counted</th>
                  <th className="px-3 py-2 text-right">Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {shown.map((l) => {
                  const d = l.counted - l.expected;
                  return (
                    <tr key={l.product_code}>
                      <td className="px-3 py-2">
                        <div className="font-medium text-zinc-900">{l.product_name}</div>
                        <div className="text-xs text-zinc-500">{l.product_code}</div>
                      </td>
                      <td className="num px-3 py-2 text-right">{l.expected}</td>
                      <td className="num px-3 py-2 text-right">{l.counted}</td>
                      <td className={`num px-3 py-2 text-right font-semibold ${d < 0 ? 'text-rose-600' : d > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                        {d === 0 ? <FiCheckCircle className="ml-auto" /> : d > 0 ? `+${d}` : d}
                      </td>
                    </tr>
                  );
                })}
                {!shown.length && <tr><td colSpan={4} className="px-3 py-8 text-center text-zinc-400">Nothing here</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="section-title">Past checks</div>
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-3 py-2 text-left">When</th>
                <th className="px-3 py-2 text-left">Store</th>
                <th className="px-3 py-2 text-left">By</th>
                <th className="px-3 py-2 text-right">Book</th>
                <th className="px-3 py-2 text-right">Counted</th>
                <th className="px-3 py-2 text-right">Short</th>
                <th className="px-3 py-2 text-right">Extra</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {!history.length && <tr><td colSpan={8} className="px-3 py-6 text-center text-zinc-400">No checks saved yet</td></tr>}
              {history.map((h) => (
                <tr key={h.check_id}>
                  <td className="px-3 py-2">{fmtDateTime(h.checked_at)}</td>
                  <td className="px-3 py-2">{h.Store?.store_name}</td>
                  <td className="px-3 py-2">{h.checker?.full_name || '-'}</td>
                  <td className="num px-3 py-2 text-right">{h.expected_pieces}</td>
                  <td className="num px-3 py-2 text-right">{h.counted_pieces}</td>
                  <td className="num px-3 py-2 text-right text-rose-600">{h.short_pieces}</td>
                  <td className="num px-3 py-2 text-right text-amber-700">{h.extra_pieces}</td>
                  <td className="px-3 py-2 text-right"><button className="icon-btn" title="Differences" onClick={() => setViewing(h)}><FiClipboard size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer open={!!viewing} onClose={() => setViewing(null)} title="Stock check differences" subtitle={viewing ? fmtDateTime(viewing.checked_at) : ''} icon={FiClipboard}>
        {viewing && (
          <div className="space-y-3 text-sm">
            {viewing.notes && <p className="text-zinc-600">{viewing.notes}</p>}
            {!viewing.details?.length && <p className="text-emerald-700">Everything matched.</p>}
            {(viewing.details || []).map((d, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2">
                <div>
                  <div className="font-medium">{d.product_name}</div>
                  <div className="text-xs text-zinc-500">{d.product_code}</div>
                </div>
                <div className="num text-right">
                  <div className="text-xs text-zinc-500">book {d.expected} · counted {d.counted}</div>
                  <div className={d.counted < d.expected ? 'font-semibold text-rose-600' : 'font-semibold text-amber-700'}>{d.counted - d.expected > 0 ? '+' : ''}{d.counted - d.expected}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default StockCheck;

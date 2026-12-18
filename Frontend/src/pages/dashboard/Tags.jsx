import { useMemo, useState } from 'react';
import Barcode from 'react-barcode';
import toast from 'react-hot-toast';
import { FiMinus, FiPlus, FiPrinter, FiSearch, FiTag } from 'react-icons/fi';
import { useGetReportQuery, useGetPiecesQuery, useGeneratePiecesMutation, useUpdatePieceMutation } from '../../store/api/opsApi';
import { useGetStoresQuery } from '../../store/api/salesApi';
import { num, toList } from '../../utils/format';

const SIZES = {
  small: { w: '50mm', h: '22mm', bar: 22, font: 8 },
  medium: { w: '64mm', h: '30mm', bar: 30, font: 9 },
};

/** One price tag / label for a piece. */
const Label = ({ item, store, size }) => {
  const s = SIZES[size];
  return (
    <div
      className="tag-label flex flex-col justify-between overflow-hidden rounded border border-zinc-300 bg-white px-1.5 py-1 text-black"
      style={{ width: s.w, height: s.h, fontSize: s.font, lineHeight: 1.15 }}
    >
      <div className="flex items-center justify-between font-semibold">
        <span className="truncate">{store}</span>
        <span>{item.purity_percentage ? `${num(item.purity_percentage, 1)}%` : ''}</span>
      </div>
      <div className="flex items-center justify-center">
        <Barcode value={String(item.product_code || item.product_id)} height={s.bar} width={1} fontSize={s.font} margin={0} displayValue />
      </div>
      <div className="flex items-center justify-between">
        <span className="truncate pr-1">{item.product_name}</span>
        <span className="whitespace-nowrap font-semibold">{num(item.weight, 3)}g</span>
      </div>
      {item.huid && <div className="text-center font-mono">HUID {item.huid}</div>}
    </div>
  );
};

/** A piece tag printed with that piece's own code, weight and HUID. */
const pieceLabel = (p) => ({
  product_id: p.piece_id,
  product_code: p.tag_code,
  product_name: p.Product?.product_name,
  purity_percentage: p.Product?.purity_percentage,
  weight: p.gross_weight,
  huid: p.huid,
});

const Tags = () => {
  const [mode, setMode] = useState('product'); // product | piece
  const [storeId, setStoreId] = useState('');
  const [search, setSearch] = useState('');
  const [size, setSize] = useState('small');
  const [picked, setPicked] = useState({}); // product_id -> copies
  const { data: storesRes } = useGetStoresQuery();
  const stores = toList(storesRes);
  const stockStore = mode === 'piece' ? storeId || stores[0]?.store_id : storeId;
  const { data, isFetching } = useGetReportQuery({ name: 'stock', ...(stockStore ? { store_id: stockStore } : {}) });
  const items = useMemo(() => data?.items || [], [data]);
  const storeName = (stores.find((s) => String(s.store_id) === String(storeId)) || stores[0])?.store_name || '';
  const pieceStore = storeId || stores[0]?.store_id || '';
  const { data: pieces = [], isFetching: piecesLoading } = useGetPiecesQuery({ status: 'In Stock', store_id: pieceStore }, { skip: mode !== 'piece' || !pieceStore });
  const [generatePieces, { isLoading: generating }] = useGeneratePiecesMutation();
  const [updatePiece] = useUpdatePieceMutation();
  const [pickedPieces, setPickedPieces] = useState({}); // piece_id -> true
  const taggedByProduct = useMemo(() => pieces.reduce((m, p) => ({ ...m, [p.product_id]: (m[p.product_id] || 0) + 1 }), {}), [pieces]);
  // pieces in stock at this store that have no tag yet (stock report is per store when one is chosen)
  const untagged = items.filter((i) => (i.quantity || 0) > (taggedByProduct[i.product_id] || 0));
  const filteredPieces = pieces.filter((p) => {
    const q = search.trim().toLowerCase();
    return !q || [p.tag_code, p.huid, p.Product?.product_name, p.Product?.product_code].some((v) => String(v || '').toLowerCase().includes(q));
  });

  const createTags = async (item) => {
    try {
      const res = await generatePieces({ product_id: item.product_id, store_id: pieceStore }).unwrap();
      toast.success(res?.message || 'Tags created');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not create tags');
    }
  };
  const savePiece = async (piece, field, value) => {
    if (String(piece[field] ?? '') === String(value)) return;
    try {
      await updatePiece({ piece_id: piece.piece_id, [field]: value }).unwrap();
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update the tag');
    }
  };

  const filtered = items.filter((i) => {
    const q = search.trim().toLowerCase();
    return !q || [i.product_code, i.product_name, i.huid, i.category_name].some((v) => String(v || '').toLowerCase().includes(q));
  });
  const labels = mode === 'piece'
    ? pieces.filter((p) => pickedPieces[p.piece_id]).map(pieceLabel)
    : items.flatMap((i) => Array.from({ length: picked[i.product_id] || 0 }, () => i));
  const setCopies = (id, n) => setPicked((p) => ({ ...p, [id]: Math.max(0, Math.min(99, n)) }));
  const pickAll = () => setPicked(Object.fromEntries(filtered.map((i) => [i.product_id, i.quantity || 1])));

  return (
    <div className="w-full space-y-5">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #tag-sheet, #tag-sheet * { visibility: visible !important; }
          #tag-sheet { position: absolute; left: 0; top: 0; display: flex !important; flex-wrap: wrap; gap: 2mm; padding: 2mm; }
          .tag-label { border-color: #999 !important; break-inside: avoid; }
        }
      `}</style>

      <div className="page-head print:hidden">
        <div>
          <h1 className="page-title">Tags & Labels</h1>
          <p className="text-sm text-zinc-500">Print barcode price tags with weight, purity and HUID.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-zinc-200 p-0.5">
            {[['product', 'Product tags'], ['piece', 'Piece tags']].map(([k, label]) => (
              <button key={k} onClick={() => setMode(k)} className={`rounded-md px-3 py-1.5 text-sm font-medium ${mode === k ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:text-zinc-900'}`}>{label}</button>
            ))}
          </div>
          <select className="input-field w-36" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="small">50 × 22 mm</option>
            <option value="medium">64 × 30 mm</option>
          </select>
          <button className="btn btn-primary" disabled={!labels.length} onClick={() => window.print()}>
            <FiPrinter /> Print {labels.length || ''} tag{labels.length === 1 ? '' : 's'}
          </button>
        </div>
      </div>

      <div className="grid gap-5 print:hidden lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input className="input-field pl-9" placeholder="Search code, name, HUID…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {stores.length > 1 && (
              <select className="input-field w-44" value={storeId} onChange={(e) => setStoreId(e.target.value)}>
                <option value="">{mode === 'piece' ? stores[0]?.store_name : 'All stores'}</option>
                {stores.map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name}</option>)}
              </select>
            )}
            {mode === 'product' && <button className="btn btn-secondary" onClick={pickAll} disabled={!filtered.length}>One per piece</button>}
            <button className="btn btn-secondary" onClick={() => (mode === 'product' ? setPicked({}) : setPickedPieces({}))}>Clear</button>
          </div>
          {mode === 'product' && (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-3 py-2 text-left">Item</th>
                    <th className="px-3 py-2 text-left">HUID</th>
                    <th className="px-3 py-2 text-right">Weight</th>
                    <th className="px-3 py-2 text-right">In stock</th>
                    <th className="px-3 py-2 text-center">Tags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {isFetching && !items.length && <tr><td colSpan={5} className="px-3 py-8 text-center text-zinc-400">Loading stock…</td></tr>}
                  {!isFetching && !filtered.length && <tr><td colSpan={5} className="px-3 py-8 text-center text-zinc-400">No items in stock</td></tr>}
                  {filtered.map((i) => (
                    <tr key={i.product_id} className={picked[i.product_id] ? 'bg-zinc-50' : ''}>
                      <td className="px-3 py-2">
                        <div className="font-medium text-zinc-900">{i.product_name}</div>
                        <div className="text-xs text-zinc-500">{i.product_code} · {i.category_name}</div>
                      </td>
                      <td className="px-3 py-2 font-mono text-xs">{i.huid || '-'}</td>
                      <td className="num px-3 py-2 text-right">{num(i.weight, 3)} g</td>
                      <td className="num px-3 py-2 text-right">{i.quantity}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-center gap-1">
                          <button className="icon-btn h-7 w-7" onClick={() => setCopies(i.product_id, (picked[i.product_id] || 0) - 1)}><FiMinus size={12} /></button>
                          <span className="num w-6 text-center font-semibold">{picked[i.product_id] || 0}</span>
                          <button className="icon-btn h-7 w-7" onClick={() => setCopies(i.product_id, (picked[i.product_id] || 0) + 1)}><FiPlus size={12} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {mode === 'piece' && (
            <div className="space-y-3">
              {!!untagged.length && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-800">Stock without piece tags · {storeName}</div>
                  <div className="max-h-48 space-y-1 overflow-y-auto">
                    {untagged.map((i) => (
                      <div key={i.product_id} className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate">{i.product_code} · {i.product_name}</span>
                        <button className="btn btn-secondary h-7 px-2 text-xs" disabled={generating} onClick={() => createTags(i)}>
                          Create {(i.quantity || 0) - (taggedByProduct[i.product_id] || 0)} tag(s)
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
                    <tr>
                      <th className="px-3 py-2 text-left">
                        <input type="checkbox" checked={!!filteredPieces.length && filteredPieces.every((p) => pickedPieces[p.piece_id])} onChange={(e) => setPickedPieces(e.target.checked ? Object.fromEntries(filteredPieces.map((p) => [p.piece_id, true])) : {})} />
                      </th>
                      <th className="px-3 py-2 text-left">Tag</th>
                      <th className="px-3 py-2 text-left">Item</th>
                      <th className="px-3 py-2 text-right">Gross (g)</th>
                      <th className="px-3 py-2 text-left">HUID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {piecesLoading && !pieces.length && <tr><td colSpan={5} className="px-3 py-8 text-center text-zinc-400">Loading tags…</td></tr>}
                    {!piecesLoading && !filteredPieces.length && <tr><td colSpan={5} className="px-3 py-8 text-center text-zinc-400">No piece tags yet — create them from the list above</td></tr>}
                    {filteredPieces.map((p) => (
                      <tr key={p.piece_id} className={pickedPieces[p.piece_id] ? 'bg-zinc-50' : ''}>
                        <td className="px-3 py-2"><input type="checkbox" checked={!!pickedPieces[p.piece_id]} onChange={(e) => setPickedPieces({ ...pickedPieces, [p.piece_id]: e.target.checked })} /></td>
                        <td className="px-3 py-2 font-mono text-xs font-semibold">{p.tag_code}</td>
                        <td className="px-3 py-2">{p.Product?.product_name}</td>
                        <td className="px-3 py-2 text-right">
                          <input className="input-field num h-8 w-24 text-right" defaultValue={p.gross_weight} onBlur={(e) => savePiece(p, 'gross_weight', e.target.value)} />
                        </td>
                        <td className="px-3 py-2">
                          <input className="input-field h-8 w-28 font-mono uppercase" maxLength={6} defaultValue={p.huid || ''} placeholder="—" onBlur={(e) => savePiece(p, 'huid', e.target.value.toUpperCase())} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="section-title">Preview</div>
          <div className="flex min-h-[200px] flex-wrap content-start gap-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-3">
            {!labels.length && (
              <div className="m-auto flex flex-col items-center text-sm text-zinc-400">
                <FiTag size={22} className="mb-1" /> Choose items to print tags
              </div>
            )}
            {labels.slice(0, 12).map((item, idx) => <Label key={idx} item={item} store={storeName} size={size} />)}
            {labels.length > 12 && <div className="w-full text-center text-xs text-zinc-500">+ {labels.length - 12} more</div>}
          </div>
        </div>
      </div>

      {/* what actually gets printed */}
      <div id="tag-sheet" className="hidden">
        {labels.map((item, idx) => <Label key={idx} item={item} store={storeName} size={size} />)}
      </div>
    </div>
  );
};

export default Tags;

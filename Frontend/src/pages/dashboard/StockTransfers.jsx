import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiArrowRight, FiCheckCircle, FiPlus, FiPrinter, FiTrash2, FiTruck, FiXCircle } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import Drawer from '../../components/ui/Drawer';
import { confirmDrawer } from '../../components/ui/ConfirmDrawer';
import { useGetTransfersQuery, useCreateTransferMutation, useFinishTransferMutation, useGetReportQuery } from '../../store/api/opsApi';
import { useGetStoresQuery } from '../../store/api/salesApi';
import { fmtDateTime, num, toList } from '../../utils/format';

const STATUS_STYLE = {
  'In Transit': 'bg-amber-100 text-amber-800',
  Received: 'bg-zinc-900 text-white',
  Cancelled: 'bg-zinc-100 text-zinc-500',
};

const printChallan = () => {
  const el = document.getElementById('transfer-challan');
  if (!el) return;
  const w = window.open('', '_blank', 'width=800,height=900');
  if (!w) return toast.error('Allow pop-ups to print');
  w.document.write(`<html><head><title>Transfer Challan</title>
    <style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#18181b;font-size:13px}table{border-collapse:collapse;width:100%;margin-top:12px}
    td,th{border:1px solid #d4d4d8;padding:6px;text-align:left}.num{text-align:right;font-variant-numeric:tabular-nums}
    .grid{display:flex;gap:32px}.text-zinc-500{color:#71717a}.font-semibold{font-weight:600}h2{margin:0 0 12px}
    .sign{display:flex;justify-content:space-between;margin-top:64px}</style></head>
    <body><h2>Stock Transfer Challan</h2>${el.innerHTML}
    <div class="sign"><span>Sent by</span><span>Received by</span></div></body></html>`);
  w.document.close();
  w.focus();
  w.print();
};

const StockTransfers = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const { data: rows = [], isLoading } = useGetTransfersQuery(statusFilter ? { status: statusFilter } : {});
  const { data: storesRes } = useGetStoresQuery();
  const stores = toList(storesRes);
  const [createTransfer, { isLoading: saving }] = useCreateTransferMutation();
  const [finishTransfer] = useFinishTransferMutation();

  const [open, setOpen] = useState(false);
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [lines, setLines] = useState([]); // { product_id, product_code, product_name, available, quantity }
  const [code, setCode] = useState('');
  const [notes, setNotes] = useState('');
  const [viewing, setViewing] = useState(null);

  const { data: stock, isFetching: stockLoading } = useGetReportQuery({ name: 'stock', store_id: fromId }, { skip: !open || !fromId });
  const available = useMemo(() => (stock?.items || []).filter((i) => i.quantity > 0), [stock]);
  const inTransit = rows.filter((r) => r.status === 'In Transit').length;

  const startNew = () => {
    const first = stores[0]?.store_id || '';
    setFromId(first);
    setToId(stores.find((s) => s.store_id !== first)?.store_id || '');
    setLines([]);
    setNotes('');
    setCode('');
    setOpen(true);
  };

  const addItem = (item) => {
    if (!item) return;
    setLines((prev) => {
      const found = prev.find((l) => l.product_id === item.product_id);
      if (found) {
        if (found.quantity >= item.quantity) {
          toast.error(`Only ${item.quantity} in stock`);
          return prev;
        }
        return prev.map((l) => (l.product_id === item.product_id ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [...prev, { product_id: item.product_id, product_code: item.product_code, product_name: item.product_name, weight: item.weight, available: item.quantity, quantity: 1 }];
    });
  };

  const onScan = (e) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c) return;
    const item = available.find((i) => String(i.product_code || '').toUpperCase() === c || String(i.huid || '').toUpperCase() === c);
    if (!item) toast.error(`${code} is not in stock at this store`);
    else addItem(item);
    setCode('');
  };

  const setQty = (id, value) => setLines((prev) => prev.map((l) => (l.product_id === id ? { ...l, quantity: Math.max(1, Math.min(l.available, parseInt(value, 10) || 1)) } : l)));

  const submit = async () => {
    try {
      const res = await createTransfer({
        from_store_id: fromId,
        to_store_id: toId,
        notes: notes || undefined,
        items: lines.map((l) => ({ product_id: l.product_id, quantity: l.quantity })),
      }).unwrap();
      toast.success(res?.message || 'Dispatched');
      setOpen(false);
      setViewing(res.data);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not create the transfer');
    }
  };

  const finish = async (row, action) => {
    const yes = await confirmDrawer({
      title: action === 'receive' ? 'Receive transfer?' : 'Cancel transfer?',
      message: action === 'receive'
        ? `${row.total_pieces} piece(s) will be added to ${row.toStore?.store_name}.`
        : `${row.total_pieces} piece(s) will go back into ${row.fromStore?.store_name}.`,
      confirmText: action === 'receive' ? 'Receive' : 'Cancel Transfer',
      tone: action === 'receive' ? 'primary' : 'danger',
    });
    if (!yes) return;
    try {
      const res = await finishTransfer({ transfer_id: row.transfer_id, action }).unwrap();
      toast.success(res?.message || 'Updated');
      setViewing(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update');
    }
  };

  const columns = [
    { key: 'transfer_number', header: 'Transfer', sortable: true, render: (r) => <span className="font-semibold text-zinc-900">{r.transfer_number}</span> },
    { key: 'sent_at', header: 'Sent', sortable: true, render: (r) => fmtDateTime(r.sent_at) },
    { key: 'route', header: 'From → To', render: (r) => (
      <span className="flex items-center gap-2 text-sm">{r.fromStore?.store_name} <FiArrowRight className="text-zinc-400" /> {r.toStore?.store_name}</span>
    ) },
    { key: 'total_pieces', header: 'Pieces', render: (r) => <span className="num">{r.total_pieces}</span> },
    { key: 'total_weight', header: 'Weight', render: (r) => <span className="num">{num(r.total_weight, 3)} g</span> },
    { key: 'status', header: 'Status', render: (r) => <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status]}`}>{r.status}</span> },
    { key: 'act', header: '', render: (r) => (
      <div className="flex gap-1">
        <button className="icon-btn" title="View / print challan" onClick={() => setViewing(r)}><FiPrinter size={15} /></button>
        {r.status === 'In Transit' && (
          <>
            <button className="icon-btn" title="Receive at destination" onClick={() => finish(r, 'receive')}><FiCheckCircle size={15} /></button>
            <button className="icon-btn" title="Cancel and return stock" onClick={() => finish(r, 'cancel')}><FiXCircle size={15} /></button>
          </>
        )}
      </div>
    ) },
  ];

  const pieces = lines.reduce((t, l) => t + l.quantity, 0);

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Stock Transfers</h1>
          <p className="text-sm text-zinc-500">Move stock between branches{inTransit ? ` · ${inTransit} in transit` : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="input-field w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All</option>
            <option value="In Transit">In Transit</option>
            <option value="Received">Received</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <button className="btn btn-primary" onClick={startNew} disabled={stores.length < 2} title={stores.length < 2 ? 'Add a second store first' : ''}>
            <FiPlus /> New Transfer
          </button>
        </div>
      </div>

      {stores.length < 2 && (
        <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-600">Transfers need at least two stores. Add your branch under Setup → Store.</div>
      )}

      <DataTable data={rows} columns={columns} isLoading={isLoading} searchable pagination />

      {/* ---------------------------------------------------------- new transfer */}
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="New Stock Transfer"
        subtitle="Stock leaves now and arrives when the branch receives it"
        icon={FiTruck}
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-sm text-zinc-500">{lines.length} item(s) · {pieces} piece(s)</span>
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit} disabled={saving || !lines.length || !fromId || !toId || String(fromId) === String(toId)}>
                <FiTruck /> {saving ? 'Saving…' : 'Dispatch'}
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
            <div>
              <label className="label">From</label>
              <select className="input-field" value={fromId} onChange={(e) => { setFromId(e.target.value); setLines([]); }}>
                {stores.map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name}</option>)}
              </select>
            </div>
            <FiArrowRight className="mb-3 text-zinc-400" />
            <div>
              <label className="label">To</label>
              <select className="input-field" value={toId} onChange={(e) => setToId(e.target.value)}>
                <option value="">Choose…</option>
                {stores.filter((s) => String(s.store_id) !== String(fromId)).map((s) => <option key={s.store_id} value={s.store_id}>{s.store_name}</option>)}
              </select>
            </div>
          </div>

          <form onSubmit={onScan} className="flex gap-2">
            <input className="input-field" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Scan tag or type product code / HUID" autoFocus />
            <button className="btn btn-secondary" type="submit">Add</button>
          </form>
          <select className="input-field" value="" onChange={(e) => addItem(available.find((i) => String(i.product_id) === e.target.value))} disabled={stockLoading}>
            <option value="">{stockLoading ? 'Loading stock…' : `Or pick from ${available.length} item(s) in stock…`}</option>
            {available.map((i) => <option key={i.product_id} value={i.product_id}>{i.product_code} · {i.product_name} ({i.quantity} pcs)</option>)}
          </select>

          <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200">
            {!lines.length && <p className="p-4 text-sm text-zinc-500">No items yet.</p>}
            {lines.map((l) => (
              <div key={l.product_id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <div className="flex-1">
                  <div className="font-medium text-zinc-900">{l.product_name}</div>
                  <div className="text-xs text-zinc-500">{l.product_code} · {l.available} in stock</div>
                </div>
                <input className="input-field num w-20 text-right" inputMode="numeric" value={l.quantity} onChange={(e) => setQty(l.product_id, e.target.value)} />
                <button className="icon-btn" title="Remove" onClick={() => setLines(lines.filter((x) => x.product_id !== l.product_id))}><FiTrash2 size={14} /></button>
              </div>
            ))}
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Carried by, vehicle, seal no. …" />
          </div>
        </div>
      </Drawer>

      {/* ---------------------------------------------------------- challan */}
      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.transfer_number || 'Transfer'}
        subtitle={viewing?.status}
        icon={FiTruck}
        size="lg"
        footer={
          <div className="flex w-full justify-end gap-2">
            {viewing?.status === 'In Transit' && (
              <button className="btn btn-secondary" onClick={() => finish(viewing, 'receive')}><FiCheckCircle /> Receive</button>
            )}
            <button className="btn btn-primary" onClick={printChallan}><FiPrinter /> Print Challan</button>
          </div>
        }
      >
        {viewing && (
          <div id="transfer-challan" className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-zinc-500">Transfer no.</div>
                <div className="font-semibold">{viewing.transfer_number}</div>
              </div>
              <div>
                <div className="text-zinc-500">Sent</div>
                <div>{fmtDateTime(viewing.sent_at)}{viewing.sender?.full_name ? ` · ${viewing.sender.full_name}` : ''}</div>
              </div>
              <div>
                <div className="text-zinc-500">From</div>
                <div className="font-semibold">{viewing.fromStore?.store_name}</div>
              </div>
              <div>
                <div className="text-zinc-500">To</div>
                <div className="font-semibold">{viewing.toStore?.store_name}</div>
              </div>
              {viewing.received_at && (
                <div>
                  <div className="text-zinc-500">{viewing.status === 'Cancelled' ? 'Cancelled' : 'Received'}</div>
                  <div>{fmtDateTime(viewing.received_at)}{viewing.receiver?.full_name ? ` · ${viewing.receiver.full_name}` : ''}</div>
                </div>
              )}
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <th className="py-2">#</th><th>Code</th><th>Item</th><th>HUID</th><th className="num text-right">Pcs</th><th className="num text-right">Weight (g)</th>
                </tr>
              </thead>
              <tbody>
                {viewing.items.map((l, i) => (
                  <tr key={l.product_id} className="border-b border-zinc-100">
                    <td className="py-2">{i + 1}</td><td>{l.product_code}</td><td>{l.product_name}</td><td>{l.huid || '-'}</td>
                    <td className="num text-right">{l.quantity}</td><td className="num text-right">{num(l.weight, 3)}</td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td className="py-2" colSpan={4}>Total</td>
                  <td className="num text-right">{viewing.total_pieces}</td><td className="num text-right">{num(viewing.total_weight, 3)}</td>
                </tr>
              </tbody>
            </table>
            {viewing.notes && <p className="whitespace-pre-line text-zinc-600">{viewing.notes}</p>}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default StockTransfers;

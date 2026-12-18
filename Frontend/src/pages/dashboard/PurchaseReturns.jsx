import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCornerUpLeft, FiPlus, FiPrinter } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import Drawer from '../../components/ui/Drawer';
import { useGetPurchaseReturnsQuery, useGetReturnablePurchaseQuery, useCreatePurchaseReturnMutation } from '../../store/api/opsApi';
import { useGetPurchasesQuery } from '../../store/api/purchaseApi';
import { inr, num, fmtDate } from '../../utils/format';

const printNote = () => {
  const el = document.getElementById('debit-note-print');
  if (!el) return;
  const w = window.open('', '_blank', 'width=800,height=900');
  if (!w) return toast.error('Allow pop-ups to print');
  w.document.write(`<html><head><title>Debit Note</title>
    <style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#18181b;font-size:13px}table{border-collapse:collapse;width:100%;margin-top:12px}
    td,th{border:1px solid #d4d4d8;padding:6px;text-align:left}.num{text-align:right;font-variant-numeric:tabular-nums}
    .row{display:flex;justify-content:space-between;padding:2px 0}.muted{color:#71717a}.b{font-weight:600}h2{margin:0 0 12px}</style></head>
    <body><h2>Debit Note</h2>${el.innerHTML}</body></html>`);
  w.document.close();
  w.focus();
  w.print();
};

const PurchaseReturns = () => {
  const location = useLocation();
  const preset = new URLSearchParams(location.search).get('purchase') || '';
  const { data: rows = [], isLoading } = useGetPurchaseReturnsQuery();
  const { data: purchaseData } = useGetPurchasesQuery();
  const purchases = useMemo(() => (Array.isArray(purchaseData?.data?.purchases) ? purchaseData.data.purchases : []), [purchaseData]);
  const [createReturn, { isLoading: saving }] = useCreatePurchaseReturnMutation();

  const [open, setOpen] = useState(!!preset);
  const [purchaseId, setPurchaseId] = useState(preset);
  const [qty, setQty] = useState({});
  const [reason, setReason] = useState('');
  const [viewing, setViewing] = useState(null);

  const { data: returnable, isFetching } = useGetReturnablePurchaseQuery(purchaseId, { skip: !purchaseId });
  const lines = returnable?.lines || [];
  const preview = lines.reduce((t, l) => t + l.per_piece_amount * (parseInt(qty[l.purchase_item_id], 10) || 0), 0);

  const submit = async () => {
    const payload = lines
      .map((l) => ({ purchase_item_id: l.purchase_item_id, quantity: parseInt(qty[l.purchase_item_id], 10) || 0 }))
      .filter((l) => l.quantity > 0);
    if (!payload.length) return toast.error('Enter how many pieces go back');
    try {
      const res = await createReturn({ purchase_id: Number(purchaseId), reason: reason || undefined, lines: payload }).unwrap();
      toast.success(res?.message || 'Debit note saved', { duration: 6000 });
      setOpen(false);
      setQty({});
      setReason('');
      setViewing(res.data);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save the return');
    }
    return undefined;
  };

  const columns = [
    { key: 'debit_note_number', header: 'Debit Note', sortable: true, render: (r) => <span className="font-semibold text-zinc-900">{r.debit_note_number}</span> },
    { key: 'return_date', header: 'Date', sortable: true, render: (r) => fmtDate(r.return_date) },
    { key: 'vendor', header: 'Vendor', render: (r) => r.Vendor?.name || '-' },
    { key: 'purchase', header: 'Purchase', render: (r) => `#${r.purchase_id}${r.Purchase ? ` · ${fmtDate(r.Purchase.purchase_date)}` : ''}` },
    { key: 'total_amount', header: 'Amount', render: (r) => <span className="num font-semibold">{inr(r.total_amount)}</span> },
    { key: 'settled', header: 'Settled', render: (r) => (
      <div className="text-xs">
        {parseFloat(r.adjusted_amount) > 0 && <div>Off dues {inr(r.adjusted_amount)}</div>}
        {parseFloat(r.refund_due) > 0 && <div className="text-amber-700">Refund due {inr(r.refund_due)}</div>}
      </div>
    ) },
    { key: 'act', header: '', render: (r) => <button className="icon-btn" title="View / print" onClick={() => setViewing(r)}><FiPrinter size={15} /></button> },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Purchase Returns</h1>
          <p className="text-sm text-zinc-500">Goods sent back to vendors · debit notes</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setPurchaseId(''); setQty({}); setOpen(true); }}><FiPlus /> New Return</button>
      </div>

      <DataTable data={rows} columns={columns} isLoading={isLoading} searchable pagination />

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Return to Vendor"
        subtitle="Stock goes out; the vendor balance goes down"
        icon={FiCornerUpLeft}
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-sm text-zinc-500">Debit note value <span className="num font-semibold text-zinc-900">{inr(preview)}</span></span>
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit} disabled={saving || preview <= 0}>{saving ? 'Saving…' : 'Save Debit Note'}</button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label">Purchase</label>
            <select className="input-field" value={purchaseId} onChange={(e) => { setPurchaseId(e.target.value); setQty({}); }}>
              <option value="">Choose purchase…</option>
              {purchases.map((p) => (
                <option key={p.purchase_id} value={p.purchase_id}>
                  #{p.purchase_id} · {p.vendor?.name || p.Vendor?.name || 'Vendor'} · {fmtDate(p.purchase_date)} · {inr(p.final_amount)}
                </option>
              ))}
            </select>
          </div>
          {isFetching && <p className="text-sm text-zinc-500">Loading items…</p>}
          {!!lines.length && (
            <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200">
              {lines.map((l) => (
                <div key={l.purchase_item_id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <div className="flex-1">
                    <div className="font-medium text-zinc-900">{l.description || 'Item'}</div>
                    <div className="text-xs text-zinc-500">
                      {num(l.weight, 3)} g · {l.purity_percentage}% · {inr(l.per_piece_amount)}/pc · bought {l.quantity}{l.returned ? `, returned ${l.returned}` : ''}
                      {!l.product_id && ' · not in stock list'}
                    </div>
                  </div>
                  <input
                    className="input-field num w-20 text-right"
                    inputMode="numeric"
                    disabled={!l.returnable}
                    value={qty[l.purchase_item_id] || ''}
                    placeholder={l.returnable ? `≤ ${l.returnable}` : 'none'}
                    onChange={(e) => {
                      const v = Math.min(l.returnable, parseInt(e.target.value.replace(/\D/g, ''), 10) || 0);
                      setQty({ ...qty, [l.purchase_item_id]: v || '' });
                    }}
                  />
                </div>
              ))}
            </div>
          )}
          <div>
            <label className="label">Reason</label>
            <input className="input-field" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Purity short, damaged, wrong design" />
          </div>
        </div>
      </Drawer>

      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.debit_note_number || 'Debit Note'}
        icon={FiCornerUpLeft}
        size="lg"
        footer={<div className="flex w-full justify-end"><button className="btn btn-primary" onClick={printNote}><FiPrinter /> Print</button></div>}
      >
        {viewing && (
          <div id="debit-note-print" className="space-y-3 text-sm">
            <div className="row flex justify-between"><span className="muted text-zinc-500">Debit note</span><span className="b font-semibold">{viewing.debit_note_number}</span></div>
            <div className="row flex justify-between"><span className="muted text-zinc-500">Date</span><span>{fmtDate(viewing.return_date)}</span></div>
            <div className="row flex justify-between"><span className="muted text-zinc-500">Vendor</span><span>{viewing.Vendor?.name || '-'}</span></div>
            <div className="row flex justify-between"><span className="muted text-zinc-500">Against purchase</span><span>#{viewing.purchase_id}</span></div>
            {viewing.reason && <div className="row flex justify-between"><span className="muted text-zinc-500">Reason</span><span>{viewing.reason}</span></div>}
            <table className="w-full text-left">
              <thead><tr className="border-b border-zinc-200 text-xs uppercase text-zinc-500"><th className="py-2">Item</th><th className="num text-right">Pcs</th><th className="num text-right">Weight</th><th className="num text-right">Taxable</th><th className="num text-right">GST</th><th className="num text-right">Amount</th></tr></thead>
              <tbody>
                {(viewing.Items || []).map((i) => (
                  <tr key={i.return_item_id} className="border-b border-zinc-100">
                    <td className="py-2">{i.description || 'Item'}</td>
                    <td className="num text-right">{i.quantity}</td>
                    <td className="num text-right">{num(i.weight, 3)}</td>
                    <td className="num text-right">{num(i.taxable_amount)}</td>
                    <td className="num text-right">{num(i.gst_amount)}</td>
                    <td className="num text-right">{num(i.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="row flex justify-between border-t border-zinc-200 pt-2 b font-semibold"><span>Total</span><span className="num">{inr(viewing.total_amount)}</span></div>
            {parseFloat(viewing.adjusted_amount) > 0 && <div className="row flex justify-between"><span className="muted text-zinc-500">Taken off vendor dues</span><span className="num">{inr(viewing.adjusted_amount)}</span></div>}
            {parseFloat(viewing.refund_due) > 0 && <div className="row flex justify-between"><span className="muted text-zinc-500">Refund due from vendor</span><span className="num">{inr(viewing.refund_due)}</span></div>}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default PurchaseReturns;

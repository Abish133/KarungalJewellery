import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCornerUpLeft, FiPlus, FiPrinter } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import Drawer from '../../components/ui/Drawer';
import { useGetReturnsQuery, useGetReturnableLinesQuery, useCreateReturnMutation } from '../../store/api/opsApi';
import { useGetAllSalesQuery } from '../../store/api/salesApi';
import { inr, fmtDate, toList } from '../../utils/format';

const REFUND_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Credit Note'];

/** Printable credit note shown inside a drawer. */
const CreditNote = ({ note }) => (
  <div id="credit-note-print" className="space-y-4 text-sm">
    <div className="flex items-start justify-between border-b-2 border-zinc-900 pb-3">
      <div>
        <div className="text-lg font-bold text-zinc-900">Credit Note</div>
        <div className="text-zinc-500">{note.credit_note_number}</div>
      </div>
      <div className="text-right text-zinc-600">
        <div>Date: {fmtDate(note.return_date)}</div>
        <div>Against invoice: {note.Sale?.invoice_id || note.sale_id}</div>
      </div>
    </div>
    <div>
      <div className="label">Customer</div>
      <div className="font-semibold">{note.Customer?.name}</div>
      <div className="text-zinc-500">{note.Customer?.phone}</div>
    </div>
    <table className="w-full border border-zinc-300 text-xs">
      <thead className="bg-zinc-100">
        <tr>
          <th className="border border-zinc-300 p-2 text-left">Line</th>
          <th className="border border-zinc-300 p-2">Qty</th>
          <th className="border border-zinc-300 p-2">Weight (g)</th>
          <th className="border border-zinc-300 p-2 text-right">GST</th>
          <th className="border border-zinc-300 p-2 text-right">Amount</th>
        </tr>
      </thead>
      <tbody>
        {(note.Items || []).map((i) => (
          <tr key={i.return_item_id}>
            <td className="border border-zinc-300 p-2">Item #{i.sale_item_id}</td>
            <td className="border border-zinc-300 p-2 text-center">{i.quantity}</td>
            <td className="border border-zinc-300 p-2 text-center">{i.weight}</td>
            <td className="border border-zinc-300 p-2 text-right">{inr(i.gst_amount)}</td>
            <td className="border border-zinc-300 p-2 text-right">{inr(i.amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="ml-auto w-64 space-y-1">
      <div className="flex justify-between"><span>Taxable</span><span className="num">{inr(note.taxable_amount)}</span></div>
      <div className="flex justify-between"><span>GST</span><span className="num">{inr(note.gst_amount)}</span></div>
      <div className="flex justify-between border-t border-zinc-300 pt-1 font-bold"><span>Total credit</span><span className="num">{inr(note.total_amount)}</span></div>
      <div className="flex justify-between text-zinc-500"><span>Refunded by</span><span>{note.refund_mode}{note.refund_reference ? ` (${note.refund_reference})` : ''}</span></div>
    </div>
    {note.reason && <div className="text-zinc-600"><span className="font-semibold">Reason:</span> {note.reason}</div>}
  </div>
);

const printNote = () => {
  const el = document.getElementById('credit-note-print');
  if (!el) return;
  const w = window.open('', '_blank', 'width=800,height=900');
  if (!w) return toast.error('Allow pop-ups to print');
  w.document.write(`<html><head><title>Credit Note</title>
    <style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#18181b}table{border-collapse:collapse;width:100%}
    td,th{border:1px solid #d4d4d8;padding:6px;font-size:12px}.label{font-size:11px;text-transform:uppercase;color:#71717a}
    .num{font-variant-numeric:tabular-nums}.flex{display:flex}.justify-between{justify-content:space-between}
    .ml-auto{margin-left:auto}.w-64{width:16rem}.font-bold{font-weight:700}.text-right{text-align:right}.text-center{text-align:center}
    .border-b-2{border-bottom:2px solid #18181b;padding-bottom:12px;margin-bottom:12px}</style></head><body>${el.innerHTML}</body></html>`);
  w.document.close();
  w.focus();
  w.print();
};

const Returns = () => {
  const location = useLocation();
  const presetSale = new URLSearchParams(location.search).get('sale') || '';
  const { data: returns = [], isLoading } = useGetReturnsQuery();
  const { data: salesData } = useGetAllSalesQuery();
  const [createReturn, { isLoading: saving }] = useCreateReturnMutation();

  const [open, setOpen] = useState(!!presetSale);
  const [saleId, setSaleId] = useState(presetSale);
  const [qty, setQty] = useState({});
  const [reason, setReason] = useState('');
  const [refundMode, setRefundMode] = useState('Cash');
  const [refundRef, setRefundRef] = useState('');
  const [viewing, setViewing] = useState(null);

  const sales = useMemo(() => toList(salesData).filter((s) => s.status !== 'Cancelled'), [salesData]);
  const { data: returnable, isFetching } = useGetReturnableLinesQuery(saleId, { skip: !saleId });
  const lines = returnable?.lines || [];

  const preview = lines.reduce(
    (t, l) => {
      const q = parseInt(qty[l.sale_item_id], 10) || 0;
      return { amount: t.amount + l.unit_price * q, pieces: t.pieces + q };
    },
    { amount: 0, pieces: 0 },
  );

  const reset = () => {
    setSaleId('');
    setQty({});
    setReason('');
    setRefundMode('Cash');
    setRefundRef('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const items = lines
      .map((l) => ({ sale_item_id: l.sale_item_id, quantity: parseInt(qty[l.sale_item_id], 10) || 0 }))
      .filter((i) => i.quantity > 0);
    if (!items.length) return toast.error('Enter how many pieces are coming back');
    try {
      const res = await createReturn({ sale_id: Number(saleId), items, reason, refund_mode: refundMode, refund_reference: refundRef }).unwrap();
      toast.success(res?.message || 'Return saved');
      setOpen(false);
      reset();
      if (res?.data) setViewing({ ...res.data, Sale: sales.find((s) => s.sale_id === Number(saleId)) });
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save the return');
    }
  };

  const columns = [
    { key: 'credit_note_number', header: 'Credit Note', sortable: true, render: (r) => <span className="font-semibold text-zinc-900">{r.credit_note_number}</span> },
    { key: 'return_date', header: 'Date', sortable: true, render: (r) => fmtDate(r.return_date) },
    { key: 'invoice', header: 'Invoice', render: (r) => r.Sale?.invoice_id || r.sale_id },
    { key: 'customer', header: 'Customer', render: (r) => (
      <div>
        <div className="font-medium text-zinc-900">{r.Customer?.name}</div>
        <div className="text-xs text-zinc-500">{r.Customer?.phone}</div>
      </div>
    ) },
    { key: 'pieces', header: 'Pieces', render: (r) => (r.Items || []).reduce((t, i) => t + i.quantity, 0) },
    { key: 'total_amount', header: 'Credit', sortable: true, render: (r) => <span className="num font-semibold">{inr(r.total_amount)}</span> },
    { key: 'refund_mode', header: 'Refund', render: (r) => <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium">{r.refund_mode}</span> },
    { key: 'view', header: '', render: (r) => (
      <button onClick={() => setViewing(r)} className="icon-btn" title="View / print credit note"><FiPrinter size={15} /></button>
    ) },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Returns & Credit Notes</h1>
          <p className="text-sm text-zinc-500">Take back sold pieces, restock them and issue a credit note.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setOpen(true); }}>
          <FiPlus /> New Return
        </button>
      </div>

      <DataTable data={returns} columns={columns} isLoading={isLoading} searchable pagination />

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="New Sales Return"
        subtitle="Pieces go back into stock and a credit note is issued"
        icon={FiCornerUpLeft}
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between">
            <span className="text-sm text-zinc-500">
              {preview.pieces} piece(s) · <span className="num font-semibold text-zinc-900">{inr(preview.amount)}</span>
            </span>
            <div className="flex gap-2">
              <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Close</button>
              <button type="submit" form="returnForm" className="btn btn-primary" disabled={saving || !preview.pieces}>
                {saving ? 'Saving…' : 'Save Return'}
              </button>
            </div>
          </div>
        }
      >
        <form id="returnForm" onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Invoice</label>
            <select className="input-field" value={saleId} onChange={(e) => { setSaleId(e.target.value); setQty({}); }}>
              <option value="">Choose the invoice…</option>
              {sales.map((s) => (
                <option key={s.sale_id} value={s.sale_id}>
                  {s.invoice_id} · {s.Customer?.name || 'Customer'} · {fmtDate(s.sale_date)} · {inr(s.final_amount)}
                </option>
              ))}
            </select>
          </div>

          {saleId && (
            <div className="overflow-hidden rounded-xl border border-zinc-200">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="px-3 py-2 text-left">Item</th>
                    <th className="px-3 py-2">Sold</th>
                    <th className="px-3 py-2">Returned</th>
                    <th className="px-3 py-2 text-right">Price / pc</th>
                    <th className="px-3 py-2">Return now</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {isFetching && (
                    <tr><td colSpan={5} className="px-3 py-6 text-center text-zinc-400">Loading invoice…</td></tr>
                  )}
                  {!isFetching && lines.map((l) => (
                    <tr key={l.sale_item_id}>
                      <td className="px-3 py-2">
                        <div className="font-medium text-zinc-900">{l.product_name}</div>
                        <div className="text-xs text-zinc-500">{l.product_code}{l.huid ? ` · HUID ${l.huid}` : ''} · {l.weight} g</div>
                      </td>
                      <td className="px-3 py-2 text-center">{l.sold_quantity}</td>
                      <td className="px-3 py-2 text-center">{l.returned_quantity}</td>
                      <td className="num px-3 py-2 text-right">{inr(l.unit_price)}</td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="0"
                          max={l.returnable_quantity}
                          disabled={!l.returnable_quantity}
                          className="input-field w-20 text-center"
                          value={qty[l.sale_item_id] || ''}
                          onChange={(e) => {
                            const v = Math.max(0, Math.min(l.returnable_quantity, parseInt(e.target.value, 10) || 0));
                            setQty({ ...qty, [l.sale_item_id]: v || '' });
                          }}
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Refund by</label>
              <select className="input-field" value={refundMode} onChange={(e) => setRefundMode(e.target.value)}>
                {REFUND_MODES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Reference</label>
              <input className="input-field" value={refundRef} onChange={(e) => setRefundRef(e.target.value)} placeholder="UTR / cheque no. (optional)" />
            </div>
          </div>
          <div>
            <label className="label">Reason</label>
            <textarea className="input-field" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Size issue, exchanged for another design" />
          </div>
        </form>
      </Drawer>

      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `Credit Note ${viewing.credit_note_number}` : 'Credit Note'}
        icon={FiPrinter}
        size="lg"
        footer={
          <div className="flex w-full justify-end gap-2">
            <button className="btn btn-secondary" onClick={() => setViewing(null)}>Close</button>
            <button className="btn btn-primary" onClick={printNote}><FiPrinter /> Print</button>
          </div>
        }
      >
        {viewing && <CreditNote note={viewing} />}
      </Drawer>
    </div>
  );
};

export default Returns;

import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiDownload, FiEdit2, FiFileText } from 'react-icons/fi';
import Drawer from '../../components/ui/Drawer';
import { useGetEInvoiceBillsQuery, useGetEInvoiceJsonMutation, useSaveIrnMutation } from '../../store/api/opsApi';
import { inr, fmtDate, fmtDateTime, isoDay } from '../../utils/format';

/**
 * GST e-invoice for B2B bills: download the IRP JSON to upload on the e-invoice portal
 * (or through your GSP), then enter the IRN and acknowledgement it returns.
 */
const EInvoice = () => {
  const first = (() => { const d = new Date(); return isoDay(new Date(d.getFullYear(), d.getMonth(), 1)); })();
  const [from, setFrom] = useState(first);
  const [to, setTo] = useState(isoDay());
  const { data: rows = [], isFetching } = useGetEInvoiceBillsQuery({ from, to });
  const [getJson, { isLoading: building }] = useGetEInvoiceJsonMutation();
  const [saveIrn, { isLoading: saving }] = useSaveIrnMutation();
  const [picked, setPicked] = useState({});
  const [editing, setEditing] = useState(null);
  const [irnForm, setIrnForm] = useState({ irn: '', ack_no: '', ack_date: '', signed_qr: '' });

  const ready = rows.filter((r) => !r.irn && !r.problems.length);
  const chosen = rows.filter((r) => picked[r.sale_id]);

  const download = async () => {
    const ids = (chosen.length ? chosen : ready).map((r) => r.sale_id);
    if (!ids.length) return toast.error('No bills ready for e-invoice');
    try {
      const res = await getJson(ids).unwrap();
      const { invoices, skipped } = res.data;
      if (skipped.length) toast.error(`${skipped.length} bill(s) left out — fix the problems shown`, { duration: 6000 });
      if (!invoices.length) return undefined;
      const url = URL.createObjectURL(new Blob([JSON.stringify(invoices, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `e-invoice-${from}-to-${to}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`${invoices.length} invoice(s) in the file. Upload it on the e-invoice portal, then enter each IRN here.`, { duration: 8000 });
    } catch (err) {
      toast.error(err?.data?.message || 'Could not build the file');
    }
    return undefined;
  };

  const openIrn = (r) => {
    setEditing(r);
    setIrnForm({ irn: r.irn || '', ack_no: r.irn_ack_no || '', ack_date: r.irn_ack_date ? String(r.irn_ack_date).slice(0, 16) : '', signed_qr: '' });
  };
  const submitIrn = async () => {
    try {
      const res = await saveIrn({ sale_id: editing.sale_id, ...irnForm, signed_qr: irnForm.signed_qr || undefined }).unwrap();
      toast.success(res?.message || 'Saved');
      setEditing(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save');
    }
  };

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">GST e-Invoice</h1>
          <p className="text-sm text-zinc-500">Bills to GST-registered customers · download the upload file, then record the IRN</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" className="input-field h-9 w-40" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
          <span className="text-zinc-400">→</span>
          <input type="date" className="input-field h-9 w-40" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
          <button className="btn btn-primary" onClick={download} disabled={building}>
            <FiDownload /> {building ? 'Building…' : chosen.length ? `JSON for ${chosen.length} bill(s)` : `JSON for ${ready.length} ready bill(s)`}
          </button>
        </div>
      </div>

      <p className="rounded-xl bg-zinc-50 p-3 text-xs text-zinc-600">
        E-invoicing is required once the business turnover is above ₹5 crore. Upload the JSON on einvoice1.gst.gov.in (bulk upload) or through your GST software,
        then type the IRN and acknowledgement number here so they print on the invoice. Jewellery (HSN chapter 71) does not need an e-way bill.
      </p>

      <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-3 py-2.5" />
              <th className="px-3 py-2.5 text-left">Invoice</th>
              <th className="px-3 py-2.5 text-left">Customer</th>
              <th className="px-3 py-2.5 text-right">Amount</th>
              <th className="px-3 py-2.5 text-left">E-invoice</th>
              <th className="px-3 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {!rows.length && <tr><td colSpan={6} className="px-3 py-10 text-center text-zinc-400">{isFetching ? 'Loading…' : 'No bills to GST-registered customers in this period'}</td></tr>}
            {rows.map((r) => (
              <tr key={r.sale_id} className="align-top">
                <td className="px-3 py-2"><input type="checkbox" disabled={!!r.problems.length} checked={!!picked[r.sale_id]} onChange={(e) => setPicked({ ...picked, [r.sale_id]: e.target.checked })} /></td>
                <td className="px-3 py-2"><div className="font-medium">{r.invoice_id}</div><div className="text-xs text-zinc-500">{fmtDate(r.sale_date)}</div></td>
                <td className="px-3 py-2"><div>{r.customer_name}</div><div className="font-mono text-xs text-zinc-500">{r.customer_gstin}</div></td>
                <td className="num px-3 py-2 text-right">{inr(r.final_amount)}</td>
                <td className="px-3 py-2 text-xs">
                  {r.irn ? (
                    <div><span className="badge bg-emerald-50 text-emerald-700">IRN recorded</span><div className="mt-1 font-mono text-zinc-500">{r.irn.slice(0, 16)}…</div>{r.irn_ack_no && <div className="text-zinc-500">Ack {r.irn_ack_no} · {fmtDateTime(r.irn_ack_date)}</div>}</div>
                  ) : r.problems.length ? (
                    <ul className="list-disc pl-4 text-rose-600">{r.problems.map((p) => <li key={p}>{p}</li>)}</ul>
                  ) : <span className="badge bg-amber-50 text-amber-700">Ready to upload</span>}
                </td>
                <td className="px-3 py-2 text-right"><button className="btn btn-secondary !py-1 text-xs" onClick={() => openIrn(r)}><FiEdit2 /> IRN</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        title={`IRN for ${editing?.invoice_id || ''}`}
        subtitle="Copy these from the e-invoice portal after uploading"
        icon={FiFileText}
        size="md"
        footer={<div className="flex w-full justify-end gap-2"><button className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" onClick={submitIrn} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button></div>}
      >
        <div className="space-y-3">
          <div><label className="label">IRN (64 characters)</label><input className="input-field font-mono text-xs" value={irnForm.irn} onChange={(e) => setIrnForm({ ...irnForm, irn: e.target.value.trim() })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Ack No.</label><input className="input-field" value={irnForm.ack_no} onChange={(e) => setIrnForm({ ...irnForm, ack_no: e.target.value })} /></div>
            <div><label className="label">Ack date</label><input type="datetime-local" className="input-field" value={irnForm.ack_date} onChange={(e) => setIrnForm({ ...irnForm, ack_date: e.target.value })} /></div>
          </div>
          <div><label className="label">Signed QR code text (optional)</label><textarea className="input-field font-mono text-xs" rows={4} value={irnForm.signed_qr} onChange={(e) => setIrnForm({ ...irnForm, signed_qr: e.target.value })} placeholder="SignedQRCode from the portal response" /></div>
        </div>
      </Drawer>
    </div>
  );
};

export default EInvoice;

import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiClock, FiDatabase, FiDownload, FiRotateCcw } from 'react-icons/fi';

const API = 'http://localhost:8000/api';

/** Admin: download a full database backup; how to schedule and restore. */
const Backup = () => {
  const [busy, setBusy] = useState(false);
  const [withAudit, setWithAudit] = useState(false);
  const [last, setLast] = useState(null);

  const download = async () => {
    setBusy(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/backup${withAudit ? '?audit=1' : ''}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `Backup failed (${res.status})`);
      }
      const blob = await res.blob();
      const name = (res.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/)?.[1] || 'backup.json.gz';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setLast({ name, size: blob.size, at: new Date() });
      toast.success('Backup downloaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-4xl space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Backup</h1>
          <p className="text-sm text-zinc-500">Keep a copy of all shop data somewhere safe — a pen drive or cloud folder</p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-zinc-900 p-3 text-white"><FiDatabase size={22} /></div>
          <div className="flex-1">
            <h2 className="text-base font-semibold text-zinc-900">Download a backup now</h2>
            <p className="mt-1 text-sm text-zinc-500">
              One compressed file with every table: sales, stock, customers, schemes, settings and logins. Store it outside this computer.
            </p>
            <label className="mt-3 flex items-center gap-2 text-sm text-zinc-700">
              <input type="checkbox" checked={withAudit} onChange={(e) => setWithAudit(e.target.checked)} /> Include the audit log
            </label>
            <button className="btn btn-primary mt-4" onClick={download} disabled={busy}>
              <FiDownload /> {busy ? 'Preparing…' : 'Download Backup'}
            </button>
            {last && (
              <p className="mt-3 text-xs text-zinc-500">Saved {last.name} · {(last.size / 1024).toFixed(1)} KB · {last.at.toLocaleTimeString('en-IN')}</p>
            )}
            <p className="mt-3 text-xs text-amber-700">The file contains customer details and staff logins. Keep it private.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <div className="mb-2 flex items-center gap-2 font-semibold text-zinc-900"><FiClock /> Automatic daily backup</div>
          <p className="text-sm text-zinc-600">On the server computer, schedule this command once a day (Windows Task Scheduler or cron). It keeps the newest 30 files in <code className="rounded bg-zinc-100 px-1">Backend/backups</code>.</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100">cd Backend{'\n'}node scripts/backup.js</pre>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <div className="mb-2 flex items-center gap-2 font-semibold text-zinc-900"><FiRotateCcw /> Restore</div>
          <p className="text-sm text-zinc-600">Restoring replaces all current data, so it is done on the server, not from this screen. Take a fresh backup first, then:</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100">cd Backend{'\n'}node scripts/restore.js backups/backup-….json.gz --yes</pre>
          <p className="mt-2 text-xs text-zinc-500">On a new computer run <code>npm run migrate</code> before restoring.</p>
        </div>
      </div>
    </div>
  );
};

export default Backup;

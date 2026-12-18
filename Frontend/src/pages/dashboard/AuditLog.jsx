import { useState } from 'react';
import { FiActivity, FiDownload, FiEye, FiRefreshCw } from 'react-icons/fi';
import DataTable from '../../components/ui/DataTable';
import Drawer from '../../components/ui/Drawer';
import { useGetAuditLogQuery } from '../../store/api/opsApi';
import { fmtDateTime, isoDay, downloadCsv } from '../../utils/format';

const METHOD_STYLE = {
  POST: 'bg-emerald-100 text-emerald-800',
  PUT: 'bg-sky-100 text-sky-800',
  PATCH: 'bg-sky-100 text-sky-800',
  DELETE: 'bg-red-100 text-red-700',
  GET: 'bg-zinc-100 text-zinc-700',
};

const prettyDetails = (raw) => {
  if (!raw) return null;
  try { return Object.entries(JSON.parse(raw)); } catch { return [['details', raw]]; }
};

const AuditLog = () => {
  const today = isoDay(new Date());
  const weekAgo = isoDay(new Date(Date.now() - 6 * 86400000));
  const [filters, setFilters] = useState({ from: weekAgo, to: today, entity: '', q: '' });
  const [search, setSearch] = useState('');
  const { data, isFetching, refetch, error } = useGetAuditLogQuery(filters);
  const rows = data?.rows || [];
  const [viewing, setViewing] = useState(null);

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  const columns = [
    { key: 'created_at', header: 'When', sortable: true, render: (r) => <span className="whitespace-nowrap">{fmtDateTime(r.created_at)}</span> },
    { key: 'user_name', header: 'User', render: (r) => r.user_name || (r.user_id ? `#${r.user_id}` : '-') },
    { key: 'action', header: 'Action', render: (r) => (
      <span className="flex items-center gap-2">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${METHOD_STYLE[r.method] || METHOD_STYLE.GET}`}>{r.method}</span>
        <span className="font-medium capitalize text-zinc-900">{r.action}</span>
      </span>
    ) },
    { key: 'entity', header: 'Record', render: (r) => <span className="capitalize">{r.entity}{r.entity_id ? ` #${r.entity_id}` : ''}</span> },
    { key: 'status_code', header: 'Result', render: (r) => (
      <span className={`text-xs font-semibold ${r.status_code >= 400 ? 'text-red-600' : 'text-emerald-700'}`}>{r.status_code >= 400 ? `Failed (${r.status_code})` : 'OK'}</span>
    ) },
    { key: 'path', header: 'Path', render: (r) => <span className="font-mono text-xs text-zinc-500">{r.path}</span> },
    { key: 'view', header: '', render: (r) => <button className="icon-btn" title="Details" onClick={() => setViewing(r)}><FiEye size={15} /></button> },
  ];

  const exportCsv = () => downloadCsv(`audit-${filters.from}-to-${filters.to}.csv`, [
    { header: 'When', value: (r) => fmtDateTime(r.created_at) },
    { header: 'User', value: (r) => r.user_name || r.user_id || '' },
    { header: 'Method', key: 'method' },
    { header: 'Action', key: 'action' },
    { header: 'Area', key: 'entity' },
    { header: 'Record', key: 'entity_id' },
    { header: 'Result', key: 'status_code' },
    { header: 'Path', key: 'path' },
    { header: 'IP', key: 'ip' },
    { header: 'Details', key: 'details' },
  ], rows);

  return (
    <div className="w-full space-y-5">
      <div className="page-head">
        <div>
          <h1 className="page-title">Audit Log</h1>
          <p className="text-sm text-zinc-500">Every change made in the app — who did it and when</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary" onClick={refetch} disabled={isFetching}><FiRefreshCw className={isFetching ? 'animate-spin' : ''} /> Refresh</button>
          <button className="btn btn-secondary" onClick={exportCsv} disabled={!rows.length}><FiDownload /> CSV</button>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-zinc-200 bg-white p-4">
        <div>
          <label className="label">From</label>
          <input type="date" className="input-field" value={filters.from} onChange={set('from')} />
        </div>
        <div>
          <label className="label">To</label>
          <input type="date" className="input-field" value={filters.to} onChange={set('to')} />
        </div>
        <div>
          <label className="label">Area</label>
          <select className="input-field w-44 capitalize" value={filters.entity} onChange={set('entity')}>
            <option value="">All</option>
            {(data?.entities || []).map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <form className="flex flex-1 items-end gap-2" onSubmit={(e) => { e.preventDefault(); setFilters({ ...filters, q: search }); }}>
          <div className="flex-1">
            <label className="label">Search</label>
            <input className="input-field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="User, path or details" />
          </div>
          <button className="btn btn-primary" type="submit">Search</button>
        </form>
      </div>

      {error?.status === 403 ? (
        <div className="rounded-xl border border-zinc-200 p-6 text-sm text-zinc-600">Only an administrator can view the audit log.</div>
      ) : (
        <DataTable data={rows} columns={columns} isLoading={isFetching} pagination />
      )}

      <Drawer open={!!viewing} onClose={() => setViewing(null)} title="Change details" subtitle={viewing ? fmtDateTime(viewing.created_at) : ''} icon={FiActivity} size="sm">
        {viewing && (
          <div className="space-y-3 text-sm">
            {[['User', viewing.user_name || viewing.user_id || '-'], ['Action', `${viewing.method} · ${viewing.action}`], ['Record', `${viewing.entity}${viewing.entity_id ? ` #${viewing.entity_id}` : ''}`], ['Result', viewing.status_code], ['Path', viewing.path], ['IP', viewing.ip || '-']].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4"><span className="text-zinc-500">{k}</span><span className="break-all text-right">{v}</span></div>
            ))}
            {prettyDetails(viewing.details) && (
              <div className="rounded-xl border border-zinc-200">
                <div className="border-b border-zinc-200 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Data sent</div>
                {prettyDetails(viewing.details).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-3 py-1.5"><span className="text-zinc-500">{k}</span><span className="break-all text-right font-mono text-xs">{String(v)}</span></div>
                ))}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default AuditLog;

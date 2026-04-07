import { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  FunnelIcon,
  XMarkIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';
import { getAllAbsensi } from '../../services/admin.service.js';

const CSV_EXPORT_LIMIT = 5000;

const formatDateTime = (dt) => dt ? new Date(dt).toLocaleString('id-ID') : '-';

const exportCSV = (rows, filename) => {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

function StatusBadge({ status }) {
  const cfg = status === 'KELUAR'
    ? 'bg-red-50 text-red-700 border-red-200'
    : 'bg-mil-50 text-mil-700 border-mil-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg}`}>
      {status}
    </span>
  );
}

export default function AbsensiPage() {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);

  const hasFilter = search || status || startDate || endDate;

  useEffect(() => {
    setLoading(true);
    getAllAbsensi({ page, limit: 10, search: search || undefined, status: status || undefined, startDate: startDate || undefined, endDate: endDate || undefined })
      .then((res) => { setData(res.data || []); setMeta(res.meta); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search, status, startDate, endDate]);

  const handleReset = () => { setSearch(''); setStatus(''); setStartDate(''); setEndDate(''); setPage(1); };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const res = await getAllAbsensi({ limit: CSV_EXPORT_LIMIT, search: search || undefined, status: status || undefined, startDate: startDate || undefined, endDate: endDate || undefined });
      const rows = (res.data || []).map((a) => ({
        Tanggal: new Date(a.createdAt).toLocaleDateString('id-ID'),
        NRP: a.prajurit?.user?.nrp || '',
        Nama: a.prajurit?.user?.nama || '',
        Satuan: a.prajurit?.satuan || '',
        Keperluan: a.keperluan || '',
        Tujuan: a.tujuan || '',
        'Waktu Keluar': formatDateTime(a.waktuKeluar),
        'Waktu Kembali': formatDateTime(a.waktuKembali),
        Status: a.status || '',
      }));
      exportCSV(rows, `rekap_absensi_${new Date().toISOString().slice(0, 10)}.csv`);
    } catch { /* ignore */ } finally { setExportLoading(false); }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800">Rekap Absensi</h1>
          {meta && !loading && <p className="text-xs text-stone-500 mt-0.5">{meta.total} data ditemukan</p>}
        </div>
        <button
          onClick={handleExport}
          disabled={exportLoading}
          className="inline-flex items-center gap-1.5 bg-mil-700 hover:bg-mil-600 text-white font-semibold text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-mil-500 focus:ring-offset-2"
        >
          <ArrowDownTrayIcon className="h-4 w-4" />
          {exportLoading ? 'Mengekspor...' : 'Export CSV'}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-card p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="relative flex-1 min-w-[180px]">
            <label className="block text-xs font-medium text-stone-500 mb-1">Cari</label>
            <MagnifyingGlassIcon className="absolute left-3 bottom-2.5 h-4 w-4 text-stone-400 pointer-events-none" />
            <input
              type="text"
              className="w-full pl-9 pr-4 py-2 text-sm border border-stone-200 rounded-lg placeholder-stone-400 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all"
              placeholder="Nama / NRP..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Status</label>
            <select
              className="py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-700 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all"
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            >
              <option value="">Semua</option>
              <option value="KELUAR">KELUAR</option>
              <option value="KEMBALI">KEMBALI</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Dari</label>
            <input type="date" className="py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-700 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all" value={startDate} onChange={(e) => { setStartDate(e.target.value); setPage(1); }} />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Sampai</label>
            <input type="date" className="py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-700 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all" value={endDate} onChange={(e) => { setEndDate(e.target.value); setPage(1); }} />
          </div>
          {hasFilter && (
            <button onClick={handleReset} className="inline-flex items-center gap-1 py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-50 transition-colors">
              <XMarkIcon className="h-4 w-4" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          {[...Array(5)].map((_, i) => <div key={i} className="flex gap-4 px-4 py-3 border-b border-stone-100">{[...Array(8)].map((__, j) => <div key={j} className="h-4 shimmer rounded flex-1" />)}</div>)}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-card overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse">
              <thead>
                <tr className="bg-mil-800 text-white">
                  {['Tanggal', 'NRP', 'Nama', 'Keperluan', 'Tujuan', 'Waktu Keluar', 'Waktu Kembali', 'Status'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold uppercase tracking-wider px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-14 text-center">
                      <ClipboardDocumentListIcon className="h-10 w-10 text-stone-200 mx-auto mb-2" />
                      <p className="text-sm text-stone-400">Tidak ada data absensi</p>
                    </td>
                  </tr>
                ) : (
                  data.map((a) => (
                    <tr key={a.id} className={`hover:bg-stone-50 transition-colors ${a.status === 'KELUAR' ? 'bg-red-50/40' : 'bg-mil-50/20'}`}>
                      <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">{new Date(a.createdAt).toLocaleDateString('id-ID')}</td>
                      <td className="px-4 py-3 text-xs font-mono text-stone-600">{a.prajurit?.user?.nrp}</td>
                      <td className="px-4 py-3 text-sm font-medium text-stone-800 whitespace-nowrap">{a.prajurit?.user?.nama}</td>
                      <td className="px-4 py-3 text-xs text-stone-600 max-w-[150px] truncate" title={a.keperluan}>{a.keperluan}</td>
                      <td className="px-4 py-3 text-xs text-stone-600 max-w-[130px] truncate" title={a.tujuan}>{a.tujuan}</td>
                      <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">{formatDateTime(a.waktuKeluar)}</td>
                      <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">{formatDateTime(a.waktuKembali)}</td>
                      <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-stone-500">Halaman {page} dari {meta.totalPages}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => p - 1)} disabled={!meta.hasPrevPage} className="px-3 py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">← Sebelumnya</button>
                <button onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage} className="px-3 py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Berikutnya →</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}


import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRiwayat } from '../../services/prajurit.service.js';
import { SkeletonTable } from '../../components/Skeleton.jsx';
import toast from 'react-hot-toast';
import { ClipboardDocumentListIcon, FunnelIcon } from '@heroicons/react/24/outline';

const formatDateTime = (dt) => dt ? new Date(dt).toLocaleString('id-ID') : '-';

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

export default function RiwayatPage() {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  useEffect(() => {
    setLoading(true);
    getRiwayat({ page, limit: 10, status: status || undefined })
      .then((res) => { setData(res.data || []); setMeta(res.meta); })
      .catch(() => toast.error('Gagal memuat riwayat absensi. Silakan coba lagi.'))
      .finally(() => setLoading(false));
  }, [page, status]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-stone-800">Riwayat Absensi</h1>
        {meta && !loading && <span className="text-xs text-stone-500">Total {meta.total} record</span>}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-card p-4 flex items-center gap-3">
        <FunnelIcon className="h-4 w-4 text-stone-400 flex-shrink-0" />
        <select
          className="py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-700 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="">Semua Status</option>
          <option value="KELUAR">Keluar</option>
          <option value="KEMBALI">Kembali</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={5} cols={6} />
      ) : data.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-card p-14 text-center">
          <ClipboardDocumentListIcon className="h-12 w-12 text-stone-200 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-stone-500 mb-1">Belum Ada Riwayat Absensi</h3>
          <p className="text-xs text-stone-400 mb-4">
            {status ? `Tidak ada data dengan status "${status}".` : 'Mulai dengan menekan tombol Keluar di halaman Dashboard.'}
          </p>
          {!status && (
            <Link to="/" className="inline-flex items-center gap-1.5 bg-mil-700 hover:bg-mil-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
              Ke Dashboard
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-card overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse">
              <thead>
                <tr className="bg-mil-800 text-white">
                  {['Tanggal', 'Keperluan', 'Tujuan', 'Waktu Keluar', 'Waktu Kembali', 'Status'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold uppercase tracking-wider px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.map((a) => (
                  <tr key={a.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">{new Date(a.createdAt).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3 text-sm text-stone-700 max-w-[180px] truncate">{a.keperluan}</td>
                    <td className="px-4 py-3 text-sm text-stone-700 max-w-[150px] truncate">{a.tujuan}</td>
                    <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">{formatDateTime(a.waktuKeluar)}</td>
                    <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">{formatDateTime(a.waktuKembali)}</td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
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

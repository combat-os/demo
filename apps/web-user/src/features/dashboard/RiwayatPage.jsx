import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRiwayat } from '../../services/prajurit.service.js';
import { SkeletonTable } from '../../components/Skeleton.jsx';
import toast from 'react-hot-toast';

const formatDateTime = (dt) => dt ? new Date(dt).toLocaleString('id-ID') : '-';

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
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Riwayat Absensi</h2>

      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <select
          style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.875rem' }}
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="">Semua Status</option>
          <option value="KELUAR">Keluar</option>
          <option value="KEMBALI">Kembali</option>
        </select>
        {meta && !loading && (
          <span style={{ color: '#666', fontSize: '0.875rem' }}>Total: {meta.total} record</span>
        )}
      </div>

      {loading ? (
        <SkeletonTable rows={5} cols={6} />
      ) : data.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 8, padding: '3rem', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
          <h3 style={{ color: '#444', marginBottom: '0.5rem' }}>Belum Ada Riwayat Absensi</h3>
          <p style={{ color: '#888', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            {status ? `Tidak ada data dengan status "${status}".` : 'Mulai dengan menekan tombol Keluar di halaman Dashboard.'}
          </p>
          {!status && (
            <Link to="/" style={{ background: '#1a237e', color: '#fff', padding: '0.625rem 1.5rem', borderRadius: 4, textDecoration: 'none', fontWeight: 600, fontSize: '0.875rem' }}>
              Ke Dashboard
            </Link>
          )}
        </div>
      ) : (
        <>
          <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
              <thead><tr style={{ background: '#1a237e', color: '#fff' }}>
                {['Tanggal', 'Keperluan', 'Tujuan', 'Waktu Keluar', 'Waktu Kembali', 'Status'].map(h => (
                  <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.875rem' }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.map((a) => (
                  <tr key={a.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem' }}>{new Date(a.createdAt).toLocaleDateString('id-ID')}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', maxWidth: 200 }}>{a.keperluan}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', maxWidth: 160 }}>{a.tujuan}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem' }}>{formatDateTime(a.waktuKeluar)}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem' }}>{formatDateTime(a.waktuKembali)}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ padding: '0.25rem 0.625rem', borderRadius: 12, fontSize: '0.75rem', fontWeight: 600, background: a.status === 'KELUAR' ? '#ffebee' : '#e8f5e9', color: a.status === 'KELUAR' ? '#c62828' : '#2e7d32' }}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {meta && meta.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={() => setPage(p => p - 1)} disabled={!meta.hasPrevPage} style={{ padding: '0.375rem 0.875rem', cursor: 'pointer' }}>← Sebelumnya</button>
              <span style={{ padding: '0.375rem 0.875rem' }}>Halaman {page} / {meta.totalPages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={!meta.hasNextPage} style={{ padding: '0.375rem 0.875rem', cursor: 'pointer' }}>Berikutnya →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

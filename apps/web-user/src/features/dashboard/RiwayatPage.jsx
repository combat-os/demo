import { useState, useEffect } from 'react';
import { getRiwayat } from '../../services/prajurit.service.js';

const formatDateTime = (dt) => dt ? new Date(dt).toLocaleString('id-ID') : '-';

export default function RiwayatPage() {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getRiwayat({ page, limit: 10 })
      .then((res) => { setData(res.data || []); setMeta(res.meta); })
      .catch(() => setError('Gagal memuat riwayat absensi. Silakan coba lagi.'))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Riwayat Absensi</h2>
      {error && <div style={{ padding: '0.75rem', background: '#ffebee', color: '#c62828', borderRadius: 6, marginBottom: '1rem' }}>{error}</div>}
      {loading ? <div>Memuat...</div> : (
        <>
          <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ background: '#1a237e', color: '#fff' }}>
                {['Tanggal', 'Keperluan', 'Tujuan', 'Waktu Keluar', 'Waktu Kembali', 'Status'].map(h => (
                  <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.875rem' }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Belum ada riwayat absensi</td></tr>
                ) : data.map((a) => (
                  <tr key={a.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem' }}>{new Date(a.createdAt).toLocaleDateString('id-ID')}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem' }}>{a.keperluan}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem' }}>{a.tujuan}</td>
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

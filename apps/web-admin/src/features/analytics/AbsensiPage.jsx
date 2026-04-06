import { useState, useEffect } from 'react';
import { getAllAbsensi } from '../../services/admin.service.js';

const formatDateTime = (dt) => dt ? new Date(dt).toLocaleString('id-ID') : '-';

export default function AbsensiPage() {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getAllAbsensi({ page, limit: 10, search: search || undefined, status: status || undefined })
      .then((res) => { setData(res.data || []); setMeta(res.meta); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search, status]);

  const thStyle = { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.875rem' };
  const tdStyle = { padding: '0.75rem 1rem', fontSize: '0.875rem', borderBottom: '1px solid #eee' };

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Rekap Absensi</h2>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <input style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: 4, width: 250 }} placeholder="Cari nama/NRP..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: 4 }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Semua Status</option>
          <option value="KELUAR">KELUAR</option>
          <option value="KEMBALI">KEMBALI</option>
        </select>
      </div>
      {loading ? <div>Memuat...</div> : (
        <>
          <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ background: '#1a237e', color: '#fff' }}>
                {['Tanggal', 'NRP', 'Nama', 'Keperluan', 'Tujuan', 'Waktu Keluar', 'Waktu Kembali', 'Status'].map(h => <th key={h} style={thStyle}>{h}</th>)}
              </tr></thead>
              <tbody>
                {data.length === 0
                  ? <tr><td colSpan={8} style={{ ...tdStyle, textAlign: 'center', color: '#666' }}>Belum ada data absensi</td></tr>
                  : data.map(a => (
                    <tr key={a.id}>
                      <td style={tdStyle}>{new Date(a.createdAt).toLocaleDateString('id-ID')}</td>
                      <td style={tdStyle}>{a.prajurit?.user?.nrp}</td>
                      <td style={tdStyle}>{a.prajurit?.user?.nama}</td>
                      <td style={tdStyle}>{a.keperluan}</td>
                      <td style={tdStyle}>{a.tujuan}</td>
                      <td style={tdStyle}>{formatDateTime(a.waktuKeluar)}</td>
                      <td style={tdStyle}>{formatDateTime(a.waktuKembali)}</td>
                      <td style={tdStyle}>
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

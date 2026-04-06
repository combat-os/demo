import { useState, useEffect } from 'react';
import { getAllPrajurit, deletePrajurit } from '../../services/prajurit.service.js';

export default function PrajuritPage() {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    getAllPrajurit({ page, limit: 10, search: search || undefined })
      .then((res) => { setData(res.data || []); setMeta(res.meta); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, [page, search]);

  const handleDelete = async (id) => {
    if (!confirm('Yakin hapus data prajurit ini?')) return;
    try { await deletePrajurit(id); fetchData(); } catch (err) { alert(err.response?.data?.message || 'Gagal menghapus'); }
  };

  const thStyle = { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.875rem' };
  const tdStyle = { padding: '0.75rem 1rem', fontSize: '0.875rem', borderBottom: '1px solid #eee' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0 }}>Manajemen Prajurit</h2>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <input style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: 4, width: 300 }} placeholder="Cari nama, NRP, satuan..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {loading ? <div>Memuat...</div> : (
        <>
          <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ background: '#1a237e', color: '#fff' }}>
                {['NRP', 'Nama', 'Pangkat', 'Satuan', 'Jabatan', 'Status', 'Aksi'].map(h => <th key={h} style={thStyle}>{h}</th>)}
              </tr></thead>
              <tbody>
                {data.length === 0
                  ? <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', color: '#666' }}>Belum ada data prajurit</td></tr>
                  : data.map(p => (
                    <tr key={p.id}>
                      <td style={tdStyle}>{p.user?.nrp}</td>
                      <td style={tdStyle}>{p.user?.nama}</td>
                      <td style={tdStyle}>{p.pangkat}</td>
                      <td style={tdStyle}>{p.satuan}</td>
                      <td style={tdStyle}>{p.jabatan}</td>
                      <td style={tdStyle}>
                        <span style={{ padding: '0.25rem 0.625rem', borderRadius: 12, fontSize: '0.75rem', fontWeight: 600, background: p.user?.isActive ? '#e8f5e9' : '#ffebee', color: p.user?.isActive ? '#2e7d32' : '#c62828' }}>
                          {p.user?.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <button onClick={() => handleDelete(p.id)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '0.25rem 0.625rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Hapus</button>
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

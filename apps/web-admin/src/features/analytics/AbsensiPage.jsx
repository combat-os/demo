import { useState, useEffect } from 'react';
import { getAllAbsensi } from '../../services/admin.service.js';

const CSV_EXPORT_LIMIT = 5000;

const formatDateTime = (dt) => dt ? new Date(dt).toLocaleString('id-ID') : '-';

const exportCSV = (rows, filename) => {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map(r => headers.map(h => JSON.stringify(r[h] ?? '')).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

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

  useEffect(() => {
    setLoading(true);
    getAllAbsensi({
      page,
      limit: 10,
      search: search || undefined,
      status: status || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    })
      .then((res) => { setData(res.data || []); setMeta(res.meta); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search, status, startDate, endDate]);

  const handleSearchChange = (val) => { setSearch(val); setPage(1); };
  const handleStatusChange = (val) => { setStatus(val); setPage(1); };
  const handleDateChange = (field, val) => {
    if (field === 'start') setStartDate(val);
    else setEndDate(val);
    setPage(1);
  };
  const handleReset = () => { setSearch(''); setStatus(''); setStartDate(''); setEndDate(''); setPage(1); };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const res = await getAllAbsensi({
        limit: CSV_EXPORT_LIMIT,
        search: search || undefined,
        status: status || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const rows = (res.data || []).map(a => ({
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
    } catch {
      // ignore
    } finally {
      setExportLoading(false);
    }
  };

  const thStyle = { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.875rem' };
  const tdStyle = { padding: '0.75rem 1rem', fontSize: '0.875rem', borderBottom: '1px solid #eee' };
  const inputStyle = { padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.875rem' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 style={{ margin: 0 }}>Rekap Absensi</h2>
        <button
          onClick={handleExport}
          disabled={exportLoading}
          style={{ background: '#2e7d32', color: '#fff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', opacity: exportLoading ? 0.7 : 1 }}
        >
          {exportLoading ? '⏳ Mengekspor...' : '⬇ Export CSV'}
        </button>
      </div>

      {/* Filters */}
      <div style={{ background: '#fff', borderRadius: 8, padding: '1rem 1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: '0.8rem', color: '#666' }}>Cari</label>
            <input style={{ ...inputStyle, width: 220 }} placeholder="Nama / NRP..." value={search} onChange={(e) => handleSearchChange(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: '0.8rem', color: '#666' }}>Status</label>
            <select style={inputStyle} value={status} onChange={(e) => handleStatusChange(e.target.value)}>
              <option value="">Semua</option>
              <option value="KELUAR">KELUAR</option>
              <option value="KEMBALI">KEMBALI</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: '0.8rem', color: '#666' }}>Dari</label>
            <input type="date" style={inputStyle} value={startDate} onChange={(e) => handleDateChange('start', e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: '0.8rem', color: '#666' }}>Sampai</label>
            <input type="date" style={inputStyle} value={endDate} onChange={(e) => handleDateChange('end', e.target.value)} />
          </div>
          {(search || status || startDate || endDate) && (
            <button onClick={handleReset} style={{ background: '#f5f5f5', color: '#555', border: '1px solid #ccc', padding: '0.5rem 1rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.875rem' }}>
              Reset
            </button>
          )}
          {meta && !loading && (
            <span style={{ color: '#666', fontSize: '0.875rem', alignSelf: 'center' }}>
              {meta.total} data ditemukan
            </span>
          )}
        </div>
      </div>

      {loading ? <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Memuat...</div> : (
        <>
          <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
              <thead><tr style={{ background: '#1a237e', color: '#fff' }}>
                {['Tanggal', 'NRP', 'Nama', 'Keperluan', 'Tujuan', 'Waktu Keluar', 'Waktu Kembali', 'Status'].map(h => <th key={h} style={thStyle}>{h}</th>)}
              </tr></thead>
              <tbody>
                {data.length === 0
                  ? <tr><td colSpan={8} style={{ ...tdStyle, textAlign: 'center', color: '#666', padding: '2rem' }}>Tidak ada data absensi</td></tr>
                  : data.map(a => (
                    <tr key={a.id} style={{ background: a.status === 'KELUAR' ? '#fff8f8' : '#f9fff9' }}>
                      <td style={tdStyle}>{new Date(a.createdAt).toLocaleDateString('id-ID')}</td>
                      <td style={tdStyle}>{a.prajurit?.user?.nrp}</td>
                      <td style={tdStyle}>{a.prajurit?.user?.nama}</td>
                      <td style={{ ...tdStyle, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={a.keperluan}>{a.keperluan}</td>
                      <td style={{ ...tdStyle, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={a.tujuan}>{a.tujuan}</td>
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
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem', alignItems: 'center' }}>
              <button onClick={() => setPage(p => p - 1)} disabled={!meta.hasPrevPage} style={{ padding: '0.375rem 0.875rem', cursor: 'pointer', borderRadius: 4, border: '1px solid #ccc', background: meta.hasPrevPage ? '#fff' : '#f5f5f5' }}>← Sebelumnya</button>
              <span style={{ padding: '0.375rem 0.875rem', color: '#666', fontSize: '0.875rem' }}>Halaman {page} / {meta.totalPages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={!meta.hasNextPage} style={{ padding: '0.375rem 0.875rem', cursor: 'pointer', borderRadius: 4, border: '1px solid #ccc', background: meta.hasNextPage ? '#fff' : '#f5f5f5' }}>Berikutnya →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

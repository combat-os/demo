import { useState, useEffect } from 'react';
import { getAnalytics } from '../../services/admin.service.js';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchData = () => {
    setLoading(true);
    getAnalytics({ startDate: startDate || undefined, endDate: endDate || undefined })
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const totalAbsensi = data?.stats?.reduce?.((sum, s) => sum + (s._count?.status || 0), 0) || 0;
  const keluar = data?.stats?.find?.(s => s.status === 'KELUAR')?._count?.status || 0;
  const kembali = data?.stats?.find?.(s => s.status === 'KEMBALI')?._count?.status || 0;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Analitik Absensi</h2>

      <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' }}>
        <h4 style={{ margin: '0 0 1rem' }}>Filter Periode</h4>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div><label style={{ display: 'block', marginBottom: 4, fontSize: '0.875rem' }}>Dari</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4 }} /></div>
          <div><label style={{ display: 'block', marginBottom: 4, fontSize: '0.875rem' }}>Sampai</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4 }} /></div>
          <button onClick={fetchData} style={{ background: '#1a237e', color: '#fff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: 4, cursor: 'pointer', marginTop: '1.25rem' }}>Terapkan</button>
        </div>
      </div>

      {loading ? <div>Memuat...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          {[
            { label: 'Total Absensi', value: totalAbsensi, color: '#1a237e', icon: '📋' },
            { label: 'Total Keluar', value: keluar, color: '#c62828', icon: '🚪' },
            { label: 'Total Kembali', value: kembali, color: '#2e7d32', icon: '✅' },
            { label: 'Belum Kembali', value: keluar - kembali, color: '#f57c00', icon: '⏳' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderLeft: `4px solid ${s.color}` }}>
              <div style={{ color: '#666', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{s.icon} {s.label}</div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {data?.period && (
        <p style={{ color: '#666', fontSize: '0.875rem', marginTop: '1rem' }}>
          Periode: {new Date(data.period.startDate).toLocaleDateString('id-ID')} — {new Date(data.period.endDate).toLocaleDateString('id-ID')}
        </p>
      )}
    </div>
  );
}

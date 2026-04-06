import { useState, useEffect } from 'react';
import { getDashboard } from '../../services/admin.service.js';

const statCard = (label, value, color, icon) => (
  <div key={label} style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
    <div style={{ color: '#666', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{icon} {label}</div>
    <div style={{ fontSize: '2rem', fontWeight: 700, color }}>{value ?? '—'}</div>
  </div>
);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard().then(setData).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Memuat dashboard...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '0.25rem' }}>Dashboard</h2>
      <p style={{ color: '#666', marginBottom: '2rem', marginTop: 0, fontSize: '0.875rem' }}>
        Pembaruan: {data?.updatedAt ? new Date(data.updatedAt).toLocaleString('id-ID') : '-'}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        {statCard('Total Users', data?.totalUsers, '#1a237e', '👤')}
        {statCard('Total Prajurit', data?.totalPrajurit, '#00897b', '🪖')}
        {statCard('Absensi Hari Ini', data?.totalAbsensiToday, '#f57c00', '📋')}
        {statCard('Sedang Keluar', data?.currentlyKeluar, '#c62828', '🚪')}
      </div>
    </div>
  );
}

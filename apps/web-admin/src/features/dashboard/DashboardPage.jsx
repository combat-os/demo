import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getDashboard, getAllAbsensi } from '../../services/admin.service.js';

const StatCard = ({ label, value, color, icon, trend }) => (
  <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
    <div style={{ color: '#666', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{icon} {label}</div>
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
      <div style={{ fontSize: '2rem', fontWeight: 700, color }}>{value ?? '—'}</div>
      {trend !== undefined && (
        <div style={{ fontSize: '0.75rem', color: trend >= 0 ? '#2e7d32' : '#c62828', marginBottom: 6 }}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}
        </div>
      )}
    </div>
  </div>
);

const COLORS = { KELUAR: '#c62828', KEMBALI: '#2e7d32' };

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [currentlyOut, setCurrentlyOut] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [dashboard, absensiRes] = await Promise.all([
          getDashboard(),
          getAllAbsensi({ limit: 100, status: 'KELUAR' }),
        ]);
        setData(dashboard);
        setCurrentlyOut(absensiRes.data?.filter(a => !a.waktuKembali) || []);

        // Build weekly chart data
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push({
            label: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
            date: d.toISOString().slice(0, 10),
            KELUAR: 0,
            KEMBALI: 0,
          });
        }

        const absensiAll = await getAllAbsensi({ limit: 500, startDate: days[0].date, endDate: days[6].date });
        (absensiAll.data || []).forEach((a) => {
          const dateStr = new Date(a.createdAt).toISOString().slice(0, 10);
          const day = days.find(d => d.date === dateStr);
          if (day) day[a.status] = (day[a.status] || 0) + 1;
        });
        setChartData(days);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <div style={{ padding: '2rem', color: '#666' }}>Memuat dashboard...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '0.25rem' }}>Dashboard</h2>
      <p style={{ color: '#666', marginBottom: '2rem', marginTop: 0, fontSize: '0.875rem' }}>
        Pembaruan: {data?.updatedAt ? new Date(data.updatedAt).toLocaleString('id-ID') : '-'}
      </p>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatCard label="Total Users" value={data?.totalUsers} color="#1a237e" icon="👤" />
        <StatCard label="Total Prajurit" value={data?.totalPrajurit} color="#00897b" icon="🪖" />
        <StatCard label="Absensi Hari Ini" value={data?.totalAbsensiToday} color="#f57c00" icon="📋" />
        <StatCard label="Sedang Keluar" value={data?.currentlyKeluar} color="#c62828" icon="🚪" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Weekly Chart */}
        <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h4 style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: '#444' }}>📊 Absensi 7 Hari Terakhir</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="KELUAR" fill={COLORS.KELUAR} name="Keluar" radius={[2, 2, 0, 0]} />
              <Bar dataKey="KEMBALI" fill={COLORS.KEMBALI} name="Kembali" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Currently Out List */}
        <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflowY: 'auto', maxHeight: 280 }}>
          <h4 style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: '#444' }}>🚪 Saat Ini di Luar ({currentlyOut.length})</h4>
          {currentlyOut.length === 0 ? (
            <p style={{ color: '#666', fontSize: '0.875rem', textAlign: 'center', marginTop: '2rem' }}>Semua prajurit berada di satuan</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {currentlyOut.slice(0, 8).map((a) => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', background: '#fff8f8', borderRadius: 4, border: '1px solid #ffcdd2' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.prajurit?.user?.nama}</div>
                    <div style={{ color: '#666', fontSize: '0.75rem' }}>{a.keperluan}</div>
                  </div>
                  <div style={{ color: '#666', fontSize: '0.75rem', textAlign: 'right' }}>
                    {new Date(a.waktuKeluar).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
              {currentlyOut.length > 8 && (
                <div style={{ color: '#666', fontSize: '0.8rem', textAlign: 'center' }}>+{currentlyOut.length - 8} lainnya</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

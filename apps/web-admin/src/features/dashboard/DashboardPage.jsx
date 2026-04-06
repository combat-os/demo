import { useState, useEffect, useCallback, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getDashboard, getAllAbsensi } from '../../services/admin.service.js';

const POLL_INTERVAL_MS = 30_000;
const MAX_CHART_RECORDS = 500;

const StatCard = ({ label, value, color, icon }) => (
  <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
    <div style={{ color: '#666', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{icon} {label}</div>
    <div style={{ fontSize: '2rem', fontWeight: 700, color }}>{value ?? '—'}</div>
  </div>
);

const COLORS = { KELUAR: '#c62828', KEMBALI: '#2e7d32' };

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [currentlyOut, setCurrentlyOut] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [satuanFilter, setSatuanFilter] = useState('');
  const [satuanList, setSatuanList] = useState([]);
  const timerRef = useRef(null);

  const fetchAll = useCallback(async (isBackgroundRefresh = false) => {
    if (!isBackgroundRefresh) setLoading(true);
    else setRefreshing(true);
    try {
      const [dashboard, absensiRes] = await Promise.all([
        getDashboard(),
        getAllAbsensi({ limit: 200, status: 'KELUAR' }),
      ]);
      setData(dashboard);

      const outList = (absensiRes.data || []).filter(a => !a.waktuKembali);
      setCurrentlyOut(outList);

      // Collect unique satuan
      const satuans = [...new Set(outList.map(a => a.prajurit?.satuan).filter(Boolean))].sort();
      setSatuanList(satuans);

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

      const absensiAll = await getAllAbsensi({ limit: MAX_CHART_RECORDS, startDate: days[0].date, endDate: days[6].date });
      (absensiAll.data || []).forEach((a) => {
        const dateStr = new Date(a.createdAt).toISOString().slice(0, 10);
        const day = days.find(d => d.date === dateStr);
        if (day) day[a.status] = (day[a.status] || 0) + 1;
      });
      setChartData(days);
      setLastUpdated(new Date());
    } catch {
      // silently fail
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load + polling
  useEffect(() => {
    fetchAll(false);
    timerRef.current = setInterval(() => fetchAll(true), POLL_INTERVAL_MS);
    return () => clearInterval(timerRef.current);
  }, [fetchAll]);

  const handleManualRefresh = () => {
    clearInterval(timerRef.current);
    fetchAll(true);
    timerRef.current = setInterval(() => fetchAll(true), POLL_INTERVAL_MS);
  };

  const filteredOut = satuanFilter
    ? currentlyOut.filter(a => a.prajurit?.satuan === satuanFilter)
    : currentlyOut;

  if (loading) return <div style={{ padding: '2rem', color: '#666' }}>Memuat dashboard...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 style={{ margin: 0 }}>Dashboard</h2>
        <button
          onClick={handleManualRefresh}
          disabled={refreshing}
          style={{ background: '#e3f2fd', color: '#1565c0', border: '1px solid #bbdefb', padding: '0.375rem 0.875rem', borderRadius: 4, fontSize: '0.8rem', cursor: 'pointer', opacity: refreshing ? 0.6 : 1 }}
        >
          {refreshing ? '⟳ Memperbarui...' : '⟳ Refresh'}
        </button>
      </div>
      <p style={{ color: '#666', marginBottom: '2rem', marginTop: '0.25rem', fontSize: '0.8rem' }}>
        Auto-refresh setiap 30 detik · Terakhir diperbarui: {lastUpdated ? lastUpdated.toLocaleTimeString('id-ID') : '-'}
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
        <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#444' }}>🚪 Saat Ini di Luar ({filteredOut.length})</h4>
            {satuanList.length > 0 && (
              <select
                value={satuanFilter}
                onChange={(e) => setSatuanFilter(e.target.value)}
                style={{ padding: '0.25rem 0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.8rem' }}
              >
                <option value="">Semua Satuan</option>
                {satuanList.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', maxHeight: 220 }}>
            {filteredOut.length === 0 ? (
              <p style={{ color: '#666', fontSize: '0.875rem', textAlign: 'center', marginTop: '2rem' }}>
                {satuanFilter ? `Tidak ada yang keluar dari ${satuanFilter}` : 'Semua prajurit berada di satuan'}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {filteredOut.map((a) => (
                  <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0.5rem', background: '#fff8f8', borderRadius: 4, border: '1px solid #ffcdd2' }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.prajurit?.user?.nama}</div>
                      <div style={{ color: '#888', fontSize: '0.75rem' }}>{a.prajurit?.satuan} · {a.keperluan}</div>
                    </div>
                    <div style={{ color: '#666', fontSize: '0.75rem', textAlign: 'right', flexShrink: 0, marginLeft: '0.5rem' }}>
                      {new Date(a.waktuKeluar).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

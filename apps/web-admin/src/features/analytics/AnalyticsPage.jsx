import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { getAnalytics, getAllAbsensi } from '../../services/admin.service.js';

const CSV_EXPORT_LIMIT = 5000;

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

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [allAbsensi, setAllAbsensi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [exportLoading, setExportLoading] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      getAnalytics({ startDate: startDate || undefined, endDate: endDate || undefined }),
      getAllAbsensi({ limit: 1000, startDate: startDate || undefined, endDate: endDate || undefined }),
    ])
      .then(([analyticsData, absensiRes]) => {
        setData(analyticsData);
        const absensiList = absensiRes.data || [];
        setAllAbsensi(absensiList);

        // Build daily chart from absensi list
        const dailyMap = {};
        absensiList.forEach(a => {
          const day = new Date(a.createdAt).toISOString().slice(0, 10);
          if (!dailyMap[day]) dailyMap[day] = { date: day, KELUAR: 0, KEMBALI: 0 };
          dailyMap[day][a.status] = (dailyMap[day][a.status] || 0) + 1;
        });
        const sorted = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date)).map(d => ({
          ...d,
          label: new Date(d.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        }));
        setDailyData(sorted);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const totalAbsensi = data?.stats?.reduce?.((sum, s) => sum + (s._count?.status || 0), 0) || 0;
  const keluar = data?.stats?.find?.(s => s.status === 'KELUAR')?._count?.status || 0;
  const kembali = data?.stats?.find?.(s => s.status === 'KEMBALI')?._count?.status || 0;

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const res = await getAllAbsensi({ limit: CSV_EXPORT_LIMIT, startDate: startDate || undefined, endDate: endDate || undefined });
      const rows = (res.data || []).map(a => ({
        Tanggal: new Date(a.createdAt).toLocaleDateString('id-ID'),
        NRP: a.prajurit?.user?.nrp || '',
        Nama: a.prajurit?.user?.nama || '',
        Satuan: a.prajurit?.satuan || '',
        Pangkat: a.prajurit?.pangkat || '',
        Keperluan: a.keperluan || '',
        Tujuan: a.tujuan || '',
        'Waktu Keluar': a.waktuKeluar ? new Date(a.waktuKeluar).toLocaleString('id-ID') : '',
        'Waktu Kembali': a.waktuKembali ? new Date(a.waktuKembali).toLocaleString('id-ID') : '',
        Status: a.status || '',
      }));
      const dateRange = startDate && endDate ? `_${startDate}_sd_${endDate}` : '';
      exportCSV(rows, `analitik_absensi${dateRange}.csv`);
    } catch {
      // ignore
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 style={{ margin: 0 }}>Analitik Absensi</h2>
        <button
          onClick={handleExport}
          disabled={exportLoading}
          style={{ background: '#2e7d32', color: '#fff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', opacity: exportLoading ? 0.7 : 1 }}
        >
          {exportLoading ? '⏳ Mengekspor...' : '⬇ Export CSV'}
        </button>
      </div>

      {/* Filter */}
      <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' }}>
        <h4 style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: '#444' }}>Filter Periode</h4>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div><label style={{ display: 'block', marginBottom: 4, fontSize: '0.8rem', color: '#666' }}>Dari</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.875rem' }} /></div>
          <div><label style={{ display: 'block', marginBottom: 4, fontSize: '0.8rem', color: '#666' }}>Sampai</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.875rem' }} /></div>
          <button onClick={fetchData} style={{ background: '#1a237e', color: '#fff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.875rem' }}>Terapkan</button>
          {(startDate || endDate) && (
            <button onClick={() => { setStartDate(''); setEndDate(''); }} style={{ background: '#f5f5f5', color: '#555', border: '1px solid #ccc', padding: '0.5rem 1rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.875rem' }}>Reset</button>
          )}
        </div>
        {data?.period && (
          <p style={{ color: '#888', fontSize: '0.8rem', marginTop: '0.75rem', marginBottom: 0 }}>
            Menampilkan: {new Date(data.period.startDate).toLocaleDateString('id-ID')} — {new Date(data.period.endDate).toLocaleDateString('id-ID')}
          </p>
        )}
      </div>

      {loading ? <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Memuat...</div> : (
        <>
          {/* Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            {[
              { label: 'Total Absensi', value: totalAbsensi, color: '#1a237e', icon: '📋' },
              { label: 'Total Keluar', value: keluar, color: '#c62828', icon: '🚪' },
              { label: 'Total Kembali', value: kembali, color: '#2e7d32', icon: '✅' },
              { label: 'Belum Kembali', value: Math.max(0, keluar - kembali), color: '#f57c00', icon: '⏳' },
            ].map(s => (
              <div key={s.label} style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderLeft: `4px solid ${s.color}` }}>
                <div style={{ color: '#666', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{s.icon} {s.label}</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Daily Trend Chart */}
          {dailyData.length > 0 && (
            <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' }}>
              <h4 style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: '#444' }}>📊 Tren Absensi Harian</h4>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={dailyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="KELUAR" fill="#c62828" name="Keluar" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="KEMBALI" fill="#2e7d32" name="Kembali" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Attendance rate line chart */}
          {dailyData.length > 1 && (
            <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <h4 style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: '#444' }}>📈 Tren Prajurit Keluar per Hari</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={dailyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="KELUAR" stroke="#c62828" dot={false} strokeWidth={2} name="Keluar" />
                  <Line type="monotone" dataKey="KEMBALI" stroke="#2e7d32" dot={false} strokeWidth={2} name="Kembali" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {dailyData.length === 0 && (
            <div style={{ background: '#fff', borderRadius: 8, padding: '3rem', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📭</div>
              <p style={{ color: '#666', margin: 0 }}>Tidak ada data absensi untuk periode ini.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

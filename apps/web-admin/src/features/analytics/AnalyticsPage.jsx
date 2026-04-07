import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import {
  ArrowDownTrayIcon,
  XMarkIcon,
  ClipboardDocumentCheckIcon,
  ArrowRightOnRectangleIcon,
  ArrowLeftOnRectangleIcon,
  ClockIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { getAnalytics, getAllAbsensi } from '../../services/admin.service.js';

const CSV_EXPORT_LIMIT = 5000;

const exportCSV = (rows, filename) => {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-stone-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-stone-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.stroke || p.fill }} className="font-medium">{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

const statCards = [
  { key: 'total',   label: 'Total Absensi', Icon: ClipboardDocumentCheckIcon, colorClass: 'border-blue-500',    bgClass: 'bg-blue-500'    },
  { key: 'keluar',  label: 'Total Keluar',  Icon: ArrowRightOnRectangleIcon,  colorClass: 'border-red-600',     bgClass: 'bg-red-600'     },
  { key: 'kembali', label: 'Total Kembali', Icon: ArrowLeftOnRectangleIcon,   colorClass: 'border-mil-600',     bgClass: 'bg-mil-600'     },
  { key: 'pending', label: 'Belum Kembali', Icon: ClockIcon,                  colorClass: 'border-amber-500',   bgClass: 'bg-amber-500'   },
];

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [dailyData, setDailyData] = useState([]);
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
        const dailyMap = {};
        absensiList.forEach((a) => {
          const day = new Date(a.createdAt).toISOString().slice(0, 10);
          if (!dailyMap[day]) dailyMap[day] = { date: day, KELUAR: 0, KEMBALI: 0 };
          dailyMap[day][a.status] = (dailyMap[day][a.status] || 0) + 1;
        });
        const sorted = Object.values(dailyMap)
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((d) => ({ ...d, label: new Date(d.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) }));
        setDailyData(sorted);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const totalAbsensi = data?.stats?.reduce?.((sum, s) => sum + (s._count?.status || 0), 0) || 0;
  const keluar = data?.stats?.find?.((s) => s.status === 'KELUAR')?._count?.status || 0;
  const kembali = data?.stats?.find?.((s) => s.status === 'KEMBALI')?._count?.status || 0;
  const pending = Math.max(0, keluar - kembali);

  const statValues = { total: totalAbsensi, keluar, kembali, pending };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const res = await getAllAbsensi({ limit: CSV_EXPORT_LIMIT, startDate: startDate || undefined, endDate: endDate || undefined });
      const rows = (res.data || []).map((a) => ({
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
      const range = startDate && endDate ? `_${startDate}_sd_${endDate}` : '';
      exportCSV(rows, `analitik_absensi${range}.csv`);
    } catch { /* ignore */ } finally { setExportLoading(false); }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-stone-800">Analitik Absensi</h1>
        <button
          onClick={handleExport}
          disabled={exportLoading}
          className="inline-flex items-center gap-1.5 bg-mil-700 hover:bg-mil-600 text-white font-semibold text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-mil-500 focus:ring-offset-2"
        >
          <ArrowDownTrayIcon className="h-4 w-4" />
          {exportLoading ? 'Mengekspor...' : 'Export CSV'}
        </button>
      </div>

      {/* Filter Periode */}
      <div className="bg-white rounded-xl shadow-card p-4">
        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-3">Filter Periode</p>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Dari</label>
            <input type="date" className="py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-700 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Sampai</label>
            <input type="date" className="py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-700 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <button onClick={fetchData} className="px-4 py-2 bg-mil-700 hover:bg-mil-600 text-white text-sm font-semibold rounded-lg transition-colors">Terapkan</button>
          {(startDate || endDate) && (
            <button onClick={() => { setStartDate(''); setEndDate(''); }} className="inline-flex items-center gap-1 py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-50 transition-colors">
              <XMarkIcon className="h-4 w-4" />
              Reset
            </button>
          )}
        </div>
        {data?.period && (
          <p className="text-xs text-stone-400 mt-2">
            Menampilkan: {new Date(data.period.startDate).toLocaleDateString('id-ID')} — {new Date(data.period.endDate).toLocaleDateString('id-ID')}
          </p>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 shimmer rounded-xl" />)}</div>
          <div className="h-64 shimmer rounded-xl" />
          <div className="h-48 shimmer rounded-xl" />
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(({ key, label, Icon, colorClass, bgClass }) => (
              <div key={key} className={`bg-white rounded-xl shadow-card border-l-4 ${colorClass} p-5 flex items-center gap-4 hover:shadow-lg transition-shadow`}>
                <div className={`flex-shrink-0 w-11 h-11 rounded-lg ${bgClass} flex items-center justify-center`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-0.5">{label}</p>
                  <p className="text-2xl font-bold text-stone-800">{statValues[key]}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Charts */}
          {dailyData.length > 0 && (
            <div className="bg-white rounded-xl shadow-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <ChartBarIcon className="h-5 w-5 text-stone-400" />
                <h2 className="text-sm font-semibold text-stone-700">Tren Absensi Harian</h2>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={dailyData} margin={{ top: 0, right: 0, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Bar dataKey="KELUAR"  name="Keluar"  fill="#dc2626" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="KEMBALI" name="Kembali" fill="#16a34a" radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {dailyData.length > 1 && (
            <div className="bg-white rounded-xl shadow-card p-5">
              <h2 className="text-sm font-semibold text-stone-700 mb-4">Tren Harian (Garis)</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={dailyData} margin={{ top: 0, right: 0, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Line type="monotone" dataKey="KELUAR"  stroke="#dc2626" dot={false} strokeWidth={2} name="Keluar" />
                  <Line type="monotone" dataKey="KEMBALI" stroke="#16a34a" dot={false} strokeWidth={2} name="Kembali" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {dailyData.length === 0 && (
            <div className="bg-white rounded-xl shadow-card p-14 text-center">
              <ChartBarIcon className="h-12 w-12 text-stone-200 mx-auto mb-3" />
              <p className="text-sm text-stone-400">Tidak ada data absensi untuk periode ini.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

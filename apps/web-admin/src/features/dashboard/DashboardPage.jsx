import { useState, useEffect, useCallback, useRef } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  UsersIcon,
  UserGroupIcon,
  ClipboardDocumentCheckIcon,
  ArrowRightCircleIcon,
  ArrowPathIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { getDashboard, getAllAbsensi } from '../../services/admin.service.js';

const POLL_INTERVAL_MS = 30_000;
const MAX_CHART_RECORDS = 500;

/* ── Stat Card ── */
function StatCard({ label, value, Icon, colorClass, bgClass }) {
  return (
    <div className={`bg-white rounded-xl shadow-card border-l-4 ${colorClass} p-5 flex items-center gap-4 hover:shadow-lg transition-shadow`}>
      <div className={`flex-shrink-0 w-12 h-12 rounded-lg ${bgClass} flex items-center justify-center`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-stone-800">{value ?? '—'}</p>
      </div>
    </div>
  );
}

const statCards = [
  { key: 'totalUsers',        label: 'Total Users',       Icon: UsersIcon,                   colorClass: 'border-blue-500',   bgClass: 'bg-blue-500'   },
  { key: 'totalPrajurit',     label: 'Total Prajurit',    Icon: UserGroupIcon,               colorClass: 'border-mil-600',    bgClass: 'bg-mil-600'    },
  { key: 'totalAbsensiToday', label: 'Absensi Hari Ini',  Icon: ClipboardDocumentCheckIcon,  colorClass: 'border-amber-500',  bgClass: 'bg-amber-500'  },
  { key: 'currentlyKeluar',   label: 'Sedang Keluar',     Icon: ArrowRightCircleIcon,        colorClass: 'border-red-600',    bgClass: 'bg-red-600'    },
];

/* ── Custom Chart Tooltip ── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-stone-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-stone-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.fill }} className="font-medium">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
}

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

      const outList = (absensiRes.data || []).filter((a) => !a.waktuKembali);
      setCurrentlyOut(outList);

      const satuans = [...new Set(outList.map((a) => a.prajurit?.satuan).filter(Boolean))].sort();
      setSatuanList(satuans);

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

      const absensiAll = await getAllAbsensi({
        limit: MAX_CHART_RECORDS,
        startDate: days[0].date,
        endDate: days[6].date,
      });
      (absensiAll.data || []).forEach((a) => {
        const dateStr = new Date(a.createdAt).toISOString().slice(0, 10);
        const day = days.find((d) => d.date === dateStr);
        if (day) day[a.status] = (day[a.status] || 0) + 1;
      });
      setChartData(days);
      setLastUpdated(new Date());
    } catch { /* silently fail */ } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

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
    ? currentlyOut.filter((a) => a.prajurit?.satuan === satuanFilter)
    : currentlyOut;

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-48 shimmer rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 shimmer rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="h-64 shimmer rounded-xl" />
          <div className="h-64 shimmer rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800">Dashboard</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Auto-refresh setiap 30 detik
            {lastUpdated && (
              <> · Diperbarui: <span className="text-mil-600 font-medium">{lastUpdated.toLocaleTimeString('id-ID')}</span></>
            )}
          </p>
        </div>
        <button
          onClick={handleManualRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-mil-700 bg-mil-50 border border-mil-200 px-3 py-1.5 rounded-lg hover:bg-mil-100 transition-colors disabled:opacity-60"
        >
          <ArrowPathIcon className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Memperbarui...' : 'Refresh'}
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ key, label, Icon, colorClass, bgClass }) => (
          <StatCard key={key} label={label} value={data?.[key]} Icon={Icon} colorClass={colorClass} bgClass={bgClass} />
        ))}
      </div>

      {/* Charts + Currently Out */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Chart */}
        <div className="bg-white rounded-xl shadow-card p-5">
          <h2 className="text-sm font-semibold text-stone-700 mb-4">Absensi 7 Hari Terakhir</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -24, bottom: 0 }}>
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

        {/* Currently Out List */}
        <div className="bg-white rounded-xl shadow-card p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-semibold text-stone-700">
              Sedang di Luar
              <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-bold">{filteredOut.length}</span>
            </h2>
            {satuanList.length > 0 && (
              <div className="relative">
                <FunnelIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400 pointer-events-none" />
                <select
                  value={satuanFilter}
                  onChange={(e) => setSatuanFilter(e.target.value)}
                  className="pl-7 pr-3 py-1 text-xs border border-stone-200 rounded-lg bg-stone-50 text-stone-700 focus:border-mil-500 focus:ring-1 focus:ring-mil-500"
                >
                  <option value="">Semua Satuan</option>
                  {satuanList.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="flex-1 overflow-y-auto max-h-52 space-y-1.5 pr-0.5">
            {filteredOut.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-center">
                <UserGroupIcon className="h-8 w-8 text-stone-200 mb-2" />
                <p className="text-sm text-stone-400">
                  {satuanFilter
                    ? `Tidak ada yang keluar dari ${satuanFilter}`
                    : 'Semua prajurit berada di satuan'}
                </p>
              </div>
            ) : (
              filteredOut.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-2 p-2.5 bg-red-50 border border-red-100 rounded-lg"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-xs text-stone-800 truncate">{a.prajurit?.user?.nama}</p>
                    <p className="text-[11px] text-stone-500 truncate">{a.prajurit?.satuan} · {a.keperluan}</p>
                  </div>
                  <span className="text-[11px] text-stone-500 flex-shrink-0 bg-white border border-stone-200 px-1.5 py-0.5 rounded">
                    {new Date(a.waktuKeluar).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

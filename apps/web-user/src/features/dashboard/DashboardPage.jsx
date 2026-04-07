import { useState } from 'react';
import { useAuth } from '../../store/auth.store.jsx';
import { useAbsensi } from '../../hooks/useAbsensi.js';
import toast from 'react-hot-toast';
import {
  ArrowRightOnRectangleIcon,
  ArrowLeftOnRectangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  IdentificationIcon,
  UserGroupIcon,
  BriefcaseIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { SkeletonCard } from '../../components/Skeleton.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const { profile, loading, actionLoading, handleKeluar, handleKembali } = useAbsensi();
  const [form, setForm] = useState({ keperluan: '', tujuan: '' });
  const [showForm, setShowForm] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmType, setConfirmType] = useState(null);

  const isKeluar = profile?.absensi?.some?.((a) => a.status === 'KELUAR' && !a.waktuKembali);

  const onKeluarClick = (e) => {
    e.preventDefault();
    if (!form.keperluan || !form.tujuan) { toast.error('Keperluan dan tujuan wajib diisi'); return; }
    setConfirmType('keluar'); setConfirmOpen(true);
  };

  const onKembaliClick = () => { setConfirmType('kembali'); setConfirmOpen(true); };

  const handleConfirm = async () => {
    setConfirmOpen(false);
    if (confirmType === 'keluar') {
      const res = await handleKeluar(form);
      if (res.success) { toast.success('Absensi keluar berhasil dicatat!'); setShowForm(false); setForm({ keperluan: '', tujuan: '' }); }
      else { toast.error(res.message); }
    } else if (confirmType === 'kembali') {
      const res = await handleKembali();
      if (res.success) toast.success('Absensi kembali berhasil dicatat!');
      else toast.error(res.message);
    }
  };

  if (loading) return (
    <div>
      <div className="h-7 w-52 shimmer rounded-lg mb-4" />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );

  const now = new Date().toLocaleString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const inputClass = 'w-full px-3 py-2.5 text-sm border border-stone-200 rounded-lg placeholder-stone-400 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all';

  return (
    <div className="space-y-5">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-bold text-stone-800">Selamat datang, {user?.nama} 👋</h1>
        <p className="text-xs text-stone-500 mt-0.5">{now}</p>
      </div>

      {/* Status + Absensi Card */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        <h2 className="text-sm font-bold text-stone-700 uppercase tracking-wider mb-4">Status Kehadiran</h2>

        {/* Status indicator */}
        <div className={`flex items-center gap-3 p-4 rounded-xl mb-5 ${isKeluar ? 'bg-red-50 border border-red-200' : 'bg-mil-50 border border-mil-200'}`}>
          {isKeluar
            ? <XCircleIcon className="h-8 w-8 text-red-500 flex-shrink-0" />
            : <CheckCircleIcon className="h-8 w-8 text-mil-500 flex-shrink-0" />
          }
          <div>
            <p className={`text-base font-bold ${isKeluar ? 'text-red-700' : 'text-mil-700'}`}>
              {isKeluar ? 'Sedang Keluar dari Satuan' : 'Berada di Satuan'}
            </p>
            <p className={`text-xs ${isKeluar ? 'text-red-500' : 'text-mil-500'}`}>
              {isKeluar ? 'Segera kembali dan catat absensi' : 'Status kehadiran tercatat'}
            </p>
          </div>
        </div>

        {/* Actions */}
        {!isKeluar && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            disabled={actionLoading}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            Absensi Keluar
          </button>
        )}

        {showForm && (
          <form onSubmit={onKeluarClick} className="border-t border-stone-100 pt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">Keperluan *</label>
              <input
                className={inputClass}
                value={form.keperluan}
                onChange={(e) => setForm((f) => ({ ...f, keperluan: e.target.value }))}
                placeholder="Contoh: Berobat ke klinik"
                maxLength={500}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">Tujuan *</label>
              <input
                className={inputClass}
                value={form.tujuan}
                onChange={(e) => setForm((f) => ({ ...f, tujuan: e.target.value }))}
                placeholder="Contoh: Klinik Kesehatan TNI"
                maxLength={200}
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={actionLoading}
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors disabled:opacity-60"
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                {actionLoading ? 'Memproses...' : 'Konfirmasi Keluar'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2.5 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
              >
                Batal
              </button>
            </div>
          </form>
        )}

        {isKeluar && (
          <button
            onClick={onKembaliClick}
            disabled={actionLoading}
            className="inline-flex items-center gap-2 bg-mil-700 hover:bg-mil-600 active:bg-mil-800 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-mil-500 focus:ring-offset-2"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
            {actionLoading ? 'Memproses...' : 'Absensi Kembali'}
          </button>
        )}
      </div>

      {/* Profile Info Card */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        <h2 className="text-sm font-bold text-stone-700 uppercase tracking-wider mb-4">Informasi Prajurit</h2>
        {profile ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'NRP',      value: profile.user?.nrp,  Icon: IdentificationIcon },
              { label: 'Nama',     value: profile.user?.nama, Icon: UserGroupIcon },
              { label: 'Pangkat',  value: profile.pangkat,    Icon: UserGroupIcon },
              { label: 'Satuan',   value: profile.satuan,     Icon: UserGroupIcon },
              { label: 'Jabatan',  value: profile.jabatan,    Icon: BriefcaseIcon },
            ].map(({ label, value, Icon }) => (
              <div key={label} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
                <Icon className="h-4 w-4 text-stone-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] text-stone-400 uppercase tracking-wider font-medium">{label}</p>
                  <p className="text-sm font-semibold text-stone-700 truncate">{value || '-'}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-400">Data prajurit belum tersedia.</p>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={confirmType === 'keluar' ? 'Konfirmasi Absensi Keluar' : 'Konfirmasi Absensi Kembali'}
        message={confirmType === 'keluar' ? `Anda akan dicatat keluar dari satuan.\n\nKeperluan: ${form.keperluan}\nTujuan: ${form.tujuan}` : 'Anda akan dicatat telah kembali ke satuan.'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
        confirmLabel={confirmType === 'keluar' ? 'Ya, Catat Keluar' : 'Ya, Catat Kembali'}
        confirmVariant={confirmType === 'keluar' ? 'danger' : 'success'}
        loading={actionLoading}
      />
    </div>
  );
}

import { useState } from 'react';
import { useAuth } from '../../store/auth.store.jsx';
import { useAbsensi } from '../../hooks/useAbsensi.js';
import { SkeletonCard } from '../../components/Skeleton.jsx';
import toast from 'react-hot-toast';
import {
  UserCircleIcon,
  IdentificationIcon,
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import api from '../../services/api.js';

export default function ProfilePage() {
  const { user } = useAuth();
  const { profile, loading } = useAbsensi();
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwErrors, setPwErrors] = useState({});
  const [showPw, setShowPw] = useState({ old: false, new: false, confirm: false });

  const initials = user?.nama ? user.nama.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase() : 'P';

  const validatePw = () => {
    const errs = {};
    if (!pwForm.oldPassword) errs.oldPassword = 'Password lama wajib diisi';
    if (!pwForm.newPassword || pwForm.newPassword.length < 8) errs.newPassword = 'Password baru minimal 8 karakter';
    if (pwForm.newPassword !== pwForm.confirmPassword) errs.confirmPassword = 'Konfirmasi password tidak cocok';
    return errs;
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const errs = validatePw();
    if (Object.keys(errs).length > 0) { setPwErrors(errs); return; }
    setPwLoading(true); setPwErrors({});
    try {
      await api.patch('/users/change-password', { oldPassword: pwForm.oldPassword, newPassword: pwForm.newPassword, confirmPassword: pwForm.confirmPassword });
      toast.success('Password berhasil diubah');
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      if (err.response?.status === 401) { setPwErrors({ oldPassword: 'Password lama salah' }); }
      else toast.error(err.response?.data?.message || 'Gagal mengubah password');
    } finally { setPwLoading(false); }
  };

  if (loading) return (
    <div>
      <div className="h-7 w-40 shimmer rounded-lg mb-4" />
      <SkeletonCard />
    </div>
  );

  const inputBase = 'w-full px-3 py-2.5 text-sm border rounded-lg placeholder-stone-400 transition-all focus:ring-2 focus:ring-mil-500/20';
  const inputOk  = `${inputBase} border-stone-200 focus:border-mil-500`;
  const inputErr = `${inputBase} border-red-400 focus:border-red-500 focus:ring-red-500/20`;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-stone-800">Profil Saya</h1>

      {/* Profile card */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        {/* Avatar + name */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-mil-700 flex items-center justify-center text-white font-bold text-xl flex-shrink-0 shadow-md">
            {initials}
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-800">{user?.nama}</h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-mil-50 text-mil-700 border border-mil-200 rounded-full text-xs font-semibold">
              <ShieldCheckIcon className="h-3.5 w-3.5" />
              {user?.role}
            </span>
          </div>
        </div>

        {/* Account data */}
        <div className="mb-5">
          <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-3">Data Akun</h3>
          <div className="space-y-2">
            {[
              { label: 'NRP',   value: user?.nrp,   Icon: IdentificationIcon },
              { label: 'Nama',  value: user?.nama,  Icon: UserCircleIcon },
              { label: 'Email', value: user?.email, Icon: EnvelopeIcon },
            ].map(({ label, value, Icon }) => (
              <div key={label} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
                <Icon className="h-4 w-4 text-stone-400 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-stone-400 uppercase tracking-wider font-medium">{label}</p>
                  <p className="text-sm font-semibold text-stone-700">{value || '-'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prajurit data */}
        {profile && (
          <div>
            <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-3">Data Prajurit</h3>
            <div className="space-y-2">
              {[['Pangkat', profile.pangkat], ['Satuan', profile.satuan], ['Jabatan', profile.jabatan]].map(([k, v]) => (
                <div key={k} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
                  <div className="w-4 h-4 rounded bg-stone-300 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-stone-400 uppercase tracking-wider font-medium">{k}</p>
                    <p className="text-sm font-semibold text-stone-700">{v || '-'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        <div className="flex items-center gap-2 mb-5">
          <LockClosedIcon className="h-5 w-5 text-stone-400" />
          <h2 className="text-sm font-bold text-stone-700 uppercase tracking-wider">Ganti Password</h2>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-sm">
          {[
            { field: 'oldPassword', label: 'Password Saat Ini *', ph: 'Password saat ini', key: 'old' },
            { field: 'newPassword', label: 'Password Baru *',     ph: 'Minimal 8 karakter', key: 'new' },
            { field: 'confirmPassword', label: 'Konfirmasi Password Baru *', ph: 'Ulangi password baru', key: 'confirm' },
          ].map(({ field, label, ph, key }) => (
            <div key={field}>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">{label}</label>
              <div className="relative">
                <input
                  type={showPw[key] ? 'text' : 'password'}
                  className={`${pwErrors[field] ? inputErr : inputOk} pr-10`}
                  value={pwForm[field]}
                  onChange={(e) => setPwForm((f) => ({ ...f, [field]: e.target.value }))}
                  placeholder={ph}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => ({ ...s, [key]: !s[key] }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                  aria-label={showPw[key] ? 'Sembunyikan' : 'Tampilkan'}
                >
                  {showPw[key] ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </div>
              {pwErrors[field] && <p className="text-xs text-red-600 mt-1">{pwErrors[field]}</p>}
            </div>
          ))}

          <button
            type="submit"
            disabled={pwLoading}
            className="inline-flex items-center gap-2 bg-mil-700 hover:bg-mil-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-mil-500 focus:ring-offset-2"
          >
            {pwLoading ? (
              <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Menyimpan...</>
            ) : 'Simpan Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { XMarkIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

const validate = (form, isEdit) => {
  const errs = {};
  if (!form.nrp) errs.nrp = 'NRP wajib diisi';
  else if (!/^\d{8,15}$/.test(form.nrp)) errs.nrp = 'NRP harus 8-15 digit angka';
  if (!form.nama || form.nama.trim().length < 2) errs.nama = 'Nama minimal 2 karakter';
  if (!form.email) errs.email = 'Email wajib diisi';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Format email tidak valid';
  if (!isEdit && (!form.password || form.password.length < 8)) errs.password = 'Password minimal 8 karakter';
  if (!form.role) errs.role = 'Role wajib dipilih';
  return errs;
};

/**
 * UserModal — create/edit user.
 * Improvements: Tailwind, show/hide password toggle, accessible labels & errors,
 * loading spinner, Heroicons close button, 2-col grid for role+status.
 */
export default function UserModal({ open, onClose, onSubmit, initialData }) {
  const isEdit = !!initialData;
  const [form, setForm] = useState({ nrp: '', nama: '', email: '', password: '', role: 'PRAJURIT', isActive: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showPw, setShowPw] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initialData
        ? { nrp: initialData.nrp || '', nama: initialData.nama || '', email: initialData.email || '', password: '', role: initialData.role || 'PRAJURIT', isActive: initialData.isActive !== false }
        : { nrp: '', nama: '', email: '', password: '', role: 'PRAJURIT', isActive: true }
      );
      setErrors({}); setSubmitError(''); setShowPw(false);
    }
  }, [open, initialData]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form, isEdit);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true); setSubmitError('');
    try {
      const payload = { nrp: form.nrp, nama: form.nama, email: form.email, role: form.role, isActive: form.isActive };
      if (!isEdit || form.password) payload.password = form.password;
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Gagal menyimpan data');
    } finally { setLoading(false); }
  };

  if (!open) return null;

  const inputBase = 'w-full px-3 py-2 text-sm border rounded-lg placeholder-stone-400 transition-all focus:ring-2 focus:ring-mil-500/20';
  const inputOk  = `${inputBase} border-stone-200 focus:border-mil-500`;
  const inputErr = `${inputBase} border-red-400 focus:border-red-500 focus:ring-red-500/20`;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-stone-100">
          <h3 className="text-base font-bold text-stone-800">{isEdit ? 'Edit User' : 'Tambah User Baru'}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors" aria-label="Tutup">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {submitError && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">{submitError}</div>}

          {/* NRP */}
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">NRP *</label>
            <input className={errors.nrp ? inputErr : inputOk} value={form.nrp} onChange={set('nrp')} placeholder="Contoh: 1234567890" disabled={isEdit} />
            {errors.nrp && <p className="text-xs text-red-600 mt-1">{errors.nrp}</p>}
          </div>

          {/* Nama */}
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">Nama Lengkap *</label>
            <input className={errors.nama ? inputErr : inputOk} value={form.nama} onChange={set('nama')} placeholder="Nama lengkap" />
            {errors.nama && <p className="text-xs text-red-600 mt-1">{errors.nama}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">Email *</label>
            <input type="email" className={errors.email ? inputErr : inputOk} value={form.email} onChange={set('email')} placeholder="email@contoh.com" />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">{isEdit ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password *'}</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                className={errors.password ? `${inputErr} pr-10` : `${inputOk} pr-10`}
                value={form.password}
                onChange={set('password')}
                placeholder="Minimal 8 karakter"
              />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors" aria-label={showPw ? 'Sembunyikan' : 'Tampilkan'}>
                {showPw ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
          </div>

          {/* Role + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">Role *</label>
              <select className={inputOk} value={form.role} onChange={set('role')}>
                <option value="PRAJURIT">PRAJURIT</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">Status</label>
              <label className="flex items-center gap-2 py-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={set('isActive')} className="w-4 h-4 rounded border-stone-300 text-mil-600 focus:ring-mil-500 accent-mil-600" />
                <span className="text-sm text-stone-700">Aktif</span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button type="button" onClick={onClose} disabled={loading} className="px-4 py-2 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors disabled:opacity-50">Batal</button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-mil-700 hover:bg-mil-600 rounded-lg transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-mil-500 focus:ring-offset-2"
            >
              {loading ? (
                <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Menyimpan...</>
              ) : (isEdit ? 'Simpan Perubahan' : 'Tambah User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

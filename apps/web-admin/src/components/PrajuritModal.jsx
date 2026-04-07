import { useState, useEffect } from 'react';
import { XMarkIcon, PhotoIcon } from '@heroicons/react/24/outline';

const validate = (form, isEdit) => {
  const errs = {};
  if (!isEdit && !form.userId) errs.userId = 'User wajib dipilih';
  if (!form.pangkat?.trim()) errs.pangkat = 'Pangkat wajib diisi';
  if (!form.satuan?.trim())  errs.satuan  = 'Satuan wajib diisi';
  if (!form.jabatan?.trim()) errs.jabatan = 'Jabatan wajib diisi';
  return errs;
};

/**
 * PrajuritModal — create/edit prajurit.
 * Improvements: Tailwind layout, photo preview, accessible labels,
 * focus-visible rings, loading spinner, Heroicons close button.
 */
export default function PrajuritModal({ open, onClose, onSubmit, initialData, availableUsers = [] }) {
  const isEdit = !!initialData;
  const [form, setForm] = useState({ userId: '', pangkat: '', satuan: '', jabatan: '', foto: null });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fotoPreview, setFotoPreview] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(initialData
        ? { userId: initialData.userId || '', pangkat: initialData.pangkat || '', satuan: initialData.satuan || '', jabatan: initialData.jabatan || '', foto: null }
        : { userId: '', pangkat: '', satuan: '', jabatan: '', foto: null }
      );
      setFotoPreview(initialData?.foto || null);
      setErrors({});
      setSubmitError('');
    }
  }, [open, initialData]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setForm((f) => ({ ...f, foto: file }));
    setFotoPreview(URL.createObjectURL(file));
  };

  // Only allow blob: or https?:// URLs — data: URLs excluded to prevent SVG+JS injection
  const safeFotoSrc = fotoPreview && /^(blob:|https?:\/\/)/.test(fotoPreview) ? fotoPreview : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form, isEdit);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true); setSubmitError('');
    try {
      const fd = new FormData();
      if (!isEdit) fd.append('userId', form.userId);
      fd.append('pangkat', form.pangkat);
      fd.append('satuan', form.satuan);
      fd.append('jabatan', form.jabatan);
      if (form.foto) fd.append('foto', form.foto);
      await onSubmit(fd);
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
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-stone-100">
          <h3 className="text-base font-bold text-stone-800">{isEdit ? 'Edit Data Prajurit' : 'Tambah Prajurit Baru'}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors" aria-label="Tutup">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {submitError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">{submitError}</div>
          )}

          {!isEdit && (
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">User (NRP / Nama) *</label>
              <select className={errors.userId ? inputErr : inputOk} value={form.userId} onChange={set('userId')}>
                <option value="">-- Pilih User --</option>
                {availableUsers.map((u) => <option key={u.id} value={u.id}>{u.nrp} — {u.nama}</option>)}
              </select>
              {errors.userId && <p className="text-xs text-red-600 mt-1">{errors.userId}</p>}
            </div>
          )}

          {[['pangkat','Pangkat','Contoh: Sersan Dua'], ['satuan','Satuan','Contoh: Yonif 300/Brajawijaya'], ['jabatan','Jabatan','Contoh: Komandan Regu']].map(([field, label, placeholder]) => (
            <div key={field}>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">{label} *</label>
              <input className={errors[field] ? inputErr : inputOk} value={form[field]} onChange={set(field)} placeholder={placeholder} />
              {errors[field] && <p className="text-xs text-red-600 mt-1">{errors[field]}</p>}
            </div>
          ))}

          {/* Foto upload */}
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">Foto (opsional, maks 5MB)</label>
            <div className="flex items-center gap-4">
              {safeFotoSrc ? (
                <img src={safeFotoSrc} alt="preview" className="w-14 h-14 rounded-full object-cover ring-2 ring-stone-200 flex-shrink-0" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0">
                  <PhotoIcon className="h-6 w-6 text-stone-300" />
                </div>
              )}
              <label className="flex-1 cursor-pointer">
                <div className="text-xs text-mil-700 font-medium bg-mil-50 border border-mil-200 rounded-lg px-3 py-2 hover:bg-mil-100 transition-colors text-center">
                  {safeFotoSrc ? 'Ganti Foto' : 'Pilih Foto'}
                </div>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFotoChange} className="sr-only" />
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
              ) : (isEdit ? 'Simpan Perubahan' : 'Tambah Prajurit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

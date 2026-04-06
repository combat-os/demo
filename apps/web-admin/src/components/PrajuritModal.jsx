import { useState, useEffect } from 'react';

const overlayStyle = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
  alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem',
};
const modalStyle = {
  background: '#fff', borderRadius: 8, padding: '2rem', width: '100%', maxWidth: 480,
  maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
};
const labelStyle = { display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.875rem' };
const inputStyle = {
  width: '100%', padding: '0.625rem', border: '1px solid #ccc', borderRadius: 4,
  fontSize: '0.9rem', boxSizing: 'border-box',
};
const inputErrorStyle = { ...inputStyle, borderColor: '#c62828' };
const groupStyle = { marginBottom: '1rem' };
const errorTextStyle = { color: '#c62828', fontSize: '0.8rem', marginTop: 4 };
const btnPrimary = {
  background: '#1a237e', color: '#fff', border: 'none', padding: '0.625rem 1.5rem',
  borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
};
const btnSecondary = {
  background: '#f5f5f5', color: '#333', border: '1px solid #ccc', padding: '0.625rem 1.5rem',
  borderRadius: 4, cursor: 'pointer', fontSize: '0.9rem', marginRight: '0.75rem',
};

const validate = (form, isEdit) => {
  const errs = {};
  if (!isEdit && !form.userId) errs.userId = 'User wajib dipilih';
  if (!form.pangkat || !form.pangkat.trim()) errs.pangkat = 'Pangkat wajib diisi';
  if (!form.satuan || !form.satuan.trim()) errs.satuan = 'Satuan wajib diisi';
  if (!form.jabatan || !form.jabatan.trim()) errs.jabatan = 'Jabatan wajib diisi';
  return errs;
};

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

  // Only allow safe URLs: blob:, http:, https:, or data: prefixes
  const safeFotoSrc = fotoPreview && /^(blob:|https?:|data:image\/)/.test(fotoPreview) ? fotoPreview : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form, isEdit);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    setSubmitError('');
    try {
      const formData = new FormData();
      if (!isEdit) formData.append('userId', form.userId);
      formData.append('pangkat', form.pangkat);
      formData.append('satuan', form.satuan);
      formData.append('jabatan', form.jabatan);
      if (form.foto) formData.append('foto', form.foto);
      await onSubmit(formData);
      onClose();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Gagal menyimpan data');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div style={overlayStyle} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={modalStyle}>
        <h3 style={{ margin: '0 0 1.5rem', fontSize: '1.1rem' }}>{isEdit ? 'Edit Data Prajurit' : 'Tambah Prajurit Baru'}</h3>

        {submitError && (
          <div style={{ padding: '0.625rem', background: '#ffebee', color: '#c62828', borderRadius: 4, marginBottom: '1rem', fontSize: '0.875rem' }}>
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isEdit && (
            <div style={groupStyle}>
              <label style={labelStyle}>User (NRP / Nama) *</label>
              <select style={errors.userId ? inputErrorStyle : inputStyle} value={form.userId} onChange={set('userId')}>
                <option value="">-- Pilih User --</option>
                {availableUsers.map((u) => (
                  <option key={u.id} value={u.id}>{u.nrp} — {u.nama}</option>
                ))}
              </select>
              {errors.userId && <div style={errorTextStyle}>{errors.userId}</div>}
            </div>
          )}
          <div style={groupStyle}>
            <label style={labelStyle}>Pangkat *</label>
            <input style={errors.pangkat ? inputErrorStyle : inputStyle} value={form.pangkat} onChange={set('pangkat')} placeholder="Contoh: Sersan Dua" />
            {errors.pangkat && <div style={errorTextStyle}>{errors.pangkat}</div>}
          </div>
          <div style={groupStyle}>
            <label style={labelStyle}>Satuan *</label>
            <input style={errors.satuan ? inputErrorStyle : inputStyle} value={form.satuan} onChange={set('satuan')} placeholder="Contoh: Yonif 300/Brajawijaya" />
            {errors.satuan && <div style={errorTextStyle}>{errors.satuan}</div>}
          </div>
          <div style={groupStyle}>
            <label style={labelStyle}>Jabatan *</label>
            <input style={errors.jabatan ? inputErrorStyle : inputStyle} value={form.jabatan} onChange={set('jabatan')} placeholder="Contoh: Komandan Regu" />
            {errors.jabatan && <div style={errorTextStyle}>{errors.jabatan}</div>}
          </div>
          <div style={groupStyle}>
            <label style={labelStyle}>Foto (opsional, maks 5MB)</label>
            {safeFotoSrc && (
              <img src={safeFotoSrc} alt="preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: '50%', display: 'block', marginBottom: 8 }} />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFotoChange} style={{ fontSize: '0.875rem' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" style={btnSecondary} onClick={onClose} disabled={loading}>Batal</button>
            <button type="submit" style={{ ...btnPrimary, opacity: loading ? 0.7 : 1 }} disabled={loading}>
              {loading ? 'Menyimpan...' : (isEdit ? 'Simpan Perubahan' : 'Tambah Prajurit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

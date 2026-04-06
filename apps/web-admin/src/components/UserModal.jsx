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
  if (!form.nrp) errs.nrp = 'NRP wajib diisi';
  else if (!/^\d{8,15}$/.test(form.nrp)) errs.nrp = 'NRP harus 8-15 digit angka';
  if (!form.nama || form.nama.trim().length < 2) errs.nama = 'Nama minimal 2 karakter';
  if (!form.email) errs.email = 'Email wajib diisi';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Format email tidak valid';
  if (!isEdit && (!form.password || form.password.length < 8)) errs.password = 'Password minimal 8 karakter';
  if (!form.role) errs.role = 'Role wajib dipilih';
  return errs;
};

export default function UserModal({ open, onClose, onSubmit, initialData }) {
  const isEdit = !!initialData;
  const [form, setForm] = useState({ nrp: '', nama: '', email: '', password: '', role: 'PRAJURIT', isActive: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(initialData
        ? { nrp: initialData.nrp || '', nama: initialData.nama || '', email: initialData.email || '', password: '', role: initialData.role || 'PRAJURIT', isActive: initialData.isActive !== false }
        : { nrp: '', nama: '', email: '', password: '', role: 'PRAJURIT', isActive: true }
      );
      setErrors({});
      setSubmitError('');
    }
  }, [open, initialData]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form, isEdit);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    setSubmitError('');
    try {
      const payload = { nrp: form.nrp, nama: form.nama, email: form.email, role: form.role, isActive: form.isActive };
      if (!isEdit || form.password) payload.password = form.password;
      await onSubmit(payload);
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
        <h3 style={{ margin: '0 0 1.5rem', fontSize: '1.1rem' }}>{isEdit ? 'Edit User' : 'Tambah User Baru'}</h3>

        {submitError && (
          <div style={{ padding: '0.625rem', background: '#ffebee', color: '#c62828', borderRadius: 4, marginBottom: '1rem', fontSize: '0.875rem' }}>
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={groupStyle}>
            <label style={labelStyle}>NRP *</label>
            <input style={errors.nrp ? inputErrorStyle : inputStyle} value={form.nrp} onChange={set('nrp')} placeholder="Contoh: 1234567890" disabled={isEdit} />
            {errors.nrp && <div style={errorTextStyle}>{errors.nrp}</div>}
          </div>
          <div style={groupStyle}>
            <label style={labelStyle}>Nama Lengkap *</label>
            <input style={errors.nama ? inputErrorStyle : inputStyle} value={form.nama} onChange={set('nama')} placeholder="Nama lengkap" />
            {errors.nama && <div style={errorTextStyle}>{errors.nama}</div>}
          </div>
          <div style={groupStyle}>
            <label style={labelStyle}>Email *</label>
            <input style={errors.email ? inputErrorStyle : inputStyle} type="email" value={form.email} onChange={set('email')} placeholder="email@contoh.com" />
            {errors.email && <div style={errorTextStyle}>{errors.email}</div>}
          </div>
          <div style={groupStyle}>
            <label style={labelStyle}>{isEdit ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password *'}</label>
            <input style={errors.password ? inputErrorStyle : inputStyle} type="password" value={form.password} onChange={set('password')} placeholder="Minimal 8 karakter" />
            {errors.password && <div style={errorTextStyle}>{errors.password}</div>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={groupStyle}>
              <label style={labelStyle}>Role *</label>
              <select style={inputStyle} value={form.role} onChange={set('role')}>
                <option value="PRAJURIT">PRAJURIT</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div style={groupStyle}>
              <label style={{ ...labelStyle, marginBottom: 8 }}>Status</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.isActive} onChange={set('isActive')} style={{ width: 16, height: 16 }} />
                <span style={{ fontSize: '0.9rem' }}>Aktif</span>
              </label>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" style={btnSecondary} onClick={onClose} disabled={loading}>Batal</button>
            <button type="submit" style={{ ...btnPrimary, opacity: loading ? 0.7 : 1 }} disabled={loading}>
              {loading ? 'Menyimpan...' : (isEdit ? 'Simpan Perubahan' : 'Tambah User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useAuth } from '../../store/auth.store.jsx';
import { useAbsensi } from '../../hooks/useAbsensi.js';
import { SkeletonCard } from '../../components/Skeleton.jsx';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

const cardStyle = { background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' };
const inputStyle = { width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.875rem', boxSizing: 'border-box' };
const labelStyle = { display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.875rem' };

export default function ProfilePage() {
  const { user } = useAuth();
  const { profile, loading } = useAbsensi();
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwErrors, setPwErrors] = useState({});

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
    setPwLoading(true);
    setPwErrors({});
    try {
      await api.patch('/users/change-password', {
        oldPassword: pwForm.oldPassword,
        newPassword: pwForm.newPassword,
        confirmPassword: pwForm.confirmPassword,
      });
      toast.success('Password berhasil diubah');
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal mengubah password';
      if (err.response?.status === 401) {
        setPwErrors({ oldPassword: 'Password lama salah' });
      } else {
        toast.error(msg);
      }
    } finally {
      setPwLoading(false);
    }
  };

  if (loading) return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Profil Saya</h2>
      <SkeletonCard />
    </div>
  );

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Profil Saya</h2>

      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#1a237e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '2rem', fontWeight: 700, flexShrink: 0 }}>
            {user?.nama?.charAt(0)}
          </div>
          <div>
            <h3 style={{ margin: '0 0 0.25rem' }}>{user?.nama}</h3>
            <span style={{ padding: '0.25rem 0.75rem', background: '#e3f2fd', color: '#1565c0', borderRadius: 12, fontSize: '0.8rem', fontWeight: 600 }}>
              {user?.role}
            </span>
          </div>
        </div>

        <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: '0.5rem', marginTop: 0 }}>Data Akun</h4>
        <table style={{ marginBottom: '1rem' }}><tbody>
          {[['NRP', user?.nrp], ['Nama', user?.nama], ['Email', user?.email]].map(([k, v]) => (
            <tr key={k}><td style={{ padding: '0.375rem 1.5rem 0.375rem 0', color: '#666', whiteSpace: 'nowrap' }}>{k}</td><td style={{ padding: '0.375rem 0', fontWeight: 500 }}>{v || '-'}</td></tr>
          ))}
        </tbody></table>

        {profile && (
          <>
            <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Data Prajurit</h4>
            <table><tbody>
              {[['Pangkat', profile.pangkat], ['Satuan', profile.satuan], ['Jabatan', profile.jabatan]].map(([k, v]) => (
                <tr key={k}><td style={{ padding: '0.375rem 1.5rem 0.375rem 0', color: '#666', whiteSpace: 'nowrap' }}>{k}</td><td style={{ padding: '0.375rem 0', fontWeight: 500 }}>{v || '-'}</td></tr>
              ))}
            </tbody></table>
          </>
        )}
      </div>

      {/* Change Password */}
      <div style={cardStyle}>
        <h4 style={{ margin: '0 0 1.25rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>🔒 Ganti Password</h4>
        <form onSubmit={handleChangePassword} style={{ maxWidth: 360 }}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Password Saat Ini *</label>
            <input style={{ ...inputStyle, borderColor: pwErrors.oldPassword ? '#c62828' : '#ccc' }} type="password" value={pwForm.oldPassword} onChange={(e) => setPwForm(f => ({ ...f, oldPassword: e.target.value }))} placeholder="Password saat ini" />
            {pwErrors.oldPassword && <div style={{ color: '#c62828', fontSize: '0.8rem', marginTop: 4 }}>{pwErrors.oldPassword}</div>}
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Password Baru *</label>
            <input style={{ ...inputStyle, borderColor: pwErrors.newPassword ? '#c62828' : '#ccc' }} type="password" value={pwForm.newPassword} onChange={(e) => setPwForm(f => ({ ...f, newPassword: e.target.value }))} placeholder="Minimal 8 karakter" />
            {pwErrors.newPassword && <div style={{ color: '#c62828', fontSize: '0.8rem', marginTop: 4 }}>{pwErrors.newPassword}</div>}
          </div>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={labelStyle}>Konfirmasi Password Baru *</label>
            <input style={{ ...inputStyle, borderColor: pwErrors.confirmPassword ? '#c62828' : '#ccc' }} type="password" value={pwForm.confirmPassword} onChange={(e) => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))} placeholder="Ulangi password baru" />
            {pwErrors.confirmPassword && <div style={{ color: '#c62828', fontSize: '0.8rem', marginTop: 4 }}>{pwErrors.confirmPassword}</div>}
          </div>
          <button
            type="submit"
            disabled={pwLoading}
            style={{ background: '#1a237e', color: '#fff', border: 'none', padding: '0.625rem 1.5rem', borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', opacity: pwLoading ? 0.7 : 1 }}
          >
            {pwLoading ? 'Menyimpan...' : 'Simpan Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

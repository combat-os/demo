import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { login } from '../../services/auth.service.js';
import { useAuth } from '../../store/auth.store.jsx';

const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174';

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a237e' },
  card: { background: '#fff', borderRadius: 8, padding: '2.5rem', width: '100%', maxWidth: 400, boxShadow: '0 4px 24px rgba(0,0,0,0.2)' },
  title: { textAlign: 'center', marginBottom: '0.5rem', color: '#1a237e', fontSize: '1.75rem' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: '2rem', fontSize: '0.875rem' },
  label: { display: 'block', marginBottom: '0.375rem', fontWeight: 500, fontSize: '0.875rem' },
  input: { width: '100%', padding: '0.625rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '1rem', boxSizing: 'border-box' },
  group: { marginBottom: '1.25rem' },
  button: { width: '100%', padding: '0.75rem', background: '#1a237e', color: '#fff', border: 'none', borderRadius: 4, fontSize: '1rem', fontWeight: 600, cursor: 'pointer', marginTop: '0.5rem' },
  error: { color: '#c62828', background: '#ffebee', padding: '0.625rem', borderRadius: 4, marginBottom: '1rem', fontSize: '0.875rem' },
  adminLink: { display: 'block', textAlign: 'center', marginTop: '1.5rem', color: '#1a237e', fontSize: '0.8125rem', textDecoration: 'none', borderTop: '1px solid #e0e0e0', paddingTop: '1rem' },
};

export default function LoginPage() {
  const [nrp, setNrp] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const blockedMsg = searchParams.get('blocked') === 'admin'
    ? 'Akun admin tidak dapat mengakses portal prajurit. Gunakan Portal Admin.'
    : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nrp || !password) { setError('NRP dan password wajib diisi'); return; }
    setLoading(true);
    setError('');
    try {
      const data = await login(nrp, password);
      if (data.user.role === 'ADMIN') {
        setError('Akun admin tidak dapat masuk di sini. Gunakan portal Admin.');
        setLoading(false);
        return;
      }
      loginUser(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>⚔️ COMBAT</h1>
        <p style={styles.subtitle}>Sistem Absensi Keluar & Kembali Satuan TNI</p>
        {(error || blockedMsg) && <div style={styles.error}>{error || blockedMsg}</div>}
        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label style={styles.label}>NRP</label>
            <input style={styles.input} type="text" value={nrp} onChange={(e) => setNrp(e.target.value)} placeholder="Masukkan NRP" autoFocus />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Masukkan password" />
          </div>
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
        <a href={`${ADMIN_URL}/login`} style={styles.adminLink}>
          Portal Admin →
        </a>
      </div>
    </div>
  );
}

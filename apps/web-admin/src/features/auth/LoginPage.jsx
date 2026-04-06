import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../services/auth.service.js';
import { useAuth } from '../../store/auth.store.jsx';

const USER_URL = import.meta.env.VITE_USER_URL || 'http://localhost:5173';

export default function LoginPage() {
  const [nrp, setNrp] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nrp || !password) { setError('NRP dan password wajib diisi'); return; }
    setLoading(true);
    setError('');
    try {
      const data = await login(nrp, password);
      if (data.user.role !== 'ADMIN') {
        setError('Akses ditolak. Hanya admin yang dapat masuk.');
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
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a237e' }}>
      <div style={{ background: '#fff', borderRadius: 8, padding: '2.5rem', width: '100%', maxWidth: 400, boxShadow: '0 4px 24px rgba(0,0,0,0.2)' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '0.5rem', color: '#1a237e' }}>⚔️ COMBAT</h1>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '2rem', fontSize: '0.875rem' }}>Admin Panel - Sistem Absensi TNI</p>
        {error && <div style={{ padding: '0.75rem', background: '#ffebee', color: '#c62828', borderRadius: 4, marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.875rem' }}>NRP Admin</label>
            <input style={{ width: '100%', padding: '0.625rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '1rem', boxSizing: 'border-box' }} type="text" value={nrp} onChange={(e) => setNrp(e.target.value)} placeholder="Masukkan NRP admin" autoFocus />
          </div>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.875rem' }}>Password</label>
            <input style={{ width: '100%', padding: '0.625rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '1rem', boxSizing: 'border-box' }} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Masukkan password" />
          </div>
          <button style={{ width: '100%', padding: '0.75rem', background: '#1a237e', color: '#fff', border: 'none', borderRadius: 4, fontSize: '1rem', fontWeight: 600, cursor: 'pointer' }} type="submit" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk sebagai Admin'}
          </button>
        </form>
        <a href={`${USER_URL}/login`} style={{ display: 'block', textAlign: 'center', marginTop: '1.5rem', color: '#1a237e', fontSize: '0.8125rem', textDecoration: 'none', borderTop: '1px solid #e0e0e0', paddingTop: '1rem' }}>
          Login sebagai Prajurit →
        </a>
      </div>
    </div>
  );
}

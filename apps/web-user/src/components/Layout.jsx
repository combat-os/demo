import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/auth.store.jsx';
import { logout } from '../services/auth.service.js';

const navStyle = { background: '#1a237e', color: '#fff', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56 };
const linkStyle = { color: '#fff', padding: '0 0.75rem', fontWeight: 500, textDecoration: 'none' };
const mainStyle = { maxWidth: 960, margin: '2rem auto', padding: '0 1rem' };

export default function Layout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try { await logout(); } catch {}
    logoutUser();
    navigate('/login');
  };

  return (
    <>
      <nav style={navStyle}>
        <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>⚔️ COMBAT</span>
        <div>
          <Link to="/" style={{ ...linkStyle, opacity: location.pathname === '/' ? 1 : 0.75 }}>Dashboard</Link>
          <Link to="/riwayat" style={{ ...linkStyle, opacity: location.pathname === '/riwayat' ? 1 : 0.75 }}>Riwayat</Link>
          <Link to="/profil" style={{ ...linkStyle, opacity: location.pathname === '/profil' ? 1 : 0.75 }}>Profil</Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.875rem' }}>{user?.nama}</span>
          <button onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', padding: '0.375rem 0.875rem', borderRadius: 4, cursor: 'pointer' }}>Keluar</button>
        </div>
      </nav>
      <main style={mainStyle}>
        <Outlet />
      </main>
    </>
  );
}

import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/auth.store.jsx';
import { logout } from '../services/auth.service.js';

const sidebarStyle = { width: 220, background: '#1a237e', minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '1rem 0', position: 'fixed', top: 0, left: 0 };
const contentStyle = { marginLeft: 220, padding: '1.5rem', minHeight: '100vh' };
const linkStyle = (active) => ({ display: 'block', padding: '0.75rem 1.5rem', color: active ? '#fff' : 'rgba(255,255,255,0.7)', background: active ? 'rgba(255,255,255,0.15)' : 'none', textDecoration: 'none', fontSize: '0.9rem', fontWeight: active ? 600 : 400, borderLeft: active ? '3px solid #fff' : '3px solid transparent' });

export default function Layout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try { await logout(); } catch {}
    logoutUser();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: '📊 Dashboard' },
    { path: '/absensi', label: '📋 Absensi' },
    { path: '/prajurit', label: '🪖 Prajurit' },
    { path: '/users', label: '👤 Users' },
    { path: '/analytics', label: '📈 Analitik' },
  ];

  return (
    <div style={{ display: 'flex' }}>
      <aside style={sidebarStyle}>
        <div style={{ padding: '1rem 1.5rem 1.5rem', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
          <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>⚔️ COMBAT</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Admin Panel</div>
        </div>
        <nav style={{ flex: 1, paddingTop: '0.5rem' }}>
          {navItems.map(item => (
            <Link key={item.path} to={item.path} style={linkStyle(location.pathname === item.path)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{user?.nama}</div>
          <button onClick={handleLogout} style={{ width: '100%', background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', padding: '0.5rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.875rem' }}>Keluar</button>
        </div>
      </aside>
      <main style={contentStyle}>
        <Outlet />
      </main>
    </div>
  );
}

import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from '../store/auth.store.jsx';
import { logout } from '../services/auth.service.js';

const linkStyle = (active) => ({
  display: 'block',
  padding: '0.75rem 1.5rem',
  color: active ? '#fff' : 'rgba(255,255,255,0.7)',
  background: active ? 'rgba(255,255,255,0.15)' : 'none',
  textDecoration: 'none',
  fontSize: '0.9rem',
  fontWeight: active ? 600 : 400,
  borderLeft: active ? '3px solid #fff' : '3px solid transparent',
  whiteSpace: 'nowrap',
});

const navItems = [
  { path: '/', label: '📊 Dashboard' },
  { path: '/absensi', label: '📋 Absensi' },
  { path: '/prajurit', label: '🪖 Prajurit' },
  { path: '/users', label: '👤 Users' },
  { path: '/analytics', label: '📈 Analitik' },
];

export default function Layout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try { await logout(); } catch {}
    logoutUser();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 998 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: 220,
        background: '#1a237e',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '1rem 0',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 999,
        transform: sidebarOpen ? 'translateX(0)' : undefined,
        transition: 'transform 0.25s ease',
      }}
        className="sidebar"
      >
        <div style={{ padding: '1rem 1.5rem 1.5rem', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>⚔️ COMBAT</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Admin Panel</div>
          </div>
          <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem', display: 'none' }} className="sidebar-close">✕</button>
        </div>
        <nav style={{ flex: 1, paddingTop: '0.5rem' }}>
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              style={linkStyle(location.pathname === item.path)}
              onClick={() => setSidebarOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem', marginBottom: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.nama}</div>
          <button onClick={handleLogout} style={{ width: '100%', background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', padding: '0.5rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.875rem' }}>Keluar</button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 52, background: '#1a237e', display: 'none', alignItems: 'center', padding: '0 1rem', zIndex: 997, gap: '1rem' }} className="mobile-topbar">
        <button onClick={() => setSidebarOpen(true)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.5rem', lineHeight: 1 }}>☰</button>
        <span style={{ color: '#fff', fontWeight: 700 }}>⚔️ COMBAT</span>
      </div>

      {/* Main content */}
      <main style={{ marginLeft: 220, padding: '1.5rem', minHeight: '100vh', flex: 1 }} className="main-content">
        <style>{`
          @media (max-width: 768px) {
            .sidebar { transform: translateX(-100%) !important; }
            .sidebar.open { transform: translateX(0) !important; }
            .sidebar-close { display: block !important; }
            .mobile-topbar { display: flex !important; }
            .main-content { margin-left: 0 !important; padding-top: 68px !important; }
          }
        `}</style>
        <Outlet />
      </main>
    </div>
  );
}

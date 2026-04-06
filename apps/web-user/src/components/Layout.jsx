import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from '../store/auth.store.jsx';
import { logout } from '../services/auth.service.js';

export default function Layout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try { await logout(); } catch {}
    logoutUser();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/riwayat', label: 'Riwayat' },
    { path: '/profil', label: 'Profil' },
  ];

  const linkStyle = (active) => ({
    color: '#fff',
    padding: '0 0.75rem',
    fontWeight: active ? 700 : 500,
    textDecoration: 'none',
    opacity: active ? 1 : 0.8,
    borderBottom: active ? '2px solid #fff' : '2px solid transparent',
    paddingBottom: 2,
  });

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <nav style={{ background: '#1a237e', color: '#fff', padding: '0 1.5rem', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>⚔️ COMBAT</span>

        {/* Desktop nav */}
        <div className="nav-desktop" style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          {navItems.map(item => (
            <Link key={item.path} to={item.path} style={linkStyle(location.pathname === item.path)}>{item.label}</Link>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className="nav-desktop" style={{ fontSize: '0.875rem' }}>{user?.nama}</span>
          <button onClick={handleLogout} className="nav-desktop" style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', padding: '0.375rem 0.875rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.875rem' }}>Keluar</button>
          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="nav-mobile"
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.5rem', lineHeight: 1, display: 'none' }}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="nav-mobile" style={{ display: 'none', background: '#1a237e', borderTop: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 0', zIndex: 99, position: 'relative' }}>
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              style={{ display: 'block', padding: '0.75rem 1.5rem', color: location.pathname === item.path ? '#fff' : 'rgba(255,255,255,0.8)', fontWeight: location.pathname === item.path ? 600 : 400, textDecoration: 'none', background: location.pathname === item.path ? 'rgba(255,255,255,0.1)' : 'none' }}
            >
              {item.label}
            </Link>
          ))}
          <div style={{ padding: '0.75rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.15)', marginTop: '0.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>{user?.nama}</span>
            <button onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', padding: '0.375rem 0.875rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.875rem' }}>Keluar</button>
          </div>
        </div>
      )}

      <main style={{ maxWidth: 960, margin: '2rem auto', padding: '0 1rem' }}>
        <style>{`
          @media (min-width: 641px) {
            .nav-mobile { display: none; }
          }
          @media (max-width: 640px) {
            .nav-desktop { display: none; }
            .nav-mobile { display: block; }
          }
        `}</style>
        <Outlet />
      </main>
    </>
  );
}

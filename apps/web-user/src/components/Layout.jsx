import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import {
  ShieldCheckIcon,
  Squares2X2Icon,
  ClipboardDocumentListIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../store/auth.store.jsx';
import { logout } from '../services/auth.service.js';

const navItems = [
  { path: '/',        label: 'Dashboard', Icon: Squares2X2Icon },
  { path: '/riwayat', label: 'Riwayat',   Icon: ClipboardDocumentListIcon },
  { path: '/profil',  label: 'Profil',    Icon: UserCircleIcon },
];

export default function Layout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close mobile menu on navigation
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    try { await logout(); } catch { /* ignore */ }
    logoutUser();
    navigate('/login');
  };

  const initials = user?.nama
    ? user.nama.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
    : 'P';

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />

      {/* ── Top Navbar ── */}
      <header className="bg-mil-900 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <ShieldCheckIcon className="h-6 w-6 text-khaki-300" />
            <span className="font-bold text-sm tracking-wide">COMBAT</span>
          </div>

          {/* Desktop nav */}
          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map(({ path, label, Icon }) => {
              const active = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={[
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                    active
                      ? 'bg-khaki-500/20 text-khaki-200 border-b-2 border-khaki-400'
                      : 'text-white/70 hover:text-white hover:bg-white/10',
                  ].join(' ')}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop user + logout */}
          <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-khaki-500 flex items-center justify-center text-white font-bold text-xs">
                {initials}
              </div>
              <span className="text-sm text-white/80 max-w-[120px] truncate">{user?.nama}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-white/70 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-all"
              aria-label="Keluar"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4" />
              Keluar
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="sm:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {menuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile dropdown menu */}
        {menuOpen && (
          <div className="sm:hidden bg-mil-800 border-t border-white/10">
            <nav className="py-1 space-y-0.5 px-3">
              {navItems.map(({ path, label, Icon }) => {
                const active = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    className={[
                      'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      active ? 'bg-khaki-500/20 text-khaki-200' : 'text-white/70 hover:text-white hover:bg-white/10',
                    ].join(' ')}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-khaki-500 flex items-center justify-center text-white font-bold text-xs">{initials}</div>
                <span className="text-sm text-white/70 truncate max-w-[160px]">{user?.nama}</span>
              </div>
              <button onClick={handleLogout} className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-all">
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                Keluar
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ── Main content ── */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </>
  );
}

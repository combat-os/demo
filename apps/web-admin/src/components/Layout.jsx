import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import {
  Squares2X2Icon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  UsersIcon,
  ChartBarIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  ShieldCheckIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../store/auth.store.jsx';
import { logout } from '../services/auth.service.js';

const navItems = [
  { path: '/',          label: 'Dashboard',  Icon: Squares2X2Icon },
  { path: '/absensi',   label: 'Absensi',    Icon: ClipboardDocumentListIcon },
  { path: '/prajurit',  label: 'Prajurit',   Icon: UserGroupIcon },
  { path: '/users',     label: 'Users',      Icon: UsersIcon },
  { path: '/analytics', label: 'Analitik',   Icon: ChartBarIcon },
];

export default function Layout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try { await logout(); } catch { /* ignore */ }
    logoutUser();
    navigate('/login');
  };

  // Compute initials for avatar
  const initials = user?.nama
    ? user.nama.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
    : 'A';

  return (
    <div className="flex min-h-screen bg-stone-100">
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />

      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={[
          'fixed top-0 left-0 h-full w-64 flex flex-col z-50',
          'bg-mil-900 text-white',
          'transition-transform duration-300 ease-in-out',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0',
        ].join(' ')}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <ShieldCheckIcon className="h-7 w-7 text-khaki-300 flex-shrink-0" />
            <div>
              <div className="font-bold text-base leading-tight tracking-wide">COMBAT</div>
              <div className="text-[10px] text-white/50 tracking-widest uppercase">Admin Panel</div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded hover:bg-white/10 transition-colors"
            aria-label="Tutup sidebar"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-3">
          {navItems.map(({ path, label, Icon }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setSidebarOpen(false)}
                className={[
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                  'transition-all duration-150 group',
                  active
                    ? 'bg-khaki-500/20 text-khaki-200 border-l-[3px] border-khaki-400 pl-[calc(0.75rem-3px)]'
                    : 'text-white/70 hover:bg-white/10 hover:text-white',
                ].join(' ')}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className={`h-5 w-5 flex-shrink-0 ${active ? 'text-khaki-300' : 'text-white/50 group-hover:text-white/80'}`} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User info + logout */}
        <div className="px-3 pb-4 border-t border-white/10 pt-3">
          <div className="flex items-center gap-2.5 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-khaki-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{user?.nama}</div>
              <div className="text-[10px] text-white/40 uppercase tracking-wide">Administrator</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium text-white/70 hover:text-white hover:bg-red-800/60 transition-all duration-150"
          >
            <ArrowRightOnRectangleIcon className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* ── Mobile top bar ── */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-mil-900 flex items-center justify-between px-4 z-30 shadow-md">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Buka menu"
        >
          <Bars3Icon className="h-6 w-6 text-white" />
        </button>
        <div className="flex items-center gap-2">
          <ShieldCheckIcon className="h-5 w-5 text-khaki-300" />
          <span className="text-white font-bold tracking-wide text-sm">COMBAT</span>
        </div>
        <button className="p-2" aria-label="Profil">
          <UserCircleIcon className="h-6 w-6 text-white/70" />
        </button>
      </header>

      {/* ── Main content ── */}
      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="pt-14 lg:pt-0">
          {/* Page top bar */}
          <div className="hidden lg:flex items-center justify-between h-14 px-6 bg-white border-b border-stone-200 sticky top-0 z-20 shadow-sm">
            <div className="text-sm text-stone-500 font-medium">
              {navItems.find((n) => n.path === location.pathname)?.label ?? 'COMBAT'}
            </div>
            <div className="flex items-center gap-2 text-sm text-stone-600">
              <UserCircleIcon className="h-5 w-5 text-stone-400" />
              <span>{user?.nama}</span>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}

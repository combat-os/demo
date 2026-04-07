import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheckIcon,
  IdentificationIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import { login } from '../../services/auth.service.js';
import { useAuth } from '../../store/auth.store.jsx';

const USER_URL = import.meta.env.VITE_USER_URL || 'http://localhost:5173';

export default function LoginPage() {
  const [nrp, setNrp] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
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
      setError(err.response?.data?.message || 'Login gagal. Periksa NRP dan password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mil-950 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-khaki-500/30 to-transparent" />
        <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-gradient-to-tr from-mil-700/20 to-transparent" />
      </div>

      {/* Login card */}
      <div className="relative z-10 w-full max-w-sm mx-4">
        {/* Logo area */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-khaki-500/20 border border-khaki-500/30 mb-4">
            <ShieldCheckIcon className="h-8 w-8 text-khaki-300" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">COMBAT</h1>
          <p className="text-white/50 text-sm mt-1">Admin Panel · Sistem Absensi TNI</p>
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl shadow-modal p-8">
          {/* Error alert */}
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-5 text-sm">
              <ExclamationCircleIcon className="h-5 w-5 flex-shrink-0 text-red-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* NRP field */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                NRP Admin
              </label>
              <div className="relative">
                <IdentificationIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400 pointer-events-none" />
                <input
                  type="text"
                  value={nrp}
                  onChange={(e) => setNrp(e.target.value)}
                  placeholder="Masukkan NRP admin"
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg text-sm text-stone-800 placeholder-stone-400 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all"
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400 pointer-events-none" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full pl-10 pr-10 py-2.5 border border-stone-300 rounded-lg text-sm text-stone-800 placeholder-stone-400 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                  aria-label={showPw ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPw ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-mil-700 hover:bg-mil-600 active:bg-mil-800 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2 focus:outline-none focus:ring-2 focus:ring-mil-500 focus:ring-offset-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Memproses...
                </>
              ) : (
                'Masuk sebagai Admin'
              )}
            </button>
          </form>

          {/* Link to user portal */}
          <div className="mt-6 pt-5 border-t border-stone-100 text-center">
            <a
              href={`${USER_URL}/login`}
              className="text-xs text-stone-500 hover:text-mil-600 transition-colors"
            >
              Portal Prajurit →
            </a>
          </div>
        </div>

        <p className="text-center text-white/25 text-xs mt-6">
          &copy; {new Date().getFullYear()} COMBAT · Sistem Absensi TNI
        </p>
      </div>
    </div>
  );
}

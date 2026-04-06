import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/auth.store.jsx';

export default function ProtectedRoute({ allowedRole }) {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Memuat...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRole && user?.role !== allowedRole) return <Navigate to="/login" replace />;
  return <Outlet />;
}

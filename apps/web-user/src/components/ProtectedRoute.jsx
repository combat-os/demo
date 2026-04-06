import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/auth.store.jsx';

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Memuat...</div>;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

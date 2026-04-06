import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/auth.store.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import DashboardPage from './features/dashboard/DashboardPage.jsx';
import PrajuritPage from './features/prajurit/PrajuritPage.jsx';
import UsersPage from './features/users/UsersPage.jsx';
import AbsensiPage from './features/analytics/AbsensiPage.jsx';
import AnalyticsPage from './features/analytics/AnalyticsPage.jsx';
import Layout from './components/Layout.jsx';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute allowedRole="ADMIN" />}>
              <Route element={<Layout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/prajurit" element={<PrajuritPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/absensi" element={<AbsensiPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

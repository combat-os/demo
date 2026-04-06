const API_BASE = '/api/v1';

const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE}/auth/login`,
    LOGOUT: `${API_BASE}/auth/logout`,
    REFRESH: `${API_BASE}/auth/refresh`,
    ME: `${API_BASE}/auth/me`,
  },
  USERS: {
    BASE: `${API_BASE}/users`,
    BY_ID: (id) => `${API_BASE}/users/${id}`,
    CHANGE_PASSWORD: `${API_BASE}/users/change-password`,
  },
  PRAJURIT: {
    BASE: `${API_BASE}/prajurit`,
    ME: `${API_BASE}/prajurit/me`,
    BY_ID: (id) => `${API_BASE}/prajurit/${id}`,
    ABSENSI_KELUAR: `${API_BASE}/prajurit/absensi/keluar`,
    ABSENSI_KEMBALI: `${API_BASE}/prajurit/absensi/kembali`,
    RIWAYAT: `${API_BASE}/prajurit/absensi/riwayat`,
  },
  ADMIN: {
    DASHBOARD: `${API_BASE}/admin/dashboard`,
    ABSENSI: `${API_BASE}/admin/absensi`,
    ANALYTICS: `${API_BASE}/admin/analytics`,
  },
};

module.exports = { API_ENDPOINTS, API_BASE };

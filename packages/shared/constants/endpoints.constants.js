const API_BASE = '/api/v1';

const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE}/auth/login`,
    LOGOUT: `${API_BASE}/auth/logout`,
    REFRESH: `${API_BASE}/auth/refresh`,
    ME: `${API_BASE}/auth/me`,
    FORGOT_PASSWORD: `${API_BASE}/auth/forgot-password`,
    RESET_PASSWORD: `${API_BASE}/auth/reset-password`,
  },
  USERS: {
    BASE: `${API_BASE}/users`,
    BY_ID: (id) => `${API_BASE}/users/${id}`,
    RESTORE: (id) => `${API_BASE}/users/${id}/restore`,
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

const ROLES = {
  PRAJURIT: 'PRAJURIT',
  ADMIN: 'ADMIN',
};

const STATUS_ABSENSI = {
  KELUAR: 'KELUAR',
  KEMBALI: 'KEMBALI',
};

const VALIDATION_MESSAGES = {
  NRP_REQUIRED: 'NRP wajib diisi',
  NRP_INVALID: 'NRP harus berupa 8-15 digit angka',
  PASSWORD_MIN: 'Password minimal 8 karakter',
  EMAIL_INVALID: 'Format email tidak valid',
  REQUIRED: 'Field ini wajib diisi',
};

module.exports = { API_ENDPOINTS, API_BASE, ROLES, STATUS_ABSENSI, VALIDATION_MESSAGES };

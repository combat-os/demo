const ERROR_CODES = {
  // Auth errors
  INVALID_CREDENTIALS: { code: 'INVALID_CREDENTIALS', statusCode: 401, message: 'NRP atau password salah' },
  UNAUTHORIZED: { code: 'UNAUTHORIZED', statusCode: 401, message: 'Autentikasi diperlukan' },
  FORBIDDEN: { code: 'FORBIDDEN', statusCode: 403, message: 'Akses tidak diizinkan' },
  TOKEN_EXPIRED: { code: 'TOKEN_EXPIRED', statusCode: 401, message: 'Token sudah kadaluarsa' },
  TOKEN_INVALID: { code: 'TOKEN_INVALID', statusCode: 401, message: 'Token tidak valid' },
  REFRESH_TOKEN_INVALID: { code: 'REFRESH_TOKEN_INVALID', statusCode: 401, message: 'Refresh token tidak valid' },
  RESET_TOKEN_INVALID: { code: 'RESET_TOKEN_INVALID', statusCode: 400, message: 'Token reset password tidak valid atau sudah kadaluarsa' },

  // User errors
  USER_NOT_FOUND: { code: 'USER_NOT_FOUND', statusCode: 404, message: 'User tidak ditemukan' },
  USER_ALREADY_EXISTS: { code: 'USER_ALREADY_EXISTS', statusCode: 409, message: 'User sudah terdaftar' },
  EMAIL_ALREADY_EXISTS: { code: 'EMAIL_ALREADY_EXISTS', statusCode: 409, message: 'Email sudah digunakan' },
  NRP_ALREADY_EXISTS: { code: 'NRP_ALREADY_EXISTS', statusCode: 409, message: 'NRP sudah terdaftar' },
  USER_INACTIVE: { code: 'USER_INACTIVE', statusCode: 403, message: 'Akun tidak aktif' },

  // Prajurit errors
  PRAJURIT_NOT_FOUND: { code: 'PRAJURIT_NOT_FOUND', statusCode: 404, message: 'Data prajurit tidak ditemukan' },
  PRAJURIT_ALREADY_EXISTS: { code: 'PRAJURIT_ALREADY_EXISTS', statusCode: 409, message: 'Data prajurit sudah ada' },

  // Absensi errors
  ABSENSI_NOT_FOUND: { code: 'ABSENSI_NOT_FOUND', statusCode: 404, message: 'Data absensi tidak ditemukan' },
  ABSENSI_ALREADY_KELUAR: { code: 'ABSENSI_ALREADY_KELUAR', statusCode: 400, message: 'Prajurit sudah dalam status keluar' },
  ABSENSI_NOT_KELUAR: { code: 'ABSENSI_NOT_KELUAR', statusCode: 400, message: 'Prajurit belum keluar' },

  // Validation errors
  VALIDATION_ERROR: { code: 'VALIDATION_ERROR', statusCode: 422, message: 'Data tidak valid' },

  // Server errors
  INTERNAL_SERVER_ERROR: { code: 'INTERNAL_SERVER_ERROR', statusCode: 500, message: 'Terjadi kesalahan pada server' },
  NOT_FOUND: { code: 'NOT_FOUND', statusCode: 404, message: 'Resource tidak ditemukan' },
  BAD_REQUEST: { code: 'BAD_REQUEST', statusCode: 400, message: 'Request tidak valid' },

  // Rate limit
  RATE_LIMIT_EXCEEDED: { code: 'RATE_LIMIT_EXCEEDED', statusCode: 429, message: 'Terlalu banyak percobaan, coba lagi nanti' },
};

module.exports = ERROR_CODES;

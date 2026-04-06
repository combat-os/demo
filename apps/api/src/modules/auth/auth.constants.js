const TOKEN_TYPES = {
  ACCESS: 'access',
  REFRESH: 'refresh',
};

const CACHE_KEYS = {
  BLACKLISTED_TOKEN: (token) => `blacklist:${token}`,
  USER_SESSION: (userId) => `session:${userId}`,
  RESET_PASSWORD_TOKEN: (token) => `reset_password:${token}`,
};

module.exports = { TOKEN_TYPES, CACHE_KEYS };

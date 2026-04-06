const rateLimit = require('express-rate-limit');
const env = require('../config/env.config');

const parseWindowMs = (windowStr) => {
  const match = windowStr.match(/^(\d+)([smhd])$/);
  if (!match) return 15 * 60 * 1000;
  const [, value, unit] = match;
  const multipliers = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return parseInt(value, 10) * multipliers[unit];
};

const loginLimiter = rateLimit({
  windowMs: parseWindowMs(env.RATE_LIMIT_LOGIN_WINDOW),
  max: env.RATE_LIMIT_LOGIN_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Terlalu banyak percobaan login, coba lagi nanti',
      code: 'RATE_LIMIT_EXCEEDED',
    });
  },
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

const refreshTokenLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Terlalu banyak permintaan refresh token, coba lagi nanti',
      code: 'RATE_LIMIT_EXCEEDED',
    });
  },
});

const changePasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Terlalu banyak percobaan ganti password, coba lagi dalam 1 jam',
      code: 'RATE_LIMIT_EXCEEDED',
    });
  },
});

module.exports = { loginLimiter, generalLimiter, refreshTokenLimiter, changePasswordLimiter };

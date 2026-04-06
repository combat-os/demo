require('dotenv').config();

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 3000,
  APP_NAME: process.env.APP_NAME || 'COMBAT',
  APP_URL: process.env.APP_URL || 'http://localhost:3000',

  DATABASE_URL: process.env.DATABASE_URL,

  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  REDIS_HOST: process.env.REDIS_HOST || 'localhost',
  REDIS_PORT: parseInt(process.env.REDIS_PORT, 10) || 6379,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD || '',

  JWT_SECRET: process.env.JWT_SECRET || 'default-secret-change-in-production',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-in-production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
  SMTP_PORT: parseInt(process.env.SMTP_PORT, 10) || 587,
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASSWORD: process.env.SMTP_PASSWORD || '',
  EMAIL_FROM: process.env.EMAIL_FROM || 'noreply@combat.mil.id',

  STORAGE_TYPE: process.env.STORAGE_TYPE || 'local',
  UPLOAD_DIR: process.env.UPLOAD_DIR || 'uploads',
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE, 10) || 5242880,

  WEB_USER_URL: process.env.WEB_USER_URL || 'http://localhost:5173',
  WEB_ADMIN_URL: process.env.WEB_ADMIN_URL || 'http://localhost:5174',

  RATE_LIMIT_LOGIN_MAX: parseInt(process.env.RATE_LIMIT_LOGIN_MAX, 10) || 5,
  RATE_LIMIT_LOGIN_WINDOW: process.env.RATE_LIMIT_LOGIN_WINDOW || '15m',

  BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS, 10) || 10,

  LOG_LEVEL: process.env.LOG_LEVEL || 'debug',
  LOG_DIR: process.env.LOG_DIR || 'logs',

  ENABLE_SWAGGER: process.env.ENABLE_SWAGGER !== 'false',
  ENABLE_SEEDER: process.env.ENABLE_SEEDER !== 'false',
};

// DATABASE_URL is required in all environments — without it the server cannot run
if (!process.env.DATABASE_URL) {
  console.error('[env] FATAL: DATABASE_URL is required but is not set');
  process.exit(1);
}

// Validate required secrets in production
if (env.NODE_ENV === 'production') {
  const required = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DATABASE_URL'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[env] FATAL: Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (process.env.JWT_SECRET === 'default-secret-change-in-production') {
    console.error('[env] FATAL: JWT_SECRET must be changed from default value in production');
    process.exit(1);
  }
}

module.exports = env;

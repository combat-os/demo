const env = require('./env.config');

const corsOptions = {
  origin: [env.WEB_USER_URL, env.WEB_ADMIN_URL],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

const helmetOptions = {
  contentSecurityPolicy: env.NODE_ENV === 'production',
  crossOriginEmbedderPolicy: env.NODE_ENV === 'production',
};

module.exports = { corsOptions, helmetOptions };

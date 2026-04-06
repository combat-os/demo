const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const path = require('path');

const { corsOptions, helmetOptions } = require('./config/security.config');
const { responseMiddleware } = require('./core/response/response.util');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');
const { generalLimiter } = require('./middleware/rate-limit.middleware');
const { requestIdMiddleware } = require('./middleware/request-id.middleware');
const env = require('./config/env.config');
const logger = require('./config/logger.config');
const swaggerSpec = require('./docs/swagger');

// Routes
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');
const prajuritRoutes = require('./modules/prajurit/prajurit.routes');
const adminRoutes = require('./modules/admin/admin.routes');

const app = express();

// Request ID
app.use(requestIdMiddleware);

// Security middleware
app.use(helmet(helmetOptions));
app.use(cors(corsOptions));

// Body parsing (limit reduced to 1mb to prevent large-payload attacks)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Compression
app.use(compression());

// Logging with request ID and response time
morgan.token('reqid', (req) => req.id || '-');
morgan.token('response-time-ms', (req, res) => {
  const rt = res.getHeader('X-Response-Time');
  return rt ? `${rt}ms` : '-';
});

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`, {
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      responseTime: duration,
    });
  });
  next();
});

app.use(morgan('combined', {
  stream: { write: () => {} }, // handled by custom logger above
  skip: (req) => req.url === '/health',
}));

// Rate limiting
app.use(generalLimiter);

// Response helpers
app.use(responseMiddleware);

// Static files for uploads
app.use('/uploads', express.static(path.resolve(env.UPLOAD_DIR)));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date(), app: env.APP_NAME });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/prajurit', prajuritRoutes);
app.use('/api/v1/admin', adminRoutes);

// Swagger
if (env.ENABLE_SWAGGER) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  logger.info(`Swagger available at ${env.APP_URL}/api-docs`);
}

// 404 & Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

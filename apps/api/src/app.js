const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const { corsOptions, helmetOptions } = require('./config/security.config');
const { responseMiddleware } = require('./core/response/response.util');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');
const { generalLimiter } = require('./middleware/rate-limit.middleware');
const env = require('./config/env.config');
const logger = require('./config/logger.config');
const swaggerSpec = require('./docs/swagger');

// Routes
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');
const prajuritRoutes = require('./modules/prajurit/prajurit.routes');
const adminRoutes = require('./modules/admin/admin.routes');

const app = express();

// Security middleware
app.use(helmet(helmetOptions));
app.use(cors(corsOptions));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Compression
app.use(compression());

// Logging
app.use(morgan('combined', {
  stream: { write: (msg) => logger.info(msg.trim()) },
  skip: (req) => req.url === '/health',
}));

// Rate limiting
app.use(generalLimiter);

// Response helpers
app.use(responseMiddleware);

// Static files
app.use('/uploads', express.static('uploads'));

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

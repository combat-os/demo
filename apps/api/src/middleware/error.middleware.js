const AppError = require('../core/errors/app-error');
const logger = require('../config/logger.config');
const env = require('../config/env.config');

const errorHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    logger.warn(`[${err.code}] ${err.message} - ${req.method} ${req.path}`);
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
    });
  }

  logger.error(`Unhandled error: ${err.message}`, { stack: err.stack });

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: env.NODE_ENV === 'production' ? 'Terjadi kesalahan pada server' : err.message,
    code: 'INTERNAL_SERVER_ERROR',
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} tidak ditemukan`,
    code: 'NOT_FOUND',
  });
};

module.exports = { errorHandler, notFoundHandler };

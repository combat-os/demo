const winston = require('winston');
const path = require('path');
const env = require('./env.config');

const textFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack, requestId, responseTime }) => {
    const rid = requestId ? ` [${requestId}]` : '';
    const rt = responseTime !== undefined ? ` (${responseTime}ms)` : '';
    return stack
      ? `[${timestamp}]${rid} ${level.toUpperCase()}: ${message}${rt}\n${stack}`
      : `[${timestamp}]${rid} ${level.toUpperCase()}: ${message}${rt}`;
  })
);

const jsonFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const transports = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      textFormat
    ),
  }),
];

if (env.NODE_ENV === 'production') {
  transports.push(
    new winston.transports.File({
      filename: path.join(env.LOG_DIR, 'error.log'),
      level: 'error',
      format: jsonFormat,
    }),
    new winston.transports.File({
      filename: path.join(env.LOG_DIR, 'combined.log'),
      format: jsonFormat,
    })
  );
}

const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: textFormat,
  transports,
});

module.exports = logger;

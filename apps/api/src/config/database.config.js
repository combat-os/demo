const { PrismaClient } = require('@prisma/client');
const logger = require('./logger.config');

if (!process.env.DATABASE_URL) {
  logger.error('[database] FATAL: DATABASE_URL environment variable is not set. Cannot connect to database.');
  process.exit(1);
}

const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'warn' },
  ],
});

if (process.env.NODE_ENV === 'development') {
  prisma.$on('query', (e) => {
    logger.debug(`Query: ${e.query} | Params: ${e.params} | Duration: ${e.duration}ms`);
  });
}

prisma.$on('error', (e) => {
  logger.error(`Prisma error: ${e.message}`);
});

module.exports = prisma;

const app = require('./app');
const env = require('./config/env.config');
const logger = require('./config/logger.config');
const prisma = require('./config/database.config');
const { startCleanupJob } = require('./jobs/cleanup.job');
const { startEmailJob } = require('./jobs/email.job');

console.log('Starting COMBAT API...');

const connectWithRetry = async (retries = 3, delayMs = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await prisma.$connect();
      logger.info('Database connected successfully');
      return;
    } catch (err) {
      logger.error(`[db] Connection attempt ${attempt}/${retries} failed: ${err.message}`);
      if (attempt < retries) {
        logger.info(`[db] Retrying in ${delayMs / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        throw new Error(`Could not connect to database after ${retries} attempts: ${err.message}`);
      }
    }
  }
};

const startServer = async () => {
  try {
    logger.debug(`[server] PORT: ${env.PORT}`);
    logger.debug(`[server] DATABASE_URL: ${process.env.DATABASE_URL ? 'available' : 'NOT AVAILABLE'}`);

    // Test database connection with retry
    await connectWithRetry();

    const server = app.listen(env.PORT, () => {
      logger.info(`${env.APP_NAME} server running on port ${env.PORT} [${env.NODE_ENV}]`);
      logger.info(`API: ${env.APP_URL}/api/v1`);
      if (env.ENABLE_SWAGGER) {
        logger.info(`Docs: ${env.APP_URL}/api-docs`);
      }
    });

    // Start background jobs
    startCleanupJob();
    startEmailJob();

    // Graceful shutdown
    const shutdown = async (signal) => {
      logger.info(`${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        logger.info('Server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

startServer();

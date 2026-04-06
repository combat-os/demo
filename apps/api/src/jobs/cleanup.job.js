const cron = require('node-cron');
const authRepository = require('../modules/auth/auth.repository');
const logger = require('../config/logger.config');

const startCleanupJob = () => {
  // Run every day at 2am
  cron.schedule('0 2 * * *', async () => {
    try {
      const result = await authRepository.deleteExpiredRefreshTokens();
      logger.info(`Cleanup job: removed ${result.count} expired refresh tokens`);
    } catch (err) {
      logger.error(`Cleanup job failed: ${err.message}`);
    }
  });
  logger.info('Cleanup job scheduled (daily at 2:00 AM)');
};

module.exports = { startCleanupJob };

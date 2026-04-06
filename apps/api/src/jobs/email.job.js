const cron = require('node-cron');
const logger = require('../config/logger.config');

const emailQueue = [];

const addToQueue = (emailData) => {
  emailQueue.push({ ...emailData, addedAt: new Date() });
};

const startEmailJob = () => {
  cron.schedule('*/5 * * * *', async () => {
    if (emailQueue.length === 0) return;
    logger.info(`Email job: processing ${emailQueue.length} emails`);
    // Process queue - in production, use a proper job queue (Bull/BullMQ)
    emailQueue.length = 0;
  });
  logger.info('Email job scheduled (every 5 minutes)');
};

module.exports = { startEmailJob, addToQueue };

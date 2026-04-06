const cacheService = require('../../services/cache.service');

const DASHBOARD_CACHE_KEY = 'admin:dashboard:stats';

const invalidateDashboardCache = async () => {
  await cacheService.del(DASHBOARD_CACHE_KEY).catch(() => {});
};

module.exports = { invalidateDashboardCache };

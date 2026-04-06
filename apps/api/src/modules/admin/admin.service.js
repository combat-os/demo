const adminRepository = require('./admin.repository');
const { buildPaginationMeta, buildPaginationQuery } = require('../../utils/formatter.util');
const { startOfDay, endOfDay } = require('../../utils/date.util');
const cacheService = require('../../services/cache.service');

const CACHE_TTL = {
  DASHBOARD: 60,
  ANALYTICS: 300,
};

const CACHE_KEY = {
  DASHBOARD: 'admin:dashboard:stats',
  ANALYTICS: (start, end) => `admin:analytics:${start}:${end}`,
};

const getDashboard = async () => {
  const cached = await cacheService.get(CACHE_KEY.DASHBOARD).catch(() => null);
  if (cached) return cached;

  const today = new Date();
  const [totalUsers, totalPrajurit, totalAbsensiToday, currentlyKeluar] = await Promise.all([
    adminRepository.getTotalUsers(),
    adminRepository.getTotalPrajurit(),
    adminRepository.getTotalAbsensiToday(startOfDay(today), endOfDay(today)),
    adminRepository.getTotalCurrentlyKeluar(),
  ]);

  const result = {
    totalUsers,
    totalPrajurit,
    totalAbsensiToday,
    currentlyKeluar,
    updatedAt: new Date(),
  };

  await cacheService.set(CACHE_KEY.DASHBOARD, result, CACHE_TTL.DASHBOARD).catch(() => {});
  return result;
};

const getAllAbsensi = async (query) => {
  const { page, limit, skip } = buildPaginationQuery(query);
  const { search, status, startDate, endDate } = query;
  const { absensi, total } = await adminRepository.getAllAbsensi({ skip, take: limit, search, status, startDate, endDate });
  return { data: absensi, meta: buildPaginationMeta(total, page, limit) };
};

const getAnalytics = async (query) => {
  const start = query.startDate ? new Date(query.startDate) : startOfDay(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
  const end = query.endDate ? new Date(query.endDate) : endOfDay(new Date());

  const cacheKey = CACHE_KEY.ANALYTICS(start.toISOString().slice(0, 10), end.toISOString().slice(0, 10));
  const cached = await cacheService.get(cacheKey).catch(() => null);
  if (cached) return cached;

  const stats = await adminRepository.getAbsensiStats(start, end);
  const result = { stats, period: { startDate: start, endDate: end } };

  await cacheService.set(cacheKey, result, CACHE_TTL.ANALYTICS).catch(() => {});
  return result;
};

const invalidateDashboardCache = async () => {
  await cacheService.del(CACHE_KEY.DASHBOARD).catch(() => {});
};

module.exports = { getDashboard, getAllAbsensi, getAnalytics, invalidateDashboardCache };

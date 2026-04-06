const adminRepository = require('./admin.repository');
const { buildPaginationMeta, buildPaginationQuery } = require('../../utils/formatter.util');
const { startOfDay, endOfDay } = require('../../utils/date.util');

const getDashboard = async () => {
  const today = new Date();
  const [totalUsers, totalPrajurit, totalAbsensiToday, currentlyKeluar] = await Promise.all([
    adminRepository.getTotalUsers(),
    adminRepository.getTotalPrajurit(),
    adminRepository.getTotalAbsensiToday(startOfDay(today), endOfDay(today)),
    adminRepository.getTotalCurrentlyKeluar(),
  ]);

  return {
    totalUsers,
    totalPrajurit,
    totalAbsensiToday,
    currentlyKeluar,
    updatedAt: new Date(),
  };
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
  const stats = await adminRepository.getAbsensiStats(start, end);
  return { stats, period: { startDate: start, endDate: end } };
};

module.exports = { getDashboard, getAllAbsensi, getAnalytics };

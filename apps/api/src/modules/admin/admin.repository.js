const prisma = require('../../config/database.config');
const { endOfDay } = require('../../utils/date.util');
const { sanitizeSearch } = require('../../utils/formatter.util');

const getTotalUsers = async () => prisma.user.count({ where: { deletedAt: null } });
const getTotalPrajurit = async () => prisma.prajurit.count({ where: { deletedAt: null } });
const getTotalAbsensiToday = async (startOfDayDate, endOfDayDate) => {
  return prisma.absensi.count({ where: { createdAt: { gte: startOfDayDate, lte: endOfDayDate } } });
};
const getTotalCurrentlyKeluar = async () => {
  return prisma.absensi.count({ where: { status: 'KELUAR', waktuKembali: null } });
};

const getAllAbsensi = async ({ skip = 0, take = 10, search, status, startDate, endDate } = {}) => {
  const where = {};
  if (status) where.status = status;
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = endOfDay(new Date(endDate));
  }
  if (search) {
    const safe = sanitizeSearch(search);
    where.prajurit = {
      user: {
        OR: [
          { nama: { contains: safe, mode: 'insensitive' } },
          { nrp: { contains: safe, mode: 'insensitive' } },
        ],
      },
    };
  }

  const [absensi, total] = await Promise.all([
    prisma.absensi.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        prajurit: {
          include: { user: { select: { nama: true, nrp: true } } },
        },
      },
    }),
    prisma.absensi.count({ where }),
  ]);

  return { absensi, total };
};

const getAbsensiStats = async (startDate, endDate) => {
  return prisma.absensi.groupBy({
    by: ['status'],
    where: { createdAt: { gte: startDate, lte: endDate } },
    _count: { status: true },
  });
};

module.exports = { getTotalUsers, getTotalPrajurit, getTotalAbsensiToday, getTotalCurrentlyKeluar, getAllAbsensi, getAbsensiStats };

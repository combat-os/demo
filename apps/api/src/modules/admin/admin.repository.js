const prisma = require('../../config/database.config');

const getTotalUsers = async () => prisma.user.count();
const getTotalPrajurit = async () => prisma.prajurit.count();
const getTotalAbsensiToday = async (startOfDay, endOfDay) => {
  return prisma.absensi.count({ where: { createdAt: { gte: startOfDay, lte: endOfDay } } });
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
    if (endDate) where.createdAt.lte = new Date(endDate);
  }
  if (search) {
    where.prajurit = {
      user: {
        OR: [
          { nama: { contains: search, mode: 'insensitive' } },
          { nrp: { contains: search, mode: 'insensitive' } },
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

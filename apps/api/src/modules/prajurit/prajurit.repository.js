const prisma = require('../../config/database.config');
const { endOfDay } = require('../../utils/date.util');
const { sanitizeSearch } = require('../../utils/formatter.util');

const findById = async (id) => {
  return prisma.prajurit.findFirst({ where: { id, deletedAt: null }, include: { user: { select: { id: true, nrp: true, nama: true, email: true, role: true, isActive: true } } } });
};

const findByUserId = async (userId) => {
  return prisma.prajurit.findFirst({
    where: { userId, deletedAt: null },
    include: {
      user: { select: { id: true, nrp: true, nama: true, email: true, role: true, isActive: true } },
      absensi: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });
};

const findAll = async ({ skip = 0, take = 10, search, satuan } = {}) => {
  const where = { deletedAt: null };
  if (search) {
    const safe = sanitizeSearch(search);
    where.OR = [
      { jabatan: { contains: safe, mode: 'insensitive' } },
      { pangkat: { contains: safe, mode: 'insensitive' } },
      { satuan: { contains: safe, mode: 'insensitive' } },
      { user: { nama: { contains: safe, mode: 'insensitive' } } },
      { user: { nrp: { contains: safe, mode: 'insensitive' } } },
    ];
  }
  if (satuan) where.satuan = { contains: sanitizeSearch(satuan), mode: 'insensitive' };

  const [prajurit, total] = await Promise.all([
    prisma.prajurit.findMany({
      where,
      skip,
      take,
      orderBy: { user: { nama: 'asc' } },
      include: { user: { select: { id: true, nrp: true, nama: true, email: true, role: true, isActive: true } } },
    }),
    prisma.prajurit.count({ where }),
  ]);

  return { prajurit, total };
};

const create = async (data) => {
  return prisma.prajurit.create({ data, include: { user: { select: { id: true, nrp: true, nama: true, email: true } } } });
};

const update = async (id, data) => {
  return prisma.prajurit.update({ where: { id }, data, include: { user: { select: { id: true, nrp: true, nama: true, email: true } } } });
};

const softDelete = async (id) => {
  return prisma.prajurit.update({ where: { id }, data: { deletedAt: new Date() } });
};

// Absensi
const createAbsensi = async (data) => {
  return prisma.absensi.create({ data });
};

const findAbsensiById = async (id) => {
  return prisma.absensi.findUnique({ where: { id }, include: { prajurit: { include: { user: { select: { nama: true, nrp: true } } } } } });
};

const findAbsensiByPrajuritId = async (prajuritId, { skip = 0, take = 10, status, startDate, endDate } = {}) => {
  const where = { prajuritId };
  if (status) where.status = status;
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = endOfDay(new Date(endDate));
  }

  const [absensi, total] = await Promise.all([
    prisma.absensi.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
    prisma.absensi.count({ where }),
  ]);

  return { absensi, total };
};

const findLatestActiveAbsensi = async (prajuritId) => {
  return prisma.absensi.findFirst({
    where: { prajuritId, status: 'KELUAR', waktuKembali: null },
    orderBy: { createdAt: 'desc' },
  });
};

const updateAbsensi = async (id, data) => {
  return prisma.absensi.update({ where: { id }, data });
};

module.exports = {
  findById, findByUserId, findAll, create, update, softDelete,
  createAbsensi, findAbsensiById, findAbsensiByPrajuritId, findLatestActiveAbsensi, updateAbsensi,
};

const prisma = require('../../config/database.config');
const { sanitizeSearch } = require('../../utils/formatter.util');

const findById = async (id) => {
  return prisma.user.findFirst({ where: { id, deletedAt: null } });
};

const findDeletedById = async (id) => {
  return prisma.user.findFirst({ where: { id, deletedAt: { not: null } } });
};

const findByNrp = async (nrp) => {
  return prisma.user.findFirst({ where: { nrp, deletedAt: null } });
};

const findByEmail = async (email) => {
  return prisma.user.findFirst({ where: { email, deletedAt: null } });
};

const findAll = async ({ skip = 0, take = 10, search, role } = {}) => {
  const where = { deletedAt: null };
  if (search) {
    const safe = sanitizeSearch(search);
    where.OR = [
      { nama: { contains: safe, mode: 'insensitive' } },
      { nrp: { contains: safe, mode: 'insensitive' } },
      { email: { contains: safe, mode: 'insensitive' } },
    ];
  }
  if (role) where.role = role;

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
    prisma.user.count({ where }),
  ]);

  return { users, total };
};

const create = async (data) => {
  return prisma.user.create({ data });
};

const update = async (id, data) => {
  return prisma.user.update({ where: { id }, data });
};

const softDelete = async (id) => {
  return prisma.user.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
};

const restore = async (id) => {
  return prisma.user.update({ where: { id }, data: { deletedAt: null, isActive: true } });
};

const remove = async (id) => {
  return prisma.user.delete({ where: { id } });
};

module.exports = { findById, findDeletedById, findByNrp, findByEmail, findAll, create, update, softDelete, restore, remove };

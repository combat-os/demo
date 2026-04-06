const prisma = require('../../config/database.config');

const findById = async (id) => {
  return prisma.user.findUnique({ where: { id } });
};

const findByNrp = async (nrp) => {
  return prisma.user.findUnique({ where: { nrp } });
};

const findByEmail = async (email) => {
  return prisma.user.findUnique({ where: { email } });
};

const findAll = async ({ skip = 0, take = 10, search, role } = {}) => {
  const where = {};
  if (search) {
    where.OR = [
      { nama: { contains: search, mode: 'insensitive' } },
      { nrp: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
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

const remove = async (id) => {
  return prisma.user.delete({ where: { id } });
};

module.exports = { findById, findByNrp, findByEmail, findAll, create, update, remove };

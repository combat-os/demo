const prisma = require('../../config/database.config');

const findByNrp = async (nrp) => {
  return prisma.user.findUnique({ where: { nrp } });
};

const findUserById = async (id) => {
  return prisma.user.findUnique({ where: { id } });
};

const saveRefreshToken = async ({ token, userId, expiresAt }) => {
  return prisma.refreshToken.create({ data: { token, userId, expiresAt } });
};

const findRefreshToken = async (token) => {
  return prisma.refreshToken.findUnique({ where: { token }, include: { user: true } });
};

const deleteRefreshToken = async (token) => {
  return prisma.refreshToken.delete({ where: { token } });
};

const deleteAllUserRefreshTokens = async (userId) => {
  return prisma.refreshToken.deleteMany({ where: { userId } });
};

const deleteExpiredRefreshTokens = async () => {
  return prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });
};

module.exports = {
  findByNrp,
  findUserById,
  saveRefreshToken,
  findRefreshToken,
  deleteRefreshToken,
  deleteAllUserRefreshTokens,
  deleteExpiredRefreshTokens,
};

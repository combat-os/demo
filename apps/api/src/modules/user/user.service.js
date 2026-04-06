const userRepository = require('./user.repository');
const { hashPassword, comparePassword } = require('../../utils/hash.util');
const { mapUser, mapUsers } = require('./user.mapper');
const { buildPaginationMeta, buildPaginationQuery } = require('../../utils/formatter.util');
const AppError = require('../../core/errors/app-error');
const emailService = require('../../services/email.service');
const logger = require('../../config/logger.config');

const getAll = async (query) => {
  const { page, limit, skip } = buildPaginationQuery(query);
  const { search, role } = query;
  const { users, total } = await userRepository.findAll({ skip, take: limit, search, role });
  return { data: mapUsers(users), meta: buildPaginationMeta(total, page, limit) };
};

const getById = async (id) => {
  const user = await userRepository.findById(id);
  if (!user) throw new AppError('USER_NOT_FOUND');
  return mapUser(user);
};

const create = async (data) => {
  const existingNrp = await userRepository.findByNrp(data.nrp);
  if (existingNrp) throw new AppError('NRP_ALREADY_EXISTS');

  const existingEmail = await userRepository.findByEmail(data.email);
  if (existingEmail) throw new AppError('EMAIL_ALREADY_EXISTS');

  const hashedPassword = await hashPassword(data.password);
  const user = await userRepository.create({ ...data, password: hashedPassword });
  const mapped = mapUser(user);

  emailService.sendWelcomeEmail(mapped).catch((err) =>
    logger.warn(`Welcome email failed for ${mapped.email}: ${err.message}`)
  );

  return mapped;
};

const update = async (id, data) => {
  const existing = await userRepository.findById(id);
  if (!existing) throw new AppError('USER_NOT_FOUND');

  if (data.email && data.email !== existing.email) {
    const emailUser = await userRepository.findByEmail(data.email);
    if (emailUser) throw new AppError('EMAIL_ALREADY_EXISTS');
  }

  const updated = await userRepository.update(id, data);
  return mapUser(updated);
};

const changePassword = async (id, { oldPassword, newPassword }) => {
  const user = await userRepository.findById(id);
  if (!user) throw new AppError('USER_NOT_FOUND');

  const isValid = await comparePassword(oldPassword, user.password);
  if (!isValid) throw new AppError('INVALID_CREDENTIALS');

  const hashedPassword = await hashPassword(newPassword);
  await userRepository.update(id, { password: hashedPassword });
};

const remove = async (id) => {
  const user = await userRepository.findById(id);
  if (!user) throw new AppError('USER_NOT_FOUND');
  await userRepository.softDelete(id);
};

const restore = async (id) => {
  const user = await userRepository.findDeletedById(id);
  if (!user) throw new AppError('USER_NOT_FOUND');
  const restored = await userRepository.restore(id);
  return mapUser(restored);
};

module.exports = { getAll, getById, create, update, changePassword, remove, restore };

const prajuritRepository = require('./prajurit.repository');
const userRepository = require('../user/user.repository');
const { buildPaginationMeta, buildPaginationQuery } = require('../../utils/formatter.util');
const AppError = require('../../core/errors/app-error');
const { invalidateDashboardCache } = require('../admin/admin.service');
const prisma = require('../../config/database.config');

const getAll = async (query) => {
  const { page, limit, skip } = buildPaginationQuery(query);
  const { search, satuan } = query;
  const { prajurit, total } = await prajuritRepository.findAll({ skip, take: limit, search, satuan });
  return { data: prajurit, meta: buildPaginationMeta(total, page, limit) };
};

const getById = async (id) => {
  const prajurit = await prajuritRepository.findById(id);
  if (!prajurit) throw new AppError('PRAJURIT_NOT_FOUND');
  return prajurit;
};

const getByUserId = async (userId) => {
  const prajurit = await prajuritRepository.findByUserId(userId);
  if (!prajurit) throw new AppError('PRAJURIT_NOT_FOUND');
  return prajurit;
};

const create = async (data) => {
  const user = await userRepository.findById(data.userId);
  if (!user) throw new AppError('USER_NOT_FOUND');

  const existing = await prajuritRepository.findByUserId(data.userId);
  if (existing) throw new AppError('PRAJURIT_ALREADY_EXISTS');

  return prajuritRepository.create(data);
};

const update = async (id, data) => {
  const prajurit = await prajuritRepository.findById(id);
  if (!prajurit) throw new AppError('PRAJURIT_NOT_FOUND');
  return prajuritRepository.update(id, data);
};

const remove = async (id) => {
  const prajurit = await prajuritRepository.findById(id);
  if (!prajurit) throw new AppError('PRAJURIT_NOT_FOUND');
  await prajuritRepository.softDelete(id);
};

// Absensi
const absensiKeluar = async (userId, data) => {
  const prajurit = await prajuritRepository.findByUserId(userId);
  if (!prajurit) throw new AppError('PRAJURIT_NOT_FOUND');

  const activeAbsensi = await prajuritRepository.findLatestActiveAbsensi(prajurit.id);
  if (activeAbsensi) throw new AppError('ABSENSI_ALREADY_KELUAR');

  const result = await prisma.$transaction(async (tx) => {
    return tx.absensi.create({
      data: {
        prajuritId: prajurit.id,
        waktuKeluar: new Date(),
        keperluan: data.keperluan,
        tujuan: data.tujuan,
        keterangan: data.keterangan,
        status: 'KELUAR',
      },
    });
  });

  await invalidateDashboardCache();
  return result;
};

const absensiKembali = async (userId, data) => {
  const prajurit = await prajuritRepository.findByUserId(userId);
  if (!prajurit) throw new AppError('PRAJURIT_NOT_FOUND');

  const activeAbsensi = await prajuritRepository.findLatestActiveAbsensi(prajurit.id);
  if (!activeAbsensi) throw new AppError('ABSENSI_NOT_KELUAR');

  const result = await prisma.$transaction(async (tx) => {
    return tx.absensi.update({
      where: { id: activeAbsensi.id },
      data: {
        waktuKembali: new Date(),
        status: 'KEMBALI',
        ...(data.keterangan !== undefined && { keterangan: data.keterangan }),
      },
    });
  });

  await invalidateDashboardCache();
  return result;
};

const getRiwayatAbsensi = async (userId, query) => {
  const prajurit = await prajuritRepository.findByUserId(userId);
  if (!prajurit) throw new AppError('PRAJURIT_NOT_FOUND');

  const { page, limit, skip } = buildPaginationQuery(query);
  const { status, startDate, endDate } = query;
  const { absensi, total } = await prajuritRepository.findAbsensiByPrajuritId(prajurit.id, { skip, take: limit, status, startDate, endDate });
  return { data: absensi, meta: buildPaginationMeta(total, page, limit) };
};

module.exports = { getAll, getById, getByUserId, create, update, remove, absensiKeluar, absensiKembali, getRiwayatAbsensi };

const prajuritService = require('./prajurit.service');

const getAll = async (req, res, next) => {
  try {
    const result = await prajuritService.getAll(req.query);
    return res.success(result.data, 'Data prajurit berhasil diambil', result.meta);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const prajurit = await prajuritService.getById(req.params.id);
    return res.success(prajurit, 'Data prajurit berhasil diambil');
  } catch (err) {
    next(err);
  }
};

const getMyProfile = async (req, res, next) => {
  try {
    const prajurit = await prajuritService.getByUserId(req.user.id);
    return res.success(prajurit, 'Profil prajurit berhasil diambil');
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const prajurit = await prajuritService.create(req.body);
    return res.created(prajurit, 'Data prajurit berhasil dibuat');
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const prajurit = await prajuritService.update(req.params.id, req.body);
    return res.success(prajurit, 'Data prajurit berhasil diperbarui');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await prajuritService.remove(req.params.id);
    return res.success(null, 'Data prajurit berhasil dihapus');
  } catch (err) {
    next(err);
  }
};

const absensiKeluar = async (req, res, next) => {
  try {
    const absensi = await prajuritService.absensiKeluar(req.user.id, req.body);
    return res.created(absensi, 'Absensi keluar berhasil dicatat');
  } catch (err) {
    next(err);
  }
};

const absensiKembali = async (req, res, next) => {
  try {
    const absensi = await prajuritService.absensiKembali(req.user.id, req.body);
    return res.success(absensi, 'Absensi kembali berhasil dicatat');
  } catch (err) {
    next(err);
  }
};

const getRiwayat = async (req, res, next) => {
  try {
    const result = await prajuritService.getRiwayatAbsensi(req.user.id, req.query);
    return res.success(result.data, 'Riwayat absensi berhasil diambil', result.meta);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, getMyProfile, create, update, remove, absensiKeluar, absensiKembali, getRiwayat };

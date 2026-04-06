const prajuritService = require('./prajurit.service');
const { validate } = require('../../middleware/validation.middleware');
const { createPrajuritSchema, updatePrajuritSchema } = require('./prajurit.validation');
const { getFileUrl, deleteFile } = require('../../services/storage.service');
const logger = require('../../config/logger.config');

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
    const { error, value } = createPrajuritSchema.validate(req.body, { abortEarly: false });
    if (error) {
      if (req.file) deleteFile(req.file.path);
      const details = error.details.map((d) => d.message);
      return res.status(422).json({ success: false, code: 'VALIDATION_ERROR', message: details[0], details });
    }

    const data = { ...value };
    if (req.file) {
      data.foto = getFileUrl(req.file.filename);
    }

    const prajurit = await prajuritService.create(data);
    return res.created(prajurit, 'Data prajurit berhasil dibuat');
  } catch (err) {
    if (req.file) deleteFile(req.file.path);
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { error, value } = updatePrajuritSchema.validate(req.body, { abortEarly: false });
    if (error) {
      if (req.file) deleteFile(req.file.path);
      const details = error.details.map((d) => d.message);
      return res.status(422).json({ success: false, code: 'VALIDATION_ERROR', message: details[0], details });
    }

    const data = { ...value };
    if (req.file) {
      // Remove old photo if exists
      let existing = null;
      try {
        existing = await prajuritService.getById(req.params.id);
      } catch (err) {
        if (err.code !== 'PRAJURIT_NOT_FOUND') {
          if (req.file) deleteFile(req.file.path);
          return next(err);
        }
      }
      if (existing?.foto) {
        const oldPath = existing.foto.replace(/^.*\/uploads\//, 'uploads/');
        deleteFile(oldPath);
      }
      data.foto = getFileUrl(req.file.filename);
    }

    const prajurit = await prajuritService.update(req.params.id, data);
    return res.success(prajurit, 'Data prajurit berhasil diperbarui');
  } catch (err) {
    if (req.file) deleteFile(req.file.path);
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

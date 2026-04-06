const userService = require('./user.service');

const getAll = async (req, res, next) => {
  try {
    const result = await userService.getAll(req.query);
    return res.success(result.data, 'Data user berhasil diambil', result.meta);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const user = await userService.getById(req.params.id);
    return res.success(user, 'Data user berhasil diambil');
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const user = await userService.create(req.body);
    return res.created(user, 'User berhasil dibuat');
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const user = await userService.update(req.params.id, req.body);
    return res.success(user, 'Data user berhasil diperbarui');
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    await userService.changePassword(req.user.id, req.body);
    return res.success(null, 'Password berhasil diubah');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await userService.remove(req.params.id);
    return res.success(null, 'User berhasil dihapus');
  } catch (err) {
    next(err);
  }
};

const restore = async (req, res, next) => {
  try {
    const user = await userService.restore(req.params.id);
    return res.success(user, 'User berhasil dipulihkan');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, changePassword, remove, restore };

const adminService = require('./admin.service');

const getDashboard = async (req, res, next) => {
  try {
    const data = await adminService.getDashboard();
    return res.success(data, 'Data dashboard berhasil diambil');
  } catch (err) {
    next(err);
  }
};

const getAllAbsensi = async (req, res, next) => {
  try {
    const result = await adminService.getAllAbsensi(req.query);
    return res.success(result.data, 'Data absensi berhasil diambil', result.meta);
  } catch (err) {
    next(err);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const data = await adminService.getAnalytics(req.query);
    return res.success(data, 'Data analitik berhasil diambil');
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard, getAllAbsensi, getAnalytics };

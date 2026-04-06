const authService = require('./auth.service');

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return res.success(result, 'Login berhasil');
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const result = await authService.refreshTokens(req.body.refreshToken);
    return res.success(result, 'Token diperbarui');
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user.id, req.body.refreshToken);
    return res.success(null, 'Logout berhasil');
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.id);
    const { password, ...safeUser } = user;
    return res.success(safeUser, 'Data profil berhasil diambil');
  } catch (err) {
    next(err);
  }
};

module.exports = { login, refresh, logout, getMe };

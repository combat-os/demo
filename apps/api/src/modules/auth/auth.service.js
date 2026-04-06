const authRepository = require('./auth.repository');
const { comparePassword } = require('../../utils/hash.util');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken, getRefreshTokenExpiry } = require('../../utils/token.util');
const { mapUserToAuthResponse } = require('./auth.mapper');
const AppError = require('../../core/errors/app-error');
const { CACHE_KEYS } = require('./auth.constants');
const cacheService = require('../../services/cache.service');

const login = async ({ nrp, password }) => {
  const user = await authRepository.findByNrp(nrp);
  if (!user) throw new AppError('INVALID_CREDENTIALS');
  if (!user.isActive) throw new AppError('USER_INACTIVE');

  const isValid = await comparePassword(password, user.password);
  if (!isValid) throw new AppError('INVALID_CREDENTIALS');

  const payload = { id: user.id, nrp: user.nrp, role: user.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  await authRepository.saveRefreshToken({
    token: refreshToken,
    userId: user.id,
    expiresAt: getRefreshTokenExpiry(),
  });

  return mapUserToAuthResponse(user, accessToken, refreshToken);
};

const refreshTokens = async (token) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError('REFRESH_TOKEN_INVALID');
  }

  const storedToken = await authRepository.findRefreshToken(token);
  if (!storedToken) throw new AppError('REFRESH_TOKEN_INVALID');
  if (storedToken.expiresAt < new Date()) {
    await authRepository.deleteRefreshToken(token);
    throw new AppError('REFRESH_TOKEN_INVALID');
  }

  await authRepository.deleteRefreshToken(token);

  const user = storedToken.user;
  const payload = { id: user.id, nrp: user.nrp, role: user.role };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  await authRepository.saveRefreshToken({
    token: newRefreshToken,
    userId: user.id,
    expiresAt: getRefreshTokenExpiry(),
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

const logout = async (userId, refreshToken) => {
  if (refreshToken) {
    await authRepository.deleteRefreshToken(refreshToken).catch(() => {});
  }
  await cacheService.del(CACHE_KEYS.USER_SESSION(userId));
};

const getMe = async (userId) => {
  const user = await authRepository.findUserById(userId);
  if (!user) throw new AppError('USER_NOT_FOUND');
  return user;
};

module.exports = { login, refreshTokens, logout, getMe };

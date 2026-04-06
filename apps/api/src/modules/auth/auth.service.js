const authRepository = require('./auth.repository');
const userRepository = require('../user/user.repository');
const { comparePassword, hashPassword } = require('../../utils/hash.util');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken, getRefreshTokenExpiry } = require('../../utils/token.util');
const { mapUserToAuthResponse } = require('./auth.mapper');
const AppError = require('../../core/errors/app-error');
const { CACHE_KEYS } = require('./auth.constants');
const cacheService = require('../../services/cache.service');
const emailService = require('../../services/email.service');
const logger = require('../../config/logger.config');
const crypto = require('crypto');

const RESET_TOKEN_TTL = 3600; // 1 hour in seconds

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
  try {
    verifyRefreshToken(token);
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
  if (!user || !user.isActive || user.deletedAt) {
    throw new AppError('REFRESH_TOKEN_INVALID');
  }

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
  await cacheService.del(CACHE_KEYS.USER_SESSION(userId)).catch(() => {});
};

const getMe = async (userId) => {
  const user = await authRepository.findUserById(userId);
  if (!user) throw new AppError('USER_NOT_FOUND');
  return user;
};

const forgotPassword = async (email) => {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    // Don't leak whether email exists
    logger.info(`Forgot password requested for non-existent email: ${email}`);
    return;
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  // Hash the token before storing so Redis compromise cannot be exploited
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  const cacheKey = CACHE_KEYS.RESET_PASSWORD_TOKEN(hashedToken);
  await cacheService.set(cacheKey, { userId: user.id, email: user.email }, RESET_TOKEN_TTL);

  // Send the raw (unhashed) token to the user via email
  emailService.sendPasswordResetEmail(user, rawToken).catch((err) =>
    logger.warn(`Password reset email failed for ${email}: ${err.message}`)
  );
};

const resetPassword = async (token, newPassword) => {
  // Hash the incoming token to look up in Redis
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const cacheKey = CACHE_KEYS.RESET_PASSWORD_TOKEN(hashedToken);
  const data = await cacheService.get(cacheKey).catch(() => null);
  if (!data) throw new AppError('RESET_TOKEN_INVALID');

  const user = await userRepository.findById(data.userId);
  if (!user) throw new AppError('USER_NOT_FOUND');

  const hashedPassword = await hashPassword(newPassword);
  await userRepository.update(data.userId, { password: hashedPassword });
  await cacheService.del(cacheKey).catch(() => {});

  // Invalidate all refresh tokens for this user for security
  await authRepository.deleteAllUserRefreshTokens(data.userId).catch(() => {});
};

module.exports = { login, refreshTokens, logout, getMe, forgotPassword, resetPassword };

const { verifyToken } = require('../utils/token.util');
const AppError = require('../core/errors/app-error');
const userRepository = require('../modules/user/user.repository');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('UNAUTHORIZED');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    const user = await userRepository.findById(decoded.id);
    if (!user) throw new AppError('USER_NOT_FOUND');
    if (!user.isActive) throw new AppError('USER_INACTIVE');

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('TOKEN_EXPIRED'));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError('TOKEN_INVALID'));
    }
    next(err);
  }
};

module.exports = { authenticate };

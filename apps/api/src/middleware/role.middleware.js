const AppError = require('../core/errors/app-error');

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('UNAUTHORIZED'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('FORBIDDEN'));
    }

    next();
  };
};

module.exports = { authorize };

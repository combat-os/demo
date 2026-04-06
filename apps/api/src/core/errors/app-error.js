const ERROR_CODES = require('./error-codes');

class AppError extends Error {
  constructor(errorCode, customMessage = null) {
    const errorDef = ERROR_CODES[errorCode];

    if (!errorDef) {
      super(errorCode);
      this.code = 'INTERNAL_SERVER_ERROR';
      this.statusCode = 500;
      this.message = customMessage || errorCode;
    } else {
      super(errorDef.message);
      this.code = errorDef.code;
      this.statusCode = errorDef.statusCode;
      this.message = customMessage || errorDef.message;
    }

    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;

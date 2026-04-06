const successResponse = (res, data = null, message = 'Berhasil', statusCode = 200, meta = null) => {
  const response = {
    success: true,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  if (meta !== null) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

const errorResponse = (res, message, code, statusCode = 400) => {
  return res.status(statusCode).json({
    success: false,
    message,
    code,
  });
};

const responseMiddleware = (req, res, next) => {
  res.success = (data, message, meta) => successResponse(res, data, message, 200, meta);
  res.created = (data, message) => successResponse(res, data, message || 'Data berhasil dibuat', 201);
  res.noContent = () => res.status(204).send();
  res.error = (message, code, statusCode) => errorResponse(res, message, code, statusCode);
  next();
};

module.exports = { successResponse, errorResponse, responseMiddleware };

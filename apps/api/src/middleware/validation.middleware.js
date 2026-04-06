const AppError = require('../core/errors/app-error');

const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const data = source === 'body' ? req.body : source === 'params' ? req.params : req.query;
    const { error, value } = schema.validate(data, { abortEarly: false, stripUnknown: true });

    if (error) {
      const details = error.details.map((d) => d.message).join(', ');
      return next(new AppError('VALIDATION_ERROR', details));
    }

    if (source === 'body') req.body = value;
    else if (source === 'params') req.params = value;
    else req.query = value;

    next();
  };
};

module.exports = { validate };

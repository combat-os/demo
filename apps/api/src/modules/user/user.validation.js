const Joi = require('joi');

const createUserSchema = Joi.object({
  nrp: Joi.string().required(),
  nama: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('PRAJURIT', 'ADMIN').default('PRAJURIT'),
});

const updateUserSchema = Joi.object({
  nama: Joi.string().min(2).max(100),
  email: Joi.string().email(),
  isActive: Joi.boolean(),
}).min(1);

const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Konfirmasi password tidak cocok',
  }),
});

module.exports = { createUserSchema, updateUserSchema, changePasswordSchema };

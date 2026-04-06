const Joi = require('joi');
const { nrpSchema } = require('../auth/auth.validation');

const createUserSchema = Joi.object({
  nrp: nrpSchema,
  nama: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().trim().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('PRAJURIT', 'ADMIN').default('PRAJURIT'),
});

const updateUserSchema = Joi.object({
  nama: Joi.string().trim().min(2).max(100),
  email: Joi.string().email().trim(),
  isActive: Joi.boolean(),
}).min(1);

const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).required().messages({
    'string.min': 'Password baru minimal 8 karakter',
  }),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Konfirmasi password tidak cocok',
  }),
});

module.exports = { createUserSchema, updateUserSchema, changePasswordSchema };

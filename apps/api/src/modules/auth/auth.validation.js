const Joi = require('joi');

const loginSchema = Joi.object({
  nrp: Joi.string().required().messages({
    'string.empty': 'NRP tidak boleh kosong',
    'any.required': 'NRP wajib diisi',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password minimal 6 karakter',
    'any.required': 'Password wajib diisi',
  }),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
    'any.required': 'Refresh token wajib diisi',
  }),
});

const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).required().messages({
    'string.min': 'Password baru minimal 8 karakter',
  }),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Konfirmasi password tidak cocok',
  }),
});

module.exports = { loginSchema, refreshTokenSchema, changePasswordSchema };

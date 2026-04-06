const Joi = require('joi');

const nrpSchema = Joi.string()
  .trim()
  .pattern(/^\d{8,15}$/)
  .required()
  .messages({
    'string.empty': 'NRP tidak boleh kosong',
    'string.pattern.base': 'NRP harus berupa 8-15 digit angka',
    'any.required': 'NRP wajib diisi',
  });

const loginSchema = Joi.object({
  nrp: nrpSchema,
  password: Joi.string().min(8).required().messages({
    'string.min': 'Password minimal 8 karakter',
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

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().trim().required().messages({
    'string.email': 'Format email tidak valid',
    'any.required': 'Email wajib diisi',
  }),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'Token reset password wajib diisi',
  }),
  newPassword: Joi.string().min(8).required().messages({
    'string.min': 'Password baru minimal 8 karakter',
  }),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Konfirmasi password tidak cocok',
  }),
});

module.exports = { loginSchema, refreshTokenSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema, nrpSchema };

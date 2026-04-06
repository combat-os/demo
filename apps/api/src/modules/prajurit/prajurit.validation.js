const Joi = require('joi');

const createPrajuritSchema = Joi.object({
  userId: Joi.string().required(),
  pangkat: Joi.string().trim().required(),
  satuan: Joi.string().trim().required(),
  jabatan: Joi.string().trim().required(),
});

const updatePrajuritSchema = Joi.object({
  pangkat: Joi.string().trim(),
  satuan: Joi.string().trim(),
  jabatan: Joi.string().trim(),
}).min(1);

const absensiKeluarSchema = Joi.object({
  keperluan: Joi.string().trim().min(3).max(500).required().messages({
    'string.min': 'Keperluan minimal 3 karakter',
    'any.required': 'Keperluan wajib diisi',
  }),
  tujuan: Joi.string().trim().min(3).max(200).required().messages({
    'any.required': 'Tujuan wajib diisi',
  }),
  keterangan: Joi.string().trim().max(500).optional().allow(''),
});

const absensiKembaliSchema = Joi.object({
  keterangan: Joi.string().trim().max(500).optional().allow(''),
});

module.exports = { createPrajuritSchema, updatePrajuritSchema, absensiKeluarSchema, absensiKembaliSchema };

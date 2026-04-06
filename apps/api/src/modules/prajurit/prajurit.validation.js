const Joi = require('joi');

const createPrajuritSchema = Joi.object({
  userId: Joi.string().required(),
  pangkat: Joi.string().required(),
  satuan: Joi.string().required(),
  jabatan: Joi.string().required(),
});

const updatePrajuritSchema = Joi.object({
  pangkat: Joi.string(),
  satuan: Joi.string(),
  jabatan: Joi.string(),
}).min(1);

const absensiKeluarSchema = Joi.object({
  keperluan: Joi.string().min(3).max(500).required().messages({
    'string.min': 'Keperluan minimal 3 karakter',
    'any.required': 'Keperluan wajib diisi',
  }),
  tujuan: Joi.string().min(3).max(200).required().messages({
    'any.required': 'Tujuan wajib diisi',
  }),
  keterangan: Joi.string().max(500).optional().allow(''),
});

const absensiKembaliSchema = Joi.object({
  keterangan: Joi.string().max(500).optional().allow(''),
});

module.exports = { createPrajuritSchema, updatePrajuritSchema, absensiKeluarSchema, absensiKembaliSchema };

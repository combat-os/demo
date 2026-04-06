const { Router } = require('express');
const prajuritController = require('./prajurit.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');
const { validate } = require('../../middleware/validation.middleware');
const { createPrajuritSchema, updatePrajuritSchema, absensiKeluarSchema, absensiKembaliSchema } = require('./prajurit.validation');
const { upload } = require('../../services/storage.service');

const router = Router();

router.use(authenticate);

// Prajurit profile (self)
router.get('/me', prajuritController.getMyProfile);
router.post('/absensi/keluar', authorize('PRAJURIT'), validate(absensiKeluarSchema), prajuritController.absensiKeluar);
router.post('/absensi/kembali', authorize('PRAJURIT'), validate(absensiKembaliSchema), prajuritController.absensiKembali);
router.get('/absensi/riwayat', prajuritController.getRiwayat);

// Admin: manage prajurit
router.get('/', authorize('ADMIN'), prajuritController.getAll);
router.get('/:id', authorize('ADMIN'), prajuritController.getById);
router.post('/', authorize('ADMIN'), validate(createPrajuritSchema), prajuritController.create);
router.put('/:id', authorize('ADMIN'), validate(updatePrajuritSchema), prajuritController.update);
router.delete('/:id', authorize('ADMIN'), prajuritController.remove);

module.exports = router;

const { Router } = require('express');
const adminController = require('./admin.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', adminController.getDashboard);
router.get('/absensi', adminController.getAllAbsensi);
router.get('/analytics', adminController.getAnalytics);

module.exports = router;

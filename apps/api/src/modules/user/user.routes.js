const { Router } = require('express');
const userController = require('./user.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');
const { validate } = require('../../middleware/validation.middleware');
const { createUserSchema, updateUserSchema, changePasswordSchema } = require('./user.validation');
const { changePasswordLimiter } = require('../../middleware/rate-limit.middleware');

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN'), userController.getAll);
router.get('/:id', authorize('ADMIN'), userController.getById);
router.post('/', authorize('ADMIN'), validate(createUserSchema), userController.create);
router.put('/:id', authorize('ADMIN'), validate(updateUserSchema), userController.update);
router.delete('/:id', authorize('ADMIN'), userController.remove);
router.patch('/:id/restore', authorize('ADMIN'), userController.restore);
router.patch('/change-password', changePasswordLimiter, validate(changePasswordSchema), userController.changePassword);

module.exports = router;

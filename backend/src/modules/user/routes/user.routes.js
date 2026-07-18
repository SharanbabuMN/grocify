import express from 'express';
import * as userController from '../controller/user.controller.js';
import { validate } from '../../../middleware/validate.middleware.js';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';
import { PERMISSIONS } from '../../auth/constants/permissions.js';
import * as validation from '../validation/user.validation.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize(PERMISSIONS.USER_MANAGE));

router.get('/', userController.getUsers);

router.post(
  '/',
  validate(validation.createUserSchema),
  userController.createUserStaff
);

router.put(
  '/:id',
  validate(validation.updateUserSchema),
  userController.updateUserStaff
);

router.patch(
  '/:id/status',
  validate(validation.updateStatusSchema),
  userController.updateStatus
);

router.post(
  '/:id/reset-password',
  validate(validation.resetPasswordSchema),
  userController.resetPassword
);

export default router;

import { Router } from 'express';
import * as authController from '../controller/auth.controller.js';
import * as validation from '../validation/auth.validation.js';
import { validate } from '../../../middleware/validate.middleware.js';
import { authenticate } from '../../../middleware/auth.middleware.js';

const router = Router();

router.post('/login', validate(validation.loginSchema), authController.login);
router.post('/logout', authenticate, authController.logout);
router.post('/refresh', authController.refresh);

router.get('/me', authenticate, authController.getMe);

router.post('/change-password', authenticate, validate(validation.changePasswordSchema), authController.changePassword);

router.post('/forgot-password', validate(validation.requestResetSchema), authController.requestPasswordReset);
router.post('/reset-password', validate(validation.resetPasswordSchema), authController.resetPassword);

export default router;

import { Router } from 'express';
import * as trustLevelController from '../controller/trust-level.controller.js';
import * as validation from '../validation/trust-level.validation.js';
import { validate } from '../../../middleware/validate.middleware.js';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';
import { PERMISSIONS } from '../../auth/constants/permissions.js';

const router = Router();

// All trust level routes require authentication
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.TRUSTLEVEL_VIEW), trustLevelController.getAll);
router.get('/:id', authorize(PERMISSIONS.TRUSTLEVEL_VIEW), trustLevelController.getById);

router.post('/', authorize(PERMISSIONS.TRUSTLEVEL_CREATE), validate(validation.createTrustLevelSchema), trustLevelController.create);
router.put('/:id', authorize(PERMISSIONS.TRUSTLEVEL_UPDATE), validate(validation.updateTrustLevelSchema), trustLevelController.update);

router.patch('/:id/status', authorize(PERMISSIONS.TRUSTLEVEL_UPDATE), trustLevelController.updateStatus);
router.delete('/:id', authorize(PERMISSIONS.TRUSTLEVEL_UPDATE), trustLevelController.remove);

export default router;

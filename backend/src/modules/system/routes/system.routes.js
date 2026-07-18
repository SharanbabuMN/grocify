import { Router } from 'express';
import * as systemController from '../controller/system.controller.js';
import * as validation from '../validation/system.validation.js';
import { validate } from '../../../middleware/validate.middleware.js';

const router = Router();

router.get('/status', systemController.getStatus);
router.post('/setup', validate(validation.setupSchema), systemController.setup);

export default router;

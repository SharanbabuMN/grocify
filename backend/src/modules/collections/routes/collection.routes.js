import express from 'express';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';
import { validate } from '../../../middleware/validate.middleware.js';
import * as policyController from '../controller/collection-policy.controller.js';
import * as collectionController from '../controller/collection.controller.js';
import { createPolicySchema, updatePolicySchema, getCollectionsSchema } from '../validation/collection.validation.js';

const router = express.Router();

router.use(authenticate);

// Policies
router.post('/policies', authorize('MANAGE_SETTINGS'), validate(createPolicySchema), policyController.createPolicy);
router.put('/policies/:id', authorize('MANAGE_SETTINGS'), validate(updatePolicySchema), policyController.updatePolicy);
router.patch('/policies/:id/status', authorize('MANAGE_SETTINGS'), policyController.togglePolicyStatus);
router.get('/policies', policyController.getPolicies);

// Collections
router.get('/', validate(getCollectionsSchema), collectionController.getCollections);
router.post('/run', authorize('MANAGE_SETTINGS'), collectionController.runSchedulerManually);
router.get('/:id', collectionController.getCollectionById);
// Manual Reminder
router.post('/:id/send', authorize('SEND_REMINDER'), collectionController.sendManualReminder);

export default router;

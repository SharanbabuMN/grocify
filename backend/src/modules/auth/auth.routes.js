import express from 'express';
import * as authController from './auth.controller.js';
import { validate } from '../../middleware/validation.middleware.js';
import { loginSchema } from './auth.validation.js';

const router = express.Router();

router.post('/login', validate(loginSchema), authController.login);

export default router;

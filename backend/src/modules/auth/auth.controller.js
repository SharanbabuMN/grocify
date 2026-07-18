import * as authService from './auth.service.js';
import { successResponse } from '../../common/responses/index.js';

export const login = async (req, res, next) => {
  try {
    const data = await authService.login(req.body);
    return successResponse(res, 'Login successful', data);
  } catch (error) {
    next(error);
  }
};

import * as authRepository from './auth.repository.js';
import { UnauthorizedError } from '../../common/errors/index.js';

export const login = async (credentials) => {
  // Business logic for login
  return { token: 'sample_token', user: { id: 1 } };
};

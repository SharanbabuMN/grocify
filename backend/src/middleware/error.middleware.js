import { logger } from '../config/logger.js';
import { errorResponse } from '../common/responses/index.js';

export const errorHandler = (err, req, res, next) => {
  logger.error(err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  // Format specific errors here if needed (e.g. Prisma errors, Zod)

  return errorResponse(res, message, [], statusCode);
};

export const notFoundHandler = (req, res, next) => {
  return errorResponse(res, `Route ${req.originalUrl} not found`, [], 404);
};

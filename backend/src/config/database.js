import { PrismaClient } from '@prisma/client';
import { logger } from './logger.js';
import { config } from './env.js';

export const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

export const connectDB = async () => {
  try {
    await prisma.$connect();
    logger.info('PostgreSQL connected successfully via Prisma');
  } catch (error) {
    logger.error('Failed to connect to the database', error);
    process.exit(1);
  }
};

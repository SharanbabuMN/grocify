import { prisma } from '../../config/database.js';

export const findUserByEmail = async (email) => {
  // return prisma.user.findUnique({ where: { email } });
  return null;
};

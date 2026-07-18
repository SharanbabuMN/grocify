import { prisma } from '../../../config/database.js';

export const findManyUsers = async () => {
  return prisma.user.findMany({
    where: {
      role: {
        name: {
          not: 'SUPER_ADMIN',
        },
      },
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      status: true,
      lastLogin: true,
      lastLoginIp: true,
      lastUserAgent: true,
      role: {
        select: {
          id: true,
          name: true,
          description: true,
        },
      },
      createdAt: true,
      updatedAt: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
};

export const findUserById = async (id) => {
  return prisma.user.findUnique({
    where: { id },
    include: {
      role: true,
    },
  });
};

export const findUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
    include: {
      role: true,
    },
  });
};

export const createUser = async (data, tx = prisma) => {
  return tx.user.create({
    data,
    include: {
      role: true,
    },
  });
};

export const updateUser = async (id, data, tx = prisma) => {
  return tx.user.update({
    where: { id },
    data,
    include: {
      role: true,
    },
  });
};

export const findRoleByName = async (name) => {
  return prisma.role.findUnique({
    where: { name },
  });
};

export const logAudit = async (data, tx = prisma) => {
  return tx.auditLog.create({ data });
};

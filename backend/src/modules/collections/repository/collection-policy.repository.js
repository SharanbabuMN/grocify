import { prisma } from '../../../config/database.js';

export const createPolicy = async (data, tx = prisma) => {
  return await tx.collectionPolicy.create({ data });
};

export const updatePolicy = async (id, data, tx = prisma) => {
  return await tx.collectionPolicy.update({
    where: { id },
    data
  });
};

export const getPolicyById = async (id, tx = prisma) => {
  return await tx.collectionPolicy.findUnique({
    where: { id }
  });
};

export const getPolicies = async (storeId, tx = prisma) => {
  return await tx.collectionPolicy.findMany({
    where: { storeId },
    orderBy: { createdAt: 'desc' }
  });
};

export const getActivePolicies = async (storeId, tx = prisma) => {
  return await tx.collectionPolicy.findMany({
    where: { storeId, isActive: true }
  });
};

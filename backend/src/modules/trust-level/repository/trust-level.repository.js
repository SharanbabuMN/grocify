import { prisma } from '../../../config/database.js';

export const findMany = async ({ skip, take, where, orderBy }) => {
  const [items, total] = await Promise.all([
    prisma.trustLevel.findMany({
      skip,
      take,
      where,
      orderBy,
    }),
    prisma.trustLevel.count({ where }),
  ]);
  
  return { items, total };
};

export const findById = async (id) => {
  return prisma.trustLevel.findUnique({
    where: { id, deletedAt: null },
    include: {
      _count: {
        select: { customers: { where: { status: 'ACTIVE' } } },
      },
    }
  });
};

export const findByName = async (name) => {
  return prisma.trustLevel.findFirst({
    where: { name: { equals: name, mode: 'insensitive' }, deletedAt: null },
  });
};

export const create = async (data, tx = prisma) => {
  return tx.trustLevel.create({ data });
};

export const update = async (id, data, tx = prisma) => {
  return tx.trustLevel.update({
    where: { id },
    data,
  });
};

export const softDelete = async (id, deletedBy, tx = prisma) => {
  return tx.trustLevel.update({
    where: { id },
    data: { 
      deletedAt: new Date(),
      deletedBy 
    },
  });
};

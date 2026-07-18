import { prisma } from '../../../config/database.js';

export const generateCustomerCode = async (storeId) => {
  return await prisma.$transaction(async (tx) => {
    const sequence = await tx.sequence.upsert({
      where: { storeId_name: { storeId, name: 'CUSTOMER_CODE' } },
      update: { value: { increment: 1 } },
      create: { storeId, name: 'CUSTOMER_CODE', value: 1 },
    });
    
    // Format: CUS-000001
    return `CUS-${String(sequence.value).padStart(6, '0')}`;
  });
};

export const createCustomer = async (data, tx = prisma) => {
  return tx.customer.create({ data });
};

export const updateCustomer = async (id, data, tx = prisma) => {
  return tx.customer.update({ where: { id }, data });
};

export const findById = async (id, tx = prisma) => {
  return tx.customer.findUnique({
    where: { id },
    include: {
      trustLevel: true,
      account: true
    }
  });
};

export const searchCustomers = async (storeId, filters) => {
  const { search, status, trustLevelId, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = filters;
  
  const where = {
    storeId,
    deletedAt: null,
  };

  if (status) where.status = status;
  if (trustLevelId) where.trustLevelId = trustLevelId;
  
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { customerCode: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [total, data] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { [sortBy]: sortOrder },
      include: { trustLevel: true, account: true }
    })
  ]);

  return {
    data,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    }
  };
};

export const findByPhone = async (storeId, phone) => {
  return prisma.customer.findFirst({
    where: { storeId, phone, deletedAt: null }
  });
};

export const logAudit = async (data, tx = prisma) => {
  return tx.auditLog.create({ data });
};

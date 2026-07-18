import { prisma } from '../../../config/database.js';

export const generatePaymentNumber = async (storeId, tx) => {
  const currentYear = new Date().getFullYear();
  const sequenceName = `PAYMENT_${currentYear}`;
  
  const sequence = await tx.sequence.upsert({
    where: {
      storeId_name: { storeId, name: sequenceName }
    },
    update: {
      value: { increment: 1 }
    },
    create: {
      storeId,
      name: sequenceName,
      value: 1
    }
  });

  return `PAY-${currentYear}-${String(sequence.value).padStart(6, '0')}`;
};

export const createPayment = async (data, tx = prisma) => {
  return await tx.payment.create({
    data
  });
};

export const updatePaymentStatus = async (id, status, tx = prisma) => {
  return await tx.payment.update({
    where: { id },
    data: { paymentStatus: status }
  });
};

export const getPaymentById = async (id, tx = prisma) => {
  return await tx.payment.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, customerCode: true } },
      account: { select: { id: true, balance: true } },
      receiver: { select: { id: true, name: true } }
    }
  });
};

export const getPayments = async (queryOptions, tx = prisma) => {
  const { skip = 0, take = 50, where = {}, orderBy = { createdAt: 'desc' } } = queryOptions;
  
  const [data, total] = await Promise.all([
    tx.payment.findMany({
      skip,
      take,
      where,
      orderBy,
      include: {
        customer: { select: { id: true, name: true } }
      }
    }),
    tx.payment.count({ where })
  ]);
  
  return { data, total };
};

export const createPaymentLink = async (data, tx = prisma) => {
  return await tx.paymentLink.create({
    data
  });
};

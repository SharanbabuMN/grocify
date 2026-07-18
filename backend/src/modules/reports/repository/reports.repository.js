import { prisma } from '../../../config/database.js';

/**
 * Customer Ledger Report
 */
export const getCustomerLedger = async ({ storeId, customerId, startDate, endDate, page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  const where = { 
    storeId, 
    ...(customerId && { account: { customerId } }),
    ...(startDate && endDate && { createdAt: { gte: new Date(startDate), lte: new Date(endDate) } })
  };

  const [total, entries] = await Promise.all([
    prisma.ledgerEntry.count({ where }),
    prisma.ledgerEntry.findMany({
      where,
      orderBy: { createdAt: 'asc' }, // usually chronological for ledgers
      skip,
      take: Number(limit),
      include: {
        account: { select: { customer: { select: { name: true, phone: true } } } },
        creditSale: { select: { invoiceNumber: true } },
        payment: { select: { paymentNumber: true } }
      }
    })
  ]);

  return { total, entries };
};

/**
 * Outstanding Customers Report
 */
export const getOutstandingCustomers = async ({ storeId, sort = 'highest', minOutstanding = 0, page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  const where = { storeId, accountType: 'CREDIT', balance: { gt: Number(minOutstanding) } };

  const orderBy = 
    sort === 'highest' ? { balance: 'desc' } :
    sort === 'alphabetical' ? { customer: { name: 'asc' } } :
    { balance: 'desc' }; // fallback

  const [total, accounts] = await Promise.all([
    prisma.account.count({ where }),
    prisma.account.findMany({
      where,
      orderBy,
      skip,
      take: Number(limit),
      include: {
        customer: {
          include: {
            trustLevel: true,
            schedules: { where: { status: 'OVERDUE' }, take: 1 } // Check if overdue
          }
        }
      }
    })
  ]);

  return { total, accounts };
};

/**
 * Payments Report
 */
export const getPayments = async ({ storeId, paymentMethod, status, startDate, endDate, page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  const where = {
    storeId,
    ...(paymentMethod && { paymentMethod }),
    ...(status && { paymentStatus: status }),
    ...(startDate && endDate && { createdAt: { gte: new Date(startDate), lte: new Date(endDate) } })
  };

  const [total, payments] = await Promise.all([
    prisma.payment.count({ where }),
    prisma.payment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
      include: {
        customer: { select: { name: true, phone: true } },
        receiver: { select: { name: true } }
      }
    })
  ]);

  return { total, payments };
};

/**
 * Credit Sales Report
 */
export const getCreditSales = async ({ storeId, status, startDate, endDate, page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  const where = {
    storeId,
    ...(status && { status }),
    ...(startDate && endDate && { createdAt: { gte: new Date(startDate), lte: new Date(endDate) } })
  };

  const [total, sales] = await Promise.all([
    prisma.creditSale.count({ where }),
    prisma.creditSale.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
      include: {
        customer: { select: { name: true, phone: true } },
        creator: { select: { name: true } }
      }
    })
  ]);

  return { total, sales };
};

/**
 * Collections / Overdue Report
 */
export const getCollections = async ({ storeId, status, page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  const where = {
    customer: { storeId },
    ...(status && { status })
  };

  const [total, collections] = await Promise.all([
    prisma.collectionSchedule.count({ where }),
    prisma.collectionSchedule.findMany({
      where,
      orderBy: { dueDate: 'asc' },
      skip,
      take: Number(limit),
      include: {
        customer: { select: { name: true, phone: true } },
        sale: { select: { invoiceNumber: true, total: true } },
        _count: { select: { reminders: true } }
      }
    })
  ]);

  return { total, collections };
};

/**
 * Trust Level Summary
 */
export const getTrustLevelSummary = async (storeId) => {
  return await prisma.trustLevel.findMany({
    where: { storeId },
    include: {
      _count: { select: { customers: true } },
      customers: {
        include: { account: true }
      }
    }
  });
};

/**
 * Audit / Activity Report
 */
export const getAuditLogs = async ({ storeId, userId, action, startDate, endDate, page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  // AuditLog doesn't have storeId, we must filter via users who belong to the store
  const where = {
    user: { storeId },
    ...(userId && { userId }),
    ...(action && { action }),
    ...(startDate && endDate && { createdAt: { gte: new Date(startDate), lte: new Date(endDate) } })
  };

  const [total, logs] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
      include: {
        user: { select: { name: true, email: true } }
      }
    })
  ]);

  return { total, logs };
};

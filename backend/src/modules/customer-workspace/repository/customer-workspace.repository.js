import { prisma } from '../../../config/database.js';

export const getWorkspaceRawData = async (customerId) => {
  return prisma.$transaction([
    // 1. Customer core
    prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        trustLevel: true,
        account: true,
      }
    }),
    // 2. Timeline Events (directly from CustomerEvent table)
    prisma.customerEvent.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      take: 15
    }),
    // 3. Recent Invoices (limit 5)
    prisma.creditSale.findMany({
      where: { customerId },
      include: { collectionSchedules: true },
      orderBy: { createdAt: 'desc' },
      take: 5
    }),
    // 4. Recent Payments (limit 5)
    prisma.payment.findMany({
      where: { customerId },
      include: { receiver: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5
    }),
    // 5. Recent Reminders (limit 5)
    prisma.reminder.findMany({
      where: { schedule: { customerId } },
      include: { schedule: true },
      orderBy: { createdAt: 'desc' },
      take: 5
    }),
    // 6. Overrides (count stats)
    prisma.overrideLog.findMany({
      where: { customerId }
    }),
    // 7. AuditLog for creation
    prisma.auditLog.findFirst({
      where: { entityId: customerId, action: 'CUSTOMER_CREATED' },
      include: { user: { select: { name: true } } }
    }),
    // 8. Aggregates for invoices
    prisma.creditSale.aggregate({
      where: { customerId },
      _sum: { total: true },
      _count: { id: true }
    }),
    // 9. Aggregates for payments
    prisma.payment.aggregate({
      where: { customerId },
      _sum: { amount: true },
      _count: { id: true }
    }),
    // 10. Overdue Sales Total
    prisma.creditSale.aggregate({
      where: {
        customerId,
        collectionSchedules: {
          some: { status: 'OVERDUE' }
        }
      },
      _sum: { total: true }
    }),
    // 11. Active Sales Total
    prisma.creditSale.aggregate({
      where: {
        customerId,
        collectionSchedules: {
          some: { status: 'ACTIVE' }
        }
      },
      _sum: { total: true }
    }),
    // 12. Oldest Overdue Schedule
    prisma.collectionSchedule.findFirst({
      where: { customerId, status: 'OVERDUE' },
      orderBy: { dueDate: 'asc' }
    }),
    // 13. Closest Upcoming Schedule
    prisma.collectionSchedule.findFirst({
      where: { customerId, status: 'ACTIVE' },
      orderBy: { dueDate: 'asc' }
    }),
    // 14. Paid Schedules (for payment delay analytics)
    prisma.collectionSchedule.findMany({
      where: { customerId, status: 'PAID' },
      select: { createdAt: true, completedAt: true }
    }),
    // 15. Ledger Highest Outstanding
    prisma.ledgerEntry.findMany({
      where: { customerId },
      select: { balanceAfter: true }
    })
  ]);
};

export const getPaginatedLedger = async (customerId, page, limit) => {
  const skip = (page - 1) * limit;
  const [total, data] = await Promise.all([
    prisma.ledgerEntry.count({ where: { customerId } }),
    prisma.ledgerEntry.findMany({
      where: { customerId },
      include: { performer: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    })
  ]);
  return { data, total };
};

export const getPaginatedInvoices = async (customerId, page, limit) => {
  const skip = (page - 1) * limit;
  const [total, data] = await Promise.all([
    prisma.creditSale.count({ where: { customerId } }),
    prisma.creditSale.findMany({
      where: { customerId },
      include: { collectionSchedules: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    })
  ]);
  return { data, total };
};

export const getPaginatedPayments = async (customerId, page, limit) => {
  const skip = (page - 1) * limit;
  const [total, data] = await Promise.all([
    prisma.payment.count({ where: { customerId } }),
    prisma.payment.findMany({
      where: { customerId },
      include: { receiver: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    })
  ]);
  return { data, total };
};

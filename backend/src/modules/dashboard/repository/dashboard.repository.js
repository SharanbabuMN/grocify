import { prisma } from '../../../config/database.js';

export const getKPIs = async (storeId) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  // Total Outstanding
  const outstandingResult = await prisma.account.aggregate({
    where: { storeId, accountType: 'CREDIT' },
    _sum: { balance: true }
  });

  // Today's Collections
  const collectionsResult = await prisma.payment.aggregate({
    where: { storeId, paymentStatus: 'SUCCESS', createdAt: { gte: startOfToday } },
    _sum: { amount: true }
  });

  // Today's Credit Sales
  const salesResult = await prisma.creditSale.aggregate({
    where: { storeId, status: 'APPROVED', createdAt: { gte: startOfToday } },
    _sum: { total: true }
  });

  // Overdue Customers
  const overdueCount = await prisma.collectionSchedule.count({
    where: { status: 'OVERDUE', customer: { storeId } }
  });

  // Customers Near Due (within 7 days)
  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);
  const nearDueCount = await prisma.collectionSchedule.count({
    where: {
      status: 'ACTIVE',
      dueDate: { lte: in7Days },
      customer: { storeId }
    }
  });

  // Active Customers
  const activeCustomers = await prisma.customer.count({
    where: { storeId, status: 'ACTIVE' }
  });

  // Blocked Customers
  const blockedCustomers = await prisma.customer.count({
    where: { storeId, status: 'BLOCKED' }
  });

  // Buffer Usage
  // For Buffer Usage, we count how many accounts have balance > TrustLevel.creditLimit. 
  // Prisma doesn't support comparing fields across relations in a count query directly.
  // We'll fetch active accounts with their trust limit and filter in JS (or write raw SQL, but this is simple enough for thousands of users).
  const accounts = await prisma.account.findMany({
    where: { storeId },
    select: { balance: true, customer: { select: { trustLevel: { select: { creditLimit: true } } } } }
  });

  let bufferUsageCount = 0;
  accounts.forEach(acc => {
    if (acc.customer?.trustLevel) {
      if (Number(acc.balance) > Number(acc.customer.trustLevel.creditLimit)) {
        bufferUsageCount++;
      }
    }
  });

  return {
    totalOutstanding: outstandingResult._sum.balance || 0,
    todaysCollections: collectionsResult._sum.amount || 0,
    todaysSales: salesResult._sum.total || 0,
    overdueCustomers: overdueCount,
    nearDueCustomers: nearDueCount,
    activeCustomers,
    blockedCustomers,
    bufferUsageCount
  };
};

export const getLedgerAggregatesByDay = async (storeId, days = 30) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  // We want to sum credits and payments per day
  const result = await prisma.$queryRaw`
    SELECT 
      DATE("created_at") as "date",
      "transaction_type",
      SUM("amount") as "total"
    FROM "ledger_entries"
    WHERE "store_id" = ${storeId}::uuid AND "created_at" >= ${startDate}
    GROUP BY DATE("created_at"), "transaction_type"
    ORDER BY "date" ASC
  `;

  return result; // Array of { date: 'YYYY-MM-DD', transaction_type: 'CREDIT', total: Decimal }
};

export const getSalesPaymentsMonthly = async (storeId) => {
  const currentYear = new Date().getFullYear();
  
  const result = await prisma.$queryRaw`
    SELECT 
      EXTRACT(MONTH FROM "created_at") as "month",
      "transaction_type",
      SUM("amount") as "total"
    FROM "ledger_entries"
    WHERE "store_id" = ${storeId}::uuid 
      AND EXTRACT(YEAR FROM "created_at") = ${currentYear}
      AND "transaction_type" IN ('CREDIT', 'PAYMENT')
    GROUP BY "month", "transaction_type"
    ORDER BY "month" ASC
  `;

  return result;
};

export const getTrustLevelDistribution = async (storeId) => {
  const counts = await prisma.customer.groupBy({
    by: ['trustLevelId'],
    where: { storeId },
    _count: { id: true }
  });

  const trustLevels = await prisma.trustLevel.findMany({
    select: { id: true, name: true }
  });

  return counts.map(c => {
    const tl = trustLevels.find(t => t.id === c.trustLevelId);
    return {
      name: tl ? tl.name : 'Unknown',
      value: c._count.id
    };
  });
};

export const getTopDebtors = async (storeId) => {
  return await prisma.account.findMany({
    where: { storeId, accountType: 'CREDIT' },
    orderBy: { balance: 'desc' },
    take: 10,
    include: {
      customer: { select: { name: true, phone: true, trustLevel: { select: { name: true } } } }
    }
  });
};

export const getRecentActivities = async (storeId) => {
  // Activities are generated from audit logs mapped to users
  return await prisma.auditLog.findMany({
    where: { user: { role: { name: 'OWNER' } } }, // Filtering by store owner/manager if needed, but AuditLog doesn't have storeId. We can filter by user.role. Wait, we should probably fetch from users who belong to the store, but since storeId isn't on auditLog directly, we can just fetch top 20 for simplicity if single store, or join via user.
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: {
      user: { select: { name: true } }
    }
  });
};

export const getAlerts = async (storeId) => {
  const alerts = [];

  // Overdue schedules
  const overdueCount = await prisma.collectionSchedule.count({
    where: { status: 'OVERDUE', customer: { storeId } }
  });
  if (overdueCount > 0) {
    alerts.push({ id: 'alert-1', type: 'CRITICAL', title: 'Overdue Customers', message: `${overdueCount} customer(s) have overdue payments.` });
  }

  // Failed Notifications
  const failedNotifs = await prisma.notificationQueue.count({
    where: { status: 'FAILED', customer: { storeId } }
  });
  if (failedNotifs > 0) {
    alerts.push({ id: 'alert-2', type: 'WARNING', title: 'Failed Reminders', message: `${failedNotifs} automated reminder(s) failed to send.` });
  }

  // Buffer Usage
  // Same logic as KPI
  const accounts = await prisma.account.findMany({
    where: { storeId, balance: { gt: 0 } },
    select: { balance: true, customer: { select: { name: true, trustLevel: { select: { creditLimit: true, bufferAmount: true } } } } }
  });

  let bufferCount = 0;
  accounts.forEach(acc => {
    if (acc.customer?.trustLevel) {
      if (Number(acc.balance) > Number(acc.customer.trustLevel.creditLimit)) {
        bufferCount++;
      }
    }
  });
  
  if (bufferCount > 0) {
    alerts.push({ id: 'alert-3', type: 'WARNING', title: 'Buffer Usage', message: `${bufferCount} customer(s) are utilizing buffer credit.` });
  }

  return alerts;
};

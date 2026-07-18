import * as workspaceRepo from '../repository/customer-workspace.repository.js';
import { CustomerWorkspaceDto } from '../dto/customer-workspace.dto.js';

export const getCustomerWorkspace = async (customerId) => {
  const [
    customer,
    events,
    recentInvoices,
    recentPayments,
    recentReminders,
    overrides,
    creationAudit,
    invoiceAgg,
    paymentAgg,
    overdueSalesAgg,
    activeSalesAgg,
    oldestOverdueSchedule,
    closestUpcomingSchedule,
    paidSchedules,
    ledgerOutstanding
  ] = await workspaceRepo.getWorkspaceRawData(customerId);

  if (!customer || customer.deletedAt) {
    throw { status: 404, message: 'Customer not found.' };
  }

  // 1. Core Variables
  const balance = Number(customer.account?.balance || 0);
  const creditLimit = Number(customer.trustLevel?.creditLimit || 0);
  const bufferLimit = Number(customer.trustLevel?.bufferAmount || 0);
  const totalLimit = creditLimit + bufferLimit;

  // 2. Financial Metrics
  const bufferUsed = balance > creditLimit ? Math.min(balance - creditLimit, bufferLimit) : 0;
  const availableCredit = Math.max(totalLimit - balance, 0);

  const overdueAmount = Number(overdueSalesAgg._sum.total || 0);
  const currentDue = Number(activeSalesAgg._sum.total || 0);
  let overdueDays = 0;

  const now = new Date();
  if (oldestOverdueSchedule) {
    const diffTime = Math.abs(now - new Date(oldestOverdueSchedule.dueDate));
    overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  const activeInvoicesCount = Number(invoiceAgg._count.id || 0);

  // Collection status
  let collectionStatus = 'ACTIVE';
  if (overdueAmount > 0) {
    collectionStatus = 'OVERDUE';
  } else if (balance === 0) {
    collectionStatus = 'PAID';
  }

  // 3. Analytics
  // Average Payment Days & Delay
  let totalPaymentDays = 0;
  paidSchedules.forEach(schedule => {
    if (schedule.completedAt) {
      const duration = new Date(schedule.completedAt) - new Date(schedule.createdAt);
      totalPaymentDays += duration / (1000 * 60 * 60 * 24);
    }
  });

  const avgPaymentDays = paidSchedules.length > 0 ? Math.round(totalPaymentDays / paidSchedules.length) : 0;

  // Collection Success Rate
  const totalSchedulesCount = activeInvoicesCount;
  const collectionSuccessRate = totalSchedulesCount > 0 ? Math.round((paidSchedules.length / totalSchedulesCount) * 100) : 100;

  // Lifetime Value
  const clv = Number(paymentAgg._sum.amount || 0);

  // Credit Utilization
  const creditUtilization = totalLimit > 0 ? Math.round((balance / totalLimit) * 100) : 0;

  // Collection score & Risk rating
  let collectionScore = 100;
  if (overdueDays > 0) collectionScore -= Math.min(overdueDays * 2, 50);
  if (overrides.length > 0) collectionScore -= Math.min(overrides.length * 5, 30);
  collectionScore = Math.max(collectionScore, 0);

  let riskLevel = 'LOW';
  if (collectionScore < 50 || overdueDays > 30) {
    riskLevel = 'HIGH';
  } else if (collectionScore < 85 || overdueDays > 0) {
    riskLevel = 'MEDIUM';
  }

  // Summary Metrics DTO
  const summary = {
    outstandingBalance: balance,
    creditLimit,
    availableCredit,
    bufferUsed,
    currentDue,
    overdueAmount,
    overdueDays,
    lastPaymentDate: recentPayments[0] ? recentPayments[0].receivedAt || recentPayments[0].createdAt : null,
    lastPaymentAmount: recentPayments[0] ? Number(recentPayments[0].amount) : 0,
    lastPurchaseDate: recentInvoices[0] ? recentInvoices[0].createdAt : null,
    lastPurchaseAmount: recentInvoices[0] ? Number(recentInvoices[0].total) : 0,
    activeInvoicesCount,
    collectionStatus
  };

  const credit = {
    creditLimit,
    bufferAmount: bufferLimit,
    totalAvailable: totalLimit,
    utilizationPercent: creditUtilization
  };

  const analytics = {
    totalCreditGiven: Number(invoiceAgg._sum.total || 0),
    totalPayments: clv,
    currentOutstanding: balance,
    averageInvoiceSize: activeInvoicesCount > 0 ? Number(invoiceAgg._sum.total || 0) / activeInvoicesCount : 0,
    averagePaymentDays: avgPaymentDays,
    highestOutstanding: ledgerOutstanding.reduce((max, entry) => Math.max(max, Number(entry.balanceAfter)), 0),
    latePaymentCount: overdueAmount > 0 ? 1 : 0,
    numberOfOverrides: overrides.length,
    collectionSuccessRate: Math.min(collectionSuccessRate, 100),
    clv,
    creditUtilizationPercent: creditUtilization,
    riskRating: riskLevel,
    collectionScore
  };

  // Build timeline from Event logs
  const timeline = events.map(e => ({
    id: e.id,
    type: e.type,
    title: e.title,
    description: e.description,
    date: e.createdAt
  }));

  // Fallback for older seeded database data without event logs
  if (timeline.length === 0) {
    timeline.push({
      id: customer.id,
      type: 'CREATION',
      title: 'Customer Onboarded',
      description: `Customer was onboarded by ${creationAudit?.user?.name || 'Staff'}.`,
      date: customer.createdAt
    });
  }

  const responseDto = CustomerWorkspaceDto.toResponse(
    {
      ...customer,
      trustLevelName: customer.trustLevel?.name || 'Unassigned',
      createdByName: creationAudit?.user?.name || 'System'
    },
    summary,
    credit,
    analytics,
    timeline,
    recentInvoices.map(sale => ({
      id: sale.id,
      invoiceNumber: sale.invoiceNumber,
      invoiceDate: sale.createdAt,
      dueDate: sale.collectionSchedules?.[0]?.dueDate || null,
      amount: Number(sale.total),
      outstanding: sale.collectionSchedules?.[0]?.status !== 'PAID' ? Number(sale.total) : 0,
      status: sale.status,
      createdBy: sale.createdBy
    })),
    recentPayments.map(pay => ({
      id: pay.id,
      receiptNumber: pay.paymentNumber,
      date: pay.receivedAt || pay.createdAt,
      amount: Number(pay.amount),
      mode: pay.paymentMethod,
      receivedBy: pay.receiver?.name || 'System',
      referenceNumber: pay.paymentReference || pay.gatewayReference || '-'
    })),
    recentReminders.map(rem => ({
      id: rem.id,
      date: rem.createdAt,
      type: rem.channel,
      status: rem.status,
      messagePreview: rem.message,
      sentBy: 'System',
      scheduleId: rem.scheduleId
    }))
  );

  return responseDto;
};

export const getLedger = async (customerId, page = 1, limit = 50) => {
  const { data, total } = await workspaceRepo.getPaginatedLedger(customerId, Number(page), Number(limit));
  return {
    data: data.map(entry => ({
      id: entry.id,
      date: entry.createdAt,
      reference: entry.description,
      type: entry.transactionType,
      debit: ['CREDIT', 'INTEREST', 'PENALTY'].includes(entry.transactionType) ? Number(entry.amount) : 0,
      credit: ['PAYMENT', 'REVERSAL', 'WRITE_OFF', 'ADJUSTMENT'].includes(entry.transactionType) ? Number(entry.amount) : 0,
      runningBalance: Number(entry.balanceAfter),
      createdBy: entry.performer?.name || 'System'
    })),
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    }
  };
};

export const getInvoices = async (customerId, page = 1, limit = 50) => {
  const { data, total } = await workspaceRepo.getPaginatedInvoices(customerId, Number(page), Number(limit));
  return {
    data: data.map(sale => ({
      id: sale.id,
      invoiceNumber: sale.invoiceNumber,
      invoiceDate: sale.createdAt,
      dueDate: sale.collectionSchedules?.[0]?.dueDate || null,
      amount: Number(sale.total),
      outstanding: sale.collectionSchedules?.[0]?.status !== 'PAID' ? Number(sale.total) : 0,
      status: sale.status,
      createdBy: sale.createdBy
    })),
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    }
  };
};

export const getPayments = async (customerId, page = 1, limit = 50) => {
  const { data, total } = await workspaceRepo.getPaginatedPayments(customerId, Number(page), Number(limit));
  return {
    data: data.map(pay => ({
      id: pay.id,
      receiptNumber: pay.paymentNumber,
      date: pay.receivedAt || pay.createdAt,
      amount: Number(pay.amount),
      mode: pay.paymentMethod,
      receivedBy: pay.receiver?.name || 'System',
      referenceNumber: pay.paymentReference || pay.gatewayReference || '-'
    })),
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    }
  };
};

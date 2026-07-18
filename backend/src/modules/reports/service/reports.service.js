import * as reportsRepo from '../repository/reports.repository.js';
import { prisma } from '../../../config/database.js';

export const getCustomerLedger = async (filters) => {
  return await reportsRepo.getCustomerLedger(filters);
};

export const getOutstandingCustomers = async (filters) => {
  return await reportsRepo.getOutstandingCustomers(filters);
};

export const getPayments = async (filters) => {
  return await reportsRepo.getPayments(filters);
};

export const getCreditSales = async (filters) => {
  return await reportsRepo.getCreditSales(filters);
};

export const getCollections = async (filters) => {
  return await reportsRepo.getCollections(filters);
};

export const getTrustLevelSummary = async (storeId) => {
  const trustLevels = await reportsRepo.getTrustLevelSummary(storeId);
  
  return trustLevels.map(tl => {
    let totalOutstanding = 0;
    let bufferUsageCount = 0;
    
    tl.customers.forEach(customer => {
      const balance = Number(customer.account?.balance || 0);
      totalOutstanding += balance;
      if (balance > Number(tl.creditLimit)) {
        bufferUsageCount++;
      }
    });

    return {
      id: tl.id,
      name: tl.name,
      customerCount: tl._count.customers,
      totalOutstanding,
      averageOutstanding: tl._count.customers > 0 ? (totalOutstanding / tl._count.customers).toFixed(2) : 0,
      bufferUsageCount,
      creditLimit: tl.creditLimit
    };
  });
};

export const getAuditLogs = async (filters) => {
  return await reportsRepo.getAuditLogs(filters);
};

/**
 * Format CSV Helper
 */
export const convertToCSV = (data, headers, mapper) => {
  const lines = [];
  lines.push(headers.join(','));
  
  for (const item of data) {
    const row = mapper(item).map(val => {
      if (val === null || val === undefined) return '';
      // Escape quotes
      const strVal = String(val).replace(/"/g, '""');
      return `"${strVal}"`;
    });
    lines.push(row.join(','));
  }
  
  return lines.join('\n');
};

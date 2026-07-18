import * as reportsService from '../service/reports.service.js';

const getFilters = (req) => {
  const { page, limit, startDate, endDate, customerId, status, paymentMethod, sort, minOutstanding, action, userId, format } = req.query;
  return {
    storeId: req.user.storeId,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 50,
    startDate, endDate, customerId, status, paymentMethod, sort, minOutstanding, action, userId, format
  };
};

const handleExport = (res, data, filename, headers, mapper) => {
  const csv = reportsService.convertToCSV(data, headers, mapper);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=${filename}.csv`);
  res.status(200).send(csv);
};

export const getCustomerLedger = async (req, res, next) => {
  try {
    const filters = getFilters(req);
    // If exporting, fetch max limit
    if (filters.format === 'csv') filters.limit = 10000;
    
    const data = await reportsService.getCustomerLedger(filters);
    
    if (filters.format === 'csv') {
      return handleExport(res, data.entries, 'customer_ledger', 
        ['Date', 'Type', 'Amount', 'Balance', 'Reference'], 
        (item) => [
          new Date(item.createdAt).toLocaleString(), 
          item.transactionType, 
          item.amount, 
          item.balanceAfter, 
          item.creditSale?.invoiceNumber || item.payment?.paymentNumber || 'Manual'
        ]);
    }
    
    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

export const getOutstandingCustomers = async (req, res, next) => {
  try {
    const filters = getFilters(req);
    if (filters.format === 'csv') filters.limit = 10000;
    
    const data = await reportsService.getOutstandingCustomers(filters);
    
    if (filters.format === 'csv') {
      return handleExport(res, data.accounts, 'outstanding_customers', 
        ['Customer', 'Phone', 'Trust Level', 'Outstanding', 'Credit Limit'], 
        (item) => [
          item.customer?.name, 
          item.customer?.phone, 
          item.customer?.trustLevel?.name || 'None', 
          item.balance, 
          item.customer?.trustLevel?.creditLimit || 0
        ]);
    }

    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

export const getPayments = async (req, res, next) => {
  try {
    const filters = getFilters(req);
    if (filters.format === 'csv') filters.limit = 10000;

    const data = await reportsService.getPayments(filters);
    
    if (filters.format === 'csv') {
      return handleExport(res, data.payments, 'payment_history', 
        ['Date', 'Receipt No', 'Customer', 'Amount', 'Method', 'Status'], 
        (item) => [
          new Date(item.createdAt).toLocaleString(), 
          item.paymentNumber, 
          item.customer?.name, 
          item.amount, 
          item.paymentMethod, 
          item.paymentStatus
        ]);
    }

    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

export const getCreditSales = async (req, res, next) => {
  try {
    const filters = getFilters(req);
    if (filters.format === 'csv') filters.limit = 10000;

    const data = await reportsService.getCreditSales(filters);
    
    if (filters.format === 'csv') {
      return handleExport(res, data.sales, 'credit_sales', 
        ['Date', 'Invoice No', 'Customer', 'Amount', 'Status'], 
        (item) => [
          new Date(item.createdAt).toLocaleString(), 
          item.invoiceNumber, 
          item.customer?.name, 
          item.total, 
          item.status
        ]);
    }

    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

export const getCollections = async (req, res, next) => {
  try {
    const filters = getFilters(req);
    if (filters.format === 'csv') filters.limit = 10000;

    const data = await reportsService.getCollections(filters);
    
    if (filters.format === 'csv') {
      return handleExport(res, data.collections, 'collections', 
        ['Due Date', 'Customer', 'Invoice', 'Status', 'Reminders Sent'], 
        (item) => [
          new Date(item.dueDate).toLocaleDateString(), 
          item.customer?.name, 
          item.sale?.invoiceNumber, 
          item.status, 
          item._count?.reminders || 0
        ]);
    }

    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

export const getTrustLevels = async (req, res, next) => {
  try {
    const data = await reportsService.getTrustLevelSummary(req.user.storeId);
    
    if (req.query.format === 'csv') {
      return handleExport(res, data, 'trust_levels', 
        ['Trust Level', 'Customer Count', 'Total Outstanding', 'Buffer Users'], 
        (item) => [item.name, item.customerCount, item.totalOutstanding, item.bufferUsageCount]);
    }

    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const filters = getFilters(req);
    if (filters.format === 'csv') filters.limit = 10000;

    const data = await reportsService.getAuditLogs(filters);
    
    if (filters.format === 'csv') {
      return handleExport(res, data.logs, 'audit_logs', 
        ['Date', 'User', 'Action', 'Resource', 'Details'], 
        (item) => [
          new Date(item.createdAt).toLocaleString(), 
          item.user?.name, 
          item.action, 
          item.resourceType, 
          JSON.stringify(item.details)
        ]);
    }

    res.status(200).json({ success: true, data });
  } catch (error) { next(error); }
};

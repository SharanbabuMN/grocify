import { prisma } from '../../../config/database.js';

/**
 * Generates a unique sequential invoice number per store per year.
 * Uses the Sequence table to avoid race conditions within a transaction.
 */
export const generateInvoiceNumber = async (storeId, tx) => {
  const currentYear = new Date().getFullYear();
  const sequenceName = `INVOICE_${currentYear}`;

  const sequence = await tx.sequence.upsert({
    where: {
      storeId_name: { storeId, name: sequenceName },
    },
    update: {
      value: { increment: 1 },
    },
    create: {
      storeId,
      name: sequenceName,
      value: 1,
    },
  });

  return `INV-${currentYear}-${String(sequence.value).padStart(6, '0')}`;
};

/**
 * Creates a credit sale and its line items in a single Prisma create call.
 */
export const createCreditSaleWithItems = async (data, tx) => {
  return await tx.creditSale.create({
    data,
    include: {
      items: true,
      customer: { select: { id: true, name: true, customerCode: true, phone: true, status: true } },
      overrideLogs: true,
    },
  });
};

/**
 * Updates the status of a credit sale (e.g. REVERSED, CANCELLED).
 */
export const updateCreditSaleStatus = async (id, status, tx = prisma) => {
  return await tx.creditSale.update({
    where: { id },
    data: { status },
    include: {
      items: true,
      customer: { select: { id: true, name: true, customerCode: true } },
    },
  });
};

/**
 * Fetch a single sale by ID with full relational data including ledger entry.
 */
export const getCreditSaleById = async (id, tx = prisma) => {
  const sale = await tx.creditSale.findUnique({
    where: { id },
    include: {
      items: true,
      customer: {
        select: {
          id: true,
          name: true,
          customerCode: true,
          phone: true,
          status: true,
        },
      },
      overrideLogs: true,
    },
  });

  if (!sale) return null;

  // Fetch the associated ledger entry for this sale
  const ledgerEntry = await tx.ledgerEntry.findFirst({
    where: {
      referenceId: sale.id,
      referenceType: 'CREDIT_SALE',
    },
    select: {
      id: true,
      transactionType: true,
      amount: true,
      balanceBefore: true,
      balanceAfter: true,
      description: true,
      createdAt: true,
    },
  });

  return { ...sale, ledgerEntry };
};

/**
 * Paginated + filtered list of credit sales.
 */
export const getCreditSales = async (queryOptions, tx = prisma) => {
  const {
    skip = 0,
    take = 20,
    customerId,
    status,
    invoiceNumber,
    search,
    dateFrom,
    dateTo,
    orderBy = { createdAt: 'desc' },
  } = queryOptions;

  const where = {};

  if (customerId) where.customerId = customerId;
  if (status) where.status = status;
  if (invoiceNumber) where.invoiceNumber = { contains: invoiceNumber, mode: 'insensitive' };

  if (search) {
    where.OR = [
      { invoiceNumber: { contains: search, mode: 'insensitive' } },
      { customer: { name: { contains: search, mode: 'insensitive' } } },
      { remarks: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (dateFrom || dateTo) {
    where.saleDate = {};
    if (dateFrom) where.saleDate.gte = new Date(dateFrom);
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      where.saleDate.lte = end;
    }
  }

  const [data, total] = await Promise.all([
    tx.creditSale.findMany({
      skip,
      take,
      where,
      orderBy,
      include: {
        customer: { select: { id: true, name: true, customerCode: true } },
      },
    }),
    tx.creditSale.count({ where }),
  ]);

  return { data, total };
};

/**
 * Fetch account + trust level for a customer — used for credit summary display.
 */
export const getCustomerCreditAccount = async (customerId, tx = prisma) => {
  return await tx.account.findUnique({
    where: { customerId },
    include: {
      customer: {
        include: { trustLevel: true },
      },
    },
  });
};

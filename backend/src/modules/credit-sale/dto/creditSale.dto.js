/**
 * Credit Sale DTO Layer
 * Never expose Prisma objects directly. Map all output through these functions.
 */

export const toCreditSaleItemDTO = (item) => {
  if (!item) return null;
  return {
    id: item.id,
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
    discount: Number(item.discount || 0),
    total: Number(item.total),
  };
};

export const toCreditSaleDTO = (sale) => {
  if (!sale) return null;
  return {
    id: sale.id,
    invoiceNumber: sale.invoiceNumber,
    saleDate: sale.saleDate,
    status: sale.status,
    subtotal: Number(sale.subtotal),
    discount: Number(sale.discount),
    tax: Number(sale.tax),
    total: Number(sale.total),
    remarks: sale.remarks || null,
    createdAt: sale.createdAt,
    updatedAt: sale.updatedAt,

    customer: sale.customer
      ? {
          id: sale.customer.id,
          name: sale.customer.name,
          customerCode: sale.customer.customerCode,
          phone: sale.customer.phone,
          status: sale.customer.status,
        }
      : null,

    items: Array.isArray(sale.items) ? sale.items.map(toCreditSaleItemDTO) : [],

    overrideLogs: Array.isArray(sale.overrideLogs)
      ? sale.overrideLogs.map((log) => ({
          id: log.id,
          reason: log.reason,
          amountExceeded: Number(log.amountExceeded),
          oldAvailableCredit: Number(log.oldAvailableCredit),
          newOutstanding: Number(log.newOutstanding),
          createdAt: log.createdAt,
        }))
      : [],

    ledgerEntry: sale.ledgerEntry || null,
  };
};

export const toCreditSaleSummaryDTO = (sale) => {
  if (!sale) return null;
  return {
    id: sale.id,
    invoiceNumber: sale.invoiceNumber,
    saleDate: sale.saleDate,
    status: sale.status,
    total: Number(sale.total),
    createdAt: sale.createdAt,
    customer: sale.customer
      ? { id: sale.customer.id, name: sale.customer.name }
      : null,
  };
};

export const toCustomerCreditSummaryDTO = (account, trustLevel) => {
  if (!account) return null;
  const creditLimit = Number(trustLevel?.creditLimit || 0);
  const bufferAmount = Number(trustLevel?.bufferAmount || 0);
  const currentBalance = Number(account.balance);
  const availableCredit = creditLimit + bufferAmount - currentBalance;

  return {
    accountId: account.id,
    currentBalance,
    creditLimit,
    bufferAmount,
    availableCredit: Math.max(0, availableCredit),
    accountStatus: account.status,
    trustLevel: trustLevel
      ? {
          id: trustLevel.id,
          name: trustLevel.name,
          paymentDeadlineDays: trustLevel.paymentDeadlineDays,
        }
      : null,
  };
};

import { prisma } from '../../../config/database.js';
import * as creditSaleRepo from '../repository/creditSale.repository.js';
import { getAccountById, applyLedgerTransaction } from '../../ledger/repository/ledger.repository.js';
import { calculateAccountMetrics } from '../../ledger/service/ledger.service.js';
import { toCreditSaleDTO, toCreditSaleSummaryDTO, toCustomerCreditSummaryDTO } from '../dto/creditSale.dto.js';
import eventBus, { EVENTS } from '../../../common/events/eventBus.js';

/**
 * Creates a credit sale with full financial validation inside a single transaction.
 *
 * Bug fixes applied:
 *  - user.userId (not user.id) — auth middleware attaches userId
 *  - user.role (string, not user.role.name) — middleware attaches role as string
 *  - referenceId UUID: sale created first, then ledger entry created with sale.id
 */
export const createCreditSale = async (data, user, ipAddress, userAgent) => {
  const { customerId, saleDate, items, discount = 0, tax = 0, remarks, overrideReason } = data;

  // Use user.userId — this is what the auth middleware attaches
  const performerId = user.userId;

  return await prisma.$transaction(async (tx) => {
    // 1. Validate customer and account
    const customer = await tx.customer.findUnique({
      where: { id: customerId },
      include: { trustLevel: true, account: true },
    });

    if (!customer) {
      throw { status: 404, message: 'Customer not found.' };
    }
    if (customer.status === 'BLOCKED') {
      throw { status: 400, message: 'Customer is blocked and cannot make credit purchases.' };
    }
    if (customer.status !== 'ACTIVE') {
      throw { status: 400, message: 'Customer is not active.' };
    }
    if (!customer.trustLevel || !customer.trustLevel.isActive) {
      throw { status: 400, message: 'Customer trust level is inactive or missing.' };
    }
    if (!customer.account) {
      throw { status: 400, message: 'Customer financial account not found. Account may still be initializing.' };
    }
    if (customer.account.status !== 'ACTIVE') {
      throw { status: 400, message: `Customer account is ${customer.account.status}.` };
    }

    const account = await getAccountById(customer.account.id, tx);

    // 2. Backend calculates totals — never trust frontend totals
    const itemsSubtotal = items.reduce((acc, item) => {
      const itemDiscount = Number(item.discount || 0);
      const lineTotal = (Number(item.quantity) * Number(item.unitPrice)) - itemDiscount;
      return acc + lineTotal;
    }, 0);

    const subtotal = itemsSubtotal;
    const invoiceDiscount = Number(discount);
    const invoiceTax = Number(tax);
    const total = subtotal - invoiceDiscount + invoiceTax;

    if (total <= 0) {
      throw { status: 400, message: 'Sale total must be greater than zero.' };
    }

    // 3. Credit Limit Validation
    const metrics = calculateAccountMetrics(account);
    const newOutstanding = metrics.currentBalance + total;

    let saleStatus = 'APPROVED';
    let amountExceeded = 0;

    if (newOutstanding > metrics.creditLimit) {
      if (newOutstanding <= metrics.creditLimit + metrics.buffer) {
        // Within buffer — auto-approve; emit BUFFER_USED event later
      } else {
        // Exceeds maximum credit (limit + buffer)
        amountExceeded = newOutstanding - (metrics.creditLimit + metrics.buffer);

        if (!overrideReason) {
          throw {
            status: 403,
            message: 'Override Required: Sale exceeds maximum available credit.',
            data: { metrics, amountExceeded, requiredAction: 'OVERRIDE' },
          };
        }

        // user.role is a string — fix for bug #2
        if (!user.permissions || !user.permissions.includes('CREDIT_OVERRIDE')) {
          throw { status: 403, message: 'Only authorized roles can override credit limits.' };
        }
      }
    }

    // 4. Generate invoice number (atomic via Sequence table)
    const invoiceNumber = await creditSaleRepo.generateInvoiceNumber(customer.storeId, tx);

    // 5. Create Credit Sale FIRST (so we have sale.id for the ledger referenceId)
    const saleDateValue = saleDate ? new Date(saleDate) : new Date();

    const sale = await creditSaleRepo.createCreditSaleWithItems(
      {
        invoiceNumber,
        customerId: customer.id,
        accountId: account.id,
        storeId: customer.storeId,
        saleDate: saleDateValue,
        subtotal,
        discount: invoiceDiscount,
        tax: invoiceTax,
        total,
        remarks: remarks || null,
        status: saleStatus,
        createdBy: performerId,
        items: {
          create: items.map((item) => {
            const itemDiscount = Number(item.discount || 0);
            const lineTotal = (Number(item.quantity) * Number(item.unitPrice)) - itemDiscount;
            return {
              productName: item.productName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              discount: itemDiscount,
              total: lineTotal,
            };
          }),
        },
      },
      tx
    );

    // 6. Create Ledger Entry AFTER sale (now we have sale.id for referenceId — fixes UUID bug #3)
    const balanceBefore = parseFloat(account.balance);
    const balanceAfter = balanceBefore + total;

    const ledgerData = {
      customerId: customer.id,
      storeId: customer.storeId,
      transactionType: 'CREDIT',
      amount: total,
      balanceBefore,
      balanceAfter,
      referenceType: 'CREDIT_SALE',
      referenceId: sale.id, // Valid UUID — sale already created
      description: `Credit Sale: ${invoiceNumber}`,
      performedBy: performerId,
    };

    const { ledgerEntry } = await applyLedgerTransaction(
      account.id,
      ledgerData,
      balanceAfter,
      account.updatedAt,
      tx
    );

    // 7. Record Override Log if applicable
    if (amountExceeded > 0 && overrideReason) {
      await tx.overrideLog.create({
        data: {
          saleId: sale.id,
          customerId: customer.id,
          approvedBy: performerId,
          reason: overrideReason,
          amountExceeded,
          oldAvailableCredit: metrics.availableCredit,
          newOutstanding,
        },
      });
    }

    // 8. Audit Log
    await tx.auditLog.create({
      data: {
        userId: performerId,
        action: 'CREDIT_SALE_CREATED',
        entityName: 'CreditSale',
        entityId: sale.id,
        oldValue: { balance: balanceBefore },
        newValue: { balance: balanceAfter, total, invoiceNumber },
        ipAddress,
        userAgent,
      },
    });

    // 9. Publish Events (fire-and-forget — outside the transaction scope)
    eventBus.emit(EVENTS.CREDIT_SALE_APPROVED, { sale, metrics });

    if (newOutstanding > metrics.creditLimit && newOutstanding <= metrics.creditLimit + metrics.buffer) {
      eventBus.emit(EVENTS.BUFFER_USED, { sale, newOutstanding, limit: metrics.creditLimit });
    }

    return toCreditSaleDTO({ ...sale, ledgerEntry });
  });
};

/**
 * Paginated + filtered list of credit sales.
 */
export const getCreditSales = async (queryOptions) => {
  const result = await creditSaleRepo.getCreditSales(queryOptions);
  return {
    data: result.data.map(toCreditSaleSummaryDTO),
    total: result.total,
  };
};

/**
 * Fetch a single credit sale by ID with full detail.
 */
export const getCreditSaleById = async (id) => {
  const sale = await creditSaleRepo.getCreditSaleById(id);
  if (!sale) throw { status: 404, message: 'Credit sale not found.' };
  return toCreditSaleDTO(sale);
};

/**
 * Reverse an APPROVED credit sale.
 * Only OWNER or SUPER_ADMIN can reverse.
 * Bug fix: user.role is a string, not user.role.name.
 */
export const reverseCreditSale = async (id, user, reason, ipAddress, userAgent) => {
  const performerId = user.userId;

  return await prisma.$transaction(async (tx) => {
    // Bug fix #2: user.role is a string (e.g. "OWNER"), not user.role.name
    if (user.role !== 'OWNER' && user.role !== 'SUPER_ADMIN') {
      throw { status: 403, message: 'Only an OWNER can reverse a credit sale.' };
    }

    const sale = await creditSaleRepo.getCreditSaleById(id, tx);
    if (!sale) throw { status: 404, message: 'Credit sale not found.' };
    if (sale.status !== 'APPROVED') {
      throw { status: 400, message: `Sale is in ${sale.status} state and cannot be reversed.` };
    }

    const account = await getAccountById(sale.accountId, tx);

    const balanceBefore = parseFloat(account.balance);
    const balanceAfter = Math.max(0, balanceBefore - parseFloat(sale.total));

    const ledgerData = {
      customerId: sale.customerId,
      storeId: sale.storeId,
      transactionType: 'REVERSAL',
      amount: parseFloat(sale.total), // Positive magnitude; direction shown by type + balance change
      balanceBefore,
      balanceAfter,
      referenceType: 'CREDIT_SALE',
      referenceId: sale.id,
      description: `Reversal of ${sale.invoiceNumber}: ${reason}`,
      performedBy: performerId,
    };


    const { ledgerEntry } = await applyLedgerTransaction(
      account.id,
      ledgerData,
      balanceAfter,
      account.updatedAt,
      tx
    );

    const updatedSale = await creditSaleRepo.updateCreditSaleStatus(sale.id, 'REVERSED', tx);

    await tx.auditLog.create({
      data: {
        userId: performerId,
        action: 'CREDIT_SALE_REVERSED',
        entityName: 'CreditSale',
        entityId: sale.id,
        newValue: { reason, ledgerEntryId: ledgerEntry.id },
        ipAddress,
        userAgent,
      },
    });

    return toCreditSaleDTO(updatedSale);
  });
};

/**
 * Returns credit summary for a customer — used by the Create Sale form sidebar.
 */
export const getCustomerCreditSummary = async (customerId) => {
  const account = await creditSaleRepo.getCustomerCreditAccount(customerId);
  if (!account) {
    throw { status: 404, message: 'Customer account not found.' };
  }
  return toCustomerCreditSummaryDTO(account, account.customer?.trustLevel);
};

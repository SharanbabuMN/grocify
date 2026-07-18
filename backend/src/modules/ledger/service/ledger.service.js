import { prisma } from '../../../config/database.js';
import * as ledgerRepo from '../repository/ledger.repository.js';
import eventBus from '../../../common/events/eventBus.js';

/**
 * Validates if the account exists, is active, and the transaction is mathematically valid.
 */
const validateTransaction = (account, amount, transactionType) => {
  if (!account) {
    throw { status: 404, message: 'Account not found.' };
  }
  if (account.status !== 'ACTIVE') {
    throw { status: 400, message: `Account is not active (Status: ${account.status}).` };
  }
  if (parseFloat(amount) <= 0 && !['ADJUSTMENT', 'REVERSAL', 'OPENING_BALANCE'].includes(transactionType)) {
    throw { status: 400, message: 'Amount must be strictly positive for standard transactions.' };
  }
};

/**
 * Calculates the new balance. 
 * We assume balance represents DEBT.
 * Increasing Debt (Positive): CREDIT, PENALTY, INTEREST, OPENING_BALANCE (typically)
 * Decreasing Debt (Negative): PAYMENT, WRITE_OFF
 */
const calculateBalances = (currentBalance, amount, transactionType) => {
  const balanceBefore = parseFloat(currentBalance);
  let balanceAfter = balanceBefore;
  const parsedAmount = parseFloat(amount);

  switch (transactionType) {
    case 'CREDIT':
    case 'PENALTY':
    case 'INTEREST':
      balanceAfter += parsedAmount;
      break;
    case 'PAYMENT':
    case 'WRITE_OFF':
      balanceAfter -= parsedAmount;
      break;
    case 'ADJUSTMENT':
    case 'REVERSAL':
    case 'OPENING_BALANCE':
      // For these types, the amount passed carries the sign.
      balanceAfter += parsedAmount;
      break;
    default:
      throw { status: 400, message: `Unknown transaction type: ${transactionType}` };
  }

  return { balanceBefore, balanceAfter };
};

/**
 * Calculates available credit dynamically.
 */
export const calculateAccountMetrics = (account) => {
  const creditLimit = parseFloat(account.customer?.trustLevel?.creditLimit || 0);
  const buffer = parseFloat(account.customer?.trustLevel?.bufferAmount || 0);
  const currentBalance = parseFloat(account.balance);

  const availableCredit = (creditLimit + buffer) - currentBalance;

  return {
    currentBalance,
    creditLimit,
    buffer,
    availableCredit: availableCredit > 0 ? availableCredit : 0
  };
};

/**
 * Core Financial Engine Function.
 * Wraps everything in a transaction to ensure atomic execution and auditability.
 */
export const createEntry = async (data, ipAddress, userAgent) => {
  const { accountId, transactionType, amount, referenceType, referenceId, description, performedBy } = data;

  return await prisma.$transaction(async (tx) => {
    // 1. Fetch account
    const account = await ledgerRepo.getAccountById(accountId, tx);
    
    // 2. Validate
    validateTransaction(account, amount, transactionType);

    // 3. Calculate Balances
    const { balanceBefore, balanceAfter } = calculateBalances(account.balance, amount, transactionType);

    // 4. Create Ledger and Update Account
    const ledgerData = {
      customerId: account.customerId,
      storeId: account.storeId,
      transactionType,
      amount,
      balanceBefore,
      balanceAfter,
      referenceType,
      referenceId,
      description,
      performedBy
    };

    let result;
    try {
      result = await ledgerRepo.applyLedgerTransaction(accountId, ledgerData, balanceAfter, account.updatedAt, tx);
    } catch (error) {
      if (error.code === 'P2025') {
        throw { status: 409, message: 'Concurrency conflict: Account balance was updated by another transaction.' };
      }
      throw error;
    }

    // 5. Audit Log
    await tx.auditLog.create({
      data: {
        userId: performedBy,
        action: 'LEDGER_ENTRY_CREATED',
        entityName: 'Account',
        entityId: account.id,
        oldValue: { balance: balanceBefore },
        newValue: { balance: balanceAfter, ledgerEntryId: result.ledgerEntry.id },
        ipAddress,
        userAgent
      }
    });

    // 6. Publish Event (after transaction logic)
    // No explicit LEDGER_ENTRY_CREATED event in global EVENTS yet, but can emit dynamically.
    eventBus.emit('LEDGER_ENTRY_CREATED', {
      accountId,
      customerId: account.customerId,
      entry: result.ledgerEntry
    });

    return result.ledgerEntry;
  });
};

export const getAccountDetails = async (customerId) => {
  const account = await ledgerRepo.getAccountByCustomerId(customerId);
  if (!account) {
    throw { status: 404, message: 'Account not found for this customer.' };
  }

  const metrics = calculateAccountMetrics(account);

  return {
    ...account,
    metrics
  };
};

export const getLedger = async (customerId, queryOptions) => {
  const account = await ledgerRepo.getAccountByCustomerId(customerId);
  if (!account) {
    throw { status: 404, message: 'Account not found for this customer.' };
  }

  return await ledgerRepo.getLedgerEntries(account.id, queryOptions);
};

export const getLedgerEntry = async (entryId) => {
  const entry = await ledgerRepo.getLedgerEntryById(entryId);
  if (!entry) {
    throw { status: 404, message: 'Ledger entry not found.' };
  }
  return entry;
};

import { prisma } from '../../../config/database.js';

/**
 * Retrieves an account with row-level locking or standard lookup.
 * Since Prisma handles optimistic concurrency well, we fetch it normally inside a transaction.
 */
export const getAccountById = async (accountId, tx = prisma) => {
  return await tx.account.findUnique({
    where: { id: accountId },
    include: {
      customer: {
        include: { trustLevel: true }
      }
    }
  });
};

export const getAccountByCustomerId = async (customerId, tx = prisma) => {
  return await tx.account.findUnique({
    where: { customerId },
    include: {
      customer: {
        include: { trustLevel: true }
      }
    }
  });
};

export const createAccount = async (data, tx = prisma) => {
  return await tx.account.create({
    data
  });
};

/**
 * Executes a ledger entry creation and account balance update atomically.
 * We use an explicit transaction block or pass the tx context from the service.
 */
export const applyLedgerTransaction = async (accountId, ledgerData, newBalance, previousUpdatedAt, tx) => {
  // We use the provided transaction to ensure atomicity
  const updatedAccount = await tx.account.update({
    where: { 
      id: accountId,
      // Optimistic concurrency control: ensure nobody else updated the account
      updatedAt: previousUpdatedAt 
    },
    data: {
      balance: newBalance
    }
  });

  const ledgerEntry = await tx.ledgerEntry.create({
    data: {
      ...ledgerData,
      accountId
    }
  });

  return { updatedAccount, ledgerEntry };
};

export const getLedgerEntries = async (accountId, queryOptions = {}, tx = prisma) => {
  const { skip = 0, take = 50, orderBy = { createdAt: 'desc' }, where = {} } = queryOptions;
  
  const [data, total] = await Promise.all([
    tx.ledgerEntry.findMany({
      where: { ...where, accountId },
      skip,
      take,
      orderBy,
      include: {
        performer: {
          select: { id: true, name: true }
        }
      }
    }),
    tx.ledgerEntry.count({
      where: { ...where, accountId }
    })
  ]);

  return { data, total };
};

export const getLedgerEntryById = async (id, tx = prisma) => {
  return await tx.ledgerEntry.findUnique({
    where: { id },
    include: {
      performer: { select: { id: true, name: true } },
      account: { select: { id: true, balance: true, accountType: true } }
    }
  });
};

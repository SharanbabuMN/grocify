import * as ledgerService from '../service/ledger.service.js';

export const getAccount = async (req, res, next) => {
  try {
    const accountDetails = await ledgerService.getAccountDetails(req.params.customerId);
    res.status(200).json({
      success: true,
      data: accountDetails
    });
  } catch (error) {
    next(error);
  }
};

export const getLedger = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, transactionType } = req.query;
    
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    
    const where = {};
    if (transactionType) {
      where.transactionType = transactionType;
    }

    const result = await ledgerService.getLedger(req.params.customerId, { skip, take, where });
    
    res.status(200).json({
      success: true,
      data: result.data,
      meta: {
        total: result.total,
        page: Number(page),
        limit: take,
        totalPages: Math.ceil(result.total / take)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getLedgerEntry = async (req, res, next) => {
  try {
    const entry = await ledgerService.getLedgerEntry(req.params.entryId);
    res.status(200).json({
      success: true,
      data: entry
    });
  } catch (error) {
    next(error);
  }
};

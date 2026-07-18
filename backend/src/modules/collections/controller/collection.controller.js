import * as collectionService from '../service/collection.service.js';

export const getCollections = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, status, customerId, overdue } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    
    let where = {};
    if (status) where.status = status;
    if (customerId) where.customerId = customerId;
    if (overdue === 'true') {
      where.status = 'OVERDUE';
    }

    const result = await collectionService.getCollections({ skip, take: Number(limit), where });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getCollectionById = async (req, res, next) => {
  try {
    const collection = await collectionService.getCollectionById(req.params.id);
    res.status(200).json({ success: true, data: collection });
  } catch (error) {
    next(error);
  }
};

export const runSchedulerManually = async (req, res, next) => {
  try {
    const result = await collectionService.runSchedulerManually();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const sendManualReminder = async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const result = await collectionService.triggerManualReminder(req.params.id, req.user, ipAddress, userAgent);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

import * as trustLevelService from '../service/trust-level.service.js';

const getUserContext = (req) => ({
  userId: req.user.userId,
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
});

export const getAll = async (req, res, next) => {
  try {
    const { page, limit, search, status, sortBy, sortOrder } = req.query;
    const result = await trustLevelService.getAllTrustLevels({ page, limit, search, status, sortBy, sortOrder });
    
    res.status(200).json({
      success: true,
      message: 'Trust levels retrieved successfully',
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const result = await trustLevelService.getTrustLevelById(req.params.id);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const result = await trustLevelService.createTrustLevel(req.body, getUserContext(req));
    res.status(201).json({
      success: true,
      message: 'Trust Level created successfully',
      data: result,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const result = await trustLevelService.updateTrustLevel(req.params.id, req.body, getUserContext(req));
    res.status(200).json({
      success: true,
      message: 'Trust Level updated successfully',
      data: result,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const result = await trustLevelService.updateStatus(req.params.id, isActive, getUserContext(req));
    res.status(200).json({
      success: true,
      message: `Trust Level ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: result,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await trustLevelService.deleteTrustLevel(req.params.id, getUserContext(req));
    res.status(200).json({
      success: true,
      message: 'Trust Level deleted successfully',
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

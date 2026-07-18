import * as policyService from '../service/collection-policy.service.js';

export const createPolicy = async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const policy = await policyService.createPolicy(req.user.storeId, req.body, req.user, ipAddress, userAgent);
    
    res.status(201).json({ success: true, data: policy });
  } catch (error) {
    next(error);
  }
};

export const updatePolicy = async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const policy = await policyService.updatePolicy(req.params.id, req.body, req.user, ipAddress, userAgent);
    
    res.status(200).json({ success: true, data: policy });
  } catch (error) {
    next(error);
  }
};

export const getPolicies = async (req, res, next) => {
  try {
    const policies = await policyService.getPolicies(req.user.storeId);
    res.status(200).json({ success: true, data: policies });
  } catch (error) {
    next(error);
  }
};

export const togglePolicyStatus = async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const { isActive } = req.body;
    
    const policy = await policyService.togglePolicyStatus(req.params.id, isActive, req.user, ipAddress, userAgent);
    res.status(200).json({ success: true, data: policy });
  } catch (error) {
    next(error);
  }
};

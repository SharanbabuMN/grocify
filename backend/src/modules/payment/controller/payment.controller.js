import * as paymentService from '../service/payment.service.js';

export const createManualPayment = async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const payment = await paymentService.createManualPayment(req.body, req.user, ipAddress, userAgent);
    
    res.status(201).json({
      success: true,
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

export const getPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, customerId, paymentMethod, paymentStatus } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    
    const where = {};
    if (customerId) where.customerId = customerId;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (paymentStatus) where.paymentStatus = paymentStatus;

    const result = await paymentService.getPayments({ skip, take, where });
    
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

export const getPaymentById = async (req, res, next) => {
  try {
    const { payment, ledgerEntry } = await paymentService.getPaymentById(req.params.id);
    res.status(200).json({
      success: true,
      data: payment,
      ledgerEntry
    });
  } catch (error) {
    next(error);
  }
};

export const refundPayment = async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    
    const refundedPayment = await paymentService.refundPayment(req.params.id, req.user, req.body.reason, ipAddress, userAgent);
    
    res.status(200).json({
      success: true,
      data: refundedPayment
    });
  } catch (error) {
    next(error);
  }
};

export const generatePaypalLink = async (req, res, next) => {
  try {
    const result = await paymentService.generatePaypalLink(req.params.customerId, req.body.amount, req.user);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

import * as creditSaleService from '../service/creditSale.service.js';
import { successResponse, paginatedResponse, errorResponse } from '../../../common/responses/index.js';

export const createCreditSale = async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const sale = await creditSaleService.createCreditSale(req.body, req.user, ipAddress, userAgent);

    return res.status(201).json({ success: true, data: sale });
  } catch (error) {
    // Pass structured errors with data payload (e.g. override required)
    if (error.status && error.data) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
        data: error.data,
      });
    }
    next(error);
  }
};

export const getCreditSales = async (req, res, next) => {
  try {
    const {
      page = '1',
      limit = '20',
      customerId,
      status,
      invoiceNumber,
      search,
      dateFrom,
      dateTo,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const result = await creditSaleService.getCreditSales({
      skip,
      take: limitNum,
      customerId,
      status,
      invoiceNumber,
      search,
      dateFrom,
      dateTo,
    });

    return paginatedResponse(res, 'Credit sales fetched successfully', result.data, {
      total: result.total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(result.total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

export const getCreditSaleById = async (req, res, next) => {
  try {
    const sale = await creditSaleService.getCreditSaleById(req.params.id);
    return successResponse(res, 'Credit sale fetched successfully', sale);
  } catch (error) {
    next(error);
  }
};

export const reverseCreditSale = async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const reversedSale = await creditSaleService.reverseCreditSale(
      req.params.id,
      req.user,
      req.body.reason,
      ipAddress,
      userAgent
    );

    return successResponse(res, 'Credit sale reversed successfully', reversedSale);
  } catch (error) {
    next(error);
  }
};

export const getCustomerCreditSummary = async (req, res, next) => {
  try {
    const { customerId } = req.params;
    const summary = await creditSaleService.getCustomerCreditSummary(customerId);
    return successResponse(res, 'Customer credit summary fetched', summary);
  } catch (error) {
    next(error);
  }
};

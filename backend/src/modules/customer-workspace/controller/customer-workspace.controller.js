import * as workspaceService from '../service/customer-workspace.service.js';

export const getCustomerWorkspace = async (req, res, next) => {
  try {
    const customerId = req.params.id;
    const workspaceData = await workspaceService.getCustomerWorkspace(customerId);
    
    res.status(200).json({
      success: true,
      data: workspaceData
    });
  } catch (error) {
    next(error);
  }
};

export const getLedger = async (req, res, next) => {
  try {
    const customerId = req.params.id;
    const { page, limit } = req.query;
    const ledgerData = await workspaceService.getLedger(customerId, page, limit);

    res.status(200).json({
      success: true,
      data: ledgerData
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoices = async (req, res, next) => {
  try {
    const customerId = req.params.id;
    const { page, limit } = req.query;
    const invoicesData = await workspaceService.getInvoices(customerId, page, limit);

    res.status(200).json({
      success: true,
      data: invoicesData
    });
  } catch (error) {
    next(error);
  }
};

export const getPayments = async (req, res, next) => {
  try {
    const customerId = req.params.id;
    const { page, limit } = req.query;
    const paymentsData = await workspaceService.getPayments(customerId, page, limit);

    res.status(200).json({
      success: true,
      data: paymentsData
    });
  } catch (error) {
    next(error);
  }
};

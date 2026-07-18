import * as dashboardService from '../service/dashboard.service.js';

export const getSummary = async (req, res, next) => {
  try {
    const kpis = await dashboardService.getDashboardSummary(req.user.storeId);
    res.status(200).json({ success: true, data: kpis });
  } catch (error) {
    next(error);
  }
};

export const getOutstandingTrend = async (req, res, next) => {
  try {
    const data = await dashboardService.getOutstandingTrend(req.user.storeId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getSalesCharts = async (req, res, next) => {
  try {
    const data = await dashboardService.getSalesVsPayments(req.user.storeId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getTrustLevels = async (req, res, next) => {
  try {
    const data = await dashboardService.getTrustLevelDistribution(req.user.storeId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getTopDebtors = async (req, res, next) => {
  try {
    const data = await dashboardService.getTopDebtors(req.user.storeId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getActivities = async (req, res, next) => {
  try {
    const data = await dashboardService.getRecentActivities(req.user.storeId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAlerts = async (req, res, next) => {
  try {
    const data = await dashboardService.getAlerts(req.user.storeId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

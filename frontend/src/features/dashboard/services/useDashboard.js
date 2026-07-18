import { useQuery } from '@tanstack/react-query';
import api from '../../../utils/axios';

export const useDashboardSummary = () => {
  return useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: async () => {
      const response = await api.get('/dashboard/summary');
      return response.data.data;
    }
  });
};

export const useDashboardOutstanding = () => {
  return useQuery({
    queryKey: ['dashboardOutstanding'],
    queryFn: async () => {
      const response = await api.get('/dashboard/charts/outstanding');
      return response.data.data;
    }
  });
};

export const useDashboardSales = () => {
  return useQuery({
    queryKey: ['dashboardSales'],
    queryFn: async () => {
      const response = await api.get('/dashboard/charts/sales');
      return response.data.data;
    }
  });
};

export const useDashboardTrustLevels = () => {
  return useQuery({
    queryKey: ['dashboardTrustLevels'],
    queryFn: async () => {
      const response = await api.get('/dashboard/charts/trust-levels');
      return response.data.data;
    }
  });
};

export const useDashboardTopDebtors = () => {
  return useQuery({
    queryKey: ['dashboardTopDebtors'],
    queryFn: async () => {
      const response = await api.get('/dashboard/top-debtors');
      return response.data.data;
    }
  });
};

export const useDashboardActivities = () => {
  return useQuery({
    queryKey: ['dashboardActivities'],
    queryFn: async () => {
      const response = await api.get('/dashboard/activities');
      return response.data.data;
    }
  });
};

export const useDashboardAlerts = () => {
  return useQuery({
    queryKey: ['dashboardAlerts'],
    queryFn: async () => {
      const response = await api.get('/dashboard/alerts');
      return response.data.data;
    }
  });
};

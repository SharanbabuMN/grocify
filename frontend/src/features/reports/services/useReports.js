import { useQuery } from '@tanstack/react-query';
import api from '../../../utils/axios';

const fetchReport = async (endpoint, filters) => {
  const params = new URLSearchParams(filters).toString();
  const res = await api.get(`/reports/${endpoint}?${params}`);
  return res.data.data;
};

export const useCustomerLedgerReport = (filters) => {
  return useQuery({
    queryKey: ['report-customer-ledger', filters],
    queryFn: () => fetchReport('customer-ledger', filters),
  });
};

export const useOutstandingReport = (filters) => {
  return useQuery({
    queryKey: ['report-outstanding', filters],
    queryFn: () => fetchReport('outstanding', filters),
  });
};

export const usePaymentsReport = (filters) => {
  return useQuery({
    queryKey: ['report-payments', filters],
    queryFn: () => fetchReport('payments', filters),
  });
};

export const useCreditSalesReport = (filters) => {
  return useQuery({
    queryKey: ['report-credit-sales', filters],
    queryFn: () => fetchReport('credit-sales', filters),
  });
};

export const useCollectionsReport = (filters) => {
  return useQuery({
    queryKey: ['report-collections', filters],
    queryFn: () => fetchReport('collections', filters),
  });
};

export const useTrustLevelsReport = (filters) => {
  return useQuery({
    queryKey: ['report-trust-levels', filters],
    queryFn: () => fetchReport('trust-levels', filters),
  });
};

export const useAuditReport = (filters) => {
  return useQuery({
    queryKey: ['report-audit', filters],
    queryFn: () => fetchReport('audit', filters),
  });
};

export const getExportUrl = (endpoint, filters) => {
  const params = new URLSearchParams({ ...filters, format: 'csv' }).toString();
  return `${api.defaults.baseURL}/reports/${endpoint}?${params}`;
};

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../utils/axios';

// ─── Queries ─────────────────────────────────────────────────────────────────

export const useCreditSales = (filters = {}) => {
  return useQuery({
    queryKey: ['creditSales', filters],
    queryFn: async () => {
      const { data } = await api.get('/credit-sales', { params: filters });
      return data;
    },
    keepPreviousData: true,
    staleTime: 30_000,
  });
};

export const useCreditSale = (id) => {
  return useQuery({
    queryKey: ['creditSale', id],
    queryFn: async () => {
      const { data } = await api.get(`/credit-sales/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
};

/**
 * Fetches the live credit summary for a customer.
 * Used by the Create Sale form to show balance, limit, buffer, available credit.
 */
export const useCustomerCreditSummary = (customerId) => {
  return useQuery({
    queryKey: ['customerCreditSummary', customerId],
    queryFn: async () => {
      const { data } = await api.get(`/credit-sales/customer/${customerId}/summary`);
      return data.data;
    },
    enabled: !!customerId,
    staleTime: 10_000,
    retry: false,
  });
};

// ─── Mutations ────────────────────────────────────────────────────────────────

export const useCreateCreditSale = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (saleData) => {
      const { data } = await api.post('/credit-sales', saleData);
      return data.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['creditSales'] });
      queryClient.invalidateQueries({ queryKey: ['workspace'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      if (variables.customerId) {
        queryClient.invalidateQueries({ queryKey: ['customerCreditSummary', variables.customerId] });
        queryClient.invalidateQueries({ queryKey: ['account', variables.customerId] });
        queryClient.invalidateQueries({ queryKey: ['ledger', variables.customerId] });
      }
    },
  });
};

export const useReverseCreditSale = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }) => {
      const { data } = await api.post(`/credit-sales/${id}/reverse`, { reason });
      return data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['creditSale', data?.id] });
      queryClient.invalidateQueries({ queryKey: ['creditSales'] });
      queryClient.invalidateQueries({ queryKey: ['workspace'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      if (data?.customer?.id) {
        queryClient.invalidateQueries({ queryKey: ['customerCreditSummary', data.customer.id] });
        queryClient.invalidateQueries({ queryKey: ['account', data.customer.id] });
        queryClient.invalidateQueries({ queryKey: ['ledger', data.customer.id] });
      }
    },
  });
};

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../utils/axios';

export const usePayments = (filters = {}) => {
  return useQuery({
    queryKey: ['payments', filters],
    queryFn: async () => {
      const { data } = await api.get('/payments', { params: filters });
      return data;
    },
    keepPreviousData: true,
  });
};

export const usePayment = (id) => {
  return useQuery({
    queryKey: ['payment', id],
    queryFn: async () => {
      const { data } = await api.get(`/payments/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useCreatePayment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (paymentData) => {
      const { data } = await api.post('/payments', paymentData);
      return data.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['workspace'] });
      if (variables.customerId) {
        queryClient.invalidateQueries({ queryKey: ['account', variables.customerId] });
        queryClient.invalidateQueries({ queryKey: ['ledger', variables.customerId] });
      }
    }
  });
};

export const useRefundPayment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, reason }) => {
      const { data } = await api.post(`/payments/${id}/refund`, { reason });
      return data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payment', data.id] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['workspace'] });
      queryClient.invalidateQueries({ queryKey: ['account', data.customerId] });
      queryClient.invalidateQueries({ queryKey: ['ledger', data.customerId] });
    }
  });
};

export const useGeneratePaypalLink = () => {
  return useMutation({
    mutationFn: async ({ customerId, amount }) => {
      const { data } = await api.post(`/payments/${customerId}/paypal-link`, { amount });
      return data.data;
    }
  });
};

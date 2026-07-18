import { useQuery } from '@tanstack/react-query';
import api from '../../../utils/axios';

export const useAccount = (customerId) => {
  return useQuery({
    queryKey: ['account', customerId],
    queryFn: async () => {
      const { data } = await api.get(`/accounts/${customerId}`);
      return data.data;
    },
    enabled: !!customerId,
  });
};

export const useLedger = (customerId, filters = {}) => {
  return useQuery({
    queryKey: ['ledger', customerId, filters],
    queryFn: async () => {
      const { data } = await api.get(`/accounts/${customerId}/ledger`, { params: filters });
      return data;
    },
    enabled: !!customerId,
    keepPreviousData: true,
  });
};

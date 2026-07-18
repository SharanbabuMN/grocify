import { useQuery } from '@tanstack/react-query';
import api from '../../../../utils/axios';

export const useWorkspace = (id) => {
  return useQuery({
    queryKey: ['workspace', 'summary', id],
    queryFn: async () => {
      const res = await api.get(`/customers/${id}/workspace`);
      return res.data.data;
    },
    enabled: !!id,
    staleTime: 60000, // Cache for 1 minute (changes infrequently)
  });
};

export const useWorkspaceLedger = (id, page, limit, enabled = false) => {
  return useQuery({
    queryKey: ['workspace', 'ledger', id, page, limit],
    queryFn: async () => {
      const res = await api.get(`/customers/${id}/ledger`, { params: { page, limit } });
      return res.data.data;
    },
    enabled: enabled && !!id,
    staleTime: 30000,
  });
};

export const useWorkspaceInvoices = (id, page, limit, enabled = false) => {
  return useQuery({
    queryKey: ['workspace', 'invoices', id, page, limit],
    queryFn: async () => {
      const res = await api.get(`/customers/${id}/invoices`, { params: { page, limit } });
      return res.data.data;
    },
    enabled: enabled && !!id,
    staleTime: 30000,
  });
};

export const useWorkspacePayments = (id, page, limit, enabled = false) => {
  return useQuery({
    queryKey: ['workspace', 'payments', id, page, limit],
    queryFn: async () => {
      const res = await api.get(`/customers/${id}/payments`, { params: { page, limit } });
      return res.data.data;
    },
    enabled: enabled && !!id,
    staleTime: 30000,
  });
};

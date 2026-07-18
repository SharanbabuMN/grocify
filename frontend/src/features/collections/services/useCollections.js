import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../utils/axios';

export const useCollectionPolicies = () => {
  return useQuery({
    queryKey: ['collectionPolicies'],
    queryFn: async () => {
      const response = await api.get('/collections/policies');
      return response.data;
    }
  });
};

export const useCreatePolicy = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const response = await api.post('/collections/policies', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectionPolicies'] });
    }
  });
};

export const useUpdatePolicy = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/collections/policies/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectionPolicies'] });
    }
  });
};

export const useCollectionSchedules = (filters = {}) => {
  return useQuery({
    queryKey: ['collectionSchedules', filters],
    queryFn: async () => {
      const params = new URLSearchParams(filters).toString();
      const response = await api.get(`/collections?${params}`);
      return response.data;
    }
  });
};

export const useSendManualReminder = () => {
  return useMutation({
    mutationFn: async (scheduleId) => {
      const response = await api.post(`/collections/${scheduleId}/send`);
      return response.data;
    }
  });
};

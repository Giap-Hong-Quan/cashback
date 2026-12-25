import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { checkinService } from '../servers/checkinService';

export const CHECKIN_QUERY_KEYS = {
  status: ['checkins', 'status'] as const,
};

export const useCheckinStatusQuery = () => {
  return useQuery({
    queryKey: CHECKIN_QUERY_KEYS.status,
    queryFn: () => checkinService.getStatus(),
    select: (res) => res.data,
  });
};

export const usePerformCheckinMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => checkinService.performCheckin(),
    onSuccess: (res) => {
      if (res.data?.status) {
        queryClient.setQueryData(CHECKIN_QUERY_KEYS.status, {
          ...res,
          data: res.data.status,
        });
      } else {
        queryClient.invalidateQueries({ queryKey: CHECKIN_QUERY_KEYS.status });
      }
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

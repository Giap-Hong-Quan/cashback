import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../servers/notificationService';

export const NOTIFICATION_QUERY_KEYS = {
  all: ['notifications'] as const,
  list: (limit = 15) => ['notifications', 'list', limit] as const,
};

export const useNotificationsQuery = (enabled: boolean, limit = 15) =>
  useQuery({
    queryKey: NOTIFICATION_QUERY_KEYS.list(limit),
    queryFn: () => notificationService.list({ page: 1, limit }),
    select: (res) => res.data,
    enabled,
    refetchInterval: enabled ? 30000 : false,
    refetchOnWindowFocus: true,
  });

export const useMarkNotificationReadMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.all });
    },
  });
};

export const useMarkAllNotificationsReadMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.all });
    },
  });
};

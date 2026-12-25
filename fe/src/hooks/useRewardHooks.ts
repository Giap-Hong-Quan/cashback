import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { rewardService } from '../servers/rewardService';
import type { RewardTaskCode } from '../types/reward.types';

export const REWARD_QUERY_KEYS = {
  tasks: ['rewards', 'tasks'] as const,
};

export const useRewardTasksQuery = () =>
  useQuery({
    queryKey: REWARD_QUERY_KEYS.tasks,
    queryFn: () => rewardService.getTasks(),
    select: (res) => res.data,
  });

export const useClaimRewardTaskMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskCode: RewardTaskCode) => rewardService.claimTask(taskCode),
    onSuccess: (res) => {
      if (res.data?.overview) {
        qc.setQueryData(REWARD_QUERY_KEYS.tasks, {
          ...res,
          data: res.data.overview,
        });
      } else {
        qc.invalidateQueries({ queryKey: REWARD_QUERY_KEYS.tasks });
      }
      qc.invalidateQueries({ queryKey: ['wallet'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

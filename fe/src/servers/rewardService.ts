import api from '../configs/axios';
import type { ApiResponse } from '../types/auth.types';
import type {
  ClaimTaskResponseData,
  RewardTaskCode,
  RewardTasksOverviewData,
} from '../types/reward.types';

export const rewardService = {
  async getTasks() {
    const { data } = await api.get<ApiResponse<RewardTasksOverviewData>>('/rewards/tasks');
    return data;
  },

  async claimTask(taskCode: RewardTaskCode) {
    const { data } = await api.post<ApiResponse<ClaimTaskResponseData>>(
      `/rewards/tasks/${taskCode}/claim`
    );
    return data;
  },
};

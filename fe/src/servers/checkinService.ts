import api from '../configs/axios';
import type { ApiResponse } from '../types/auth.types';
import type {
  CheckinStatusData,
  PerformCheckinResponseData,
} from '../types/checkin.types';

export const checkinService = {
  async getStatus() {
    const { data } = await api.get<ApiResponse<CheckinStatusData>>('/checkins/status');
    return data;
  },

  async performCheckin() {
    const { data } = await api.post<ApiResponse<PerformCheckinResponseData>>('/checkins');
    return data;
  },
};

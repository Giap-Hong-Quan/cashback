import api from '../configs/axios';
import type { ApiResponse } from '../types/auth.types';
import type { NotificationsResponseData } from '../types/notification.types';

export const notificationService = {
  async list(params?: { page?: number; limit?: number }) {
    const { data } = await api.get<ApiResponse<NotificationsResponseData>>(
      '/notifications',
      { params }
    );
    return data;
  },

  async markRead(id: string) {
    const { data } = await api.patch<ApiResponse<{ id: string; isRead: boolean }>>(
      `/notifications/${id}/read`
    );
    return data;
  },

  async markAllRead() {
    const { data } = await api.patch<ApiResponse<{ modifiedCount: number }>>(
      '/notifications/read-all'
    );
    return data;
  },
};

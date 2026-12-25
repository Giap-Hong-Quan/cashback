import api from '../../configs/axios';
import type { ApiResponse } from '../../types/auth.types';
import type { WithdrawalStatus } from '../../types/wallet.types';
import type {
  AdminAuditLogsResponse,
  AdminOrdersResponse,
  AdminOverviewData,
  AdminUsersResponse,
  AdminWithdrawalsResponse,
} from '../types/admin.types';

export const adminService = {
  async getOverview() {
    const { data } = await api.get<ApiResponse<AdminOverviewData>>('/admin/overview');
    return data;
  },

  async getWithdrawals(params?: {
    status?: WithdrawalStatus;
    page?: number;
    limit?: number;
  }) {
    const { data } = await api.get<ApiResponse<AdminWithdrawalsResponse>>(
      '/admin/withdrawals',
      { params }
    );
    return data;
  },

  async approveWithdrawal(id: string) {
    const { data } = await api.post<ApiResponse<unknown>>(
      `/admin/withdrawals/${id}/approve`
    );
    return data;
  },

  async markPaidWithdrawal(id: string) {
    const { data } = await api.post<ApiResponse<unknown>>(
      `/admin/withdrawals/${id}/mark-paid`
    );
    return data;
  },

  async rejectWithdrawal(id: string, reason: string) {
    const { data } = await api.post<ApiResponse<unknown>>(
      `/admin/withdrawals/${id}/reject`,
      { reason }
    );
    return data;
  },

  async getOrders(params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { data } = await api.get<ApiResponse<AdminOrdersResponse>>('/admin/orders', {
      params,
    });
    return data;
  },

  async syncAddlivetagOrders(payload?: { from?: string; to?: string }) {
    const { data } = await api.post<ApiResponse<Record<string, number>>>(
      '/orders/sync-addlivetag',
      payload || {}
    );
    return data;
  },

  async getUsers(params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { data } = await api.get<ApiResponse<AdminUsersResponse>>('/admin/users', {
      params,
    });
    return data;
  },

  async updateUserStatus(id: string, status: 'ACTIVE' | 'BANNED' | 'SUSPENDED', reason?: string) {
    const { data } = await api.patch<ApiResponse<unknown>>(
      `/admin/users/${id}/status`,
      { status, reason }
    );
    return data;
  },

  async adjustUserBalance(id: string, amount: number, reason: string) {
    const { data } = await api.post<ApiResponse<unknown>>(
      `/admin/users/${id}/adjust-balance`,
      { amount, reason }
    );
    return data;
  },

  async getAuditLogs(params?: { action?: string; page?: number; limit?: number }) {
    const { data } = await api.get<ApiResponse<AdminAuditLogsResponse>>(
      '/admin/audit-logs',
      { params }
    );
    return data;
  },
};

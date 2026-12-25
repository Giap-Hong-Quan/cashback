import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../services/adminService';
import type { WithdrawalStatus } from '../../types/wallet.types';

export const ADMIN_QUERY_KEYS = {
  overview: ['admin', 'overview'] as const,
  withdrawals: (page: number, status?: WithdrawalStatus) =>
    ['admin', 'withdrawals', page, status ?? 'ALL'] as const,
  orders: (page: number, status?: string, search?: string) =>
    ['admin', 'orders', page, status ?? 'ALL', search ?? ''] as const,
  users: (page: number, status?: string, search?: string) =>
    ['admin', 'users', page, status ?? 'ALL', search ?? ''] as const,
  auditLogs: (page: number, action?: string) =>
    ['admin', 'audit-logs', page, action ?? 'ALL'] as const,
};

export const useAdminOverviewQuery = () =>
  useQuery({
    queryKey: ADMIN_QUERY_KEYS.overview,
    queryFn: () => adminService.getOverview(),
    select: (res) => res.data,
  });

export const useAdminWithdrawalsQuery = (page = 1, status?: WithdrawalStatus) =>
  useQuery({
    queryKey: ADMIN_QUERY_KEYS.withdrawals(page, status),
    queryFn: () => adminService.getWithdrawals({ page, limit: 15, status }),
    select: (res) => res.data,
  });

export const useAdminOrdersQuery = (page = 1, status?: string, search?: string) =>
  useQuery({
    queryKey: ADMIN_QUERY_KEYS.orders(page, status, search),
    queryFn: () => adminService.getOrders({ page, limit: 15, status, search }),
    select: (res) => res.data,
  });

export const useAdminUsersQuery = (page = 1, status?: string, search?: string) =>
  useQuery({
    queryKey: ADMIN_QUERY_KEYS.users(page, status, search),
    queryFn: () => adminService.getUsers({ page, limit: 15, status, search }),
    select: (res) => res.data,
  });

export const useAdminAuditLogsQuery = (page = 1, action?: string) =>
  useQuery({
    queryKey: ADMIN_QUERY_KEYS.auditLogs(page, action),
    queryFn: () => adminService.getAuditLogs({ page, limit: 20, action }),
    select: (res) => res.data,
  });

export const useAdminApproveWithdrawalMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.approveWithdrawal(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useAdminMarkPaidWithdrawalMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.markPaidWithdrawal(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useAdminRejectWithdrawalMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminService.rejectWithdrawal(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useAdminSyncOrdersMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload?: { from?: string; to?: string }) =>
      adminService.syncAddlivetagOrders(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useAdminUpdateUserStatusMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: string;
      status: 'ACTIVE' | 'BANNED' | 'SUSPENDED';
      reason?: string;
    }) => adminService.updateUserStatus(id, status, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
};

export const useAdminAdjustBalanceMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      amount,
      reason,
    }: {
      id: string;
      amount: number;
      reason: string;
    }) => adminService.adjustUserBalance(id, amount, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['wallet'] });
      qc.invalidateQueries({ queryKey: ['checkins'] });
    },
  });
};

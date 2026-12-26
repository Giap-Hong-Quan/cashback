import type { PaginationMeta, WithdrawalStatus } from '../../types/wallet.types';

export interface AdminUserBrief {
  _id?: string;
  id?: string;
  fullName?: string;
  email?: string;
  phone?: string;
}

export interface AdminOverviewKpis {
  grossCommission: number;
  totalUserCashback: number;
  totalCheckinBonus: number;
  netProfit: number;
  totalUserBalance: number;
  totalWithdrawn: number;
  pendingWithdrawalsCount: number;
  pendingWithdrawalsAmount: number;
  totalUsers: number;
  totalOrders: number;
}

export interface AdminChartPoint {
  date: string;
  label: string;
  gross: number;
  net: number;
}

export interface AdminWithdrawalItem {
  id: string;
  code: string;
  amount: number;
  fee?: number;
  netAmount?: number;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  status: WithdrawalStatus;
  rejectReason?: string | null;
  processedAt?: string | null;
  paidAt?: string | null;
  createdAt: string;
  user?: AdminUserBrief | null;
}

export interface AdminOverviewData {
  kpis: AdminOverviewKpis;
  chart7Days: AdminChartPoint[];
  recentPendingWithdrawals: AdminWithdrawalItem[];
}

export interface AdminWithdrawalsResponse {
  items: AdminWithdrawalItem[];
  pagination: PaginationMeta;
}

export interface AdminOrderItem {
  id: string;
  platform: string;
  externalOrderId: string;
  productName: string;
  productImage?: string | null;
  shopName?: string | null;
  orderAmount: number;
  commissionAmount: number;
  cashbackAmount: number;
  cashbackStatus: 'PENDING' | 'APPROVED' | 'CREDITED' | 'REJECTED' | 'CLAWBACK';
  orderedAt: string;
  user?: AdminUserBrief | null;
}

export interface AdminOrdersResponse {
  items: AdminOrderItem[];
  pagination: PaginationMeta;
}

export interface AdminUserItem {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'BANNED' | 'SUSPENDED';
  refCode: string;
  createdAt: string;
  wallet: {
    availableBalance: number;
    totalEarned: number;
    totalWithdrawn: number;
  };
}

export interface AdminUsersResponse {
  items: AdminUserItem[];
  pagination: PaginationMeta;
}

export interface AdminAuditLogItem {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  createdAt: string;
  admin?: AdminUserBrief | null;
}

export interface AdminAuditLogsResponse {
  items: AdminAuditLogItem[];
  pagination: PaginationMeta;
}

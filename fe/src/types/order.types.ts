export type OrderTabKey =
  | 'ALL'
  | 'WAITING_RECORD'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CLAWBACK';

export type OrderDisplayStatus = Exclude<OrderTabKey, 'ALL'>;

export interface TransactionItem {
  id: string;
  recordType: 'ORDER' | 'WAITING_LINK';
  code: string;
  platform: 'shopee' | 'shopee_food' | 'tiktok_shop' | 'lazada';
  productName: string;
  productImage: string | null;
  shopName: string | null;
  itemId: string | null;
  buyUrl: string | null;
  orderAmount: number;
  platformCommission: number;
  cashbackAmount: number;
  isEstimated: boolean;
  platformStatus: string | null;
  displayStatus: OrderDisplayStatus;
  cashbackStatus: string;
  rejectReason: string | null;
  occurredAt: string;
  completedAt: string | null;
  creditedAt: string | null;
}

export interface OrderTabCounts {
  all: number;
  waitingRecord: number;
  pending: number;
  approved: number;
  rejected: number;
  clawback: number;
}

export interface OrdersResponseData {
  items: TransactionItem[];
  counts: OrderTabCounts;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface OrdersQueryParams {
  tab?: OrderTabKey;
  platform?: 'shopee' | 'shopee_food' | 'tiktok_shop' | 'lazada';
  search?: string;
  page?: number;
  limit?: number;
}

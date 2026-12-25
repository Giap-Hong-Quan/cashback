import type { PaginationMeta } from './wallet.types';

export type NotificationType =
  | 'CHECKIN'
  | 'REWARD'
  | 'ORDER'
  | 'WITHDRAWAL'
  | 'WALLET'
  | 'SYSTEM';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsResponseData {
  items: NotificationItem[];
  unreadCount: number;
  pagination: PaginationMeta;
}

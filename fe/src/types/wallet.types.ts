export type WalletTransactionType =
  | 'CASHBACK_CREDIT'
  | 'CASHBACK_CLAWBACK'
  | 'WITHDRAWAL_HOLD'
  | 'WITHDRAWAL_REFUND'
  | 'REFERRAL_BONUS'
  | 'CHECKIN_BONUS'
  | 'TASK_BONUS'
  | 'GIFTCODE_BONUS'
  | 'ADMIN_ADJUSTMENT';

export type WithdrawalStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'PAID'
  | 'REJECTED'
  | 'CANCELLED';

export interface WalletRules {
  minWithdrawal: number;
  withdrawalStep: number;
  withdrawalFee: number;
  payoutSchedule: string;
}

export interface WalletSummary {
  walletId: string;
  availableBalance: number;
  pendingBalance: number;
  processingWithdrawal: number;
  totalEarned: number;
  totalWithdrawn: number;
  rules: WalletRules;
  updatedAt: string;
}

export interface WalletTransactionItem {
  id: string;
  type: WalletTransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  referenceType: string | null;
  referenceId: string | null;
  description: string;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface WalletTransactionsResponse {
  items: WalletTransactionItem[];
  pagination: PaginationMeta;
}

export interface BankOption {
  code: string;
  shortName: string;
  name: string;
}

export interface SavedBankAccount {
  id: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isDefault: boolean;
  createdAt: string;
}

export interface CreateBankAccountPayload {
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  isDefault?: boolean;
}

export interface WithdrawalItem {
  id: string;
  code: string;
  userId: string;
  amount: number;
  fee: number;
  netAmount: number;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  status: WithdrawalStatus;
  rejectReason: string | null;
  processedAt: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface CreateWithdrawalPayload {
  amount: number;
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  saveBankAccount?: boolean;
}

export interface WithdrawalsResponse {
  items: WithdrawalItem[];
  pagination: PaginationMeta;
}

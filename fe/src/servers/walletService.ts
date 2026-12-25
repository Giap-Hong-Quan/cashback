import api from '../configs/axios';
import type { ApiResponse } from '../types/auth.types';
import type {
  BankOption,
  CreateBankAccountPayload,
  CreateWithdrawalPayload,
  SavedBankAccount,
  WalletSummary,
  WalletTransactionType,
  WalletTransactionsResponse,
  WithdrawalItem,
  WithdrawalStatus,
  WithdrawalsResponse,
} from '../types/wallet.types';

export const walletService = {
  async getWallet() {
    const { data } = await api.get<ApiResponse<WalletSummary>>('/wallet');
    return data;
  },

  async getTransactions(params?: {
    type?: WalletTransactionType;
    page?: number;
    limit?: number;
  }) {
    const { data } = await api.get<ApiResponse<WalletTransactionsResponse>>(
      '/wallet/transactions',
      { params }
    );
    return data;
  },

  async getBanks() {
    const { data } = await api.get<ApiResponse<{ items: BankOption[] }>>('/banks');
    return data;
  },

  async getBankAccounts() {
    const { data } = await api.get<ApiResponse<{ items: SavedBankAccount[] }>>(
      '/bank-accounts'
    );
    return data;
  },

  async saveBankAccount(payload: CreateBankAccountPayload) {
    const { data } = await api.post<ApiResponse<SavedBankAccount>>(
      '/bank-accounts',
      payload
    );
    return data;
  },

  async deleteBankAccount(id: string) {
    const { data } = await api.delete<ApiResponse<{ id: string }>>(
      `/bank-accounts/${id}`
    );
    return data;
  },

  async getWithdrawals(params?: {
    status?: WithdrawalStatus;
    page?: number;
    limit?: number;
  }) {
    const { data } = await api.get<ApiResponse<WithdrawalsResponse>>('/withdrawals', {
      params,
    });
    return data;
  },

  async createWithdrawal(payload: CreateWithdrawalPayload, idempotencyKey: string) {
    const { data } = await api.post<ApiResponse<WithdrawalItem>>(
      '/withdrawals',
      payload,
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      }
    );
    return data;
  },

  async cancelWithdrawal(id: string) {
    const { data } = await api.delete<ApiResponse<WithdrawalItem>>(
      `/withdrawals/${id}`
    );
    return data;
  },
};

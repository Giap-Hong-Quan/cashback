import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletService } from '../servers/walletService';
import type {
  CreateBankAccountPayload,
  CreateWithdrawalPayload,
  WalletTransactionType,
  WithdrawalStatus,
} from '../types/wallet.types';

export const WALLET_QUERY_KEYS = {
  summary: ['wallet', 'summary'] as const,
  transactions: (page = 1, type?: WalletTransactionType) =>
    ['wallet', 'transactions', page, type ?? 'ALL'] as const,
  banks: ['wallet', 'banks'] as const,
  bankAccounts: ['wallet', 'bank-accounts'] as const,
  withdrawals: (page = 1, status?: WithdrawalStatus) =>
    ['wallet', 'withdrawals', page, status ?? 'ALL'] as const,
};

export const useWalletQuery = () =>
  useQuery({
    queryKey: WALLET_QUERY_KEYS.summary,
    queryFn: () => walletService.getWallet(),
    select: (res) => res.data,
  });

export const useWalletTransactionsQuery = (
  page = 1,
  type?: WalletTransactionType
) =>
  useQuery({
    queryKey: WALLET_QUERY_KEYS.transactions(page, type),
    queryFn: () => walletService.getTransactions({ page, limit: 15, type }),
    select: (res) => res.data,
  });

export const useBanksQuery = () =>
  useQuery({
    queryKey: WALLET_QUERY_KEYS.banks,
    queryFn: () => walletService.getBanks(),
    select: (res) => res.data?.items ?? [],
    staleTime: 1000 * 60 * 60,
  });

export const useBankAccountsQuery = () =>
  useQuery({
    queryKey: WALLET_QUERY_KEYS.bankAccounts,
    queryFn: () => walletService.getBankAccounts(),
    select: (res) => res.data?.items ?? [],
  });

export const useWithdrawalsQuery = (page = 1, status?: WithdrawalStatus) =>
  useQuery({
    queryKey: WALLET_QUERY_KEYS.withdrawals(page, status),
    queryFn: () => walletService.getWithdrawals({ page, limit: 10, status }),
    select: (res) => res.data,
  });

export const useSaveBankAccountMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBankAccountPayload) =>
      walletService.saveBankAccount(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEYS.bankAccounts });
    },
  });
};

export const useDeleteBankAccountMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => walletService.deleteBankAccount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEYS.bankAccounts });
    },
  });
};

export const useCreateWithdrawalMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      payload,
      idempotencyKey,
    }: {
      payload: CreateWithdrawalPayload;
      idempotencyKey: string;
    }) => walletService.createWithdrawal(payload, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useCancelWithdrawalMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => walletService.cancelWithdrawal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

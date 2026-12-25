import { useState } from 'react';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkPlus,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  History,
  Landmark,
  Loader2,
  ReceiptText,
  Trash2,
  Wallet,
  XCircle,
} from 'lucide-react';
import Navbar from '../../../components/layout/Navbar';
import {
  useBankAccountsQuery,
  useBanksQuery,
  useCancelWithdrawalMutation,
  useCreateWithdrawalMutation,
  useDeleteBankAccountMutation,
  useSaveBankAccountMutation,
  useWalletQuery,
  useWalletTransactionsQuery,
  useWithdrawalsQuery,
} from '../../../hooks/useWalletHooks';
import type {
  SavedBankAccount,
  WalletTransactionType,
  WithdrawalStatus,
} from '../../../types/wallet.types';

const formatVnd = (amount: number) => `${Math.floor(amount).toLocaleString('vi-VN')}đ`;

const WITHDRAWAL_STATUS_UI: Record<
  WithdrawalStatus,
  { label: string; badge: string }
> = {
  PENDING: {
    label: 'Chờ duyệt',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  APPROVED: {
    label: 'Đã duyệt',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  PAID: {
    label: 'Đã giải ngân',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  REJECTED: {
    label: 'Từ chối',
    badge: 'bg-red-50 text-red-700 border-red-200',
  },
  CANCELLED: {
    label: 'Đã hủy',
    badge: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

const TX_TYPE_LABEL: Record<WalletTransactionType, string> = {
  CASHBACK_CREDIT: 'Hoàn tiền đơn hàng',
  CASHBACK_CLAWBACK: 'Thu hồi hoàn tiền',
  WITHDRAWAL_HOLD: 'Tạm giữ rút tiền',
  WITHDRAWAL_REFUND: 'Hoàn tiền lệnh rút',
  REFERRAL_BONUS: 'Thưởng giới thiệu',
  CHECKIN_BONUS: 'Thưởng điểm danh',
  TASK_BONUS: 'Thưởng nhiệm vụ',
  GIFTCODE_BONUS: 'Thưởng Giftcode',
  ADMIN_ADJUSTMENT: 'Điều chỉnh số dư',
};

const generateIdempotencyKey = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `wd-${crypto.randomUUID()}`;
  }
  return `wd-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const WalletPage = () => {
  const [amountInput, setAmountInput] = useState('');
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(null);

  const [historyTab, setHistoryTab] = useState<'withdrawals' | 'transactions'>(
    'withdrawals'
  );
  const [wdPage, setWdPage] = useState(1);
  const [txPage, setTxPage] = useState(1);

  const { data: wallet, isLoading: walletLoading } = useWalletQuery();
  const { data: banks = [] } = useBanksQuery();
  const { data: savedAccounts = [] } = useBankAccountsQuery();
  const { data: withdrawalsData, isLoading: wdLoading } = useWithdrawalsQuery(wdPage);
  const { data: transactionsData, isLoading: txLoading } =
    useWalletTransactionsQuery(txPage);

  const saveBankMutation = useSaveBankAccountMutation();
  const deleteBankMutation = useDeleteBankAccountMutation();
  const createWithdrawalMutation = useCreateWithdrawalMutation();
  const cancelWithdrawalMutation = useCancelWithdrawalMutation();

  const availableBalance = wallet?.availableBalance ?? 0;
  const pendingBalance = wallet?.pendingBalance ?? 0;
  const processingWithdrawal = wallet?.processingWithdrawal ?? 0;
  const totalEarned = wallet?.totalEarned ?? 0;
  const totalWithdrawn = wallet?.totalWithdrawn ?? 0;
  const minWithdrawal = wallet?.rules?.minWithdrawal ?? 20000;
  const withdrawalStep = wallet?.rules?.withdrawalStep ?? 1000;

  const handleSelectSavedAccount = (acc: SavedBankAccount) => {
    setSelectedSavedId(acc.id);
    setBankCode(acc.bankCode);
    setAccountNumber(acc.accountNumber);
    setAccountHolder(acc.accountHolder);
  };

  const handleSaveBankAccount = () => {
    if (!bankCode || !accountNumber.trim() || !accountHolder.trim()) {
      toast.error('Vui lòng điền đủ Ngân hàng, Số tài khoản và Họ tên trước khi lưu');
      return;
    }
    saveBankMutation.mutate(
      {
        bankCode,
        accountNumber: accountNumber.trim(),
        accountHolder: accountHolder.trim().toUpperCase(),
      },
      {
        onSuccess: (res) => {
          setSelectedSavedId(res.data?.id ?? null);
          toast.success('Đã lưu tài khoản ngân hàng!');
        },
        onError: (err) => {
          const axiosErr = err as AxiosError<{ message?: string }>;
          toast.error(axiosErr.response?.data?.message || 'Không thể lưu tài khoản ngân hàng');
        },
      }
    );
  };

  const handleDeleteSavedAccount = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteBankMutation.mutate(id, {
      onSuccess: () => {
        if (selectedSavedId === id) setSelectedSavedId(null);
        toast.success('Đã xóa tài khoản đã lưu');
      },
      onError: () => {
        toast.error('Không thể xóa tài khoản');
      },
    });
  };

  const handleQuickAmount = (val: number) => {
    const rounded = Math.floor(val / withdrawalStep) * withdrawalStep;
    setAmountInput(rounded > 0 ? String(rounded) : '');
  };

  const handleSubmitWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput.replace(/[^\d]/g, ''));

    if (!numericAmount || numericAmount < minWithdrawal) {
      toast.error(`Số tiền rút tối thiểu là ${formatVnd(minWithdrawal)}`);
      return;
    }
    if (numericAmount % withdrawalStep !== 0) {
      toast.error(`Số tiền rút phải là bội số của ${formatVnd(withdrawalStep)}`);
      return;
    }
    if (numericAmount > availableBalance) {
      toast.error('Số dư khả dụng trong ví không đủ');
      return;
    }
    if (!bankCode) {
      toast.error('Vui lòng chọn ngân hàng nhận tiền');
      return;
    }
    if (!accountNumber.trim() || !accountHolder.trim()) {
      toast.error('Vui lòng nhập đầy đủ số tài khoản và họ tên chủ tài khoản');
      return;
    }

    createWithdrawalMutation.mutate(
      {
        payload: {
          amount: numericAmount,
          bankCode,
          accountNumber: accountNumber.trim(),
          accountHolder: accountHolder.trim().toUpperCase(),
        },
        idempotencyKey: generateIdempotencyKey(),
      },
      {
        onSuccess: () => {
          toast.success('Đã gửi yêu cầu rút tiền thành công!');
          setAmountInput('');
          setHistoryTab('withdrawals');
          setWdPage(1);
        },
        onError: (err) => {
          const axiosErr = err as AxiosError<{ message?: string }>;
          toast.error(axiosErr.response?.data?.message || 'Không thể tạo yêu cầu rút tiền');
        },
      }
    );
  };

  const handleCancelWithdrawal = (id: string, code: string) => {
    if (!window.confirm(`Bạn muốn hủy lệnh rút #${code} và hoàn tiền về ví?`)) {
      return;
    }
    cancelWithdrawalMutation.mutate(id, {
      onSuccess: () => {
        toast.success(`Đã hủy lệnh #${code} và hoàn tiền về ví!`);
      },
      onError: (err) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        toast.error(axiosErr.response?.data?.message || 'Không thể hủy lệnh rút tiền');
      },
    });
  };

  const withdrawals = withdrawalsData?.items ?? [];
  const wdPagination = withdrawalsData?.pagination;
  const transactions = transactionsData?.items ?? [];
  const txPagination = transactionsData?.pagination;

  return (
    <div className="auth-mesh-bg min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 lg:pb-14 space-y-6">
        {/* Top Banner giống mẫu */}
        <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#FFF3EC] via-[#FFF8F4] to-[#FFE9DD] border border-orange-200/80 px-5 sm:px-7 py-5 sm:py-6 shadow-[0_10px_30px_-18px_rgba(238,77,45,0.28)]">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white border border-orange-200/90 text-[#EE4D2D] grid place-items-center shadow-sm shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
                  Rút tiền về tài khoản
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Rút tiền dễ dàng, miễn phí và an toàn về mọi ngân hàng Việt Nam
                </p>
              </div>
            </div>

            <div className="hidden sm:flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#EE4D2D] to-[#FF7337] text-white shadow-lg shadow-orange-500/25 shrink-0">
              <Wallet className="w-8 h-8" />
            </div>
          </div>
        </section>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.28fr_0.92fr] gap-6 items-start">
          {/* LEFT: Form Tạo lệnh rút tiền */}
          <section className="bg-white/95 border border-orange-100 rounded-3xl p-5 sm:p-7 shadow-[0_12px_36px_-18px_rgba(238,77,45,0.14)]">
            <h2 className="text-lg font-extrabold text-slate-900 mb-5">Tạo lệnh rút tiền</h2>

            {/* Saved Bank Accounts */}
            <div className="mb-6">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-700">
                  <Bookmark className="w-3.5 h-3.5 text-[#EE4D2D]" />
                  Số tài khoản đã lưu
                </div>
                <button
                  type="button"
                  onClick={handleSaveBankAccount}
                  disabled={saveBankMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-orange-300 hover:bg-orange-50/70 text-xs font-bold text-slate-700 hover:text-[#EE4D2D] transition cursor-pointer disabled:opacity-60"
                >
                  {saveBankMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <BookmarkPlus className="w-3.5 h-3.5" />
                  )}
                  Lưu tài khoản này
                </button>
              </div>

              {savedAccounts.length === 0 ? (
                <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 px-4 py-3.5 text-xs text-slate-500 leading-relaxed">
                  Chưa có tài khoản nào được lưu. Điền thông tin nhận tiền bên dưới rồi bấm{' '}
                  <strong className="text-slate-700">"Lưu tài khoản này"</strong> để dùng nhanh cho
                  lần sau.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {savedAccounts.map((acc) => {
                    const isSelected = selectedSavedId === acc.id;
                    return (
                      <div
                        key={acc.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectSavedAccount(acc)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') handleSelectSavedAccount(acc);
                        }}
                        className={`group rounded-2xl p-3 border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#FFF5F0] border-[#EE4D2D] ring-2 ring-[#EE4D2D]/15'
                            : 'bg-slate-50/70 border-slate-200/80 hover:border-orange-300 hover:bg-orange-50/40'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded-md bg-orange-100 text-[#EE4D2D] text-[10.5px] font-extrabold">
                              {acc.bankCode}
                            </span>
                            <span className="text-xs font-extrabold text-slate-800 truncate tabular-nums">
                              {acc.accountNumber}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold text-slate-500 mt-1 truncate">
                            {acc.accountHolder}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteSavedAccount(e, acc.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition cursor-pointer shrink-0"
                          title="Xóa tài khoản đã lưu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Form Inputs */}
            <form onSubmit={handleSubmitWithdrawal} className="space-y-4">
              {/* Số tiền cần rút */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5">
                  Số tiền cần rút (VND)
                </label>
                <div className="relative">
                  <Wallet className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="number"
                    min={minWithdrawal}
                    step={withdrawalStep}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder={`Ví dụ: ${minWithdrawal}`}
                    className="w-full h-12 pl-10 pr-4 rounded-2xl bg-slate-50/70 border border-slate-200 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#EE4D2D] focus:ring-4 focus:ring-[#EE4D2D]/12 transition tabular-nums"
                  />
                </div>

                {/* Quick Amount Chips */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  {[20000, 50000, 100000, 200000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleQuickAmount(val)}
                      className="px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200/70 text-[11.5px] font-bold text-[#EE4D2D] transition cursor-pointer tabular-nums"
                    >
                      {(val / 1000).toLocaleString('vi-VN')}K
                    </button>
                  ))}
                  {availableBalance >= minWithdrawal && (
                    <button
                      type="button"
                      onClick={() => handleQuickAmount(availableBalance)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[11.5px] font-bold text-white transition cursor-pointer"
                    >
                      Rút tối đa
                    </button>
                  )}
                </div>

                <div className="mt-2 space-y-0.5 text-[11.5px] text-slate-500">
                  <p>
                    Số tiền rút phải là bội số của{' '}
                    <strong className="text-[#EE4D2D]">{formatVnd(withdrawalStep)}</strong> (không
                    nhận số tiền lẻ).
                  </p>
                  <p>
                    Số tiền tối thiểu:{' '}
                    <strong className="text-slate-700">{formatVnd(minWithdrawal)}</strong> | Phí
                    rút: <strong className="text-emerald-600">Miễn phí</strong>
                  </p>
                </div>
              </div>

              {/* Ngân hàng nhận */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5">
                  Tên ngân hàng nhận
                </label>
                <div className="relative">
                  <Landmark className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={bankCode}
                    onChange={(e) => {
                      setBankCode(e.target.value);
                      setSelectedSavedId(null);
                    }}
                    className="w-full h-12 pl-10 pr-4 rounded-2xl bg-slate-50/70 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#EE4D2D] focus:ring-4 focus:ring-[#EE4D2D]/12 transition"
                  >
                    <option value="">-- Chọn ngân hàng nhận --</option>
                    {banks.map((b) => (
                      <option key={b.code} value={b.code}>
                        {b.shortName} ({b.code}) - {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Số tài khoản ngân hàng */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5">
                  Số tài khoản ngân hàng
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => {
                      setAccountNumber(e.target.value);
                      setSelectedSavedId(null);
                    }}
                    placeholder="Nhập số tài khoản/số điện thoại nhận tiền..."
                    className="w-full h-12 pl-10 pr-4 rounded-2xl bg-slate-50/70 border border-slate-200 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#EE4D2D] focus:ring-4 focus:ring-[#EE4D2D]/12 transition tabular-nums"
                  />
                </div>
              </div>

              {/* Họ tên chủ tài khoản */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5">
                  Họ tên chủ tài khoản
                </label>
                <input
                  type="text"
                  value={accountHolder}
                  onChange={(e) => {
                    setAccountHolder(e.target.value.toUpperCase());
                    setSelectedSavedId(null);
                  }}
                  placeholder="VIET HOA KHONG DAU (VÍ DỤ: NGUYEN VAN A)..."
                  className="w-full h-12 px-4 rounded-2xl bg-slate-50/70 border border-slate-200 text-sm font-bold uppercase text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#EE4D2D] focus:ring-4 focus:ring-[#EE4D2D]/12 transition"
                />
              </div>

              <button
                type="submit"
                disabled={createWithdrawalMutation.isPending}
                className="w-full h-12 mt-2 rounded-2xl bg-gradient-to-r from-[#EE4D2D] to-[#FF6633] hover:from-[#D73211] hover:to-[#EE4D2D] text-white text-sm font-extrabold shadow-lg shadow-orange-500/25 active:scale-[0.99] transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {createWithdrawalMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang gửi yêu cầu rút tiền...
                  </>
                ) : (
                  'Gửi yêu cầu rút tiền'
                )}
              </button>
            </form>
          </section>

          {/* RIGHT: Thẻ Số dư ví (Dark Card) + Quy định rút tiền */}
          <div className="space-y-5">
            {/* Dark Wallet Balance Card */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#131C31] to-[#1E293B] text-white p-6 shadow-[0_18px_40px_-16px_rgba(15,23,42,0.55)]">
              <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#EE4D2D]/20 blur-2xl" />

              <div className="relative z-10">
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-slate-400">
                  Số dư ví hiện tại
                </div>
                <div className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                  {walletLoading ? '...' : formatVnd(availableBalance)}
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 space-y-2.5 text-xs sm:text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300 font-medium">Đã tích lũy:</span>
                    <span className="font-extrabold text-emerald-400 tabular-nums">
                      {walletLoading ? '...' : formatVnd(totalEarned)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-300 font-medium">Đã giải ngân:</span>
                    <span className="font-extrabold text-sky-400 tabular-nums">
                      {walletLoading ? '...' : formatVnd(totalWithdrawn)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Chờ duyệt (đơn hàng):</span>
                    <span className="font-bold text-amber-300 tabular-nums">
                      {walletLoading ? '...' : formatVnd(pendingBalance)}
                    </span>
                  </div>

                  {processingWithdrawal > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Đang chờ giải ngân:</span>
                      <span className="font-bold text-orange-300 tabular-nums">
                        {formatVnd(processingWithdrawal)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Quy định rút tiền */}
            <section className="bg-white/95 border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(238,77,45,0.12)]">
              <div className="flex items-center gap-2 mb-3.5">
                <AlertCircle className="w-4 h-4 text-[#EE4D2D]" />
                <h2 className="text-base font-extrabold text-slate-900">Quy định rút tiền</h2>
              </div>

              <div className="space-y-3 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                <p>
                  Vui lòng điền đúng thông tin số tài khoản và viết hoa tên chủ tài khoản không
                  dấu. Hệ thống không chịu trách nhiệm nếu chuyển khoản sai thông tin do người dùng
                  cung cấp.
                </p>
                <p>
                  Các yêu cầu rút tiền sẽ được bộ phận kiểm duyệt xử lý thủ công vào ngày{' '}
                  <strong className="text-slate-800">Thứ 3 và Thứ 6 hàng tuần</strong>.
                </p>
                <p>
                  Tài khoản vi phạm, cố tình gian lận điểm danh hoặc tạo đơn Shopee ảo sẽ bị khóa
                  vĩnh viễn và hủy số dư ví.
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* BOTTOM: Lịch sử rút tiền & Biến động số dư */}
        <section className="bg-white/95 border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(238,77,45,0.12)]">
          {/* Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 pb-4 mb-4">
            <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-orange-50/70 border border-orange-100">
              <button
                type="button"
                onClick={() => setHistoryTab('withdrawals')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  historyTab === 'withdrawals'
                    ? 'bg-[#EE4D2D] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#EE4D2D]'
                }`}
              >
                <History className="w-4 h-4" />
                Lịch sử rút tiền
              </button>
              <button
                type="button"
                onClick={() => setHistoryTab('transactions')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  historyTab === 'transactions'
                    ? 'bg-[#EE4D2D] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#EE4D2D]'
                }`}
              >
                <ReceiptText className="w-4 h-4" />
                Biến động số dư
              </button>
            </div>
          </div>

          {/* Tab 1: Lịch sử rút tiền */}
          {historyTab === 'withdrawals' && (
            <div>
              {wdLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-[#EE4D2D]" />
                  Đang tải lịch sử rút tiền...
                </div>
              ) : withdrawals.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-11 h-11 rounded-2xl bg-orange-50 text-[#EE4D2D] grid place-items-center mx-auto mb-2.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">Chưa có yêu cầu rút tiền nào</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Khi số dư đạt tối thiểu {formatVnd(minWithdrawal)}, bạn có thể tạo lệnh rút ở
                    form phía trên.
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-orange-100/70">
                    {withdrawals.map((w) => {
                      const statusUi = WITHDRAWAL_STATUS_UI[w.status];
                      return (
                        <div
                          key={w.id}
                          className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-[#FFF4EE] border border-orange-200/70 text-[#EE4D2D] grid place-items-center shrink-0">
                              <ArrowUpRight className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                                  #{w.code}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${statusUi.badge}`}
                                >
                                  {statusUi.label}
                                </span>
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5 truncate">
                                {w.bankCode} • {w.accountNumber} • {w.accountHolder}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                                Tạo lúc {dayjs(w.createdAt).format('DD/MM/YYYY HH:mm')}
                                {w.paidAt &&
                                  ` • Giải ngân ${dayjs(w.paidAt).format('DD/MM/YYYY HH:mm')}`}
                              </div>
                              {w.rejectReason && (
                                <div className="text-[11.5px] text-red-600 mt-1 font-medium">
                                  Lý do từ chối: {w.rejectReason}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center sm:flex-col sm:items-end justify-between gap-2 shrink-0">
                            <div className="text-base font-extrabold text-slate-900 tabular-nums">
                              {formatVnd(w.amount)}
                            </div>
                            {w.status === 'PENDING' && (
                              <button
                                type="button"
                                disabled={cancelWithdrawalMutation.isPending}
                                onClick={() => handleCancelWithdrawal(w.id, w.code)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-[11px] font-bold text-red-600 transition cursor-pointer disabled:opacity-60"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Hủy lệnh
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {wdPagination && wdPagination.totalPages > 1 && (
                    <div className="mt-4 pt-4 border-t border-orange-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Trang {wdPagination.page} / {wdPagination.totalPages}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={wdPage <= 1}
                          onClick={() => setWdPage((p) => Math.max(1, p - 1))}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          Trước
                        </button>
                        <button
                          type="button"
                          disabled={wdPage >= wdPagination.totalPages}
                          onClick={() => setWdPage((p) => p + 1)}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          Sau
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Tab 2: Biến động số dư (Sổ cái) */}
          {historyTab === 'transactions' && (
            <div>
              {txLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-[#EE4D2D]" />
                  Đang tải biến động số dư...
                </div>
              ) : transactions.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-11 h-11 rounded-2xl bg-orange-50 text-[#EE4D2D] grid place-items-center mx-auto mb-2.5">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">Chưa có biến động số dư nào</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Mọi khoản cộng điểm danh, hoàn tiền đơn hàng và rút tiền sẽ được ghi nhận minh
                    bạch tại đây.
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-orange-100/70">
                    {transactions.map((tx) => {
                      const isPositive = tx.amount > 0;
                      return (
                        <div
                          key={tx.id}
                          className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span
                              className={`w-9 h-9 rounded-xl grid place-items-center shrink-0 ${
                                isPositive
                                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/80'
                                  : 'bg-orange-50 text-[#EE4D2D] border border-orange-200/80'
                              }`}
                            >
                              {isPositive ? (
                                <ArrowDownLeft className="w-4 h-4" />
                              ) : (
                                <ArrowUpRight className="w-4 h-4" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-800 truncate">
                                {TX_TYPE_LABEL[tx.type] || tx.type}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                                {tx.description}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                                {dayjs(tx.createdAt).format('DD/MM/YYYY HH:mm')} • Số dư sau:{' '}
                                <strong className="text-slate-600">
                                  {formatVnd(tx.balanceAfter)}
                                </strong>
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div
                              className={`text-sm sm:text-base font-extrabold tabular-nums ${
                                isPositive ? 'text-emerald-600' : 'text-[#EE4D2D]'
                              }`}
                            >
                              {isPositive ? `+${formatVnd(tx.amount)}` : `-${formatVnd(Math.abs(tx.amount))}`}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {txPagination && txPagination.totalPages > 1 && (
                    <div className="mt-4 pt-4 border-t border-orange-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Trang {txPagination.page} / {txPagination.totalPages}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={txPage <= 1}
                          onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          Trước
                        </button>
                        <button
                          type="button"
                          disabled={txPage >= txPagination.totalPages}
                          onClick={() => setTxPage((p) => p + 1)}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          Sau
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default WalletPage;

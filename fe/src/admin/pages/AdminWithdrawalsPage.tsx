import { useState } from 'react';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  X,
  XCircle,
} from 'lucide-react';
import {
  useAdminApproveWithdrawalMutation,
  useAdminMarkPaidWithdrawalMutation,
  useAdminRejectWithdrawalMutation,
  useAdminWithdrawalsQuery,
} from '../hooks/useAdminHooks';
import type { AdminWithdrawalItem } from '../types/admin.types';
import type { WithdrawalStatus } from '../../types/wallet.types';

const formatVnd = (n: number) => `${Math.floor(n).toLocaleString('vi-VN')}đ`;

const STATUS_TABS: Array<{ key?: WithdrawalStatus; label: string }> = [
  { key: 'PENDING', label: 'Chờ duyệt' },
  { key: 'APPROVED', label: 'Đã duyệt' },
  { key: 'PAID', label: 'Đã giải ngân' },
  { key: 'REJECTED', label: 'Từ chối' },
  { key: undefined, label: 'Tất cả' },
];

const STATUS_BADGE: Record<WithdrawalStatus, { label: string; cls: string }> = {
  PENDING: { label: 'Chờ duyệt', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  APPROVED: { label: 'Đã duyệt', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  PAID: { label: 'Đã giải ngân', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Từ chối', cls: 'bg-red-50 text-red-700 border-red-200' },
  CANCELLED: { label: 'User hủy', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

const buildVietQrUrl = (w: AdminWithdrawalItem) => {
  const addInfo = encodeURIComponent(`HoanTienS ${w.code}`);
  const accName = encodeURIComponent(w.accountHolder);
  return `https://img.vietqr.io/image/${w.bankCode}-${w.accountNumber}-compact2.png?amount=${w.amount}&addInfo=${addInfo}&accountName=${accName}`;
};

const AdminWithdrawalsPage = () => {
  const [statusFilter, setStatusFilter] = useState<WithdrawalStatus | undefined>('PENDING');
  const [page, setPage] = useState(1);
  const [qrItem, setQrItem] = useState<AdminWithdrawalItem | null>(null);
  const [rejectItem, setRejectItem] = useState<AdminWithdrawalItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data, isLoading } = useAdminWithdrawalsQuery(page, statusFilter);
  const approveMutation = useAdminApproveWithdrawalMutation();
  const markPaidMutation = useAdminMarkPaidWithdrawalMutation();
  const rejectMutation = useAdminRejectWithdrawalMutation();

  const items = data?.items ?? [];
  const pagination = data?.pagination;

  const handleCopy = (val: string, label: string) => {
    navigator.clipboard.writeText(val);
    toast.success(`Đã sao chép ${label}`);
  };

  const handleApprove = (id: string, code: string) => {
    approveMutation.mutate(id, {
      onSuccess: () => toast.success(`Đã duyệt lệnh #${code}`),
      onError: (err) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        toast.error(axiosErr.response?.data?.message || 'Không thể duyệt lệnh');
      },
    });
  };

  const handleMarkPaid = (item: AdminWithdrawalItem) => {
    markPaidMutation.mutate(item.id, {
      onSuccess: () => {
        toast.success(`Đã xác nhận chuyển khoản lệnh #${item.code} (PAID)`);
        setQrItem(null);
      },
      onError: (err) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        toast.error(axiosErr.response?.data?.message || 'Không thể cập nhật PAID');
      },
    });
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectItem) return;
    if (rejectReason.trim().length < 3) {
      toast.error('Vui lòng nhập lý do từ chối (tối thiểu 3 ký tự)');
      return;
    }

    rejectMutation.mutate(
      { id: rejectItem.id, reason: rejectReason.trim() },
      {
        onSuccess: () => {
          toast.success(`Đã từ chối #${rejectItem.code} và hoàn tiền về ví user`);
          setRejectItem(null);
          setRejectReason('');
        },
        onError: (err) => {
          const axiosErr = err as AxiosError<{ message?: string }>;
          toast.error(axiosErr.response?.data?.message || 'Không thể từ chối lệnh');
        },
      }
    );
  };

  return (
    <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm">
      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {STATUS_TABS.map((t) => {
          const active = statusFilter === t.key;
          return (
            <button
              key={t.label}
              type="button"
              onClick={() => {
                setStatusFilter(t.key);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                active
                  ? 'bg-[#EE4D2D] text-white border-[#EE4D2D] shadow-sm'
                  : 'bg-white text-slate-600 border-orange-100 hover:border-orange-300'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#EE4D2D]" />
          Đang tải danh sách lệnh rút tiền...
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center text-sm text-slate-400">
          Không có lệnh rút tiền nào trong mục này.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-[11px] uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Mã lệnh</th>
                  <th className="py-2.5 px-3">Người dùng</th>
                  <th className="py-2.5 px-3">Thông tin ngân hàng</th>
                  <th className="py-2.5 px-3">Số tiền</th>
                  <th className="py-2.5 px-3">Trạng thái</th>
                  <th className="py-2.5 pl-3 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {items.map((w) => {
                  const badge = STATUS_BADGE[w.status];
                  const canProcess = w.status === 'PENDING' || w.status === 'APPROVED';

                  return (
                    <tr key={w.id} className="hover:bg-[#FFFBF8]">
                      <td className="py-3.5 pr-3">
                        <div className="font-extrabold text-slate-900 tabular-nums">#{w.code}</div>
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {dayjs(w.createdAt).format('DD/MM/YYYY HH:mm')}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-800">
                          {w.user?.fullName || 'Người dùng'}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {w.user?.email || w.user?.phone}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-800">
                          {w.bankCode} • <span className="tabular-nums">{w.accountNumber}</span>
                        </div>
                        <div className="text-[11px] text-slate-500">{w.accountHolder}</div>
                      </td>
                      <td className="py-3.5 px-3 font-extrabold text-[#EE4D2D] tabular-nums">
                        {formatVnd(w.amount)}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        {w.rejectReason && (
                          <div className="text-[11px] text-red-500 mt-1 max-w-[180px] truncate">
                            {w.rejectReason}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        {canProcess ? (
                          <div className="inline-flex items-center gap-1.5">
                            {w.status === 'PENDING' && (
                              <button
                                type="button"
                                disabled={approveMutation.isPending}
                                onClick={() => handleApprove(w.id, w.code)}
                                className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold cursor-pointer"
                              >
                                Duyệt
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setQrItem(w)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#EE4D2D] hover:bg-[#D73211] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              VietQR / Trả
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectItem(w);
                                setRejectReason('');
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold cursor-pointer"
                            >
                              Từ chối
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 pt-4 border-t border-orange-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Trang {pagination.page} / {pagination.totalPages} ({pagination.total} lệnh)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 font-bold disabled:opacity-40 cursor-pointer"
                >
                  Trước
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 font-bold disabled:opacity-40 cursor-pointer"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal VietQR chuyển khoản */}
      {qrItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-orange-100 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Quét VietQR giải ngân #{qrItem.code}
              </h3>
              <button
                type="button"
                onClick={() => setQrItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFF7F2] border-2 border-dashed border-orange-200 p-4 text-center mb-4">
              <img
                src={buildVietQrUrl(qrItem)}
                alt={`VietQR ${qrItem.code}`}
                className="w-52 h-52 object-contain mx-auto rounded-xl bg-white p-2 border border-orange-100"
              />
              <p className="text-[11.5px] text-slate-500 mt-2">
                Quét bằng app ngân hàng — tự điền sẵn số tiền & nội dung
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2 text-xs mb-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Ngân hàng</span>
                <strong className="text-slate-800">{qrItem.bankName} ({qrItem.bankCode})</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Số tài khoản</span>
                <button
                  type="button"
                  onClick={() => handleCopy(qrItem.accountNumber, 'số tài khoản')}
                  className="font-extrabold text-slate-900 inline-flex items-center gap-1 hover:text-[#EE4D2D] cursor-pointer tabular-nums"
                >
                  {qrItem.accountNumber} <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Chủ tài khoản</span>
                <strong className="text-slate-800">{qrItem.accountHolder}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Số tiền chuyển</span>
                <strong className="text-[#EE4D2D] text-sm tabular-nums">
                  {formatVnd(qrItem.amount)}
                </strong>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={markPaidMutation.isPending}
                onClick={() => handleMarkPaid(qrItem)}
                className="flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {markPaidMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                Xác nhận đã chuyển (PAID)
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = qrItem;
                  setQrItem(null);
                  setRejectItem(target);
                }}
                className="px-4 h-11 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                Từ chối
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Từ chối */}
      {rejectItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleRejectSubmit}
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-orange-100 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Từ chối lệnh #{rejectItem.code}
              </h3>
              <button
                type="button"
                onClick={() => setRejectItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Số tiền <strong>{formatVnd(rejectItem.amount)}</strong> sẽ tự động được hoàn lại
              vào số dư khả dụng của người dùng.
            </p>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Lý do từ chối (hiển thị cho user)
            </label>
            <input
              type="text"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Ví dụ: Sai tên chủ tài khoản ngân hàng..."
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm mb-4 focus:outline-none focus:border-[#EE4D2D]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectItem(null)}
                className="px-4 h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={rejectMutation.isPending}
                className="px-4 h-10 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {rejectMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Xác nhận từ chối & Hoàn ví
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminWithdrawalsPage;

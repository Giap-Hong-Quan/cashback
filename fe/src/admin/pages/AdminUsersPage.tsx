import { useState } from 'react';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { Loader2, Lock, Search, Unlock, Wallet, X } from 'lucide-react';
import {
  useAdminAdjustBalanceMutation,
  useAdminUpdateUserStatusMutation,
  useAdminUsersQuery,
} from '../hooks/useAdminHooks';
import type { AdminUserItem } from '../types/admin.types';

const formatVnd = (n: number) => `${Math.floor(n).toLocaleString('vi-VN')}đ`;

const AdminUsersPage = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [adjustTarget, setAdjustTarget] = useState<AdminUserItem | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  const { data, isLoading } = useAdminUsersQuery(page, undefined, search.trim() || undefined);
  const updateStatusMutation = useAdminUpdateUserStatusMutation();
  const adjustMutation = useAdminAdjustBalanceMutation();

  const items = data?.items ?? [];
  const pagination = data?.pagination;

  const handleToggleBan = (u: AdminUserItem) => {
    const nextStatus = u.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
    const confirmMsg =
      nextStatus === 'BANNED'
        ? `Bạn chắc chắn muốn KHÓA tài khoản ${u.email || u.fullName}?`
        : `Mở khóa tài khoản ${u.email || u.fullName}?`;
    if (!window.confirm(confirmMsg)) return;

    updateStatusMutation.mutate(
      { id: u.id, status: nextStatus },
      {
        onSuccess: () =>
          toast.success(
            nextStatus === 'BANNED' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản'
          ),
        onError: (err) => {
          const axiosErr = err as AxiosError<{ message?: string }>;
          toast.error(axiosErr.response?.data?.message || 'Không thể cập nhật trạng thái');
        },
      }
    );
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    const numeric = Number(adjustAmount);
    if (!Number.isInteger(numeric) || numeric === 0) {
      toast.error('Số tiền phải là số nguyên khác 0 (dương để cộng, âm để trừ)');
      return;
    }
    if (adjustReason.trim().length < 3) {
      toast.error('Vui lòng nhập lý do điều chỉnh (tối thiểu 3 ký tự)');
      return;
    }

    adjustMutation.mutate(
      { id: adjustTarget.id, amount: numeric, reason: adjustReason.trim() },
      {
        onSuccess: () => {
          toast.success('Đã điều chỉnh số dư ví & ghi Audit Log!');
          setAdjustTarget(null);
          setAdjustAmount('');
          setAdjustReason('');
        },
        onError: (err) => {
          const axiosErr = err as AxiosError<{ message?: string }>;
          toast.error(axiosErr.response?.data?.message || 'Không thể điều chỉnh số dư');
        },
      }
    );
  };

  return (
    <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Danh sách thành viên & Số dư ví
          </h2>
          <p className="text-xs text-slate-400">
            Mọi thao tác cộng/trừ ví hoặc khóa tài khoản đều tự động lưu vào Nhật ký kiểm toán
          </p>
        </div>
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm theo tên, email, SĐT..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-orange-100 bg-[#FFFBF8] text-xs sm:text-sm focus:outline-none focus:border-[#EE4D2D]"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#EE4D2D]" />
          Đang tải danh sách người dùng...
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-[11px] uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Thành viên</th>
                  <th className="py-2.5 px-3">Số dư khả dụng</th>
                  <th className="py-2.5 px-3">Đã tích lũy</th>
                  <th className="py-2.5 px-3">Đã rút</th>
                  <th className="py-2.5 px-3">Trạng thái</th>
                  <th className="py-2.5 pl-3 text-right">Quản lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {items.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FFFBF8]">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-800">{u.fullName}</span>
                        {u.role === 'ADMIN' && (
                          <span className="px-1.5 py-0.5 rounded bg-orange-100 text-[#EE4D2D] text-[10px] font-extrabold">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {u.email || u.phone || '—'}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-extrabold text-emerald-600 tabular-nums">
                      {formatVnd(u.wallet.availableBalance)}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-slate-700 tabular-nums">
                      {formatVnd(u.wallet.totalEarned)}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-slate-700 tabular-nums">
                      {formatVnd(u.wallet.totalWithdrawn)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                          u.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAdjustTarget(u);
                            setAdjustAmount('');
                            setAdjustReason('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-[#EE4D2D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Wallet className="w-3.5 h-3.5" />
                          ± Ví
                        </button>
                        {u.role !== 'ADMIN' && (
                          <button
                            type="button"
                            disabled={updateStatusMutation.isPending}
                            onClick={() => handleToggleBan(u)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                              u.status === 'ACTIVE'
                                ? 'bg-red-50 hover:bg-red-100 text-red-600'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            {u.status === 'ACTIVE' ? (
                              <>
                                <Lock className="w-3.5 h-3.5" /> Khóa
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3.5 h-3.5" /> Mở
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 pt-4 border-t border-orange-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Trang {pagination.page} / {pagination.totalPages} ({pagination.total} user)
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

      {/* Modal Cộng / Trừ ví */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-orange-100 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Điều chỉnh số dư ví
              </h3>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs space-y-1.5 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Thành viên</span>
                <strong className="text-slate-800">{adjustTarget.fullName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Số dư hiện tại</span>
                <strong className="text-emerald-600 tabular-nums">
                  {formatVnd(adjustTarget.wallet.availableBalance)}
                </strong>
              </div>
            </div>

            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số tiền cộng (+) hoặc trừ (-) (VNĐ)
                </label>
                <input
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="Ví dụ: 20000 hoặc -10000"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold focus:outline-none focus:border-[#EE4D2D]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Lý do điều chỉnh (bắt buộc ghi Audit Log)
                </label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Ví dụ: Cộng bù hoàn tiền đơn Shopee #261225..."
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#EE4D2D]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={adjustMutation.isPending}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {adjustMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Xác nhận cập nhật ví
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;

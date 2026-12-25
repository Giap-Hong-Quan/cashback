import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  ArrowRight,
  Clock,
  Flame,
  Loader2,
  ShoppingBag,
  Users,
  Wallet,
} from 'lucide-react';
import { useAdminOverviewQuery } from '../hooks/useAdminHooks';

const formatVnd = (n: number) => `${Math.floor(n).toLocaleString('vi-VN')}đ`;

const AdminOverviewPage = () => {
  const { data, isLoading } = useAdminOverviewQuery();

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-400 text-sm gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-[#EE4D2D]" />
        Đang tải dữ liệu tổng quan tài chính...
      </div>
    );
  }

  const kpis = data?.kpis;
  const chart = data?.chart7Days ?? [];
  const maxGross = Math.max(1, ...chart.map((c) => c.gross));
  const pendingWithdrawals = data?.recentPendingWithdrawals ?? [];

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-orange-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Tổng hoa hồng Shopee</span>
            <span className="w-9 h-9 rounded-xl bg-orange-50 text-[#EE4D2D] grid place-items-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
            {formatVnd(kpis?.grossCommission ?? 0)}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Tổng <strong>{kpis?.totalOrders ?? 0}</strong> đơn hàng hệ thống
          </div>
        </div>

        <div className="bg-white border border-orange-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Đã chia cho User</span>
            <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
            {formatVnd(kpis?.totalUserCashback ?? 0)}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Số dư User đang giữ:{' '}
            <strong className="text-slate-700">
              {formatVnd(kpis?.totalUserBalance ?? 0)}
            </strong>
          </div>
        </div>

        <div className="rounded-2xl p-5 bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-300">Lợi nhuận ròng ước tính</span>
            <span className="w-9 h-9 rounded-xl bg-white/10 text-orange-300 grid place-items-center">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold tabular-nums">
            {formatVnd(kpis?.netProfit ?? 0)}
          </div>
          <div className="mt-2 text-xs text-emerald-300 font-semibold">
            Đã trừ thưởng điểm danh ({formatVnd(kpis?.totalCheckinBonus ?? 0)})
          </div>
        </div>

        <div className="bg-white border border-orange-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Lệnh rút chờ giải ngân</span>
            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 grid place-items-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-[#EE4D2D] tabular-nums">
            {formatVnd(kpis?.pendingWithdrawalsAmount ?? 0)}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            <strong className="text-amber-600">
              {kpis?.pendingWithdrawalsCount ?? 0} lệnh
            </strong>{' '}
            • Tổng <strong>{kpis?.totalUsers ?? 0}</strong> thành viên
          </div>
        </div>
      </div>

      {/* Chart + System Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5">
        <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Hoa hồng & Lợi nhuận 7 ngày gần nhất
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Dữ liệu tổng hợp trực tiếp từ bảng Đơn hàng
              </p>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 pb-2 border-b border-dashed border-orange-100">
            {chart.map((pt) => {
              const grossH = Math.max(8, Math.round((pt.gross / maxGross) * 100));
              const netH = Math.max(4, Math.round((pt.net / maxGross) * 100));
              return (
                <div key={pt.date} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="flex items-end gap-1 h-32">
                    <div
                      title={`Hoa hồng: ${formatVnd(pt.gross)}`}
                      className="w-3 sm:w-4 rounded-t-md bg-gradient-to-t from-[#EE4D2D] to-[#FF9466]"
                      style={{ height: `${grossH}%` }}
                    />
                    <div
                      title={`Lợi nhuận: ${formatVnd(pt.net)}`}
                      className="w-3 sm:w-4 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400"
                      style={{ height: `${netH}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                    {pt.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-5 mt-3 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#EE4D2D]" /> Hoa hồng Shopee
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Lợi nhuận giữ lại
            </span>
          </div>
        </div>

        <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 mb-1">
              Tình trạng quỹ & Thành viên
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Theo dõi dòng tiền giải ngân Thứ 3 & Thứ 6 hàng tuần
            </p>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FFF7F2] border border-orange-100">
                <span className="text-slate-600 font-medium inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#EE4D2D]" /> Tổng thành viên
                </span>
                <strong className="text-slate-900 tabular-nums">
                  {(kpis?.totalUsers ?? 0).toLocaleString('vi-VN')}
                </strong>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-600 font-medium">Tổng tiền đã giải ngân</span>
                <strong className="text-emerald-600 tabular-nums">
                  {formatVnd(kpis?.totalWithdrawn ?? 0)}
                </strong>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-600 font-medium">Số dư khả dụng toàn User</span>
                <strong className="text-slate-900 tabular-nums">
                  {formatVnd(kpis?.totalUserBalance ?? 0)}
                </strong>
              </div>
            </div>
          </div>

          <Link
            to="/admin/users"
            className="mt-4 w-full py-2.5 rounded-xl border border-orange-200 bg-orange-50/70 hover:bg-orange-100/70 text-xs font-bold text-[#EE4D2D] inline-flex items-center justify-center gap-1.5 transition"
          >
            Quản lý người dùng & ví <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Pending Withdrawals Preview */}
      <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Lệnh rút tiền đang chờ duyệt
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              5 yêu cầu mới nhất cần kiểm tra và giải ngân
            </p>
          </div>
          <Link
            to="/admin/withdrawals"
            className="px-3 py-1.5 rounded-xl border border-orange-200 text-xs font-bold text-[#EE4D2D] hover:bg-orange-50 transition"
          >
            Xử lý tất cả →
          </Link>
        </div>

        {pendingWithdrawals.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            Hiện không có lệnh rút tiền nào đang chờ duyệt.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-[11px] uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Mã lệnh</th>
                  <th className="py-2.5 px-3">Người dùng</th>
                  <th className="py-2.5 px-3">Ngân hàng</th>
                  <th className="py-2.5 px-3">Số tiền</th>
                  <th className="py-2.5 pl-3 text-right">Ngày tạo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {pendingWithdrawals.map((w) => (
                  <tr key={w.id}>
                    <td className="py-3 pr-3 font-extrabold text-slate-800 tabular-nums">
                      #{w.code}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-800">
                        {w.user?.fullName || 'Người dùng'}
                      </div>
                      <div className="text-[11px] text-slate-400">{w.user?.email}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-800">{w.bankCode}</span> •{' '}
                      <span className="tabular-nums">{w.accountNumber}</span>
                      <div className="text-[11px] text-slate-400">{w.accountHolder}</div>
                    </td>
                    <td className="py-3 px-3 font-extrabold text-[#EE4D2D] tabular-nums">
                      {formatVnd(w.amount)}
                    </td>
                    <td className="py-3 pl-3 text-right text-xs text-slate-500 tabular-nums">
                      {dayjs(w.createdAt).format('DD/MM/YYYY HH:mm')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOverviewPage;

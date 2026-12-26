import { useState } from 'react';
import dayjs from 'dayjs';
import { Loader2, Search } from 'lucide-react';
import { useAdminOrdersQuery } from '../hooks/useAdminHooks';

const formatVnd = (n: number) => `${Math.floor(n).toLocaleString('vi-VN')}đ`;

const ORDER_STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'Chờ duyệt', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  APPROVED: { label: 'Đã duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CREDITED: { label: 'Đã cộng ví', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Từ chối', cls: 'bg-red-50 text-red-700 border-red-200' },
  CLAWBACK: { label: 'Đã thu hồi', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
};

const AdminOrdersPage = () => {
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminOrdersQuery(page, status, search.trim() || undefined);
  const items = data?.items ?? [];
  const pagination = data?.pagination;

  return (
    <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: undefined, label: 'Tất cả' },
            { key: 'PENDING', label: 'Chờ duyệt' },
            { key: 'CREDITED', label: 'Đã cộng ví' },
            { key: 'REJECTED', label: 'Từ chối' },
            { key: 'CLAWBACK', label: 'Thu hồi' },
          ].map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => {
                setStatus(t.key);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                status === t.key
                  ? 'bg-[#EE4D2D] text-white border-[#EE4D2D]'
                  : 'bg-white text-slate-600 border-orange-100 hover:border-orange-300'
              }`}
            >
              {t.label}
            </button>
          ))}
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
            placeholder="Tìm mã đơn Shopee, tên sản phẩm..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-orange-100 bg-[#FFFBF8] text-xs sm:text-sm focus:outline-none focus:border-[#EE4D2D]"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#EE4D2D]" />
          Đang tải danh sách đơn hàng...
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center text-sm text-slate-400">
          Chưa có đơn hàng nào khớp bộ lọc.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-[11px] uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Đơn hàng & Sản phẩm</th>
                  <th className="py-2.5 px-3">User</th>
                  <th className="py-2.5 px-3">Giá trị đơn</th>
                  <th className="py-2.5 px-3">HH Shopee</th>
                  <th className="py-2.5 px-3">Hoàn User</th>
                  <th className="py-2.5 pl-3 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {items.map((o) => {
                  const badge = ORDER_STATUS_BADGE[o.cashbackStatus] ?? {
                    label: o.cashbackStatus,
                    cls: 'bg-slate-100 text-slate-600 border-slate-200',
                  };
                  return (
                    <tr key={o.id} className="hover:bg-[#FFFBF8]">
                      <td className="py-3.5 pr-3 max-w-[320px]">
                        <div className="text-[11px] font-extrabold text-[#EE4D2D] tabular-nums">
                          #{o.externalOrderId} • {dayjs(o.orderedAt).format('DD/MM/YYYY')}
                        </div>
                        <div className="font-bold text-slate-800 line-clamp-1 mt-0.5">
                          {o.productName}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-700">
                          {o.user?.fullName || 'Chưa gắn user'}
                        </div>
                        <div className="text-[11px] text-slate-400">{o.user?.email}</div>
                      </td>
                      <td className="py-3.5 px-3 font-bold text-slate-700 tabular-nums">
                        {formatVnd(o.orderAmount)}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-slate-900 tabular-nums">
                        {formatVnd(o.commissionAmount)}
                      </td>
                      <td className="py-3.5 px-3 font-extrabold text-emerald-600 tabular-nums">
                        +{formatVnd(o.cashbackAmount)}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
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
                Trang {pagination.page} / {pagination.totalPages} ({pagination.total} đơn)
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
    </div>
  );
};

export default AdminOrdersPage;

import { useState } from 'react';
import dayjs from 'dayjs';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useAdminAuditLogsQuery } from '../hooks/useAdminHooks';

const ACTION_STYLE: Record<string, string> = {
  MARK_PAID_WITHDRAWAL: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  APPROVE_WITHDRAWAL: 'bg-blue-50 text-blue-700 border-blue-200',
  REJECT_WITHDRAWAL: 'bg-red-50 text-red-700 border-red-200',
  ADJUST_WALLET_BALANCE: 'bg-amber-50 text-amber-700 border-amber-200',
  BAN_USER: 'bg-red-50 text-red-700 border-red-200',
  UNBAN_USER: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const AdminAuditLogsPage = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminAuditLogsQuery(page);

  const items = data?.items ?? [];
  const pagination = data?.pagination;

  return (
    <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-5">
        <ShieldCheck className="w-5 h-5 text-[#EE4D2D]" />
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Nhật ký kiểm toán (AdminAuditLog)
          </h2>
          <p className="text-xs text-slate-400">
            Mọi thao tác duyệt tiền, cộng/trừ ví và khóa tài khoản đều được lưu bất biến
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#EE4D2D]" />
          Đang tải nhật ký kiểm toán...
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center text-sm text-slate-400">
          Chưa có bản ghi nhật ký kiểm toán nào.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-[11px] uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Thời gian</th>
                  <th className="py-2.5 px-3">Admin</th>
                  <th className="py-2.5 px-3">Hành động</th>
                  <th className="py-2.5 px-3">Chi tiết</th>
                  <th className="py-2.5 pl-3 text-right">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {items.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FFFBF8]">
                    <td className="py-3 pr-3 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {dayjs(log.createdAt).format('DD/MM/YYYY HH:mm')}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">
                      {log.admin?.fullName || log.admin?.email || 'Admin'}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10.5px] font-extrabold ${
                          ACTION_STYLE[log.action] ||
                          'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 max-w-[360px] break-all">
                      <span className="font-semibold text-slate-800">{log.targetType}</span>{' '}
                      {log.metadata ? JSON.stringify(log.metadata) : log.targetId}
                    </td>
                    <td className="py-3 pl-3 text-right text-xs text-slate-400 tabular-nums">
                      {log.ipAddress || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 pt-4 border-t border-orange-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Trang {pagination.page} / {pagination.totalPages}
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

export default AdminAuditLogsPage;

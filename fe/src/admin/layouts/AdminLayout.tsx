import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  BarChart3,
  Gift,
  Menu,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useAuth } from '../../stores/authStore';
import {
  useAdminOverviewQuery,
  useAdminSyncOrdersMutation,
} from '../hooks/useAdminHooks';

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/admin': {
    title: 'Tổng quan tài chính',
    subtitle: 'Theo dõi hoa hồng Shopee, lợi nhuận ròng và lệnh rút tiền đợt Thứ 3 & Thứ 6',
  },
  '/admin/withdrawals': {
    title: 'Duyệt & Giải ngân rút tiền',
    subtitle: 'Quét VietQR chuyển khoản thủ công hoặc từ chối hoàn tiền về ví user',
  },
  '/admin/orders': {
    title: 'Quản lý Đơn hàng Shopee',
    subtitle: 'Đồng bộ đơn từ Addlivetag và đối soát hoa hồng theo từng user',
  },
  '/admin/users': {
    title: 'Quản lý Người dùng & Ví',
    subtitle: 'Tra cứu số dư, khóa tài khoản gian lận và cộng/trừ ví có ghi Audit Log',
  },
  '/admin/rewards': {
    title: 'Nhiệm vụ & Điểm danh',
    subtitle: 'Xem cấu hình 2 mốc nhiệm vụ đơn hàng Shopee và điểm danh 7 mốc',
  },
  '/admin/audit-logs': {
    title: 'Nhật ký kiểm toán',
    subtitle: 'Lịch sử bất biến toàn bộ thao tác nhạy cảm của quản trị viên',
  },
};

const AdminLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { data: overview } = useAdminOverviewQuery();
  const syncMutation = useAdminSyncOrdersMutation();

  const pendingCount = overview?.kpis?.pendingWithdrawalsCount ?? 0;
  const meta = PAGE_META[pathname] ?? PAGE_META['/admin'];
  const initials = (user?.fullName || user?.email || 'AD').slice(0, 2).toUpperCase();

  const handleSyncOrders = () => {
    syncMutation.mutate(undefined, {
      onSuccess: (res) => {
        const stats = res.data || {};
        toast.success(
          `Đồng bộ xong: ${stats.created ?? 0} đơn mới, ${stats.updated ?? 0} đơn cập nhật`
        );
      },
      onError: (err) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        toast.error(
          axiosErr.response?.data?.message || 'Không thể đồng bộ đơn từ Addlivetag'
        );
      },
    });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition ${
      isActive
        ? 'bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white shadow-md shadow-orange-500/25'
        : 'text-slate-600 hover:bg-[#FFF5EF] hover:text-[#EE4D2D]'
    }`;

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-2.5 pb-5 mb-5 border-b border-orange-100">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D73211] to-[#FF7337] text-white font-extrabold grid place-items-center shadow-md shadow-orange-500/30 shrink-0">
            HS
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-extrabold tracking-tight text-slate-900">
                HoanTien<span className="text-[#EE4D2D]">S</span>
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-[10px] font-extrabold text-[#EE4D2D]">
                ADMIN
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">Trung tâm vận hành</p>
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="space-y-5">
          <div>
            <div className="px-3 pb-2 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Vận hành chính
            </div>
            <nav className="space-y-1">
              <NavLink
                to="/admin"
                end
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <BarChart3 className="w-4 h-4 shrink-0" />
                <span>Tổng quan tài chính</span>
              </NavLink>
              <NavLink
                to="/admin/withdrawals"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Banknote className="w-4 h-4 shrink-0" />
                <span>Duyệt rút tiền</span>
                {pendingCount > 0 && (
                  <span className="ml-auto px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-orange-100 text-[#EE4D2D]">
                    {pendingCount}
                  </span>
                )}
              </NavLink>
              <NavLink
                to="/admin/orders"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Đơn hàng Shopee</span>
              </NavLink>
            </nav>
          </div>

          <div>
            <div className="px-3 pb-2 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Quản trị hệ thống
            </div>
            <nav className="space-y-1">
              <NavLink
                to="/admin/users"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span>Người dùng & Ví</span>
              </NavLink>
              <NavLink
                to="/admin/rewards"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Gift className="w-4 h-4 shrink-0" />
                <span>Nhiệm vụ & Điểm danh</span>
              </NavLink>
              <NavLink
                to="/admin/audit-logs"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Nhật ký kiểm toán</span>
              </NavLink>
            </nav>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 mt-6 border-t border-orange-100 space-y-2.5">
        <Link
          to="/"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-dashed border-orange-300 bg-[#FFF5EF] hover:bg-orange-100/70 text-xs font-bold text-[#EE4D2D] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Về trang người dùng
        </Link>
        <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white text-xs font-extrabold grid place-items-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-800 truncate">
              {user?.fullName || 'Quản trị viên'}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {user?.email || 'Admin'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="auth-mesh-bg min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block bg-white border-r border-orange-100 p-4 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[272px] max-w-[85vw] bg-white h-full p-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#FFF9F5]/90 backdrop-blur-md border-b border-orange-100/80 px-4 sm:px-7 py-4">
          <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white border border-orange-200 text-slate-700"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
                  {meta.title}
                </h1>
                <p className="text-xs text-slate-500 truncate hidden sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSyncOrders}
                disabled={syncMutation.isPending}
                className="h-9 px-3.5 rounded-xl bg-white border border-orange-200 hover:bg-orange-50 text-xs font-bold text-slate-700 hover:text-[#EE4D2D] inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncMutation.isPending ? 'animate-spin' : ''}`}
                />
                <span className="hidden sm:inline">Đồng bộ Addlivetag</span>
              </button>
              <Link
                to="/admin/withdrawals"
                className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md shadow-orange-500/20"
              >
                <Banknote className="w-3.5 h-3.5" />
                Duyệt rút ({pendingCount})
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-7 py-6">
          <div className="max-w-[1280px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

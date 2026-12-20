import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowDownToLine,
  Bell,
  Bookmark,
  CalendarCheck,
  ChevronRight,
  Gift,
  Headphones,
  History,
  LogOut,
  ShoppingBag,
  UserCircle,
  Users,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../../stores/authStore';
import { useLogoutMutation } from '../../hooks/useAuthHooks';
import Navbar from '../../components/layout/Navbar';

interface MoreMenuItem {
  label: string;
  description: string;
  to: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  requiresAuth: boolean;
}

interface MoreMenuGroup {
  title: string;
  items: MoreMenuItem[];
}

const MENU_GROUPS: MoreMenuGroup[] = [
  {
    title: 'Ví & Giao dịch',
    items: [
      {
        label: 'Ví của tôi',
        description: 'Xem số dư khả dụng & chờ duyệt',
        to: '/wallet',
        icon: Wallet,
        iconBg: 'bg-indigo-50',
        iconColor: 'text-indigo-600',
        requiresAuth: true,
      },
      {
        label: 'Rút tiền ngân hàng',
        description: 'Rút miễn phí về tài khoản ngân hàng',
        to: '/withdrawals',
        icon: ArrowDownToLine,
        iconBg: 'bg-emerald-50',
        iconColor: 'text-emerald-600',
        requiresAuth: true,
      },
      {
        label: 'Biến động số dư',
        description: 'Lịch sử cộng tiền & giao dịch ví',
        to: '/wallet/transactions',
        icon: History,
        iconBg: 'bg-sky-50',
        iconColor: 'text-sky-600',
        requiresAuth: true,
      },
    ],
  },
  {
    title: 'Mua sắm & Nhận thưởng',
    items: [
      {
        label: 'Đơn hàng hoàn tiền',
        description: 'Theo dõi trạng thái đối soát đơn',
        to: '/orders',
        icon: ShoppingBag,
        iconBg: 'bg-blue-50',
        iconColor: 'text-blue-600',
        requiresAuth: true,
      },
      {
        label: 'Sản phẩm đã lưu',
        description: 'Danh sách sản phẩm quan tâm',
        to: '/saved-products',
        icon: Bookmark,
        iconBg: 'bg-amber-50',
        iconColor: 'text-amber-600',
        requiresAuth: true,
      },
      {
        label: 'Điểm danh hằng ngày',
        description: 'Chuỗi 7 ngày nhận thưởng vào ví',
        to: '/checkin',
        icon: CalendarCheck,
        iconBg: 'bg-violet-50',
        iconColor: 'text-violet-600',
        requiresAuth: true,
      },
      {
        label: 'Nhận thưởng & Nhiệm vụ',
        description: 'Làm nhiệm vụ, đổi mã giftcode',
        to: '/tasks',
        icon: Gift,
        iconBg: 'bg-rose-50',
        iconColor: 'text-rose-600',
        requiresAuth: true,
      },
      {
        label: 'Giới thiệu bạn bè (F1)',
        description: 'Nhận thêm 5% tiền hoàn từ bạn bè',
        to: '/referrals',
        icon: Users,
        iconBg: 'bg-teal-50',
        iconColor: 'text-teal-600',
        requiresAuth: true,
      },
    ],
  },
  {
    title: 'Tài khoản & Hỗ trợ',
    items: [
      {
        label: 'Hồ sơ cá nhân',
        description: 'Thông tin cá nhân & STK ngân hàng',
        to: '/profile',
        icon: UserCircle,
        iconBg: 'bg-slate-100',
        iconColor: 'text-slate-700',
        requiresAuth: true,
      },
      {
        label: 'Thông báo',
        description: 'Cập nhật đơn hàng & biến động ví',
        to: '/notifications',
        icon: Bell,
        iconBg: 'bg-orange-50',
        iconColor: 'text-orange-600',
        requiresAuth: true,
      },
      {
        label: 'Hỗ trợ & Khiếu nại',
        description: 'Báo thiếu đơn, giải đáp thắc mắc',
        to: '/support',
        icon: Headphones,
        iconBg: 'bg-cyan-50',
        iconColor: 'text-cyan-600',
        requiresAuth: true,
      },
    ],
  },
];

const MorePage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const logoutMutation = useLogoutMutation();

  const handleItemClick = (to: string, requiresAuth: boolean) => {
    if (requiresAuth && !isAuthenticated) {
      toast('Vui lòng đăng nhập để sử dụng tính năng này', { icon: '🔒' });
      navigate('/login', { state: { from: { pathname: to } } });
      return;
    }
    navigate(to);
  };

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        navigate('/', { replace: true });
      },
    });
  };

  return (
    <div className="auth-mesh-bg min-h-screen flex flex-col">
      <Navbar />

      <main className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-12 flex-1">
        <div className="mb-4 px-1">
          <h1 className="text-xl font-extrabold text-slate-900">Tất cả tính năng</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Truy cập nhanh các mục ví, đơn hàng, nhận thưởng và tài khoản
          </p>
        </div>

        <div className="space-y-4">
          {MENU_GROUPS.map((group) => (
            <section key={group.title}>
              <h2 className="px-1.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {group.title}
              </h2>
              <div className="bg-white/95 rounded-2xl border border-slate-100 shadow-[0_4px_16px_-10px_rgba(15,23,42,0.08)] divide-y divide-slate-100 overflow-hidden">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => handleItemClick(item.to, item.requiresAuth)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 active:bg-slate-100/70 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-xl grid place-items-center shrink-0 ${item.iconBg} ${item.iconColor}`}
                        >
                          <Icon className="w-[18px] h-[18px]" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold text-slate-800 truncate">
                            {item.label}
                          </div>
                          <div className="text-[11.5px] text-slate-400 truncate">
                            {item.description}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {isAuthenticated && user && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="w-full py-3.5 rounded-2xl bg-white border border-rose-100 text-rose-600 text-sm font-bold flex items-center justify-center gap-2 shadow-xs hover:bg-rose-50/70 active:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

export default MorePage;

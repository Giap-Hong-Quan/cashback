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
        requiresAuth: true,
      },
      {
        label: 'Rút tiền ngân hàng',
        description: 'Rút miễn phí về tài khoản ngân hàng',
        to: '/withdrawals',
        icon: ArrowDownToLine,
        requiresAuth: true,
      },
      {
        label: 'Biến động số dư',
        description: 'Lịch sử cộng tiền & giao dịch ví',
        to: '/wallet/transactions',
        icon: History,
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
        requiresAuth: true,
      },
      {
        label: 'Sản phẩm đã lưu',
        description: 'Danh sách sản phẩm quan tâm',
        to: '/saved-products',
        icon: Bookmark,
        requiresAuth: true,
      },
      {
        label: 'Điểm danh hằng ngày',
        description: 'Chuỗi 7 ngày nhận thưởng vào ví',
        to: '/checkin',
        icon: CalendarCheck,
        requiresAuth: true,
      },
      {
        label: 'Nhận thưởng & Nhiệm vụ',
        description: 'Làm nhiệm vụ, đổi mã giftcode',
        to: '/tasks',
        icon: Gift,
        requiresAuth: true,
      },
      {
        label: 'Giới thiệu bạn bè (F1)',
        description: 'Nhận thêm 5% tiền hoàn từ bạn bè',
        to: '/referrals',
        icon: Users,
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
        requiresAuth: true,
      },
      {
        label: 'Thông báo',
        description: 'Cập nhật đơn hàng & biến động ví',
        to: '/notifications',
        icon: Bell,
        requiresAuth: true,
      },
      {
        label: 'Hỗ trợ & Khiếu nại',
        description: 'Báo thiếu đơn, giải đáp thắc mắc',
        to: '/support',
        icon: Headphones,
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
              <h2 className="px-1.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#EE4D2D]/80">
                {group.title}
              </h2>
              <div className="bg-white/95 rounded-2xl border border-orange-100 shadow-[0_4px_16px_-10px_rgba(238,77,45,0.1)] divide-y divide-orange-100/70 overflow-hidden">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => handleItemClick(item.to, item.requiresAuth)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-orange-50/60 active:bg-orange-100/50 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl grid place-items-center shrink-0 bg-[#FFF4EE] border border-orange-200/70 text-[#EE4D2D]">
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
                      <ChevronRight className="w-4 h-4 text-orange-300 shrink-0" />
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
              className="w-full py-3.5 rounded-2xl bg-white border border-orange-200 text-[#EE4D2D] text-sm font-bold flex items-center justify-center gap-2 shadow-xs hover:bg-orange-50 active:bg-orange-100/60 transition cursor-pointer"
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

import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  CalendarCheck,
  Gift,
  Home,
  LayoutGrid,
  LogOut,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../stores/authStore';
import { useLogoutMutation } from '../../hooks/useAuthHooks';
import BrandLogo from '../common/BrandLogo';

const DESKTOP_NAV_ITEMS = [
  { label: 'Trang chủ', to: '/', icon: Home, requiresAuth: false },
  { label: 'Ví', to: '/wallet', icon: Wallet, requiresAuth: true },
  { label: 'Đơn hàng', to: '/orders', icon: ShoppingBag, requiresAuth: true },
  { label: 'Điểm danh', to: '/checkin', icon: CalendarCheck, requiresAuth: true },
  { label: 'Nhận thưởng', to: '/tasks', icon: Gift, requiresAuth: true },
];

const MOBILE_PRIMARY_TABS = [
  { label: 'Trang chủ', to: '/', icon: Home, requiresAuth: false },
  { label: 'Ví', to: '/wallet', icon: Wallet, requiresAuth: true },
  { label: 'Đơn hàng', to: '/orders', icon: ShoppingBag, requiresAuth: true },
];

const MORE_SUB_PATHS = [
  '/more',
  '/withdrawals',
  '/wallet/transactions',
  '/saved-products',
  '/checkin',
  '/tasks',
  '/referrals',
  '/profile',
  '/notifications',
  '/support',
];

const Navbar = () => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const logoutMutation = useLogoutMutation();

  const isMoreTabActive = MORE_SUB_PATHS.some(
    (path) => location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  const handleNavClick = (to: string, requiresAuth: boolean) => {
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

  const initials = (user?.fullName || user?.email || user?.phone || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Top Navbar — luôn gọn 1 hàng trên cả Mobile và Desktop */}
      <div className="relative z-20 w-full max-w-[1260px] mx-auto px-3 sm:px-6 pt-3 sm:pt-5">
        <header className="bg-white/95 backdrop-blur-md border border-orange-100 rounded-2xl sm:rounded-[18px] px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2 shadow-[0_8px_28px_-12px_rgba(238,77,45,0.12)]">
          {/* Brand */}
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          {/* Desktop Navigation Menu */}
          <nav className="hidden lg:flex items-center justify-center gap-1 xl:gap-1.5 min-w-0">
            {DESKTOP_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleNavClick(item.to, item.requiresAuth)}
                  className={`inline-flex items-center justify-center gap-1.5 min-w-[88px] xl:min-w-[96px] px-3 xl:px-3.5 py-2 rounded-xl text-[13px] xl:text-[13.5px] font-semibold whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? 'bg-orange-50 text-[#EE4D2D]'
                      : 'text-slate-600 hover:text-[#EE4D2D] hover:bg-orange-50/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Auth / User Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-1.5 bg-[#FFF4EE] border border-orange-200/80 text-[#EE4D2D] px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-extrabold tabular-nums">
                  <span className="w-2 h-2 rounded-full bg-[#EE4D2D]" />
                  0đ
                </div>
                <div className="flex items-center gap-2 p-0.5 sm:pl-1 sm:pr-2 sm:py-1 rounded-xl bg-orange-50/70 border border-orange-100">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#EE4D2D] to-[#FF7337] text-white text-xs font-bold grid place-items-center">
                    {initials}
                  </span>
                  <span className="hidden xl:inline text-xs font-semibold text-slate-700 max-w-[120px] truncate">
                    {user.fullName || user.email || user.phone}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="p-2 rounded-xl border border-orange-200/80 text-slate-500 hover:text-[#EE4D2D] hover:bg-orange-50 hover:border-orange-300 transition cursor-pointer"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border text-xs sm:text-[13.5px] font-semibold whitespace-nowrap transition ${
                    location.pathname === '/login'
                      ? 'border-[#EE4D2D] bg-orange-50 text-[#EE4D2D]'
                      : 'border-orange-200 bg-orange-50/60 text-[#EE4D2D] hover:bg-orange-100/70 hover:border-orange-300'
                  }`}
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-xs sm:text-[13.5px] font-bold whitespace-nowrap shadow-md shadow-orange-500/25 hover:brightness-105 transition"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </header>
      </div>

      {/* Mobile Bottom Tab Bar — gọn 4 mục: Trang chủ, Ví, Đơn hàng, Khác */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-orange-100 shadow-[0_-8px_24px_-12px_rgba(238,77,45,0.12)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto px-1">
          {MOBILE_PRIMARY_TABS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => handleNavClick(item.to, item.requiresAuth)}
                className={`relative flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  isActive ? 'text-[#EE4D2D]' : 'text-slate-500 active:text-[#EE4D2D]'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 w-9 h-[3px] rounded-b-full bg-gradient-to-r from-[#EE4D2D] to-[#FF7337]" />
                )}
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.3 : 1.9} />
                <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => navigate('/more')}
            className={`relative flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              isMoreTabActive ? 'text-[#EE4D2D]' : 'text-slate-500 active:text-[#EE4D2D]'
            }`}
          >
            {isMoreTabActive && (
              <span className="absolute top-0 w-9 h-[3px] rounded-b-full bg-gradient-to-r from-[#EE4D2D] to-[#FF7337]" />
            )}
            <LayoutGrid className="w-5 h-5" strokeWidth={isMoreTabActive ? 2.3 : 1.9} />
            <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
              Khác
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default Navbar;

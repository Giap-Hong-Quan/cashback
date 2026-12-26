import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import {
  Bell,
  CalendarCheck,
  ChevronDown,
  Gift,
  History,
  Home,
  LayoutGrid,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../stores/authStore';
import { useLogoutMutation } from '../../hooks/useAuthHooks';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '../../hooks/useNotificationHooks';
import type { NotificationItem } from '../../types/notification.types';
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

const USER_DROPDOWN_ITEMS = [
  { label: 'Ví & Rút tiền', to: '/wallet', icon: LayoutGrid },
  { label: 'Lịch sử hoàn tiền', to: '/orders', icon: History },
  { label: 'Điểm danh', to: '/checkin', icon: CalendarCheck },
  { label: 'Nhận thưởng', to: '/tasks', icon: Gift },
];

const Navbar = () => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const logoutMutation = useLogoutMutation();

  const [openMenu, setOpenMenu] = useState<'none' | 'notifications' | 'user'>('none');
  const actionsRef = useRef<HTMLDivElement>(null);

  const { data: notifData } = useNotificationsQuery(Boolean(isAuthenticated && user), 15);
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllReadMutation = useMarkAllNotificationsReadMutation();

  const notifications = notifData?.items ?? [];
  const unreadCount = notifData?.unreadCount ?? 0;

  const handleNotificationClick = (item: NotificationItem) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    setOpenMenu('none');
    if (item.link) {
      navigate(item.link);
    }
  };

  const isMoreTabActive = MORE_SUB_PATHS.some(
    (path) => location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  // Đóng dropdown khi bấm ra ngoài hoặc nhấn Escape
  useEffect(() => {
    if (openMenu === 'none') return;

    const handleClickOutside = (event: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
        setOpenMenu('none');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu('none');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const handleNavClick = (to: string, requiresAuth: boolean) => {
    setOpenMenu('none');
    if (requiresAuth && !isAuthenticated) {
      toast('Vui lòng đăng nhập để sử dụng tính năng này', { icon: '🔒' });
      navigate('/login', { state: { from: { pathname: to } } });
      return;
    }
    navigate(to);
  };

  const handleLogout = () => {
    setOpenMenu('none');
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        navigate('/', { replace: true });
      },
    });
  };

  const displayName = user?.fullName || user?.email || user?.phone || 'Thành viên';
  const displaySub = user?.email || user?.phone || '';
  const avatarLetter = displayName.trim().charAt(0).toUpperCase() || 'U';
  const roleLabel = user?.role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên';

  return (
    <>
      {/* Top Navbar — luôn gọn 1 hàng trên cả Mobile và Desktop */}
      <div className="relative z-30 w-full max-w-[1260px] mx-auto px-3 sm:px-6 pt-3 sm:pt-5">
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

          {/* Right Auth / Notification + User Dropdown */}
          <div ref={actionsRef} className="relative flex items-center gap-2 shrink-0">
            {isAuthenticated && user ? (
              <>
                {/* Nút Chuông Thông báo */}
                <button
                  type="button"
                  aria-label="Thông báo"
                  onClick={() =>
                    setOpenMenu((prev) => (prev === 'notifications' ? 'none' : 'notifications'))
                  }
                  className={`relative w-10 h-10 rounded-xl border bg-white grid place-items-center transition cursor-pointer ${
                    openMenu === 'notifications'
                      ? 'border-[#EE4D2D] bg-orange-50/70 text-[#EE4D2D]'
                      : 'border-slate-200/90 text-slate-600 hover:border-orange-200 hover:bg-orange-50/50 hover:text-[#EE4D2D]'
                  }`}
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EE4D2D] text-white text-[10.5px] font-extrabold grid place-items-center ring-2 ring-white tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Nút Menu Người dùng */}
                <button
                  type="button"
                  onClick={() => setOpenMenu((prev) => (prev === 'user' ? 'none' : 'user'))}
                  className={`h-10 pl-1.5 pr-2.5 rounded-xl border bg-white flex items-center gap-2.5 transition cursor-pointer ${
                    openMenu === 'user'
                      ? 'border-[#EE4D2D] ring-2 ring-[#EE4D2D]/10'
                      : 'border-slate-200/90 hover:border-orange-200 hover:bg-orange-50/40'
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#EE4D2D] to-[#FF7337] text-white text-xs font-extrabold grid place-items-center shrink-0 shadow-xs">
                    {avatarLetter}
                  </span>
                  <div className="hidden sm:block text-left leading-tight">
                    <div className="text-[13px] font-bold text-slate-900 max-w-[130px] truncate">
                      {displayName}
                    </div>
                    <div className="text-[11px] font-medium text-slate-400">{roleLabel}</div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#EE4D2D] shrink-0 transition-transform duration-200 ${
                      openMenu === 'user' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Popover Thông báo */}
                {openMenu === 'notifications' && (
                  <div className="absolute right-0 top-[calc(100%+10px)] w-[310px] sm:w-[350px] rounded-2xl bg-white border border-orange-100 shadow-[0_18px_48px_-14px_rgba(15,23,42,0.18)] overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-orange-100/80 flex items-center justify-between">
                      <span className="text-sm font-extrabold text-slate-900">
                        Thông báo {unreadCount > 0 && `(${unreadCount})`}
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          disabled={markAllReadMutation.isPending}
                          onClick={() => markAllReadMutation.mutate()}
                          className="text-[11.5px] font-semibold text-[#EE4D2D] hover:underline cursor-pointer disabled:opacity-50"
                        >
                          Đánh dấu đã đọc
                        </button>
                      )}
                    </div>

                    <div className="max-h-[360px] overflow-y-auto p-2.5 space-y-1.5">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-400">
                          Chưa có thông báo nào. Khi bạn điểm danh, có đơn mới hoặc rút tiền,
                          thông báo sẽ hiện tại đây.
                        </div>
                      ) : (
                        notifications.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleNotificationClick(item)}
                            className={`w-full p-3 rounded-xl border text-left transition cursor-pointer flex items-start gap-2.5 ${
                              !item.isRead
                                ? 'bg-[#FFF7F2] border-orange-200/80 hover:bg-orange-50'
                                : 'bg-white border-slate-100 hover:bg-slate-50/80'
                            }`}
                          >
                            <span
                              className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                                !item.isRead ? 'bg-[#EE4D2D]' : 'bg-slate-300'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-slate-900 leading-snug">
                                {item.title}
                              </div>
                              <p className="text-[11.5px] text-slate-500 mt-0.5 leading-relaxed line-clamp-2">
                                {item.message}
                              </p>
                              <span className="block text-[10.5px] text-slate-400 mt-1 tabular-nums">
                                {dayjs(item.createdAt).format('DD/MM/YYYY HH:mm')}
                              </span>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Popover Menu Tài khoản */}
                {openMenu === 'user' && (
                  <div className="absolute right-0 top-[calc(100%+10px)] w-[264px] rounded-2xl bg-white border border-orange-100 shadow-[0_18px_48px_-14px_rgba(15,23,42,0.18)] overflow-hidden z-50">
                    {/* User Info Header */}
                    <div className="px-4 py-3.5 border-b border-orange-100/80 flex items-center gap-3">
                      <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#EE4D2D] to-[#FF7337] text-white text-base font-extrabold grid place-items-center shrink-0 shadow-sm shadow-orange-500/25">
                        {avatarLetter}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-slate-900 truncate">
                          {displayName}
                        </div>
                        {displaySub && (
                          <div className="text-xs text-slate-400 truncate mt-0.5">
                            {displaySub}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1.5">
                      {user.role === 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleNavClick('/admin', true)}
                          className="w-full px-4 py-2.5 flex items-center gap-3 text-left text-[13.5px] font-extrabold text-[#EE4D2D] bg-orange-50/70 hover:bg-orange-100/70 transition cursor-pointer"
                        >
                          <ShieldCheck className="w-[17px] h-[17px] shrink-0 text-[#EE4D2D]" />
                          <span>Trang quản trị (Admin)</span>
                        </button>
                      )}
                      {USER_DROPDOWN_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.to;
                        return (
                          <button
                            key={item.to}
                            type="button"
                            onClick={() => handleNavClick(item.to, true)}
                            className={`w-full px-4 py-2.5 flex items-center gap-3 text-left text-[13.5px] font-semibold transition cursor-pointer ${
                              isActive
                                ? 'bg-orange-50 text-[#EE4D2D]'
                                : 'text-slate-700 hover:bg-orange-50/60 hover:text-[#EE4D2D]'
                            }`}
                          >
                            <Icon
                              className={`w-[17px] h-[17px] shrink-0 ${
                                isActive ? 'text-[#EE4D2D]' : 'text-slate-400'
                              }`}
                            />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Logout */}
                    <div className="border-t border-orange-100/80 p-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={logoutMutation.isPending}
                        className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left text-[13.5px] font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <LogOut className="w-[17px] h-[17px] shrink-0" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                )}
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

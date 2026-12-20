import type { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import PlatformIcon from '../components/common/PlatformIcon';
import Navbar from '../components/layout/Navbar';

interface AuthLayoutProps {
  topRightText?: string;
  topRightActionLabel?: string;
  topRightActionTo?: string;
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="auth-mesh-bg relative min-h-screen flex flex-col">
      {/* Dot grid overlay */}
      <div className="auth-dot-grid pointer-events-none fixed inset-0 z-0" />

      {/* Navbar chung có đầy đủ menu */}
      <Navbar />

      {/* Main Split Stage */}
      <main className="relative z-10 flex-1 w-full max-w-[1140px] mx-auto px-5 sm:px-9 pt-6 sm:pt-8 pb-24 lg:pb-12 grid grid-cols-1 lg:grid-cols-[1fr_460px] gap-12 lg:gap-16 items-center">
        {/* Left Editorial Column */}
        <section className="hidden lg:block min-w-0">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-indigo-100 text-indigo-600 text-xs font-semibold shadow-sm shadow-indigo-500/5 mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            Hoàn tiền tự động • Shopee, TikTok Shop, Lazada
          </div>

          <h1 className="text-[44px] leading-[1.15] font-extrabold tracking-[-0.035em] text-slate-900 mb-4">
            Mỗi đơn mua sắm,
            <br />
            <span className="text-brand-gradient">tiền tự chảy về ví.</span>
          </h1>

          <p className="text-[15.5px] leading-[1.7] text-slate-600 max-w-[470px] mb-8">
            Dán link sản phẩm trước khi thanh toán. Giữ nguyên mọi mã Freeship &amp; Voucher sàn,
            rút tiền ngân hàng hoàn toàn miễn phí.
          </p>

          {/* Stacked Floating Cashback Feed — đủ 3 nền tảng */}
          <div className="flex flex-col gap-3 max-w-[460px] mb-8">
            <div className="bg-white/85 backdrop-blur-md border border-white rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-10px_rgba(79,70,229,0.14)]">
              <div className="flex items-center gap-3 min-w-0">
                <PlatformIcon platform="shopee" />
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-slate-900 truncate">
                    Apple AirPods Pro 2 (USB-C)
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Shopee Mall • Đã đối soát &amp; cộng ví
                  </div>
                </div>
              </div>
              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full tabular-nums shrink-0">
                +12.500đ
              </span>
            </div>

            <div className="ml-5 bg-white/85 backdrop-blur-md border border-white rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-10px_rgba(79,70,229,0.14)]">
              <div className="flex items-center gap-3 min-w-0">
                <PlatformIcon platform="tiktok" />
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-slate-900 truncate">
                    Nước hoa Dior Sauvage EDP 100ml
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    TikTok Shop • Đã đối soát &amp; cộng ví
                  </div>
                </div>
              </div>
              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full tabular-nums shrink-0">
                +8.900đ
              </span>
            </div>

            <div className="bg-white/85 backdrop-blur-md border border-white rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-10px_rgba(79,70,229,0.14)]">
              <div className="flex items-center gap-3 min-w-0">
                <PlatformIcon platform="lazada" />
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-slate-900 truncate">
                    Bàn phím cơ Keychron Q1 Pro
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Lazada Mall • Đã đối soát &amp; cộng ví
                  </div>
                </div>
              </div>
              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full tabular-nums shrink-0">
                +9.200đ
              </span>
            </div>
          </div>

          {/* Metrics */}
          <div className="flex gap-8">
            <div>
              <strong className="block text-xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                0đ
              </strong>
              <span className="text-xs text-slate-500">Phí rút ngân hàng</span>
            </div>
            <div>
              <strong className="block text-xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                3–7 ngày
              </strong>
              <span className="text-xs text-slate-500">Đối soát minh bạch</span>
            </div>
          </div>
        </section>

        {/* Right Glass Card */}
        <section className="w-full max-w-[460px] mx-auto bg-white/95 backdrop-blur-xl border border-white rounded-[26px] p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_60px_-16px_rgba(37,99,235,0.16)]">
          {children}
        </section>
      </main>
    </div>
  );
};

export default AuthLayout;

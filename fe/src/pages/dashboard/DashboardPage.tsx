import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ClipboardPaste,
  CreditCard,
  Link2,
  MailWarning,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../stores/authStore';
import Navbar from '../../components/layout/Navbar';

const PENDING_LINK_KEY = 'cashback_pending_product_link';

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [productUrl, setProductUrl] = useState(
    () => sessionStorage.getItem(PENDING_LINK_KEY) || ''
  );

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setProductUrl(text.trim());
        toast.success('Đã dán link từ clipboard');
      }
    } catch {
      toast.error('Trình duyệt chưa cấp quyền đọc clipboard');
    }
  };

  const handleConvertSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = productUrl.trim();

    if (!trimmed) {
      toast.error('Vui lòng dán link sản phẩm trước khi kiểm tra');
      return;
    }

    // Chưa đăng nhập → lưu tạm link vừa dán và chuyển sang trang đăng nhập
    if (!isAuthenticated) {
      sessionStorage.setItem(PENDING_LINK_KEY, trimmed);
      toast('Vui lòng đăng nhập để lấy link hoàn tiền', { icon: '🔒' });
      navigate('/login', { state: { from: location } });
      return;
    }

    sessionStorage.removeItem(PENDING_LINK_KEY);
    toast.success('Đã nhận link! Bước tiếp theo sẽ nối API chuyển đổi link hoàn tiền.');
  };

  return (
    <div className="auth-mesh-bg min-h-screen flex flex-col">
      <Navbar />

      {/* Nhắc xác minh email nếu đã login nhưng chưa verify */}
      {isAuthenticated && user?.email && !user.emailVerified && (
        <div className="w-full max-w-[820px] mx-auto px-4 sm:px-8 mt-5">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-amber-900">
              <MailWarning className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Email {user.email} chưa được xác minh.</span>
            </div>
            <Link
              to="/verify-email"
              className="text-xs font-bold text-amber-900 bg-amber-200/80 hover:bg-amber-200 px-3 py-1.5 rounded-lg"
            >
              Xác minh ngay →
            </Link>
          </div>
        </div>
      )}

      {/* Main Hero + Link Converter */}
      <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 sm:px-8 pt-8 sm:pt-14 pb-24 lg:pb-16">
        <section className="text-center max-w-[820px] mx-auto">
          <h1 className="text-3xl sm:text-5xl leading-[1.14] font-extrabold tracking-[-0.035em] text-slate-900 mb-4">
            Dán link sản phẩm,
            <br />
            <span className="text-brand-gradient">nhận hoàn tiền tự động.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-[600px] mx-auto mb-8">
            Sao chép link từ Shopee, Shopee Food, TikTok Shop hoặc Lazada rồi dán vào ô bên dưới.
            Tiền hoàn tự cộng vào ví sau 3–7 ngày giao thành công.
          </p>

          {/* Command Converter Shell */}
          <form
            onSubmit={handleConvertSubmit}
            className="bg-white border border-indigo-100/90 rounded-3xl p-3 sm:p-4 shadow-[0_2px_4px_rgba(15,23,42,0.03),0_24px_60px_-18px_rgba(79,70,229,0.2)] text-left"
          >
            <div className="flex flex-col sm:flex-row gap-2.5 bg-slate-50 border-[1.5px] border-slate-200 focus-within:border-indigo-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-600/10 rounded-2xl p-2 sm:pl-4 transition">
              <div className="flex items-center gap-2.5 flex-1 min-w-0 px-2 sm:px-0">
                <Link2 className="w-[18px] h-[18px] text-slate-400 shrink-0" />
                <input
                  type="url"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  placeholder="Dán link sản phẩm Shopee, TikTok Shop, Lazada tại đây..."
                  className="w-full h-10 bg-transparent outline-none text-sm text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={handlePaste}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-indigo-600 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  Dán
                </button>
              </div>

              <button
                type="submit"
                className="h-11 sm:h-12 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-sm font-bold shadow-lg shadow-indigo-500/35 hover:brightness-105 shrink-0 transition cursor-pointer"
              >
                Lấy link hoàn tiền
              </button>
            </div>
          </form>
        </section>

        {/* 3 Step Feature Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
          <div className="bg-white/85 border border-slate-200/80 rounded-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 grid place-items-center mb-3.5">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-[15.5px] font-bold text-slate-900 mb-1.5">1. Dán link trong 1 giây</h3>
            <p className="text-[13.5px] text-slate-600 leading-relaxed">
              Hỗ trợ link rút gọn từ app Shopee, TikTok Shop, Lazada và tự động nhận diện sản phẩm.
            </p>
          </div>

          <div className="bg-white/85 border border-slate-200/80 rounded-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 grid place-items-center mb-3.5">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h3 className="text-[15.5px] font-bold text-slate-900 mb-1.5">2. Giữ nguyên Voucher sàn</h3>
            <p className="text-[13.5px] text-slate-600 leading-relaxed">
              Mua trực tiếp trên ứng dụng chính chủ, áp dụng đầy đủ Freeship &amp; mã giảm giá.
            </p>
          </div>

          <div className="bg-white/85 border border-slate-200/80 rounded-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 grid place-items-center mb-3.5">
              <CreditCard className="w-5 h-5" />
            </div>
            <h3 className="text-[15.5px] font-bold text-slate-900 mb-1.5">3. Rút ngân hàng 0đ phí</h3>
            <p className="text-[13.5px] text-slate-600 leading-relaxed">
              Tiền cộng ví sau 3–7 ngày giao thành công. Rút tối thiểu 20.000đ, miễn phí chuyển khoản.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;

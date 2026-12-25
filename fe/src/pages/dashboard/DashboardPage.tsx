import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ClipboardPaste,
  Copy,
  CreditCard,
  ExternalLink,
  Link2,
  Loader2,
  Lock,
  MailWarning,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Wallet,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../stores/authStore';
import Navbar from '../../components/layout/Navbar';
import PlatformIcon from '../../components/common/PlatformIcon';
import {
  useConvertLinkMutation,
  useMyLinksQuery,
  usePreviewLinkMutation,
} from '../../hooks/useLinkHooks';
import type {
  ConvertedLinkItem,
  ProductOfferMetadata,
} from '../../types/link.types';

const PENDING_LINK_KEY = 'cashback_pending_product_link';

const formatVnd = (amount: number) => `${Math.floor(amount).toLocaleString('vi-VN')}đ`;

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [productUrl, setProductUrl] = useState(
    () => sessionStorage.getItem(PENDING_LINK_KEY) || ''
  );
  const [previewOnly, setPreviewOnly] = useState<ProductOfferMetadata | null>(null);
  const [convertedLink, setConvertedLink] = useState<ConvertedLinkItem | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const previewMutation = usePreviewLinkMutation();
  const convertMutation = useConvertLinkMutation();
  const { data: recentLinks = [] } = useMyLinksQuery(isAuthenticated, 6);

  const isSubmitting = previewMutation.isPending || convertMutation.isPending;

  // Tự động tạo link hoàn tiền nếu khách vừa đăng nhập xong quay lại với link đã lưu tạm
  const autoConvertedRef = useRef(false);
  useEffect(() => {
    if (!isAuthenticated || autoConvertedRef.current) return;
    const saved = sessionStorage.getItem(PENDING_LINK_KEY);
    if (saved) {
      autoConvertedRef.current = true;
      sessionStorage.removeItem(PENDING_LINK_KEY);
      convertMutation.mutate(saved, {
        onSuccess: (res) => {
          setPreviewOnly(null);
          setConvertedLink(res.data.link);
        },
      });
    }
  }, [isAuthenticated, convertMutation]);

  const submitUrl = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      toast.error('Vui lòng dán link sản phẩm Shopee trước khi lấy link');
      return;
    }

    if (!isAuthenticated) {
      setConvertedLink(null);
      previewMutation.mutate(trimmed, {
        onSuccess: (res) => {
          setPreviewOnly(res.data.preview);
        },
      });
      return;
    }

    sessionStorage.removeItem(PENDING_LINK_KEY);
    setPreviewOnly(null);
    convertMutation.mutate(trimmed, {
      onSuccess: (res) => {
        setConvertedLink(res.data.link);
      },
    });
  };

  const handleLoginToGetLink = () => {
    const trimmed = productUrl.trim();
    if (trimmed) {
      sessionStorage.setItem(PENDING_LINK_KEY, trimmed);
    }
    navigate('/login', { state: { from: location } });
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        const trimmed = text.trim();
        setProductUrl(trimmed);
        toast.success('Đã dán link từ clipboard');
      }
    } catch {
      toast.error('Trình duyệt chưa cấp quyền đọc clipboard');
    }
  };

  const handleConvertSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitUrl(productUrl);
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success('Đã sao chép liên kết hoàn tiền');
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error('Không thể sao chép tự động');
    }
  };

  const activeCard: ProductOfferMetadata | ConvertedLinkItem | null =
    convertedLink || previewOnly;

  return (
    <div className="auth-mesh-bg min-h-screen flex flex-col">
      <Navbar />

      {/* Nhắc xác minh email nếu đã login nhưng chưa verify */}
      {isAuthenticated && user?.email && !user.emailVerified && (
        <div className="w-full max-w-[820px] mx-auto px-4 sm:px-8 mt-5">
          <div className="rounded-2xl bg-orange-50 border border-orange-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-orange-950">
              <MailWarning className="w-4 h-4 text-[#EE4D2D] shrink-0" />
              <span>Email {user.email} chưa được xác minh.</span>
            </div>
            <Link
              to="/verify-email"
              className="text-xs font-bold text-white bg-[#EE4D2D] hover:bg-[#D73211] px-3 py-1.5 rounded-lg transition"
            >
              Xác minh ngay →
            </Link>
          </div>
        </div>
      )}

      {/* Main Hero + Link Converter */}
      <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 sm:px-8 pt-8 sm:pt-14 pb-24 lg:pb-16">
        <section className="text-center max-w-[760px] mx-auto">
          <h1 className="text-3xl sm:text-5xl leading-[1.14] font-extrabold tracking-[-0.035em] text-slate-900 mb-4">
            Dán link sản phẩm,
            <br />
            <span className="text-brand-gradient">nhận hoàn tiền tự động.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-[600px] mx-auto mb-8">
            Sao chép link sản phẩm từ Shopee (kể cả link rút gọn <code>s.shopee.vn</code>) rồi
            dán vào ô bên dưới để xem tiền hoàn dự kiến và lấy link mua hàng.
          </p>

          {/* Command Converter Shell */}
          <form
            onSubmit={handleConvertSubmit}
            className="bg-white border border-orange-200/80 rounded-3xl p-3 sm:p-4 shadow-[0_2px_4px_rgba(15,23,42,0.03),0_24px_60px_-18px_rgba(238,77,45,0.22)] text-left"
          >
            <div className="flex flex-col sm:flex-row gap-2.5 bg-[#FFF9F6] border-[1.5px] border-orange-200 focus-within:border-[#EE4D2D] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#EE4D2D]/12 rounded-2xl p-2 sm:pl-4 transition">
              <div className="flex items-center gap-2.5 flex-1 min-w-0 px-2 sm:px-0">
                <Link2 className="w-[18px] h-[18px] text-[#EE4D2D] shrink-0" />
                <input
                  type="text"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  placeholder="Dán link sản phẩm Shopee (shopee.vn hoặc s.shopee.vn)..."
                  className="w-full h-10 bg-transparent outline-none text-sm text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={handlePaste}
                  className="px-3 py-1.5 rounded-lg border border-orange-200 bg-white text-[#EE4D2D] hover:bg-orange-50 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  Dán
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="h-11 sm:h-12 px-6 rounded-xl bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-sm font-bold shadow-lg shadow-orange-500/35 hover:brightness-105 disabled:opacity-60 shrink-0 inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang kiểm tra...
                  </>
                ) : (
                  'Lấy Link Hoàn Tiền'
                )}
              </button>
            </div>
          </form>

          {/* Thẻ kết quả Sản phẩm & Hoàn tiền — Tông cam Shopee */}
          {activeCard && (
            <div className="mt-6 bg-white border border-orange-200/90 rounded-[26px] p-5 sm:p-6 shadow-[0_18px_48px_-18px_rgba(238,77,45,0.22)] text-left">
              {/* Khối trên: Ảnh sản phẩm + Tên + Tiền hoàn dự kiến */}
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
                <div className="w-full sm:w-36 h-48 sm:h-36 rounded-2xl bg-[#FFF8F4] border border-orange-100 overflow-hidden grid place-items-center shrink-0">
                  {activeCard.productImage ? (
                    <img
                      src={activeCard.productImage}
                      alt={activeCard.productTitle}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <PlatformIcon platform="shopee" />
                  )}
                </div>

                <div className="flex-1 min-w-0 w-full">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFF4EE] border border-orange-200 text-[#EE4D2D] text-xs font-bold">
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Sản phẩm hợp lệ nhận hoàn tiền
                    </span>

                    {activeCard.isXtra && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Hoa hồng Xtra
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2.5 text-base sm:text-lg font-extrabold text-slate-900 leading-snug line-clamp-2">
                    {activeCard.productTitle}
                  </h2>

                  {/* Thông tin phụ: Giá, Shop, Đánh giá, Lượt bán */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    {activeCard.price > 0 && (
                      <span>
                        Giá:{' '}
                        <strong className="text-[#EE4D2D] tabular-nums">
                          {formatVnd(activeCard.price)}
                        </strong>
                      </span>
                    )}
                    {activeCard.shopName && (
                      <span>
                        • Shop: <strong className="text-slate-700">{activeCard.shopName}</strong>
                      </span>
                    )}
                    {activeCard.rating && Number(activeCard.rating) > 0 && (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                        • <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {Number(activeCard.rating).toFixed(1)}
                      </span>
                    )}
                    {activeCard.sales > 0 && (
                      <span>• Đã bán {activeCard.sales.toLocaleString('vi-VN')}</span>
                    )}
                    {activeCard.price === 0 && (
                      <span>
                        Mã SP: <strong className="font-mono text-slate-700">{activeCard.itemId}</strong>
                      </span>
                    )}
                  </div>

                  {/* Khối TIỀN HOÀN DỰ KIẾN */}
                  <div className="mt-3.5 rounded-2xl bg-[#FFF7F2] border border-[#FFE0CC] px-4 py-3 flex items-center gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-[#FFE9DA] text-[#EE4D2D] grid place-items-center shrink-0">
                      <Wallet className="w-5 h-5" />
                    </span>
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        Tiền hoàn dự kiến:
                      </span>
                      <strong className="text-xl font-extrabold text-[#EE4D2D] tabular-nums">
                        {activeCard.estimatedCashback > 0
                          ? formatVnd(activeCard.estimatedCashback)
                          : 'Tính theo đơn thực trả'}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cảnh báo nhỏ nếu API tra cứu sản phẩm báo lỗi key hoặc chưa có dữ liệu */}
              {activeCard.productDataWarning && (
                <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-[#EE4D2D] shrink-0 mt-0.5" />
                  <span>{activeCard.productDataWarning}</span>
                </div>
              )}

              {/* Lưu ý hoàn tiền */}
              <div className="mt-4 rounded-2xl bg-[#FFFDFB] border border-orange-100 p-4 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-[#EE4D2D] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-[13px] text-slate-600 leading-relaxed space-y-1.5">
                  <p>
                    <strong className="text-slate-900">Lưu ý:</strong> Số hoàn tiền ở đây là dự
                    kiến, tính trên giá hiển thị hiện tại. Số thật được chốt khi đơn ghi nhận: tính
                    theo số tiền bạn thực trả sau voucher/mã giảm, và bằng 0đ nếu đơn bị hủy hoặc
                    hoàn trả.
                  </p>
                  <p>
                    Nếu mua nhiều sản phẩm trong cùng một đơn, tiền hoàn sẽ được nhân lên theo số
                    lượng sản phẩm đủ điều kiện. Một số ngành hàng Shopee có giới hạn mức hoàn tối
                    đa mỗi đơn.
                  </p>
                </div>
              </div>

              {/* Nếu đã đăng nhập & có link hoàn tiền */}
              {convertedLink ? (
                <>
                  <div className="mt-5">
                    <div className="mb-2">
                      <span className="text-xs font-bold text-slate-600">
                        Liên kết rút gọn hoàn tiền của bạn:
                      </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-2xl border border-orange-200/80 bg-[#FFF9F6] p-2 pl-3.5">
                      <input
                        type="text"
                        readOnly
                        value={convertedLink.affiliateUrl}
                        className="flex-1 min-w-0 bg-transparent text-xs sm:text-[13px] font-mono text-slate-700 outline-none truncate"
                      />
                      <button
                        type="button"
                        onClick={() => handleCopy(convertedLink.affiliateUrl, convertedLink.id)}
                        className="px-3.5 py-2 rounded-xl bg-white border border-orange-200 hover:border-[#EE4D2D] text-[#EE4D2D] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer"
                      >
                        {copiedKey === convertedLink.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Đã chép
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Sao chép
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <a
                    href={convertedLink.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 w-full py-3.5 sm:py-4 px-6 rounded-2xl bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-sm sm:text-[15px] font-extrabold shadow-lg shadow-orange-500/35 hover:brightness-105 flex items-center justify-center gap-2 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Mở Mua Hàng Nhận Hoàn Tiền
                  </a>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleLoginToGetLink}
                  className="mt-5 w-full py-3.5 sm:py-4 px-6 rounded-2xl bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-sm sm:text-[15px] font-extrabold shadow-lg shadow-orange-500/35 hover:brightness-105 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  Đăng Nhập Để Lấy Link Mua Hoàn Tiền
                </button>
              )}
            </div>
          )}
        </section>

        {/* Lịch sử link vừa tạo của User */}
        {isAuthenticated && recentLinks.length > 0 && (
          <section className="max-w-[760px] mx-auto mt-10">
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="text-sm font-extrabold text-slate-900">
                Liên kết hoàn tiền vừa tạo
              </h2>
              <span className="text-xs text-slate-400">
                {recentLinks.length} liên kết gần nhất
              </span>
            </div>

            <div className="bg-white/95 border border-orange-100 rounded-2xl divide-y divide-orange-100/70 overflow-hidden shadow-[0_4px_16px_-10px_rgba(238,77,45,0.1)]">
              {recentLinks.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 sm:px-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productTitle}
                        className="w-11 h-11 rounded-xl object-cover border border-orange-100 shrink-0"
                      />
                    ) : (
                      <PlatformIcon platform="shopee" size="sm" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                        {item.productTitle}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
                        {item.estimatedCashback > 0 ? (
                          <span className="font-bold text-[#EE4D2D]">
                            Hoàn ~{formatVnd(item.estimatedCashback)}
                          </span>
                        ) : (
                          <span className="font-mono">SP #{item.itemId}</span>
                        )}
                        <span>•</span>
                        <span>{dayjs(item.createdAt).format('DD/MM/YYYY HH:mm')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.affiliateUrl, `hist-${item.id}`)}
                      className="px-2.5 py-1.5 rounded-lg border border-orange-200 text-xs font-semibold text-slate-600 hover:text-[#EE4D2D] hover:border-[#EE4D2D] cursor-pointer"
                    >
                      {copiedKey === `hist-${item.id}` ? 'Đã chép' : 'Copy'}
                    </button>
                    <a
                      href={item.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-orange-50 border border-orange-200/70 text-[#EE4D2D] text-xs font-bold hover:bg-orange-100"
                    >
                      Mua ngay
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3 Step Feature Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
          <div className="bg-white/90 border border-orange-100 rounded-2xl p-6 shadow-[0_4px_16px_-10px_rgba(238,77,45,0.08)]">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 text-[#EE4D2D] grid place-items-center mb-3.5">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-[15.5px] font-bold text-slate-900 mb-1.5">1. Dán link trong 1 giây</h3>
            <p className="text-[13.5px] text-slate-600 leading-relaxed">
              Hỗ trợ cả link đầy đủ lẫn link rút gọn chia sẻ từ ứng dụng Shopee trên điện thoại.
            </p>
          </div>

          <div className="bg-white/90 border border-orange-100 rounded-2xl p-6 shadow-[0_4px_16px_-10px_rgba(238,77,45,0.08)]">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 text-[#EE4D2D] grid place-items-center mb-3.5">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h3 className="text-[15.5px] font-bold text-slate-900 mb-1.5">2. Giữ nguyên Voucher sàn</h3>
            <p className="text-[13.5px] text-slate-600 leading-relaxed">
              Mua trực tiếp trên ứng dụng chính chủ, áp dụng đầy đủ Freeship &amp; mã giảm giá.
            </p>
          </div>

          <div className="bg-white/90 border border-orange-100 rounded-2xl p-6 shadow-[0_4px_16px_-10px_rgba(238,77,45,0.08)]">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 text-[#EE4D2D] grid place-items-center mb-3.5">
              <CreditCard className="w-5 h-5" />
            </div>
            <h3 className="text-[15.5px] font-bold text-slate-900 mb-1.5">3. Rút ngân hàng 0đ phí</h3>
            <p className="text-[13.5px] text-slate-600 leading-relaxed">
              Tiền cộng ví sau khi đơn hàng đối soát thành công. Rút tối thiểu 20.000đ, miễn phí chuyển khoản.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;

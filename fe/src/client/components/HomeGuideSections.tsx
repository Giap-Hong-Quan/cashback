import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Activity,
  CheckCircle2,
  CheckSquare,
  Copy,
  HelpCircle,
  Play,
  PlayCircle,
  Search,
  ShoppingBag,
  Wallet,
} from 'lucide-react';

/**
 * Khi bạn có link video hướng dẫn (YouTube embed dạng https://www.youtube.com/embed/VIDEO_ID),
 * chỉ cần dán vào biến dưới đây là khung video tự phát YouTube ngay!
 */
const GUIDE_VIDEO_EMBED_URL = '';

const HomeGuideSections = () => {
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  const handlePlayVideo = () => {
    if (!GUIDE_VIDEO_EMBED_URL) {
      toast('Video hướng dẫn sử dụng HoanTienS đang được cập nhật!', { icon: '🎬' });
      return;
    }
    setIsPlayingVideo(true);
  };

  return (
    <div className="space-y-10 sm:space-y-14 mt-12 sm:mt-16">
      {/* ==================== SECTION 1: QUY TRÌNH NHẬN HOÀN TIỀN SIÊU TỐC ==================== */}
      <section className="relative overflow-hidden rounded-[30px] bg-white/90 border border-orange-100/90 px-5 sm:px-10 py-10 sm:py-14 shadow-[0_14px_44px_-22px_rgba(238,77,45,0.18)]">
        {/* Bong bóng trang trí nhẹ */}
        <div className="pointer-events-none absolute -top-5 left-8 w-10 h-10 rounded-full bg-orange-100/60 border border-orange-200/50" />
        <div className="pointer-events-none absolute top-10 right-1/4 w-7 h-7 rounded-full bg-orange-100/50 border border-orange-200/50" />
        <div className="pointer-events-none absolute bottom-8 left-1/3 w-9 h-9 rounded-full bg-orange-100/50 border border-orange-200/50" />

        {/* Header */}
        <div className="relative z-10 text-center max-w-xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-xs font-bold text-[#EE4D2D]">
            <Activity className="w-3.5 h-3.5" />
            Lộ trình hoàn tiền Shopee
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Quy Trình Nhận Hoàn Tiền Siêu Tốc
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
            Hiểu rõ quy trình ghi nhận đơn hàng và thời gian tiền hoàn về ví của bạn.
          </p>
        </div>

        {/* 3-Step Timeline */}
        <div className="relative z-10 mt-10 sm:mt-12 max-w-[920px] mx-auto">
          {/* Đường nối ngang trên Desktop */}
          <div className="hidden md:block absolute top-8 left-[18%] right-[18%] h-[3px] rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-1/2 bg-gradient-to-r from-[#EE4D2D] via-[#F59E0B] to-emerald-500 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
            {/* Step 1 */}
            <div className="relative flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#EE4D2D] to-[#FF7337] text-white grid place-items-center shadow-lg shadow-orange-500/30 -rotate-3 mb-5">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Bước 1: Mua hàng
              </div>
              <h3 className="mt-1 text-base font-extrabold text-slate-900">Ngày mua</h3>
              <span className="mt-2 inline-flex px-3 py-0.5 rounded-full bg-orange-50 border border-orange-200/80 text-xs font-bold text-[#EE4D2D]">
                Hôm nay
              </span>
              <p className="mt-3 text-xs sm:text-[13px] text-slate-500 leading-relaxed max-w-[260px]">
                Bạn copy link Shopee dán vào <strong>HoanTienS</strong>, nhận link hoàn tiền và
                tiến hành đặt mua hàng.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white grid place-items-center shadow-lg shadow-amber-500/30 rotate-2 mb-5">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Bước 2: Đối soát
              </div>
              <h3 className="mt-1 text-base font-extrabold text-slate-900">Ghi nhận</h3>
              <span className="mt-2 inline-flex px-3 py-0.5 rounded-full bg-amber-50 border border-amber-200/90 text-xs font-bold text-amber-700">
                Ngày mai
              </span>
              <p className="mt-3 text-xs sm:text-[13px] text-slate-500 leading-relaxed max-w-[260px]">
                Shopee ghi nhận đơn hàng tạm tính và tự động đồng bộ hiển thị trong lịch sử đơn
                hàng của bạn.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-white border-2 border-slate-200 text-slate-400 grid place-items-center shadow-sm mb-5">
                <Wallet className="w-7 h-7" />
              </div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Bước 3: Thực nhận
              </div>
              <h3 className="mt-1 text-base font-extrabold text-slate-900">Có thể rút</h3>
              <span className="mt-2 inline-flex px-3 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
                ~7 ngày
              </span>
              <p className="mt-3 text-xs sm:text-[13px] text-slate-500 leading-relaxed max-w-[260px]">
                Sau khi đơn Shopee giao xong và hoàn thành đối soát, tiền khả dụng sẽ tự cộng vào
                ví và rút về ngân hàng ngay.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: CÁCH NHẬN HOÀN TIỀN + VIDEO HƯỚNG DẪN ==================== */}
      <section className="relative overflow-hidden rounded-[30px] bg-white/85 border border-orange-100/90 px-5 sm:px-10 py-10 sm:py-14 shadow-[0_14px_44px_-22px_rgba(238,77,45,0.14)]">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-xs font-bold text-[#EE4D2D]">
            <HelpCircle className="w-3.5 h-3.5" />
            Hướng dẫn nhanh
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Cách Nhận Hoàn Tiền Shopee Trong 3 Bước
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
            Chỉ mất chưa đầy 1 phút để nhận hoàn tiền cho mọi đơn mua sắm trên sàn Shopee và tiết
            kiệm tối đa mỗi ngày.
          </p>
        </div>

        {/* Video Guide Area */}
        <div className="mt-8 sm:mt-10 max-w-[780px] mx-auto">
          <div className="flex items-center justify-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#EE4D2D] mb-3">
            <PlayCircle className="w-4 h-4" />
            Video hướng dẫn sử dụng HoanTienS
          </div>

          <div className="relative aspect-video w-full rounded-[24px] overflow-hidden border border-orange-200/80 shadow-[0_20px_50px_-18px_rgba(238,77,45,0.35)] bg-slate-950">
            {isPlayingVideo && GUIDE_VIDEO_EMBED_URL ? (
              <iframe
                src={GUIDE_VIDEO_EMBED_URL}
                title="Video hướng dẫn sử dụng HoanTienS"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={handlePlayVideo}
                className="group relative w-full h-full text-left cursor-pointer overflow-hidden bg-gradient-to-br from-[#C82A0C] via-[#EE4D2D] to-[#FF7B3B] flex flex-col justify-between p-5 sm:p-8"
              >
                {/* Background soft glow */}
                <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-amber-300/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-black/20 blur-3xl" />

                {/* Top row */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-extrabold">
                    HoanTien<span className="text-amber-200">S</span>
                    <span className="hidden sm:inline font-medium text-orange-100 border-l border-white/25 pl-2">
                      Mua sắm thông minh • Hoàn tiền mỗi ngày
                    </span>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-amber-300 text-slate-950 text-[11px] font-extrabold shadow-sm">
                    Dễ hiểu • Tiết kiệm tối đa
                  </span>
                </div>

                {/* Center Play Button + Headline */}
                <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-5 my-auto py-3">
                  <div className="text-center sm:text-left">
                    <div className="text-xl sm:text-3xl md:text-4xl font-black tracking-tight text-white drop-shadow-xs leading-tight">
                      HƯỚNG DẪN SỬ DỤNG
                      <span className="block text-amber-200">HOANTIENS.ONLINE</span>
                    </div>
                    <div className="mt-3 hidden sm:flex flex-wrap gap-2 text-xs font-bold text-white/95">
                      <span className="px-2.5 py-1 rounded-lg bg-black/20">1. Đăng ký tài khoản</span>
                      <span className="px-2.5 py-1 rounded-lg bg-black/20">2. Dán link Shopee</span>
                      <span className="px-2.5 py-1 rounded-lg bg-black/20">3. Rút tiền 0đ phí</span>
                    </div>
                  </div>

                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-[#EE4D2D] grid place-items-center shadow-2xl shadow-black/30 ring-8 ring-white/25 group-hover:scale-105 transition shrink-0">
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-[#EE4D2D] ml-1" />
                  </div>
                </div>

                {/* Bottom CTA bar */}
                <div className="relative z-10 flex items-center justify-between text-xs text-orange-50/90 font-semibold">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/25 border border-white/20 text-white font-bold">
                    <PlayCircle className="w-3.5 h-3.5 text-amber-300" />
                    Xem ngay video hướng dẫn
                  </span>
                  <span className="hidden sm:inline">Hoàn tiền Shopee tự động</span>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* 3 Numbered Step Cards */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 max-w-[980px] mx-auto">
          {[
            {
              num: 1,
              icon: Copy,
              title: 'Sao chép link sản phẩm',
              desc: 'Mở ứng dụng hoặc trang web Shopee, tìm sản phẩm bạn yêu thích rồi sao chép đường dẫn (link) sản phẩm đó.',
            },
            {
              num: 2,
              icon: Search,
              title: 'Dán link & Lấy link hoàn tiền',
              desc: 'Dán link vừa copy vào ô ở đầu trang này — hệ thống tự động phân tích tiền hoàn và tạo liên kết mua hàng riêng cho bạn.',
            },
            {
              num: 3,
              icon: CheckSquare,
              title: 'Mua hàng và nhận tiền hoàn',
              desc: 'Nhấn vào liên kết hoàn tiền để mở Shopee mua hàng như bình thường. Tiền hoàn sẽ tự cộng vào ví sau khi giao dịch thành công.',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative bg-white border border-orange-100 rounded-2xl p-6 pt-7 text-center shadow-[0_8px_24px_-16px_rgba(238,77,45,0.16)] hover:-translate-y-0.5 transition"
              >
                {/* Number Badge */}
                <span className="absolute -top-3.5 left-5 w-7 h-7 rounded-full bg-[#EE4D2D] text-white text-xs font-extrabold grid place-items-center shadow-md shadow-orange-500/35">
                  {step.num}
                </span>

                <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-100 text-[#EE4D2D] grid place-items-center mx-auto mb-3.5">
                  <Icon className="w-5 h-5" />
                </div>

                <h3 className="text-[15px] font-extrabold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default HomeGuideSections;

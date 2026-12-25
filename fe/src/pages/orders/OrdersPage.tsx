import { useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  ExternalLink,
  Eye,
  Filter,
  Info,
  Loader2,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import PlatformIcon from '../../components/common/PlatformIcon';
import { useOrdersQuery } from '../../hooks/useOrderHooks';
import type {
  OrderDisplayStatus,
  OrderTabKey,
  TransactionItem,
} from '../../types/order.types';

const formatVnd = (amount: number) => `${Math.floor(amount).toLocaleString('vi-VN')}đ`;

const PLATFORM_NAME: Record<TransactionItem['platform'], string> = {
  shopee: 'Shopee',
  shopee_food: 'ShopeeFood',
  tiktok_shop: 'TikTok Shop',
  lazada: 'Lazada',
};

const STATUS_STYLE: Record<
  OrderDisplayStatus,
  { label: string; dot: string; pill: string; tabIdle: string }
> = {
  WAITING_RECORD: {
    label: 'Chờ sàn ghi nhận',
    dot: 'bg-blue-500',
    pill: 'bg-blue-50 text-blue-600 border-blue-200/80',
    tabIdle: 'bg-blue-50/70 text-blue-700 border-blue-200/70 hover:bg-blue-100/70',
  },
  PENDING: {
    label: 'Chờ duyệt',
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80',
    tabIdle: 'bg-amber-50/70 text-amber-700 border-amber-200/70 hover:bg-amber-100/70',
  },
  APPROVED: {
    label: 'Đã duyệt',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    tabIdle: 'bg-emerald-50/70 text-emerald-700 border-emerald-200/70 hover:bg-emerald-100/70',
  },
  REJECTED: {
    label: 'Từ chối',
    dot: 'bg-rose-500',
    pill: 'bg-rose-50 text-rose-600 border-rose-200/80',
    tabIdle: 'bg-rose-50/70 text-rose-600 border-rose-200/70 hover:bg-rose-100/70',
  },
  CLAWBACK: {
    label: 'Đã thu hồi',
    dot: 'bg-orange-500',
    pill: 'bg-orange-50 text-[#EE4D2D] border-orange-200/80',
    tabIdle: 'bg-orange-50/70 text-[#EE4D2D] border-orange-200/70 hover:bg-orange-100/70',
  },
};

const OrdersPage = () => {
  const [activeTab, setActiveTab] = useState<OrderTabKey>('ALL');
  const [search, setSearch] = useState('');
  const [showFilterBox, setShowFilterBox] = useState(false);
  const [selectedItem, setSelectedItem] = useState<TransactionItem | null>(null);

  const { data, isLoading, isFetching } = useOrdersQuery({
    tab: activeTab,
    search: search.trim() || undefined,
    page: 1,
    limit: 30,
  });

  const counts = data?.counts || {
    all: 0,
    waitingRecord: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    clawback: 0,
  };

  const items = data?.items || [];

  const tabs: Array<{ key: OrderTabKey; label: string; count: number }> = [
    { key: 'ALL', label: 'Tất cả', count: counts.all },
    { key: 'WAITING_RECORD', label: 'Chờ sàn ghi nhận', count: counts.waitingRecord },
    { key: 'PENDING', label: 'Chờ duyệt', count: counts.pending },
    { key: 'APPROVED', label: 'Đã duyệt', count: counts.approved },
    { key: 'REJECTED', label: 'Từ chối', count: counts.rejected },
    { key: 'CLAWBACK', label: 'Đã thu hồi', count: counts.clawback },
  ];

  return (
    <div className="auth-mesh-bg min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 lg:pb-14 space-y-4">
        {/* Header + 6 Status Tabs Card */}
        <section className="bg-white/95 border border-orange-100 rounded-3xl p-4 sm:p-5 shadow-[0_8px_28px_-14px_rgba(238,77,45,0.12)]">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Lịch sử giao dịch
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                Tìm nhanh theo trạng thái, nền tảng hoặc thời gian
              </p>
            </div>
            <span className="shrink-0 px-3 py-1.5 rounded-xl bg-[#FFF7F2] border border-orange-200/80 text-xs font-bold text-slate-700 tabular-nums">
              Tổng {counts.all} mục
            </span>
          </div>

          {/* 6 Tabs + Bộ lọc */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key;
                const idleStyle =
                  tab.key === 'ALL'
                    ? 'bg-orange-50/70 text-[#EE4D2D] border-orange-200/70 hover:bg-orange-100/70'
                    : STATUS_STYLE[tab.key].tabIdle;

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white border-transparent shadow-sm shadow-orange-500/25'
                        : idleStyle
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${
                        isActive ? 'bg-white/25 text-white' : 'bg-white/80 text-current'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowFilterBox((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                showFilterBox || search
                  ? 'border-[#EE4D2D] bg-orange-50 text-[#EE4D2D]'
                  : 'border-orange-200/80 bg-white text-slate-600 hover:border-[#EE4D2D] hover:text-[#EE4D2D]'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              Bộ lọc
            </button>
          </div>

          {showFilterBox && (
            <div className="mt-3.5 pt-3.5 border-t border-orange-100">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo tên sản phẩm, mã đơn hoặc shop..."
                  className="w-full h-10 pl-10 pr-9 rounded-xl border border-orange-200 bg-[#FFF9F6] focus:bg-white focus:border-[#EE4D2D] text-xs sm:text-sm outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Info Banner cho nhóm Chờ sàn ghi nhận */}
        {(activeTab === 'ALL' || activeTab === 'WAITING_RECORD') && counts.waitingRecord > 0 && (
          <section className="rounded-2xl bg-blue-50/80 border border-blue-200/80 px-4 py-3.5 flex items-start gap-3">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              <div className="font-bold text-blue-800 mb-0.5">Đơn đang chờ sàn ghi nhận</div>
              <p>
                Các đơn có nhãn <strong>&ldquo;Chờ sàn ghi nhận&rdquo;</strong> là sản phẩm bạn vừa
                tạo link mua hàng. Sàn thương mại điện tử thường cần từ vài giờ đến vài ngày để đối
                soát và trả dữ liệu đơn hàng về hệ thống, sau đó đơn sẽ tự động chuyển sang trạng
                thái <strong>Chờ duyệt</strong>. Số tiền hoàn hiển thị ở nhóm này chỉ là ước tính.
              </p>
            </div>
          </section>
        )}

        {/* Transaction List Card */}
        <section className="bg-white/95 border border-orange-100 rounded-3xl overflow-hidden shadow-[0_8px_28px_-14px_rgba(238,77,45,0.12)]">
          {/* Desktop Table Header */}
          <div className="hidden md:grid grid-cols-[1fr_140px_185px_96px] gap-4 px-5 py-3.5 bg-[#FFF9F6] border-b border-orange-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <div>Sản phẩm và mã đơn</div>
            <div className="text-center">Tiền hoàn</div>
            <div className="text-center">Tiến trình</div>
            <div className="text-right">Chi tiết</div>
          </div>

          {isLoading ? (
            <div className="py-14 flex flex-col items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-[#EE4D2D]" />
              Đang tải lịch sử giao dịch...
            </div>
          ) : items.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 text-[#EE4D2D] grid place-items-center mx-auto mb-3">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Chưa có giao dịch nào</h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Dán link sản phẩm Shopee ở Trang chủ để tạo link mua hàng hoàn tiền. Sản phẩm vừa
                tạo link sẽ hiển thị ngay tại mục <strong>Chờ sàn ghi nhận</strong>.
              </p>
              <Link
                to="/"
                className="inline-flex mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-xs font-bold shadow-md shadow-orange-500/25 hover:brightness-105"
              >
                Dán link mua hàng ngay
              </Link>
            </div>
          ) : (
            <div className={`divide-y divide-orange-100/70 ${isFetching ? 'opacity-80' : ''}`}>
              {items.map((item) => {
                const st = STATUS_STYLE[item.displayStatus];
                return (
                  <div
                    key={`${item.recordType}-${item.id}`}
                    className="p-4 sm:px-5 grid grid-cols-1 md:grid-cols-[1fr_140px_185px_96px] gap-3 md:gap-4 items-center hover:bg-[#FFFBF8] transition"
                  >
                    {/* Col 1: Product & Code */}
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-[#FFF7F2] border border-orange-100 overflow-hidden grid place-items-center shrink-0">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <PlatformIcon platform="shopee" size="sm" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="px-2 py-0.5 rounded-md bg-[#EE4D2D] text-white text-[10.5px] font-bold">
                            {PLATFORM_NAME[item.platform]}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[11px] font-semibold">
                            # {item.code}
                          </span>
                        </div>

                        <div className="text-[13.5px] font-bold text-slate-900 line-clamp-1">
                          {item.productName}
                        </div>

                        {item.buyUrl && (
                          <a
                            href={item.buyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#EE4D2D] hover:underline"
                          >
                            Link mua hàng
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Col 2: Cashback Amount */}
                    <div className="flex md:flex-col items-center justify-between md:justify-center md:text-center">
                      <span className="md:hidden text-xs text-slate-400">Tiền hoàn:</span>
                      <div>
                        <div
                          className={`text-sm sm:text-[15px] font-extrabold tabular-nums ${
                            item.displayStatus === 'REJECTED' || item.displayStatus === 'CLAWBACK'
                              ? 'text-slate-400 line-through'
                              : 'text-emerald-600'
                          }`}
                        >
                          {item.cashbackAmount > 0
                            ? `${item.isEstimated ? '~' : '+'}${formatVnd(item.cashbackAmount)}`
                            : '--'}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.isEstimated ? 'Ước tính' : 'Thực nhận'}
                        </div>
                      </div>
                    </div>

                    {/* Col 3: Status & Date */}
                    <div className="flex md:flex-col items-center justify-between md:justify-center gap-1">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${st.pill}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {dayjs(item.occurredAt).format('DD/MM/YYYY HH:mm')}
                      </span>
                    </div>

                    {/* Col 4: View Detail Button */}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="w-full md:w-auto px-3.5 py-2 rounded-xl bg-[#FFF4EE] border border-orange-200/80 text-[#EE4D2D] hover:bg-orange-100/80 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Xem
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Modal Chi tiết giao dịch */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-orange-100">
              <h3 className="text-base font-extrabold text-slate-900">Chi tiết giao dịch</h3>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="w-8 h-8 rounded-lg bg-orange-50 text-slate-500 hover:text-[#EE4D2D] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-start gap-3 mb-4">
              <div className="w-16 h-16 rounded-xl bg-[#FFF7F2] border border-orange-100 overflow-hidden grid place-items-center shrink-0">
                {selectedItem.productImage ? (
                  <img
                    src={selectedItem.productImage}
                    alt={selectedItem.productName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <PlatformIcon platform="shopee" size="sm" />
                )}
              </div>
              <div className="min-w-0">
                <span className="inline-block px-2 py-0.5 rounded-md bg-[#EE4D2D] text-white text-[10.5px] font-bold mb-1">
                  {PLATFORM_NAME[selectedItem.platform]} • #{selectedItem.code}
                </span>
                <div className="text-sm font-bold text-slate-900 line-clamp-2">
                  {selectedItem.productName}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs sm:text-[13px] bg-[#FFF9F6] border border-orange-100 rounded-2xl p-3.5">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Trạng thái:</span>
                <strong className="text-slate-900">
                  {STATUS_STYLE[selectedItem.displayStatus].label}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Giá trị sản phẩm / đơn:</span>
                <strong className="text-slate-900 tabular-nums">
                  {selectedItem.orderAmount > 0 ? formatVnd(selectedItem.orderAmount) : '--'}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">
                  Tiền hoàn ({selectedItem.isEstimated ? 'ước tính' : 'chốt'}):
                </span>
                <strong className="text-[#EE4D2D] tabular-nums">
                  {selectedItem.cashbackAmount > 0
                    ? `${selectedItem.isEstimated ? '~' : '+'}${formatVnd(selectedItem.cashbackAmount)}`
                    : '--'}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Thời gian:</span>
                <strong className="text-slate-800 tabular-nums">
                  {dayjs(selectedItem.occurredAt).format('DD/MM/YYYY HH:mm')}
                </strong>
              </div>
              {selectedItem.rejectReason && (
                <div className="pt-2 border-t border-orange-100 text-rose-600">
                  Lý do: {selectedItem.rejectReason}
                </div>
              )}
            </div>

            {selectedItem.buyUrl && (
              <a
                href={selectedItem.buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/25"
              >
                <ExternalLink className="w-4 h-4" />
                Mở lại link mua hàng trên Shopee
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;

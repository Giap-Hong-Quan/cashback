import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  CalendarCheck,
  Check,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  Gift,
  Loader2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import Navbar from '../../../components/layout/Navbar';
import {
  useCheckinStatusQuery,
  usePerformCheckinMutation,
} from '../../../hooks/useCheckinHooks';
import type { CheckinRewardConfig } from '../../../types/checkin.types';

const FALLBACK_DAYS: CheckinRewardConfig[] = [
  { day: 1, reward: 50, isSpecial: false },
  { day: 2, reward: 50, isSpecial: false },
  { day: 3, reward: 50, isSpecial: false },
  { day: 4, reward: 50, isSpecial: false },
  { day: 5, reward: 50, isSpecial: false },
  { day: 6, reward: 50, isSpecial: false },
  { day: 7, reward: 300, isSpecial: true },
];

const formatVnd = (amount: number) => `${Math.floor(amount).toLocaleString('vi-VN')}đ`;

const CheckinPage = () => {
  const { data, isLoading, isError, refetch } = useCheckinStatusQuery();
  const checkinMutation = usePerformCheckinMutation();

  const rewards = data?.rewards ?? FALLBACK_DAYS;
  const checkedInToday = data?.checkedInToday ?? false;
  const completedDays = data?.completedDays ?? 0;
  const todayReward = data?.todayReward ?? 50;
  const weeklyEarned = data?.weeklyEarned ?? 0;
  const history = data?.history ?? [];
  const todayDate = data?.todayDate ?? '';
  const progressPercent = Math.round((completedDays / 7) * 100);

  const handleCheckin = () => {
    if (checkedInToday || checkinMutation.isPending) return;

    checkinMutation.mutate(undefined, {
      onSuccess: (res) => {
        const reward = res.data?.checkin?.rewardAmount ?? todayReward;
        const day = res.data?.checkin?.streakDay ?? completedDays + 1;
        toast.success(`Điểm danh Ngày ${day} thành công! +${formatVnd(reward)} vào ví`);
      },
      onError: (err) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        toast.error(
          axiosErr.response?.data?.message || 'Không thể điểm danh lúc này, vui lòng thử lại!'
        );
      },
    });
  };

  return (
    <div className="auth-mesh-bg min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 lg:pb-14 space-y-5">
        {isError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-700">
            <span>Không thể tải dữ liệu điểm danh. Vui lòng kiểm tra kết nối máy chủ.</span>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-3 py-1.5 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 cursor-pointer shrink-0"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Hero Banner — Gọn gàng, tập trung */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#D73211] via-[#EE4D2D] to-[#FF7337] text-white p-5 sm:p-7 shadow-[0_18px_46px_-18px_rgba(238,77,45,0.55)]">
          <div className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/4 w-48 h-48 rounded-full bg-amber-300/25 blur-2xl" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/18 backdrop-blur-sm border border-white/25 text-xs font-bold">
                  <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  Điểm danh 7 ngày
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Điểm danh
              </h1>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleCheckin}
                  disabled={isLoading || checkedInToday || checkinMutation.isPending}
                  className={`h-11 px-5 rounded-2xl text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-lg transition ${
                    checkedInToday
                      ? 'bg-white/20 border border-white/35 text-white cursor-default shadow-none'
                      : 'bg-white text-[#EE4D2D] hover:bg-orange-50 active:scale-[0.98] shadow-black/15 cursor-pointer disabled:opacity-70'
                  }`}
                >
                  {checkinMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang cộng thưởng...
                    </>
                  ) : checkedInToday ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-amber-200" />
                      Đã điểm danh hôm nay (+{formatVnd(todayReward)})
                    </>
                  ) : (
                    <>
                      <CalendarCheck className="w-4 h-4" />
                      Điểm danh ngay • +{formatVnd(todayReward)}
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white/16 backdrop-blur-md border border-white/25 px-5 py-4 sm:min-w-[210px] shrink-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-100">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                Thưởng chuỗi hiện tại
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums">
                {isLoading ? '...' : `+${formatVnd(weeklyEarned)}`}
              </div>
            </div>
          </div>
        </section>

        {/* 7-Day Reward Roadmap */}
        <section className="bg-white/95 border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(238,77,45,0.12)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              Lộ trình nhận thưởng 7 ngày
            </h2>
            <span className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-extrabold text-[#EE4D2D] tabular-nums">
              {completedDays} / 7 ngày
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-orange-100/80 overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#EE4D2D] to-[#FF944D] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {rewards.map((item) => {
              const isDone = item.day <= completedDays;
              const isToday = !isLoading && !checkedInToday && item.day === completedDays + 1;
              const isSpecial = Boolean(item.isSpecial);

              return (
                <button
                  key={item.day}
                  type="button"
                  disabled={!isToday || checkinMutation.isPending}
                  onClick={isToday ? handleCheckin : undefined}
                  className={`relative rounded-2xl p-3.5 border text-center flex flex-col items-center justify-between min-h-[132px] transition ${
                    isDone
                      ? 'bg-[#FFF7F2] border-orange-200/90'
                      : isToday
                        ? 'bg-white border-2 border-[#EE4D2D] ring-4 ring-[#EE4D2D]/12 shadow-md shadow-orange-500/15 hover:-translate-y-0.5 cursor-pointer'
                        : isSpecial
                          ? 'bg-gradient-to-b from-amber-50 to-orange-50/70 border-amber-200'
                          : 'bg-slate-50/70 border-slate-200/80'
                  } ${isSpecial ? 'col-span-2 sm:col-span-2 lg:col-span-1' : ''}`}
                >
                  <div className="text-[11px] font-bold">
                    {isToday ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EE4D2D] text-white">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-200 animate-pulse" />
                        Hôm nay
                      </span>
                    ) : isSpecial ? (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <Sparkles className="w-3 h-3" />
                        Ngày 7
                      </span>
                    ) : (
                      <span className={isDone ? 'text-[#EE4D2D]' : 'text-slate-500'}>
                        Ngày {item.day}
                      </span>
                    )}
                  </div>

                  <div
                    className={`my-2 w-11 h-11 rounded-2xl grid place-items-center ${
                      isDone
                        ? 'bg-[#EE4D2D] text-white shadow-sm shadow-orange-500/25'
                        : isToday
                          ? 'bg-orange-50 border border-orange-200 text-[#EE4D2D]'
                          : isSpecial
                            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm shadow-amber-500/30'
                            : 'bg-white border border-slate-200 text-slate-400'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-5 h-5" strokeWidth={2.8} />
                    ) : isSpecial ? (
                      <Crown className="w-5 h-5" />
                    ) : (
                      <Coins className="w-5 h-5" />
                    )}
                  </div>

                  <div>
                    <div
                      className={`text-sm font-extrabold tabular-nums ${
                        isDone || isToday
                          ? 'text-[#EE4D2D]'
                          : isSpecial
                            ? 'text-amber-700'
                            : 'text-slate-700'
                      }`}
                    >
                      +{formatVnd(item.reward)}
                    </div>
                    <div className="text-[10.5px] font-semibold mt-0.5 text-slate-400">
                      {isDone
                        ? 'Đã nhận'
                        : isToday
                          ? 'Bấm nhận ngay'
                          : isSpecial
                            ? 'Mốc đặc biệt'
                            : 'Chờ mở'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Lịch sử điểm danh */}
        <section className="bg-white/95 border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(238,77,45,0.1)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900">
              Lịch sử điểm danh gần đây
            </h2>
            <span className="text-xs font-semibold text-slate-400">
              {history.length} lượt gần nhất
            </span>
          </div>

          {isLoading ? (
            <div className="py-10 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#EE4D2D]" />
              Đang tải lịch sử điểm danh...
            </div>
          ) : history.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-bold text-slate-700">Chưa có lượt điểm danh nào</p>
              <p className="text-xs text-slate-400 mt-1">
                Bấm <strong>Điểm danh ngay</strong> ở trên để nhận +50đ vào ví!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-orange-100/70">
              {history.map((row) => {
                const isTodayRow = todayDate && row.checkinDate === todayDate;
                const dateLabel = isTodayRow
                  ? 'Hôm nay'
                  : dayjs(row.checkinDate).format('DD/MM/YYYY');
                const timeLabel = dayjs(row.createdAt).format('HH:mm');

                return (
                  <div
                    key={row.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#FFF4EE] border border-orange-200/70 text-[#EE4D2D] grid place-items-center shrink-0">
                        <CalendarCheck className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-800">
                          Điểm danh Ngày {row.streakDay}
                        </div>
                        <div className="text-xs text-slate-400 tabular-nums">
                          {dateLabel} • {timeLabel}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-extrabold text-emerald-600 tabular-nums">
                        +{formatVnd(row.rewardAmount)}
                      </div>
                      <div className="text-[11px] text-slate-400">Đã cộng ví</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Banner nhỏ chuyển nhanh sang Dán link */}
        <section className="rounded-3xl bg-[#FFF4EE] border border-orange-200/80 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-[#EE4D2D] text-white grid place-items-center shrink-0 shadow-sm shadow-orange-500/25">
              <Gift className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-slate-900 truncate">
                Muốn nhận nhiều hơn?
              </div>
              <div className="text-xs text-slate-600 truncate">
                Dán link mua Shopee để hoàn tới 15% mỗi đơn
              </div>
            </div>
          </div>
          <Link
            to="/"
            className="shrink-0 px-3.5 py-2 rounded-xl bg-white border border-orange-200 text-[#EE4D2D] hover:bg-orange-50 text-xs font-bold inline-flex items-center gap-1 transition"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Dán link
          </Link>
        </section>
      </main>
    </div>
  );
};

export default CheckinPage;

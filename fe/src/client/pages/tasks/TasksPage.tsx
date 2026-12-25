import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  Gift,
  Loader2,
  ShoppingBag,
  Sparkles,
  Trophy,
} from 'lucide-react';
import Navbar from '../../../components/layout/Navbar';
import {
  useClaimRewardTaskMutation,
  useRewardTasksQuery,
} from '../../../hooks/useRewardHooks';
import type { RewardTaskCode } from '../../../types/reward.types';

const formatVnd = (amount: number) => `${Math.floor(amount).toLocaleString('vi-VN')}đ`;

const TasksPage = () => {
  const { data, isLoading, isError, refetch } = useRewardTasksQuery();
  const claimMutation = useClaimRewardTaskMutation();

  const tasks = data?.tasks ?? [];
  const totalPool = data?.totalPool ?? 20150;
  const claimedCount = data?.claimedCount ?? 0;
  const claimableCount = data?.claimableCount ?? 0;
  const totalTasks = data?.totalTasks ?? 2;

  const handleClaim = (taskCode: RewardTaskCode) => {
    if (claimMutation.isPending) return;

    claimMutation.mutate(taskCode, {
      onSuccess: (res) => {
        const reward = res.data?.claim?.rewardAmount ?? 0;
        toast.success(`Nhận thưởng +${formatVnd(reward)} vào ví thành công!`);
      },
      onError: (err) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        toast.error(
          axiosErr.response?.data?.message || 'Không thể nhận thưởng lúc này, vui lòng thử lại!'
        );
      },
    });
  };

  return (
    <div className="auth-mesh-bg min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 lg:pb-14 space-y-6">
        {isError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-700">
            <span>Không thể tải danh sách nhiệm vụ. Vui lòng kiểm tra kết nối máy chủ.</span>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-3 py-1.5 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 cursor-pointer shrink-0"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#D73211] via-[#EE4D2D] to-[#FF7337] text-white p-5 sm:p-8 shadow-[0_18px_46px_-18px_rgba(238,77,45,0.55)]">
          <div className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 w-48 h-48 rounded-full bg-amber-300/20 blur-2xl" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/18 backdrop-blur-sm border border-white/25 text-xs font-bold mb-3">
                <Gift className="w-3.5 h-3.5 text-amber-200" />
                Trung tâm Nhận thưởng
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Làm nhiệm vụ,
                <br />
                nhận thêm tiền mặt
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm text-orange-50/95 leading-relaxed">
                Hoàn thành các cột mốc đơn hàng hoàn tiền Shopee để nhận thưởng trực tiếp vào{' '}
                <strong>Ví khả dụng</strong> — mỗi nhiệm vụ áp dụng 1 lần duy nhất cho mỗi tài
                khoản.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:w-[250px] shrink-0">
              <div className="rounded-2xl bg-white/16 backdrop-blur-md border border-white/25 p-4">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-orange-100">
                  <Trophy className="w-3.5 h-3.5 text-amber-300" />
                  Tổng quỹ thưởng hiện có
                </div>
                <div className="mt-1 text-2xl font-extrabold tabular-nums">
                  +{formatVnd(totalPool)}
                </div>
              </div>

              <div className="rounded-2xl bg-white/16 backdrop-blur-md border border-white/25 p-4">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-orange-100">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Trạng thái nhiệm vụ
                </div>
                <div className="mt-1 text-sm font-bold">
                  {isLoading
                    ? 'Đang tải...'
                    : claimableCount > 0
                      ? `${claimableCount} nhiệm vụ chờ nhận`
                      : claimedCount === totalTasks
                        ? 'Đã nhận đủ nhiệm vụ!'
                        : `${claimedCount}/${totalTasks} đã hoàn thành`}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Nhiệm vụ đơn hàng */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Nhiệm vụ đơn hàng
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tiến độ tự động cập nhật ngay khi đơn hàng Shopee của bạn được duyệt
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-extrabold text-[#EE4D2D] tabular-nums">
              {claimedCount} / {totalTasks} hoàn thành
            </span>
          </div>

          {isLoading ? (
            <div className="py-16 bg-white/95 border border-orange-100 rounded-3xl flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin text-[#EE4D2D]" />
              Đang tải tiến độ nhiệm vụ...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tasks.map((task) => {
                const percent = Math.min(
                  100,
                  Math.round((task.currentOrders / task.targetOrders) * 100)
                );
                const remaining = Math.max(0, task.targetOrders - task.currentOrders);
                const isClaimingThis =
                  claimMutation.isPending && claimMutation.variables === task.code;

                return (
                  <div
                    key={task.code}
                    className={`relative rounded-3xl p-5 sm:p-6 border flex flex-col justify-between gap-5 transition ${
                      task.isFeatured
                        ? 'bg-gradient-to-br from-white via-[#FFF9F5] to-[#FFF2EA] border-orange-200 shadow-[0_12px_32px_-16px_rgba(238,77,45,0.22)]'
                        : 'bg-white/95 border-orange-100 shadow-[0_8px_28px_-14px_rgba(238,77,45,0.12)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-11 h-11 rounded-2xl grid place-items-center shrink-0 ${
                              task.isFeatured
                                ? 'bg-gradient-to-br from-[#EE4D2D] to-[#FF7337] text-white shadow-md shadow-orange-500/25'
                                : 'bg-[#FFF3EC] border border-orange-200/80 text-[#EE4D2D]'
                            }`}
                          >
                            {task.isFeatured ? (
                              <Trophy className="w-5 h-5" />
                            ) : (
                              <Award className="w-5 h-5" />
                            )}
                          </span>
                          <div>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${
                                task.isFeatured
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-orange-50 text-[#EE4D2D]'
                              }`}
                            >
                              {task.isFeatured && <Sparkles className="w-2.5 h-2.5" />}
                              {task.badge}
                            </span>
                            <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                              Nhiệm vụ một lần duy nhất
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                            Phần thưởng
                          </div>
                          <div className="text-xl sm:text-2xl font-extrabold text-[#EE4D2D] tabular-nums">
                            +{formatVnd(task.rewardAmount)}
                          </div>
                        </div>
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                        {task.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-500 mt-1 leading-relaxed">
                        {task.description}
                      </p>

                      {/* Progress */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                          <span className="text-slate-500">Tiến độ hoàn thành</span>
                          <span
                            className={`tabular-nums ${
                              task.status === 'CLAIMED'
                                ? 'text-emerald-600'
                                : 'text-[#EE4D2D]'
                            }`}
                          >
                            {task.currentOrders} / {task.targetOrders} đơn ({percent}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-orange-100/80 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              task.status === 'CLAIMED' || task.status === 'CLAIMABLE'
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                : 'bg-gradient-to-r from-[#EE4D2D] to-[#FF944D]'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div>
                      {task.status === 'CLAIMED' ? (
                        <button
                          type="button"
                          disabled
                          className="w-full h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-default"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Đã nhận thưởng +{formatVnd(task.rewardAmount)}
                        </button>
                      ) : task.status === 'CLAIMABLE' ? (
                        <button
                          type="button"
                          disabled={claimMutation.isPending}
                          onClick={() => handleClaim(task.code)}
                          className="w-full h-11 rounded-2xl bg-gradient-to-r from-[#EE4D2D] to-[#FF6633] hover:from-[#D73211] hover:to-[#EE4D2D] text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-orange-500/25 active:scale-[0.99] transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                          {isClaimingThis ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Đang cộng thưởng vào ví...
                            </>
                          ) : (
                            <>
                              <Gift className="w-4 h-4" />
                              Nhận thưởng +{formatVnd(task.rewardAmount)}
                            </>
                          )}
                        </button>
                      ) : (
                        <Link
                          to="/"
                          className="w-full h-11 rounded-2xl bg-[#FFF4EE] hover:bg-orange-100/80 border border-orange-200/80 text-[#EE4D2D] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          Mua sắm thêm {remaining} đơn để nhận
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Banner dẫn sang Điểm danh */}
        <section className="bg-white/95 border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(238,77,45,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EE4D2D] to-[#FF7337] text-white grid place-items-center shrink-0 shadow-sm shadow-orange-500/25">
              <CalendarCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Điểm danh tích lũy 7 mốc mỗi ngày
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Vào điểm danh mỗi ngày để nhận thêm <strong>+50đ/ngày</strong> và mốc thưởng đặc
                biệt <strong>+300đ</strong> ở mốc 7 — bỏ lỡ ngày không bị mất tiến độ.
              </p>
            </div>
          </div>

          <Link
            to="/checkin"
            className="shrink-0 h-11 px-5 rounded-2xl bg-[#FFF4EE] hover:bg-orange-100/80 border border-orange-200 text-[#EE4D2D] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition"
          >
            Đi tới Điểm danh ngay
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>
    </div>
  );
};

export default TasksPage;

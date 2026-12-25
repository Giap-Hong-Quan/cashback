import { Award, CalendarCheck, Sparkles, Trophy } from 'lucide-react';

const AdminRewardsPage = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Nhiệm vụ đơn hàng cố định */}
      <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-4 h-4 text-[#EE4D2D]" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Nhiệm vụ đơn hàng Shopee
            </h2>
            <p className="text-xs text-slate-400">
              Áp dụng 1 lần duy nhất cho mỗi tài khoản (chống nhận trùng bằng UNIQUE DB)
            </p>
          </div>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FFF9F5] border border-orange-100">
            <div className="flex items-center gap-2.5">
              <Award className="w-4 h-4 text-[#EE4D2D]" />
              <div>
                <div className="font-bold text-slate-800">Hoàn thành đơn hàng đầu tiên</div>
                <div className="text-[11px] text-slate-400">Mã: FIRST_ORDER • Mốc 1 đơn duyệt</div>
              </div>
            </div>
            <strong className="text-emerald-600 tabular-nums">+150đ</strong>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FFF9F5] border border-orange-100">
            <div className="flex items-center gap-2.5">
              <Trophy className="w-4 h-4 text-[#EE4D2D]" />
              <div>
                <div className="font-bold text-slate-800">Hoàn thành 20 đơn hàng hoàn tiền</div>
                <div className="text-[11px] text-slate-400">Mã: TWENTY_ORDERS • Mốc 20 đơn duyệt</div>
              </div>
            </div>
            <strong className="text-emerald-600 tabular-nums">+20.000đ</strong>
          </div>
        </div>
      </div>

      {/* Điểm danh 7 mốc */}
      <div className="bg-white border border-orange-100 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <CalendarCheck className="w-4 h-4 text-[#EE4D2D]" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Điểm danh tích lũy 7 mốc
            </h2>
            <p className="text-xs text-slate-400">
              Mỗi tài khoản 1 lần/ngày (UTC+7), bỏ lỡ không reset, đủ 7 mốc quay lại mốc 1
            </p>
          </div>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-slate-600 font-medium">Mốc Ô 1 – Ô 6</span>
            <strong className="text-[#EE4D2D] tabular-nums">+50đ / ngày</strong>
          </div>
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-slate-600 font-medium inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Mốc Ô 7 (Mốc đặc biệt)
            </span>
            <strong className="text-[#EE4D2D] tabular-nums">+300đ</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRewardsPage;

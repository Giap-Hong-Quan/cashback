import mongoose from 'mongoose';

const dailyCheckinSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    checkinDate: {
      type: String,
      required: true,
      trim: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    streakDay: {
      type: Number,
      required: true,
      min: 1,
      max: 7,
    },
    rewardAmount: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

// Ràng buộc UNIQUE ở tầng DB: mỗi user chỉ điểm danh tối đa 1 lần / ngày (giờ VN UTC+7)
dailyCheckinSchema.index({ userId: 1, checkinDate: 1 }, { unique: true });

const DailyCheckin = mongoose.model('DailyCheckin', dailyCheckinSchema);

export default DailyCheckin;

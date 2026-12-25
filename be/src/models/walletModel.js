import mongoose from 'mongoose';

const toIntVnd = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.floor(num);
};

const walletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    // Số dư khả dụng (rút được) — chỉ được cập nhật qua WalletService trong transaction
    availableBalance: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      set: toIntVnd,
    },
    // Tổng tiền hoàn & thưởng đã nhận từ trước tới nay
    totalEarned: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      set: toIntVnd,
    },
    // Tổng số tiền đã rút thành công về ngân hàng
    totalWithdrawn: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      set: toIntVnd,
    },
  },
  { timestamps: true }
);

const Wallet = mongoose.model('Wallet', walletSchema);

export default Wallet;

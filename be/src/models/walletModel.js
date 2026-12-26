import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    // Số dư khả dụng (rút được) — luôn là số nguyên VNĐ, chỉ cập nhật qua WalletService trong transaction
    availableBalance: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    // Tổng tiền hoàn & thưởng đã nhận từ trước tới nay (VNĐ)
    totalEarned: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    // Tổng số tiền đã rút thành công về ngân hàng (VNĐ)
    totalWithdrawn: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

const Wallet = mongoose.model('Wallet', walletSchema);

export default Wallet;

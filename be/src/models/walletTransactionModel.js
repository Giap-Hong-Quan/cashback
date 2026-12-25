import mongoose from 'mongoose';

/**
 * Sổ cái biến động số dư — APPEND-ONLY (chỉ INSERT, cấm UPDATE/DELETE theo AGENTS.md).
 */
const walletTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    walletId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wallet',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'CASHBACK_CREDIT',
        'CASHBACK_CLAWBACK',
        'WITHDRAWAL_HOLD',
        'WITHDRAWAL_REFUND',
        'REFERRAL_BONUS',
        'CHECKIN_BONUS',
        'TASK_BONUS',
        'GIFTCODE_BONUS',
        'ADMIN_ADJUSTMENT',
      ],
      index: true,
    },
    // Dương = cộng tiền vào ví, Âm = trừ tiền khỏi ví (số nguyên VNĐ)
    amount: {
      type: Number,
      required: true,
      validate: {
        validator: (v) => Number.isInteger(v) && v !== 0,
        message: 'Số tiền giao dịch phải là số nguyên VNĐ khác 0',
      },
    },
    balanceBefore: {
      type: Number,
      required: true,
      min: 0,
    },
    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    referenceType: {
      type: String,
      enum: ['ORDER', 'WITHDRAWAL', 'CHECKIN', 'TASK', 'GIFTCODE', 'ADMIN'],
      default: null,
    },
    referenceId: {
      type: String,
      default: null,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

walletTransactionSchema.index({ userId: 1, createdAt: -1 });
// Chống cộng/trừ trùng cùng 1 sự kiện ở tầng DB
walletTransactionSchema.index(
  { referenceType: 1, referenceId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: {
      referenceType: { $type: 'string' },
      referenceId: { $type: 'string' },
    },
  }
);

const WalletTransaction = mongoose.model('WalletTransaction', walletTransactionSchema);

export default WalletTransaction;

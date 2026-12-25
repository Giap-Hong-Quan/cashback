import mongoose from 'mongoose';

const toIntVnd = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.floor(num);
};

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    affiliateLinkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AffiliateLink',
      default: null,
    },
    platform: {
      type: String,
      enum: ['shopee', 'shopee_food', 'tiktok_shop', 'lazada'],
      default: 'shopee',
      required: true,
    },
    // Mã đơn hàng / checkout từ sàn (dùng kết hợp với platform làm khóa unique chống trùng)
    externalOrderId: {
      type: String,
      required: true,
      trim: true,
    },
    // Mã sub_id1 ghi nhận từ sàn (dùng để đối chiếu về userId)
    subId: {
      type: String,
      default: null,
      trim: true,
      index: true,
    },
    externalItemId: {
      type: String,
      default: null,
      trim: true,
    },
    shopId: {
      type: String,
      default: null,
      trim: true,
    },
    shopName: {
      type: String,
      default: '',
      trim: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    productImage: {
      type: String,
      default: null,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    // Toàn bộ số tiền lưu bằng số nguyên VNĐ
    orderAmount: {
      type: Number,
      required: true,
      default: 0,
      set: toIntVnd,
    },
    platformCommission: {
      type: Number,
      required: true,
      default: 0,
      set: toIntVnd,
    },
    cashbackAmount: {
      type: Number,
      required: true,
      default: 0,
      set: toIntVnd,
    },
    userShareRate: {
      type: Number,
      default: 0.5,
      min: 0,
      max: 1,
    },
    // Trạng thái đơn phía sàn TMĐT
    platformStatus: {
      type: String,
      enum: ['PENDING', 'COMPLETED', 'CANCELLED', 'RETURNED'],
      default: 'PENDING',
      index: true,
    },
    // Trạng thái hoàn tiền phía hệ thống CashBack
    cashbackStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'CREDITED', 'REJECTED', 'CLAWBACK'],
      default: 'PENDING',
      index: true,
    },
    rejectReason: {
      type: String,
      default: null,
      trim: true,
    },
    syncSource: {
      type: String,
      enum: ['addlivetag', 'csv_import', 'shopee_open_api', 'manual'],
      default: 'addlivetag',
    },
    orderedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    creditedAt: {
      type: Date,
      default: null,
    },
    rawPayload: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Chống xử lý trùng đơn hàng ở tầng DB theo (platform, externalOrderId)
orderSchema.index({ platform: 1, externalOrderId: 1 }, { unique: true });
orderSchema.index({ userId: 1, orderedAt: -1 });
orderSchema.index({ userId: 1, cashbackStatus: 1 });

const Order = mongoose.model('Order', orderSchema);

export default Order;

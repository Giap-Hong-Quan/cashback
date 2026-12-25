import mongoose from 'mongoose';

const affiliateLinkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    platform: {
      type: String,
      enum: ['shopee'],
      default: 'shopee',
      index: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    subId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    shopId: {
      type: String,
      required: true,
      trim: true,
    },
    itemId: {
      type: String,
      required: true,
      trim: true,
    },
    productTitle: {
      type: String,
      required: true,
      trim: true,
    },
    productImage: {
      type: String,
      default: null,
    },
    shopName: {
      type: String,
      default: null,
    },
    price: {
      type: Number,
      default: 0, // Số nguyên VNĐ
    },
    commission: {
      type: Number,
      default: 0, // Số nguyên VNĐ
    },
    estimatedCashback: {
      type: Number,
      default: 0, // Số nguyên VNĐ
    },
    totalRatePercent: {
      type: Number,
      default: 0,
    },
    isXtra: {
      type: Boolean,
      default: false,
    },
    sales: {
      type: Number,
      default: 0,
    },
    rating: {
      type: String,
      default: null,
    },
    originalUrl: {
      type: String,
      required: true,
      trim: true,
    },
    cleanProductUrl: {
      type: String,
      required: true,
      trim: true,
    },
    affiliateUrl: {
      type: String,
      required: true,
      trim: true,
    },
    clickCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

affiliateLinkSchema.index({ userId: 1, createdAt: -1 });

const AffiliateLink = mongoose.model('AffiliateLink', affiliateLinkSchema);

export default AffiliateLink;

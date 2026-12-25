import crypto from 'crypto';
import ApiError from '../exceptions/ApiError.js';
import AffiliateLink from '../models/affiliateLinkModel.js';
import {
  buildShopeeAffiliateUrl,
  resolveShopeeProduct,
} from '../utils/shopeeLink.js';
import { fetchShopeeProductData } from './addlivetagService.js';

const generateShortCode = () =>
  crypto
    .randomBytes(6)
    .toString('base64url')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 8);

const formatLinkItem = (doc, baseUrl = '', productDataWarning = null) => {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return {
    id: doc._id,
    platform: doc.platform,
    shortCode: doc.shortCode,
    subId: doc.subId,
    shopId: doc.shopId,
    itemId: doc.itemId,
    productTitle: doc.productTitle,
    productImage: doc.productImage || null,
    shopName: doc.shopName || null,
    price: doc.price || 0,
    commission: doc.commission || 0,
    estimatedCashback: doc.estimatedCashback || 0,
    totalRatePercent: doc.totalRatePercent || 0,
    isXtra: Boolean(doc.isXtra),
    sales: doc.sales || 0,
    rating: doc.rating || null,
    originalUrl: doc.originalUrl,
    cleanProductUrl: doc.cleanProductUrl,
    affiliateUrl: doc.affiliateUrl,
    trackingUrl: cleanBase ? `${cleanBase}/r/${doc.shortCode}` : `/r/${doc.shortCode}`,
    clickCount: doc.clickCount,
    productDataWarning,
    createdAt: doc.createdAt,
  };
};

export const previewShopeeLink = async (rawInput) => {
  const resolved = await resolveShopeeProduct(rawInput);
  const { product, warning } = await fetchShopeeProductData(resolved.itemId);

  return {
    platform: 'shopee',
    shopId: resolved.shopId,
    itemId: resolved.itemId,
    cleanProductUrl: resolved.cleanProductUrl,
    productTitle:
      product?.productTitle || resolved.slugTitle || `Sản phẩm Shopee #${resolved.itemId}`,
    productImage: product?.productImage || null,
    shopName: product?.shopName || null,
    price: product?.price || 0,
    commission: product?.commission || 0,
    estimatedCashback: product?.estimatedCashback || 0,
    totalRatePercent: product?.totalRatePercent || 0,
    isXtra: Boolean(product?.isXtra),
    sales: product?.sales || 0,
    rating: product?.rating || null,
    productDataWarning: warning,
  };
};

export const convertShopeeLink = async (user, rawInput, baseUrl) => {
  const affiliateId = (process.env.SHOPEE_AFFILIATE_ID || '').trim();
  if (!affiliateId) {
    throw new ApiError(500, 'Hệ thống chưa cấu hình SHOPEE_AFFILIATE_ID');
  }

  const resolved = await resolveShopeeProduct(rawInput);
  const { product, warning } = await fetchShopeeProductData(resolved.itemId);

  // subId chỉ gồm chữ & số (a-z, A-Z, 0-9) theo đúng yêu cầu Shopee Sub_id
  const subId = String(user._id).replace(/[^a-zA-Z0-9]/g, '');

  const affiliateUrl = buildShopeeAffiliateUrl({
    shopId: resolved.shopId,
    itemId: resolved.itemId,
    affiliateId,
    subId,
  });

  const resolvedTitle =
    product?.productTitle || resolved.slugTitle || `Sản phẩm Shopee #${resolved.itemId}`;

  const existing = await AffiliateLink.findOne({
    userId: user._id,
    platform: 'shopee',
    shopId: resolved.shopId,
    itemId: resolved.itemId,
  });

  if (existing) {
    existing.affiliateUrl = affiliateUrl;
    if (product) {
      existing.productTitle = product.productTitle;
      existing.productImage = product.productImage;
      existing.shopName = product.shopName;
      existing.price = product.price;
      existing.commission = product.commission;
      existing.estimatedCashback = product.estimatedCashback;
      existing.totalRatePercent = product.totalRatePercent;
      existing.isXtra = product.isXtra;
      existing.sales = product.sales;
      existing.rating = product.rating;
    } else if (resolved.slugTitle && existing.productTitle.startsWith('Sản phẩm Shopee #')) {
      existing.productTitle = resolved.slugTitle;
    }
    await existing.save();
    return formatLinkItem(existing, baseUrl, warning);
  }

  let shortCode = generateShortCode();
  for (let i = 0; i < 5; i += 1) {
    const taken = await AffiliateLink.exists({ shortCode });
    if (!taken) break;
    shortCode = generateShortCode();
  }

  const created = await AffiliateLink.create({
    userId: user._id,
    platform: 'shopee',
    shortCode,
    subId,
    shopId: resolved.shopId,
    itemId: resolved.itemId,
    productTitle: resolvedTitle,
    productImage: product?.productImage || null,
    shopName: product?.shopName || null,
    price: product?.price || 0,
    commission: product?.commission || 0,
    estimatedCashback: product?.estimatedCashback || 0,
    totalRatePercent: product?.totalRatePercent || 0,
    isXtra: Boolean(product?.isXtra),
    sales: product?.sales || 0,
    rating: product?.rating || null,
    originalUrl: resolved.originalUrl,
    cleanProductUrl: resolved.cleanProductUrl,
    affiliateUrl,
  });

  return formatLinkItem(created, baseUrl, warning);
};

export const listUserConvertedLinks = async (userId, limit = 10, baseUrl = '') => {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 30);
  const docs = await AffiliateLink.find({ userId })
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean();

  return docs.map((doc) => formatLinkItem(doc, baseUrl));
};

export const resolveShortCodeForRedirect = async (shortCode) => {
  const doc = await AffiliateLink.findOneAndUpdate(
    { shortCode },
    { $inc: { clickCount: 1 } },
    { new: true }
  );

  if (!doc) {
    throw new ApiError(404, 'Liên kết hoàn tiền không tồn tại hoặc đã hết hạn');
  }

  return doc;
};

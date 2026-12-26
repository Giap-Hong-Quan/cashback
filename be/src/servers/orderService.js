import mongoose from 'mongoose';
import ApiError from '../exceptions/ApiError.js';
import Order from '../models/orderModel.js';
import AffiliateLink from '../models/affiliateLinkModel.js';
import User from '../models/userModel.js';
import Logger from '../utils/logging.js';
import { createNotification } from './notificationService.js';
import {
  creditWallet,
  debitWallet,
  runInOptionalTransaction,
} from './walletService.js';

const ADDLIVETAG_CONVERSIONS_URL = 'https://addlivetag.com/api/v1/conversions.php';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const mapOrderToTransactionRow = (o) => ({
  id: String(o._id),
  recordType: 'ORDER',
  code: o.externalOrderId,
  platform: o.platform,
  productName: o.productName,
  productImage: o.productImage || null,
  shopName: o.shopName || null,
  itemId: o.externalItemId || null,
  buyUrl: null,
  orderAmount: o.orderAmount || 0,
  platformCommission: o.platformCommission || 0,
  cashbackAmount: o.cashbackAmount || 0,
  isEstimated: o.cashbackStatus === 'PENDING',
  platformStatus: o.platformStatus,
  displayStatus:
    o.cashbackStatus === 'CREDITED' ? 'APPROVED' : o.cashbackStatus,
  cashbackStatus: o.cashbackStatus,
  rejectReason: o.rejectReason || null,
  occurredAt: o.orderedAt || o.createdAt,
  completedAt: o.completedAt || null,
  creditedAt: o.creditedAt || null,
});

const mapLinkToWaitingRow = (l) => ({
  id: String(l._id),
  recordType: 'WAITING_LINK',
  code: `SHP${String(l.shortCode || '').toUpperCase()}`,
  platform: l.platform || 'shopee',
  productName: l.productTitle,
  productImage: l.productImage || null,
  shopName: l.shopName || null,
  itemId: l.itemId || null,
  buyUrl: l.affiliateUrl,
  orderAmount: l.price || 0,
  platformCommission: l.commission || 0,
  cashbackAmount: l.estimatedCashback || 0,
  isEstimated: true,
  platformStatus: null,
  displayStatus: 'WAITING_RECORD',
  cashbackStatus: 'WAITING_RECORD',
  rejectReason: null,
  occurredAt: l.createdAt,
  completedAt: null,
  creditedAt: null,
});

/**
 * Lấy danh sách Lịch sử giao dịch gộp:
 * - Tab WAITING_RECORD ("Chờ sàn ghi nhận"): đọc từ AffiliateLink chưa khớp đơn thật.
 * - Các tab PENDING / APPROVED / REJECTED / CLAWBACK: đọc từ Order thật.
 * - Tab ALL: gộp cả 2 theo thời gian mới nhất.
 */
export const listUserTransactions = async (userId, query) => {
  const { tab = 'ALL', platform, search, page = 1, limit = 20 } = query;
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const orderBaseFilter = { userId: userObjectId };
  const linkBaseFilter = { userId: userObjectId };

  if (platform) {
    orderBaseFilter.platform = platform;
    linkBaseFilter.platform = platform;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    orderBaseFilter.$or = [
      { productName: regex },
      { externalOrderId: regex },
      { shopName: regex },
    ];
    linkBaseFilter.$or = [
      { productTitle: regex },
      { shortCode: regex },
      { itemId: regex },
      { shopName: regex },
    ];
  }

  const [allOrders, allLinks] = await Promise.all([
    Order.find(orderBaseFilter).sort({ orderedAt: -1 }).lean(),
    AffiliateLink.find(linkBaseFilter).sort({ createdAt: -1 }).lean(),
  ]);

  // Loại các link đã được khớp vào 1 Order thật để không hiện trùng 2 dòng
  const matchedLinkIds = new Set(
    allOrders
      .map((o) => (o.affiliateLinkId ? String(o.affiliateLinkId) : null))
      .filter(Boolean)
  );
  const waitingLinks = allLinks.filter((l) => !matchedLinkIds.has(String(l._id)));

  const orderRows = allOrders.map(mapOrderToTransactionRow);
  const waitingRows = waitingLinks.map(mapLinkToWaitingRow);

  const counts = {
    all: orderRows.length + waitingRows.length,
    waitingRecord: waitingRows.length,
    pending: 0,
    approved: 0,
    rejected: 0,
    clawback: 0,
  };

  for (const row of orderRows) {
    if (row.displayStatus === 'PENDING') counts.pending += 1;
    else if (row.displayStatus === 'APPROVED') counts.approved += 1;
    else if (row.displayStatus === 'REJECTED') counts.rejected += 1;
    else if (row.displayStatus === 'CLAWBACK') counts.clawback += 1;
  }

  let filtered = [];
  if (tab === 'WAITING_RECORD') {
    filtered = waitingRows;
  } else if (tab === 'ALL') {
    filtered = [...orderRows, ...waitingRows].sort(
      (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
    );
  } else {
    filtered = orderRows.filter((row) => row.displayStatus === tab);
  }

  const total = filtered.length;
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return {
    items,
    counts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

/**
 * Chuẩn hóa trạng thái trả về từ Shopee / Addlivetag sang trạng thái chuẩn của hệ thống.
 */
export const mapExternalShopeeStatus = (rawStatus) => {
  const s = String(rawStatus || '').trim().toUpperCase();

  if (['COMPLETED', 'APPROVED', 'CONFIRMED', 'VALID', 'ĐÃ HOÀN THÀNH', 'HOÀN THÀNH'].includes(s)) {
    return { platformStatus: 'COMPLETED', targetCashbackStatus: 'APPROVED' };
  }
  if (['CANCELLED', 'CANCELED', 'INVALID', 'REJECTED', 'ĐÃ HỦY', 'KHÔNG HỢP LỆ'].includes(s)) {
    return { platformStatus: 'CANCELLED', targetCashbackStatus: 'REJECTED' };
  }
  if (['RETURNED', 'REFUNDED', 'HOÀN TRẢ', 'TRẢ HÀNG'].includes(s)) {
    return { platformStatus: 'RETURNED', targetCashbackStatus: 'REJECTED' };
  }
  return { platformStatus: 'PENDING', targetCashbackStatus: 'PENDING' };
};

/**
 * Upsert 1 đơn hàng đồng bộ từ nguồn ngoài (idempotent theo platform + externalOrderId).
 * Lưu ý: Nếu đơn đã CREDITED mà sàn báo hủy/hoàn trả sau đó -> chuyển sang CLAWBACK (Đã thu hồi).
 */
export const upsertSyncedOrder = async (payload) => {
  const {
    userId,
    subId,
    platform = 'shopee',
    externalOrderId,
    externalItemId = null,
    shopId = null,
    shopName = '',
    productName,
    productImage = null,
    quantity = 1,
    orderAmount = 0,
    platformCommission = 0,
    rawStatus = 'PENDING',
    orderedAt = new Date(),
    syncSource = 'addlivetag',
    rawPayload = null,
  } = payload;

  const shareRate = Number(process.env.CASHBACK_SHARE_RATE) || 0.5;
  const cashbackAmount = Math.floor((Number(platformCommission) || 0) * shareRate);
  const { platformStatus, targetCashbackStatus } = mapExternalShopeeStatus(rawStatus);

  // Thử tìm AffiliateLink tương ứng để liên kết (gỡ khỏi tab "Chờ sàn ghi nhận")
  let affiliateLinkId = null;
  if (externalItemId) {
    const matchedLink = await AffiliateLink.findOne({
      userId,
      platform,
      itemId: String(externalItemId),
    })
      .sort({ createdAt: -1 })
      .select('_id')
      .lean();
    if (matchedLink) affiliateLinkId = matchedLink._id;
  }

  const existing = await Order.findOne({ platform, externalOrderId });

  if (!existing) {
    const shouldAutoCredit = targetCashbackStatus === 'APPROVED' && cashbackAmount > 0;
    const finalStatus = shouldAutoCredit ? 'CREDITED' : targetCashbackStatus;

    const created = await runInOptionalTransaction(async (session) => {
      const [doc] = await Order.create(
        [
          {
            userId,
            affiliateLinkId,
            platform,
            externalOrderId,
            subId,
            externalItemId,
            shopId,
            shopName,
            productName: productName || `Đơn hàng Shopee #${externalOrderId}`,
            productImage,
            quantity,
            orderAmount,
            platformCommission,
            cashbackAmount: targetCashbackStatus === 'REJECTED' ? 0 : cashbackAmount,
            userShareRate: shareRate,
            platformStatus,
            cashbackStatus: finalStatus,
            syncSource,
            orderedAt,
            completedAt: platformStatus === 'COMPLETED' ? new Date() : null,
            creditedAt: shouldAutoCredit ? new Date() : null,
            rawPayload,
          },
        ],
        session ? { session } : undefined
      );

      if (shouldAutoCredit) {
        await creditWallet({
          userId,
          amount: cashbackAmount,
          type: 'CASHBACK_CREDIT',
          referenceType: 'ORDER',
          referenceId: String(doc._id),
          description: `Hoàn tiền đơn Shopee #${externalOrderId}`,
          incrementTotalEarned: true,
          session,
        });
      }

      return doc;
    });

    await createNotification({
      userId,
      type: 'ORDER',
      title: shouldAutoCredit
        ? `Đã cộng +${created.cashbackAmount.toLocaleString('vi-VN')}đ đơn Shopee #${externalOrderId}`
        : `Đơn Shopee #${externalOrderId} đã được ghi nhận`,
      message: shouldAutoCredit
        ? `${created.productName} • Tiền hoàn đã cộng vào Số dư khả dụng.`
        : `${created.productName} • Hoàn dự kiến +${created.cashbackAmount.toLocaleString('vi-VN')}đ.`,
      link: shouldAutoCredit ? '/wallet' : '/orders',
    });
    return { action: 'created', order: created };
  }

  const prevStatus = existing.cashbackStatus;
  const prevCashbackAmount = existing.cashbackAmount || 0;
  // Không hạ cấp đơn đã CREDITED xuống PENDING/APPROVED; nếu sàn hủy sau khi đã cộng tiền -> CLAWBACK
  let nextCashbackStatus = existing.cashbackStatus;
  if (existing.cashbackStatus === 'CREDITED') {
    if (targetCashbackStatus === 'REJECTED') {
      nextCashbackStatus = 'CLAWBACK';
    }
  } else {
    nextCashbackStatus = targetCashbackStatus;
  }

  const shouldCreditNow =
    prevStatus !== 'CREDITED' &&
    nextCashbackStatus === 'APPROVED' &&
    cashbackAmount > 0;
  if (shouldCreditNow) {
    nextCashbackStatus = 'CREDITED';
  }

  const shouldClawbackNow =
    prevStatus === 'CREDITED' &&
    nextCashbackStatus === 'CLAWBACK' &&
    prevCashbackAmount > 0;

  await runInOptionalTransaction(async (session) => {
    existing.platformStatus = platformStatus;
    existing.cashbackStatus = nextCashbackStatus;
    existing.orderAmount = orderAmount;
    existing.platformCommission = platformCommission;
    existing.cashbackAmount =
      nextCashbackStatus === 'REJECTED' || nextCashbackStatus === 'CLAWBACK'
        ? 0
        : cashbackAmount;
    if (affiliateLinkId && !existing.affiliateLinkId) {
      existing.affiliateLinkId = affiliateLinkId;
    }
    if (platformStatus === 'COMPLETED' && !existing.completedAt) {
      existing.completedAt = new Date();
    }
    if (shouldCreditNow && !existing.creditedAt) {
      existing.creditedAt = new Date();
    }
    existing.rawPayload = rawPayload;
    await existing.save(session ? { session } : undefined);

    if (shouldCreditNow) {
      await creditWallet({
        userId: existing.userId,
        amount: cashbackAmount,
        type: 'CASHBACK_CREDIT',
        referenceType: 'ORDER',
        referenceId: String(existing._id),
        description: `Hoàn tiền đơn Shopee #${externalOrderId}`,
        incrementTotalEarned: true,
        session,
      });
    }

    if (shouldClawbackNow) {
      try {
        await debitWallet({
          userId: existing.userId,
          amount: prevCashbackAmount,
          type: 'CASHBACK_CLAWBACK',
          referenceType: 'ORDER',
          referenceId: String(existing._id),
          description: `Thu hồi hoàn tiền đơn Shopee #${externalOrderId} bị hủy/hoàn trả`,
          session,
        });
      } catch (err) {
        Logger.warn(
          `Clawback order #${externalOrderId} không đủ số dư ví để trừ tự động (${prevCashbackAmount}đ): ${err.message}`
        );
      }
    }
  });

  if (prevStatus !== nextCashbackStatus) {
    const statusTextMap = {
      CREDITED: `Đã cộng +${existing.cashbackAmount.toLocaleString('vi-VN')}đ đơn Shopee #${externalOrderId}`,
      APPROVED: `Đơn #${externalOrderId} đã được duyệt (+${existing.cashbackAmount.toLocaleString('vi-VN')}đ)`,
      REJECTED: `Đơn #${externalOrderId} bị từ chối/hủy (0đ hoàn tiền)`,
      CLAWBACK: `Đơn #${externalOrderId} bị thu hồi hoàn tiền do hoàn trả hàng`,
    };
    const title = statusTextMap[nextCashbackStatus];
    if (title) {
      await createNotification({
        userId: existing.userId,
        type: 'ORDER',
        title,
        message: existing.productName,
        link: nextCashbackStatus === 'CREDITED' ? '/wallet' : '/orders',
      });
    }
  }

  return { action: 'updated', order: existing };
};

const parseExternalDate = (val) => {
  if (!val) return new Date();
  if (typeof val === 'number') {
    return new Date(val < 1e12 ? val * 1000 : val);
  }
  const asNum = Number(val);
  if (Number.isFinite(asNum) && /^\d+$/.test(String(val).trim())) {
    return new Date(asNum < 1e12 ? asNum * 1000 : asNum);
  }
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? new Date() : d;
};

/**
 * Kéo đơn hàng từ Addlivetag Conversion Report API (conversions.php) và đồng bộ vào DB.
 */
export const syncOrdersFromAddlivetag = async ({ from, to, accountId } = {}) => {
  const apiKey = (
    process.env.ADDLIVETAG_CONVERSION_API_KEY ||
    process.env.ADDLIVETAG_API_KEY ||
    ''
  ).trim();

  if (!apiKey) {
    throw new ApiError(
      400,
      'Chưa cấu hình ADDLIVETAG_CONVERSION_API_KEY (hoặc ADDLIVETAG_API_KEY) trong be/.env'
    );
  }

  const params = new URLSearchParams({
    type: 'items',
    source: 'shopee',
    page: '1',
    page_size: '50',
    format: 'json',
  });
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  if (accountId || process.env.ADDLIVETAG_ACCOUNT_ID) {
    params.set('account_id', accountId || process.env.ADDLIVETAG_ACCOUNT_ID);
  }

  const res = await fetch(`${ADDLIVETAG_CONVERSIONS_URL}?${params.toString()}`, {
    method: 'GET',
    headers: {
      'X-API-Key': apiKey,
      Accept: 'application/json',
    },
  });

  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.ok === false) {
    const msg = json?.message || `Addlivetag conversions.php trả HTTP ${res.status}`;
    throw new ApiError(502, msg);
  }

  const rows = Array.isArray(json.data) ? json.data : [];
  const stats = { fetched: rows.length, created: 0, updated: 0, skipped: 0 };

  for (const row of rows) {
    const rawSubId = String(row.sub_id1 || row.sub_id || '').split('-')[0].trim();
    if (!mongoose.Types.ObjectId.isValid(rawSubId)) {
      stats.skipped += 1;
      continue;
    }

    const userExists = await User.exists({ _id: rawSubId });
    if (!userExists) {
      stats.skipped += 1;
      continue;
    }

    const externalOrderId = String(row.order_id || row.checkout_id || row.conversion_id || '').trim();
    if (!externalOrderId) {
      stats.skipped += 1;
      continue;
    }

    try {
      const result = await upsertSyncedOrder({
        userId: rawSubId,
        subId: rawSubId,
        platform: 'shopee',
        externalOrderId,
        externalItemId: row.item_id ? String(row.item_id) : null,
        shopId: row.shop_id ? String(row.shop_id) : null,
        shopName: row.shop_name || '',
        productName: row.item_name || row.product_name || `Đơn hàng #${externalOrderId}`,
        productImage: row.image_url || row.item_image || null,
        quantity: Number(row.qty || row.quantity || 1),
        orderAmount: Number(row.gmv || row.order_amount || row.actual_amount || 0),
        platformCommission: Number(
          row.net_commission ??
            row.actual_commission ??
            row.estimated_total_commission ??
            row.commission ??
            0
        ),
        rawStatus: row.status || row.order_status || 'PENDING',
        orderedAt: parseExternalDate(row.purchase_time || row.order_time),
        syncSource: 'addlivetag',
        rawPayload: row,
      });

      if (result.action === 'created') stats.created += 1;
      else stats.updated += 1;
    } catch (err) {
      Logger.warn(`Sync order ${externalOrderId} skipped: ${err.message}`);
      stats.skipped += 1;
    }
  }

  return stats;
};

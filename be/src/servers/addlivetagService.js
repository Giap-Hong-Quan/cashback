import Logger from '../utils/logging.js';

const ADDLIVETAG_PRODUCT_ENDPOINT =
  'https://data.addlivetag.com/product-data/product-data.php';

/**
 * Lấy thông tin sản phẩm & hoa hồng Shopee từ Addlivetag Product Data API theo item_id.
 * Luôn xử lý lỗi an toàn (không làm hỏng luồng tạo link an_redir nếu API ngoài lỗi/hết hạn key).
 */
export const fetchShopeeProductData = async (itemId) => {
  const apiKey = (process.env.ADDLIVETAG_API_KEY || '').trim();
  if (!apiKey) {
    return {
      product: null,
      warning: 'Chưa cấu hình ADDLIVETAG_API_KEY trong be/.env',
    };
  }

  const shareRate = Number(process.env.CASHBACK_SHARE_RATE) || 0.5;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const url = `${ADDLIVETAG_PRODUCT_ENDPOINT}?item_id=${encodeURIComponent(itemId)}`;
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'X-API-Key': apiKey,
        Accept: 'application/json',
      },
    });

    const json = await res.json().catch(() => null);

    if (!res.ok || !json || json.status !== 'success' || !json.productInfo) {
      const errMsg =
        json?.apiKeyNotice?.message ||
        json?.message ||
        `Không lấy được chi tiết sản phẩm (HTTP ${res.status})`;
      Logger.warn(`Addlivetag product-data warning (item ${itemId}): ${errMsg}`);
      return {
        product: null,
        warning: errMsg,
      };
    }

    const info = json.productInfo;
    if (!info.productName) {
      return {
        product: null,
        warning: json.warning || 'Chưa tìm thấy thông tin chi tiết của sản phẩm này',
      };
    }

    const price = Math.floor(Number(info.price) || 0);
    const commission = Math.floor(Number(info.commission) || 0);
    const estimatedCashback = Math.floor(commission * shareRate);

    return {
      product: {
        productTitle: String(info.productName).trim(),
        productImage: info.imageUrl || null,
        shopName: info.shopName || null,
        price,
        commission,
        estimatedCashback,
        totalRatePercent: Number(info.totalRatePercent) || 0,
        sellerRatePercent: Number(info.sellerRatePercent) || 0,
        shopeeRatePercent: Number(info.shopeeRatePercent) || 0,
        isXtra: Boolean(info.isXtra),
        isCapped: Boolean(info.isCapped),
        sales: Number(info.sales) || 0,
        rating: info.rating ? String(info.rating) : null,
        catName: info.catName || null,
        dataSource: info.dataSource || null,
      },
      warning: null,
    };
  } catch (err) {
    Logger.warn(`Addlivetag product-data error (item ${itemId}): ${err.message}`);
    return {
      product: null,
      warning: 'Không thể kết nối tới dịch vụ tra cứu thông tin sản phẩm',
    };
  } finally {
    clearTimeout(timer);
  }
};

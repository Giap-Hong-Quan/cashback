import ApiError from '../exceptions/ApiError.js';

const SHOPEE_ALLOWED_DOMAINS = [
  'shopee.vn',
  's.shopee.vn',
  'shp.ee',
  'vn.shp.ee',
  'shope.ee',
];

const isAllowedShopeeHost = (hostname) => {
  const host = hostname.toLowerCase();
  return SHOPEE_ALLOWED_DOMAINS.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
};

// Tách URL đầu tiên nếu người dùng dán cả đoạn text chia sẻ từ app Shopee
export const extractFirstUrl = (rawText) => {
  const match = String(rawText || '').match(/https?:\/\/[^\s"'<>]+/i);
  return match ? match[0].trim() : String(rawText || '').trim();
};

const parseIdsFromPath = (urlObj) => {
  // Nếu là link an_redir?origin_link=... thì bóc từ origin_link trước
  const originParam = urlObj.searchParams.get('origin_link');
  if (originParam) {
    try {
      const inner = new URL(originParam);
      if (isAllowedShopeeHost(inner.hostname)) {
        const innerIds = parseIdsFromPath(inner);
        if (innerIds) return innerIds;
      }
    } catch {
      // ignore invalid origin_link
    }
  }

  const pathname = urlObj.pathname;
  const slugMatch = pathname.match(/\/([^/]+)-i\.(\d+)\.(\d+)/);
  if (slugMatch) {
    const rawSlug = decodeURIComponent(slugMatch[1]).replace(/[-_]+/g, ' ').trim();
    return {
      shopId: slugMatch[2],
      itemId: slugMatch[3],
      slugTitle: rawSlug.length >= 3 ? rawSlug : null,
    };
  }

  const productMatch =
    pathname.match(/-i\.(\d+)\.(\d+)/) ||
    pathname.match(/\/product\/(\d+)\/(\d+)/) ||
    pathname.match(/\/(\d+)\/(\d+)\/?$/);

  if (productMatch) {
    return {
      shopId: productMatch[1],
      itemId: productMatch[2],
      slugTitle: null,
    };
  }

  return null;
};

/**
 * Resolve link rút gọn Shopee an toàn (kiểm tra domain whitelist ở MỌI bước redirect chống SSRF).
 */
export const resolveShopeeProduct = async (rawInput, maxHops = 6) => {
  const candidate = extractFirstUrl(rawInput);

  let currentUrl;
  try {
    currentUrl = new URL(candidate);
  } catch {
    throw new ApiError(400, 'Link không hợp lệ. Vui lòng dán link sản phẩm Shopee');
  }

  for (let hop = 0; hop < maxHops; hop += 1) {
    if (currentUrl.protocol !== 'https:' && currentUrl.protocol !== 'http:') {
      throw new ApiError(400, 'Chỉ hỗ trợ đường dẫn http/https');
    }

    if (!isAllowedShopeeHost(currentUrl.hostname)) {
      throw new ApiError(
        400,
        'Hiện chỉ hỗ trợ chuyển đổi link sản phẩm Shopee (shopee.vn / s.shopee.vn / shp.ee)'
      );
    }

    const parsed = parseIdsFromPath(currentUrl);
    if (parsed) {
      return {
        ...parsed,
        originalUrl: candidate,
        resolvedUrl: currentUrl.toString(),
        cleanProductUrl: `https://shopee.vn/product/${parsed.shopId}/${parsed.itemId}`,
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
        },
      });

      const nextLocation = res.headers.get('location');
      if (!nextLocation) break;

      currentUrl = new URL(nextLocation, currentUrl);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(400, 'Không thể giải mã link rút gọn Shopee, vui lòng thử lại');
    } finally {
      clearTimeout(timer);
    }
  }

  throw new ApiError(
    400,
    'Không tìm thấy mã sản phẩm trong link. Vui lòng dán đúng link sản phẩm Shopee'
  );
};

export const buildShopeeAffiliateUrl = ({ shopId, itemId, affiliateId, subId }) => {
  const cleanProductUrl = `https://shopee.vn/product/${shopId}/${itemId}`;
  const params = new URLSearchParams({
    origin_link: cleanProductUrl,
    affiliate_id: String(affiliateId),
    sub_id: String(subId),
  });
  return `https://s.shopee.vn/an_redir?${params.toString()}`;
};

export type AffiliatePlatform = 'shopee';

export interface ProductOfferMetadata {
  platform: AffiliatePlatform;
  shopId: string;
  itemId: string;
  cleanProductUrl: string;
  productTitle: string;
  productImage: string | null;
  shopName: string | null;
  price: number;
  commission: number;
  estimatedCashback: number;
  totalRatePercent: number;
  isXtra: boolean;
  sales: number;
  rating: string | null;
  productDataWarning: string | null;
}

export interface ConvertedLinkItem extends ProductOfferMetadata {
  id: string;
  shortCode: string;
  subId: string;
  originalUrl: string;
  affiliateUrl: string;
  trackingUrl: string;
  clickCount: number;
  createdAt: string;
}

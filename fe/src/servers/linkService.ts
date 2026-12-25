import api from '../configs/axios';
import type { ApiResponse } from '../types/auth.types';
import type {
  ConvertedLinkItem,
  ProductOfferMetadata,
} from '../types/link.types';

export const linkService = {
  async previewLink(url: string) {
    const { data } = await api.post<ApiResponse<{ preview: ProductOfferMetadata }>>(
      '/links/preview',
      { url }
    );
    return data;
  },

  async convertLink(url: string) {
    const { data } = await api.post<ApiResponse<{ link: ConvertedLinkItem }>>(
      '/links/convert',
      { url }
    );
    return data;
  },

  async getMyLinks(limit = 6) {
    const { data } = await api.get<ApiResponse<{ links: ConvertedLinkItem[] }>>('/links', {
      params: { limit },
    });
    return data;
  },
};

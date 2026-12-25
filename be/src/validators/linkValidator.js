import { z } from 'zod';

export const convertLinkSchema = z.object({
  url: z
    .string({ error: 'Vui lòng dán link sản phẩm Shopee' })
    .trim()
    .min(8, 'Link sản phẩm quá ngắn')
    .max(2048, 'Link sản phẩm quá dài'),
});

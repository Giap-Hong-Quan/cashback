import { z } from 'zod';

export const listOrdersQuerySchema = z.object({
  tab: z
    .enum(['ALL', 'WAITING_RECORD', 'PENDING', 'APPROVED', 'REJECTED', 'CLAWBACK'])
    .default('ALL'),
  platform: z.enum(['shopee', 'shopee_food', 'tiktok_shop', 'lazada']).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const syncAddlivetagSchema = z.object({
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày bắt đầu phải có định dạng YYYY-MM-DD')
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày kết thúc phải có định dạng YYYY-MM-DD')
    .optional(),
  accountId: z.string().trim().optional(),
});

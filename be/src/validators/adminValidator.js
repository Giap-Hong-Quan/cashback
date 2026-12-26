import { z } from 'zod';

export const adminOrdersQuerySchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'CREDITED', 'REJECTED', 'CLAWBACK']).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const adminUsersQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'BANNED', 'SUSPENDED']).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const adminUpdateUserStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'BANNED', 'SUSPENDED']),
  reason: z.string().trim().max(250).optional().default(''),
});

export const adminAuditLogsQuerySchema = z.object({
  action: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

import { z } from 'zod';
import { BANK_BY_CODE } from '../constants/banks.js';

export const MIN_WITHDRAWAL_VND = 20000;
export const WITHDRAWAL_STEP_VND = 1000;

export const listTransactionsQuerySchema = z.object({
  type: z
    .enum([
      'CASHBACK_CREDIT',
      'CASHBACK_CLAWBACK',
      'WITHDRAWAL_HOLD',
      'WITHDRAWAL_REFUND',
      'REFERRAL_BONUS',
      'CHECKIN_BONUS',
      'TASK_BONUS',
      'GIFTCODE_BONUS',
      'ADMIN_ADJUSTMENT',
    ])
    .optional(),
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày bắt đầu phải có định dạng YYYY-MM-DD')
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày kết thúc phải có định dạng YYYY-MM-DD')
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createBankAccountSchema = z.object({
  bankCode: z
    .string({ error: 'Vui lòng chọn ngân hàng' })
    .trim()
    .toUpperCase()
    .refine((code) => BANK_BY_CODE.has(code), 'Mã ngân hàng không được hỗ trợ'),
  accountNumber: z
    .string({ error: 'Vui lòng nhập số tài khoản ngân hàng' })
    .trim()
    .regex(/^[0-9A-Za-z]{6,25}$/, 'Số tài khoản ngân hàng từ 6–25 ký tự số/chữ'),
  accountHolder: z
    .string({ error: 'Vui lòng nhập họ tên chủ tài khoản' })
    .trim()
    .min(2, 'Họ tên chủ tài khoản quá ngắn')
    .max(100, 'Họ tên chủ tài khoản quá dài')
    .transform((v) => v.toUpperCase()),
  isDefault: z.boolean().optional(),
});

export const createWithdrawalSchema = z.object({
  amount: z.coerce
    .number({ error: 'Vui lòng nhập số tiền cần rút' })
    .int('Số tiền rút phải là số nguyên VNĐ')
    .min(MIN_WITHDRAWAL_VND, `Số tiền rút tối thiểu là ${MIN_WITHDRAWAL_VND.toLocaleString('vi-VN')}đ`)
    .refine(
      (v) => v % WITHDRAWAL_STEP_VND === 0,
      `Số tiền rút phải là bội số của ${WITHDRAWAL_STEP_VND.toLocaleString('vi-VN')}đ`
    ),
  bankCode: z
    .string({ error: 'Vui lòng chọn ngân hàng nhận tiền' })
    .trim()
    .toUpperCase()
    .refine((code) => BANK_BY_CODE.has(code), 'Mã ngân hàng không được hỗ trợ'),
  accountNumber: z
    .string({ error: 'Vui lòng nhập số tài khoản ngân hàng' })
    .trim()
    .regex(/^[0-9A-Za-z]{6,25}$/, 'Số tài khoản ngân hàng từ 6–25 ký tự số/chữ'),
  accountHolder: z
    .string({ error: 'Vui lòng nhập họ tên chủ tài khoản' })
    .trim()
    .min(2, 'Họ tên chủ tài khoản quá ngắn')
    .max(100, 'Họ tên chủ tài khoản quá dài')
    .transform((v) => v.toUpperCase()),
  saveBankAccount: z.boolean().optional().default(false),
});

export const listWithdrawalsQuerySchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'PAID', 'REJECTED', 'CANCELLED']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const adminRejectWithdrawalSchema = z.object({
  reason: z
    .string({ error: 'Vui lòng nhập lý do từ chối' })
    .trim()
    .min(3, 'Lý do từ chối tối thiểu 3 ký tự')
    .max(250, 'Lý do từ chối quá dài'),
});

export const adminAdjustBalanceSchema = z.object({
  amount: z.coerce
    .number({ error: 'Vui lòng nhập số tiền điều chỉnh' })
    .int('Số tiền điều chỉnh phải là số nguyên VNĐ')
    .refine((v) => v !== 0, 'Số tiền điều chỉnh phải khác 0'),
  reason: z
    .string({ error: 'Vui lòng nhập lý do điều chỉnh số dư' })
    .trim()
    .min(3, 'Lý do tối thiểu 3 ký tự')
    .max(250, 'Lý do quá dài'),
});

import { z } from 'zod';

const vnPhoneRegex = /^(0|\+84|84)(3|5|7|8|9)[0-9]{8}$/;

export const registerSchema = z
  .object({
    email: z.string().trim().email('Email không hợp lệ').optional(),
    phone: z
      .string()
      .trim()
      .regex(vnPhoneRegex, 'Số điện thoại Việt Nam không hợp lệ')
      .optional(),
    password: z
      .string({ message: 'Vui lòng nhập mật khẩu' })
      .min(8, 'Mật khẩu tối thiểu 8 ký tự')
      .max(100, 'Mật khẩu quá dài'),
    confirmPassword: z.string().optional(),
    fullName: z.string().trim().max(120, 'Họ tên quá dài').optional(),
    refCode: z.string().trim().max(20, 'Mã giới thiệu không hợp lệ').optional(),
  })
  .refine((data) => Boolean(data.email || data.phone), {
    message: 'Vui lòng nhập Email hoặc Số điện thoại để đăng ký',
  })
  .refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
  });

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(1, 'Vui lòng nhập Email hoặc Số điện thoại').optional(),
    email: z.string().trim().email('Email không hợp lệ').optional(),
    phone: z.string().trim().optional(),
    password: z.string({ message: 'Vui lòng nhập mật khẩu' }).min(1, 'Vui lòng nhập mật khẩu'),
  })
  .refine((data) => Boolean(data.identifier || data.email || data.phone), {
    message: 'Vui lòng nhập Email hoặc Số điện thoại',
  });

export const googleLoginSchema = z
  .object({
    idToken: z.string().trim().min(1).optional(),
    accessToken: z.string().trim().min(1).optional(),
    code: z.string().trim().min(1).optional(),
    redirectUri: z.string().trim().min(1).optional(),
    refCode: z.string().trim().max(20).optional(),
  })
  .refine((data) => Boolean(data.idToken || data.accessToken || data.code), {
    message: 'Thiếu idToken, accessToken hoặc code từ Google',
  });

export const refreshSchema = z.object({
  refreshToken: z.string().trim().min(1).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string({ message: 'Vui lòng nhập Email' }).trim().email('Email không hợp lệ'),
});

export const resetPasswordSchema = z
  .object({
    email: z.string({ message: 'Vui lòng nhập Email' }).trim().email('Email không hợp lệ'),
    otp: z.string({ message: 'Vui lòng nhập mã OTP' }).trim().length(6, 'Mã OTP gồm 6 chữ số'),
    newPassword: z
      .string({ message: 'Vui lòng nhập mật khẩu mới' })
      .min(8, 'Mật khẩu mới tối thiểu 8 ký tự')
      .max(100, 'Mật khẩu quá dài'),
    confirmPassword: z.string().optional(),
  })
  .refine((data) => !data.confirmPassword || data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
  });

export const verifyEmailSchema = z.object({
  email: z.string({ message: 'Vui lòng nhập Email' }).trim().email('Email không hợp lệ'),
  otp: z.string({ message: 'Vui lòng nhập mã OTP' }).trim().length(6, 'Mã OTP gồm 6 chữ số'),
});

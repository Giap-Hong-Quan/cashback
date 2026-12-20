import type { UserRole } from '../types/auth.types';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const VN_PHONE_REGEX = /^(0|\+84|84)(3|5|7|8|9)[0-9]{8}$/;

export interface PasswordStrength {
  score: number; // 0..4
  label: string;
  colorClass: string;
}

export const getPasswordStrength = (password: string): PasswordStrength => {
  if (!password) {
    return { score: 0, label: 'Tối thiểu 8 ký tự', colorClass: 'text-slate-400' };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Yếu', colorClass: 'text-rose-500' };
  if (score === 2) return { score: 2, label: 'Trung bình', colorClass: 'text-amber-600' };
  if (score === 3) return { score: 3, label: 'Khá mạnh', colorClass: 'text-blue-600' };
  return { score: 4, label: 'Mạnh', colorClass: 'text-emerald-600' };
};

export const getDefaultRedirectPath = (role?: UserRole): string => {
  return role === 'ADMIN' ? '/admin' : '/';
};

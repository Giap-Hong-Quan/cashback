import api, { API_BASE_URL } from '../configs/axios';
import type {
  ApiResponse,
  AuthSessionData,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
} from '../types/auth.types';

export const authService = {
  async register(payload: RegisterPayload) {
    const { data } = await api.post<ApiResponse<AuthSessionData>>('/auth/register', payload);
    return data;
  },

  async login(payload: LoginPayload) {
    const { data } = await api.post<ApiResponse<AuthSessionData>>('/auth/login', payload);
    return data;
  },

  async googleLogin(payload: { idToken?: string; accessToken?: string; code?: string; refCode?: string }) {
    const { data } = await api.post<ApiResponse<AuthSessionData>>('/auth/google', payload);
    return data;
  },

  getGoogleRedirectUrl(refCode?: string | null) {
    const query = refCode ? `?ref=${encodeURIComponent(refCode)}` : '';
    return `${API_BASE_URL}/auth/google${query}`;
  },

  async getMe() {
    const { data } = await api.get<ApiResponse<{ user: AuthUser }>>('/auth/me');
    return data;
  },

  async refresh() {
    const { data } = await api.post<ApiResponse<AuthSessionData>>('/auth/refresh');
    return data;
  },

  async logout() {
    const { data } = await api.post<ApiResponse<null>>('/auth/logout');
    return data;
  },

  async forgotPassword(email: string) {
    const { data } = await api.post<ApiResponse<null>>('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword(payload: ResetPasswordPayload) {
    const { data } = await api.post<ApiResponse<null>>('/auth/reset-password', payload);
    return data;
  },

  async verifyEmail(payload: VerifyEmailPayload) {
    const { data } = await api.post<ApiResponse<{ user: AuthUser }>>('/auth/verify-email', payload);
    return data;
  },

  async resendVerification() {
    const { data } = await api.post<ApiResponse<null>>('/auth/resend-verification');
    return data;
  },
};

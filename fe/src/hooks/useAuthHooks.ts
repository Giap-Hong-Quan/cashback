import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authService } from '../servers/authService';
import { authActions, authStore } from '../stores/authStore';
import { getErrorMessage } from '../configs/axios';
import type {
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
} from '../types/auth.types';

export const AUTH_QUERY_KEYS = {
  me: ['auth', 'me'] as const,
};

export const useMeQuery = (enabled = true) => {
  return useQuery({
    queryKey: AUTH_QUERY_KEYS.me,
    queryFn: async () => {
      const res = await authService.getMe();
      authActions.setUser(res.data.user);
      return res.data.user;
    },
    enabled: enabled && Boolean(authStore.state.accessToken),
    retry: false,
  });
};

export const useRegisterMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: (res) => {
      authActions.setSession(res.data.user, res.data.accessToken);
      authActions.clearPendingRefCode();
      queryClient.setQueryData(AUTH_QUERY_KEYS.me, res.data.user);
      toast.success(res.message || 'Đăng ký tài khoản thành công');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Đăng ký thất bại'));
    },
  });
};

export const useLoginMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (res) => {
      authActions.setSession(res.data.user, res.data.accessToken);
      queryClient.setQueryData(AUTH_QUERY_KEYS.me, res.data.user);
      toast.success(res.message || 'Đăng nhập thành công');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Đăng nhập thất bại'));
    },
  });
};

export const useLogoutMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      authActions.clearAuth();
      queryClient.clear();
      toast.success('Đã đăng xuất');
    },
  });
};

export const useForgotPasswordMutation = () => {
  return useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
    onSuccess: (res) => {
      toast.success(res.message || 'Đã gửi mã OTP đặt lại mật khẩu');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể gửi mã OTP'));
    },
  });
};

export const useResetPasswordMutation = () => {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => authService.resetPassword(payload),
    onSuccess: (res) => {
      authActions.clearAuth();
      toast.success(res.message || 'Đặt lại mật khẩu thành công');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Đặt lại mật khẩu thất bại'));
    },
  });
};

export const useVerifyEmailMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VerifyEmailPayload) => authService.verifyEmail(payload),
    onSuccess: (res) => {
      if (authStore.state.isAuthenticated) {
        authActions.setUser(res.data.user);
        queryClient.setQueryData(AUTH_QUERY_KEYS.me, res.data.user);
      }
      toast.success(res.message || 'Xác minh email thành công');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Xác minh email thất bại'));
    },
  });
};

export const useResendVerificationMutation = () => {
  return useMutation({
    mutationFn: () => authService.resendVerification(),
    onSuccess: (res) => {
      toast.success(res.message || 'Đã gửi lại mã OTP xác minh');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể gửi lại mã xác minh'));
    },
  });
};

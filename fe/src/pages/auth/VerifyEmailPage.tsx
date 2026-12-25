import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import AuthInput from '../../components/auth/AuthInput';
import { useResendVerificationMutation, useVerifyEmailMutation } from '../../hooks/useAuthHooks';
import { useAuth } from '../../stores/authStore';
import { EMAIL_REGEX, getDefaultRedirectPath } from '../../utils/authHelpers';

interface VerifyFormValues {
  email: string;
  otp: string;
}

const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const initialEmail =
    (location.state as { email?: string } | null)?.email || user?.email || '';

  const [cooldown, setCooldown] = useState(0);
  const verifyMutation = useVerifyEmailMutation();
  const resendMutation = useResendVerificationMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyFormValues>({
    defaultValues: {
      email: initialEmail,
      otp: '',
    },
  });

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const onSubmit = (values: VerifyFormValues) => {
    verifyMutation.mutate(
      { email: values.email.trim().toLowerCase(), otp: values.otp.trim() },
      {
        onSuccess: (res) => {
          if (isAuthenticated) {
            navigate(getDefaultRedirectPath(res.data.user.role), { replace: true });
          } else {
            navigate('/login', { replace: true });
          }
        },
      }
    );
  };

  const handleResend = () => {
    if (cooldown > 0 || !isAuthenticated) return;
    resendMutation.mutate(undefined, {
      onSuccess: () => setCooldown(60),
    });
  };

  return (
    <AuthLayout
      topRightText={isAuthenticated ? 'Vào trang quản lý?' : 'Đã xác minh?'}
      topRightActionLabel={isAuthenticated ? 'Vào Dashboard' : 'Đăng nhập'}
      topRightActionTo={isAuthenticated ? getDefaultRedirectPath(user?.role) : '/login'}
    >
      <div className="mb-6">
        <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-100 text-[#EE4D2D] grid place-items-center mb-4">
          <MailCheck className="w-5 h-5" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-1">
          Xác minh địa chỉ Email
        </h2>
        <p className="text-[13.5px] text-slate-500">
          Nhập mã OTP 6 chữ số đã được gửi tới hộp thư của bạn (có hiệu lực 10 phút).
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <AuthInput
          label="Địa chỉ Email"
          type="email"
          placeholder="email-cua-ban@gmail.com"
          error={errors.email?.message}
          {...register('email', {
            required: 'Vui lòng nhập Email',
            pattern: { value: EMAIL_REGEX, message: 'Email không hợp lệ' },
          })}
        />

        <AuthInput
          label="Mã OTP (6 chữ số)"
          type="text"
          maxLength={6}
          placeholder="123456"
          className="tracking-[0.25em] font-bold tabular-nums"
          rightLabel={
            isAuthenticated ? (
              <button
                type="button"
                disabled={cooldown > 0 || resendMutation.isPending}
                onClick={handleResend}
                className="text-xs font-semibold text-[#EE4D2D] disabled:text-slate-400 cursor-pointer"
              >
                {cooldown > 0 ? `Gửi lại (${cooldown}s)` : 'Gửi lại mã'}
              </button>
            ) : undefined
          }
          error={errors.otp?.message}
          {...register('otp', {
            required: 'Vui lòng nhập mã OTP',
            pattern: { value: /^\d{6}$/, message: 'Mã OTP gồm đúng 6 chữ số' },
          })}
        />

        <button
          type="submit"
          disabled={verifyMutation.isPending}
          className="w-full h-12 mt-2 rounded-[13px] bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-[14.5px] font-bold shadow-lg shadow-orange-500/30 hover:brightness-105 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {verifyMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {verifyMutation.isPending ? 'Đang xác minh...' : 'Xác minh Email'}
        </button>
      </form>

      {isAuthenticated && (
        <div className="mt-5 text-center">
          <Link
            to={getDefaultRedirectPath(user?.role)}
            className="text-xs font-semibold text-slate-500 hover:text-[#EE4D2D]"
          >
            Bỏ qua lúc này, vào Dashboard →
          </Link>
        </div>
      )}
    </AuthLayout>
  );
};

export default VerifyEmailPage;

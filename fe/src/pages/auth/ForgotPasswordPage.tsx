import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import AuthInput from '../../components/auth/AuthInput';
import { useForgotPasswordMutation, useResetPasswordMutation } from '../../hooks/useAuthHooks';
import { EMAIL_REGEX } from '../../utils/authHelpers';

interface Step1Values {
  email: string;
}

interface Step2Values {
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [targetEmail, setTargetEmail] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const forgotMutation = useForgotPasswordMutation();
  const resetMutation = useResetPasswordMutation();

  const step1Form = useForm<Step1Values>({ defaultValues: { email: '' } });
  const step2Form = useForm<Step2Values>({
    defaultValues: { otp: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = (values: Step1Values) => {
    const email = values.email.trim().toLowerCase();
    forgotMutation.mutate(email, {
      onSuccess: () => {
        setTargetEmail(email);
        setStep(2);
        setCooldown(60);
      },
    });
  };

  const handleResend = () => {
    if (cooldown > 0 || !targetEmail) return;
    forgotMutation.mutate(targetEmail, {
      onSuccess: () => setCooldown(60),
    });
  };

  const handleReset = (values: Step2Values) => {
    resetMutation.mutate(
      {
        email: targetEmail,
        otp: values.otp.trim(),
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      },
      {
        onSuccess: () => {
          navigate('/login', { replace: true });
        },
      }
    );
  };

  return (
    <AuthLayout
      topRightText="Nhớ mật khẩu rồi?"
      topRightActionLabel="Đăng nhập"
      topRightActionTo="/login"
    >
      <div className="mb-6">
        <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-100 text-[#EE4D2D] grid place-items-center mb-4">
          <KeyRound className="w-5 h-5" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-1">
          {step === 1 ? 'Quên mật khẩu' : 'Đặt lại mật khẩu mới'}
        </h2>
        <p className="text-[13.5px] text-slate-500">
          {step === 1
            ? 'Nhập email đã đăng ký, chúng tôi sẽ gửi mã OTP 6 chữ số.'
            : `Nhập mã OTP 6 chữ số đã gửi tới ${targetEmail}.`}
        </p>
      </div>

      {step === 1 ? (
        <form onSubmit={step1Form.handleSubmit(handleSendOtp)} noValidate>
          <AuthInput
            label="Địa chỉ Email"
            type="email"
            placeholder="email-cua-ban@gmail.com"
            icon={<Mail className="w-[17px] h-[17px]" />}
            error={step1Form.formState.errors.email?.message}
            {...step1Form.register('email', {
              required: 'Vui lòng nhập Email',
              pattern: { value: EMAIL_REGEX, message: 'Email không hợp lệ' },
            })}
          />

          <button
            type="submit"
            disabled={forgotMutation.isPending}
            className="w-full h-12 mt-2 rounded-[13px] bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-[14.5px] font-bold shadow-lg shadow-orange-500/30 hover:brightness-105 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {forgotMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            {forgotMutation.isPending ? 'Đang gửi mã OTP...' : 'Gửi mã OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={step2Form.handleSubmit(handleReset)} noValidate>
          <AuthInput
            label="Mã OTP (6 chữ số)"
            type="text"
            maxLength={6}
            placeholder="123456"
            className="tracking-[0.25em] font-bold tabular-nums"
            rightLabel={
              <button
                type="button"
                disabled={cooldown > 0 || forgotMutation.isPending}
                onClick={handleResend}
                className="text-xs font-semibold text-[#EE4D2D] disabled:text-slate-400 cursor-pointer"
              >
                {cooldown > 0 ? `Gửi lại (${cooldown}s)` : 'Gửi lại mã'}
              </button>
            }
            error={step2Form.formState.errors.otp?.message}
            {...step2Form.register('otp', {
              required: 'Vui lòng nhập mã OTP',
              pattern: { value: /^\d{6}$/, message: 'Mã OTP gồm đúng 6 chữ số' },
            })}
          />

          <AuthInput
            label="Mật khẩu mới"
            type="password"
            placeholder="Tối thiểu 8 ký tự"
            icon={<Lock className="w-[17px] h-[17px]" />}
            error={step2Form.formState.errors.newPassword?.message}
            {...step2Form.register('newPassword', {
              required: 'Vui lòng nhập mật khẩu mới',
              minLength: { value: 8, message: 'Mật khẩu tối thiểu 8 ký tự' },
            })}
          />

          <AuthInput
            label="Xác nhận mật khẩu mới"
            type="password"
            placeholder="Nhập lại mật khẩu mới"
            icon={<ShieldCheck className="w-[17px] h-[17px]" />}
            error={step2Form.formState.errors.confirmPassword?.message}
            {...step2Form.register('confirmPassword', {
              required: 'Vui lòng xác nhận mật khẩu mới',
              validate: (val) =>
                val === step2Form.watch('newPassword') || 'Mật khẩu xác nhận không khớp',
            })}
          />

          <button
            type="submit"
            disabled={resetMutation.isPending}
            className="w-full h-12 mt-2 rounded-[13px] bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-[14.5px] font-bold shadow-lg shadow-orange-500/30 hover:brightness-105 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {resetMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            {resetMutation.isPending ? 'Đang cập nhật...' : 'Xác nhận đổi mật khẩu'}
          </button>

          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full mt-3 py-2 text-xs font-semibold text-slate-500 hover:text-[#EE4D2D] cursor-pointer"
          >
            Đổi địa chỉ email khác
          </button>
        </form>
      )}

      <div className="mt-6 pt-5 border-t border-orange-100 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#EE4D2D]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Quay lại trang đăng nhập
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;

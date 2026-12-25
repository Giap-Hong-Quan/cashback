import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Lock, ShieldCheck, UserRound } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import AuthInput from '../../components/auth/AuthInput';
import GoogleButton from '../../components/auth/GoogleButton';
import { useRegisterMutation } from '../../hooks/useAuthHooks';
import {
  EMAIL_REGEX,
  VN_PHONE_REGEX,
  getDefaultRedirectPath,
} from '../../utils/authHelpers';

interface RegisterFormValues {
  identifier: string;
  password: string;
  confirmPassword: string;
}

const RegisterPage = () => {
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      identifier: '',
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = watch('password');

  const onSubmit = (values: RegisterFormValues) => {
    const raw = values.identifier.trim();
    const isEmail = EMAIL_REGEX.test(raw);

    const payload = {
      ...(isEmail ? { email: raw } : { phone: raw }),
      password: values.password,
      confirmPassword: values.confirmPassword,
    };

    registerMutation.mutate(payload, {
      onSuccess: (res) => {
        if (isEmail && res.data.user.email) {
          navigate('/verify-email', {
            replace: true,
            state: { email: res.data.user.email },
          });
        } else {
          navigate(getDefaultRedirectPath(res.data.user.role), { replace: true });
        }
      },
    });
  };

  return (
    <AuthLayout>
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Tạo tài khoản
        </h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <AuthInput
          label="Email hoặc Số điện thoại"
          type="text"
          placeholder="email@gmail.com hoặc 0912345678"
          icon={<UserRound className="w-[17px] h-[17px]" />}
          error={errors.identifier?.message}
          {...register('identifier', {
            required: 'Vui lòng nhập Email hoặc Số điện thoại',
            validate: (val) => {
              const trimmed = val.trim();
              if (EMAIL_REGEX.test(trimmed) || VN_PHONE_REGEX.test(trimmed)) {
                return true;
              }
              return 'Vui lòng nhập đúng Email hoặc Số điện thoại Việt Nam';
            },
          })}
        />

        <AuthInput
          label="Mật khẩu"
          type="password"
          placeholder="Tối thiểu 8 ký tự"
          icon={<Lock className="w-[17px] h-[17px]" />}
          error={errors.password?.message}
          {...register('password', {
            required: 'Vui lòng nhập mật khẩu',
            minLength: { value: 8, message: 'Mật khẩu tối thiểu 8 ký tự' },
          })}
        />

        <AuthInput
          label="Xác nhận mật khẩu"
          type="password"
          placeholder="Nhập lại mật khẩu trên"
          icon={<ShieldCheck className="w-[17px] h-[17px]" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Vui lòng xác nhận mật khẩu',
            validate: (val) => val === passwordValue || 'Mật khẩu xác nhận không khớp',
          })}
        />

        <button
          type="submit"
          disabled={registerMutation.isPending}
          className="w-full h-12 mt-1 rounded-[13px] bg-gradient-to-r from-[#EE4D2D] to-[#FF7337] text-white text-[14.5px] font-bold shadow-lg shadow-orange-500/30 hover:brightness-105 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {registerMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {registerMutation.isPending ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
        </button>
      </form>

      <div className="flex items-center gap-3 my-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
        <span className="flex-1 h-px bg-orange-100" />
        Hoặc tiếp tục với
        <span className="flex-1 h-px bg-orange-100" />
      </div>

      <GoogleButton />

      <p className="text-center text-xs text-slate-500 mt-5 lg:hidden">
        Đã có tài khoản?{' '}
        <Link to="/login" className="text-[#EE4D2D] font-bold hover:underline">
          Đăng nhập ngay
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;

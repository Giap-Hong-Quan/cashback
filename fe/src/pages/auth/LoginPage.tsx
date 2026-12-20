import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Lock, UserRound } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import AuthInput from '../../components/auth/AuthInput';
import GoogleButton from '../../components/auth/GoogleButton';
import { useLoginMutation } from '../../hooks/useAuthHooks';
import { getDefaultRedirectPath } from '../../utils/authHelpers';

interface LoginFormValues {
  identifier: string;
  password: string;
}

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLoginMutation();

  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(
      {
        identifier: values.identifier.trim(),
        password: values.password,
      },
      {
        onSuccess: (res) => {
          const target = from || getDefaultRedirectPath(res.data.user.role);
          navigate(target, { replace: true });
        },
      }
    );
  };

  return (
    <AuthLayout
      topRightText="Chưa có tài khoản?"
      topRightActionLabel="Đăng ký"
      topRightActionTo="/register"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-1">
          Chào mừng trở lại
        </h2>
        <p className="text-[13.5px] text-slate-500">
          Đăng nhập bằng Email hoặc Số điện thoại để quản lý ví hoàn tiền.
        </p>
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
          })}
        />

        <AuthInput
          label="Mật khẩu"
          type="password"
          placeholder="Nhập mật khẩu của bạn"
          icon={<Lock className="w-[17px] h-[17px]" />}
          rightLabel={
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              Quên mật khẩu?
            </Link>
          }
          error={errors.password?.message}
          {...register('password', {
            required: 'Vui lòng nhập mật khẩu',
          })}
        />

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="w-full h-12 mt-2 rounded-[13px] bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-[14.5px] font-bold shadow-lg shadow-indigo-500/35 hover:brightness-105 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {loginMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {loginMutation.isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <div className="flex items-center gap-3 my-5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
        <span className="flex-1 h-px bg-slate-200" />
        Hoặc tiếp tục với
        <span className="flex-1 h-px bg-slate-200" />
      </div>

      <GoogleButton />

      <p className="text-center text-xs text-slate-500 mt-5 lg:hidden">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="text-indigo-600 font-bold hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;

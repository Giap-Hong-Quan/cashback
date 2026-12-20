import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authActions } from '../../stores/authStore';
import { authService } from '../../servers/authService';
import { getErrorMessage } from '../../configs/axios';

const GoogleCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const error = searchParams.get('error');

    if (error || !accessToken) {
      toast.error('Đăng nhập Google đã bị hủy hoặc thất bại');
      navigate('/login', { replace: true });
      return;
    }

    const completeLogin = async () => {
      try {
        authActions.setAccessToken(accessToken);
        const res = await authService.getMe();
        authActions.setSession(res.data.user, accessToken);
        authActions.clearPendingRefCode();
        toast.success('Đăng nhập Google thành công');
        navigate(res.data.user.role === 'ADMIN' ? '/admin' : '/', { replace: true });
      } catch (err) {
        authActions.clearAuth();
        toast.error(getErrorMessage(err, 'Không thể xác thực tài khoản Google'));
        navigate('/login', { replace: true });
      }
    };

    void completeLogin();
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm">
      Đang hoàn tất đăng nhập Google...
    </div>
  );
};

export default GoogleCallbackPage;

import { createBrowserRouter, Link } from 'react-router-dom';
import GuestRoute from '../components/GuestRoute';
import ProtectedRoute from '../components/ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';
import GoogleCallbackPage from '../pages/auth/GoogleCallbackPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import MorePage from '../pages/more/MorePage';

const NotFoundPage = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50 text-slate-900">
    <h1 className="text-2xl font-extrabold">404 - Không tìm thấy trang</h1>
    <Link to="/" className="text-sm font-semibold text-indigo-600 hover:underline">
      Quay lại trang chủ
    </Link>
  </div>
);

const router = createBrowserRouter([
  // Mặc định / là Dashboard (không cần đăng nhập)
  {
    path: '/',
    element: <DashboardPage />,
  },
  // Trang "Khác" liệt kê tất cả các mục tính năng
  {
    path: '/more',
    element: <MorePage />,
  },
  {
    path: '/auth/google/callback',
    element: <GoogleCallbackPage />,
  },
  {
    path: '/verify-email',
    element: <VerifyEmailPage />,
  },

  // Chỉ dành cho khách chưa đăng nhập
  {
    element: <GuestRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
      {
        path: '/forgot-password',
        element: <ForgotPasswordPage />,
      },
    ],
  },

  // Khu vực yêu cầu đăng nhập (sẽ gắn thêm các trang Ví, Rút tiền, Đơn hàng... ở bước sau)
  {
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        path: '/admin',
        element: <DashboardPage />,
      },
    ],
  },

  // 404
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export default router;

import { createBrowserRouter, Link } from 'react-router-dom';
import GuestRoute from '../components/GuestRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';
import GoogleCallbackPage from '../pages/auth/GoogleCallbackPage';
import { clientRoutes } from './clientRoutes';
import { adminRoutes } from './adminRoutes';

const NotFoundPage = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#FFFAF7] text-slate-900">
    <h1 className="text-2xl font-extrabold">404 - Không tìm thấy trang</h1>
    <Link to="/" className="text-sm font-semibold text-[#EE4D2D] hover:underline">
      Quay lại trang chủ
    </Link>
  </div>
);

const router = createBrowserRouter([
  // Khu vực Client (Khách hàng)
  ...clientRoutes,

  // Auth dùng chung
  {
    path: '/auth/google/callback',
    element: <GoogleCallbackPage />,
  },
  {
    path: '/verify-email',
    element: <VerifyEmailPage />,
  },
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

  // Khu vực Admin (chỉ role ADMIN, lazy-loaded tách chunk riêng)
  ...adminRoutes,

  // 404
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export default router;

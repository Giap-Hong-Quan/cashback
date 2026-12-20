import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../stores/authStore';

const GuestRoute = () => {
  const { isInitialized, isAuthenticated, user } = useAuth();

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm">
        Đang tải...
      </div>
    );
  }

  if (isAuthenticated && user) {
    const target = user.role === 'ADMIN' ? '/admin' : '/';
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
};

export default GuestRoute;

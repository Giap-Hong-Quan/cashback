import { useEffect, type ReactNode } from 'react';
import { authActions, authStore } from '../stores/authStore';
import { authService } from '../servers/authService';

interface AuthInitializerProps {
  children: ReactNode;
}

const AuthInitializer = ({ children }: AuthInitializerProps) => {
  useEffect(() => {
    // Khôi phục phiên đăng nhập nếu đang có accessToken (hết hạn sẽ tự refresh qua interceptor)
    const initAuth = async () => {
      const token = authStore.state.accessToken;
      if (!token) {
        authActions.setInitialized();
        return;
      }

      try {
        const res = await authService.getMe();
        authActions.setUser(res.data.user);
      } catch {
        authActions.clearAuth();
      }
    };

    void initAuth();
  }, []);

  return <>{children}</>;
};

export default AuthInitializer;

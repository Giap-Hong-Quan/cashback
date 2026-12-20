import { useSyncExternalStore } from 'react';
import { Store } from '@tanstack/store';
import type { AuthUser } from '../types/auth.types';

const ACCESS_TOKEN_KEY = 'cashback_access_token';
const REF_CODE_KEY = 'cashback_ref_code';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

const initialToken =
  typeof window !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null;

export const authStore = new Store<AuthState>({
  user: null,
  accessToken: initialToken,
  isAuthenticated: false,
  isInitialized: false,
});

export const authActions = {
  setSession(user: AuthUser, accessToken: string) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    authStore.setState(() => ({
      user,
      accessToken,
      isAuthenticated: true,
      isInitialized: true,
    }));
  },

  setAccessToken(accessToken: string) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    authStore.setState((prev) => ({
      ...prev,
      accessToken,
    }));
  },

  setUser(user: AuthUser) {
    authStore.setState((prev) => ({
      ...prev,
      user,
      isAuthenticated: true,
      isInitialized: true,
    }));
  },

  setInitialized() {
    authStore.setState((prev) => ({
      ...prev,
      isInitialized: true,
    }));
  },

  clearAuth() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    authStore.setState(() => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitialized: true,
    }));
  },

  savePendingRefCode(code: string) {
    if (code.trim()) {
      localStorage.setItem(REF_CODE_KEY, code.trim().toUpperCase());
    }
  },

  getPendingRefCode(): string | null {
    return localStorage.getItem(REF_CODE_KEY);
  },

  clearPendingRefCode() {
    localStorage.removeItem(REF_CODE_KEY);
  },
};

export const useAuth = () => {
  const state = useSyncExternalStore(
    (callback) => {
      const sub = authStore.subscribe(callback);
      return () => sub.unsubscribe();
    },
    () => authStore.state
  );

  return {
    ...state,
    ...authActions,
  };
};

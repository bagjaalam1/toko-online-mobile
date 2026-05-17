import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { tokenStore } from '../api/client';
import * as authApi from '../api/auth';
import type { LoginPayload, RegisterPayload, User } from '../types';

type AuthState = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
};

type AuthActions = {
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
};

type AuthContextValue = AuthState & AuthActions;

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const USER_CACHE_KEY = 'authUser';

async function cacheUser(user: User | null): Promise<void> {
  if (user) {
    await SecureStore.setItemAsync(USER_CACHE_KEY, JSON.stringify(user));
  } else {
    await SecureStore.deleteItemAsync(USER_CACHE_KEY);
  }
}

async function readCachedUser(): Promise<User | null> {
  const raw = await SecureStore.getItemAsync(USER_CACHE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Cek session di SecureStore saat app pertama kali dibuka
  useEffect(() => {
    (async () => {
      try {
        const [token, cached] = await Promise.all([
          tokenStore.get(),
          readCachedUser(),
        ]);
        if (token && cached) {
          setUser(cached);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const result = await authApi.login(payload);
    await tokenStore.set(result.token);
    await cacheUser(result);
    setUser(result);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const result = await authApi.register(payload);
    await tokenStore.set(result.token);
    await cacheUser(result);
    setUser(result);
  }, []);

  const logout = useCallback(async () => {
    await tokenStore.clear();
    await cacheUser(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

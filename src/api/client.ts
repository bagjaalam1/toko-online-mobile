import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

// Backend yang sudah deploy di Railway
export const API_BASE_URL = 'https://toko-online-mern-v2-production.up.railway.app';
export const API_URL = `${API_BASE_URL}/api`;

const TOKEN_KEY = 'authToken';

export const tokenStore = {
  async get(): Promise<string | null> {
    return SecureStore.getItemAsync(TOKEN_KEY);
  },
  async set(token: string): Promise<void> {
    return SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  async clear(): Promise<void> {
    return SecureStore.deleteItemAsync(TOKEN_KEY);
  },
};

// Axios instance dengan auto-inject JWT
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await tokenStore.get();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

export type ApiError = {
  message: string;
  status?: number;
};

export function toApiError(error: unknown): ApiError {
  const axiosErr = error as AxiosError<{ message?: string; error?: string }>;
  const status = axiosErr.response?.status;
  const serverMsg =
    axiosErr.response?.data?.message ??
    axiosErr.response?.data?.error ??
    axiosErr.message;
  return {
    message: serverMsg ?? 'Terjadi kesalahan tidak diketahui',
    status,
  };
}

// Ubah path /uploads/... dari backend jadi URL lengkap
export function resolveImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/')) return `${API_BASE_URL}${path}`;
  return `${API_BASE_URL}/${path}`;
}

export default api;

import api from './client';
import type { LoginPayload, RegisterPayload, User } from '../types';

export async function login(payload: LoginPayload): Promise<User> {
  const { data } = await api.post<User>('/auth/login', payload);
  return data;
}

export async function register(payload: RegisterPayload): Promise<User> {
  const { data } = await api.post<User>('/auth/register', payload);
  return data;
}

export async function getProfile(): Promise<Omit<User, 'token'>> {
  const { data } = await api.get<Omit<User, 'token'>>('/auth/profile');
  return data;
}

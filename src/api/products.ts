import api from './client';
import type { Product } from '../types';

export async function getProducts(): Promise<Product[]> {
  const { data } = await api.get<Product[]>('/produk');
  return data;
}

export async function getProductById(id: string): Promise<Product> {
  const { data } = await api.get<Product>(`/produk/${id}`);
  return data;
}

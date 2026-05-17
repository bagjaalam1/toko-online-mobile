// Tipe data yang dipakai di seluruh app

export type Product = {
  _id: string;
  nama: string;
  harga: number;
  deskripsi: string;
  gambar: string | null;
  kategori: string;
  createdAt?: string;
  updatedAt?: string;
};

export type User = {
  _id: string;
  name: string;
  email: string;
  role?: string;
  token: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

// Daftar route untuk React Navigation
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Products: undefined;
  ProductDetail: { id: string };
  Cart: undefined;
};

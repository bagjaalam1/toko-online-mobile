# Toko Online Mobile

Aplikasi mobile untuk Toko Online MERN, dibuat dengan React Native + Expo + TypeScript.

Backend yang dipakai adalah API yang sama dengan versi web:
`https://toko-online-mern-v2-production.up.railway.app`

## Fitur

- Halaman Login dan Register dengan JWT Authentication
- Halaman Daftar Produk dengan fitur search dan pull-to-refresh
- Halaman Detail Produk dengan quantity selector
- Penyimpanan token JWT di perangkat menggunakan `expo-secure-store`
- Route protection: halaman produk hanya bisa diakses setelah login

## Menjalankan di Lokal

Pastikan Node.js (v18 atau lebih baru) sudah terinstall, lalu:

```
npm install
npx expo start
```

QR code akan muncul di terminal. Scan dengan aplikasi Expo Go di HP
(Android: dari dalam app Expo Go, iOS: pakai aplikasi Kamera bawaan).

Kalau HP dan komputer tidak satu Wi-Fi, gunakan mode tunnel:

```
npx expo start --tunnel
```

## Struktur Folder

```
src/
  api/           Axios client dan endpoint API
  components/    Komponen UI (Button, TextField)
  context/       AuthContext untuk session
  navigation/    Stack navigator dengan auth gating
  screens/       Login, Register, Products, ProductDetail
  theme/         Warna dan spacing
  types/         TypeScript types
  utils/         Helper formatter
```

# morrenOnyx

Tool mobile-first untuk menyiapkan video agar upload TikTok HD tetap tajam. UI menggunakan Pop Brutalism: border tebal, warna kontras, dan bayangan keras.

## Jalankan lokal

```bash
cp .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` ke alamat backend, misalnya `http://localhost:8080`.

## Deploy Vercel

Import repository GitHub `morrenonyx` ke Vercel sebagai Vite app. Build command: `npm run build`. Output directory: `dist`. Tambahkan environment variable:

```text
VITE_API_URL=https://<railway-service>.up.railway.app
```

Setelah deploy, masukkan domain Vercel final ke backend Railway sebagai `ALLOWED_ORIGIN`.

## Alur produk

Video dipilih melalui picker atau drag-and-drop. Browser langsung menampilkan preview dan metadata yang bisa dibaca HTML5; FPS, codec, dan audio yang tidak tersedia di browser ditandai `Perlu ffprobe`, bukan dikosongkan. Tombol `PROSES` tetap berada di alur utama. Server mengembalikan spesifikasi sumber dan output yang terverifikasi ffprobe, lalu tombol `AMBIL MP4` muncul saat selesai.

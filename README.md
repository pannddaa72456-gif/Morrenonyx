# morrenOnyx

Tool mobile-first untuk menyiapkan video agar upload TikTok HD tetap tajam. UI menggunakan Pop Brutalism: border tebal, warna kontras, dan bayangan keras.

## Jalankan lokal

```bash
cp .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` ke alamat backend, misalnya `http://localhost:8080`. Untuk build frontend sementara sebelum backend Railway tersedia, gunakan placeholder yang valid:

```text
VITE_API_URL=https://replace-after-railway.example.com
```

Placeholder hanya untuk deployment awal. Ganti dengan domain Railway asli sebelum testing upload.

## Deploy ke Vercel

Repository GitHub: [pannddaa72456-gif/Morrenonyx](https://github.com/pannddaa72456-gif/Morrenonyx).

1. Buka Vercel dan pilih **Add New > Project**.
2. Import repository `Morrenonyx` dari GitHub.
3. Vercel akan membaca `vercel.json`. Konfigurasi yang digunakan adalah `npm ci`, `npm run build`, dan output `dist`.
4. Di **Environment Variables**, tambahkan untuk Production, Preview, dan Development:

   ```text
   VITE_API_URL=https://replace-after-railway.example.com
   ```

5. Klik **Deploy**. Setelah Railway selesai dibuat, edit `VITE_API_URL` menjadi URL Railway sebenarnya, tanpa slash di akhir.
6. Setelah mengubah variable, buka **Deployments**, pilih deployment terbaru, lalu pilih **Redeploy**. Variable Vite dibaca saat build sehingga redeploy wajib dilakukan.

## Menghubungkan ke Railway

Setelah backend Railway memiliki domain, isi `VITE_API_URL`, misalnya:

```text
VITE_API_URL=https://morrenonyx-api-production.up.railway.app
```

Kemudian redeploy frontend. Di Railway, isi `ALLOWED_ORIGIN` dengan domain Vercel frontend, misalnya `https://morrenonyx.vercel.app`. Backend menerima beberapa origin jika dipisahkan koma, contohnya:

```text
ALLOWED_ORIGIN=https://morrenonyx.vercel.app,https://preview.morrenonyx.com
```

## Cara tes

1. Buka domain Vercel dari Chrome Android.
2. Tap area upload atau pilih file video dari file picker. Drag-and-drop juga tersedia pada browser yang mendukungnya.
3. Pastikan preview muncul dan kartu **SEBELUM** menampilkan nilai atau pesan `Perlu ffprobe`, bukan panel kosong.
4. Tap **PROSES**. Progress upload dan proses akan tampil.
5. Pilih metode sebelum memproses: **Remux** untuk video bersih tanpa re-encode, **Enhanced** sebagai default paling kompatibel, atau **HQ** untuk HEVC Main10/10-bit. HQ membutuhkan waktu lebih lama dan file dapat lebih besar.
6. Setelah selesai, bandingkan kartu **SEBELUM** dan **SESUDAH**. Kartu menampilkan resolusi, FPS, codec, profil, pixel format, bitrate, durasi, ukuran, dan audio. Lalu tap **AMBIL MP4**.
7. Jika backend sudah online, tes juga `https://<domain-railway>/health` dan pastikan responsnya `{ "status": "ok" }`.

## Error yang ditampilkan

Frontend menampilkan pesan jelas untuk server tidak terjangkau, CORS yang ditolak, upload terputus, file terlalu besar, file bukan video, metadata gagal dibaca, dan error dari proses server.

## Alur produk

Video dipilih melalui picker atau drag-and-drop. Browser langsung menampilkan preview dan metadata yang bisa dibaca HTML5; FPS, codec, dan audio yang tidak tersedia di browser ditandai `Perlu ffprobe`, bukan dikosongkan. Tombol `PROSES` tetap berada di alur utama. Server mengembalikan spesifikasi sumber dan output yang terverifikasi ffprobe, lalu tombol `AMBIL MP4` muncul saat selesai.

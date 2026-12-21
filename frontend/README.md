# Frontend Pariwisata

Aplikasi React + Vite untuk menampilkan data wisata dari API Tugas 3.

## Menjalankan aplikasi

1. Pastikan API berjalan di `http://localhost:3000`.
2. Salin `.env.example` menjadi `.env`.
3. Dari folder `frontend`, jalankan:

   ```sh
   npm install
   npm run dev
   ```

4. Buka `http://localhost:5173`.

Vite meneruskan permintaan `/api/*` ke backend menggunakan `BACKEND_URL`.
`VITE_API_URL` adalah base URL yang dipakai layanan API di browser.

## Rute

- `/` mengarahkan ke `/wisata`.
- `/wisata` menampilkan daftar destinasi dari `GET /tourist-sport`.
- `/wisata/:id` menampilkan detail dari `GET /tourist-sport/:id`.
- `/login` dan `/register` menangani autentikasi JWT.
- `/profil` memerlukan login dan menampilkan profil dari `GET /auth/me`.
- Rute lain menampilkan halaman tidak ditemukan.

Di daftar wisata, kota, kategori, urutan, jumlah per halaman, dan halaman
disimpan sebagai query string. Tautan yang sudah difilter dapat di-refresh atau
dibagikan; gunakan tombol Back/Forward browser untuk kembali ke filter sebelumnya.

Token disimpan di `localStorage` dan dikirim sebagai header Bearer melalui
layanan API. Respons HTTP 401 pada permintaan bertoken menghapus sesi frontend.

Pengguna dengan role `user` atau `admin` dapat menambah dan mengubah destinasi.
Tombol hapus hanya ditampilkan untuk `admin`; backend tetap memvalidasi setiap
permintaan. Form memakai field fasilitas bersarang sesuai struktur API.

## Build untuk produksi

1. Salin `.env.production.example` menjadi `.env.production`.
2. Ganti `VITE_API_URL` dengan origin backend yang benar-benar sudah di-deploy
   (tanpa garis miring di akhir). Jangan menaruh secret di variabel `VITE_*`.
3. Atur `CORS_ORIGIN` pada backend menjadi origin frontend yang di-host.
4. Jalankan `npm run build`; hasilnya ada di `dist/`. Uji hasil build lokal dengan
   `npm run preview`.

Proxy `/api` di `vite.config.js` hanya berlaku saat development. Untuk hosting
React Router, atur fallback/rewrite agar path seperti `/wisata/ID` dan `/profil`
tetap menyajikan `index.html`. Folder `dist/` dan file environment lokal
diabaikan Git.

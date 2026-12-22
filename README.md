# DIIP Inventaris Buku (Versi Localhost)

Aplikasi React + TypeScript untuk mengelola inventaris dan penjualan buku, dibuat berdasarkan screenshot dan dua file TSX referensi yang diberikan.

## Fitur yang tersedia

- Halaman login dengan tampilan dua panel seperti referensi.
- Dashboard: ringkasan stok, transaksi hari ini, total penjualan, grafik 7 hari, daftar buku, dan status transaksi.
- Buku: tambah, edit, cari, dan hapus data buku. Buku yang sudah memiliki riwayat transaksi tidak bisa dihapus agar riwayat tetap konsisten.
- Transaksi / POS: pilih buku, jumlah pembelian, nama pembeli, metode pembayaran, perhitungan total, pencatatan transaksi, dan pengurangan stok otomatis.
- Laporan: riwayat transaksi, filter tanggal, ringkasan pendapatan, dan ekspor CSV.
- Pengaturan: ubah nama toko/pengelola, batas peringatan stok, unduh backup JSON, dan pulihkan data demo.
- Penyimpanan otomatis menggunakan `localStorage` browser.
- Layout responsif untuk desktop dan layar ponsel.

## Menjalankan di komputer

1. Pastikan Node.js versi 18 atau lebih baru sudah terpasang.
2. Ekstrak ZIP project ini.
3. Buka folder `diip-inventaris-lokal` melalui VS Code.
4. Buka Terminal di VS Code, pastikan terminal berada di folder project.
5. Jalankan:

   ```bash
   npm install
   npm run dev
   ```

6. Buka alamat yang muncul di terminal, biasanya:

   `http://localhost:5173`

## Akun demo

- Email / ID: `admin@diip.unida`
- Kata sandi: `password`

## Catatan penyimpanan

Versi ini berjalan secara lokal dan tidak memerlukan Firebase atau server database. Data tersimpan pada browser/perangkat yang digunakan. Data tetap ada saat browser ditutup dan dibuka kembali, tetapi tidak otomatis tersinkron ke komputer lain atau pengguna lain. Gunakan menu **Pengaturan → Unduh Backup** untuk mencadangkan data ke file JSON.

Login pada versi ini adalah login demo sisi antarmuka, bukan autentikasi produksi. Sebelum dipakai oleh banyak pengguna atau diakses melalui internet, hubungkan aplikasi ke backend/database dan sistem autentikasi yang sesungguhnya.

## Struktur folder

```text
diip-inventaris-lokal/
├─ index.html
├─ package.json
├─ tsconfig.json
├─ tsconfig.app.json
├─ vite.config.ts
├─ README.md
└─ src/
   ├─ App.tsx
   ├─ main.tsx
   └─ styles.css
```

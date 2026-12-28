# Integrasi backend dan deployment

Pengguna mendaftar atau masuk, mengelola proyek miliknya, mengunggah karya,
dan membagikan portal yang dapat dibuka dari perangkat lain.

## Kriteria penerimaan

- Sesi login dipulihkan setelah refresh dan dihapus saat keluar.
- Area pekerja membutuhkan autentikasi. Portal klien menggunakan token proyek.
- Proyek dan file berasal dari API, dengan keadaan memuat, kosong, dan gagal.
- File asli disimpan di R2. Preview dibuat oleh backend.
- Pelunasan hanya ditetapkan webhook pembayaran terverifikasi.
- Deployment frontend dan backend diuji dengan akun dan proyek pengujian.

## Rencana

1. Konfirmasi hosting backend dan mode Midtrans.
2. Validasi input, proteksi sesi, kepemilikan file, dan status pelunasan.
3. Implementasi klien API terpusat dan tampilan autentikasi.
4. Sambungkan dashboard, pengelolaan proyek, unggah, portal, dan checkout.
5. Konfigurasi deployment, jalankan pemeriksaan, dan uji alur HTTP/browser.

## Verifikasi

Uji kredensial salah, sesi kedaluwarsa, akses proyek pengguna lain,
unggahan gagal, preview lintas perangkat, dan checkout sandbox.
Rahasia disimpan dalam konfigurasi lingkungan hosting.

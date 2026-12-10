# KunciKarya Constitution

## Core Principles

### I. Frontend Dulu, Backend Menyusul

Setiap fitur dibangun dulu di frontend dengan data mock supaya UI bisa
diverifikasi tanpa API; backend menyusul di belakang kontrak yang sama.
Alasan: umpan balik desain paling murah sebelum ada database dan deploy.

### II. Dua Dunia Terpisah (NON-NEGOTIABLE)

- Area pekerja (`/`, `/proyek/*`) TIDAK PERNAH menautkan portal klien.
- Portal klien (`/p/:token/*`) TIDAK PERNAH menampilkan data proyek lain.
- Klien tanpa akun: satu link privat adalah autentikasinya; token acak panjang
  di produksi, dan setiap endpoint portal bersifat owner-scoped ke token itu.
- Alasan: kebocoran file HD sebelum lunas adalah kegagalan produk inti.

### III. Tanpa Dependensi Baru Sebelum Benar-Benar Perlu

Frontend: stdlib React + Tailwind v4 saja. Backend: pakai yang sudah dimiliki
kerangka (HTTP client, jiff, model/query builder) sebelum menambah crate.
Setiap dependensi baru harus menyingkirkan kode, bukan menambah lapisan.
Alasan: bundle kecil, build cepat, permukaan serangan kecil.

### IV. Uang Bilangan Bulat Rupiah

Nominal uang disimpan dan dihitung sebagai integer rupiah (tanpa sen, tanpa
float), di frontend maupun backend. Potongan platform 5% (Free) / 0% (Pro)
berasal dari satu sumber aturan di tiap sisi.
Alasan: float membulatkan diam-diam dan merusak rekonsiliasi pembayaran.

### V. Status Adalah Kebenaran Tunggal

Status proyek hanya `terkunci` atau `lunas`; `lunas` HANYA boleh ditulis dari
webhook gateway pembayaran yang terverifikasi (signature + idempotent).
Tombol "Saya Sudah Bayar" adalah simulasi UI, bukan sumber kebenaran.
File HD hanya terbuka (signed URL berbatas waktu) saat proyek `lunas`.
Alasan: setiap jalur lain adalah celah melewati pembayaran.

### VI. Design Token & Aksesibilitas

Semua nilai UI lewat design token di `src/index.css` (docs/DESIGN.md);
kontras minimal WCAG AA; target sentuh 44px; ikon SVG, bukan emoji.

### VII. Verifikasi Nyata, Bukan Klaim

Suatu perubahan dianggap selesai hanya setelah dibuktikan: tes lulus, atau
jalur HTTP nyata dijalankan terhadap server dan hasilnya dibaca (termasuk
jalur tulis). Jangan laporkan sukses dari "200" tanpa memeriksa datanya.
Dokumentasi (`docs/PLAN.md`, `docs/HANDOFF.md`) disinkronkan dalam perubahan yang sama.

## Batasan Teknologi

- Frontend: React 19 + TypeScript + Vite + Tailwind CSS v4 + react-router-dom 7,
  deploy Vercel.
- Backend: Laravel Rust (crate laravel-rust 0.2), PostgreSQL (Neon
  ap-southeast-1), Cloudflare R2 untuk file, Midtrans Snap (QRIS/VA) untuk
  pembayaran. Tanpa artisan/composer.
- Repo terpisah: `kunci-karya` (frontend) dan `kuncikarya-api` (backend).
- Rahasia hanya di `.env`; jangan pernah mencetak kredensial ke chat atau log.

## Alur Kerja Pengembangan

- Spec sebelum kode untuk fitur baru: `/speckit-specify` → `/speckit-plan` →
  `/speckit-tasks` → `/speckit-implement` → `/speckit-converge`.
- Satu fitur = satu spec di `specs/`.
- Migrasi database bersifat forward-only dan dijalankan eksplisit
  (`cargo run -- migrate`), tidak otomatis saat server boot.
- Commit kecil dan bermakna; pesan commit Bahasa Indonesia yang menyebut apa
  yang berubah dan mengapa.

## Governance

Konstitusi ini mengungguli kebiasaan lain di repo. Amandemen dilakukan lewat
`/speckit-constitution`, didokumentasikan sebagai perubahan versi semantik
(MAJOR: prinsip dihapus/didefinisikan ulang; MINOR: prinsip baru; PATCH:
klarifikasi), dan direview bersama kode yang menyentuh prinsip tersebut.
Setiap PR/review wajib memeriksa kepatuhan terhadap prinsip di atas; penyimpangan
harus dijustifikasi tertulis (komentar `ponytail:` atau catatan review).

**Version**: 1.0.0 | **Ratified**: 2026-12-10 | **Last Amended**: 2026-12-10

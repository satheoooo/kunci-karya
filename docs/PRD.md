# PRD — KunciKarya

## 1. Ringkasan

KunciKarya adalah portal serah terima karya digital untuk pekerja kreatif Indonesia (fotografer, desainer, editor). Freelancer mengunggah file HD, menetapkan nominal pelunasan, lalu membagikan satu link portal ke client. Client melihat preview ber-watermark tanpa login, membayar via QRIS/VA, dan file HD terbuka otomatis begitu pembayaran terverifikasi.

Masa berlaku dokumen: MVP.

## 2. Latar Belakang

Saat ini freelancer mengirim file lewat Google Drive atau WeTransfer dan menagih manual lewat WhatsApp. Akibatnya:

1. **Drama telat bayar** — file sudah di tangan client, pembayaran belum masuk.
2. **Alur manual & kurang profesional** — screenshot WA, cek mutasi bank, kirim link Drive, diulang terus.
3. **Belum ada alat lokal** — Pixieset dan Bonsai berbayar USD dan tidak mendukung QRIS/VA.

Perubahan yang membuat ini mungkin sekarang: biaya egress Cloudflare R2 rendah, payment gateway lokal (Midtrans/Xendit) punya webhook QRIS/VA siap pakai, dan nomor WhatsApp Business API mulai terjangkau untuk bisnis kecil.

## 3. Tujuan & Hasil Utama

**Tujuan:** pastikan file HD hanya bisa diunduh setelah client melunasi.

**Key Results (SMART):**

| KR | Target |
| --- | --- |
| KR1 | Alur unggah → portal → bayar → auto-unlock berjalan end-to-end tanpa langkah manual |
| KR2 | 3 proyek demo dapat ditambah, diedit, dihapus dari dashboard dan daftar selalu sinkron |
| KR3 | Waktu freelancer untuk serah terima satu proyek turun dari ~10 menit (manual) ke < 2 menit |

## 4. Segmen Pasar

Fokus versi pertama pada dua segmen:

| Segmen | Masalah inti | Batasan |
| --- | --- | --- |
| **Freelancer desainer/fotografer lokal** | File sudah terkirim, pembayaran lama masuk | Harga harus jauh lebih murah dari tool luar negeri |
| **Studio kreatif kecil (2–5 orang)** | Butuh image profesional saat menyerahkan karya ke brand | Butuh alur revisi sebelum bayar |

Segmen yang sengaja ditunda: agensi besar, marketplace multi-vendor, dan kreator video berkas besar.

## 5. Proposisi Nilai

### Segmen 1 — Freelancer desainer/fotografer lokal

- **Siapa:** Freelancer desainer & fotografer lokal.
- **Kenapa:** Mau menyerahkan karya HD dengan pasti dibayar dulu.
- **Sebelum:** Kirim link Drive, tagih WA, cek mutasi bank satu per satu.
- **Bagaimana:** Satu link portal; file HD terkunci sampai pembayaran QRIS/VA terverifikasi.
- **Sesudah:** Pelunasan otomatis terverifikasi, file HD langsung terbuka, invoice siap.
- **Alternatif:** Google Drive + WhatsApp manual, Pixieset (USD, mahal), Bonsai (tak ada QRIS).

> **Pernyataan:** KunciKarya memastikan file HD hanya terbuka setelah client melunasi, tanpa freelancer repot mengejar tagihan.

### Segmen 2 — Studio kreatif kecil

- **Siapa:** Studio kreatif 2–5 orang.
- **Kenapa:** Butuh image profesional dan alur revisi sebelum client membayar.
- **Sebelum:** Revisi lewat chat, file final dicampur di folder Drive.
- **Bagaimana:** Portal berversi; client minta revisi di portal, freelancer unggah ulang, status tetap terkunci.
- **Sesudah:** Satu link untuk semua revisi; riwayat jelas; pembayaran rapi.
- **Alternatif:** Folder Drive bersama + chat WA, sering tertukar versi.

> **Pernyataan:** Studio kecil tampil profesional dengan satu link portal yang mengelola revisi dan pelunasan sekaligus.

## 6. Solusi

### 6.1 UX / Prototipe

Alur inti pekerja:

```
Dashboard  →  Buat Proyek  →  Bagikan Portal  →  (menunggu bayar)  →  Invoice Lunas
     ↑              ↓
     └── Edit / Hapus ──┘
```

Alur client: buka `/p/:slug` → lihat preview ber-watermark → bayar QRIS/VA → file HD + invoice terbuka.

### 6.2 Fitur Utama (MVP)

| Fitur | Keterangan |
| --- | --- |
| **Dashboard proyek** | Daftar proyek live; ringkasan pendapatan & status dihitung dari data. Tambah/hapus langsung tercermin. |
| **Buat Proyek** | Unggah file HD, nama proyek, nama client, nominal pelunasan, toggle watermark. |
| **Auto-Watermark** | Preview client di-overlay watermark; file asli tak pernah dikirim ke browser (ponytail: komposit di server saat backend jalan). |
| **Portal Client** | Link unik `/p/:slug`, tanpa login. Status terkunci/lunas tampil jelas. |
| **Edit & Hapus** | Ubah detail & kelola file; hapus proyek melalui halaman konfirmasi. |
| **Invoice** | Sisi pekerja & client, lengkap dengan potongan platform (5%) dan payout. |

### 6.3 Teknologi

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4, React Router.
- **Backend (rencana):** Laravel Rust (Rust-first) + PostgreSQL.
- **Database (rencana):** Neon Postgres.
- **Storage:** Cloudflare R2 privat (file HD) + publik (preview ber-watermark).
- **Pembayaran:** Midtrans/Xendit QRIS + VA, verifikasi via webhook.
- **State (MVP):** In-memory store reaktif via `useSyncExternalStore`; diganti API + React Query saat backend jalan.

### 6.4 Asumsi & Pertanyaan Terbuka

- **Asumsi:** Freelancer rela bayar 0% platform (Pro) atau 5% (Starter) karena nilainya kecil dibanding risiko telat bayar.
- **Asumsi:** Webhook QRIS/VA cukup andal; perlu retry dan idempotency key.
- **Pertanyaan:** Berapa toleransi client menunggu konfirmasi webhook sebelum file terbuka?
- **Pertanyaan:** Apakah watermark statis cukup, atau perlu per-client (mis. email client di watermark)?

## 7. Rilis

### Versi 1 (MVP)
- Dashboard live (tambah/hapus/edit langsung tercermin).
- Buat proyek + portal klien + invoice.
- Auto-watermark sisi klien (ponytail: komposit di server menyusul).
- Reduce motion & kontras sesuai Apple HIG.

### Setelah MVP
- Integrasi pembayaran QRIS/VA nyata + webhook.
- Penyimpanan R2 + upload file HD.
- Notifikasi WhatsApp saat pembayaran diterima.
- Wallet & payout otomatis.

### Status implementasi (per Desember 2026)

| Area | Status | Bukti di kode |
| --- | --- | --- |
| Dashboard live | Selesai (mock) | `pages/dashboard.tsx`, ringkasan dari `useProjects()` |
| Buat proyek + upload pilih file | Selesai (mock) | `pages/create-project.tsx` |
| Portal klien dari slug | Selesai (mock) | `getPortal(slug)` di `lib/mock.ts` |
| Checkout QRIS/VA | Simulasi | `pages/checkout.tsx`, QR statis |
| Auto-unlock + invoice | Simulasi | `pages/success.tsx`, unduhan `href="#"` |
| Backend, R2, webhook | Belum | Fase 3 `docs/PLAN.md` |

Catatan: yang "Selesai (mock)" adalah perilaku UI lengkap dengan data in-memory; hilang saat reload. Yang "Simulasi" tidak memverifikasi pembayaran nyata.

### Sengaja tidak dikerjakan dulu
- Watermark video.
- Branding kustom paket Pro.
- Multi-gateway selain QRIS/VA.
- Aplikasi mobile native.

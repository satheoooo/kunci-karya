# Product Requirement Document: KunciKarya

## 1. Overview
**Product:** KunciKarya — Micro-SaaS serah terima file & pelunasan otomatis untuk pekerja kreatif Indonesia.
**Target:** Freelancer/desainer/editor yang mengirim file HD ke klien dengan sistem pembayaran terproteksi sebelum unduhan.
**Masa berlaku:** MVP November 2026 (sesi UTS Kelompok 2).

## 2. Masalah (Problem)
1. **Drama telat bayar** — File sudah terkirim lewat Drive/WeTransfer, tapi pelunasan belum diterima.
2. **Alur manual & tidak profesional** — Screenshot WA, cek mutasi bank, kirim link Drive—semua manual.
3. **Celah pasar lokal** — Pixieset & Bonsai berbiaya USD, mahal bagi pasar lokal. Belum mendukung QRIS/VA lokal.

## 3. Solusi (Solution)
Satu link portal yang mengenkapsulasi:
- **Upload & set harga** — Freelancer unggah file HD, tetapkan nominal pelunasan.
- **Auto‑watermark** — Sistem mengunci file asli dan membuat preview ber-watermark.
- **Bayar tanpa login** — Klien buka link WA, review hasil, lalu bayar via QRIS/VA.
- **Auto‑unlock HD** — Pembayaran terverifikasi membuka unduh file HD dan invoice secara otomatis.

## 4. Fitur Utama (MVP)
| Fitur | Deskripsi |
|---|---|
| **Client Portal** | Link unik yang bisa diakses tanpa login. Menampilkan preview file beserta watermark. |
| **Payment Lock** | Mekanisme kunci hingga pembayaran terverifikasi via webhook QRIS/VA. |
| **Auto‑Watermark Engine** | Real‑time watermark pada preview gambar/PDF. |
| **Invoice Generation** | Invoice otomatis tergenerate saat pembayaran sukses. |
| **Wallet / Payout** | Notifikasi saldo masuk, tarik saldo ke rekening kerja. |

## 5. Alur Sistem (User Flow)
1. **Pekerja unggah** file HD & set harga → sistem membuat preview ber‑watermark + link portal.
2. **Klien terima link** via WA/Email → review preview → bayar via QRIS/VA.
3. **Webhook verifikasi** pembayaran → sistem membuka kunci file HD + invoice lunas.
4. **Klien unduh** file HD & invoice dalam satu alur.

## 6. Batasan & Non‑Goals (v1)
- ❗ Watermark video (target bulan 5‑6).
- ❗ Branding custom Pro (target bulan 5‑6).
- ❗ Integrasi multi‑gateway payment selain QRIS/VA (MVP hanya QRIS/VA).
- ❗ Aplikasi mobile native (web‑app cukup).

## 7. Teknis
- **Frontend:** Next.js 14 (App Router) + Tailwind CSS v4, Inertia‑style SPA.
- **Backend:** Laravel Rust 0.4 (Cargo) + PostgreSQL (via Supabase).
- **Storage:** Cloudflare R2 private bucket untuk file HD & preview.
- **Payment:** Midtrans/Xendit QRIS + VA + Whitelist WA API.
- **Auth:** Neon auth (oauth) untuk kebijakan organasi.
- **Reduce‑motion:** UI harus menghormati setting `prefers‑reduced‑motion` pengguna.

## 8. Kriteria Selesai
- PRD disetujui stakeholder.
- UI melakukan transisi halus, warna & tipografi sesuai Apple HIG.
- Alur pembayaran QRIS/VA berjalan dari unggah hingga auto‑unlock.
- Tidak ada file HD yang bisa dibuka sebelum pembayaran lunas.
- Tes aksesibilitas minimal WCAG AA (kontras minimum 4.5:1 untuk text).

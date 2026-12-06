# PLAN — KunciKarya

Client Portal & Payment Lock. File HD terkunci sampai klien melunasi via QRIS/VA, lalu terbuka otomatis + invoice. Referensi UI: Figma "KunciKarya" (15 frame).

## Prinsip

1. Frontend dulu (mock), backend menyusul — UI bisa diverifikasi tanpa API.
2. Dua dunia terpisah: pekerja (`/`, `/proyek/*`) tak pernah menautkan portal klien (`/p/:token/*`).
3. Tanpa dependensi baru sebelum benar-benar perlu (stdlib React + Tailwind v4 saja).
4. Semua nilai UI lewat design token (lihat docs/DESIGN.md).

## Fase 0 — Fondasi UI ✅

- [x] Scaffold Vite React-TS + Tailwind v4 + React Router.
- [x] Design token di `src/index.css` (sesuai sheet Figma).
- [x] Primitif: `logo`, `button`, `badge`, `card`/`panel`, `field`, `footer`, `preview-image`, `layout`.
- [x] 2 layout rute: `AppLayout` (pekerja) & `ClientLayout` (klien).

## Fase 1 — Halaman pekerja ✅ (data mock)

- [x] Dashboard 01: sapaan, 3 kartu ringkasan, tabel proyek + aksi per-status.
- [x] Buat proyek 02: upload file beneran (state, multi-file, hapus per item), toggle watermark, form detail; CTA disabled sampai ada file.
- [x] Bagikan portal 03: salin link + bagikan WhatsApp + ringkasan + 3 langkah.
- [x] Edit proyek 04: ubah detail + kelola file (hapus file lama, tambah file baru).
- [x] Hapus proyek 05: konfirmasi dengan ringkasan + peringatan.
- [x] Invoice pekerja 07: rincian nilai, potongan platform 5%, payout.

## Fase 2 — Halaman klien ✅ (data mock)

- [x] Portal `/p/:token`: preview SVG ber-watermark + thumbnail + ringkasan + CTA bayar.
- [x] Checkout `/p/:token/bayar`: pilih QRIS/VA, detail metode, ringkasan.
- [x] Sukses `/p/:token/sukses`: file terbuka (daftar unduh) + invoice klien.
- [x] Overlay revisi `/p/:token/revisi`: form catatan revisi tanpa login.

## Fase 3 — Backend Laravel Rust (berikutnya)

- [ ] Auth pekerja (email + password, session cookie).
- [ ] CRUD proyek + upload ke Cloudflare R2 (presigned URL, file private).
- [ ] Generate preview ber-watermark server-side (thumbnail 640px, watermark brand).
- [ ] Integrasi Midtrans/Xendit: QRIS + VA, webhook pembayaran dengan idempotency key.
- [ ] Status proyek: `terkunci → lunas`, dipicu webhook (bukan klik user).
- [ ] Signed URL unduhan HD berlaku 24 jam.
- [ ] Invoice: nomor urut, PDF, kirim email ke kedua pihak.

## Fase 4 — Produksi

- [ ] Deploy frontend Vercel; backend Railway/Render; DB PostgreSQL.
- [ ] Domain + HTTPS + rate limit portal publik.
- [ ] Paket Pro: 0% potongan; free tier 5%.

## Roadmap v1.2 — Chat pekerja ↔ klien

Inti fitur: chat teks di dalam portal, terikat satu proyek. Sesi kedaluwarsa = tidak bisa chat lagi.

- [ ] Chat **polling** (interval 3–5 detik), bukan realtime websocket — 1 tabel `messages` + 2 endpoint GET/POST. Cukup untuk kebutuhan bisnis, effort ~2–3 hari.
- [ ] Chat terikat proyek: aktif setelah klien membayar (deposit/lunas) — menutup celah bypass pembayaran di luar platform.
- [ ] Sesi kedaluwarsa otomatis: 7 hari setelah `lunas`, endpoint kirim pesan ditutup (`chat_closed_at`); history tetap bisa dibaca.
- [ ] Notifikasi ada pesan baru: email minimal (in-app badge menyusul).
- [ ] **Skip dulu** (naikkan effort tanpa nilai sekarang): lampiran file di chat, websocket realtime (Laravel Reverb/Pusher), typing indicator, read receipt.
- [ ] Risiko yang dipantau: chat jadi jalankan negosiasi di luar platform (bypass potongan) — disiplinkan lewat aturan sesi & pemicu pembayaran di atas.

## Keputusan desain alur

- Tombol "+ Buat Proyek Baru" → `/proyek/baru` (halaman 02).
- Submit buat proyek (wajib ≥1 file) → `/proyek/:id/bagikan` (halaman 03).
- Aksi baris dashboard mengikuti status: `terkunci` = Salin Link Portal + Lihat Invoice + pensil (edit); `lunas` = Lihat Invoice + hapus.
- **Revisi saat ini manual** — klien menyampaikan revisi lewat chat eksternal pekerja masing-masing (WhatsApp, Telegram, Discord, dsb.). Chat in-platform baru jadi fase v1.2 (di bawah).
- Klien tak perlu akun: satu link privat adalah autentikasinya (token acak panjang di produksi).
- Pembayaran lunas **hanya** dari webhook gateway — tombol "Saya Sudah Bayar" saat ini simulasi (ponytail).

## Cara lihat sisi klien (sekarang, mock)

Buka langsung URL portal — tidak ada tautan dari dashboard (by design). Slug = `<slugify nama>-<nomor id>`, mis. proyek "Foto Wedding Andi" → `foto-wedding-andi-4`:

```
/p/koleksi-raya            # portal klien (proyek p1, preview terkunci)
/p/koleksi-raya/bayar      # checkout QRIS/VA
/p/koleksi-raya/sukses     # lunas + unduh + invoice
/p/koleksi-raya/revisi     # form revisi
```

Dev: `npm run dev` lalu `http://localhost:5173/p/koleksi-raya`.

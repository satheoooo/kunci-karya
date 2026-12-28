# PLAN — KunciKarya

Client Portal & Payment Lock. File HD terkunci sampai klien melunasi via QRIS/VA, lalu terbuka otomatis + invoice. Referensi UI: Figma "KunciKarya" (15 frame).

> Status **hanya** ditulis di file ini. Aturan mengikat: `.specify/memory/constitution.md`. Posisi sesi terakhir: `docs/HANDOFF.md`.

## Fase 0 — Fondasi UI ✅

- [x] Konfigurasi Worker `kunci-karya` di `wrangler.jsonc` memakai aset `dist`, fallback SPA, dan blok `previews` untuk branch pengujian.
- [ ] Verifikasi URL preview Cloudflare setelah build branch berhasil. Backend online belum tersambung.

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
- [x] Invoice pekerja 07: rincian nilai, potongan platform, payout.

## Fase 2 — Halaman klien ✅ (data mock)

- [x] Portal `/p/:token`: preview ber-watermark + thumbnail + ringkasan + CTA bayar.
- [x] Checkout `/p/:token/bayar`: pilih QRIS/VA, detail metode, ringkasan.
- [x] Sukses `/p/:token/sukses`: file terbuka (daftar unduh) + invoice klien.
- [x] Overlay revisi `/p/:token/revisi`: form catatan revisi tanpa login.

## Fase 2.5 — Prototype alur menyambung ✅ (masih mock)

- [x] Fee platform satu sumber `src/lib/account.ts`: Free 5%, Pro 0% (`platformFee`/`netPayout`/`feePercent`). Ganti `plan` untuk ubah tier; dipakai di dashboard/income/invoice pekerja/buat proyek.
- [x] Persist proyek + thumbnail ke localStorage (`kk_projects_v1`/`kk_previews_v1`) — link portal `/p/:slug` bisa dibuka tab baru tanpa reset.
- [x] Preview portal pakai gambar asli yang diunggah pekerja (`src/lib/preview.ts`: canvas 480×320 ber-watermark, maks 6 file; fallback picsum untuk non-gambar).
- [x] Simulasi pelunasan lokal dihapus. Portal demo hanya untuk melihat preview.
- [x] Badge & CTA portal ikut status lunas; index file aktif diklem aman saat daftar menyusut.
- [x] Fix: URL portal ikut `window.location.origin` (bukan domain hardcode), sapaan per jam lokal, typo class settings.

## Fase 3 — Backend Laravel Rust (jalan lokal, belum deploy)

Repo `kuncikarya-api`, ter-push: `785946a` scaffold → `ea75d93` Neon → `24ea017` auth+CRUD+invoice → `cb81388` R2 → `bacd938` preview watermark → `a7d18f4` Midtrans → `667f926` portal publik.

- [x] Auth pekerja (email + password, session cookie) — handler `auth.rs` (register/login/logout/me), extractor `Authenticated<User>`.
- [x] CRUD proyek — handler `projects.rs` (index/show/store/update/destroy, owner-scoped).
- [x] Upload file endpoint — handler `project_files.rs` (index/store/destroy + presigned).
- [x] Konek DB PostgreSQL (Neon, ap-southeast-1), 6 migrasi jalan.
- [x] Upload ke Cloudflare R2 beneran (presign SigV4 sendiri di `src/r2.rs` tanpa aws-sdk-s3; kredensial dari `.env`, endpoint `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`).
- [x] Generate preview ber-watermark server-side (`src/preview.rs`, crate `image`; thumbnail 640px, watermark tiled dari `assets/watermark.png`; `POST /api/projects/:id/files/:file_id/preview`).
- [x] Signed URL unduhan HD berlaku 24 jam (`GET /api/projects/:id/files/:file_id/download`).
- [x] Invoice endpoint + webhook pembayaran bertanda tangan — `invoices.rs` (`/api/webhook/payment`, idempoten via status invoice, `terkunci → lunas`).
- [x] Integrasi Midtrans Snap (QRIS + VA) — `src/midtrans.rs` + `POST /api/projects/:id/invoice/checkout`. Butuh `MIDTRANS_SERVER_KEY` di `.env`; belum diisi di mesin dev → 503.
- [x] Portal klien publik — `handlers/portal.rs`: `GET /api/p/{token}` (proyek + invoice + preview + `download_url` hanya bila lunas), `POST /api/p/{token}/bayar`.
- [ ] Invoice: PDF + email ke kedua pihak (nomor urut sudah `INV/YYYY/MM/NNNN`).
- [ ] Rate limit endpoint portal publik.

## Fase 4 — Produksi

- [ ] Deploy backend (Railway/Render) + domain + HTTPS; frontend Vercel sudah live.
- [x] Autentikasi pekerja di localhost melalui Laravel Rust dan PostgreSQL. Daftar, login, refresh sesi, logout, dan akses portal tanpa akun sudah diuji di browser.
- [x] Masuk dan daftar lewat Google serta tautkan akun di Pengaturan → Profil. Tes lokal memakai simulasi penyedia OAuth.
- [ ] Uji persetujuan Google dengan OAuth client proyek, termasuk masuk ulang ke akun yang sudah ditautkan.
- [x] Portal token API mengambil data proyek, invoice, dan URL file dari backend. Checkout memanggil endpoint Snap dan menunggu status dari server.
- [ ] Uji pembayaran Midtrans sandbox dan file R2 melalui deployment Cloudflare.
- [ ] Sambung dashboard, pembuatan proyek dan unggah R2 ke API. Form pekerja masih membuat proyek demo di browser.
- [x] Paket Pro 0% / Free 5% di frontend (`src/lib/account.ts`); backend belum membedakan plan.

## Roadmap v1.2 — Chat pekerja ↔ klien

Masih perencanaan; spesifikasi lengkap di `specs/001-client-worker-chat/` (spec, plan, tasks).

- [ ] Chat **polling** 3–5 detik — tabel `messages` sudah dimigrasi, endpoint GET/POST belum.
- [ ] Aktif hanya setelah lunas; kirim ditutup bila `chat_closed_at` lewat (7 hari).
- [ ] Notifikasi email pesan baru.
- [ ] Skip dulu: lampiran, websocket realtime, typing indicator, read receipt.
- [ ] Risiko dipantau: chat jadi jalur negosiasi di luar platform (bypass potongan).

## Keputusan desain alur

- Tombol "+ Buat Proyek Baru" → `/proyek/baru` (halaman 02).
- Submit buat proyek (wajib ≥1 file) → `/proyek/:id/bagikan` (halaman 03).
- Aksi baris dashboard mengikuti status: `terkunci` = Salin Link Portal + Lihat Invoice + pensil (edit); `lunas` = Lihat Invoice + hapus.
- **Revisi saat ini manual** — klien menyampaikan revisi lewat chat eksternal pekerja masing-masing (WhatsApp, Telegram, Discord, dsb.). Chat in-platform baru fase v1.2.
- Klien tak perlu akun: satu link privat adalah autentikasinya (token acak panjang di produksi).
- Pembayaran lunas **hanya** dari webhook gateway.

## Cara lihat sisi klien

Portal demo `/p/koleksi-raya` hanya membaca data browser. Portal backend memakai `/p/{portal_token}` dari API proyek. Rute `/bayar` mengarahkan ke Midtrans setelah konfirmasi. Membuka `/sukses` tanpa pelunasan mengembalikan klien ke portal.

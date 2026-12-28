# HANDOFF — KunciKarya

Ditimpa tiap sesi. Isi: posisi terkini, langkah berikutnya, jebakan. Aturan mengikat ada di `.specify/memory/constitution.md`; status fitur di `docs/PLAN.md`.

## Posisi terkini

- Frontend (`kunci-karya`) memakai `src/lib/api.ts` untuk autentikasi. Vite meneruskan `/api` ke Laravel Rust di `127.0.0.1:8010`. Proyek dan pengaturan demo memakai penyimpanan lokal per akun. Portal demo lama tetap menggunakan token lama.
- Backend (`kuncikarya-api`): jalan lokal di Rust + Neon + R2; auth, CRUD proyek/file, R2 presign, preview watermark, unduh HD 24 jam, Midtrans Snap + webhook, portal publik token. Repo backend terpisah dari branch frontend.
- Spec-kit aktif di repo frontend: `specs/001-client-worker-chat/` (spec → plan → tasks, 21 task). Implementasi chat belum mulai.
- Frontend sudah di-deploy pengguna ke Cloudflare. URL produksi dan koneksi API masih perlu diverifikasi. Branch pengujian frontend memakai `test-backend`.

## Cloudflare

Konfigurasi Cloudflare ada di `wrangler.jsonc`. Build memakai `npm run build`, produksi `npx wrangler deploy`, dan preview branch `npx wrangler preview`. Blok `previews` wajib ada walaupun kosong. Aset berasal dari `dist` dengan fallback SPA untuk membuka langsung `/login` dan `/p/*`. Pertahankan production branch `main` dan uji branch `test-backend` melalui URL preview. Konfigurasi ini belum meneruskan `/api` ke backend Rust.

## Login Google

1. Di [Google Cloud](https://console.cloud.google.com/apis/credentials), siapkan layar persetujuan dan OAuth client bertipe **Web application**. Daftarkan `http://127.0.0.1:5173/api/auth/google/callback` di **Authorized redirect URIs**. Tambahkan pengguna uji jika diperlukan.
2. Isi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan `GOOGLE_REDIRECT_URI` di `kuncikarya-api/.env` sesuai `.env.example`. Simpan rahasia hanya di backend. Gunakan URL callback yang sama persis. Untuk produksi gunakan origin HTTPS frontend yang meneruskan `/api`.
3. Jalankan migrasi backend pada database tujuan, lalu mulai ulang API. Buka `http://127.0.0.1:5173/login` di browser yang sama. Jangan berganti antara `localhost` dan `127.0.0.1` saat masuk.
4. Akun lama perlu masuk dengan kata sandi lalu memilih **Pengaturan → Profil → Hubungkan Google** dengan email yang sama. Pastikan setelah keluar dan masuk lagi lewat Google, ruang kerja tetap sama.

## Langkah berikutnya

1. Di Cloudflare, teruskan `/api` dari origin frontend ke backend agar cookie sesi dan CSRF berfungsi. Uji kembali dengan HTTPS. Pengujian login lokal memakai PostgreSQL terpisah setelah koneksi Neon timeout.
2. Sambung dashboard, pembuatan proyek dan unggah R2 ke API. Portal klien sudah membaca API untuk token alfanumerik 32 karakter. Gunakan `portal_token` dari respons `POST /api/projects`.
3. Isi `MIDTRANS_SERVER_KEY` sandbox di `.env` → `POST /api/p/{token}/bayar` berhenti 503.
4. Chat v1.2: kerjakan `specs/001-client-worker-chat/tasks.md` Phase 1–3 (MVP: aktif setelah lunas, tertutup sebelum bayar).

## Endpoint backend yang sudah ada

```
GET  /api/health
POST /api/auth/{register,login,logout}   GET /api/auth/me
GET  /api/auth/google/{redirect,link,callback}
     /api/projects/*, /api/projects/{id}/files/*, /api/projects/{id}/invoice[/checkout]   (session)
POST /api/webhook/payment                 (signature Midtrans)
GET  /api/p/{token}                       (publik: proyek + invoice + preview + download bila lunas)
POST /api/p/{token}/bayar                 (publik: Snap token)
```

## Jebakan

- `gh` tidak di PATH: `export PATH="$HOME/.hermes/tools:$PATH"` lalu `gh auth setup-git` tiap sesi terminal baru.
- Dev DB = Neon bersama. Jangan reset/migrate ulang tanpa alasan; data uji nyata sudah ada (user `smoke-portal@example.com`, proyek id 9).
- `pkill -f target/debug/...` membunuh shell-nya sendiri; pakai `pkill -x kuncikarya-api`.
- Portal publik memakai `portal_token` (bukan slug mock `koleksi-raya`). Link mock dan link backend tidak bisa ditukar.
- Midtrans tanpa `MIDTRANS_SERVER_KEY` → 503 "Midtrans belum dikonfigurasi" (perilaku benar, bukan bug).
- Satu sumber status: `docs/PLAN.md`. Jangan menulis tabel status di dokumen lain.
- Konstanta fee/plan hanya di `src/lib/account.ts` (frontend); backend belum membedakan tier.

## Perintah

```bash
# frontend
cd /home/satheo/dev/KunciKarya/kunci-karya && npm run dev        # :5173
npm run build                                                     # tsc -b + vite build

# backend
cd /home/satheo/dev/KunciKarya/kuncikarya-api
cargo test && SERVER_PORT=8010 ./target/debug/kuncikarya-api     # ./target/debug/... --help untuk CLI
```

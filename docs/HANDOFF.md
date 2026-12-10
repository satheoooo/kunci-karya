# HANDOFF — KunciKarya

Ditimpa tiap sesi. Isi: posisi terkini, langkah berikutnya, jebakan. Aturan mengikat ada di `.specify/memory/constitution.md`; status fitur di `docs/PLAN.md`.

## Posisi terkini

- Frontend (`kunci-karya`): UI semua halaman selesai dengan data mock (localStorage `kk_projects_v1`). **Belum ada satu pun `fetch`** ke backend.
- Backend (`kuncikarya-api`): jalan lokal di Rust + Neon + R2; auth, CRUD proyek/file, R2 presign, preview watermark, unduh HD 24 jam, Midtrans Snap + webhook, portal publik token. HEAD `667f926`, semua ter-push.
- Spec-kit aktif di repo frontend: `specs/001-client-worker-chat/` (spec → plan → tasks, 21 task). Implementasi chat belum mulai.
- Deploy: frontend `https://kunci-karya.vercel.app` (auto dari `main`). Backend belum deploy.

## Langkah berikutnya

1. Sambung frontend ke backend: `src/lib/api.ts` (base `VITE_API_URL`, `credentials: "include"`), lalu `pages/client-portal.tsx` pakai `GET /api/p/{token}`. Proyek uji di DB: id 9, `portal_token` ada di respons `POST /api/projects`.
2. Setelah portal jalan, sambung sisi pekerja (login → dashboard → buat proyek → upload R2 presigned).
3. Isi `MIDTRANS_SERVER_KEY` sandbox di `.env` → `POST /api/p/{token}/bayar` berhenti 503.
4. Chat v1.2: kerjakan `specs/001-client-worker-chat/tasks.md` Phase 1–3 (MVP: aktif setelah lunas, tertutup sebelum bayar).

## Endpoint backend yang sudah ada

```
GET  /api/health
POST /api/auth/{register,login,logout}   GET /api/auth/me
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

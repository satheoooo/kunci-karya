# Implementation Plan: Chat Pekerja ↔ Klien di Portal

**Branch**: `001-client-worker-chat` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-client-worker-chat/spec.md`

## Summary

Chat teks per proyek di portal klien dan dashboard pekerja, aktif hanya setelah proyek `lunas`,
ditutup otomatis 7 hari setelah pelunasan, diperbarui dengan polling 3–5 detik, plus email
notifikasi. Backend menambah satu resource `messages` (tabel sudah ada di migrasi awal) dengan
dua pintu akses: token portal (klien) dan session auth (pekerja). Frontend menambah thread di
portal `/p/:token` dan panel di halaman proyek pekerja, keduanya memakai store mock yang sama
seperti fitur lain sampai API tersambung.

## Technical Context

**Language/Version**: TypeScript 7 (frontend, React 19); Rust edition 2024 (backend, laravel-rust 0.2)

**Primary Dependencies**: Frontend: react-router-dom 7, Tailwind v4 (tanpa dep baru).
Backend: kerangka laravel-rust (model/query, HTTP client, mail), tanpa crate baru.

**Storage**: Backend PostgreSQL (Neon ap-southeast-1), tabel `messages`; frontend localStorage
untuk mode mock (`kk_messages_v1`).

**Testing**: `cargo test` (tes logika murni + feature test HTTP) di backend; `npm run build`
(tsc) + uji manual portal di frontend.

**Target Platform**: Web (desktop + mobile browser), server Linux.

**Project Type**: Web app dua repo: `kunci-karya` (frontend) + `kuncikarya-api` (backend).

**Performance Goals**: polling 4 detik; halaman portal tetap interaktif < 1 detik pada thread 100 pesan.

**Constraints**: Tanpa websocket/realtime; tanpa dependensi baru; klien tanpa akun (token portal).

**Scale/Scope**: Puluhan proyek per pekerja, thread ratusan pesan; 2 halaman tersentuh
(portal klien, detail proyek pekerja) + 1 halaman mock store.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Prinsip | Status | Bukti |
|---|---|---|
| I. Frontend dulu (mock) | PASS | Thread dibangun dulu di store mock `kk_messages_v1` sebelum API |
| II. Dua dunia terpisah | PASS | Endpoint klien owner-scoped ke token portal; pekerja ke `user_id`; tidak ada tautan silang |
| III. Tanpa dep baru | PASS | Polling `setInterval` + fetch stdlib; backend pakai model/mail kerangka |
| IV. Uang integer | N/A | Tidak menyentuh nominal |
| V. Status kebenaran tunggal | PASS | Chat dibuka/ditutup hanya membaca status proyek + `chat_closed_at`; tidak menulis status |
| VI. Token & a11y | PASS | UI pakai token; area pesan `aria-live="polite"`; tombol 44px |
| VII. Verifikasi nyata | PASS | Tes HTTP untuk tolak/kirim; uji polling manual |

Tidak ada pelanggaran → Complexity Tracking kosong.

## Project Structure

### Documentation (this feature)

```text
specs/001-client-worker-chat/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── http-api.md
└── tasks.md           # /speckit-tasks
```

### Source Code (repository root)

```text
kunci-karya/                          # frontend (repo ini)
├── src/lib/
│   ├── messages.ts                  # store mock chat (localStorage kk_messages_v1) + tipe
│   └── mock.ts                      # proyek sudah ada; chat membaca status & chatClosedAt
├── src/components/
│   └── chat-thread.tsx              # thread bersama klien/pekerja (polling + form kirim)
├── src/pages/
│   ├── client-portal.tsx             # tambah tab/panel chat (aktif bila lunas)
│   └── edit-project.tsx             # panel chat pekerja di detail proyek
└── src/routes.tsx / router          # rute portal chat opsional (deep link)

kuncikarya-api/                       # backend (repo terpisah)
├── src/http/handlers/
│   ├── messages.rs                 # index/store (pekerja, session) + portal_index/portal_store (token)
├── src/models/message.rs            # sudah ada; tambah kolom sender bila belum
├── database/migrations/
│   └── 0001_01_01_000007_add_chat_fields.rs   # sender, read marker, chat_closed_at ada di projects
└── src/routes/api.rs               # rute pekerja (auth) + rute portal (token publik)
```

**Structure Decision**: Mengikuti susunan dua repo yang sudah ada. Chat adalah satu resource
`messages` yang diakses dari dua dunia (portal publik dengan token, dashboard dengan session),
persis pola `project_files` (owner-scoped) yang sudah berjalan.

## Complexity Tracking

Tidak ada pelanggaran konstitusi.

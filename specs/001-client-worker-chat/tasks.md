---
description: "Task list for chat pekerja ↔ klien"
---

# Tasks: Chat Pekerja ↔ Klien di Portal

**Input**: Design documents from `/specs/001-client-worker-chat/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/http-api.md

**Tests**: Ya untuk logika backend yang murni (batas sesi, validasi body) karena konstitusi VII menuntut verifikasi nyata.

**Organization**: Dikelompokkan per user story agar tiap phase bisa diuji sendiri.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: bisa jalan paralel (file berbeda, tanpa dependensi)
- **[Story]**: US1..US4 dari spec.md

## Phase 1: Setup

- [ ] T001 Tambah tipe `ChatMessage` { id, projectId, sender: "worker"|"client", body, createdAt } di `src/lib/messages.ts`
- [ ] T002 Buat store mock chat (localStorage `kk_messages_v1`, pola `useSyncExternalStore` seperti `src/lib/mock.ts`) di `src/lib/messages.ts`

## Phase 2: Foundational (blocking)

- [ ] T003 Migrasi baru `database/migrations/0001_01_01_000007_add_chat_markers.rs`: kolom `chat_worker_read_at`, `chat_client_read_at` nullable di `projects` (`chat_closed_at` sudah ada)
- [ ] T004 Isi `chat_closed_at = paid_at + 7 hari` di `handlers/invoices.rs` saat webhook menandai lunas (satu transaksi dengan update status)
- [ ] T005 Handler worker `index`/`store` di `src/http/handlers/messages.rs` (owner-scoped `Project.user_id`, filter `Message.project_id`, `after` kursor, update read marker) — `Message.body` mengikuti `data-model.md` `Message.body`
- [ ] T006 Gate sesi bersama `fn chat_gate(project: &Project) -> laravel::Result<()>` di `messages.rs`: tolak (403) bila `Project.status != "lunas"` atau `now > chat_closed_at` (`data-model.md` `Project.chat_closed_at`)
- [ ] T007 Rute pekerja di `src/routes/api.rs`: `GET/POST /projects/{project_id}/messages` di dalam grup `Authenticate`

## Phase 3: US1+US2 (P1) Kirim/terima setelah lunas, terkunci sebelum bayar

- [ ] T008 [P] [US1] Handler portal `portal_index`/`portal_store` di `src/http/handlers/messages.rs`: proyek dicari lewat `portal_token`, `sender` selalu `"client"`, 404 token tak dikenal (tanpa membocorkan keberadaan)
- [ ] T009 [US1] Rute portal publik di `src/routes/api.rs`: `GET /p/{token}/messages`, `POST /p/{token}/messages`, `GET /p/{token}/chat` (tanpa `Authenticate`, pakai gate sesi T006)
- [ ] T010 [P] [US1] Komponen bersama `src/components/chat-thread.tsx`: daftar pesan, polling 4 detik (`after` = id terakhir), form kirim, `aria-live="polite"`, tombol 44px, pakai design token
- [ ] T011 [US1] Pasang `ChatThread` di portal `src/pages/client-portal.tsx` dengan `getChat(projectId)` + `open` state dari status proyek
- [ ] T012 [US1] Pasang panel chat pekerja di `src/pages/edit-project.tsx` (thread + badge belum dibaca)
- [ ] T013 [US2] State terkunci di UI: bila `status != "lunas"` tampilkan ajakan membayar, disable form; backend sudah 403 via T006
- [ ] T014 [US2] Tes HTTP `tests/messages.rs`: kirim saat `terkunci` → 403; token acak → 404; body kosong → 422; body 2.001 char → 422

## Phase 4: US3 (P2) Sesi kedaluwarsa 7 hari

- [ ] T015 [US3] Tes logika murni `chat_gate`: proyek lunas dalam 7 hari → ok; `chat_closed_at` lewat → Err(403) di `tests/messages.rs`
- [ ] T016 [US3] UI: tampilkan "Sesi chat sudah ditutup" + riwayat tetap terbaca saat sesi lewat (`chat-thread.tsx`)

## Phase 5: US4 (P3) Notifikasi email

- [ ] T017 [US4] Kirim email ringkas ke pemilik proyek saat pesan klien masuk (`MessageNotification` via mailer kerangka) di `portal_store`
- [ ] T018 [US4] Tanpa `RESEND_API_KEY` email jatuh ke log (perilaku dev) — verifikasi di log server

## Phase 6: Polish

- [ ] T019 [P] Hapus thread saat proyek dihapus (FK cascade atau hapus eksplisit di `projects::destroy`)
- [ ] T020 [P] Docs: centang item chat v1.2 di `docs/PLAN.md` yang selesai; catat endpoint di `docs/CATATAN.md`
- [ ] T021 Uji manual penuh mengikuti `specs/001-client-worker-chat/quickstart.md`; `npm run build` + `cargo check` bersih

## Dependencies

```text
T001 → T002 → T010
T003 → T004 → T006
T005 → T006 → T007 → T008 → T009
T010 → T011 → T012
T014 butuh T007+T009
T015 butuh T006
T017 butuh T008
```

## MVP

US1+US2 (Phase 1–3): chat berfungsi dua arah setelah lunas, tertutup sebelum bayar.

# KunciKarya

Client Portal & Payment Lock — micro-SaaS serah terima file untuk pekerja kreatif Indonesia. File HD tetap terkunci sampai klien melunasi via QRIS/Virtual Account, lalu terbuka otomatis beserta invoice lunas.

> "WeTransfer dengan gembok pembayaran."

## Quickstart

```bash
npm install
npm run dev        # buka http://localhost:5173
```

## Scripts

| Perintah           | Fungsi                                  |
| ------------------ | --------------------------------------- |
| `npm run dev`      | Dev server Vite + HMR                   |
| `npm run build`    | Typecheck (`tsc -b`) + build produksi   |
| `npm run preview`  | Serve hasil build untuk smoke test      |
| `npm run lint`     | Oxlint                                  |

## Dua Dunia Rute

Sisi pekerja dan sisi klien **terpisah total** — pekerja tidak pernah ditautkan ke portal klien dari dashboard:

- **Sisi pekerja** (`AppLayout`): header nav akun (Proyek / Pendapatan / Pengaturan) + CTA + avatar, footer standar.
- **Sisi klien** (`ClientLayout`): header hanya logo + badge status, tanpa nav akun. Publik, tanpa login. Data portal diturunkan dari slug proyek (`getPortal`) — bukan objek demo terpisah.

| Halaman               | Rute                  | Sisi    | Frame Figma |
| --------------------- | --------------------- | ------- | ----------- |
| Dashboard pekerja     | `/`                   | pekerja | 01          |
| Buat proyek & kunci   | `/proyek/baru`        | pekerja | 02          |
| Bagikan portal        | `/proyek/:id/bagikan` | pekerja | 03          |
| Edit proyek           | `/proyek/:id/edit`    | pekerja | 04a/b       |
| Hapus proyek          | `/proyek/:id/hapus`   | pekerja | 05a/b       |
| Invoice pekerja       | `/proyek/:id/invoice` | pekerja | 07          |
| Portal klien publik   | `/p/:token`           | klien   | 03-klien    |
| Checkout QRIS/VA      | `/p/:token/bayar`     | klien   | 04          |
| Lunas + unduh + invoice | `/p/:token/sukses`  | klien   | 05–06       |
| Overlay revisi        | `/p/:token/revisi`    | klien   | overlay     |

Semua halaman sudah bisa dibuka; datanya masih mock (lihat `docs/PLAN.md`).

## Alur Inti

1. Pekerja upload file HD + set harga (`/proyek/baru`) → preview ber-watermark, file HD private.
2. Pekerja salin link portal (`/proyek/:id/bagikan`) → kirim ke klien (WhatsApp/copy).
3. Klien buka link (`/p/:token`) — **tanpa login** — lihat preview ter-watermark.
4. Klien bayar via QRIS/VA (`/p/:token/bayar`) → webhook gateway memverifikasi.
5. Lunas → auto-unlock file HD (signed URL) + invoice (`/p/:token/sukses`).

## Peta Dokumen

| File | Isi |
| ---- | --- |
| `docs/PRD.md` | produk: tujuan, segmen, fitur, rilis |
| `docs/PLAN.md` | status per fase (satu-satunya sumber status) + keputusan alur |
| `docs/DESIGN.md` | design system: token, tipografi, komponen, a11y |
| `docs/HANDOFF.md` | posisi sesi terakhir + langkah berikutnya |
| `.specify/memory/constitution.md` | aturan mengikat proyek |
| `specs/<fitur>/` | spec-kit: spec, plan, tasks per fitur |

## Struktur

```
src/
  components/        # primitif UI (logo, button, badge, card, field, footer, layout, preview)
  pages/             # satu file per halaman/rute
  lib/utils.ts       # cn(), formatIDR(), currentMonthYear(), formatDateID(), invoiceNumber()
  lib/mock.ts        # data mock (projects, getPortal) — ganti fetch API saat backend disambung
  types.ts           # tipe domain (Project, ProjectStatus)
  index.css          # design tokens (Tailwind v4 @theme)
docs/                # PRD, PLAN, DESIGN, HANDOFF
specs/               # spesifikasi fitur (spec-kit)
```

Backend terpisah: repo `github.com/satheoooo/kuncikarya-api` (Laravel Rust + PostgreSQL + R2 + Midtrans).

## Design Tokens (brand guideline Figma)

Didefinisikan di `src/index.css` (`@theme` Tailwind v4):

| Token               | Nilai      | Pakai                          |
| ------------------- | ---------- | ------------------------------ |
| `--color-accent-lime` | `#C8F135` | CTA utama, logo               |
| `--color-ink`       | `#111111`  | Teks, ikon                     |
| `--color-muted`     | `#52525B`  | Teks sekunder                  |
| `--color-surface`   | `#F7F7F5`  | Panel, footer                  |
| `--color-canvas`    | `#FFFFFF`  | Latar utama                    |
| `--color-border`    | `#E5E7EB`  | Garis tipis                    |
| `--color-status-locked` | `#FEF3C7` | Badge "Terkunci"           |
| `--color-status-paid`   | `#DCFCE7` | Badge "Lunas"              |
| `--font-inter`      | Inter      | Semua teks                     |
| `--radius-card` / `--radius-lg` / `--radius-pill` | 16/20/999px | Kartu / panel & field / tombol & badge |

Konvensi: warna hanya lewat token (`bg-accent-lime`, `text-ink`), tanpa hex di komponen. Varian komponen memakai class string penuh (Tailwind v4 tidak mendeteksi class dinamis).

## Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + React Router (Vite).
- **Backend**: Laravel Rust + PostgreSQL (Neon), storage Cloudflare R2, payment Midtrans Snap (QRIS/VA).
- **Deploy**: Vercel (frontend, auto-detect Vite) — backend menyusul di Railway/Render.

## Status

Status per fase ada di `docs/PLAN.md`. Posisi sesi terakhir + langkah berikutnya di `docs/HANDOFF.md`.

Data semua halaman masih mock (`src/lib/mock.ts`) — diganti `fetch` API saat frontend disambung.
Catat: `npx oxlint` menyisakan 1 warning fast-refresh pada `buttonClasses` (co-export helper di `button.tsx`) — DX saja, bukan error.

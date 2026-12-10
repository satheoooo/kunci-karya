# AGENTS.md — kunci-karya (frontend)

SPA React 19 + TS + Vite + Tailwind v4 untuk serah-terima file kreatif dengan payment lock. Backend terpisah di `../kuncikarya-api` (Laravel Rust).

## Baca dulu

1. `docs/HANDOFF.md` — posisi terakhir, langkah berikutnya, jebakan.
2. `docs/PLAN.md` — status per fase. **Satu-satunya** tempat status ditulis.
3. `.specify/memory/constitution.md` — aturan mengikat; jangan dilanggar.
4. `specs/<fitur>/` — spec/plan/tasks fitur aktif (alur spec-kit).

## Peta dokumen

| File | Isi | Jangan taruh |
|---|---|---|
| `docs/PRD.md` | siapa, kenapa, fitur, rilis | status implementasi |
| `docs/PLAN.md` | status fase + keputusan alur | prinsip (ada di constitution) |
| `docs/DESIGN.md` | token, tipografi, komponen, a11y | daftar status |
| `docs/HANDOFF.md` | posisi sesi + next step | aturan permanen |
| `README.md` | quickstart + peta repo | roadmap |

## Perintah

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # tsc -b + vite build (gate sebelum commit)
npm run lint    # oxlint
```

## Konvensi kode

- Warna/radius/motion hanya dari token `src/index.css` (`@theme`). Tanpa hex hardcode.
- Primitif UI siap pakai di `src/components/` — cek dulu sebelum membuat komponen baru.
- Tanpa dependensi baru bila stdlib/browser cukup; tanpa library UI/ikon.
- Data masih mock di `src/lib/mock.ts` + localStorage. Saat menyambung API: satu modul `src/lib/api.ts`, jangan `fetch` tersebar.
- Bahasa UI Indonesia: kapital awal, tanpa titik di label tombol, tanpa emoji dekoratif, nominal `formatIDR`.
- A11y: `focus-visible` global, tap target ≥44px, `aria-live` untuk feedback, kontras WCAG AA.

## Batasan

- Halaman pekerja (`/`, `/proyek/*`) tidak boleh menautkan ke portal klien (`/p/*`). Dua dunia terpisah.
- Uang selalu integer rupiah; satu modul fee `src/lib/account.ts`.
- Status `lunas` hanya dari webhook backend; UI tidak boleh mengarang pelunasan (tombol "Saya Sudah Bayar" = simulasi, jangan dipakai di produksi).

## Git

- `main` = deploy Vercel. Commit kecil, pesan `feat|fix|docs|chore: ...`.
- Push butuh `export PATH="$HOME/.hermes/tools:$PATH" && gh auth setup-git` per sesi.
- Token `gh` tidak punya scope `workflow` — jangan commit `.github/workflows`.

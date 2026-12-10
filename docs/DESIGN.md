# DESIGN — KunciKarya

Sumber kebenaran visual: Figma "KunciKarya" (15 frame, file `6k0LiR5pNJDu29frdynJE7`). Dokumen ini menjaga konsistensi antar halaman. Semua token didefinisikan di `src/index.css` (`@theme` Tailwind v4) — **dilarang hardcode hex di komponen**.

## 1. Warna

| Token | Hex | Pakai |
| --- | --- | --- |
| `--color-accent-lime` | `#C8F135` | CTA utama, toggle aktif, badge PRO, aksen logo |
| `--color-ink` | `#111111` | Teks utama, tombol gelap, hover state |
| `--color-muted` | `#52525B` | Teks sekunder, label, caption |
| `--color-surface` | `#F7F7F5` | Panel, footer, baris tabel, area kosong |
| `--color-canvas` | `#FFFFFF` | Latar halaman, Card |
| `--color-border` | `#E5E7EB` | Border card/field, divider |
| `--color-status-locked` | `#FEF3C7` | Badge/kotak "Terkunci/Revisi" (bg) |
| `--color-status-locked-ink` | `#92400E` | Teks badge terkunci |
| `--color-status-paid` | `#DCFCE7` | Badge/kotak "Lunas/Terbuka" (bg) |
| `--color-status-paid-ink` | `#166534` | Teks badge lunas, teks sukses kecil |

Aturan: satu CTA lime per layar; tombol gelap untuk aksi proses; outline untuk sekunder. Status sukses selalu `status-paid`, menunggu/peringatan selalu `status-locked`.

## 2. Bentuk

| Token | Nilai | Pakai |
| --- | --- | --- |
| `--radius-card` | 16px | Card, kotak upload, tabel, list file |
| `--radius-lg` | 20px | Panel, Field, section |
| `--radius-pill` | 999px | Button, Badge, toggle |

Shadow: tidak ada (flat, bedakan pakai border + surface).

## 3. Tipografi — Inter

| Peran | Class | Contoh |
| --- | --- | --- |
| Hero H1 | `text-[44px] font-bold leading-[1.05] tracking-[-0.03em]` | "Fokus berkarya Bayaran terjaga." |
| Judul halaman | `text-[40px] font-bold tracking-[-0.03em]` | "Edit proyek" |
| Judul section | `text-[22px]–[26px] font-semibold tracking-[-0.02em]` | "Proyek kamu", "File karya" |
| Eyebrow | `text-[11px] font-semibold uppercase tracking-[0.08em] text-muted` | "RUANG KERJA KREATIF" |
| Body | `text-[15px] text-muted` / `text-base` | Deskripsi |
| Baris tabel | `text-[17px] font-semibold` + `text-xs text-muted` | Nama proyek + meta |
| Kecil | `text-xs` / `text-[11px] text-muted` | Hint, disclaimer |

## 4. Komponen (sumber: `src/components/`)

Semua komponen meneruskan `className` (merge `cn()`), props diperluas dari elemen native, warna hanya dari token. Tanpa library UI.

- **Button** — `variant: lime | ink | outline` (default `ink`), `size: sm 36 / md 46 / lg 52`, pill, `type="button"` default. Navigasi pakai `buttonClasses(v, s)`.
- **Badge** — `tone: locked | paid | pro | neutral`; 11px uppercase semibold, pill. `locked` kuning (terkunci/revisi/menunggu), `paid` hijau, `pro` lime.
- **Card** (putih r16 + border) vs **Panel** (surface r20 + p-8): Card untuk konten/list; Panel untuk ringkasan samping.
- **Field** — props wajib `id` + `label` (a11y `htmlFor`), opsional `hint`, `emphasized` untuk nominal; input h-14 r20.
- **Logo** — aset resmi `public/logo-header.svg` via `<img>`; prop `height` (header 28, footer 22). Favicon `public/logo-icon.svg`.
- **Footer** — band surface: logo+tagline, 3 tautan, hr, hak cipta + prop `note` kontekstual.
- **PreviewImage** — props `seed`, `className`; composite watermark logo via canvas (900×600, q 0.72), klik kanan diblokir. ponytail: proteksi UX bukan DRM; pindah ke signed URL server saat backend dipakai penuh.
- **Layout** — `AppLayout` (pekerja: header logo + NavLink Proyek + CTA + avatar) & `ClientLayout` (klien: logo + badge status kontekstual rute, badge "LUNAS · FILE HD TERBUKA" di `/sukses` & `/invoice`).
- **ErrorBoundary** — pembungkus rute; jangan hapus, dipakai di `src/App.tsx`.

Helper `src/lib/utils.ts`: `cn(...classes)`, `formatIDR(n)` → `Rp2.500.000`, `currentMonthYear()`, `formatDateID(d)` → `6 Desember 2026`, `invoiceNumber(id)` → `INV/2026/12/0004`.

Data mock `src/lib/mock.ts`: `projects` seed, `useProjects()`, `getProject(id)`, `getPortal(slug)`, `markPaid(slug)`, `statusLabel`. Satu sumber data dashboard ↔ portal; slug tak dikenal → `undefined` + empty state. ponytail: diganti fetch API saat frontend disambung.


## 5. Layout halaman

- Konten maksimum `max-w-[1312px]` (pekerja) / `max-w-[1100px]–[900px]` (form/portal), `mx-auto px-6`.
- Header pekerja h-119, border bawah; klien header ringkas (logo + badge).
- Grid dua kolom standar halaman form/portal: `lg:grid-cols-[1fr_420px]` — kolom kanan `Panel self-start`.
- Rhythm vertikal antar section: `gap-10`–`gap-12`.
- Footer selalu di bawah (`flex min-h-dvh flex-col` + `flex-1` main).

## 6. Ikon

SVG inline stroke 1.5, `size-5`, `currentColor`, `aria-hidden`. Tidak ada library ikon. Simbol teks (`✓`, `×`, `▦`) hanya untuk state list file.

## 7. Bahasa UI

- Indonesia, formal-ramah. Kapital awal kalimat, tanpa titik di label tombol.
- Istilah baku: "Pelunasan", "Terkunci", "Lunas", "Portal", "Berkas".
- Nominal: `Rp2.500.000` (tanpa spasi) via `formatIDR`.
- Eyebrow uppercase: "PROYEK BARU / 01", "RINGKASAN", "PAYOUT".

## 8. Interaksi & aksesibilitas

- `focus-visible`: outline 2px ink (global di `index.css`).
- Upload: label-for-input + `sr-only` input; daftar file muncul hanya setelah upload; tombol hapus punya `aria-label` per file.
- Toggle: `role="switch"` + `aria-checked` + `aria-label`.
- Disabled CTA saat tidak valid (mis. 0 file) — bukan alert.
- Motion: token `--ease-out` (`cubic-bezier(0.23,1,0.32,1)`) & `--ease-in-out`; jangan pakai easing bawaan CSS (terlalu lemah). Semua transisi UI 150–250ms lewat `.transition-apple` atau `[transition:transform_160ms_var(--ease-out)]`.
- Tombol: umpan balik tekan `active:scale-[0.97]` + durasi 160ms, bukan `scale(0)`.
- `prefers-reduced-motion: reduce` menurunkan durasi ke 0.01ms (bukan mematikan transisi properti diskret).
- Hover hanya pada perangkat hover (`@media (hover:hover)` bila menambah efek baru).

## 9. Aset & font

- Font Inter dimuat dari Google Fonts (`index.html`, `display=swap`); `--font-inter` di `@theme` dengan fallback `system-ui`.
- Avatar pekerja: `public/avatar-reza.jpg`, `<img>` 48px `object-cover object-[90%_50%]`.
- Favicon: `public/logo-icon.svg`.

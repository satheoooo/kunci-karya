# Referensi Komponen

Primitif UI KunciKarya, dibuat mengikuti Design System Figma. Semua di `src/components/`, tanpa dependensi UI eksternal (tanpa shadcn/Radix). Warna hanya dari token di `src/index.css`.

Kaidah umum:

- Semua komponen menerima dan meneruskan `className` (merge via `cn()` di `src/lib/utils.ts`).
- Props diperluas dari elemen native (`ComponentProps<"button">` dll), jadi atribut HTML standar valid.

## Button — `components/button.tsx`

Tombol pill brand. Default `type="button"` agar aman di luar `<form>`.

| Prop | Tipe | Default | Keterangan |
| --- | --- | --- | --- |
| `variant` | `lime \| ink \| outline` | `ink` | `lime` CTA utama, `ink` tombol gelap, `outline` aksi sekunder |
| `size` | `sm \| md \| lg` | `md` | Tinggi 36/46/52px |

```tsx
<Button variant="ink" size="lg">Kunci File & Buat Link Portal</Button>
<Button variant="lime">Buat Proyek Baru</Button>
```

Untuk navigasi (`<Link>`/`<a>`), pakai helper `buttonClasses(variant, size)`:

```tsx
<Link to="/proyek/p1/bagikan" className={buttonClasses("outline", "md")}>Edit Proyek</Link>
```

## Badge — `components/badge.tsx`

Label status uppercase 11px semibold, pill.

| Prop | Tipe | Default | Keterangan |
| --- | --- | --- | --- |
| `tone` | `locked \| paid \| pro \| neutral` | `neutral` | `locked` kuning (status terkunci/revisi/menunggu), `paid` hijau, `pro` lime, `neutral` abu |

```tsx
<Badge tone="locked">Terkunci</Badge>
<Badge tone="paid">Lunas</Badge>
<Badge tone="pro">PRO AKTIF</Badge>
```

## Card / Panel — `components/card.tsx`

- `Card`: putih radius 16px + border (list, form, invoice).
- `Panel`: abu `#F7F7F5` radius 20 + `p-8` (ringkasan, CTA pembayaran).

```tsx
<Card className="divide-y divide-border">…</Card>
<Panel className="flex flex-col gap-4">…</Panel>
```

## Field — `components/field.tsx`

Input + label (wajib, a11y via `htmlFor`) + hint opsional. Tinggi 56px, radius 20.

| Prop | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `label` | `string` | ya | Teks label di atas input |
| `id` | `string` | ya | ID input (dipakai label) |
| `hint` | `string` | tidak | Teks kecil di bawah input |
| `emphasized` | `boolean` | tidak | Nilai besar & tebal (untuk nominal) |

```tsx
<Field id="nominal" label="Nominal Pelunasan (Rp)" defaultValue="Rp2.500.000" emphasized />
```

## Logo — `components/logo.tsx`

Aset resmi `public/logo-header.svg` (wordmark + K outline), dirender via `<img>`.

| Prop | Tipe | Default | Keterangan |
| --- | --- | --- | --- |
| `height` | `number` | `28` | Tinggi logo; footer pakai 22 |

Favicon browser: `public/logo-icon.svg` (icon K), direferensikan di `index.html`.

## Footer — `components/footer.tsx`

Band abu `#F7F7F5`: Logo + tagline, 3 tautan ("Pusat Bantuan", "Kebijakan Privasi", "Syarat & Ketentuan"), baris hak cipta + catatan.

| Prop | Tipe | Default |
| --- | --- | --- |
| `note` | `string` | "Karya tetap milikmu. File HD terbuka hanya setelah pembayaran lunas." |

Layout klien memakai `note="Portal privat · Tanpa akun, tanpa kata sandi."`

## Layout — `components/layout.tsx`

Dua route layout di `src/App.tsx`:

- `AppLayout` — sisi pekerja: header logo + nav (Proyek, `NavLink` dengan active state) + CTA "+ Buat Proyek Baru" + avatar, `<Outlet />`, `Footer`.
- `ClientLayout` — sisi klien: header logo + badge status (kontekstual terhadap rute), `<Outlet />`, `Footer` dengan catatan portal. Badge otomatis "LUNAS · FILE HD TERBUKA" di rute `/sukses` & `/invoice`.

## PreviewImage — `components/preview-image.tsx`

Foto picsum di-composite dengan watermark logo KunciKarya via canvas → dataURL JPEG
(900×600, q 0.72). Klik kanan & drag diblokir; "Save image as" menyimpan file yang
sudah ber-watermark. Fallback: kalau canvas gagal, gambar polos + overlay logo CSS.

| Prop | Tipe | Default | Keterangan |
| --- | --- | --- | --- |
| `seed` | `string` | `"karya"` | Seed picsum — satu seed = gambar tetap |
| `className` | `string` | `""` | Class wrapper (mis. `aspect-[3/2] w-full`) |

ponytail: proteksi level UX, bukan DRM. Saat backend jalan, pindahkan komposit
watermark ke server (signed URL ber-watermark) supaya file asli tidak pernah
dikirim ke browser.

## Helper — `lib/utils.ts`

| Fungsi | Fungsi | Contoh |
| --- | --- | --- |
| `cn(...classes)` | Gabung class yang truthy | `cn("a", kondisi && "b")` |
| `formatIDR(n)` | Format rupiah tanpa desimal | `formatIDR(2_500_000)` → `Rp2.500.000` |
| `currentMonthYear()` | Bulan+tahun berjalan, uppercase | `DESEMBER 2026` |
| `formatDateID(d?)` | Tanggal panjang Indonesia | `6 Desember 2026` |
| `invoiceNumber(id)` | Nomor invoice dari id + bulan berjalan | `INV/2026/12/0004` |

## Data mock — `lib/mock.ts`

`projects` (3 proyek contoh semua status), `getProject(id)`, `statusLabel`, `workerName`, dan `getPortal(slug)`.

`getPortal(slug)` menurunkan data portal klien (nama, client, harga, daftar file) dari proyek yang slug-nya cocok — **satu sumber data** dengan dashboard, jadi link yang dibagikan pekerja selalu menampilkan proyeknya sendiri, bukan data demo terpisah. Portal tak dikenal mengembalikan `undefined` dan halaman menampilkan empty state.

ponytail: semua diganti fetch API Laravel Rust saat backend jalan.

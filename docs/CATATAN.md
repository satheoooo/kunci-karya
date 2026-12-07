Status: siap lanjut chat baru
Proyek: KunciKarya — SPA serah-terima file kreatif + payment lock.
Repo frontend: github.com/satheoooo/kunci-karya → local /home/satheo/dev/KunciKarya/kunci-karya
Repo backend: github.com/satheoooo/kuncikarya-api → local /home/satheo/dev/KunciKarya/kuncikarya-api
Deploy frontend: https://kunci-karya.vercel.app (auto-deploy dari main)

Teknologi
- Frontend: React 19 + TypeScript + Vite + Tailwind CSS v4 + react-router-dom 7
- State: in-memory store (src/lib/mock.ts, useSyncExternalStore) — data hilang saat reload
- Lint: oxlint. Build: npm run build (tsc -b + vite build).
- Backend: Laravel Rust (belum disentuh). Skill panduan: laravel-rust-backend di Hermes.

Komit terakhir sesi ini (semua sudah di-push & live di prod)
- a714543 feat: foto profil Reza di navbar (public/avatar-reza.jpg, object-[90%_50%])
- ca75c2f fix: portal klien turunkan data dari slug proyek (getPortal); hapus fallback p1;
 tanggal+invoice realtime; ikon SVG ganti emoji; buang dead link
- 7574964 polish: font Inter dimuat, overflow mobile fix, tap target 44px, badge klien ikut rute,
 nav tanpa dead link, ritme kartu stat, docs sinkron
- a5b9cbf chore: hapus tone badge duplikat + field filesLocked yang selalu 0

Yang sudah selesai
1. Bug portal klien: sebelumnya getPortal(slug) pakai objek demo terpisah portalDemo,
 jadi link yang dibagikan pekerja menampilkan proyek lain. Sekarang getPortal(slug)
 di src/lib/mock.ts menurunkan data dari proyek yang slug-nya cocok. Sudah diuji:
 buat proyek "Foto Wedding Andi" Rp2.250.000 → portal → checkout (QR bawa slug+harga) →
 sukses (invoice INV/2026/12/0004, nama client benar).
2. Hapus fallback getProject("p1") di edit-project / delete-project — sekarang menampilkan
 empty state kalau id tak dikenal, bukan menampilkan proyek orang lain.
3. Helper realtime di src/lib/utils.ts: currentMonthYear(), formatDateID(),
 invoiceNumber(id).
4. Font Inter di-load dari Google Fonts via index.html (sebelumnya cuma nama di --font-inter,
 tak pernah dimuat).
5. Fix overflow horizontal 7px di tabel dashboard. Sudah dicek 375/765/1280 px — bersih.
6. Tap target 44px di carousel panah, tombol hapus file, tutup panel revisi.
7. Badge status klien ikut rute (/sukses = lunas). aria-live di feedback "Tersalin!".
8. Hapus dead code: nav to="#", tone badge revisi duplikat, field filesLocked yang selalu 0.
9. Emoji 🔒/▤/⧉ diganti ikon SVG inline (sesuai DESIGN.md §6).
10. Kontras semua lolos WCAG AA (6.37 – 18.88:1), dicek via computed style.
11. Docs disinkronkan dengan kode: portalDemo → getPortal, nav "Saldo" → "Pendapatan"
 (lalu dikoreksi jadi hanya Proyek — halaman Pendapatan/Pengaturan belum ada), angka logo
 header, token motion, tabel helper utils, dan tabel Status implementasi di PRD
 (membedakan "Selesai (mock)" / "Simulasi" / "Belum").

Design system (di docs/DESIGN.md, token di src/index.css @theme)
- Warna: canvas #FFFFFF, surface #F7F7F5, ink #111111, muted #52525B, border #E5E7EB,
 accent-lime #C8F135, status-locked #FEF3C7 / ink #92400E, status-paid #DCFCE7 / ink #166534.
- Radius: card 16, lg 20, pill 999.
- Motion: --ease-out cubic-bezier(0.23,1,0.32,1), --ease-in-out cubic-bezier(0.77,0,0.175,1);
 tombol tekan active:scale-[0.97] + 160ms; .transition-apple untuk transisi 150–250ms.
- Komponen primitif: Button (lime/ink/outline; sm/md/lg), Badge (locked/paid/pro/neutral),
 Card/Panel, Field, Logo, Footer, PreviewImage, Layout (AppLayout/ClientLayout), ErrorBoundary.
- Konvensi: satu CTA lime per layar, aksi proses pakai ink, sekunder pakai outline.
 Bahasa UI Indonesia, tanpa em-dash, tanpa emoji dekoratif.

TUGAS BERIKUTNYA (dari user, belum dikerjakan)
1. Tambah navbar "Pendapatan" dan "Pengaturan" di sisi pekerja (AppLayout, src/components/layout.tsx).
 Sekarang links hanya berisi [{label:"Proyek", to:"/"}].
 - Bikin 2 halaman baru sesuai design system: /pendapatan dan /pengaturan
 (tambahkan <Route> di src/App.tsx).
 - Halaman Pendapatan: gabungkan data dari worker-invoice — rincian pendapatan, potongan
 platform 5%, payout, daftar proyek lunas.
 - Halaman Pengaturan: profil pekerja (nama, avatar), rekening payout, pengaturan watermark.
 - Kembalikan links jadi tiga: Proyek / Pendapatan / Pengaturan, pakai NavLink + active state
 (pattern sudah ada di layout.tsx).
 - Perhatikan: AppLayout pakai max-w-[1312px], header h-[119px], grid lg:grid-cols-[1fr_420px].
2. Review + perbaiki backend Laravel Rust di repo kuncikarya-api (local
 /home/satheo/dev/KunciKarya/kuncikarya-api). User minta pakai skill laravel-rust-backend.
 - Load skill dulu: skill_view(name='laravel-rust-backend').
 - Review struktur folder + docs yang ada, lalu perbaiki.
 - Push ke repo github yang sudah ada (jangan bikin repo baru).
 - Frontend masih in-memory; backend nanti dipakai untuk auth, CRUD proyek, upload R2,
 webhook pembayaran (lihat Fase 3 di docs/PLAN.md).

Catatan teknis penting
- git push dari folder repo perlu gh auth setup-git dulu kalau remote pakai HTTPS.
 Cek git remote -v; kalau SSH, langsung git push origin main.
- Dev server biasa dijalankan di port 5199 (npm run dev -- --port 5199 --strictPort).
- Store in-memory: tiap reload halaman menghapus proyek yang dibuat user; hanya seed p1/p2/p3
 yang persisten selama server jalan.
- Skill yang relevan: laravel-rust-backend, code-review, react-component-architecture,
 technical-documentation, create-prd, github, antislop, antislop-ui, apple-design,
 emil-design-eng, improve-animations, review-animations.

Gaya komunikasi user
- Bahasa Indonesia. Suka jawaban singkat/langsung. Panggil dirinya "kamu", panggil saya "kamu" juga.
- Kadang mengirim screenshot; kalau @file gagal ketemu, cari manual di /home/satheo/Pictures/Screenshots/
 (file screenshot paling baru biasanya yang dimaksud).
- Sudah setuju dengan pendekatan langkah-demi-langkah, tidak perlu bertanya banyak.
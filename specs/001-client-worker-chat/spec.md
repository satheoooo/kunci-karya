# Feature Specification: Chat Pekerja ↔ Klien di Portal

**Feature Branch**: `001-client-worker-chat`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Chat teks di dalam portal klien, terikat satu proyek. Aktif setelah klien membayar. Sesi kedaluwarsa otomatis 7 hari setelah lunas. Polling, bukan realtime. Notifikasi email minimal untuk pesan baru."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Klien dan pekerja bertukar pesan setelah pembayaran (Priority: P1)

Setelah klien melunasi proyek, klien membuka portal dan bisa mengirim pesan teks ke pekerja; pekerja membalas dari halaman detail proyek di dashboard. Keduanya melihat pesan baru dalam beberapa detik tanpa memuat ulang halaman.

**Why this priority**: Ini inti nilai fitur: komunikasi in-platform menghapus kebutuhan chat eksternal dan menyatukan riwayat revisi dengan proyeknya.

**Independent Test**: Lunasi satu proyek, buka portal klien dan dashboard pekerja, kirim pesan dari satu sisi, pastikan muncul di sisi lain dalam ≤ 5 detik.

**Acceptance Scenarios**:

1. **Given** proyek berstatus `lunas` dengan portal terbuka, **When** klien mengirim "Tolong ganti warna latar", **Then** pesan tersimpan dan tampil di thread pekerja ≤ 5 detik.
2. **Given** thread berisi pesan klien, **When** pekerja membalas dari dashboard, **Then** balasan muncul di portal klien ≤ 5 detik.
3. **Given** klien membuka portal di dua tab, **When** ia mengirim pesan di tab pertama, **Then** tab kedua menampilkannya tanpa reload.

---

### User Story 2 - Chat terkunci sebelum pembayaran (Priority: P1)

Sebelum proyek lunas, klien tidak bisa mengirim pesan; portal hanya menampilkan ajakan membayar. Ini menutup celah klien dan pekerja menyepakati harga di luar platform.

**Why this priority**: Tanpa batas ini, chat menjadi jalur bypass pembayaran dan menggerus pendapatan.

**Independent Test**: Buka portal proyek `terkunci`, pastikan kotak pesan tidak bisa dipakai dan endpoint kirim pesan menolak.

**Acceptance Scenarios**:

1. **Given** proyek `terkunci`, **When** klien mencoba mengirim pesan, **Then** sistem menolak dan UI menampilkan "Chat aktif setelah pembayaran".
2. **Given** proyek `terkunci`, **When** pekerja membuka halaman proyek, **Then** thread tampil tapi pekerja juga tidak bisa mengirim.

---

### User Story 3 - Sesi kedaluwarsa 7 hari setelah lunas (Priority: P2)

Tujuh hari setelah pelunasan, pengiriman pesan ditutup otomatis; riwayat tetap bisa dibaca kedua pihak.

**Why this priority**: Membatasi negosiasi berkepanjangan dan menjaga data proyek tetap terkini, tanpa kehilangan bukti riwayat.

**Independent Test**: Atur `chat_closed_at` proyek ke masa lalu, coba kirim pesan → ditolak; GET thread → tetap berisi pesan lama.

**Acceptance Scenarios**:

1. **Given** proyek lunas 8 hari lalu, **When** klien mengirim pesan, **Then** sistem menolak dengan pesan "Sesi chat sudah ditutup" dan riwayat tetap terbaca.
2. **Given** sesi masih dalam 7 hari, **When** pesan dikirim, **Then** diterima normal.

---

### User Story 4 - Notifikasi email ada pesan baru (Priority: P3)

Penerima mendapat satu email ringkas saat ada pesan baru dan tidak sedang membuka thread.

**Why this priority**: Paling tidak kritis (polling sudah cukup saat tab terbuka), tapi penting untuk respons cepat.

**Independent Test**: Kirim pesan dari portal, cek kotak masuk pekerja berisi link ke thread.

**Acceptance Scenarios**:

1. **Given** pekerja offline, **When** klien mengirim pesan, **Then** pekerja menerima email berisi pengirim, cuplikan pesan, dan link proyek.

---

### Edge Cases

- Pesan kosong atau hanya spasi → ditolak.
- Pesan sangat panjang (> 2.000 karakter) → dipotong atau ditolak dengan batas yang jelas.
- Klien membuka portal dengan token salah/kedaluwarsa → 404, tidak ada kebocoran thread.
- Koneksi putus saat polling → cookie sesi portal hilang → klien harus memasukkan ulang link portal; pesan yang sudah terkirim tidak hilang.
- Proyek dihapus pekerja → thread ikut hilang.
- Dua pengiriman identik beruntun (klik ganda) → tidak boleh jadi dua pesan kembar.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Sistem MUST menyimpan pesan teks (pengirim, isi, waktu) yang terikat ke satu proyek.
- **FR-002**: Klien MUST dapat mengirim dan membaca pesan lewat portal tanpa akun, hanya dengan token portal proyek.
- **FR-003**: Pekerja MUST dapat mengirim dan membaca pesan hanya untuk proyek miliknya sendiri.
- **FR-004**: Sistem MUST menolak pengiriman pesan selama proyek berstatus `terkunci`.
- **FR-005**: Sistem MUST menutup pengiriman pesan otomatis 7 hari setelah proyek berstatus `lunas`, sementara riwayat tetap dapat dibaca.
- **FR-006**: Halaman chat MUST memperbarui pesan baru dengan polling berkala 3–5 detik tanpa reload.
- **FR-007**: Sistem MUST mengirim email ringkas ke penerima saat pesan baru masuk.
- **FR-008**: Sistem MUST menolak pesan kosong dan membatasi panjang pesan maksimum.
- **FR-009**: Sistem MUST tidak pernah menampilkan thread proyek lain kepada klien dengan token mana pun (owner-scoped).
- **FR-010**: Pekerja MUST melihat daftar thread per proyek beserta jumlah pesan belum dibaca.

### Key Entities

- **Message**: satu pesan teks dalam thread; milik satu proyek; punya pengirim (`pekerja` atau `klien`), isi, waktu buat.
- **Thread**: himpunan pesan milik satu proyek; dibuka/ditutup oleh status proyek (`terkunci`/`lunas`) dan `chat_closed_at`.
- **Read marker** (per sisi): waktu terakhir pekerja/klien membaca thread, untuk badge belum dibaca.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pesan yang dikirim satu pihak terlihat di sisi lain dalam ≤ 5 detik saat halaman terbuka.
- **SC-002**: 100% percobaan kirim pesan pada proyek `terkunci` atau sesi kedaluwarsa ditolak.
- **SC-003**: 0 kasus di mana klien dengan satu token dapat membaca thread proyek lain (diuji dengan token acak dan token proyek lain).
- **SC-004**: ≥ 90% pesan baru menghasilkan tepat satu email notifikasi (tidak nol, tidak ganda) saat penerima tidak membuka thread.
- **SC-005**: Menambah fitur ini tidak memperlambat pemuatan portal klien lebih dari 200 ms pada data uji normal (100 pesan per thread).

## Assumptions

- Chat hanya teks; lampiran file, typing indicator, read receipt, dan realtime websocket sengaja di luar cakupan v1 (lihat PLAN.md v1.2).
- Klien tetap tanpa akun; identitasnya adalah token portal, sama seperti unduhan HD.
- Sesi 7 hari dihitung dari `paid_at` (waktu pelunasan invoice), disimpan sebagai `chat_closed_at` di proyek.
- Email memakai pengirim yang sudah dikonfigurasi backend (Resend saat kunci diisi); tanpa kunci, email jatuh ke log.
- Pekerja sudah memiliki akun dan dashboard proyek; fitur ini menambah thread di dalamnya, bukan halaman baru terpisah.

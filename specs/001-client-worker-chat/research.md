# Research: Chat Pekerja ↔ Klien

## Keputusan

### 1. Polling, bukan websocket
- **Decision**: Klien memanggil `GET .../messages?after=<id>` tiap 4 detik; hanya pesan baru yang dikirim.
- **Rationale**: Kebutuhan bisnis cukup; tanpa dependensi baru; skala kecil (puluhan thread aktif).
- **Alternatives**: Laravel Reverb/Pusher (ditolak: dep baru + infra), SSE (ditolak: koneksi tetap hidup, butuh perubahan middleware).

### 2. Identitas klien = token portal
- **Decision**: Rute portal `/api/p/{token}/messages` mengautentikasi dengan token proyek, bukan akun.
- **Rationale**: Sama dengan alur unduhan HD yang sudah ada; klien tak perlu akun (konstitusi II).
- **Alternatives**: Akun klien (ditolak: friksi, scope besar), magic link sekali pakai (ditolak: tambah tabel token).

### 3. Batas sesi dari data proyek, bukan tabel baru
- **Decision**: Kirim pesan hanya bila `status == "lunas"` dan `chat_closed_at` belum lewat. `chat_closed_at` diisi saat pelunasan (`paid_at + 7 hari`).
- **Rationale**: Status proyek sudah sumber kebenaran (konstitusi V); satu kolom cukup.
- **Alternatives**: Tabel sesi chat terpisah (ditolak: duplikasi state).

### 4. Unread count dengan read marker di proyek
- **Decision**: Dua kolom timestamp `chat_worker_read_at`, `chat_client_read_at`; unread = pesan lawan setelah marker.
- **Rationale**: Query sederhana, tanpa tabel tambahan; badge di dashboard pekerja (FR-010).
- **Alternatives**: Hitung di klien saja (ditolak: dashboard pekerja butuh angka tanpa membuka thread).

### 5. Panjang pesan maksimum 2.000 karakter
- **Decision**: Validasi backend + `maxLength` di UI.
- **Rationale**: Cukup untuk catatan revisi; mencegah body raksasa di DB/email.

### 6. Email notifikasi lewat mailer kerangka
- **Decision**: Satu email ringkas per pesan baru ke penerima (pekerja: alamat akun; klien: tanpa email → hanya pekerja yang dinotifikasi pada v1).
- **Rationale**: Klien tanpa akun tidak punya alamat email tersimpan; menambah kolom email klien di proyek bisa menyusul.
- **Alternatives**: Notifikasi ke kedua pihak (butuh field email klien — diusulkan sebagai penyempurnaan, bukan v1).

## Resolusi NEEDS CLARIFICATION

Tidak ada: Technical Context terisi dari kode nyata (`messages` table + `chat_closed_at` sudah ada di migrasi awal).

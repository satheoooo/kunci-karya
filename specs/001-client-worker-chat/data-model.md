# Data Model: Chat Pekerja ↔ Klien

## Message (tabel `messages` — sudah ada)

| Field | Tipe | Aturan |
|---|---|---|
| id | u64 (PK) | urut, dipakai kursor polling (`after`) |
| project_id | u64 (index) | wajib ada proyek |
| sender | string | `"worker"` atau `"client"` |
| body | text | 1–2.000 karakter, tidak boleh hanya spasi |
| created_at | timestamp | waktu server |

Relasi: banyak Message milik satu Project. Proyek dihapus → pesan ikut dihapus
(dihapus di handler destroy proyek atau FK cascade bila didukung).

## Project (kolom tambahan)

| Field | Tipe | Aturan |
|---|---|---|
| chat_closed_at | timestamp, nullable | sudah ada; diisi `paid_at + 7 hari` saat webhook melunasi |
| chat_worker_read_at | timestamp, nullable | baru; diperbarui saat pekerja membuka thread |
| chat_client_read_at | timestamp, nullable | baru; diperbarui saat klien membuka thread |

## State transitions

```text
terkunci            → chat tertutup (kirim ditolak; riwayat boleh kosong)
lunas               → chat terbuka sampai chat_closed_at
chat_closed_at lewat → kirim ditutup; riwayat tetap terbaca (FR-005)
proyek dihapus      → thread hilang
```

Aturan validasi (dari spec):

- FR-004: `status != "lunas"` → 403 pada kirim pesan.
- FR-005: `now > chat_closed_at` → 403 pada kirim pesan.
- FR-008: `body.trim().is_empty() || body.chars().count() > 2000` → 422.
- FR-009: klien hanya bisa membaca/menulis thread proyek yang tokennya cocok.

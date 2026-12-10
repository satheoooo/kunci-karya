# HTTP API Contract: Chat Pekerja ↔ Klien

Base: `/api`. JSON masuk/keluar. Error mengikuti kerangka (`{"message": ...}`).

## Pekerja (session auth, cookie)

### GET /api/projects/{project_id}/messages?after={id}
- 200: `[{ "id": 12, "sender": "client", "body": "Tolong ganti warna", "created_at": "..." }]`
- 401 tanpa login; 404 bila proyek bukan milik user.
- Efek samping: memperbarui `chat_worker_read_at`.

### POST /api/projects/{project_id}/messages
Body: `{ "body": "Sudah saya ganti" }`
- 201: pesan yang dibuat.
- 403 bila proyek belum `lunas` atau sesi chat ditutup.
- 422 bila body kosong / > 2.000 karakter.

## Klien portal (token portal, tanpa akun)

### GET /api/p/{token}/messages?after={id}
- 200: daftar pesan thread proyek milik token.
- 404 token tidak dikenal (tidak pernah 403 untuk menunjukkan keberadaan proyek).
- Efek samping: memperbarui `chat_client_read_at`.

### POST /api/p/{token}/messages
Body: `{ "body": "..." }`
- 201: pesan (`sender` selalu `"client"` dari sisi ini).
- 403 bila proyek belum `lunas` atau sesi ditutup.
- 422 body tidak valid.

### GET /api/p/{token}/chat
- 200: `{ "open": true, "closed_at": null, "unread_for_client": 2 }` untuk mengatur UI sebelum polling.
- `open` = `status == "lunas" && chat_closed_at` belum lewat.

## Webhook pembayaran (internal)

Saat invoice menjadi `lunas`, proyek `status = "lunas"` dan
`chat_closed_at = paid_at + 7 hari` ditulis dalam transaksi yang sama.

## Aturan umum

- Semua endpoint pesan owner-scoped: pekerja lewat `user_id`, klien lewat token.
- Tidak ada endpoint yang menerima `project_id` dari klien portal.
- `after` opsional; tanpa itu kembalikan 100 pesan terakhir (urutan naik).

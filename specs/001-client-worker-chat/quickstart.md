# Quickstart: Chat Pekerja ↔ Klien

## Prasyarat

- Frontend: `cd /home/satheo/dev/KunciKarya/kunci-karya && npm install`
- Backend: PostgreSQL/Neon aktif, `.env` terisi `DATABASE_URL`
- Migrasi terbaru: `cd ../kuncikarya-api && cargo run -- migrate`

## 1. Uji frontend (mock, tanpa backend)

```bash
cd /home/satheo/dev/KunciKarya/kunci-karya
npm run dev
```

1. Buat proyek (atau pakai yang ada), simulasikan lunas lewat checkout "Saya Sudah Bayar".
2. Buka portal `/p/<slug>` → panel chat aktif, kirim "halo".
3. Buka dashboard → detail proyek → thread berisi pesan yang sama.
4. Reload halaman → pesan tetap ada (localStorage `kk_messages_v1`).
5. Proyek belum lunas → kotak pesan nonaktif, ada ajakan membayar.

## 2. Uji backend

```bash
cd /home/satheo/dev/KunciKarya/kuncikarya-api
cargo test --test messages      # validasi body + batas sesi (logika murni)
SERVER_PORT=8010 ./target/debug/kuncikarya-api
```

Skrip uji HTTP end-to-end (register → proyek → lunasi → kirim/baca dari dua sisi,
termasuk kasus ditolak):

```bash
bash /home/satheo/.hermes/cache/scratch/kk_chat_smoke.sh
```

Hasil yang diharapkan:

| Skenario | Hasil |
|---|---|
| Kirim pesan proyek `terkunci` | 403 |
| Kirim pesan setelah lunas (klien) | 201, muncul di sisi pekerja ≤ 5 detik |
| Setelah `chat_closed_at` lewat | 403 kirim, 200 baca riwayat |
| Token acak | 404 |
| Body kosong / 2.001 karakter | 422 |

## 3. Gate kualitas

```bash
npm run build     # tsc + vite build bersih
cargo check       # backend compile bersih
```

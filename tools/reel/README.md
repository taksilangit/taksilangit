# Otomasi Instagram @kota.taksilangit

Dijalankan oleh tugas terjadwal Claude (sesi baru setiap kali). Akun Instagram tersambung lewat Windsor.ai
(konektor `instagram`, akun **kota.taksilangit**, id `17841437250194151`). Jangan pernah memposting atau
membalas dari akun lain (id `17841459850867292` adalah @taksi.langit).

Kebutuhan lingkungan: host `taksilangit.my.id` diizinkan, network secret `Authorization: Bearer <REEL_TOKEN>`
untuk host itu (disuntik proxy), dan network secret ElevenLabs. Playwright, Chromium, dan ffmpeg sudah tersedia.

## A. Reel harian

1. `node tools/reel/buat-reel.mjs` → `tools/reel/out/<tanggal>/reel.mp4` + `meta.json`
   (slot dari jam WIB: pagi 07.52 = Kenali Kawasan / Kabar Kota, siang 12.52 = POI Taksi / Fitur / Pool Depot,
   malam 18.52 = Cerita: Sehari di Kota Langit, Kisah Penumpang, Cerita Horor; urutan di `rotasi.mjs`, naskah cerita di
   `cerita.mjs`; GMV tidak lagi jadi tema utama). Gagal? Ulangi sekali; masih gagal → berhenti dan laporkan.
2. Periksa hasil: ambil 4 bingkai (`ffmpeg -ss <t> -i reel.mp4 -frames:v 1`) dan lihat. Jangan posting bila layar
   hitam, peta tidak termuat, teks terpotong, atau durasi < 8 dtk.
3. Cek belum ada posting untuk slot ini: `curl -s https://taksilangit.my.id/api/reel?act=log` → bila ada `id` sama dengan
   `meta.json` → `id` (format `<tanggal>-pagi` atau `<tanggal>-malam`) yang sudah punya `media_id`, berhenti (jangan dobel).
4. `node tools/reel/unggah.mjs` → mencetak `video_url` (sudah diverifikasi bisa diunduh utuh).
5. Posting dengan Windsor `execute_action` konektor `instagram`, akun `17841437250194151`, aksi `create_video_post`:
   `video_url`, `caption` dari meta.json (boleh dipoles, tetap ≤ 2200 karakter),
   `thumb_offset` dari meta.json, `share_to_feed: true`. Jangan kirim `collaborators` (ditolak Windsor). Satu kali saja. **Jika panggilan timeout atau hasilnya tidak jelas, JANGAN langsung ulangi**: cek dulu `get_data` field `username, media_count, data_fetched_at` (akun 17841437250194151) dan bandingkan dengan sebelum posting; posting baru ulangi jika jumlahnya tidak bertambah setelah ±3 menit. Ambil `media_id` lewat field `media_id, media_permalink, media_caption, data_fetched_at` (kombinasi field berbeda menghindari data cache).
6. `node tools/reel/unggah.mjs --log <media_id>` untuk mencatat.
7. Laporkan singkat: tema, durasi, link posting.

Aturan: maksimal 3 Reel per hari (slot pagi, siang, malam; dipilih otomatis dari jam WIB). Status kerja dilaporkan ke Kantor Visual admin lewat `POST /api/reel {act:'agen', id:'reel-kota', status:'bekerja|selesai|gagal', catatan}`. Tidak ada musik berhak cipta. Jangan menyebut afiliasi resmi dengan Green SM.

## B. Balas komentar

1. Ambil komentar 7 hari terakhir dengan Windsor `get_data` konektor `instagram`, akun `17841437250194151`, field
   `comment_id, comment_text, comment_username, comment_parent_id, comment_timestamp, media_id, media_permalink`
   (`date_preset: last_7dT`, `force_refresh: true`).
2. Buang: komentar milik kota.taksilangit sendiri, balasan (punya `comment_parent_id`) kecuali membalas kita,
   dan yang sudah ditangani: `curl -s "https://taksilangit.my.id/api/reel?act=balas&ids=<id1,id2,...>"`.
3. Untuk tiap komentar sisa (maks. 25 per putaran), pilih satu:
   - **balas** (`reply_to_comment`): sebagai "Menara Kendali Kota Langit". Bahasa Indonesia santai dan ramah, 1–2 kalimat,
     paling banyak 1–2 emoji, menyesuaikan isi komentar. Setiap balasan berbeda (jangan template yang sama).
     Ajak main bila relevan: "link di bio" atau taksilangit.my.id/kota-langit.
   - **sembunyi** (`hide_comment`): kata kasar, SARA, pelecehan, spam, link mencurigakan, promosi judi/pinjol.
   - **eskalasi** (jangan dibalas): pertanyaan soal uang/donasi/pajak, keluhan serius, kerja sama, media, data pribadi,
     hal hukum, atau apa pun yang ragu. Kumpulkan untuk pemilik akun.
   - **lewati**: emoji saja atau tag teman tanpa pertanyaan → cukup tandai (boleh dibalas singkat sesekali).
4. Tandai semua yang ditangani: `curl -s -X POST https://taksilangit.my.id/api/reel -H 'Content-Type: application/json'
   --data-binary '{"act":"balas","ids":[...],"aksi":"balas|sembunyi|lewati|eskalasi"}'` (satu panggilan per jenis aksi).
5. Laporan akhir: jumlah dibalas/disembunyikan/dilewati, dan **daftar eskalasi lengkap** (username, isi, link) bila ada.

Larangan: jangan menjanjikan hadiah, uang, atau Koin Awan; jangan meminta data pribadi; jangan membalas DM pada
putaran ini; jangan follow/unfollow/like otomatis; jangan berdebat. Dukungan hanya untuk pengembangan (bukan hadiah).

## C. Laporan harian (putaran komentar pukul 08.23)

Setelah bagian B, tambahkan laporan pertumbuhan:
- Followers & jumlah posting: Windsor `get_data` field `account_name, followers_count, media_count, data_fetched_at` (tanpa filter akun).
- Kinerja Reel 3 hari: field `media_id, media_permalink, media_views, media_reach, media_reel_avg_watch_time, media_reel_skip_rate, media_shares, media_saved, data_fetched_at` akun 17841437250194151 (`date_preset: last_3dT`).
- Pemain: `curl -s https://taksilangit.my.id/api/reel?act=statistik`.
- Tulis ringkas: angka hari ini vs target minggu ini (followers, pemain aktif 24 jam), Reel terbaik dan kenapa, 1–3 saran konkret.

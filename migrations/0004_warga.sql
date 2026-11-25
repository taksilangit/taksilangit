-- Kota Langit: calon warga (hash follower Instagram) dan warga terdaftar.
-- Tabel ini juga dibuat otomatis oleh functions/api/_warga-lib.js saat pertama dipakai;
-- file ini untuk catatan dan untuk dijalankan manual bila perlu. Aman dijalankan ulang.

-- Follower yang belum mendaftar: hanya hash SHA-256 (username + WARGA_PEPPER), bukan username asli.
CREATE TABLE IF NOT EXISTS calon_warga (
  h TEXT PRIMARY KEY,
  followed_at TEXT NOT NULL DEFAULT '',
  imported_at TEXT NOT NULL
);

-- Warga yang mendaftar sendiri lewat /kota-langit/ (status: terdaftar | asli).
CREATE TABLE IF NOT EXISTS warga (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  peran TEXT NOT NULL,
  kontak TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'terdaftar',
  kode TEXT NOT NULL,
  followed_at TEXT NOT NULL DEFAULT '',
  registered_at TEXT NOT NULL,
  arrival_at TEXT NOT NULL,
  verified_at TEXT NOT NULL DEFAULT '',
  sumber TEXT NOT NULL DEFAULT 'formulir'
);

CREATE TABLE IF NOT EXISTS warga_meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);

-- Batas laju pengecekan: kunci = hash IP berumur pendek, dihapus setelah 2 jam.
CREATE TABLE IF NOT EXISTS warga_cek (k TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL);

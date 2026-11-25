-- Dukungan Taksi Langit (Trakteer + QRIS manual): riwayat dan awan nama di Kota Langit.
-- Dibuat otomatis oleh functions/api/_dukung-lib.js (ensureDukung); file ini untuk catatan.
CREATE TABLE IF NOT EXISTS kl_dukung (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  src TEXT NOT NULL DEFAULT 'manual',
  trx TEXT UNIQUE,
  nama TEXT NOT NULL DEFAULT '',
  anon INTEGER NOT NULL DEFAULT 0,
  rp INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT '',
  qty INTEGER NOT NULL DEFAULT 0,
  pesan TEXT NOT NULL DEFAULT '',
  at INTEGER NOT NULL,
  tayang_until INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS kl_dukung_at ON kl_dukung (at);

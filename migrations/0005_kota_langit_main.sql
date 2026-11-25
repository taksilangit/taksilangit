-- Kota Langit v2: warga sementara (3 hari), sesi permainan, dan Leaderboard GMV.
-- Dijalankan otomatis oleh functions/api/_warga-lib.js (ensureTables, schema = 2); file ini untuk catatan.
-- Catatan: ALTER TABLE ADD COLUMN akan gagal jika kolom sudah ada; jalankan baris yang belum ada saja.
ALTER TABLE warga ADD COLUMN tipe TEXT NOT NULL DEFAULT 'tetap';        -- tetap | sementara
ALTER TABLE warga ADD COLUMN expires_at INTEGER NOT NULL DEFAULT 0;     -- ms; 0 = tidak kedaluwarsa
ALTER TABLE warga ADD COLUMN token_hash TEXT NOT NULL DEFAULT '';       -- hash token sesi permainan
ALTER TABLE warga ADD COLUMN gmv INTEGER NOT NULL DEFAULT 0;            -- total bayaran perjalanan (Koin Awan)
ALTER TABLE warga ADD COLUMN trips INTEGER NOT NULL DEFAULT 0;
ALTER TABLE warga ADD COLUMN spent INTEGER NOT NULL DEFAULT 0;          -- Koin Awan terpakai (isi daya, derek)
ALTER TABLE warga ADD COLUMN rating_sum INTEGER NOT NULL DEFAULT 0;
ALTER TABLE warga ADD COLUMN pos TEXT NOT NULL DEFAULT 'akademi';       -- posisi taksi terakhir
CREATE INDEX IF NOT EXISTS warga_lb ON warga(tipe, gmv);
CREATE INDEX IF NOT EXISTS warga_exp ON warga(expires_at);
CREATE INDEX IF NOT EXISTS warga_tok ON warga(token_hash);

CREATE TABLE IF NOT EXISTS kl_order (
  id TEXT PRIMARY KEY, warga_id INTEGER NOT NULL, pickup TEXT NOT NULL, dest TEXT NOT NULL,
  pay INTEGER NOT NULL, km INTEGER NOT NULL, created_at INTEGER NOT NULL, min_ms INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'buka'
);
CREATE INDEX IF NOT EXISTS kl_order_w ON kl_order(warga_id, status);
CREATE TABLE IF NOT EXISTS kl_trip (
  id INTEGER PRIMARY KEY AUTOINCREMENT, warga_id INTEGER NOT NULL, pay INTEGER NOT NULL,
  rating INTEGER NOT NULL, done_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS kl_trip_done ON kl_trip(done_at);
CREATE INDEX IF NOT EXISTS kl_trip_w ON kl_trip(warga_id, done_at);
INSERT INTO warga_meta (k, v) VALUES ('schema', '2') ON CONFLICT(k) DO UPDATE SET v = excluded.v;

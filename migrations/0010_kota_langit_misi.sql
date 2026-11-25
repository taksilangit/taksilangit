-- Kota Langit v8: misi harian, lencana, jenis order (bonus bandara/jam sibuk/hujan/badai).
-- Dijalankan otomatis oleh functions/api/_warga-lib.js (ensureTables, schema = 8); file ini untuk catatan.
CREATE TABLE IF NOT EXISTS kl_misi (warga_id INTEGER NOT NULL, day TEXT NOT NULL, k TEXT NOT NULL, prog INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (warga_id, day, k));
CREATE TABLE IF NOT EXISTS kl_lencana (warga_id INTEGER NOT NULL, k TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (warga_id, k));
ALTER TABLE kl_order ADD COLUMN jenis TEXT NOT NULL DEFAULT '';
INSERT INTO warga_meta (k, v) VALUES ('schema', '8') ON CONFLICT(k) DO UPDATE SET v = excluded.v;

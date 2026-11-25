-- Kota Langit v5: tol (Tol Dalam Kota, JORR, JORR 2), Bengkel Langit, kehadiran realtime.
-- Dijalankan otomatis oleh functions/api/_warga-lib.js (ensureTables, schema = 5); file ini untuk catatan.
ALTER TABLE warga ADD COLUMN kondisi INTEGER NOT NULL DEFAULT 100;  -- kondisi taksi 0-100 (servis di Bengkel Langit)
ALTER TABLE warga ADD COLUMN last_seen INTEGER NOT NULL DEFAULT 0;  -- detak terakhir (ms), untuk peta realtime
ALTER TABLE warga ADD COLUMN state TEXT NOT NULL DEFAULT '';        -- online | isi | servis | jelajah | '' (offline)
CREATE INDEX IF NOT EXISTS warga_seen ON warga(last_seen);
ALTER TABLE kl_order ADD COLUMN src TEXT NOT NULL DEFAULT '';       -- posisi taksi saat order diterima
ALTER TABLE kl_order ADD COLUMN tol INTEGER NOT NULL DEFAULT 0;     -- 1 = lewat tol
ALTER TABLE kl_order ADD COLUMN fee INTEGER NOT NULL DEFAULT 0;     -- tarif tol (Koin Awan)
INSERT INTO warga_meta (k, v) VALUES ('schema', '5') ON CONFLICT(k) DO UPDATE SET v = excluded.v;

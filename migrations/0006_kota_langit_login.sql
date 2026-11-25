-- Kota Langit v4: login Instagram/TikTok + PIN, dan jeda order dari server.
-- Dijalankan otomatis oleh functions/api/_warga-lib.js (ensureTables, schema = 4); file ini untuk catatan.
ALTER TABLE warga ADD COLUMN platform TEXT NOT NULL DEFAULT 'ig';      -- ig | tt (platform login terakhir)
ALTER TABLE warga ADD COLUMN pin_hash TEXT NOT NULL DEFAULT '';        -- hash PIN 6 angka (pepper + id + PIN)
ALTER TABLE warga ADD COLUMN next_order_at INTEGER NOT NULL DEFAULT 0; -- kapan order berikutnya boleh muncul (ms)
INSERT INTO warga_meta (k, v) VALUES ('schema', '4') ON CONFLICT(k) DO UPDATE SET v = excluded.v;

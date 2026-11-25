-- Kota Langit v6: pelatihan keselamatan, test drive, SIM Langit (virtual), batas jam kerja (UU 22/2009 Pasal 90), tes kesehatan.
-- Dijalankan otomatis oleh functions/api/_warga-lib.js (ensureTables, schema = 6); file ini untuk catatan.
ALTER TABLE warga ADD COLUMN latih_at INTEGER NOT NULL DEFAULT 0;     -- lulus pelatihan keselamatan
ALTER TABLE warga ADD COLUMN td_start INTEGER NOT NULL DEFAULT 0;     -- test drive dimulai
ALTER TABLE warga ADD COLUMN td_at INTEGER NOT NULL DEFAULT 0;        -- test drive selesai
ALTER TABLE warga ADD COLUMN sim_no TEXT NOT NULL DEFAULT '';         -- nomor SIM Langit (virtual)
ALTER TABLE warga ADD COLUMN sim_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE warga ADD COLUMN kerja_day INTEGER NOT NULL DEFAULT 0;    -- hari Kota Langit untuk kerja_min
ALTER TABLE warga ADD COLUMN kerja_min INTEGER NOT NULL DEFAULT 0;    -- menit kerja hari itu (maks 480)
ALTER TABLE warga ADD COLUMN streak_min INTEGER NOT NULL DEFAULT 0;   -- menit mengemudi tanpa istirahat 30 menit
ALTER TABLE warga ADD COLUMN last_done INTEGER NOT NULL DEFAULT 0;    -- selesai perjalanan terakhir (ms)
ALTER TABLE warga ADD COLUMN rest_until INTEGER NOT NULL DEFAULT 0;   -- wajib istirahat sampai (ms)
ALTER TABLE warga ADD COLUMN sehat_due INTEGER NOT NULL DEFAULT 0;    -- wajib tes kesehatan
ALTER TABLE warga ADD COLUMN sehat_token TEXT NOT NULL DEFAULT '';
ALTER TABLE warga ADD COLUMN sehat_t INTEGER NOT NULL DEFAULT 0;      -- saat lampu tes reaksi menjadi hijau (ms)
INSERT INTO warga_meta (k, v) VALUES ('schema', '6') ON CONFLICT(k) DO UPDATE SET v = excluded.v;

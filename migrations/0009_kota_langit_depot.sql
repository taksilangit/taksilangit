-- Kota Langit v7: pool depot & nomor lambung.
-- Dijalankan otomatis oleh functions/api/_warga-lib.js (ensureTables, schema = 7); file ini untuk catatan.
ALTER TABLE warga ADD COLUMN depot TEXT NOT NULL DEFAULT '';   -- kemayoran | cinere | kapuk | joglo | bekasi | angkasa
ALTER TABLE warga ADD COLUMN lambung TEXT NOT NULL DEFAULT ''; -- 5 angka, unik per depot (tampil dengan kode 2 huruf: KM 01234)
INSERT INTO warga_meta (k, v) VALUES ('schema', '7') ON CONFLICT(k) DO UPDATE SET v = excluded.v;

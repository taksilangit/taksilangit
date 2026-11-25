-- Kota Langit v9: depot bandara memakai kode CG (Cengkareng); Pool Angkasa (CA) adalah depot sementara di Jl. Angkasa, Kemayoran.
-- Dijalankan otomatis oleh functions/api/_warga-lib.js (ensureTables, schema = 9); file ini untuk catatan.
UPDATE warga SET depot = 'cengkareng' WHERE depot = 'angkasa';
UPDATE warga SET pos = 'poolcengkareng' WHERE pos = 'poolangkasa';
INSERT INTO warga_meta (k, v) VALUES ('schema', '9') ON CONFLICT(k) DO UPDATE SET v = excluded.v;

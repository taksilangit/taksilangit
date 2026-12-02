-- Halaman Kelola Mitra (/kelola/): isian Google Form referral jadi kolom sendiri, bukan teks di "message".
-- Status: pending = Baru, approved = Proses, unit = Menunggu Info Unit, bergabung = Sudah Bergabung, rejected = Batal.
ALTER TABLE pendaftaran_mitra ADD COLUMN depot TEXT DEFAULT '';
ALTER TABLE pendaftaran_mitra ADD COLUMN gender TEXT DEFAULT '';
ALTER TABLE pendaftaran_mitra ADD COLUMN experience TEXT DEFAULT '';
ALTER TABLE pendaftaran_mitra ADD COLUMN exp_duration TEXT DEFAULT '';
ALTER TABLE pendaftaran_mitra ADD COLUMN notes TEXT DEFAULT '';
ALTER TABLE pendaftaran_mitra ADD COLUMN channel TEXT DEFAULT '';
ALTER TABLE pendaftaran_mitra ADD COLUMN updated_at TEXT DEFAULT '';

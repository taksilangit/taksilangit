-- Tanggal calon mitra masuk status Proses (sudah dikirim ke form DE), untuk menghitung batas referral 12 hari.
ALTER TABLE pendaftaran_mitra ADD COLUMN proses_at TEXT;
UPDATE pendaftaran_mitra SET proses_at = COALESCE(updated_at, submitted_at) WHERE status = 'approved' AND proses_at IS NULL;

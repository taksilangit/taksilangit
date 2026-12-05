-- Akses modul pembekalan calon mitra (diberikan pengelola), progres belajar, dan hasil kuis.
ALTER TABLE pendaftaran_mitra ADD COLUMN modul_akses INTEGER DEFAULT 0;
ALTER TABLE pendaftaran_mitra ADD COLUMN modul_akses_at TEXT;
ALTER TABLE pendaftaran_mitra ADD COLUMN modul_progress TEXT DEFAULT '';
ALTER TABLE pendaftaran_mitra ADD COLUMN kuis_json TEXT DEFAULT '';

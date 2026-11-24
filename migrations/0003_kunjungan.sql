-- Penghitung kunjungan ramah privasi: tanpa IP, tanpa cookie, hanya agregat harian.
CREATE TABLE IF NOT EXISTS kunjungan (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  src TEXT NOT NULL DEFAULT '',
  views INTEGER NOT NULL DEFAULT 0,
  visitors INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path, src)
);

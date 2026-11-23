-- Penyimpanan data dasbor pemilik (menggantikan koleksi Wix CMS:
-- DriverConfig, DriverTrips, DriverDays, DriverPublic).
-- Satu dokumen JSON per baris; aman dijalankan ulang.
CREATE TABLE IF NOT EXISTS owner_items (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (collection, id)
);

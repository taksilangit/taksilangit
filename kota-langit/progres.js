// Kota Langit · progres pemain: misi harian, pangkat, lencana, dan bonus order. Dipakai bersama game & server.
// Misi harian sama untuk semua driver (dipilih dari tanggal WIB), hadiahnya Koin Awan (tidak menambah GMV).

// Kawasan bandara (order bandara mendapat bonus).
export const BANDARA = ['soetta', 't1', 't2', 't3', 'kabandara', 'endap', 'kosambi', 'poolcengkareng'];
export const isBandara = (k) => BANDARA.includes(k);
// Jam sibuk Kota Langit: pagi 06.00–09.00 dan sore 16.00–20.00.
export const jamSibuk = (h) => (h >= 6 && h < 9) || (h >= 16 && h < 20);
export const isMalam = (h) => h >= 19 || h < 5;
// Bonus bayaran per jenis order (dikalikan berurutan).
export const BONUS = {
  bandara: { n: 'Bandara', ico: '✈️', x: 1.3 },
  sibuk: { n: 'Jam sibuk', ico: '🔥', x: 1.2 },
  hujan: { n: 'Hujan', ico: '🌧️', x: 1.15 },
  badai: { n: 'Badai', ico: '⛈️', x: 1.25 }
};

// ctx perjalanan selesai: { pay, tol, bandara, malam, cuaca, destIsl, pickupIsl, sibuk }
export const MISI = [
  { k: 'trip', n: 'Selesaikan 5 perjalanan', ico: '🚕', t: 5, r: 15, inc: (c) => 1 },
  { k: 'bandara', n: 'Antar/jemput 2 penumpang bandara', ico: '✈️', t: 2, r: 20, inc: (c) => (c.bandara ? 1 : 0) },
  { k: 'tol', n: 'Lewat jalan tol 3 kali', ico: '🛣️', t: 3, r: 12, inc: (c) => (c.tol ? 1 : 0) },
  { k: 'malam', n: 'Narik 2 kali di malam hari', ico: '🌙', t: 2, r: 15, inc: (c) => (c.malam ? 1 : 0) },
  { k: 'hujan', n: 'Antar 1 penumpang saat hujan', ico: '🌧️', t: 1, r: 15, inc: (c) => (c.cuaca === 'hujan' || c.cuaca === 'badai' ? 1 : 0) },
  { k: 'gmv', n: 'Kumpulkan 80 GMV', ico: '💰', t: 80, r: 20, inc: (c) => c.pay || 0 },
  { k: 'sibuk', n: 'Narik 2 kali di jam sibuk', ico: '🔥', t: 2, r: 12, inc: (c) => (c.sibuk ? 1 : 0) },
  { k: 'luar', n: 'Antar ke Bogor, Depok, atau Tangerang', ico: '🗺️', t: 1, r: 12, inc: (c) => (['BG', 'DP', 'TG', 'KR', 'SB', 'BC'].includes(c.destIsl) ? 1 : 0) },
  { k: 'surya', n: 'Isi daya tenaga surya', ico: '☀️', t: 1, r: 10, inc: (c) => (c.surya ? 1 : 0) }
];
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// Tanggal WIB (UTC+7) sebagai kunci hari misi.
export const hariWIB = (now) => new Date(now + 7 * 3600000).toISOString().slice(0, 10);
export function misiHari(day) {
  const pool = MISI.filter((m) => m.k !== 'trip');
  const out = [MISI[0]];
  let h = hash(day);
  while (out.length < 3) { const m = pool[h % pool.length]; if (!out.includes(m)) out.push(m); h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h += 1; }
  return out;
}

// Pangkat dari jumlah perjalanan dan rating (keselamatan: rating turun bila taksi kurang terawat atau driver kelelahan).
export const PANGKAT = [
  { k: 'baru', n: 'Driver Baru', ico: '🟢', trips: 0, rating: 0 },
  { k: 'andal', n: 'Driver Andal', ico: '🔷', trips: 25, rating: 4.5 },
  { k: 'kapten', n: 'Kapten Awan', ico: '⭐', trips: 100, rating: 4.6 },
  { k: 'legenda', n: 'Legenda Langit', ico: '👑', trips: 300, rating: 4.7 }
];
export function pangkatOf(trips, rating) {
  let i = 0;
  PANGKAT.forEach((p, j) => { if (trips >= p.trips && (rating >= p.rating || !p.rating)) i = j; });
  const next = PANGKAT[i + 1] || null;
  return { ...PANGKAT[i], idx: i, next, prog: next ? Math.min(1, trips / next.trips) : 1 };
}

export const LENCANA = {
  pertama: { n: 'Perjalanan pertama', ico: '🎉' },
  sepuluh: { n: '10 perjalanan', ico: '🔟' },
  seratus: { n: '100 perjalanan', ico: '💯' },
  bandara: { n: 'Penjemput bandara', ico: '✈️' },
  malam: { n: 'Driver malam', ico: '🌙' },
  hujan: { n: 'Tangguh di hujan', ico: '☔' },
  tol: { n: 'Penjelajah tol', ico: '🛣️' },
  jorr2: { n: 'Lingkar JORR 2', ico: '🌀' },
  misi: { n: 'Semua misi harian', ico: '🎯' },
  sehat: { n: 'Lulus tes kesehatan', ico: '🩺' },
  sim: { n: 'Pemegang SIM Langit', ico: '🪪' }
};
export function lencanaBaru(c) {
  const out = [];
  if (c.trips === 1) out.push('pertama');
  if (c.trips === 10) out.push('sepuluh');
  if (c.trips === 100) out.push('seratus');
  if (c.bandara) out.push('bandara');
  if (c.malam) out.push('malam');
  if (c.cuaca === 'hujan' || c.cuaca === 'badai') out.push('hujan');
  if (c.tol) out.push('tol');
  if (c.tolls && c.tolls.includes('j2')) out.push('jorr2');
  return out;
}

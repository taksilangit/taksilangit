// Kota Langit · peta bersama. Dipakai oleh game dan ilustrasi di browser (kota.js, coba-narik.js, hero.js)
// DAN server (functions/api/main.js), supaya jarak jalan, bayaran, dan durasi minimum dihitung sama.
//
// Kota Langit = Jabodetabek di atas awan: enam pulau wilayah yang dihubungkan jalan dan jembatan layang.
// Dunia memakai satu grid (a, b). Proyeksi isometrik ke layar: x = 480 + (a - b)·0,866, y = (a + b)/2 - z.

export const C = 0.866;
export const O = [480, -28]; // digeser ke atas supaya pulau paling bawah tidak terpotong
export const VIEW = { W: 960, H: 660 };
// Proyeksi isometrik: titik (a, b, z) relatif terhadap titik layar o.
export const P = (o, a, b, z = 0) => [o[0] + (a - b) * C, o[1] + (a + b) * 0.5 - z];
// Koordinat dunia -> layar.
export const W2S = (a, b, z = 0) => P(O, a, b, z);

// Pulau wilayah: persegi di grid dunia (a0, b0) berukuran s. "o" = titik layar sudut belakangnya.
export const ISL = {
  JU: { a0: 10, b0: 210, s: 120, n: 'Jakarta Utara', lbl: 'kiri' },
  BK: { a0: 300, b0: 10, s: 120, n: 'Bekasi' },
  JP: { a0: 190, b0: 190, s: 220, n: 'Jakarta Pusat' },
  TG: { a0: 200, b0: 470, s: 130, n: 'Tangerang' },
  JS: { a0: 470, b0: 290, s: 130, n: 'Jakarta Selatan', lbl: 'kanan' },
  DB: { a0: 490, b0: 480, s: 120, n: 'Depok · Bogor' }
};
for (const k in ISL) {
  const i = ISL[k];
  i.o = W2S(i.a0, i.b0);
  i.depth = i.a0 + i.b0 + i.s; // pusat pulau (a + b), untuk urutan gambar
}

// Simpul jalan (koordinat dunia). Semua ruas sejajar sumbu a atau b.
export const NODES = {
  // Jakarta Pusat: jalan lingkar mengelilingi Medan Merdeka
  c1: [235, 235], pool: [270, 235], bkx: [330, 235], c2: [365, 235],
  istiqlal: [365, 270], hi: [365, 300], jsx: [365, 330], c3: [365, 365],
  ant: [340, 365], sp: [310, 365], tgx: [270, 365], c4: [235, 365],
  gambir: [235, 320], jux: [235, 270], monas: [300, 235],
  // Jakarta Utara
  kotatua: [40, 270], ancol: [95, 270], priok: [95, 315],
  // Bekasi
  bekasi: [330, 40], stbekasi: [330, 90], harapan: [390, 90],
  // Jakarta Selatan
  scbd: [500, 330], jsj: [535, 330], gbk: [575, 330], blokm: [535, 390], ragunan: [580, 390],
  // Tangerang
  tangerang: [270, 500], soetta: [270, 560], endap: [215, 560],
  // Depok · Bogor
  ui: [535, 505], margonda: [535, 560], kebunraya: [590, 560], puncak: [590, 505]
};
export const EDGES = [
  // lingkar Jakarta Pusat
  ['c1', 'pool'], ['pool', 'monas'], ['monas', 'bkx'], ['bkx', 'c2'], ['c2', 'istiqlal'], ['istiqlal', 'hi'], ['hi', 'jsx'], ['jsx', 'c3'],
  ['c3', 'ant'], ['ant', 'sp'], ['sp', 'tgx'], ['tgx', 'c4'], ['c4', 'gambir'], ['gambir', 'jux'], ['jux', 'c1'],
  // jembatan layang + jalan wilayah
  ['jux', 'ancol'], ['ancol', 'kotatua'], ['ancol', 'priok'],
  ['bkx', 'stbekasi'], ['stbekasi', 'bekasi'], ['stbekasi', 'harapan'],
  ['jsx', 'scbd'], ['scbd', 'jsj'], ['jsj', 'gbk'], ['jsj', 'blokm'], ['blokm', 'ragunan'],
  ['tgx', 'tangerang'], ['tangerang', 'soetta'], ['soetta', 'endap'],
  ['blokm', 'ui'], ['ui', 'margonda'], ['margonda', 'kebunraya'], ['kebunraya', 'puncak']
];
export const ROAD_W = 16; // lebar jalan (satuan dunia)

// Tempat (titik jemput/antar) dengan ikon. "isl" = pulau wilayahnya.
const DEF = {
  pool: { n: 'Pool Kemayoran', i: '🚖', isl: 'JP', side: 'kiri' },
  monas: { n: 'Monas', i: '🗼', isl: 'JP' },
  istiqlal: { n: 'Masjid Istiqlal', i: '🕌', isl: 'JP' },
  hi: { n: 'Bundaran HI', i: '⛲', isl: 'JP' },
  gambir: { n: 'Stasiun Gambir', i: '🚉', isl: 'JP' },
  kotatua: { n: 'Kota Tua', i: '🏛️', isl: 'JU' },
  ancol: { n: 'Ancol', i: '🎡', isl: 'JU' },
  priok: { n: 'Tanjung Priok', i: '⚓', isl: 'JU' },
  bekasi: { n: 'Kota Bekasi', i: '🏙️', isl: 'BK' },
  stbekasi: { n: 'Stasiun Bekasi', i: '🚉', isl: 'BK' },
  harapan: { n: 'Harapan Indah', i: '🏘️', isl: 'BK' },
  scbd: { n: 'SCBD', i: '🏢', isl: 'JS' },
  gbk: { n: 'GBK Senayan', i: '🏟️', isl: 'JS' },
  blokm: { n: 'Blok M', i: '🛍️', isl: 'JS' },
  ragunan: { n: 'Ragunan', i: '🦒', isl: 'JS' },
  tangerang: { n: 'Kota Tangerang', i: '🏙️', isl: 'TG' },
  soetta: { n: 'Bandara Soekarno-Hatta', i: '✈️', isl: 'TG' },
  endap: { n: 'Pengendapan Taksi', i: '🅿️', isl: 'TG', side: 'kiri' },
  ui: { n: 'Kampus UI Depok', i: '🎓', isl: 'DB' },
  margonda: { n: 'Margonda', i: '🍜', isl: 'DB' },
  kebunraya: { n: 'Kebun Raya Bogor', i: '🌳', isl: 'DB' },
  puncak: { n: 'Puncak', i: '⛰️', isl: 'DB' },
  spklu: { n: 'SPKLU Langit', i: '⚡', isl: 'JP', node: 'sp' },
  antre: { n: 'Antrean SPKLU', i: '', isl: 'JP', node: 'ant' }
};
for (const k in DEF) DEF[k].node = DEF[k].node || k;
export const PLACES = DEF;
export const START = 'pool';

// Salinan baru setiap dipanggil (game mengubah objeknya). x, y = titik layar.
export function makePads() {
  const out = {};
  for (const k in DEF) {
    const [a, b] = NODES[DEF[k].node];
    const [x, y] = W2S(a, b);
    out[k] = { ...DEF[k], k, a, b, x, y };
  }
  return out;
}
export const PAD_NODE = Object.fromEntries(Object.entries(DEF).map(([k, v]) => [k, v.node]));
export const padKey = (k) => (PAD_NODE[k] ? k : START); // posisi lama (versi sebelumnya) -> pool

export const STOPS = Object.keys(DEF).filter((k) => k !== 'spklu' && k !== 'antre');
export const KM = 30; // satuan dunia per km
export const DRAIN = 0.8; // % baterai per km

// ---------- rute terpendek (Dijkstra; grafnya kecil) ----------
export const segLen = (p, q) => Math.abs(NODES[p][0] - NODES[q][0]) + Math.abs(NODES[p][1] - NODES[q][1]);
const ADJ = {};
for (const [p, q] of EDGES) {
  (ADJ[p] = ADJ[p] || []).push(q);
  (ADJ[q] = ADJ[q] || []).push(p);
}
export const NEIGHBORS = ADJ;
export function shortestPath(from, to) {
  if (from === to) return { nodes: [from], len: 0 };
  const d = { [from]: 0 }, prev = {}, done = new Set();
  for (;;) {
    let u = null;
    for (const k in d) if (!done.has(k) && (u === null || d[k] < d[u])) u = k;
    if (u === null) return null;
    if (u === to) break;
    done.add(u);
    for (const v of ADJ[u] || []) {
      const nd = d[u] + segLen(u, v);
      if (d[v] === undefined || nd < d[v]) { d[v] = nd; prev[v] = u; }
    }
  }
  const nodes = [to];
  while (nodes[0] !== from) nodes.unshift(prev[nodes[0]]);
  return { nodes, len: d[to] };
}
// Rute antar tempat (kunci pad). len dalam satuan dunia.
export function padRoute(fromPad, toPad) {
  return shortestPath(PAD_NODE[padKey(fromPad)], PAD_NODE[padKey(toPad)]);
}

// Aturan bayaran dan durasi (server memakai ini untuk GMV; game memakai yang sama untuk tampilan).
export const payFor = (len2) => Math.round(len2 / KM) + 3;
// Lama berkendara satu kaki perjalanan pada kecepatan normal (ms): mulai + berhenti + jalan.
export const driveMs = (len) => 900 + len * 6;
// Server menolak penyelesaian lebih cepat dari ini (75% waktu berkendara kedua kaki).
export const minTripMs = (len1, len2) => Math.round(0.75 * (driveMs(len1) + driveMs(len2)));

export const CHARGE = {
  reg: { cost: 3 },
  fast: { cost: 8 },
  sun: { cost: 0 },
  petir: { cost: 15 }
};
export const SKIP_COST = 4;
export const DEREK_COST = 10;

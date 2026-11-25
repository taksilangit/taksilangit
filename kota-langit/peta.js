// Kota Langit · peta bersama. Dipakai oleh game di browser (kota.js, coba-narik.js) DAN server (functions/api/main.js),
// supaya rute jalan/tol, bayaran, tarif tol, dan durasi minimum dihitung sama persis.
//
// Kota Langit = Jabodetabek di atas awan: pulau wilayah dihubungkan jalan biasa, jembatan layang, dan tiga jalan tol
// seperti aslinya: Tol Dalam Kota (lingkar dalam), JORR (lingkar luar), dan JORR 2 (lingkar luar kedua).
// Dunia memakai satu grid (a, b). Proyeksi isometrik ke layar: x = 590 + (a - b)·0,866, y = (a + b)/2 + 40 - z.

export const C = 0.866;
export const O = [590, 40];
export const VIEW = { W: 1180, H: 740 };
export const P = (o, a, b, z = 0) => [o[0] + (a - b) * C, o[1] + (a + b) * 0.5 - z];
export const W2S = (a, b, z = 0) => P(O, a, b, z);

// Pulau wilayah: persegi di grid dunia (a0, b0) berukuran s.
export const ISL = {
  JU: { a0: 10, b0: 210, s: 120, n: 'Jakarta Utara', lbl: 'kiri' },
  BK: { a0: 300, b0: 10, s: 120, n: 'Bekasi' },
  JP: { a0: 190, b0: 190, s: 220, n: 'Jakarta Pusat' },
  LR: { a0: 448, b0: 150, s: 96, n: 'Langit Residence', lbl: 'kanan' },
  TG: { a0: 200, b0: 470, s: 130, n: 'Tangerang' },
  JS: { a0: 470, b0: 290, s: 130, n: 'Jakarta Selatan', lbl: 'kanan' },
  DB: { a0: 490, b0: 480, s: 120, n: 'Depok · Bogor' }
};
for (const k in ISL) {
  const i = ISL[k];
  i.o = W2S(i.a0, i.b0);
  i.depth = i.a0 + i.b0 + i.s;
}

// Simpul jalan (koordinat dunia). Semua ruas sejajar sumbu a atau b.
export const NODES = {
  // Jakarta Pusat: jalan lingkar mengelilingi Medan Merdeka
  c1: [235, 235], pool: [270, 235], monas: [300, 235], bkx: [330, 235], c2: [365, 235],
  istiqlal: [365, 270], hi: [365, 300], jsx: [365, 330], c3: [365, 365],
  tgx: [270, 365], c4: [235, 365], gambir: [235, 320], jux: [235, 270],
  // Langit Residence (rumah semua driver: apartemen, gedung parkir, SPKLU)
  residence: [470, 235], sp: [500, 235], ant: [525, 235],
  // Jakarta Utara
  kotatua: [40, 270], ancol: [95, 270], priok: [95, 315],
  // Bekasi (bengkel di kawasan industri)
  bekasi: [330, 40], stbekasi: [330, 90], bengkel: [360, 90], harapan: [390, 90],
  // Jakarta Selatan
  scbd: [500, 330], jsj: [535, 330], gbk: [575, 330], blokm: [535, 390], ragunan: [580, 390],
  // Tangerang
  tangerang: [270, 500], soetta: [270, 560], endap: [215, 560],
  // Depok · Bogor
  ui: [535, 505], margonda: [535, 560], kebunraya: [590, 560], puncak: [590, 505],
  // simpang susun Tol Dalam Kota (lingkar a,b = 165 / 435)
  td1: [165, 165], td2: [435, 165], td3: [435, 435], td4: [165, 435],
  tdju: [165, 270], tdbk: [330, 165], tdjs: [435, 330], tdtg: [270, 435], tdlr: [435, 235],
  // simpang JORR (lingkar a = 70 / 555, b = 70 / 520)
  jr1: [70, 70], jr2: [555, 70], jr3: [555, 520], jr4: [70, 520],
  jrju: [70, 270], jrbk: [330, 70], jrlr: [555, 235], jrjs: [555, 330], jrjs2: [555, 390], jrtg: [270, 520], jrdb: [535, 520],
  // JORR 2 (lingkar a = -30 / 620, b = -30 / 625) dan gerbang ke wilayah
  j21: [-30, -30], j22: [620, -30], j23: [620, 625], j24: [-30, 625],
  j2ju: [-30, 270], j2bk: [330, -30], j2js: [620, 330], j2tg: [270, 625], j2db: [590, 625]
};

// Ruas: [p, q, jenis]. jenis: 'j' = jalan biasa, 'td' = Tol Dalam Kota, 'jr' = JORR, 'j2' = JORR 2.
const J = 'j', TD = 'td', JR = 'jr', J2 = 'j2';
export const EDGES = [
  // lingkar Jakarta Pusat (jalan biasa)
  ['c1', 'pool', J], ['pool', 'monas', J], ['monas', 'bkx', J], ['bkx', 'c2', J], ['c2', 'istiqlal', J], ['istiqlal', 'hi', J], ['hi', 'jsx', J], ['jsx', 'c3', J],
  ['c3', 'tgx', J], ['tgx', 'c4', J], ['c4', 'gambir', J], ['gambir', 'jux', J], ['jux', 'c1', J],
  // jembatan layang biasa ke wilayah (memotong Tol Dalam Kota di simpang susun)
  ['jux', 'tdju', J], ['tdju', 'ancol', J], ['ancol', 'priok', J],
  ['bkx', 'tdbk', J], ['tdbk', 'stbekasi', J], ['stbekasi', 'jrbk', J], ['jrbk', 'bekasi', J], ['stbekasi', 'bengkel', J], ['bengkel', 'harapan', J],
  ['jsx', 'tdjs', J], ['tdjs', 'scbd', J], ['scbd', 'jsj', J], ['jsj', 'jrjs', J], ['jrjs', 'gbk', J], ['jsj', 'blokm', J], ['blokm', 'jrjs2', J], ['jrjs2', 'ragunan', J],
  ['tgx', 'tdtg', J], ['tdtg', 'tangerang', J], ['tangerang', 'jrtg', J], ['jrtg', 'soetta', J], ['soetta', 'endap', J],
  ['blokm', 'ui', J], ['ui', 'jrdb', J], ['jrdb', 'margonda', J], ['margonda', 'kebunraya', J], ['kebunraya', 'puncak', J],
  ['c2', 'tdlr', J], ['tdlr', 'residence', J], ['residence', 'sp', J], ['sp', 'ant', J], ['ant', 'jrlr', J],
  ['kotatua', 'jrju', J], ['jrju', 'ancol', J],
  // Tol Dalam Kota
  ['td1', 'tdbk', TD], ['tdbk', 'td2', TD], ['td2', 'tdlr', TD], ['tdlr', 'tdjs', TD], ['tdjs', 'td3', TD], ['td3', 'tdtg', TD], ['tdtg', 'td4', TD], ['td4', 'tdju', TD], ['tdju', 'td1', TD],
  // JORR (lingkar luar)
  ['jr1', 'jrbk', JR], ['jrbk', 'jr2', JR], ['jr2', 'jrlr', JR], ['jrlr', 'jrjs', JR], ['jrjs', 'jrjs2', JR], ['jrjs2', 'jr3', JR], ['jr3', 'jrdb', JR], ['jrdb', 'jrtg', JR], ['jrtg', 'jr4', JR], ['jr4', 'jrju', JR], ['jrju', 'jr1', JR],
  // JORR 2 (lingkar luar kedua) + gerbang masuk dari wilayah
  ['j21', 'j2bk', J2], ['j2bk', 'j22', J2], ['j22', 'j2js', J2], ['j2js', 'j23', J2], ['j23', 'j2db', J2], ['j2db', 'j2tg', J2], ['j2tg', 'j24', J2], ['j24', 'j2ju', J2], ['j2ju', 'j21', J2],
  ['kotatua', 'j2ju', J2], ['bekasi', 'j2bk', J2], ['gbk', 'j2js', J2], ['soetta', 'j2tg', J2], ['kebunraya', 'j2db', J2]
];
export const ROAD_W = 16;
export const TOLLS = {
  td: { n: 'Tol Dalam Kota', fee: 2 },
  jr: { n: 'JORR', fee: 3 },
  j2: { n: 'JORR 2', fee: 4 }
};
export const isToll = (t) => t !== J;

// Tempat (titik jemput/antar) dengan ikon.
const DEF = {
  residence: { n: 'Langit Residence', i: '🏢', isl: 'LR', side: 'kiri' },
  pool: { n: 'Pool Kemayoran', i: '🚖', isl: 'JP', side: 'kiri' },
  monas: { n: 'Monas', i: '🗼', isl: 'JP' },
  istiqlal: { n: 'Masjid Istiqlal', i: '🕌', isl: 'JP' },
  hi: { n: 'Bundaran HI', i: '⛲', isl: 'JP' },
  gambir: { n: 'Stasiun Gambir', i: '🚉', isl: 'JP' },
  kotatua: { n: 'Kota Tua', i: '🏛️', isl: 'JU' },
  ancol: { n: 'Ancol', i: '🎡', isl: 'JU' },
  priok: { n: 'Tanjung Priok', i: '⚓', isl: 'JU' },
  bekasi: { n: 'Kota Bekasi', i: '🏙️', isl: 'BK' },
  stbekasi: { n: 'Stasiun Bekasi', i: '🚉', isl: 'BK', side: 'kiri' },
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
  spklu: { n: 'SPKLU Langit Residence', i: '⚡', isl: 'LR', node: 'sp', noBadge: true },
  antre: { n: 'Antrean SPKLU', i: '', isl: 'LR', node: 'ant' },
  bengkel: { n: 'Bengkel Langit', i: '🔧', isl: 'BK' }
};
for (const k in DEF) DEF[k].node = DEF[k].node || k;
export const PLACES = DEF;
export const START = 'residence';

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
export const padKey = (k) => (PAD_NODE[k] ? k : START); // posisi lama (versi sebelumnya) -> Langit Residence

// Tempat yang bisa jadi titik jemput/antar penumpang.
export const STOPS = Object.keys(DEF).filter((k) => !['spklu', 'antre', 'bengkel', 'residence'].includes(k));
export const KM = 30; // satuan dunia per km
export const DRAIN = 0.8; // % baterai per km

// ---------- rute ----------
// Waktu tempuh per satuan dunia (ms): tol lebih cepat dari jalan biasa.
export const SPEED = { j: 6, td: 3.2, jr: 2.8, j2: 2.5 };
export const segLen = (p, q) => Math.abs(NODES[p][0] - NODES[q][0]) + Math.abs(NODES[p][1] - NODES[q][1]);
const ADJ = {};
for (const [p, q, t] of EDGES) {
  (ADJ[p] = ADJ[p] || []).push([q, t]);
  (ADJ[q] = ADJ[q] || []).push([p, t]);
}
export const NEIGHBORS = ADJ;
export function edgeType(p, q) {
  const e = (ADJ[p] || []).find(([n]) => n === q);
  return e ? e[1] : J;
}
// Rute tercepat (tol boleh) atau rute jalan biasa saja (tol = false). Mengembalikan simpul, panjang, waktu, tarif.
export function shortestPath(from, to, tol = false) {
  if (from === to) return { nodes: [from], len: 0, ms: 0, fee: 0, tolls: [] };
  const d = { [from]: 0 }, prev = {}, done = new Set();
  for (;;) {
    let u = null;
    for (const k in d) if (!done.has(k) && (u === null || d[k] < d[u])) u = k;
    if (u === null) return null;
    if (u === to) break;
    done.add(u);
    for (const [v, t] of ADJ[u] || []) {
      if (!tol && t !== J) continue;
      const nd = d[u] + segLen(u, v) * SPEED[t];
      if (d[v] === undefined || nd < d[v]) { d[v] = nd; prev[v] = u; }
    }
  }
  const nodes = [to];
  while (nodes[0] !== from) nodes.unshift(prev[nodes[0]]);
  return summarize(nodes);
}
// Panjang, waktu tempuh, dan tarif tol (dibayar sekali per masuk ruas tol yang berbeda).
export function summarize(nodes) {
  let len = 0, ms = 0, fee = 0, last = J;
  const tolls = [];
  for (let i = 1; i < nodes.length; i++) {
    const t = edgeType(nodes[i - 1], nodes[i]), l = segLen(nodes[i - 1], nodes[i]);
    len += l; ms += l * SPEED[t];
    if (t !== J && t !== last) { fee += TOLLS[t].fee; tolls.push(t); }
    last = t;
  }
  return { nodes, len, ms: Math.round(ms), fee, tolls };
}
export function padRoute(fromPad, toPad, tol = false) {
  return shortestPath(PAD_NODE[padKey(fromPad)], PAD_NODE[padKey(toPad)], tol);
}

// Bayaran dihitung dari jarak jalan biasa (adil, tidak tergantung pilihan tol).
export const payFor = (len2) => Math.round(len2 / KM) + 3;
// Lama berkendara satu kaki (ms, kecepatan normal): mulai + berhenti + jalan.
export const driveMs = (route) => 900 + (route ? route.ms : 0);
// Server menolak penyelesaian lebih cepat dari ini (75% waktu kedua kaki).
export const minTripMs = (r1, r2) => Math.round(0.75 * (driveMs(r1) + driveMs(r2)));

export const CHARGE = { reg: { cost: 3 }, fast: { cost: 8 }, sun: { cost: 0 }, petir: { cost: 15 } };
export const SKIP_COST = 4;
export const DEREK_COST = 10;
export const SERVIS_COST = 12; // servis di Bengkel Langit mengembalikan kondisi taksi ke 100%

// ---------- jam & cuaca Kota Langit (sama untuk semua pemain, dihitung dari waktu server) ----------
// 1 detik nyata = 4 menit Kota Langit -> 1 hari Kota Langit = 6 menit nyata (satu order ±40-80 menit Kota Langit).
export const GAME_EPOCH = Date.UTC(2026, 10, 1, 0, 0, 0); // hari ke-1, pukul 06.00
export const GAME_RATE = 4; // menit Kota Langit per detik nyata
export function gameClock(nowMs) {
  const mins = ((nowMs - GAME_EPOCH) / 1000) * GAME_RATE + 6 * 60;
  const day = Math.floor(mins / 1440) + 1;
  const m = ((mins % 1440) + 1440) % 1440;
  return { day, h: Math.floor(m / 60), m: Math.floor(m % 60), minutes: m };
}
// Cuaca berganti tiap 3 jam Kota Langit, acak tapi tetap (sama di semua perangkat).
export const WEATHER = {
  cerah: { n: 'Cerah', ico: '☀️' },
  berawan: { n: 'Berawan', ico: '⛅' },
  hujan: { n: 'Hujan', ico: '🌧️', slow: 1.15 },
  badai: { n: 'Badai petir', ico: '⛈️', slow: 1.3 }
};
function hash32(n) {
  let x = n | 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
export function weatherAt(nowMs) {
  const g = gameClock(nowMs);
  const block = (g.day * 8) + Math.floor(g.h / 3);
  const r = hash32(block * 2654435761);
  const k = r < 0.45 ? 'cerah' : r < 0.72 ? 'berawan' : r < 0.92 ? 'hujan' : 'badai';
  return { k, ...WEATHER[k] };
}

// Kota Langit · peta bersama. Dipakai oleh game di browser (coba-narik.js) DAN server (functions/api/main.js),
// supaya jarak, bayaran, dan durasi minimum perjalanan dihitung dari koordinat yang sama.

export const C = 0.866;
// Proyeksi isometrik: titik (a, b, z) di pulau berasal o -> koordinat layar.
export const P = (o, a, b, z = 0) => [o[0] + (a - b) * C, o[1] + (a + b) * 0.5 - z];

export const ISL = {
  A: { o: [660, 100], s: 120, n: 'Akademi Pilot' },
  T: { o: [150, 110], s: 120, n: 'Terminal Langit' },
  M: { o: [400, 200], s: 230, n: 'Pusat Kota' },
  K: { o: [660, 340], s: 110, n: 'Pasar Pelangi' },
  R: { o: [140, 345], s: 110, n: 'Rumah Awan' }
};

const DEF = {
  terminal: { n: 'Terminal Langit', i: 'T', a: 92, b: 92 },
  akademi: { n: 'Akademi Pilot', i: 'A', a: 90, b: 92 },
  balai: { n: 'Balai Kota', i: 'M', a: 48, b: 110 },
  rusun: { n: 'Rusun Mendung', i: 'M', a: 172, b: 74 },
  rumah: { n: 'Rumah Awan', i: 'R', a: 78, b: 82 },
  pasar: { n: 'Pasar Pelangi', i: 'K', a: 82, b: 82 },
  spklu: { n: 'SPKLU Langit', i: 'M', a: 127, b: 156 },
  antre: { n: 'Antrean SPKLU', i: 'M', a: 192, b: 160 }
};

// Membuat salinan baru setiap dipanggil (game mengubah objeknya).
export function makePads() {
  const out = {};
  for (const k in DEF) {
    const p = { ...DEF[k], k };
    const [x, y] = P(ISL[p.i].o, p.a, p.b);
    p.x = x; p.y = y;
    out[k] = p;
  }
  return out;
}

export const STOPS = ['terminal', 'akademi', 'balai', 'rusun', 'rumah', 'pasar'];
export const KM = 24; // piksel peta per km
export const DRAIN = 0.8; // % baterai per km
export const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

// Aturan bayaran dan durasi (server memakai ini untuk GMV; game memakai yang sama untuk tampilan).
export const payFor = (d2) => Math.round(d2 / KM) + 3;
// Lama terbang satu kaki perjalanan pada kecepatan normal (ms): lepas landas + jelajah + mendarat + rute tumbuh.
export const flightMs = (d) => 650 + 1100 + d * 8 + 650 + 550;
// Server menolak penyelesaian lebih cepat dari ini (75% waktu terbang kedua kaki).
export const minTripMs = (d1, d2) => Math.round(0.75 * (flightMs(d1) + flightMs(d2)));

export const CHARGE = {
  reg: { cost: 3 },
  fast: { cost: 8 },
  sun: { cost: 0 },
  petir: { cost: 15 }
};
export const SKIP_COST = 4;
export const DEREK_COST = 10;

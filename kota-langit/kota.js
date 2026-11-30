// Kota Langit · penggambar kota isometrik.
// Jabodetabek di atas awan: pulau wilayah, jalan biasa, jembatan layang, tiga tol layang (Tol Dalam Kota, JORR, JORR 2),
// Langit Residence (rumah semua driver), Bengkel Langit, landmark, ikon tempat, cuaca, dan taksi listrik toska (#2DCCD3).
import {
  O, P, W2S, VIEW, ISL, NODES, EDGES, ROAD_W, TOLLS, SIGNS, SPEED, makePads, shortestPath, summarize, edgeType, NEIGHBORS, KRL, SPKLU_STASIUN, DEPOTS
} from '/kota-langit/peta.js?v=105';

const NS = 'http://www.w3.org/2000/svg';
const TOLLZ = 13; // ketinggian dek tol layang
const RAMP = 34; // panjang tanjakan dari gerbang tol ke dek layang
const GATE_MS = 700; // jeda di gerbang tol (tap kartu, palang terbuka)
const TOLL_W = 28; // jalan tol lebih lebar dari jalan biasa (ROAD_W)

// ---------- fase waktu (jam Kota Langit) ----------
export const PHASES = [
  { k: 'dinihari', n: 'Dini hari', ico: '🌄', from: 3 * 60, sky: ['#1d1f4f', '#5b4a86'], tint: '#5a4c90', op: 0.6, moon: [1010, 140], stars: 0.6, dark: true, lights: true },
  { k: 'pagi', n: 'Pagi', ico: '🌅', from: 5 * 60, sky: ['#ffd6a8', '#c4e9f3'], tint: '#ffd6ad', op: 0.28, sun: [190, 210], sunR: 24, sunC: '#ffc46b', sunlit: true },
  { k: 'siang', n: 'Siang', ico: '☀️', from: 10 * 60, sky: ['#8fd3f0', '#e9f8fb'], tint: '#ffffff', op: 0, sun: [590, 70], sunR: 22, sunC: '#ffce00', sunlit: true },
  { k: 'sore', n: 'Sore', ico: '🌤️', from: 15 * 60, sky: ['#ffe0a3', '#c2e4ee'], tint: '#ffcf8a', op: 0.26, sun: [990, 170], sunR: 24, sunC: '#ffb347', sunlit: true },
  { k: 'senja', n: 'Senja', ico: '🌇', from: 17 * 60 + 30, sky: ['#ff8a5c', '#6b4c9a'], tint: '#ff9a7a', op: 0.5, sun: [1090, 300], sunR: 36, sunC: '#ff6f3c', dark: true, lights: true },
  { k: 'malam', n: 'Malam', ico: '🌙', from: 19 * 60, sky: ['#0b2a4a', '#071423'], tint: '#2a3b7a', op: 0.72, moon: [200, 130], stars: 0.85, dark: true, lights: true },
  { k: 'tengahmalam', n: 'Tengah malam', ico: '🌌', from: 23 * 60, sky: ['#03070f', '#0a1330'], tint: '#18204a', op: 0.82, moon: [590, 80], stars: 1, dark: true, lights: true }
];
// Fase untuk menit-ke dalam sehari (00.00-03.00 termasuk tengah malam).
export function phaseAtMin(m) {
  let p = PHASES[PHASES.length - 1];
  for (const ph of PHASES) if (m >= ph.from) p = ph;
  return m < PHASES[0].from ? PHASES[PHASES.length - 1] : p;
}
export const phaseAt = (d) => phaseAtMin(d.getHours() * 60 + d.getMinutes());
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const f1 = (v) => (+v).toFixed(1);
export function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const pts = (a) => a.map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ');
export function box(g, o, a, b, sa, sb, z0, z1, cls) {
  el('polygon', { class: cls + '-l', points: pts([P(o, a, b + sb, z0), P(o, a + sa, b + sb, z0), P(o, a + sa, b + sb, z1), P(o, a, b + sb, z1)]) }, g);
  el('polygon', { class: cls + '-r', points: pts([P(o, a + sa, b, z0), P(o, a + sa, b + sb, z0), P(o, a + sa, b + sb, z1), P(o, a + sa, b, z1)]) }, g);
  el('polygon', { class: cls + '-top', points: pts([P(o, a, b, z1), P(o, a + sa, b, z1), P(o, a + sa, b + sb, z1), P(o, a, b + sb, z1)]) }, g);
}
const flat = (g, a0, a1, b0, b1, z, cls) => el('polygon', { class: cls, points: pts([W2S(a0, b0, z), W2S(a1, b0, z), W2S(a1, b1, z), W2S(a0, b1, z)]) }, g);
const wbox = (g, a, b, sa, sb, z0, z1, cls) => box(g, O, a, b, sa, sb, z0, z1, cls);

// ---------- landmark: gedung untuk setiap tempat (otomatis menurut ikon) + bangunan khusus ----------
const hsh = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const CAT = [
  ['tall', '🏢🏙️🏬'], ['mall', '🛍️🛒🧺🧵📱🍴🍜🎬'], ['station', '🚉🚇🚆🚈🚄🚌'], ['civic', '🏥🎓🏫🏛️🖼️🎭'],
  ['mosque', '🕌'], ['church', '⛪'], ['green', '🌳🦒⛺🌾🍊'], ['water', '💧🚣🛶⛵🐟🐠⛲'], ['beach', '🏖️'], ['stadium', '🏟️⚽🚴🏎️'],
  ['factory', '🏭'], ['houses', '🏘️🏠'], ['air', '✈️🛫🛬'], ['wheel', '🎡'], ['tent', '🎪'], ['pagoda', '🏯'], ['mount', '⛰️'], ['lot', '🅿️🚖'], ['port', '⚓']
];
const catOf = (ico) => { for (const [c, s] of CAT) if (ico && s.includes(ico)) return c; return 'civic'; };
function landmarks(g, PADS) {
  const L = [];
  const add = (d, fn) => L.push([d, fn]);
  const treeAt = (a, b, r = 6) => add(a + b, () => {
    const [x, y] = W2S(a, b);
    el('rect', { x: x - 1.5, y: y - 7, width: 3, height: 7, class: 'trunk' }, g);
    el('circle', { cx: x, cy: y - 11, r, class: 'leaf' }, g);
  });
  // persegi bangunan di sisi dalam jalan lingkar, menghadap jalan
  let LAST = null;
  const lot = (p, wid, dep) => {
    const off = ROAD_W / 2 + 3;
    if (p.ib) { const b0 = p.ib > 0 ? p.b + off : p.b - off - dep; return (LAST = [p.a - wid / 2, b0, wid, dep]); }
    const a0 = p.ia > 0 ? p.a + off : p.a - off - dep; return (LAST = [a0, p.b - wid / 2, dep, wid]);
  };
  // titik tempel papan nama di atap tiap bangunan: [a, b, z]
  const ANCH = {};
  const TOP = { mall: 18, station: 11, civic: 22, church: 26, mosque: 20, green: 14, water: 4, beach: 6, stadium: 8, factory: 16, garage: 16, houses: 11, air: 14, wheel: 44, tent: 22, pagoda: 27, mount: 46, lot: 4, port: 10 };
  const SPECIAL = new Set(['monas', 'residence', 'spklu', 'antre', 'soetta']);
  for (const k in PADS) {
    const p = PADS[k];
    if (SPECIAL.has(k)) continue;
    const h = hsh(k), c = k === 'bengkel' ? 'garage' : catOf(p.i);
    const pal = ['b', 'w', 'g'][h % 3];
    const D = (a0, b0, sa, sb) => a0 + b0 + sa + sb;
    if (c === 'tall') {
      const [a0, b0, sa, sb] = lot(p, 16, 16), hh = 34 + (h % 40);
      add(D(a0, b0, sa, sb), () => { wbox(g, a0, b0, sa, sb, 0, hh, pal === 'g' ? 'b' : pal); wbox(g, a0 + 2, b0 + 2, sa - 4, sb - 4, hh, hh + 4, 'g'); });
    } else if (c === 'mall') {
      const [a0, b0, sa, sb] = lot(p, 24, 18), hh = 12 + (h % 8);
      add(D(a0, b0, sa, sb), () => { wbox(g, a0, b0, sa, sb, 0, hh, 'w'); wbox(g, a0 - 1, b0 - 1, sa + 2, sb + 2, hh, hh + 3, h % 2 ? 'r' : 'b'); });
    } else if (c === 'station') {
      const [a0, b0, sa, sb] = lot(p, 26, 12);
      add(D(a0, b0, sa, sb), () => { wbox(g, a0, b0, sa, sb, 0, 8, 'w'); wbox(g, a0 - 1, b0 - 1, sa + 2, sb + 2, 8, 11, 'g'); });
    } else if (c === 'civic' || c === 'church') {
      const [a0, b0, sa, sb] = lot(p, 18, 16), hh = 14 + (h % 10);
      add(D(a0, b0, sa, sb), () => { wbox(g, a0, b0, sa, sb, 0, hh, 'w'); wbox(g, a0 - 1, b0 - 1, sa + 2, sb + 2, hh, hh + 3, c === 'church' ? 'b' : 'r'); if (c === 'church') wbox(g, a0 + sa / 2 - 2, b0 + sb / 2 - 2, 4, 4, hh + 3, hh + 22, 'w'); });
    } else if (c === 'mosque') {
      const [a0, b0, sa, sb] = lot(p, 18, 18);
      add(D(a0, b0, sa, sb), () => { wbox(g, a0, b0, sa, sb, 0, 12, 'w'); const [x, y] = W2S(a0 + sa / 2, b0 + sb / 2, 12); el('ellipse', { cx: x, cy: y - 4, rx: 9, ry: 7, class: 'dome' }, g); wbox(g, a0 + sa - 3, b0, 3, 3, 0, 34, 'w'); });
    } else if (c === 'green') {
      const [a0, b0, sa, sb] = lot(p, 22, 20);
      add(D(a0, b0, 0, 0) - 1, () => el('polygon', { class: 'park', points: pts([W2S(a0, b0, 0.2), W2S(a0 + sa, b0, 0.2), W2S(a0 + sa, b0 + sb, 0.2), W2S(a0, b0 + sb, 0.2)]) }, g));
      treeAt(a0 + 5, b0 + 5, 6); treeAt(a0 + sa - 5, b0 + 6, 7); treeAt(a0 + sa / 2, b0 + sb - 5, 6);
    } else if (c === 'water' || c === 'beach') {
      const [a0, b0, sa, sb] = lot(p, 24, 20);
      add(D(a0, b0, 0, 0), () => {
        el('polygon', { class: c === 'beach' ? 'sand' : 'water', points: pts([W2S(a0, b0, 0.2), W2S(a0 + sa, b0, 0.2), W2S(a0 + sa, b0 + sb, 0.2), W2S(a0, b0 + sb, 0.2)]) }, g);
        if (c === 'beach') { const [x, y] = W2S(a0 + sa / 2, b0 + sb / 2); el('path', { d: `M${f1(x - 8)} ${f1(y - 10)} q8 -8 16 0z`, class: 'umb' }, g); el('line', { x1: x, y1: y - 10, x2: x, y2: y, class: 'spoke' }, g); }
        if (p.i === '⛲') { const [x, y] = W2S(a0 + sa / 2, b0 + sb / 2); el('rect', { x: x - 1.5, y: y - 12, width: 3, height: 12, class: 'pole' }, g); }
      });
    } else if (c === 'stadium') {
      const [a0, b0, sa, sb] = lot(p, 26, 22);
      add(D(a0, b0, sa, sb), () => { const [x, y] = W2S(a0 + sa / 2, b0 + sb / 2); el('ellipse', { cx: x, cy: y, rx: 20, ry: 11, class: 'stadium' }, g); el('ellipse', { cx: x, cy: y - 2, rx: 13, ry: 6.5, class: 'field' }, g); });
    } else if (c === 'factory' || c === 'garage') {
      const [a0, b0, sa, sb] = lot(p, 24, 18);
      add(D(a0, b0, sa, sb), () => {
        wbox(g, a0, b0, sa, sb, 0, 13, c === 'garage' ? 'bkl' : 'w'); wbox(g, a0 - 1, b0 - 1, sa + 2, sb + 2, 13, 15, c === 'garage' ? 'r' : 'b');
        if (c === 'factory') wbox(g, a0 + 3, b0 + 3, 4, 4, 15, 34, 'w');
        else { const fa = p.ib ? [a0 + 6, p.ib > 0 ? b0 : b0 + sb] : [p.ia > 0 ? a0 : a0 + sa, b0 + 6]; const q = p.ib ? (z) => W2S(fa[0] + 12, fa[1], z) : (z) => W2S(fa[0], fa[1] + 12, z); el('polygon', { class: 'door', points: pts([W2S(fa[0], fa[1], 1), q(1), q(10), W2S(fa[0], fa[1], 10)]) }, g); }
      });
    } else if (c === 'houses') {
      const [a0, b0, sa, sb] = lot(p, 26, 18);
      const s1 = 10;
      [[0, 0], [14, 4]].forEach(([da, db]) => { const aa = a0 + (p.ib ? da : db), bb = b0 + (p.ib ? db : da); add(aa + bb + 2 * s1, () => { wbox(g, aa, bb, s1, s1, 0, 8, 'w'); wbox(g, aa - 1, bb - 1, s1 + 2, s1 + 2, 8, 11, h % 2 ? 'r' : 'g'); }); });
    } else if (c === 'air') {
      const [a0, b0, sa, sb] = lot(p, 28, 16);
      add(D(a0, b0, sa, sb), () => { wbox(g, a0, b0, sa, sb, 0, 11, 'w'); wbox(g, a0 - 2, b0 - 2, sa + 4, sb + 4, 11, 14, 'g'); });
    } else if (c === 'wheel') {
      const [a0, b0, sa, sb] = lot(p, 20, 20);
      add(D(a0, b0, sa, sb), () => { const [bx2, by2] = W2S(a0 + sa / 2, b0 + sb / 2); const [x, y] = W2S(a0 + sa / 2, b0 + sb / 2, 26); el('line', { x1: bx2, y1: by2, x2: x, y2: y, class: 'spoke' }, g); el('circle', { cx: x, cy: y, r: 17, class: 'wheel' }, g); for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; el('line', { x1: x, y1: y, x2: x + Math.cos(t) * 17, y2: y + Math.sin(t) * 17, class: 'spoke' }, g); } });
    } else if (c === 'tent') {
      const [a0, b0, sa, sb] = lot(p, 22, 20);
      add(D(a0, b0, sa, sb), () => { wbox(g, a0, b0, sa, sb, 0, 8, 'w'); const [x, y] = W2S(a0 + sa / 2, b0 + sb / 2, 8); el('path', { d: `M${f1(x - 16)} ${f1(y + 4)} L${f1(x)} ${f1(y - 16)} L${f1(x + 16)} ${f1(y + 4)}z`, class: 'tentc' }, g); });
    } else if (c === 'pagoda') {
      const [a0, b0, sa, sb] = lot(p, 18, 18);
      add(D(a0, b0, sa, sb), () => { for (let i = 0; i < 3; i++) { wbox(g, a0 + i * 2, b0 + i * 2, sa - i * 4, sb - i * 4, i * 9, i * 9 + 6, 'w'); wbox(g, a0 + i * 2 - 1, b0 + i * 2 - 1, sa - i * 4 + 2, sb - i * 4 + 2, i * 9 + 6, i * 9 + 9, 'r'); } });
    } else if (c === 'mount') {
      const [a0, b0, sa, sb] = lot(p, 30, 22);
      add(D(a0, b0, sa, sb), () => { const [x1, y1] = W2S(a0, b0 + sb), [x2, y2] = W2S(a0 + sa, b0), [x3, y3] = W2S(a0 + sa, b0 + sb); const [px, py] = W2S(a0 + sa / 2, b0 + sb / 2, 44); el('polygon', { points: pts([[x1, y1], [px, py], [x2, y2], [x3, y3]]), class: 'mount' }, g); el('polygon', { points: pts([[px, py], [px - 8, py + 11], [px + 7, py + 12]]), class: 'snow' }, g); });
    } else if (c === 'lot') {
      const [a0, b0, sa, sb] = lot(p, 26, 18);
      add(D(a0, b0, 0, 0), () => { el('polygon', { class: 'lot', points: pts([W2S(a0, b0, 0.2), W2S(a0 + sa, b0, 0.2), W2S(a0 + sa, b0 + sb, 0.2), W2S(a0, b0 + sb, 0.2)]) }, g); });
      if (k.startsWith('pool')) { const [a0b, b0b, sab, sbb] = lot(p, 12, 10); add(D(a0b, b0b, sab, sbb) + 1, () => wbox(g, a0b + 7, b0b + 4, sab, sbb, 0, 10, 'g')); }
    } else if (c === 'port') {
      const [a0, b0, sa, sb] = lot(p, 24, 18);
      add(D(a0, b0, sa, sb), () => { wbox(g, a0, b0, 10, 8, 0, 8, 'r'); wbox(g, a0 + 12, b0 + 6, 10, 8, 0, 8, 'b'); wbox(g, a0 + sa - 4, b0 + 2, 3, 3, 0, 36, 'w'); });
    }
    if (LAST) ANCH[k] = [LAST[0] + LAST[2] / 2, LAST[1] + LAST[3] / 2, c === 'tall' ? 38 + (h % 40) : TOP[c] || 16, c];
    LAST = null;
  }
  // Jakarta Pusat: Medan Merdeka + Monas di tengah
  const jp = ISL.JP, ca = jp.a0 + jp.sa / 2, cb = jp.b0 + jp.sb / 2;
  ANCH.monas = [ca, cb, 74, 'mount'];
  add(ca + cb - 200, () => el('polygon', { class: 'park', points: pts([W2S(ca - 52, cb - 52, 0.2), W2S(ca + 52, cb - 52, 0.2), W2S(ca + 52, cb + 52, 0.2), W2S(ca - 52, cb + 52, 0.2)]) }, g));
  add(ca + cb + 24, () => {
    wbox(g, ca - 12, cb - 12, 24, 24, 0, 5, 'w'); wbox(g, ca - 4, cb - 4, 8, 8, 5, 62, 'w'); wbox(g, ca - 6, cb - 6, 12, 12, 30, 34, 'w');
    const [x, y] = W2S(ca, cb, 68);
    el('path', { d: `M${f1(x)} ${f1(y - 8)} q5 6 0 10 q-5 -4 0 -10z`, class: 'flame' }, g);
  });
  [[-40, -40], [40, -40], [-40, 40], [40, 40], [-25, 30], [30, -25]].forEach(([da, db]) => treeAt(ca + da, cb + db, 6));
  // Bandara: menara kontrol + pesawat
  const ap = ISL.AP, aa = ap.a0 + ap.sa / 2, ab = ap.b0 + ap.sb / 2;
  ANCH.soetta = [aa, ab, 56, 'tall'];
  add(aa + ab + 12, () => { wbox(g, aa - 3, ab - 3, 6, 6, 0, 44, 'w'); wbox(g, aa - 6, ab - 6, 12, 12, 44, 52, 'b'); });
  add(aa + ab + 40, () => { const [x, y] = W2S(aa, ab + 40, 2); el('text', { x, y, class: 'plane', 'text-anchor': 'middle' }, g).textContent = '✈️'; });
  // Langit Residence: tiga menara mewah + gedung parkir bertingkat
  const lr = ISL.LR.ring;
  ANCH.residence = [lr.a0 + 19, lr.b0 + 17, 100, 'tall'];
  [[lr.a0 + 12, 14, 92], [lr.a0 + 30, 12, 76], [lr.a0 + 46, 13, 84]].forEach(([a, s, hh]) => add(a + lr.b0 + 10 + 2 * s, () => { wbox(g, a, lr.b0 + 10, s, s, 0, hh, 'lux'); wbox(g, a + 2, lr.b0 + 12, s - 4, s - 4, hh, hh + 5, 'g'); }));
  add(lr.a0 + 12 + lr.b0 + 32 + 44, () => { for (let lv = 0; lv < 4; lv++) { wbox(g, lr.a0 + 12, lr.b0 + 32, 22, 20, lv * 8, lv * 8 + 6, 'pk'); wbox(g, lr.a0 + 14, lr.b0 + 34, 18, 16, lv * 8 + 6, lv * 8 + 8, 'pk2'); } });
  L.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
  return ANCH;
}
// ---------- lampu kota: tiang lampu di tepi jalan lingkar pulau dan di median tol, menyala saat malam ----------
let HEMAT = false; // mode hemat: lebih sedikit elemen untuk ponsel kelas bawah
function streetLights(poleG, glowG) {
  const posts = []; // [a, b, z0]
  for (const k in ISL) {
    const r = ISL[k].ring, o = 12;
    const sides = [[r.a0 - o, r.b0 - o, r.a1 + o, r.b0 - o], [r.a1 + o, r.b0 - o, r.a1 + o, r.b1 + o], [r.a1 + o, r.b1 + o, r.a0 - o, r.b1 + o], [r.a0 - o, r.b1 + o, r.a0 - o, r.b0 - o]];
    for (const [a0, b0, a1, b1] of sides) {
      const len = Math.abs(a1 - a0) + Math.abs(b1 - b0), n = Math.max(1, Math.round(len / (HEMAT ? 110 : 55)));
      for (let i = 0; i < n; i++) posts.push([a0 + ((a1 - a0) * i) / n, b0 + ((b1 - b0) * i) / n, 0]);
    }
  }
  for (const [p, q, t] of EDGES) {
    if (t === 'j') continue;
    const len = segLenAB(p, q), n = Math.floor(len / 80);
    for (let i = 1; i <= n; i++) { const s = (len * i) / (n + 1); const [pa, pb] = NODES[p], [qa, qb] = NODES[q]; const u = s / len; posts.push([pa + (qa - pa) * u, pb + (qb - pb) * u, tollZ(p, q, s)]); }
  }
  let d = '';
  for (const [a, b, z] of posts) {
    const [x, y] = W2S(a, b, z), [x2, y2] = W2S(a, b, z + 15);
    d += `M${f1(x)} ${f1(y)}V${f1(y2)}h3`;
    if (!HEMAT) el('circle', { cx: f1(x2 + 3), cy: f1(y2 + 1), r: 6, class: 'lamp-glow' }, glowG);
    el('circle', { cx: f1(x2 + 3), cy: f1(y2 + 1), r: 1.8, class: 'lamp-bulb' }, glowG);
  }
  el('path', { d, class: 'lamp-pole' }, poleG);
}
const segLenAB = (p, q) => Math.abs(NODES[p][0] - NODES[q][0]) + Math.abs(NODES[p][1] - NODES[q][1]);

// ---------- jalan, jembatan, tol ----------
function insideIsland(a, b) {
  for (const k in ISL) { const i = ISL[k]; if (a >= i.a0 && a <= i.a0 + i.sa && b >= i.b0 && b <= i.b0 + i.sb) return true; }
  return false;
}
// Ruas dibagi jadi bagian di atas pulau dan di atas awan.
function segments() {
  const out = [];
  for (const [p, q, t] of EDGES) {
    const [a1, b1] = NODES[p], [a2, b2] = NODES[q];
    const alongA = b1 === b2;
    const lo = alongA ? Math.min(a1, a2) : Math.min(b1, b2), hi = alongA ? Math.max(a1, a2) : Math.max(b1, b2), c = alongA ? b1 : a1;
    let cur = null;
    for (let s = lo; s <= hi; s += 1) {
      const on = alongA ? insideIsland(s, c) : insideIsland(c, s);
      if (!cur || cur.on !== on) { if (cur) out.push(cur); cur = { on, s0: s, s1: s, alongA, c, t }; } else cur.s1 = s;
    }
    if (cur) out.push(cur);
  }
  return out;
}
const segRect = (sg, pad) => (sg.alongA ? [sg.s0 - pad, sg.s1 + pad, sg.c - ROAD_W / 2, sg.c + ROAD_W / 2] : [sg.c - ROAD_W / 2, sg.c + ROAD_W / 2, sg.s0 - pad, sg.s1 + pad]);
const atS = (sg, s) => (sg.alongA ? [s, sg.c] : [sg.c, s]);
function pillars(g, sg, zTop, zBot, every = 70) {
  const span = sg.s1 - sg.s0, n = Math.max(1, Math.round(span / every));
  for (let i = 0; i < n; i++) {
    const [a, b] = atS(sg, sg.s0 + ((i + 0.5) * span) / n);
    let top = zTop;
    if (sg.t !== 'j') for (const n2 in NODES) { if (!isGate(n2)) continue; const d = Math.abs(NODES[n2][0] - a) + Math.abs(NODES[n2][1] - b); if (d < RAMP) top = Math.min(top, (TOLLZ * d) / RAMP - 5); }
    wbox(g, a - 3, b - 3, 6, 6, zBot, Math.max(zBot + 1, top), 'pil');
  }
}
function rails(g, sg, a0, a1, b0, b1, z, cls) {
  const rail = (side) => {
    const [p, q] = sg.alongA ? [W2S(a0, side, z), W2S(a1, side, z)] : [W2S(side, b0, z), W2S(side, b1, z)];
    el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: cls }, g);
  };
  rail(sg.alongA ? b0 : a0); rail(sg.alongA ? b1 : a1);
}
function drawBridge(g, sg) {
  pillars(g, sg, -6, -90);
  const [a0, a1, b0, b1] = segRect(sg, ROAD_W / 2); // menyatu dengan jalan pulau & tikungan
  wbox(g, a0, b0, a1 - a0, b1 - b0, -6, 0, 'brg');
  rails(g, sg, a0, a1, b0, b1, 4, 'rail');
}
// simpul yang punya ruas jalan biasa = gerbang tol
const hasLocal = (n) => (NEIGHBORS[n] || []).some(([, t]) => t === 'j');
const isGate = hasLocal;
// ketinggian dek tol pada jarak s dari p di ruas p-q (turun ke 0 di gerbang)
function tollZ(p, q, s) {
  const len = Math.abs(NODES[p][0] - NODES[q][0]) + Math.abs(NODES[p][1] - NODES[q][1]);
  const r = Math.min(RAMP, len / 2);
  let z = TOLLZ;
  if (isGate(p)) z = Math.min(z, (TOLLZ * s) / r);
  if (isGate(q)) z = Math.min(z, (TOLLZ * (len - s)) / r);
  return z;
}
function drawTollEdge(g, p, q) {
  const [pa, pb] = NODES[p], [qa, qb] = NODES[q];
  const alongA = pb === qb, len = Math.abs(qa - pa) + Math.abs(qb - pb), hw = TOLL_W / 2;
  const at = (s, off, z) => (alongA ? W2S(pa + Math.sign(qa - pa) * s, pb + off, z) : W2S(pa + off, pb + Math.sign(qb - pb) * s, z));
  const r = Math.min(RAMP, len / 2);
  const cuts = [...new Set([0, isGate(p) ? r : 0, isGate(q) ? len - r : len, len])].sort((x, y) => x - y);
  for (let i = 1; i < cuts.length; i++) {
    const s0 = cuts[i - 1], s1 = cuts[i];
    if (s1 - s0 < 0.5) continue;
    const z0 = tollZ(p, q, s0), z1 = tollZ(p, q, s1);
    // sisi samping yang terlihat (ke arah +a / +b), lalu permukaan jalan
    el('polygon', { class: 'tol-l', points: pts([at(s0, hw, z0 - 5), at(s1, hw, z1 - 5), at(s1, hw, z1), at(s0, hw, z0)]) }, g);
    el('polygon', { class: 'tol-top', points: pts([at(s0, -hw, z0), at(s1, -hw, z1), at(s1, hw, z1), at(s0, hw, z0)]) }, g);
    for (const off of [-hw + 1, hw - 1]) { const [x1, y1] = at(s0, off, z0 + 2.5), [x2, y2] = at(s1, off, z1 + 2.5); el('line', { x1, y1, x2, y2, class: 'trail' }, g); }
    for (const off of [-hw / 2, hw / 2]) { const [x1, y1] = at(s0, off, z0 + 0.3), [x2, y2] = at(s1, off, z1 + 0.3); el('line', { x1, y1, x2, y2, class: 'road-line' }, g); }
    const [m1x, m1y] = at(s0, 0, z0 + 0.3), [m2x, m2y] = at(s1, 0, z1 + 0.3);
    el('line', { x1: m1x, y1: m1y, x2: m2x, y2: m2y, class: 'tol-median' }, g);
  }
}
// gerbang tol: kanopi melintang, gardu di tiap lajur, palang merah-putih
function drawPlaza(g, n) {
  const [na, nb] = NODES[n];
  const tn = (NEIGHBORS[n] || []).find(([, t]) => t !== 'j');
  if (!tn) return;
  const alongA = NODES[tn[0]][1] === nb, hw = TOLL_W / 2 + 4;
  // kotak dalam koordinat (sepanjang tol u, melintang v)
  const B = (u0, su, v0, sv, z0, z1, cls) => (alongA ? box(g, O, na + u0, nb + v0, su, sv, z0, z1, cls) : box(g, O, na + v0, nb + u0, sv, su, z0, z1, cls));
  for (const v of [-hw, hw - 2]) B(-1, 2, v, 2, 0, 12, 'canopy-post');
  for (const v of [-8, -1, 6]) B(-3, 6, v, 3, 0, 7, 'booth');
  B(-5, 10, -hw - 1, 2 * hw + 2, 12, 14.5, 'canopy');
  for (const v of [-11, -4, 3, 10]) {
    const [x1, y1] = alongA ? W2S(na + 4, nb + v, 3) : W2S(na + v, nb + 4, 3);
    const [x2, y2] = alongA ? W2S(na + 4, nb + v + 4, 3) : W2S(na + v + 4, nb + 4, 3);
    el('line', { x1, y1, x2, y2, class: 'barrier' }, g);
  }
}

// ---------- kota ----------
export function createCity(svg, opts = {}) {
  const reduce = !!opts.reduce, SP = opts.SP || 1;
  HEMAT = !!opts.hemat;
  const { W, H } = VIEW;
  const tween = (ms, fn, ease = easeInOut) => new Promise((res) => {
    ms = Math.max(16, ms * SP);
    const t0 = performance.now();
    const f = (now) => { const t = Math.min(1, (now - t0) / ms); fn(ease(t)); if (t < 1) requestAnimationFrame(f); else res(); };
    requestAnimationFrame(f);
  });

  const camG = el('g', {}, svg);
  const L = {};
  // tint (rona waktu) & cuaca di atas kota dan mobil; lampu, balon nama, ikon, efek tetap terang
  for (const k of ['sky', 'world', 'road', 'tollp', 'toll', 'land', 'route', 'ground', 'shadow', 'car', 'tint', 'weather', 'dukung', 'glow', 'badge', 'balloon', 'fx']) L[k] = el('g', {}, camG);
  // langit
  const stars = el('g', { class: 'stars kn-fade' }, L.sky);
  for (let i = 0; i < (HEMAT ? 25 : 70); i++) el('circle', { cx: (Math.random() * 1.3 - 0.15) * W, cy: Math.random() * H * 0.45 - 40, r: 0.6 + Math.random() * 1.1, fill: '#fff', 'fill-opacity': 0.35 + Math.random() * 0.6 }, stars);
  const sun = el('g', { class: 'kn-fade kn-sun' }, L.sky);
  const sunGlow = el('circle', { r: 36, opacity: 0.2 }, sun), sunDisk = el('circle', { r: 20 }, sun);
  const moon = el('g', { class: 'kn-fade kn-sun' }, L.sky);
  el('circle', { r: 18, fill: '#eef6f8' }, moon);
  el('circle', { cx: 4, cy: 3, r: 3, fill: '#c9d9de', opacity: 0.6 }, moon);
  el('circle', { cx: -6, cy: -5, r: 2, fill: '#c9d9de', opacity: 0.5 }, moon);
  const clouds = el('g', { class: 'clouds' }, L.sky);
  [[.1, .95, 90, 20], [.9, .93, 80, 18], [.6, .12, 90, 18], [.25, .85, 70, 16], [.95, .55, 60, 14], [.05, .45, 60, 14], [.35, .08, 70, 14], [.75, .78, 80, 16], [.15, .2, 70, 15]].forEach(([x, y, rx, ry]) => el('ellipse', { cx: x * W, cy: y * H, rx, ry, class: 'kn-cloud' }, clouds));
  const tint = el('rect', { x: -2500, y: -2500, width: W + 5000, height: H + 5000, class: 'tint kn-fade' }, L.tint);
  // cuaca: lapisan mendung + hujan
  const overcast = el('rect', { x: -2500, y: -2500, width: W + 5000, height: H + 5000, class: 'overcast kn-fade' }, L.weather);
  const rain = el('g', { class: 'rain' }, L.weather);
  // hujan digambar sebagai lapisan CSS di atas peta (.kn-rain), jauh lebih ringan daripada ratusan garis SVG
  let PH = null, WX = null;
  // Pudar halus; elemen yang sudah tak terlihat disembunyikan penuh supaya tidak ikut dirender (hemat untuk ponsel).
  function fadeTo(e, op) {
    op = +op || 0;
    clearTimeout(e._fadeT);
    if (op > 0) { if (e.style.display === 'none') { e.style.opacity = 0; e.style.display = ''; void e.getBoundingClientRect(); } e.style.opacity = op; }
    else { e.style.opacity = 0; e._fadeT = setTimeout(() => { if (+e.style.opacity === 0) e.style.display = 'none'; }, reduce ? 0 : 6200); }
  }
  function setPhase(ph) {
    PH = ph;
    // semua perubahan fase memakai transisi CSS (lihat .kn-fade) supaya pergantian waktu halus
    fadeTo(stars, WX && WX.k !== 'cerah' ? (ph.stars || 0) * 0.25 : ph.stars || 0);
    fadeTo(sun, ph.sun && (!WX || WX.k === 'cerah' || WX.k === 'berawan') ? 1 : 0);
    const sx = W / 1180, sy = H / 740;
    if (ph.sun) { sun.style.transform = `translate(${ph.sun[0] * sx}px, ${ph.sun[1] * sy}px)`; sunDisk.setAttribute('r', ph.sunR); sunGlow.setAttribute('r', ph.sunR * 1.8); sunDisk.setAttribute('fill', ph.sunC); sunGlow.setAttribute('fill', ph.sunC); }
    fadeTo(moon, ph.moon && (!WX || WX.k !== 'badai') ? 1 : 0);
    if (ph.moon) moon.style.transform = `translate(${ph.moon[0] * sx}px, ${ph.moon[1] * sy}px)`;
    tint.style.fill = ph.tint; fadeTo(tint, ph.dark ? ph.op : ph.op * 0.7);
    L.glow.style.display = ph.lights || (WX && (WX.k === 'hujan' || WX.k === 'badai')) ? '' : 'none';
  }
  function setWeather(w) {
    WX = w;
    const op = { cerah: 0, berawan: 0.16, hujan: 0.3, badai: 0.42 }[w.k];
    fadeTo(overcast, op);
    rain.style.display = w.k === 'hujan' || w.k === 'badai' ? '' : 'none';
    rain.classList.toggle('heavy', w.k === 'badai');
    clouds.classList.toggle('grey', w.k !== 'cerah');
    if (PH) setPhase(PH);
  }
  setPhase(opts.phase || phaseAt(new Date()));
  if (opts.weather) setWeather(opts.weather);

  // lintasan 1: pulau + jembatan biasa + tiang tol di atas awan, urut belakang ke depan
  const segs = segments();
  const items = [];
  for (const k in ISL) items.push([ISL[k].depth, () => {
    const i = ISL[k];
    wbox(L.world, i.a0 + 8, i.b0 + 8, i.sa - 16, i.sb - 16, -44, -28, 'is');
    wbox(L.world, i.a0, i.b0, i.sa, i.sb, -28, 0, i.k === 'LR' ? 'isl' : 'is');
  }]);
  for (const sg of segs.filter((s) => !s.on)) {
    const mid = (sg.s0 + sg.s1) / 2, d = sg.alongA ? mid + sg.c : sg.c + mid;
    if (sg.t === 'j') items.push([d, () => drawBridge(L.world, sg)]);
    else items.push([d, () => pillars(L.world, sg, TOLLZ - 5, -90, HEMAT ? 160 : 85)]);
  }
  items.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
  // lintasan 2: jalan biasa di atas pulau
  for (const sg of segs.filter((s) => s.on && s.t === 'j')) { const [a0, a1, b0, b1] = segRect(sg, ROAD_W / 2); flat(L.road, a0, a1, b0, b1, 0.3, 'road'); }
  // simpang & tikungan: tambalan aspal penuh, marka tengah berhenti sebelum simpang supaya sudut jalan menyatu rapi
  const jDeg = (n) => (NEIGHBORS[n] || []).filter(([, t]) => t === 'j');
  const isBend = (n) => { const e = jDeg(n); if (e.length !== 2) return e.length > 2; const [a, b] = NODES[n], [a1, b1] = NODES[e[0][0]], [a2, b2] = NODES[e[1][0]]; return (a1 === a) !== (a2 === a) || (b1 === b) !== (b2 === b); };
  for (const n in NODES) { if (!jDeg(n).length || !isBend(n)) continue; const [a, b] = NODES[n]; flat(L.road, a - ROAD_W / 2, a + ROAD_W / 2, b - ROAD_W / 2, b + ROAD_W / 2, 0.32, 'road'); }
  for (const [p, q, t] of EDGES) {
    if (t !== 'j') continue;
    const [pa, pb] = NODES[p], [qa, qb] = NODES[q], len = segLenAB(p, q);
    const cp = isBend(p) ? ROAD_W / 2 + 2 : 0, cq = isBend(q) ? ROAD_W / 2 + 2 : 0;
    if (len - cp - cq < 3) continue;
    const ua = (qa - pa) / len, ub = (qb - pb) / len;
    const [x1, y1] = W2S(pa + ua * cp, pb + ub * cp, 0.5), [x2, y2] = W2S(qa - ua * cq, qb - ub * cq, 0.5);
    el('line', { x1, y1, x2, y2, class: 'road-line' }, L.road);
  }
  streetLights(L.road, L.glow);
  // lintasan 3: tol layang (tiang pendek di atas pulau, lalu dek), selalu di atas jalan biasa
  for (const sg of segs.filter((s) => s.on && s.t !== 'j')) pillars(L.tollp, sg, TOLLZ - 5, 0, 60);
  // dek tol per ruas: layang di tengah, turun ke permukaan di setiap gerbang tol
  for (const [p, q, t] of EDGES) if (t !== 'j') drawTollEdge(L.toll, p, q);
  // gerbang tol (simpang dengan jalan biasa)
  // gerbang tol (sistem tertutup): gardu & kanopi di setiap pintu masuk/keluar
  const gates = new Set();
  for (const [p, q, t] of EDGES) if (t !== 'j') for (const n of [p, q]) if (isGate(n)) gates.add(n);
  [...gates].sort((m, n) => NODES[m][0] + NODES[m][1] - NODES[n][0] - NODES[n][1]).forEach((n) => drawPlaza(L.toll, n));
  // papan nama ruas tol (nama asli)
  // papan nama ruas menempel di kanopi gerbang tol terdekat dari ruas tersebut (bukan melayang di atas jalan)
  const usedGate = {};
  for (const [t, name, a0s, b0s] of SIGNS) {
    let a = a0s, b = b0s, best = Infinity;
    for (const n of gates) {
      if (!(NEIGHBORS[n] || []).some(([, tt]) => tt === t)) continue;
      const d = Math.abs(NODES[n][0] - a0s) + Math.abs(NODES[n][1] - b0s) + (usedGate[NODES[n][0] + ',' + NODES[n][1]] ? 400 : 0);
      if (d < best) { best = d; a = NODES[n][0]; b = NODES[n][1]; }
    }
    const gk = a + ',' + b; usedGate[gk] = (usedGate[gk] || 0) + 1;
    const [x, y] = W2S(a, b, 15.5 + (usedGate[gk] - 1) * 15);
    const gb = el('g', { class: 'tsign tsign-' + t }, L.badge);
    const w = name.length * 5.6 + 14;
    el('rect', { x: x - w / 2, y: y - 9, width: w, height: 14, rx: 3 }, gb);
    el('text', { x, y: y + 1.5, 'text-anchor': 'middle' }, gb).textContent = name;
  }
  const PADS = makePads();
  const add2 = (fn) => fn();
  const ANCH = landmarks(L.land, PADS);
  for (const k in ISL) {
    const i = ISL[k];
    const [x, y] = W2S(i.a0 + i.sa / 2, i.b0 + i.sb / 2, 0); // nama wilayah tertulis di tanah, tidak melayang
    el('text', { x, y, class: 'kn-lbl kn-lbl-ground', 'text-anchor': 'middle' }, L.ground).textContent = i.n;
  }
  const plates = [];
  for (const k in PADS) {
    const p = PADS[k];
    if (!p.i || p.noBadge) continue;
    // papan nama menempel di atap bangunannya (ikon + nama dalam satu papan)
    const an = ANCH[k] || [p.a, p.b, 8];
    const [x, y0] = W2S(an[0], an[1], an[2]);
    const y = y0 - 7, w = p.n.length * 4.9 + 24; // papan menempel langsung di atap bangunan
    const gb = el('g', { class: 'pin-ic', 'data-k': k }, L.badge);
    const plate = el('rect', { x: x - w / 2, y: y - 7, width: w, height: 13, rx: 6.5, class: 'pin-plate' }, gb);
    const ic = el('text', { x: x - w / 2 + 8, y: y + 3, class: 'pin-e', 'text-anchor': 'middle' }, gb); ic.textContent = p.i;
    const nm = el('text', { x: x - w / 2 + 16, y: y + 2.6, class: 'pin-n', 'text-anchor': 'start' }, gb); nm.textContent = p.n + (SPKLU_STASIUN.includes(k) ? ' · ⚡SPKLU' : '');
    plates.push([plate, ic, nm, x, k, gb]);
    // jendela menyala saat malam
    if (!HEMAT && ['tall', 'mall', 'civic', 'church', 'mosque', 'factory', 'garage', 'air', 'station'].includes(an[3])) {
      const [fx, fy] = W2S(an[0], an[1] + 9, Math.max(4, an[2] * 0.45));
      for (const dx of [-6, -1, 4]) el('rect', { x: f1(fx + dx), y: f1(fy - 2), width: 3, height: 4, class: 'win' }, L.glow);
    }
  }
  // ukur teks sekali supaya papan pas dengan namanya
  for (const [plate, ic, nm, x] of plates) {
    let tw = 0; try { tw = nm.getComputedTextLength(); } catch (e) {}
    if (!tw) continue;
    const w = tw + 24;
    plate.setAttribute('x', f1(x - w / 2)); plate.setAttribute('width', f1(w));
    ic.setAttribute('x', f1(x - w / 2 + 8)); nm.setAttribute('x', f1(x - w / 2 + 16));
  }
  // papan nama tidak boleh saling tindih: yang penting dulu, sisanya disembunyikan (muncul bila jadi titik jemput/tujuan)
  const PRI = { air: 8, wheel: 7, pagoda: 7, mount: 7, tent: 6, stadium: 7, tall: 6, station: 6, mall: 5, civic: 5, church: 5, mosque: 5, port: 5, lot: 4, green: 4, water: 4, beach: 4, garage: 6, factory: 2, houses: 2 };
  const prio = (k) => (['residence', 'monas', 'soetta'].includes(k) ? 10 : k.startsWith('pool') ? 9 : PRI[(ANCH[k] || [])[3]] || 3);
  const placed = [];
  plates.map((p, i) => [p, i]).sort((u, v) => prio(v[0][4]) - prio(u[0][4]) || u[1] - v[1]).forEach(([[plate, , , , , gb]]) => {
    const bx = +plate.getAttribute('x') - 2, by = +plate.getAttribute('y') - 2, bw = +plate.getAttribute('width') + 4, bh = 17;
    const hit = placed.some((q) => bx < q[0] + q[2] && q[0] < bx + bw && by < q[1] + q[3] && q[1] < by + bh);
    if (hit) gb.classList.add('pin-minor'); else placed.push([bx, by, bw, bh]);
  });
  const pinEls = {}; for (const [, , , , k, gb] of plates) pinEls[k] = gb;
  // ---------- barisan taksi parkir di pool, depot, area pengendapan, dan lahan antrean SPKLU ----------
  const parkRow = (k, n, rows = 1, big = false) => {
    const p = PADS[k]; if (!p) return;
    const off = ROAD_W / 2 + 4, along = !!p.ib, dir = p.ib || p.ia || 1;
    const len = Math.max(26, n * 6 + 4), dep = rows * 10 + 4;
    const A0 = along ? p.a - len / 2 : (dir > 0 ? p.a + off : p.a - off - dep), B0 = along ? (dir > 0 ? p.b + off : p.b - off - dep) : p.b - len / 2;
    if (big) el('polygon', { class: 'lot', points: pts([W2S(A0, B0, 0.3), W2S(A0 + (along ? len : dep), B0, 0.3), W2S(A0 + (along ? len : dep), B0 + (along ? dep : len), 0.3), W2S(A0, B0 + (along ? dep : len), 0.3)]) }, L.land);
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
      const u = 2 + i * 6, v = 2 + r * 10;
      const a = along ? A0 + u : A0 + v, b = along ? B0 + v : B0 + u;
      wbox(L.land, a, b, along ? 4 : 7, along ? 7 : 4, 0, 3.5, 'w'); wbox(L.land, a + (along ? 0.5 : 2), b + (along ? 2 : 0.5), 3, 3, 3.5, 5.5, 'b');
    }
  };
  for (const d of Object.values(DEPOTS)) parkRow(d.pad, 5, 2);
  parkRow('endap', 7, 3, true);
  parkRow('antre', 6, 2, true);
  // ---------- jalur kereta layang (konsep rute KRL Jabodetabek) ----------
  {
    const KZ = 40;
    const krlG = el('g', { class: 'krl' }, L.ground);
    for (const ln of KRL) {
      const pts2 = [];
      for (let i = 0; i < ln.st.length; i++) {
        const p = PADS[ln.st[i]]; if (!p) continue;
        if (pts2.length) { const q = pts2[pts2.length - 1]; pts2.push([p.a, q[1]]); }
        pts2.push([p.a, p.b]);
      }
      if (pts2.length < 2) continue;
      for (let i = 1; i < pts2.length; i++) {
        const [a0, b0] = pts2[i - 1], [a1, b1] = pts2[i], len = Math.abs(a1 - a0) + Math.abs(b1 - b0), nP = Math.max(1, Math.round(len / 60));
        for (let j = 0; j <= nP; j++) { const t = j / nP, a = a0 + (a1 - a0) * t, b = b0 + (b1 - b0) * t; const [x0, y0] = W2S(a, b, 0), [x1, y1] = W2S(a, b, KZ); el('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: 'krl-pil' }, krlG); }
      }
      const d = pts2.map(([a, b], i) => { const [x, y] = W2S(a, b, KZ); return (i ? 'L' : 'M') + f1(x) + ' ' + f1(y); }).join(' ');
      el('path', { d, class: 'krl-deck' }, krlG);
      el('path', { d, class: 'krl-line', stroke: ln.c }, krlG);
      for (const k of ln.st) { const p = PADS[k]; if (!p) continue; const [x, y] = W2S(p.a, p.b, KZ); el('rect', { x: f1(x - 9), y: f1(y - 4), width: 18, height: 6, rx: 2, class: 'krl-st' }, krlG); }
      if (!opts.reduce && !HEMAT) {
        const tr = el('g', { class: 'krl-train' }, krlG);
        el('rect', { x: -11, y: -4, width: 22, height: 6, rx: 2.5, fill: ln.c }, tr);
        const am = el('animateMotion', { dur: Math.round(30 + pts2.length * 6) + 's', repeatCount: 'indefinite', path: d, keyPoints: '0;1;0', keyTimes: '0;0.5;1', calcMode: 'linear' }, tr);
        void am;
      }
    }
  }
  // tandai tempat jemput & tujuan (selalu tampil, papan kuning)
  const markPads = (keys) => { for (const k in pinEls) { const on = keys.includes(k); pinEls[k].classList.toggle('pin-on', on); if (on) pinEls[k].parentNode.appendChild(pinEls[k]); } };
  // SPKLU Langit Residence: kanopi, colokan, mercusuar
  const SPK = PADS.spklu, cvB = SPK.b + (SPK.ib || 0) * 22, cvA = SPK.a + (SPK.ia || 0) * 22;
  add2(() => {
    const ca0 = SPK.ib ? SPK.a - 15 : Math.min(SPK.a, cvA) + (SPK.ia > 0 ? 11 : -11), cb0 = SPK.ib ? Math.min(SPK.b + SPK.ib * 11, SPK.b + SPK.ib * 33) : SPK.b - 15;
    const sa = SPK.ib ? 30 : 22, sb = SPK.ib ? 22 : 30;
    wbox(L.land, ca0 + 2, cb0 + 2, 4, 4, 0, 28, 'g'); wbox(L.land, ca0 + sa - 6, cb0 + 2, 4, 4, 0, 28, 'g');
    wbox(L.land, ca0, cb0, sa, sb, 28, 31, 'sol');
  });
  const PANEL = W2S(cvA, cvB, 31), POLE = W2S(SPK.a + (SPK.ia || 0) * 12 - (SPK.ib ? 8 : 0), SPK.b + (SPK.ib || 0) * 12 - (SPK.ia ? 8 : 0), 12);
  const [bx, by] = W2S(cvA, cvB, 50);
  const beacon = el('circle', { cx: bx, cy: by, r: 20, class: 'kn-beacon' }, L.badge);
  const boltG = el('g', { class: 'bolt-wrap' }, L.badge);
  el('circle', { cx: bx, cy: by, r: 11, class: 'bolt-bg' }, boltG);
  el('path', { class: 'bolt', d: `M${f1(bx + 1)} ${f1(by - 8)} l-6 9 h5 l-3 8 l9-11 h-5 l3-6 z` }, boltG);

  // ---------- taksi listrik toska ----------
  function carShape(g, dir) {
    const alongA = dir[0] === 'A', s = dir[1] === '+' ? 1 : -1;
    const rng = (u0, u1, v0, v1) => {
      const [p, q] = s > 0 ? [u0, u1] : [-u1, -u0];
      return alongA ? [p, v0, q - p, v1 - v0] : [v0, p, v1 - v0, q - p];
    };
    const B = (u0, u1, v0, v1, z0, z1, cls) => { const [a, b, sa, sb] = rng(u0, u1, v0, v1); box(g, [0, 0], a, b, sa, sb, z0, z1, cls); };
    B(-13, 13, -7, 7, 1, 3.5, 'trim'); B(-13, 13, -7, 7, 3.5, 9, 'car'); B(-8, 5, -6, 6, 9, 14, 'cab'); B(-4, 1, -4, 4, 14, 16.5, 'sign');
    const [sx, sy] = P([0, 0], 0, 0, 18);
    el('circle', { cx: sx + (alongA ? -1.5 * s * 0.866 : 1.5 * s * 0.866), cy: sy - 0.5, r: 1.6, class: 'beac' }, g);
    const lamp = (u, cls) => {
      const pts2 = alongA ? [[13 * s, -5, 4.5], [13 * s, -2, 4.5], [13 * s, -2, 7], [13 * s, -5, 7]] : [[-5, 13 * s, 4.5], [-2, 13 * s, 4.5], [-2, 13 * s, 7], [-5, 13 * s, 7]];
      const pts3 = pts2.map(([a, b, z]) => (alongA ? [a, b + u, z] : [a + u, b, z]));
      el('polygon', { points: pts(pts3.map(([a, b, z]) => P([0, 0], a, b, z))), class: cls }, g);
    };
    if (s > 0) { lamp(0, 'lamp'); lamp(7, 'lamp'); } else { lamp(0, 'tail'); lamp(7, 'tail'); }
  }
  class Car {
    constructor(npc) {
      this.a = 0; this.b = 0; this.z = 0; this.npc = !!npc; this.node = null; this.atKey = null; this.dir = 'A+';
      this.sh = el('ellipse', { class: 'kn-shadow', rx: 16, ry: 7 }, L.shadow);
      this.hl = el('ellipse', { class: 'hl', rx: 16, ry: 8 }, L.glow);
      this.g = el('g', { class: 'kn-car' + (npc ? ' npc' : '') }, L.car);
      this.v = {};
      this.label = el('text', { class: 'kn-tag', 'text-anchor': 'middle', y: -52 }, this.g); // di atas balon nama
      this.bal = null;
      this.setDir('A+');
    }
    get x() { return W2S(this.a, this.b)[0]; }
    get y() { return W2S(this.a, this.b)[1]; }
    setDir(d) {
      if (!this.v[d]) { this.v[d] = el('g', {}, this.g); carShape(this.v[d], d); this.g.appendChild(this.label); }
      for (const k in this.v) this.v[k].style.display = k === d ? '' : 'none';
      this.dir = d;
      if (this.hl) this.draw();
    }
    // balon nama pengguna di atas taksi
    balloon(text, mine) {
      if (!text) { if (this.bal) { this.bal.remove(); this.bal = null; } return; }
      if (!this.bal) {
        this.bal = el('g', { class: 'kn-bal' + (mine ? ' mine' : '') }, L.balloon);
        this.balR = el('rect', { rx: 8, height: 16, y: -16 }, this.bal);
        el('path', { d: 'M-4 0 L0 5 L4 0 Z' }, this.bal);
        this.balT = el('text', { y: -4.5, 'text-anchor': 'middle' }, this.bal);
      }
      this.bal.classList.toggle('mine', !!mine);
      if (this.balT.textContent !== text) {
        this.balT.textContent = text;
        const w = Math.min(160, text.length * 5.9 + 14);
        this.balR.setAttribute('width', w); this.balR.setAttribute('x', -w / 2);
      }
      this.draw();
    }
    at(p) { this.a = p.a; this.b = p.b; this.z = 0; this.node = p.node; this.atKey = p.k; this.draw(); }
    draw() {
      const [x, y] = W2S(this.a, this.b, this.z);
      this.g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
      const [sx, sy] = W2S(this.a, this.b, Math.max(0, this.z - 13));
      this.sh.setAttribute('cx', f1(sx)); this.sh.setAttribute('cy', f1(sy + 1));
      this.sh.setAttribute('opacity', 0.25);
      const f = { 'A+': [20, 0], 'A-': [-20, 0], 'B+': [0, 20], 'B-': [0, -20] }[this.dir];
      const [hx, hy] = W2S(this.a + f[0], this.b + f[1], this.z);
      this.hl.setAttribute('cx', f1(hx)); this.hl.setAttribute('cy', f1(hy));
      if (this.bal) this.bal.setAttribute('transform', `translate(${f1(x)} ${f1(y - 30)})`);
    }
    tag(t) { this.label.textContent = t || ''; }
    show(v) { [this.g, this.sh, this.hl, this.bal].forEach((e) => { if (e) e.style.display = v ? '' : 'none'; }); }
    remove() { [this.g, this.sh, this.hl, this.bal].forEach((e) => e && e.remove()); }
    top() { const [x, y] = W2S(this.a, this.b, this.z); return [x, y - 22]; }
  }
  const dirOf = (p, q) => (q[1] === p[1] ? (q[0] > p[0] ? 'A+' : 'A-') : (q[1] > p[1] ? 'B+' : 'B-'));
  // Rencana perjalanan: titik dunia, jenis ruas, waktu kumulatif (tol lebih cepat), ketinggian (naik di gerbang tol).
  function planNodes(nodes, startAB) {
    const ptsW = nodes.map((n) => NODES[n].slice());
    if (startAB) ptsW[0] = startAB.slice();
    const types = [], lens = [], cumT = [0], cumL = [0], dwell = [];
    for (let i = 1; i < nodes.length; i++) {
      const t = edgeType(nodes[i - 1], nodes[i]);
      const l = Math.abs(ptsW[i][0] - ptsW[i - 1][0]) + Math.abs(ptsW[i][1] - ptsW[i - 1][1]);
      // gerbang tol tertutup: berhenti sebentar saat masuk atau keluar tol
      const dw = i > 1 && (types[i - 2] === 'j') !== (t === 'j') && isGate(nodes[i - 1]) ? GATE_MS : 0;
      types.push(t); lens.push(l); dwell.push(dw); cumL.push(cumL[i - 1] + l); cumT.push(cumT[i - 1] + dw + l * SPEED[t]);
    }
    return { nodes, ptsW, types, lens, dwell, cumT, cumL, len: cumL[cumL.length - 1], ms: cumT[cumT.length - 1] };
  }
  function plan(car, to, tol) {
    const sp = shortestPath(car.node, to.node, !!tol) || { nodes: [car.node] };
    return planNodes(sp.nodes, [car.a, car.b]);
  }
  // posisi pada waktu-tempuh t (ms, kumulatif)
  function posAtT(pl, tms) {
    let i = 1;
    while (i < pl.cumT.length - 1 && pl.cumT[i] < tms) i++;
    if (pl.cumT.length < 2) return { p: pl.ptsW[0], dir: null, i: 1, z: 0, s: 0 };
    const a = pl.ptsW[i - 1], b = pl.ptsW[i], segT = pl.cumT[i] - pl.cumT[i - 1] || 1;
    const dw = (pl.dwell && pl.dwell[i - 1]) || 0;
    const u = Math.min(1, Math.max(0, (tms - pl.cumT[i - 1] - dw) / Math.max(1, segT - dw)));
    const ty = pl.types[i - 1];
    let z = 0;
    if (ty !== 'j') {
      z = tollZ(pl.nodes[i - 1], pl.nodes[i], u * pl.lens[i - 1]);
    }
    return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], dir: dirOf(a, b), i, z, s: pl.cumL[i - 1] + u * pl.lens[i - 1] };
  }
  async function drive(car, to, o = {}) {
    const pl = plan(car, to, o.tol);
    if (pl.len > 0) {
      const dur = (900 + pl.ms) * (o.slow || 1);
      car.g.classList.add('moving');
      await tween(dur, (t) => {
        const r = posAtT(pl, t * pl.ms);
        car.a = r.p[0]; car.b = r.p[1]; if (r.dir && r.dir !== car.dir) car.setDir(r.dir);
        car.z = (o.z || 0) + r.z;
        car.draw();
        if (o.onStep) o.onStep(t, dur * SP, pl);
      });
      car.g.classList.remove('moving');
    }
    car.a = to.a; car.b = to.b; car.z = o.z || 0; car.node = to.node; car.atKey = to.k; car.draw();
    return pl.len;
  }
  // Garis rute di atas jalan/tol: tumbuh, lalu terpakai seiring mobil berjalan.
  function routeLine(car, to, dest, tol) {
    const pl = plan(car, to, tol);
    const path = el('polyline', { class: 'kn-route' + (dest ? ' dest' : '') }, L.route);
    const ptsS = (t0, t1) => {
      const a = posAtT(pl, t0 * pl.ms), b = posAtT(pl, t1 * pl.ms);
      const out = [W2S(a.p[0], a.p[1], a.z + 1)];
      for (let i = a.i; i < b.i; i++) out.push(W2S(pl.ptsW[i][0], pl.ptsW[i][1], posAtT(pl, pl.cumT[i]).z + 1));
      out.push(W2S(b.p[0], b.p[1], b.z + 1));
      return pts(out);
    };
    return {
      len: pl.len, plan: pl,
      grow: () => tween(500, (t) => path.setAttribute('points', ptsS(0, Math.max(0.01, t))), easeOut),
      consume: (t) => path.setAttribute('points', ptsS(t, 1)),
      remove: () => path.remove()
    };
  }
  const routeOf = (fromNode, toNode, tol) => shortestPath(fromNode, toNode, !!tol) || summarize([fromNode]);

  // Awan pendukung: nama saja (tanpa nominal), 5 awan sekaligus melayang pelan di atas kota.
  const AWAN_SLOT = [[0.2, 0.2], [0.55, 0.1], [0.84, 0.26], [0.3, 0.72], [0.7, 0.68]];
  const awanG = el('g', { class: 'kn-dukung', 'aria-hidden': 'true' }, L.dukung);
  function setAwanNama(names) {
    const old = [...awanG.children];
    old.forEach((g) => { g.style.opacity = 0; setTimeout(() => g.remove(), 900); });
    (names || []).slice(0, AWAN_SLOT.length).forEach((nama, i) => {
      const [fx, fy] = AWAN_SLOT[i];
      const g = el('g', { class: 'kn-awan' + (HEMAT ? '' : ' drift' + (i % 2)), transform: `translate(${Math.round(fx * W)},${Math.round(fy * H)}) scale(1.4)` }, awanG);
      const inner = el('g', {}, g);
      const w = Math.max(96, Math.min(260, nama.length * 9 + 48));
      el('ellipse', { cx: -w * 0.3, cy: 4, rx: w * 0.3, ry: 17, class: 'kn-awan-b' }, inner);
      el('ellipse', { cx: w * 0.28, cy: 5, rx: w * 0.3, ry: 16, class: 'kn-awan-b' }, inner);
      el('ellipse', { cx: -w * 0.08, cy: -8, rx: w * 0.26, ry: 20, class: 'kn-awan-b' }, inner);
      el('ellipse', { cx: w * 0.14, cy: -4, rx: w * 0.24, ry: 18, class: 'kn-awan-b' }, inner);
      el('rect', { x: -w / 2, y: 2, width: w, height: 20, rx: 10, class: 'kn-awan-b' }, inner);
      const t = el('text', { x: 0, y: 6, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'kn-awan-t' }, inner);
      t.textContent = nama;
      g.style.opacity = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => { g.style.opacity = ''; }));
    });
  }

  return { setAwanNama, markPads, W, H, camG, L, PADS, phaseScale: [W / 1180, H / 740], el, box, tween, Car, drive, routeLine, routeOf, planNodes, posAtT, PANEL, POLE, beacon, reduce, SP, setPhase, setWeather, TOLLZ };
}

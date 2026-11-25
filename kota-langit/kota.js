// Kota Langit · penggambar kota isometrik (dipakai game "Coba Narik" dan ilustrasi hero).
// Jabodetabek di atas awan: pulau wilayah, jalan, jembatan layang, landmark, ikon tempat,
// dan taksi listrik bandara warna hijau toska (#2DCCD3) seperti di beranda.
import {
  O, P, W2S, VIEW, ISL, NODES, EDGES, ROAD_W, makePads, shortestPath, driveMs
} from '/kota-langit/peta.js?v=86';

const NS = 'http://www.w3.org/2000/svg';

// ---------- fase waktu (mengikuti jam perangkat) ----------
// sky = gradasi langit (atas, bawah); tint = rona cahaya di atas kota (multiply); sun/moon = posisi di langit.
// sunlit = panel surya bisa mengisi daya; lights = lampu taksi menyala; dark = tema halaman gelap.
export const PHASES = [
  { k: 'dinihari', n: 'Dini hari', ico: '🌄', from: 3 * 60, sky: ['#1d1f4f', '#5b4a86'], tint: '#5a4c90', op: 0.6, moon: [820, 120], stars: 0.6, dark: true, lights: true },
  { k: 'pagi', n: 'Pagi', ico: '🌅', from: 5 * 60, sky: ['#ffd6a8', '#c4e9f3'], tint: '#ffd6ad', op: 0.28, sun: [150, 175], sunR: 22, sunC: '#ffc46b', sunlit: true },
  { k: 'siang', n: 'Siang', ico: '☀️', from: 10 * 60, sky: ['#8fd3f0', '#e9f8fb'], tint: '#ffffff', op: 0, sun: [480, 55], sunR: 20, sunC: '#ffce00', sunlit: true },
  { k: 'sore', n: 'Sore', ico: '🌤️', from: 15 * 60, sky: ['#ffe0a3', '#c2e4ee'], tint: '#ffcf8a', op: 0.26, sun: [800, 140], sunR: 22, sunC: '#ffb347', sunlit: true },
  { k: 'senja', n: 'Senja', ico: '🌇', from: 17 * 60 + 30, sky: ['#ff8a5c', '#6b4c9a'], tint: '#ff9a7a', op: 0.5, sun: [880, 255], sunR: 32, sunC: '#ff6f3c', dark: true, lights: true },
  { k: 'malam', n: 'Malam', ico: '🌙', from: 19 * 60, sky: ['#0b2a4a', '#071423'], tint: '#2a3b7a', op: 0.72, moon: [160, 110], stars: 0.85, dark: true, lights: true },
  { k: 'tengahmalam', n: 'Tengah malam', ico: '🌌', from: 23 * 60, sky: ['#03070f', '#0a1330'], tint: '#18204a', op: 0.82, moon: [480, 70], stars: 1, dark: true, lights: true }
];
// Fase untuk sebuah waktu (00.00-03.00 termasuk tengah malam).
export function phaseAt(d) {
  const m = d.getHours() * 60 + d.getMinutes();
  let p = PHASES[PHASES.length - 1];
  for (const ph of PHASES) if (m >= ph.from) p = ph;
  return m < PHASES[0].from ? PHASES[PHASES.length - 1] : p;
}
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
// Kotak isometrik: sisi kiri (+b), sisi kanan (+a), lalu atap.
export function box(g, o, a, b, sa, sb, z0, z1, cls) {
  el('polygon', { class: cls + '-l', points: pts([P(o, a, b + sb, z0), P(o, a + sa, b + sb, z0), P(o, a + sa, b + sb, z1), P(o, a, b + sb, z1)]) }, g);
  el('polygon', { class: cls + '-r', points: pts([P(o, a + sa, b, z0), P(o, a + sa, b + sb, z0), P(o, a + sa, b + sb, z1), P(o, a + sa, b, z1)]) }, g);
  el('polygon', { class: cls + '-top', points: pts([P(o, a, b, z1), P(o, a + sa, b, z1), P(o, a + sa, b + sb, z1), P(o, a, b + sb, z1)]) }, g);
}
const flat = (g, a0, a1, b0, b1, z, cls) => el('polygon', { class: cls, points: pts([W2S(a0, b0, z), W2S(a1, b0, z), W2S(a1, b1, z), W2S(a0, b1, z)]) }, g);
const wbox = (g, a, b, sa, sb, z0, z1, cls) => box(g, O, a, b, sa, sb, z0, z1, cls);

// ---------- landmark per tempat (koordinat dunia) ----------
// Setiap entri: [kedalaman a+b, fungsi gambar]. Digambar urut dari belakang ke depan.
function landmarks(g) {
  const L = [];
  const add = (d, fn) => L.push([d, fn]);
  const tree = (a, b, r = 7) => add(a + b, () => {
    const [x, y] = W2S(a, b);
    el('rect', { x: x - 1.5, y: y - 7, width: 3, height: 7, class: 'trunk' }, g);
    el('circle', { cx: x, cy: y - 12, r, class: 'leaf' }, g);
  });
  const house = (a, b, s = 16, cls = 'w', roof = 'r') => add(a + b + s, () => { wbox(g, a, b, s, s, 0, 12, cls); wbox(g, a - 1, b - 1, s + 2, s + 2, 12, 15, roof); });
  const tower = (a, b, sa, sb, h, cls = 'b', top = null) => add(a + b + sa + sb, () => { wbox(g, a, b, sa, sb, 0, h, cls); if (top) wbox(g, a + 2, b + 2, sa - 4, sb - 4, h, h + 4, top); });

  // Jakarta Pusat: Medan Merdeka (taman) + Monas di tengah
  add(500, () => flat(g, 247, 353, 247, 353, 0.2, 'park'));
  add(600, () => {
    wbox(g, 288, 288, 24, 24, 0, 5, 'w');
    wbox(g, 296, 296, 8, 8, 5, 62, 'w');
    wbox(g, 294, 294, 12, 12, 30, 34, 'w');
    const [x, y] = W2S(300, 300, 68);
    el('path', { d: `M${f1(x)} ${f1(y - 8)} q5 6 0 10 q-5 -4 0 -10z`, class: 'flame' }, g);
  });
  [[255, 255], [345, 255], [255, 345], [345, 345], [270, 330], [330, 270]].forEach(([a, b]) => tree(a, b, 6));
  tower(196, 196, 32, 30, 22, 'w', 'r'); // Pool Kemayoran (garasi taksi)
  add(380 + 260, () => { wbox(g, 375, 252, 30, 34, 0, 16, 'w'); const [x, y] = W2S(390, 269, 16); el('ellipse', { cx: x, cy: y - 5, rx: 13, ry: 9, class: 'dome' }, g); wbox(g, 402, 250, 4, 4, 0, 46, 'w'); }); // Istiqlal
  add(395 + 300, () => { const [x, y] = W2S(392, 302); el('ellipse', { cx: x, cy: y, rx: 14, ry: 8, class: 'water' }, g); el('rect', { x: x - 1.5, y: y - 14, width: 3, height: 14, class: 'pole' }, g); }); // Bundaran HI
  tower(194, 300, 30, 40, 14, 'g'); // Stasiun Gambir
  tower(240, 196, 22, 30, 32, 'b'); tower(372, 196, 32, 32, 40, 'b', 'g'); // gedung di sisi utara
  add(395 + 395, () => { const [wx, wy] = W2S(395, 395); el('rect', { x: wx - 1.5, y: wy - 56, width: 3, height: 56, class: 'pole' }, g); const bl = el('g', { class: 'blades', style: `transform-origin:${f1(wx)}px ${f1(wy - 56)}px` }, g); el('path', { class: 'blade', d: `M${f1(wx)} ${f1(wy - 56)} l2 -24 l3 0 z M${f1(wx)} ${f1(wy - 56)} l20 13 l-2 3 z M${f1(wx)} ${f1(wy - 56)} l-22 11 l-1 -3 z` }, bl); });
  // SPKLU: dua tiang + kanopi surya di sisi selatan lingkar
  add(310 + 380, () => { wbox(g, 292, 386, 6, 6, 0, 38, 'g'); wbox(g, 322, 386, 6, 6, 0, 38, 'g'); wbox(g, 286, 374, 48, 28, 38, 43, 'sol'); });
  tree(200, 400); tree(400, 200);

  // Jakarta Utara: Kota Tua, Ancol (bianglala + pantai), Tanjung Priok (kontainer)
  add(20 + 220 + 30, () => { wbox(g, 18, 222, 34, 30, 0, 18, 'w'); wbox(g, 16, 220, 38, 34, 18, 22, 'r'); });
  add(110 + 240, () => { const [x, y] = W2S(110, 240, 34); el('circle', { cx: x, cy: y, r: 22, class: 'wheel' }, g); for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; el('line', { x1: x, y1: y, x2: x + Math.cos(t) * 22, y2: y + Math.sin(t) * 22, class: 'spoke' }, g); } const [bx2, by2] = W2S(110, 240); el('line', { x1: bx2, y1: by2, x2: x, y2: y, class: 'spoke' }, g); });
  add(60 + 320, () => flat(g, 14, 70, 290, 326, 0.2, 'sand'));
  [[100, 290, 'b'], [114, 290, 'r'], [100, 302, 'g'], [114, 302, 'b']].forEach(([a, b, c]) => add(a + b + 20, () => wbox(g, a, b, 12, 10, 0, 10, c)));

  // Bekasi
  tower(345, 20, 26, 26, 46, 'b', 'g'); tower(300 + 4, 20, 18, 18, 30, 'w');
  tower(300 + 4, 100, 18, 26, 12, 'g'); // Stasiun Bekasi
  house(372, 102); house(398, 104, 14); house(380, 60, 14);
  tree(410, 30); tree(310, 120);

  // Jakarta Selatan: SCBD (menara tinggi), GBK (stadion), Blok M, Ragunan (hutan)
  tower(476, 296, 16, 16, 70, 'b', 'w'); tower(496, 296, 14, 14, 54, 'w'); tower(512, 298, 14, 14, 62, 'b');
  add(575 + 300, () => { const [x, y] = W2S(570, 305); el('ellipse', { cx: x, cy: y, rx: 26, ry: 14, class: 'stadium' }, g); el('ellipse', { cx: x, cy: y - 2, rx: 18, ry: 9, class: 'field' }, g); });
  tower(478, 350, 30, 22, 16, 'w', 'r'); // Blok M
  [[560, 405], [575, 410], [592, 400], [565, 370], [595, 372]].forEach(([a, b]) => tree(a, b, 8));

  // Tangerang: kota, Bandara Soekarno-Hatta (terminal + menara + pesawat), pengendapan
  tower(286, 478, 26, 20, 34, 'b', 'g'); tower(210, 480, 22, 26, 20, 'w');
  add(300 + 540, () => { wbox(g, 286, 530, 36, 56, 0, 14, 'w'); wbox(g, 284, 528, 40, 60, 14, 18, 'g'); });
  add(318 + 596, () => { wbox(g, 314, 590, 6, 6, 0, 40, 'w'); wbox(g, 311, 587, 12, 12, 40, 48, 'b'); });
  add(230 + 590, () => { const [x, y] = W2S(232, 588, 2); el('text', { x, y, class: 'plane', 'text-anchor': 'middle' }, g).textContent = '✈️'; });
  add(215 + 540, () => flat(g, 204, 238, 532, 548, 0.2, 'lot'));

  // Depok · Bogor: Kampus UI, Margonda, Kebun Raya, Puncak (gunung)
  // Kampus UI di sisi depan pulau (menara tidak menutupi label Jakarta Pusat), rumah rendah di belakang
  tower(497, 566, 26, 12, 26, 'w', 'r'); add(507 + 574, () => wbox(g, 505, 569, 6, 6, 26, 46, 'w'));
  house(498, 488); house(516, 492, 12, 'b', 'g');
  [[560, 575], [575, 585], [600, 578], [560, 590], [600, 592]].forEach(([a, b]) => tree(a, b, 8));
  add(600 + 488, () => { const [x1, y1] = W2S(560, 486), [x2, y2] = W2S(606, 486), [x3, y3] = W2S(606, 530); const [px, py] = W2S(592, 500, 52); el('polygon', { points: pts([[x1, y1], [px, py], [x3, y3], [x2, y2]]), class: 'mount' }, g); el('polygon', { points: pts([[px, py], [px - 9, py + 12], [px + 8, py + 13]]), class: 'snow' }, g); });
  tree(600, 540, 6);

  L.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
}

// ---------- jalan & jembatan ----------
function insideIsland(a, b) {
  for (const k in ISL) { const i = ISL[k]; if (a >= i.a0 && a <= i.a0 + i.s && b >= i.b0 && b <= i.b0 + i.s) return true; }
  return false;
}
// Ruas jalan dibagi jadi bagian di atas pulau (jalan datar) dan di atas awan (jembatan layang).
function segments() {
  const out = [];
  for (const [p, q] of EDGES) {
    const [a1, b1] = NODES[p], [a2, b2] = NODES[q];
    const alongA = b1 === b2;
    const lo = alongA ? Math.min(a1, a2) : Math.min(b1, b2), hi = alongA ? Math.max(a1, a2) : Math.max(b1, b2), c = alongA ? b1 : a1;
    let cur = null;
    for (let s = lo; s <= hi; s += 1) {
      const on = alongA ? insideIsland(s, c) : insideIsland(c, s);
      if (!cur || cur.on !== on) { if (cur) out.push(cur); cur = { on, s0: s, s1: s, alongA, c }; } else cur.s1 = s;
    }
    if (cur) out.push(cur);
  }
  return out;
}
const segRect = (sg, pad) => (sg.alongA ? [sg.s0 - pad, sg.s1 + pad, sg.c - ROAD_W / 2, sg.c + ROAD_W / 2] : [sg.c - ROAD_W / 2, sg.c + ROAD_W / 2, sg.s0 - pad, sg.s1 + pad]);

function drawBridge(g, sg) {
  // tiang (dari bawah awan) lalu dek jalan, pagar
  const span = sg.s1 - sg.s0, n = Math.max(1, Math.round(span / 40));
  for (let i = 0; i < n; i++) {
    const s = sg.s0 + ((i + 0.5) * span) / n;
    const [a, b] = sg.alongA ? [s, sg.c] : [sg.c, s];
    wbox(g, a - 3, b - 3, 6, 6, -90, -6, 'pil');
  }
  const [a0, a1, b0, b1] = segRect(sg, 0);
  wbox(g, a0, b0, a1 - a0, b1 - b0, -6, 0, 'brg');
  const rail = (side) => {
    const [p, q] = sg.alongA ? [W2S(a0, side, 4), W2S(a1, side, 4)] : [W2S(side, b0, 4), W2S(side, b1, 4)];
    el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'rail' }, g);
  };
  rail(sg.alongA ? b0 : a0); rail(sg.alongA ? b1 : a1);
}

// ---------- kota ----------
export function createCity(svg, opts = {}) {
  const reduce = !!opts.reduce, SP = opts.SP || 1;
  const { W, H } = VIEW;
  const tween = (ms, fn, ease = easeInOut) => new Promise((res) => {
    ms = Math.max(16, ms * SP);
    const t0 = performance.now();
    const f = (now) => { const t = Math.min(1, (now - t0) / ms); fn(ease(t)); if (t < 1) requestAnimationFrame(f); else res(); };
    requestAnimationFrame(f);
  });

  const camG = el('g', {}, svg);
  const L = {};
  // urutan lapisan: rona waktu (tint) di atas kota & mobil; lampu, ikon, dan efek tetap terang di atasnya
  for (const k of ['sky', 'world', 'road', 'route', 'ground', 'shadow', 'car', 'tint', 'glow', 'badge', 'fx']) L[k] = el('g', {}, camG);
  // langit: bintang, matahari, bulan (ditata ulang oleh setPhase)
  const stars = el('g', { class: 'stars' }, L.sky);
  for (let i = 0; i < 60; i++) el('circle', { cx: (Math.random() * 1.3 - 0.15) * W, cy: Math.random() * 230 - 40, r: 0.6 + Math.random() * 1.1, fill: '#fff', opacity: 0.35 + Math.random() * 0.6 }, stars);
  const sun = el('g', {}, L.sky);
  const sunGlow = el('circle', { r: 36, opacity: 0.2 }, sun), sunDisk = el('circle', { r: 20 }, sun);
  const moon = el('g', {}, L.sky);
  el('circle', { r: 17, fill: '#eef6f8' }, moon);
  el('circle', { cx: 4, cy: 3, r: 3, fill: '#c9d9de', opacity: 0.6 }, moon);
  el('circle', { cx: -6, cy: -5, r: 2, fill: '#c9d9de', opacity: 0.5 }, moon);
  const tint = el('rect', { x: -700, y: -700, width: 2400, height: 2100, class: 'tint' }, L.tint);
  function setPhase(ph) {
    stars.setAttribute('opacity', ph.stars || 0);
    sun.style.display = ph.sun ? '' : 'none';
    if (ph.sun) { sun.setAttribute('transform', `translate(${ph.sun[0]} ${ph.sun[1]})`); sunDisk.setAttribute('r', ph.sunR); sunGlow.setAttribute('r', ph.sunR * 1.8); sunDisk.setAttribute('fill', ph.sunC); sunGlow.setAttribute('fill', ph.sunC); }
    moon.style.display = ph.moon ? '' : 'none';
    if (ph.moon) moon.setAttribute('transform', `translate(${ph.moon[0]} ${ph.moon[1]})`);
    tint.setAttribute('fill', ph.tint); tint.setAttribute('opacity', ph.op);
    L.glow.style.display = ph.lights ? '' : 'none';
  }
  setPhase(opts.phase || phaseAt(new Date()));
  [[110, 600, 80, 18], [860, 600, 70, 16], [560, 90, 80, 16], [250, 560, 60, 14], [880, 330, 50, 12], [90, 290, 50, 12]].forEach(([x, y, rx, ry]) => el('ellipse', { cx: x, cy: y, rx, ry, class: 'kn-cloud' }, L.sky));

  // pulau + bentang jembatan, diurutkan dari belakang ke depan
  const segs = segments();
  const items = [];
  for (const k in ISL) items.push([ISL[k].depth, () => {
    const i = ISL[k];
    wbox(L.world, i.a0 + 8, i.b0 + 8, i.s - 16, i.s - 16, -44, -28, 'is');
    wbox(L.world, i.a0, i.b0, i.s, i.s, -28, 0, 'is');
  }]);
  for (const sg of segs.filter((s) => !s.on)) {
    const mid = (sg.s0 + sg.s1) / 2;
    items.push([(sg.alongA ? mid + sg.c : sg.c + mid), () => drawBridge(L.world, sg)]);
  }
  items.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
  // jalan di atas pulau + garis tengah
  for (const sg of segs.filter((s) => s.on)) { const [a0, a1, b0, b1] = segRect(sg, ROAD_W / 2); flat(L.road, a0, a1, b0, b1, 0.3, 'road'); }
  for (const [p, q] of EDGES) {
    const [x1, y1] = W2S(...NODES[p], 0.5), [x2, y2] = W2S(...NODES[q], 0.5);
    el('line', { x1, y1, x2, y2, class: 'road-line' }, L.road);
  }
  landmarks(L.world);
  // nama wilayah di bawah tiap pulau
  for (const k in ISL) {
    const i = ISL[k];
    // label di bawah pulau; beberapa di samping supaya tidak menimpa pulau tetangga
    const [x, y] = i.lbl === 'kiri' ? W2S(i.a0, i.b0 + i.s, -30) : i.lbl === 'kanan' ? W2S(i.a0 + i.s, i.b0, -30) : W2S(i.a0 + i.s, i.b0 + i.s, -44);
    el('text', { x: x + (i.lbl === 'kiri' ? -8 : i.lbl === 'kanan' ? 8 : 0), y: y + (i.lbl ? 4 : 15), class: 'kn-lbl', 'text-anchor': i.lbl === 'kiri' ? 'end' : i.lbl === 'kanan' ? 'start' : 'middle' }, L.badge).textContent = i.n;
  }
  // ikon tempat (lencana + nama), digeser ke samping jalan
  const PADS = makePads();
  for (const k in PADS) {
    const p = PADS[k];
    if (!p.i) continue;
    const [x, y] = W2S(p.a + 15, p.b - 15, 8);
    const gb = el('g', { class: 'pin-ic', 'data-k': k }, L.badge);
    el('circle', { cx: x, cy: y, r: 9.5, class: 'pin-bg' }, gb);
    el('text', { x, y: y + 4, class: 'pin-e', 'text-anchor': 'middle' }, gb).textContent = p.i;
    const left = p.side === 'kiri';
    el('text', { x: x + (left ? -12 : 12), y: y + 3.5, class: 'pin-n', 'text-anchor': left ? 'end' : 'start' }, gb).textContent = p.n;
  }
  // SPKLU: posisi kanopi, colokan, mercusuar
  const PANEL = W2S(310, 388, 43), POLE = W2S(295, 389, 18);
  const [bx, by] = W2S(310, 388, 60);
  const beacon = el('circle', { cx: bx, cy: by, r: 20, class: 'kn-beacon' }, L.badge);
  const boltG = el('g', { class: 'bolt-wrap' }, L.badge);
  el('circle', { cx: bx, cy: by, r: 11, class: 'bolt-bg' }, boltG);
  el('path', { class: 'bolt', d: `M${f1(bx + 1)} ${f1(by - 8)} l-6 9 h5 l-3 8 l9-11 h-5 l3-6 z` }, boltG);

  // ---------- taksi listrik toska ----------
  // Bentuk mobil per arah gerak: badan toska, lis bawah hitam, kabin kaca gelap, lampu atap TAKSI + suar oranye.
  function carShape(g, dir) {
    const alongA = dir[0] === 'A', s = dir[1] === '+' ? 1 : -1;
    const rng = (u0, u1, v0, v1) => {
      const [p, q] = s > 0 ? [u0, u1] : [-u1, -u0];
      return alongA ? [p, v0, q - p, v1 - v0] : [v0, p, v1 - v0, q - p];
    };
    const B = (u0, u1, v0, v1, z0, z1, cls) => { const [a, b, sa, sb] = rng(u0, u1, v0, v1); box(g, [0, 0], a, b, sa, sb, z0, z1, cls); };
    B(-13, 13, -7, 7, 1, 3.5, 'trim');
    B(-13, 13, -7, 7, 3.5, 9, 'car');
    B(-8, 5, -6, 6, 9, 14, 'cab');
    B(-4, 1, -4, 4, 14, 16.5, 'sign');
    const [sx, sy] = P([0, 0], 0, 0, 18);
    el('circle', { cx: sx + (alongA ? -1.5 * s * 0.866 : 1.5 * s * 0.866), cy: sy - 0.5, r: 1.6, class: 'beac' }, g);
    // lampu depan (putih-kuning) atau belakang (merah) pada sisi yang terlihat (+a / +b)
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
      this.hl = el('ellipse', { class: 'hl', rx: 16, ry: 8 }, L.glow); // sorot lampu depan (malam)
      this.g = el('g', { class: 'kn-car' + (npc ? ' npc' : '') }, L.car);
      this.v = {};
      this.label = el('text', { class: 'kn-tag', 'text-anchor': 'middle', y: -26 }, this.g);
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
    at(p) { this.a = p.a; this.b = p.b; this.z = 0; this.node = p.node; this.atKey = p.k; this.draw(); }
    draw() {
      const [x, y] = W2S(this.a, this.b, this.z);
      this.g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
      const [sx, sy] = W2S(this.a, this.b);
      this.sh.setAttribute('cx', f1(sx)); this.sh.setAttribute('cy', f1(sy + 1));
      this.sh.setAttribute('opacity', this.z > 2 ? 0.12 : 0.25);
      const f = { 'A+': [20, 0], 'A-': [-20, 0], 'B+': [0, 20], 'B-': [0, -20] }[this.dir];
      const [hx, hy] = W2S(this.a + f[0], this.b + f[1]);
      this.hl.setAttribute('cx', f1(hx)); this.hl.setAttribute('cy', f1(hy));
    }
    tag(t) { this.label.textContent = t || ''; }
    show(v) { this.g.style.display = this.sh.style.display = this.hl.style.display = v ? '' : 'none'; }
    top() { const [x, y] = W2S(this.a, this.b, this.z); return [x, y - 22]; }
  }
  const dirOf = (p, q) => (q[1] === p[1] ? (q[0] > p[0] ? 'A+' : 'A-') : (q[1] > p[1] ? 'B+' : 'B-'));
  // Titik-titik rute (dunia) dari posisi mobil ke tempat tujuan lewat jalan terpendek.
  function plan(car, to) {
    const sp = shortestPath(car.node, to.node);
    const ptsW = sp.nodes.map((n) => NODES[n].slice());
    ptsW[0] = [car.a, car.b];
    const cum = [0];
    for (let i = 1; i < ptsW.length; i++) cum.push(cum[i - 1] + Math.abs(ptsW[i][0] - ptsW[i - 1][0]) + Math.abs(ptsW[i][1] - ptsW[i - 1][1]));
    return { ptsW, cum, len: cum[cum.length - 1] };
  }
  const posAt = (pl, s) => {
    let i = 1;
    while (i < pl.cum.length - 1 && pl.cum[i] < s) i++;
    const a = pl.ptsW[i - 1], b = pl.ptsW[i], seg = pl.cum[i] - pl.cum[i - 1] || 1, t = Math.min(1, Math.max(0, (s - pl.cum[i - 1]) / seg));
    return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dir: dirOf(a, b), i };
  };
  async function drive(car, to, o = {}) {
    const pl = plan(car, to);
    if (pl.len > 0) {
      const dur = driveMs(pl.len);
      car.g.classList.add('moving');
      await tween(dur, (t) => {
        const r = posAt(pl, t * pl.len);
        car.a = r.p[0]; car.b = r.p[1]; if (r.dir !== car.dir) car.setDir(r.dir);
        if (o.z != null) car.z = o.z;
        car.draw();
        if (o.onStep) o.onStep(t, dur * SP, pl);
      });
      car.g.classList.remove('moving');
    }
    car.a = to.a; car.b = to.b; car.node = to.node; car.atKey = to.k; car.draw();
    return pl.len;
  }
  // Garis rute di atas jalan: tumbuh, lalu terpakai seiring mobil berjalan.
  function routeLine(car, to, dest) {
    const pl = plan(car, to);
    const path = el('polyline', { class: 'kn-route' + (dest ? ' dest' : '') }, L.route);
    const ptsS = (s0, s1) => {
      const out = [];
      const a = posAt(pl, s0), b = posAt(pl, s1);
      out.push(a.p);
      for (let i = a.i; i < b.i; i++) out.push(pl.ptsW[i]);
      out.push(b.p);
      return pts(out.map(([aa, bb]) => W2S(aa, bb, 1)));
    };
    return {
      len: pl.len,
      grow: () => tween(500, (t) => path.setAttribute('points', ptsS(0, Math.max(0.01, t * pl.len))), easeOut),
      consume: (t) => path.setAttribute('points', ptsS(t * pl.len, pl.len)),
      remove: () => path.remove()
    };
  }
  const routeLen = (fromNode, toNode) => (shortestPath(fromNode, toNode) || { len: 0 }).len;

  return { W, H, camG, L, PADS, el, box, tween, Car, drive, routeLine, routeLen, PANEL, POLE, beacon, reduce, SP, setPhase };
}

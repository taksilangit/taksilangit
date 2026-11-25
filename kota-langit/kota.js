// Kota Langit · penggambar kota isometrik.
// Jabodetabek di atas awan: pulau wilayah, jalan biasa, jembatan layang, tiga tol layang (Tol Dalam Kota, JORR, JORR 2),
// Langit Residence (rumah semua driver), Bengkel Langit, landmark, ikon tempat, cuaca, dan taksi listrik toska (#2DCCD3).
import {
  O, P, W2S, VIEW, ISL, NODES, EDGES, ROAD_W, TOLLS, SPEED, makePads, shortestPath, summarize, edgeType, NEIGHBORS
} from '/kota-langit/peta.js?v=87';

const NS = 'http://www.w3.org/2000/svg';
const TOLLZ = 13; // ketinggian dek tol layang
const RAMP = 30; // panjang tanjakan di gerbang tol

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

// ---------- landmark (koordinat dunia), digambar urut dari belakang ke depan ----------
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

  // Jakarta Pusat: Medan Merdeka + Monas
  add(500, () => flat(g, 247, 353, 247, 353, 0.2, 'park'));
  add(600, () => {
    wbox(g, 288, 288, 24, 24, 0, 5, 'w'); wbox(g, 296, 296, 8, 8, 5, 62, 'w'); wbox(g, 294, 294, 12, 12, 30, 34, 'w');
    const [x, y] = W2S(300, 300, 68);
    el('path', { d: `M${f1(x)} ${f1(y - 8)} q5 6 0 10 q-5 -4 0 -10z`, class: 'flame' }, g);
  });
  [[255, 255], [345, 255], [255, 345], [345, 345], [270, 330], [330, 270]].forEach(([a, b]) => tree(a, b, 6));
  tower(196, 196, 32, 30, 22, 'w', 'r'); // Pool Kemayoran
  add(380 + 260, () => { wbox(g, 375, 252, 30, 34, 0, 16, 'w'); const [x, y] = W2S(390, 269, 16); el('ellipse', { cx: x, cy: y - 5, rx: 13, ry: 9, class: 'dome' }, g); wbox(g, 402, 250, 4, 4, 0, 46, 'w'); });
  add(395 + 300, () => { const [x, y] = W2S(392, 302); el('ellipse', { cx: x, cy: y, rx: 14, ry: 8, class: 'water' }, g); el('rect', { x: x - 1.5, y: y - 14, width: 3, height: 14, class: 'pole' }, g); });
  tower(194, 300, 30, 40, 14, 'g'); // Stasiun Gambir
  tower(240, 196, 22, 30, 32, 'b'); tower(372, 196, 32, 32, 40, 'b', 'g');
  add(395 + 395, () => { const [wx, wy] = W2S(395, 395); el('rect', { x: wx - 1.5, y: wy - 56, width: 3, height: 56, class: 'pole' }, g); const bl = el('g', { class: 'blades', style: `transform-origin:${f1(wx)}px ${f1(wy - 56)}px` }, g); el('path', { class: 'blade', d: `M${f1(wx)} ${f1(wy - 56)} l2 -24 l3 0 z M${f1(wx)} ${f1(wy - 56)} l20 13 l-2 3 z M${f1(wx)} ${f1(wy - 56)} l-22 11 l-1 -3 z` }, bl); });
  [[290, 385], [320, 395], [345, 388], [200, 400], [400, 200]].forEach(([a, b]) => tree(a, b));

  // Langit Residence: tiga menara apartemen mewah, gedung parkir bertingkat, SPKLU berkanopi surya
  add(455 + 156 + 50, () => { wbox(g, 455, 156, 24, 24, 0, 92, 'lux'); wbox(g, 457, 158, 20, 20, 92, 97, 'g'); });
  add(485 + 156 + 42, () => { wbox(g, 485, 158, 20, 20, 0, 76, 'lux'); wbox(g, 487, 160, 16, 16, 76, 80, 'g'); });
  add(512 + 158 + 44, () => { wbox(g, 512, 158, 22, 22, 0, 84, 'lux'); wbox(g, 514, 160, 18, 18, 84, 89, 'g'); });
  add(455 + 194 + 60, () => { for (let lv = 0; lv < 4; lv++) { wbox(g, 455, 194, 28, 28, lv * 8, lv * 8 + 6, 'pk'); wbox(g, 457, 196, 24, 24, lv * 8 + 6, lv * 8 + 8, 'pk2'); } });
  add(500 + 210 + 40, () => { wbox(g, 490, 212, 5, 5, 0, 30, 'g'); wbox(g, 510, 212, 5, 5, 0, 30, 'g'); wbox(g, 486, 198, 34, 26, 30, 34, 'sol'); });
  tree(540, 200, 6); tree(452, 240, 5);

  // Jakarta Utara
  add(20 + 220 + 30, () => { wbox(g, 18, 222, 34, 30, 0, 18, 'w'); wbox(g, 16, 220, 38, 34, 18, 22, 'r'); });
  add(110 + 240, () => { const [x, y] = W2S(110, 240, 34); el('circle', { cx: x, cy: y, r: 22, class: 'wheel' }, g); for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; el('line', { x1: x, y1: y, x2: x + Math.cos(t) * 22, y2: y + Math.sin(t) * 22, class: 'spoke' }, g); } const [bx2, by2] = W2S(110, 240); el('line', { x1: bx2, y1: by2, x2: x, y2: y, class: 'spoke' }, g); });
  add(60 + 320, () => flat(g, 14, 58, 290, 326, 0.2, 'sand'));
  [[100, 290, 'b'], [114, 290, 'r'], [100, 302, 'g'], [114, 302, 'b']].forEach(([a, b, c]) => add(a + b + 20, () => wbox(g, a, b, 12, 10, 0, 10, c)));

  // Bekasi + Bengkel Langit (kawasan industri)
  tower(345, 20, 26, 26, 46, 'b', 'g'); tower(304, 20, 18, 18, 30, 'w');
  tower(304, 100, 18, 26, 12, 'g'); // Stasiun Bekasi
  add(342 + 100 + 56, () => {
    wbox(g, 342, 100, 32, 24, 0, 18, 'bkl'); wbox(g, 340, 98, 36, 28, 18, 21, 'r');
    const [x1, y1] = W2S(350, 124, 2), [x2, y2] = W2S(366, 124, 2), [x3, y3] = W2S(366, 124, 13), [x4, y4] = W2S(350, 124, 13);
    el('polygon', { points: pts([[x1, y1], [x2, y2], [x3, y3], [x4, y4]]), class: 'door' }, g);
  });
  house(398, 104, 14); house(380, 22, 14);
  tree(410, 46); tree(310, 120);

  // Jakarta Selatan
  tower(476, 296, 16, 16, 70, 'b', 'w'); tower(496, 296, 14, 14, 54, 'w'); tower(512, 298, 14, 14, 62, 'b');
  add(585 + 303, () => { const [x, y] = W2S(585, 303); el('ellipse', { cx: x, cy: y, rx: 24, ry: 13, class: 'stadium' }, g); el('ellipse', { cx: x, cy: y - 2, rx: 16, ry: 8, class: 'field' }, g); });
  tower(478, 350, 30, 22, 16, 'w', 'r'); // Blok M
  [[572, 410], [586, 412], [594, 398], [582, 372], [596, 376]].forEach(([a, b]) => tree(a, b, 8));

  // Tangerang + Bandara Soekarno-Hatta
  tower(286, 478, 26, 20, 34, 'b', 'g'); tower(210, 480, 22, 26, 20, 'w');
  add(300 + 540, () => { wbox(g, 286, 532, 36, 54, 0, 14, 'w'); wbox(g, 284, 530, 40, 58, 14, 18, 'g'); });
  add(318 + 596, () => { wbox(g, 314, 590, 6, 6, 0, 40, 'w'); wbox(g, 311, 587, 12, 12, 40, 48, 'b'); });
  add(230 + 590, () => { const [x, y] = W2S(232, 588, 2); el('text', { x, y, class: 'plane', 'text-anchor': 'middle' }, g).textContent = '✈️'; });
  add(215 + 540, () => flat(g, 204, 238, 532, 548, 0.2, 'lot'));

  // Depok · Bogor
  tower(497, 566, 26, 12, 26, 'w', 'r'); add(507 + 574, () => wbox(g, 505, 569, 6, 6, 26, 46, 'w'));
  house(498, 488); house(516, 492, 12, 'b', 'g');
  [[560, 575], [575, 585], [600, 578], [560, 590], [600, 592]].forEach(([a, b]) => tree(a, b, 8));
  add(600 + 482, () => { const [x1, y1] = W2S(565, 482), [x2, y2] = W2S(606, 482), [x3, y3] = W2S(606, 502); const [px, py] = W2S(592, 488, 48); el('polygon', { points: pts([[x1, y1], [px, py], [x3, y3], [x2, y2]]), class: 'mount' }, g); el('polygon', { points: pts([[px, py], [px - 9, py + 12], [px + 8, py + 13]]), class: 'snow' }, g); });
  tree(600, 540, 6);

  L.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
}

// ---------- jalan, jembatan, tol ----------
function insideIsland(a, b) {
  for (const k in ISL) { const i = ISL[k]; if (a >= i.a0 && a <= i.a0 + i.s && b >= i.b0 && b <= i.b0 + i.s) return true; }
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
function pillars(g, sg, zTop, zBot, every = 40) {
  const span = sg.s1 - sg.s0, n = Math.max(1, Math.round(span / every));
  for (let i = 0; i < n; i++) {
    const [a, b] = atS(sg, sg.s0 + ((i + 0.5) * span) / n);
    wbox(g, a - 3, b - 3, 6, 6, zBot, zTop, 'pil');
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
  const [a0, a1, b0, b1] = segRect(sg, 0);
  wbox(g, a0, b0, a1 - a0, b1 - b0, -6, 0, 'brg');
  rails(g, sg, a0, a1, b0, b1, 4, 'rail');
}
function drawTollDeck(g, sg) {
  const [a0, a1, b0, b1] = segRect(sg, ROAD_W / 2);
  wbox(g, a0, b0, a1 - a0, b1 - b0, TOLLZ - 5, TOLLZ, 'tol');
  rails(g, sg, a0, a1, b0, b1, TOLLZ + 3, 'trail trail-' + sg.t);
  const [x1, y1] = W2S(...atS(sg, sg.s0), TOLLZ + 0.3), [x2, y2] = W2S(...atS(sg, sg.s1), TOLLZ + 0.3);
  el('line', { x1, y1, x2, y2, class: 'road-line' }, g);
}
// simpul yang punya ruas jalan biasa = gerbang/simpang tol
const hasLocal = (n) => (NEIGHBORS[n] || []).some(([, t]) => t === 'j');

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
  // tint (rona waktu) & cuaca di atas kota dan mobil; lampu, balon nama, ikon, efek tetap terang
  for (const k of ['sky', 'world', 'road', 'tollp', 'toll', 'land', 'route', 'ground', 'shadow', 'car', 'tint', 'weather', 'glow', 'badge', 'balloon', 'fx']) L[k] = el('g', {}, camG);
  // langit
  const stars = el('g', { class: 'stars' }, L.sky);
  for (let i = 0; i < 80; i++) el('circle', { cx: (Math.random() * 1.3 - 0.15) * W, cy: Math.random() * 270 - 40, r: 0.6 + Math.random() * 1.1, fill: '#fff', opacity: 0.35 + Math.random() * 0.6 }, stars);
  const sun = el('g', {}, L.sky);
  const sunGlow = el('circle', { r: 36, opacity: 0.2 }, sun), sunDisk = el('circle', { r: 20 }, sun);
  const moon = el('g', {}, L.sky);
  el('circle', { r: 18, fill: '#eef6f8' }, moon);
  el('circle', { cx: 4, cy: 3, r: 3, fill: '#c9d9de', opacity: 0.6 }, moon);
  el('circle', { cx: -6, cy: -5, r: 2, fill: '#c9d9de', opacity: 0.5 }, moon);
  const clouds = el('g', { class: 'clouds' }, L.sky);
  [[130, 700, 90, 20], [1050, 690, 80, 18], [700, 110, 90, 18], [300, 640, 70, 16], [1110, 420, 60, 14], [80, 340, 60, 14], [420, 60, 70, 14]].forEach(([x, y, rx, ry]) => el('ellipse', { cx: x, cy: y, rx, ry, class: 'kn-cloud' }, clouds));
  const tint = el('rect', { x: -900, y: -900, width: 3000, height: 2600, class: 'tint' }, L.tint);
  // cuaca: lapisan mendung + hujan
  const overcast = el('rect', { x: -900, y: -900, width: 3000, height: 2600, class: 'overcast' }, L.weather);
  const rain = el('g', { class: 'rain' }, L.weather);
  for (let i = 0; i < 260; i++) { const x = Math.random() * (W + 200) - 100, y = Math.random() * (H + 200) - 150; el('line', { x1: x, y1: y, x2: x - 5, y2: y + 14, class: i % 2 ? 'r2' : 'r1' }, rain); }
  let PH = null, WX = null;
  function setPhase(ph) {
    PH = ph;
    stars.setAttribute('opacity', WX && WX.k !== 'cerah' ? (ph.stars || 0) * 0.25 : ph.stars || 0);
    sun.style.display = ph.sun && (!WX || WX.k === 'cerah' || WX.k === 'berawan') ? '' : 'none';
    if (ph.sun) { sun.setAttribute('transform', `translate(${ph.sun[0]} ${ph.sun[1]})`); sunDisk.setAttribute('r', ph.sunR); sunGlow.setAttribute('r', ph.sunR * 1.8); sunDisk.setAttribute('fill', ph.sunC); sunGlow.setAttribute('fill', ph.sunC); }
    moon.style.display = ph.moon && (!WX || WX.k !== 'badai') ? '' : 'none';
    if (ph.moon) moon.setAttribute('transform', `translate(${ph.moon[0]} ${ph.moon[1]})`);
    tint.setAttribute('fill', ph.tint); tint.setAttribute('opacity', ph.op);
    L.glow.style.display = ph.lights || (WX && (WX.k === 'hujan' || WX.k === 'badai')) ? '' : 'none';
  }
  function setWeather(w) {
    WX = w;
    const op = { cerah: 0, berawan: 0.16, hujan: 0.3, badai: 0.42 }[w.k];
    overcast.setAttribute('opacity', op);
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
    wbox(L.world, i.a0 + 8, i.b0 + 8, i.s - 16, i.s - 16, -44, -28, 'is');
    wbox(L.world, i.a0, i.b0, i.s, i.s, -28, 0, i.k === 'LR' ? 'isl' : 'is');
  }]);
  for (const sg of segs.filter((s) => !s.on)) {
    const mid = (sg.s0 + sg.s1) / 2, d = sg.alongA ? mid + sg.c : sg.c + mid;
    if (sg.t === 'j') items.push([d, () => drawBridge(L.world, sg)]);
    else items.push([d, () => pillars(L.world, sg, TOLLZ - 5, -90, 45)]);
  }
  items.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
  // lintasan 2: jalan biasa di atas pulau
  for (const sg of segs.filter((s) => s.on && s.t === 'j')) { const [a0, a1, b0, b1] = segRect(sg, ROAD_W / 2); flat(L.road, a0, a1, b0, b1, 0.3, 'road'); }
  for (const [p, q, t] of EDGES) {
    if (t !== 'j') continue;
    const [x1, y1] = W2S(...NODES[p], 0.5), [x2, y2] = W2S(...NODES[q], 0.5);
    el('line', { x1, y1, x2, y2, class: 'road-line' }, L.road);
  }
  // lintasan 3: tol layang (tiang pendek di atas pulau, lalu dek), selalu di atas jalan biasa
  for (const sg of segs.filter((s) => s.on && s.t !== 'j')) pillars(L.tollp, sg, TOLLZ - 5, 0, 45);
  for (const sg of segs.filter((s) => s.t !== 'j')) drawTollDeck(L.toll, sg);
  // gerbang tol (simpang dengan jalan biasa)
  const gates = new Set();
  for (const [p, q, t] of EDGES) if (t !== 'j') for (const n of [p, q]) if (hasLocal(n)) gates.add(n);
  gates.forEach((n) => { const [x, y] = W2S(...NODES[n], TOLLZ + 2); el('text', { x, y: y - 4, class: 'gate', 'text-anchor': 'middle' }, L.badge).textContent = '🚧'; });
  // papan nama tol
  [['td', 'tdbk', 'td2'], ['jr', 'jr1', 'jrbk'], ['j2', 'j21', 'j2bk'], ['jr', 'jrtg', 'jr4'], ['j2', 'j2tg', 'j24']].forEach(([t, p, q]) => {
    const [a1, b1] = NODES[p], [a2, b2] = NODES[q];
    const [x, y] = W2S((a1 + a2) / 2, (b1 + b2) / 2, TOLLZ + 12);
    const gb = el('g', { class: 'tsign tsign-' + t }, L.badge);
    const w = TOLLS[t].n.length * 6.2 + 14;
    el('rect', { x: x - w / 2, y: y - 9, width: w, height: 14, rx: 3 }, gb);
    el('text', { x, y: y + 1.5, 'text-anchor': 'middle' }, gb).textContent = TOLLS[t].n;
  });
  landmarks(L.land);
  for (const k in ISL) {
    const i = ISL[k];
    const [x, y] = i.lbl === 'kiri' ? W2S(i.a0, i.b0 + i.s, -30) : i.lbl === 'kanan' ? W2S(i.a0 + i.s, i.b0, -30) : W2S(i.a0 + i.s, i.b0 + i.s, -44);
    el('text', { x: x + (i.lbl === 'kiri' ? -8 : i.lbl === 'kanan' ? 8 : 0), y: y + (i.lbl ? 4 : 15), class: 'kn-lbl', 'text-anchor': i.lbl === 'kiri' ? 'end' : i.lbl === 'kanan' ? 'start' : 'middle' }, L.badge).textContent = i.n;
  }
  const PADS = makePads();
  for (const k in PADS) {
    const p = PADS[k];
    if (!p.i || p.noBadge) continue;
    const [x, y] = W2S(p.a + 15, p.b - 15, 8);
    const gb = el('g', { class: 'pin-ic', 'data-k': k }, L.badge);
    el('circle', { cx: x, cy: y, r: 9.5, class: 'pin-bg' }, gb);
    el('text', { x, y: y + 4, class: 'pin-e', 'text-anchor': 'middle' }, gb).textContent = p.i;
    const left = p.side === 'kiri';
    el('text', { x: x + (left ? -12 : 12), y: y + 3.5, class: 'pin-n', 'text-anchor': left ? 'end' : 'start' }, gb).textContent = p.n;
  }
  // SPKLU Langit Residence: kanopi, colokan, mercusuar
  const PANEL = W2S(503, 211, 34), POLE = W2S(495, 216, 14);
  const [bx, by] = W2S(503, 211, 52);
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
      this.label = el('text', { class: 'kn-tag', 'text-anchor': 'middle', y: -26 }, this.g);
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
    const types = [], lens = [], cumT = [0], cumL = [0];
    for (let i = 1; i < nodes.length; i++) {
      const t = edgeType(nodes[i - 1], nodes[i]);
      const l = Math.abs(ptsW[i][0] - ptsW[i - 1][0]) + Math.abs(ptsW[i][1] - ptsW[i - 1][1]);
      types.push(t); lens.push(l); cumL.push(cumL[i - 1] + l); cumT.push(cumT[i - 1] + l * SPEED[t]);
    }
    return { nodes, ptsW, types, lens, cumT, cumL, len: cumL[cumL.length - 1], ms: cumT[cumT.length - 1] };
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
    const u = Math.min(1, Math.max(0, (tms - pl.cumT[i - 1]) / segT));
    const ty = pl.types[i - 1];
    let z = 0;
    if (ty !== 'j') {
      const s = u * pl.lens[i - 1], rest = pl.lens[i - 1] - s;
      const prevLocal = i === 1 ? true : pl.types[i - 2] === 'j';
      const nextLocal = i === pl.types.length ? true : pl.types[i] === 'j';
      z = TOLLZ;
      if (prevLocal) z = Math.min(z, (TOLLZ * s) / RAMP);
      if (nextLocal) z = Math.min(z, (TOLLZ * rest) / RAMP);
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
    const zOf = (k) => (k > 0 && pl.types[k - 1] !== 'j') || (k < pl.types.length && pl.types[k] !== 'j' && k > 0) ? TOLLZ + 1 : 1;
    const ptsS = (t0, t1) => {
      const a = posAtT(pl, t0 * pl.ms), b = posAtT(pl, t1 * pl.ms);
      const out = [W2S(a.p[0], a.p[1], a.z + 1)];
      for (let i = a.i; i < b.i; i++) out.push(W2S(pl.ptsW[i][0], pl.ptsW[i][1], (pl.types[i - 1] !== 'j' && pl.types[i] !== 'j') ? TOLLZ + 1 : 1));
      out.push(W2S(b.p[0], b.p[1], b.z + 1));
      return pts(out);
    };
    void zOf;
    return {
      len: pl.len, plan: pl,
      grow: () => tween(500, (t) => path.setAttribute('points', ptsS(0, Math.max(0.01, t))), easeOut),
      consume: (t) => path.setAttribute('points', ptsS(t, 1)),
      remove: () => path.remove()
    };
  }
  const routeOf = (fromNode, toNode, tol) => shortestPath(fromNode, toNode, !!tol) || summarize([fromNode]);

  return { W, H, camG, L, PADS, el, box, tween, Car, drive, routeLine, routeOf, planNodes, posAtT, PANEL, POLE, beacon, reduce, SP, setPhase, setWeather, TOLLZ };
}

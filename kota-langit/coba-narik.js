// Kota Langit · prototipe animasi "Coba Narik".
// Alur jemput order (7 tahap) dan isi daya di SPKLU (6 tahap), termasuk antre dan Derek Awan.
// Tanpa pustaka. Peta isometrik digambar di sini supaya satu sumber dengan logika gerak.
// Parameter uji: ?cepat=1 (4x lebih cepat), ?jam=12 (paksa siang/malam), ?baterai=5, ?koin=20,
// ?antre=1 atau 0 (paksa ada/tidak ada antrean di SPKLU).
import { ISL as ISL0, P as P0, makePads, STOPS as STOPS0, KM as KM0, DRAIN as DRAIN0, CHARGE, SKIP_COST as SKIP0 } from '/kota-langit/peta.js?v=83';

(function () {
  'use strict';
  const root = document.getElementById('kn');
  if (!root) return;

  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);
  const svg = $('knSvg'), panel = $('knPanel'), stageEl = $('knStage'), liveEl = $('knLive');
  const toastEl = $('knToast'), flashEl = $('knFlash');
  const battFill = $('knBattFill'), battTxt = $('knBattTxt'), coinsEl = $('knCoins'), tripsEl = $('knTrips'), coinsBox = $('knCoinsBox');
  const sndBtn = $('knSnd');

  const qs = new URLSearchParams(location.search);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FAST = qs.has('cepat') ? 0.25 : 1;
  const SP = FAST * (reduce ? 0.2 : 1); // skala waktu untuk gerak
  const SPT = FAST; // skala waktu untuk aturan main (hitung mundur, lama isi daya)
  const hour = qs.has('jam') ? Number(qs.get('jam')) : new Date().getHours();
  const DAY = hour >= 6 && hour < 18;
  root.classList.toggle('kn-night', !DAY);

  // ---------- utilitas ----------
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  function tween(ms, fn, ease = easeInOut) {
    ms = Math.max(16, ms * SP);
    return new Promise((res) => {
      const t0 = performance.now();
      const f = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        fn(ease(t));
        if (t < 1) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * SP));
  const waitT = (ms) => new Promise((r) => setTimeout(r, ms * SPT));
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const pts = (a) => a.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const P = P0;
  function box(g, o, a, b, sa, sb, z0, z1, cls) {
    el('polygon', { class: cls + '-l', points: pts([P(o, a, b + sb, z0), P(o, a + sa, b + sb, z0), P(o, a + sa, b + sb, z1), P(o, a, b + sb, z1)]) }, g);
    el('polygon', { class: cls + '-r', points: pts([P(o, a + sa, b, z0), P(o, a + sa, b + sb, z0), P(o, a + sa, b + sb, z1), P(o, a + sa, b, z1)]) }, g);
    el('polygon', { class: cls + '-top', points: pts([P(o, a, b, z1), P(o, a + sa, b, z1), P(o, a + sa, b + sb, z1), P(o, a, b + sb, z1)]) }, g);
  }
  function tree(g, o, a, b) {
    const [x, y] = P(o, a, b);
    el('rect', { x: x - 1.5, y: y - 8, width: 3, height: 8, class: 'trunk' }, g);
    el('circle', { cx: x, cy: y - 13, r: 8, class: 'leaf' }, g);
  }
  // kurva kuadrat: titik, dan potongan awal/akhir (untuk rute yang tumbuh dan terpakai)
  const qpt = (p0, c, p1, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]];
  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const f1 = (v) => v.toFixed(1);
  const head = (p0, c, p1, t) => { const q = lerp2(p0, c, t), r = qpt(p0, c, p1, t); return `M${f1(p0[0])} ${f1(p0[1])} Q${f1(q[0])} ${f1(q[1])} ${f1(r[0])} ${f1(r[1])}`; };
  const tail = (p0, c, p1, t) => { const r = qpt(p0, c, p1, t), q = lerp2(c, p1, t); return `M${f1(r[0])} ${f1(r[1])} Q${f1(q[0])} ${f1(q[1])} ${f1(p1[0])} ${f1(p1[1])}`; };

  // ---------- peta ----------
  const W = 800, H = 520;
  const camG = el('g', {}, svg);
  const Lsky = el('g', {}, camG), Lworld = el('g', {}, camG), Lshadow = el('g', {}, camG), Lroute = el('g', {}, camG);
  const Lground = el('g', {}, camG), Ltaxi = el('g', {}, camG), Lfx = el('g', {}, camG);

  const ISL = JSON.parse(JSON.stringify(ISL0)); // salinan: game menempelkan elemen SVG ke tiap pulau
  // langit
  if (DAY) {
    el('circle', { cx: 60, cy: 50, r: 30, fill: '#ffce00', opacity: 0.18 }, Lsky);
    el('circle', { cx: 60, cy: 50, r: 18, fill: '#ffce00' }, Lsky);
  } else {
    el('circle', { cx: 60, cy: 50, r: 16, fill: '#dfeff3' }, Lsky);
    el('circle', { cx: 67, cy: 45, r: 14, class: 'kn-moon-cut' }, Lsky);
    for (let i = 0; i < 22; i++) el('circle', { cx: rand(0, W), cy: rand(0, 120), r: rand(0.6, 1.4), fill: '#fff', opacity: rand(0.3, 0.8) }, Lsky);
  }
  [[90, 470, 70, 16], [720, 500, 60, 14], [420, 60, 70, 14], [300, 120, 40, 10]].forEach(([x, y, rx, ry]) => el('ellipse', { cx: x, cy: y, rx, ry, class: 'kn-cloud' }, Lsky));

  for (const k of ['A', 'T', 'M', 'K', 'R']) {
    const { o, s } = ISL[k];
    const g = el('g', {}, Lworld);
    box(g, o, 8, 8, s - 16, s - 16, -40, -26, 'is');
    box(g, o, 0, 0, s, s, -26, 0, 'is');
    ISL[k].g = g;
    const [lx, ly] = P(o, s, s, -40);
    const t = el('text', { x: lx, y: ly + 16, class: 'kn-lbl', 'text-anchor': 'middle' }, Lworld);
    t.textContent = ISL[k].n;
  }
  // bangunan (urut dari belakang ke depan)
  {
    const A = ISL.A.o, T = ISL.T.o, M = ISL.M.o, K = ISL.K.o, R = ISL.R.o;
    const gA = ISL.A.g, gT = ISL.T.g, gM = ISL.M.g, gK = ISL.K.g, gR = ISL.R.g;
    box(gA, A, 20, 15, 45, 45, 0, 52, 'w'); box(gA, A, 30, 25, 25, 25, 52, 62, 'g'); tree(gA, A, 95, 25); tree(gA, A, 20, 95);
    box(gT, T, 20, 25, 60, 40, 0, 34, 'b'); box(gT, T, 30, 30, 40, 30, 34, 44, 'g'); tree(gT, T, 100, 20); tree(gT, T, 25, 100);
    box(gM, M, 20, 20, 55, 55, 0, 34, 'w'); box(gM, M, 20, 20, 55, 55, 34, 40, 'r');
    box(gM, M, 140, 15, 60, 35, 0, 26, 'b'); box(gM, M, 140, 15, 60, 35, 26, 52, 'b');
    // SPKLU: dua tiang + kanopi surya
    box(gM, M, 95, 120, 10, 10, 0, 40, 'g'); box(gM, M, 150, 120, 10, 10, 0, 40, 'g');
    box(gM, M, 85, 108, 85, 34, 40, 45, 'sol');
    [[25, 190], [60, 205], [100, 218], [215, 120], [200, 60], [15, 140]].forEach(([a, b]) => tree(gM, M, a, b));
    box(gK, K, 15, 15, 25, 25, 0, 16, 'b'); box(gK, K, 15, 15, 25, 25, 16, 20, 'g');
    box(gK, K, 50, 12, 25, 25, 0, 16, 'w'); box(gK, K, 50, 12, 25, 25, 16, 20, 'r');
    box(gK, K, 12, 50, 25, 25, 0, 16, 'w'); box(gK, K, 12, 50, 25, 25, 16, 20, 'g'); tree(gK, K, 95, 25);
    box(gR, R, 20, 20, 40, 40, 0, 30, 'w'); box(gR, R, 20, 20, 40, 40, 30, 36, 'r'); tree(gR, R, 85, 20); tree(gR, R, 20, 85);
    // kincir angin
    const [wx, wy] = P(M, 205, 200);
    el('rect', { x: wx - 1.5, y: wy - 60, width: 3, height: 60, class: 'pole' }, gM);
    const bl = el('g', { class: 'blades', style: `transform-origin:${wx}px ${wy - 60}px` }, gM);
    el('path', { class: 'blade', d: `M${wx} ${wy - 60} l2 -26 l3 0 z M${wx} ${wy - 60} l22 14 l-2 3 z M${wx} ${wy - 60} l-24 12 l-1 -3 z` }, bl);
  }
  const PANEL = P(ISL.M.o, 127, 125, 45); // pusat kanopi surya
  const POLE = P(ISL.M.o, 101, 131, 20); // colokan di tiang
  const [bx, by] = P(ISL.M.o, 127, 125, 62);
  const beacon = el('circle', { cx: bx, cy: by, r: 20, class: 'kn-beacon' }, Lworld);
  const boltG = el('g', { class: 'bolt-wrap' }, Lworld);
  el('circle', { cx: bx, cy: by, r: 12, class: 'bolt-bg' }, boltG);
  el('path', { class: 'bolt', d: `M${bx + 1} ${by - 9} l-6 10 h5 l-3 9 l9-12 h-5 l3-7 z` }, boltG);

  const PADS = makePads();
  const STOPS = STOPS0, KM = KM0, DRAIN = DRAIN0; // dari peta.js, sama dengan server

  // ---------- taksi ----------
  class Taxi {
    constructor(npc) {
      this.x = 0; this.y = 0; this.z = 0; this.npc = npc; this.atKey = null;
      this.sh = el('ellipse', { class: 'kn-shadow' }, Lshadow);
      this.g = el('g', { class: 'kn-taxi parked' + (npc ? ' npc' : '') }, Ltaxi);
      const inner = el('g', { transform: `scale(${npc ? 0.95 : 1.3}) translate(-12 -18)` }, this.g);
      el('ellipse', { class: 'rotor', cx: 12, cy: 1, rx: 12, ry: 2, fill: '#9cc0cc' }, inner);
      el('rect', { x: 11, y: 1, width: 2, height: 4, fill: '#4a6b78' }, inner);
      el('rect', { x: 0, y: 5, width: 24, height: 13, rx: 4, fill: '#ffce00' }, inner);
      el('rect', { x: 0, y: 11, width: 24, height: 3, fill: '#2dccd3' }, inner);
      el('rect', { x: 14, y: 7, width: 7, height: 4, rx: 1, fill: '#0b2a36', opacity: 0.75 }, inner);
      this.label = el('text', { class: 'kn-tag', 'text-anchor': 'middle', y: npc ? -24 : -31 }, this.g);
    }
    at(p, dx = 0, dy = 0) { this.x = p.x + dx; this.y = p.y + dy; this.z = 0; this.atKey = p.k; this.draw(); }
    draw() {
      this.g.setAttribute('transform', `translate(${f1(this.x)} ${f1(this.y - this.z - 3)})`);
      const k = Math.max(0.35, 1 - this.z / 90);
      this.sh.setAttribute('cx', f1(this.x)); this.sh.setAttribute('cy', f1(this.y));
      this.sh.setAttribute('rx', f1(14 * k)); this.sh.setAttribute('ry', f1(4.5 * k));
      this.sh.setAttribute('opacity', (0.3 * k).toFixed(2));
    }
    tag(t) { this.label.textContent = t || ''; }
    show(v) { this.g.style.display = this.sh.style.display = v ? '' : 'none'; }
    top() { return [this.x, this.y - this.z - (this.npc ? 20 : 26)]; }
  }
  // jalur terbang: bayangan lurus di "tanah", ketinggian melengkung, taksi tepat di atas garis rute
  function flight(tx, to, cruise) {
    const x0 = tx.x, y0 = tx.y, x1 = to.x, y1 = to.y, d = Math.hypot(x1 - x0, y1 - y0);
    const arc = 14 + d * 0.1;
    return { x0, y0, x1, y1, d, arc, cruise, p0: [x0, y0 - cruise], c: [(x0 + x1) / 2, (y0 + y1) / 2 - cruise - 2 * arc], p1: [x1, y1 - cruise] };
  }
  async function fly(tx, to, o = {}) {
    const cruise = o.cruise == null ? 40 : o.cruise;
    const f = flight(tx, to, cruise);
    tx.g.classList.remove('parked'); tx.g.classList.add('fast');
    const z0 = tx.z;
    await tween(650, (t) => { tx.z = z0 + (cruise - z0) * t; tx.draw(); }, easeOut);
    tx.g.classList.remove('fast');
    const dur = 1100 + f.d * 8;
    await tween(dur, (t) => {
      tx.x = f.x0 + (f.x1 - f.x0) * t; tx.y = f.y0 + (f.y1 - f.y0) * t;
      tx.z = cruise + 4 * f.arc * t * (1 - t); tx.draw();
      if (o.onStep) o.onStep(t, dur * SP);
    });
    tx.atKey = to.k || null;
    if (o.land === false) return;
    tx.g.classList.add('fast');
    await tween(650, (t) => { tx.z = cruise * (1 - t); tx.draw(); }, easeOut);
    tx.g.classList.remove('fast'); tx.g.classList.add('parked');
  }
  function route(tx, to, dest) {
    const f = flight(tx, to, 40);
    const path = el('path', { class: 'kn-route' + (dest ? ' dest' : '') }, Lroute);
    return {
      grow: () => tween(550, (t) => path.setAttribute('d', head(f.p0, f.c, f.p1, Math.max(0.001, t))), easeOut),
      consume: (t) => path.setAttribute('d', tail(f.p0, f.c, f.p1, t)),
      remove: () => path.remove()
    };
  }

  // ---------- orang, penanda, partikel ----------
  const SKIN = ['#f2c9a0', '#d9a87c', '#a8754f', '#7c5235'];
  const SHIRT = ['#e5484d', '#7c66dc', '#22a06b', '#f2994a', '#2dccd3'];
  class Person {
    constructor(x, y) {
      this.x = x; this.y = y;
      this.g = el('g', { class: 'kn-person' }, Lground);
      el('rect', { x: -2.5, y: -6, width: 2, height: 6, fill: '#1b2c33' }, this.g);
      el('rect', { x: 0.5, y: -6, width: 2, height: 6, fill: '#1b2c33' }, this.g);
      el('rect', { x: -3.5, y: -14, width: 7, height: 9, rx: 2.5, fill: pick(SHIRT) }, this.g);
      el('circle', { cx: 0, cy: -17.5, r: 3.4, fill: pick(SKIN) }, this.g);
      this.draw();
    }
    draw() { this.g.setAttribute('transform', `translate(${f1(this.x)} ${f1(this.y)})`); }
    walkTo(x, y, ms) {
      const x0 = this.x, y0 = this.y;
      return tween(ms, (t) => { this.x = x0 + (x - x0) * t; this.y = y0 + (y - y0) * t; this.draw(); }, (t) => t);
    }
    fade() { return tween(300, (t) => this.g.setAttribute('opacity', 1 - t)).then(() => this.g.remove()); }
    wave() { const w = el('text', { x: 6, y: -22, class: 'kn-emoji' }, this.g); w.textContent = '👋'; }
  }
  function makePin(p, color) {
    const g = el('g', {}, Lground);
    el('ellipse', { cx: p.x, cy: p.y, rx: 12, ry: 5, class: 'kn-ripple', style: color ? `stroke:${color}` : '' }, g);
    const bob = el('g', { class: 'kn-bob' }, g);
    const x = p.x, y = p.y - 30;
    el('path', { d: `M${x} ${y + 22} c-2 -4 -9 -10 -9 -15 a9 9 0 0 1 18 0 c0 5 -7 11 -9 15z`, fill: color || '#ffce00', stroke: '#0b2a36', 'stroke-width': 1 }, bob);
    el('circle', { cx: x, cy: y + 7, r: 3.2, fill: '#0b2a36' }, bob);
    return g;
  }
  const parts = [];
  function particle(e, life, upd) { parts.push({ e, life, t: 0, upd }); }
  function leaf(tx) {
    const [x, y] = tx.top();
    const e = el('text', { x: x - 10, y: y + 22, class: 'kn-emoji kn-leaf' }, Lfx); e.textContent = '🌱';
    particle(e, 1.4, (p, k) => { e.setAttribute('y', y + 22 + 18 * k); e.setAttribute('opacity', 1 - k); });
  }
  function dust(tx) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, e = el('circle', { r: 2.5, class: 'kn-dust' }, Lfx);
      particle(e, 0.7, (p, k) => { e.setAttribute('cx', tx.x + Math.cos(a) * 20 * k); e.setAttribute('cy', tx.y + Math.sin(a) * 7 * k); e.setAttribute('opacity', 0.8 * (1 - k)); });
    }
  }
  function ring(x, y, color) {
    const e = el('circle', { cx: x, cy: y, fill: 'none', stroke: color || '#fff', 'stroke-width': 2 }, Lfx);
    particle(e, 0.5, (p, k) => { e.setAttribute('r', 2 + 12 * k); e.setAttribute('opacity', 1 - k); });
  }

  // ---------- kamera ----------
  const cam = { x: W / 2, y: H / 2, z: 1 };
  let baseZoom = 1, boost = 1, focus = null; // focus: Taxi atau {x,y}
  function computeBase() { baseZoom = root.clientWidth < 640 ? 1.6 : 1; }
  computeBase();
  window.addEventListener('resize', computeBase);
  function updateCamera(dt) {
    const tz = baseZoom * boost;
    let tx = W / 2, ty = H / 2;
    if (focus && tz > 1.01) {
      if (focus instanceof Taxi) { tx = focus.x; ty = focus.y - focus.z - 10; } else { tx = focus.x; ty = focus.y; }
    }
    const k = reduce ? 1 : 1 - Math.pow(0.002, dt);
    cam.z += (tz - cam.z) * k; cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    const hw = W / 2 / cam.z, hh = H / 2 / cam.z;
    const cx = clamp(cam.x, hw, W - hw), cy = clamp(cam.y, hh, H - hh);
    camG.setAttribute('transform', `translate(${W / 2} ${H / 2}) scale(${cam.z.toFixed(3)}) translate(${f1(-cx)} ${f1(-cy)})`);
  }

  // ---------- efek isi daya (partikel mengalir sepanjang kabel) ----------
  let chargeFx = null;
  function updateCharge(dt) {
    if (!chargeFx) return;
    const c = chargeFx;
    c.acc += dt * c.rate;
    while (c.acc >= 1) {
      c.acc -= 1;
      const e = el(c.streak ? 'line' : 'circle', c.streak ? { class: 'kn-streak', stroke: c.color } : { r: c.size, fill: c.color }, Lfx);
      particle(e, 1 / c.speed, (p, k) => {
        const a = qpt(c.p0, c.c, c.p1, k);
        if (c.streak) { const b = qpt(c.p0, c.c, c.p1, Math.max(0, k - 0.12)); e.setAttribute('x1', a[0]); e.setAttribute('y1', a[1]); e.setAttribute('x2', b[0]); e.setAttribute('y2', b[1]); }
        else { e.setAttribute('cx', a[0]); e.setAttribute('cy', a[1]); }
        e.setAttribute('opacity', k > 0.85 ? (1 - k) / 0.15 : 1);
      });
    }
  }

  // ---------- suara (mati secara bawaan) ----------
  const SFX = {};
  let loopAudio = null;
  function sfx(n, vol = 0.6) {
    if (!st.sound) return;
    try {
      if (!SFX[n]) SFX[n] = new Audio('/video-kit/sfx/' + n + '.mp3');
      const a = SFX[n].cloneNode(); a.volume = vol; a.play().catch(() => {});
    } catch (e) {}
  }
  function sfxLoop(n, on) {
    if (loopAudio) { loopAudio.pause(); loopAudio = null; }
    if (!on || !st.sound) return;
    try { loopAudio = new Audio('/video-kit/sfx/' + n + '.mp3'); loopAudio.loop = true; loopAudio.volume = 0.35; loopAudio.play().catch(() => {}); } catch (e) {}
  }

  // ---------- status & HUD ----------
  const num = (k, d) => (qs.has(k) && Number.isFinite(+qs.get(k)) ? +qs.get(k) : d);
  const st = { batt: clamp(num('baterai', 100), 0, 100), coins: Math.max(0, num('koin', 0)), coinsShown: 0, trips: 0, busy: false, sound: false };
  st.coinsShown = st.coins;
  function hud() {
    const b = clamp(st.batt, 0, 100);
    battFill.style.width = b + '%';
    battTxt.textContent = Math.round(b) + '%';
    root.classList.toggle('kn-low', b < 20);
    coinsEl.textContent = Math.round(st.coinsShown);
    tripsEl.textContent = st.trips;
  }
  function addCoins(d) {
    const a = st.coinsShown; st.coins = Math.max(0, st.coins + d); const b = st.coins;
    return tween(500, (t) => { st.coinsShown = a + (b - a) * t; hud(); }, easeOut);
  }
  // ---------- sesi warga (token dari pendaftaran di bagian #daftar) ----------
  const SESS_KEY = 'kl_sesi_v1';
  const whoEl = $('knWho');
  const escH = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let sesi = null; // { token, username, tipe, gmv, rank }
  const readSesi = () => { try { const v = JSON.parse(localStorage.getItem(SESS_KEY) || 'null'); return v && /^[0-9a-f]{48}$/.test(v.token) ? v : null; } catch (e) { return null; } };
  const battKey = () => 'kl_batt_' + (sesi ? sesi.username : '');
  function saveBatt() { if (sesi) try { localStorage.setItem(battKey(), String(Math.round(st.batt))); } catch (e) {} }
  async function mainApi(body) {
    let r, d;
    try {
      r = await fetch('/api/main', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, token: sesi && sesi.token }) });
      d = await r.json().catch(() => ({ ok: false, error: 'Jawaban server tidak terbaca.' }));
    } catch (e) { return { ok: false, error: 'Gagal terhubung. Periksa koneksi.' }; }
    if (r.status === 401) endSesi(d.error);
    return d;
  }
  function applyWarga(w, rank) {
    if (!sesi) return;
    sesi.tipe = w.tipe; sesi.gmv = w.gmv; sesi.rank = rank;
    st.trips = w.trips;
    const delta = w.koin - st.coins;
    if (delta) addCoins(delta); else hud();
    whoEl.hidden = false;
    whoEl.innerHTML = `@${escH(sesi.username)} · GMV <b>${Number(w.gmv).toLocaleString('id-ID')}</b>${rank ? ` · #${rank}` : ''}${w.tipe === 'sementara' ? ' · ⏳' : ''}`;
  }
  function endSesi(msg) {
    try { localStorage.removeItem(SESS_KEY); } catch (e) {}
    sesi = null; whoEl.hidden = true;
    st.coins = 0; st.coinsShown = 0; st.trips = 0; hud();
    toast('Sesi warga berakhir');
    if (!st.busy) idle(escH(msg || 'Sesi warga berakhir. Kamu kembali ke mode percobaan.'));
  }
  async function startSesi() {
    const v = readSesi();
    if (!v || st.busy) return;
    sesi = { token: v.token, username: v.username };
    const d = await mainApi({ act: 'sesi' });
    if (!d.ok) { if (sesi) { sesi = null; whoEl.hidden = true; } return; }
    st.coins = 0; st.coinsShown = 0;
    try { const b = Number(localStorage.getItem(battKey())); if (localStorage.getItem(battKey()) !== null && Number.isFinite(b)) st.batt = clamp(b, 0, 100); } catch (e) {}
    player.at(PADS[d.warga.pos] || PADS.akademi);
    applyWarga(d.warga, d.rank);
    idle(`Masuk sebagai <b>@${escH(sesi.username)}</b>. Setiap perjalanan menambah GMV-mu${d.warga.tipe === 'tetap' ? ' di Leaderboard GMV Taksi Langit.' : ' di Leaderboard GMV. Sebagai warga sementara, GMV-mu hilang setelah 3 hari kecuali kamu follow @taksi.langit.'}`);
  }
  window.addEventListener('kl-sesi', () => startSesi());

  function setStage(flow, i, n, text) {
    stageEl.innerHTML = flow ? `<b>${flow} · ${i}/${n}</b> ${text}` : text;
    liveEl.textContent = (flow ? flow + ', tahap ' + i + ' dari ' + n + ': ' : '') + text;
  }
  let toastT = 0;
  function toast(t) {
    toastEl.textContent = t; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2400 * Math.max(SPT, 0.5));
  }
  function flash() {
    if (reduce) return;
    flashEl.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 450 });
  }

  // ---------- pemain & NPC ----------
  const player = new Taxi(false);
  player.at(PADS.akademi);
  const npcs = [new Taxi(true), new Taxi(true)];
  const npcCharger = new Taxi(true); npcCharger.show(false);
  let npcCable = null;
  async function ambient(tx, off) {
    tx.at(PADS[pick(STOPS.filter((k) => k !== player.atKey))], off[0], off[1]);
    if (reduce) return;
    for (;;) {
      await new Promise((r) => setTimeout(r, rand(1800, 4200) * SPT));
      const busy = [player.atKey, order && order.pickup, order && order.dest];
      const k = pick(STOPS.filter((s) => s !== tx.atKey && !busy.includes(s)));
      const p = PADS[k];
      await fly(tx, { x: p.x + off[0], y: p.y + off[1], k }, { cruise: 58 });
    }
  }
  ambient(npcs[0], [20, 6]); ambient(npcs[1], [4, 14]);

  // ---------- panel ----------
  const MODE = () => sesi
    ? `<span class="kn-mode">${sesi.tipe === 'sementara' ? 'Warga sementara' : 'Warga'} @${escH(sesi.username)} · GMV tercatat</span>`
    : '<span class="kn-mode">Mode percobaan · taksi pinjaman Akademi Pilot</span>';
  const btn = (act, label, cls = 'btn-ghost', dis = false, extra = '') => `<button type="button" class="btn ${cls}" data-act="${act}"${dis ? ' disabled' : ''}${extra}>${label}</button>`;
  function idle(msg) {
    focus = player; boost = 1;
    const low = st.batt < 20;
    if (low) setStage('Isi daya', 1, 6, 'Baterai rendah: SPKLU terdekat menyala');
    else setStage('', 0, 0, 'Siap narik');
    panel.innerHTML = `${MODE()}<h3>${low ? 'Baterai rendah' : 'Siap narik'}</h3>
      <p>${msg || (low ? 'Baterai di bawah 20%. Mercusuar kuning di peta menunjukkan SPKLU terdekat.' : 'Ambil order, jemput penumpang, lalu antar ke tujuan.')}</p>
      <div class="kn-acts">${btn('order', '🚕 Ambil order', low ? 'btn-ghost' : 'btn-gold')}${btn('charge', '⚡ Isi daya', low ? 'btn-gold' : 'btn-ghost', st.batt >= 100)}</div>`;
  }

  // ---------- A. alur jemput order ----------
  let order = null, orderTimer = 0;
  async function newOrder() {
    if (st.busy || order) return;
    let srv = null;
    if (sesi) {
      st.busy = true;
      panel.innerHTML = `${MODE()}<h3>Mencari order…</h3><p>Menghubungi Menara Kendali.</p>`;
      const d = await mainApi({ act: 'order' });
      st.busy = false;
      if (!d.ok) { if (sesi) idle('<span class="kn-bad">' + escH(d.error || 'Order gagal dimuat.') + '</span>'); return; }
      srv = d.order;
      if (srv.from !== player.atKey && PADS[srv.from]) player.at(PADS[srv.from]);
    }
    sfx('notif');
    const pickup = srv ? srv.pickup : pick(STOPS.filter((k) => k !== player.atKey));
    const dest = srv ? srv.dest : pick(STOPS.filter((k) => k !== pickup));
    const P1 = PADS[pickup], P2 = PADS[dest];
    const km1 = dist(player, P1) / KM, km2 = dist(P1, P2) / KM;
    order = { pickup, dest, km: Math.round(km1 + km2), km2: Math.round(km2), need1: Math.round(km1 * DRAIN), need2: Math.round(km2 * DRAIN), pay: srv ? srv.pay : Math.round(km2) + 3, id: srv ? srv.id : '' };
    order.need = order.need1 + order.need2;
    order.pin = makePin(P1);
    order.person = new Person(P1.x - 18, P1.y + 2);
    focus = P1; boost = 1.08;
    setStage('Jemput', 1, 7, 'Order masuk');
    const ok = st.batt >= order.need;
    const secs = 10 * SPT;
    panel.innerHTML = `${MODE()}<h3>Order masuk</h3>
      <div class="kn-trip"><b>${P1.n}</b><span>→</span><b>${P2.n}</b></div>
      <dl class="kn-kv"><dt>Jarak</dt><dd>${order.km} km (${Math.round(km1)} km ke penjemputan)</dd>
      <dt>Bayaran</dt><dd>${order.pay} Koin Awan</dd>
      <dt>Baterai dibutuhkan</dt><dd class="${ok ? '' : 'kn-bad'}">${order.need}% · sisa ${Math.round(st.batt)}%</dd></dl>
      ${ok ? '' : '<p class="kn-bad">Baterai tidak cukup untuk order ini. Isi daya dulu di SPKLU.</p>'}
      <div class="kn-acts">${ok
        ? btn('accept', `<svg class="kn-ring" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9" style="--d:${secs}s"/></svg> Terima`, 'btn-gold')
        : btn('toCharge', '⚡ Ke SPKLU dulu', 'btn-gold')}${btn('decline', 'Lewati order')}</div>`;
    orderTimer = setTimeout(() => declineOrder(true), secs * 1000);
  }
  function clearOrderVisuals() {
    if (!order) return;
    if (order.pin) order.pin.remove();
    if (order.person) order.person.fade();
  }
  function declineOrder(timeout) {
    clearTimeout(orderTimer);
    if (!order || st.busy) return;
    if (sesi && order.id) mainApi({ act: 'batal', orderId: order.id });
    clearOrderVisuals(); order = null;
    idle(timeout ? 'Order terlewat karena tidak diterima dalam 10 detik. Ambil order lain kapan saja.' : 'Order dilewati. Tidak ada penalti di mode percobaan.');
  }
  function progress(title, text) {
    panel.innerHTML = `${MODE()}<h3>${title}</h3><p>${text}</p><div class="kn-bar2"><i id="knProg"></i></div>`;
    return $('knProg');
  }
  async function acceptOrder() {
    clearTimeout(orderTimer);
    if (!order || st.busy) return;
    st.busy = true; sfx('klik');
    const o = order, P1 = PADS[o.pickup], P2 = PADS[o.dest];
    // 2. diterima
    setStage('Jemput', 2, 7, 'Order diterima');
    focus = player; boost = 1;
    let bar = progress('Menuju penjemputan', `Penumpang menunggu di <b>${P1.n}</b>.`);
    const r1 = route(player, P1); await r1.grow();
    sfx('whoosh');
    // 3. menuju penjemputan
    setStage('Jemput', 3, 7, 'Menuju penjemputan');
    let b0 = st.batt;
    await fly(player, P1, { onStep: (t, dur) => { st.batt = b0 - o.need1 * t; hud(); r1.consume(t); bar.style.width = t * 100 + '%'; player.tag('Tiba ±' + Math.max(1, Math.ceil(((1 - t) * dur) / 500)) + ' mnt'); } });
    player.tag(''); r1.remove();
    // 4. menjemput
    setStage('Jemput', 4, 7, 'Menjemput');
    progress('Menjemput', 'Penumpang berjalan ke taksi.').style.width = '100%';
    boost = 1.15; dust(player); sfx('gedebuk', 0.4);
    o.pin.remove(); o.pin = null;
    await o.person.walkTo(player.x - 4, player.y + 1, 900);
    o.person.fade(); o.person = null;
    toast('👋 Penumpang naik'); sfx('pop');
    await wait(500);
    // 5. mengantar
    setStage('Jemput', 5, 7, 'Mengantar');
    boost = 1;
    bar = progress('Mengantar penumpang', `Tujuan: <b>${P2.n}</b>. Setiap 🌱 berarti 0 g asap knalpot.`);
    const flag = makePin(P2, '#2dccd3');
    const r2 = route(player, P2, true); await r2.grow();
    sfx('whoosh');
    b0 = st.batt;
    let leafT = 0;
    await fly(player, P2, { onStep: (t, dur) => {
      st.batt = b0 - o.need2 * t; hud(); r2.consume(t); bar.style.width = t * 100 + '%';
      player.tag('Tiba ±' + Math.max(1, Math.ceil(((1 - t) * dur) / 500)) + ' mnt');
      if (t - leafT > 0.12) { leafT = t; leaf(player); }
    } });
    player.tag(''); r2.remove(); flag.remove();
    // 6. tiba
    setStage('Jemput', 6, 7, 'Tiba');
    boost = 1.15; dust(player);
    const out = new Person(player.x + 6, player.y + 2);
    out.walkTo(player.x + 22, player.y + 8, 700).then(() => out.wave());
    let stars = Math.random() < 0.8 ? 5 : 4, conf = null, confErr = '';
    if (sesi && o.id) {
      panel.innerHTML = `${MODE()}<h3>Tiba di ${P2.n}</h3><p>Mengonfirmasi perjalanan ke Menara Kendali…</p>`;
      for (let i = 0; i < 30 && sesi; i++) {
        const d = await mainApi({ act: 'selesai', orderId: o.id });
        if (d.ok) { conf = d; stars = d.rating; break; }
        if (d.code === 'cepat') { await new Promise((r) => setTimeout(r, Math.min(15000, d.retryMs + 250))); continue; }
        confErr = d.error || 'Perjalanan tidak tercatat.'; break;
      }
    }
    panel.innerHTML = `${MODE()}<h3>Tiba di ${P2.n}</h3><div class="kn-stars" aria-label="Rating ${stars} dari 5">${'<span>★</span>'.repeat(5)}</div><p>Penumpang memberi rating…</p>`;
    const spans = panel.querySelectorAll('.kn-stars span');
    for (let i = 0; i < stars; i++) { await wait(260); spans[i].classList.add('on'); sfx('pop', 0.35); }
    await wait(300);
    if (!sesi || conf) await flyCoins(o.pay);
    else if (confErr) toast('⚠️ ' + confErr);
    if (conf) { applyWarga(conf.warga, conf.rank); window.dispatchEvent(new CustomEvent('kl-trip')); }
    else if (!sesi) { st.trips++; hud(); }
    saveBatt();
    await wait(400);
    // 7. ringkasan
    setStage('Jemput', 7, 7, 'Ringkasan');
    boost = 1;
    const tip = confErr ? '<span class="kn-bad">' + escH(confErr) + '</span>'
      : sesi ? (st.batt < 20 ? 'Baterai di bawah 20%. Mampir SPKLU dulu sebelum ambil order lagi.' : sesi.tipe === 'tetap' ? 'GMV-mu tercatat di Leaderboard GMV Taksi Langit.' : 'GMV-mu masuk leaderboard, tapi hilang setelah 3 hari. Follow @taksi.langit supaya jadi warga tetap.')
      : st.trips === 3
      ? 'Kamu sudah 3 kali antar. Di Kota Langit, ini saatnya mengurus SIM Langit dan jadi Mitra Driver resmi.'
      : st.batt < 20 ? 'Baterai di bawah 20%. Mampir SPKLU dulu sebelum ambil order lagi.'
      : stars === 5 ? 'Mulus! Selalu cek baterai sebelum menerima order berikutnya.' : 'Bagus. Pendaratan lebih halus biasanya dapat bintang 5.';
    panel.innerHTML = `${MODE()}<h3>Perjalanan selesai</h3>
      <div class="kn-stars on-all">${'<span class="on">★</span>'.repeat(stars)}${'<span>★</span>'.repeat(5 - stars)}</div>
      <ul class="kn-sum"><li>🪙 +${confErr ? 0 : o.pay} Koin Awan</li>${conf ? `<li>📈 GMV total ${Number(conf.warga.gmv).toLocaleString('id-ID')} · ${conf.rank ? 'peringkat #' + conf.rank : '-'}${conf.warga.tipe === 'sementara' ? ' (sementara)' : ''}</li>` : ''}<li>🔋 −${o.need}% baterai (${o.km} km)</li><li>🌱 0 g asap knalpot</li></ul>
      <p class="kn-note"><b>Instruktur:</b> ${tip}</p>
      <div class="kn-acts">${btn('order', '🚕 Ambil order lagi', st.batt < 20 ? 'btn-ghost' : 'btn-gold')}${btn('charge', '⚡ Isi daya', st.batt < 20 ? 'btn-gold' : 'btn-ghost', st.batt >= 100)}</div>`;
    setTimeout(() => out.fade(), 1500 * SP);
    order = null; st.busy = false;
    if (st.batt < 20) setStage('Isi daya', 1, 6, 'Baterai rendah: SPKLU terdekat menyala');
  }
  function flyCoins(n) {
    if (reduce) { sfx('klik', 0.3); return addCoins(n); }
    const r = player.g.getBoundingClientRect(), s = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const tr = coinsBox.getBoundingClientRect(), e = { x: tr.left + 14, y: tr.top + tr.height / 2 };
    const count = clamp(Math.round(n / 3), 3, 7);
    const jobs = [];
    for (let i = 0; i < count; i++) {
      const c = document.createElement('span');
      c.className = 'kn-coin'; c.textContent = '🪙';
      c.style.left = s.x - 9 + 'px'; c.style.top = s.y - 9 + 'px';
      document.body.appendChild(c);
      const mx = (e.x - s.x) * 0.3 + rand(-40, 40), my = -50 + rand(-20, 10);
      jobs.push(c.animate([
        { transform: 'translate(0,0) scale(.5)', opacity: 0 },
        { transform: `translate(${mx}px,${my}px) scale(1.1)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${e.x - s.x}px,${e.y - s.y}px) scale(.7)`, opacity: 1 }
      ], { duration: 900 * SP, delay: i * 90 * SP, easing: 'ease-in', fill: 'forwards' }).finished.then(() => { c.remove(); sfx('klik', 0.25); }));
    }
    return Promise.all(jobs).then(() => addCoins(n));
  }

  // ---------- B. alur isi daya ----------
  const CH = {
    reg: { n: 'Reguler', ico: '🐢', ms: 8000, cost: 3, color: '#22c55e', rate: 9, speed: 0.55, size: 2.4, skip: true, info: 'lambat · murah' },
    fast: { n: 'Fast Charging', ico: '⚡', ms: 3000, cost: 8, color: '#2dccd3', rate: 26, speed: 1.8, streak: true, info: 'cepat' },
    sun: { n: 'Surya Gratis', ico: '☀️', ms: 10000, cost: 0, color: '#ffce00', rate: 7, speed: 0.45, size: 2.6, skip: true, day: true, info: 'gratis · siang saja' },
    petir: { n: 'Ultra Petir', ico: '🌩️', ms: 900, cost: 15, info: 'instan · event Badai (demo)' }
  };
  const SKIP_COST = SKIP0;
  for (const k in CH) CH[k].cost = CHARGE[k].cost; // biaya sama dengan server
  function chargeMenu() {
    if (st.busy) return;
    clearTimeout(orderTimer);
    if (order) { if (sesi && order.id) mainApi({ act: 'batal', orderId: order.id }); clearOrderVisuals(); order = null; }
    focus = PADS.spklu; boost = 1.08;
    setStage('Isi daya', 2, 6, 'Pilih jenis pengisian');
    const need = player.atKey === 'spklu' ? 0 : Math.round((dist(player, PADS.spklu) / KM) * DRAIN);
    const rows = Object.keys(CH).map((k) => {
      const c = CH[k];
      const dis = (c.day && !DAY) ? 'malam: panel surya istirahat' : st.coins < c.cost ? `koin kurang (${c.cost})` : '';
      return `<button type="button" class="btn btn-ghost kn-opt" data-act="go" data-v="${k}"${dis ? ' disabled' : ''}><span>${c.ico} ${c.n}</span><small>${dis || (c.cost ? c.cost + ' koin' : 'gratis') + ' · ' + c.info}</small></button>`;
    }).join('');
    panel.innerHTML = `${MODE()}<h3>Isi daya di SPKLU Langit</h3>
      <p>${need > st.batt ? `<span class="kn-bad">Baterai tidak cukup untuk terbang ke SPKLU (butuh ${need}%). Derek Awan akan menjemput, biaya 10 koin.</span>` : `Terbang ke SPKLU memakai ±${need}% baterai.`}</p>
      <div class="kn-acts">${rows}${btn('cancel', 'Batal')}</div>`;
  }
  async function startCharge(type) {
    if (st.busy) return;
    st.busy = true; sfx('klik');
    const T = CH[type], target = PADS.spklu;
    focus = player; boost = 1;
    let srvLast = null;
    if (sesi) {
      progress('Menghubungi SPKLU…', 'Memesan slot pengisian.');
      const needD = player.atKey !== 'spklu' && Math.round((dist(player, target) / KM) * DRAIN) > st.batt;
      if (needD) { const d = await mainApi({ act: 'derek' }); if (!d.ok) { st.busy = false; if (sesi) idle('<span class="kn-bad">' + escH(d.error) + '</span>'); return; } srvLast = d; }
      const d = await mainApi({ act: 'isi', type });
      if (!d.ok) { st.busy = false; if (srvLast) applyWarga(srvLast.warga, srvLast.rank); if (sesi) idle('<span class="kn-bad">' + escH(d.error) + '</span>'); return; }
      srvLast = d;
    }
    if (player.atKey !== 'spklu') {
      const need = Math.round((dist(player, target) / KM) * DRAIN);
      if (need > st.batt) {
        await derek(target);
      } else {
        const queue = qs.has('antre') ? qs.get('antre') === '1' : Math.random() < 0.5;
        if (queue) npcAtCharger();
        setStage('Isi daya', 2, 6, 'Menuju SPKLU');
        progress('Menuju SPKLU', queue ? 'SPKLU sedang dipakai taksi lain.' : 'Mendarat di depan tiang pengisian.');
        const dst = queue ? PADS.antre : target;
        const r = route(player, dst); await r.grow(); sfx('whoosh');
        const b0 = st.batt;
        await fly(player, dst, { onStep: (t) => { st.batt = Math.max(0, b0 - need * t); hud(); r.consume(t); } });
        r.remove();
        if (queue) {
          // 3. antre
          setStage('Isi daya', 3, 6, 'Antre');
          progress('Antre di SPKLU', 'Satu taksi sedang mengisi daya. Kamu di urutan pertama.');
          player.tag('Antrean 1'); toast('⏳ SPKLU sedang dipakai, antre dulu');
          await waitT(2600);
          await npcLeave();
          player.tag('');
          await fly(player, target, { cruise: 14 });
        }
      }
    }
    player.atKey = 'spklu';
    // 4. parkir & colok
    setStage('Isi daya', 4, 6, 'Parkir & colok');
    boost = 1.2; focus = player;
    const plug = [player.x - 10, player.y - 9];
    const cc = [(POLE[0] + plug[0]) / 2, Math.max(POLE[1], plug[1]) + 14];
    const cable = el('path', { class: 'kn-cable' }, Lground);
    await tween(600, (t) => cable.setAttribute('d', head(POLE, cc, plug, Math.max(0.001, t))), easeOut);
    ring(plug[0], plug[1], '#ffce00'); sfx('klik');
    await wait(250);
    // 5. mengisi
    setStage('Isi daya', 5, 6, 'Mengisi · ' + T.n);
    if (T.cost) await addCoins(-T.cost);
    await chargeAnim(type, { p0: POLE, c: cc, p1: plug });
    // 6. selesai
    setStage('Isi daya', 6, 6, 'Selesai');
    root.classList.add('kn-spark'); setTimeout(() => root.classList.remove('kn-spark'), 900);
    sfx('sound_logo', 0.5);
    await tween(450, (t) => cable.setAttribute('d', head(POLE, cc, plug, Math.max(0.001, 1 - t))), easeInOut);
    cable.remove();
    player.g.classList.remove('parked');
    await tween(500, (t) => { player.z = Math.sin(Math.PI * t) * 10; player.draw(); });
    player.g.classList.add('parked');
    boost = 1;
    st.busy = false;
    saveBatt();
    if (srvLast && sesi) applyWarga(srvLast.warga, srvLast.rank);
    idle('Baterai penuh lagi. Siap narik!');
  }
  function chargeAnim(type, path) {
    const T = CH[type];
    return new Promise((res) => {
      const b0 = st.batt, ms = T.ms * SPT, t0 = performance.now();
      let skip = false, rays = null, done = false;
      sfxLoop('isi_daya', true);
      if (type === 'petir') lightning();
      else {
        chargeFx = { ...path, color: T.color, rate: T.rate, speed: T.speed, size: T.size || 2, streak: !!T.streak, acc: 0 };
        if (type === 'sun') {
          rays = el('g', {}, Lfx);
          [[-8, 0], [0, 0], [8, 0]].forEach(([dx]) => el('line', { x1: 60, y1: 50, x2: PANEL[0] + dx, y2: PANEL[1], class: 'kn-ray' }, rays));
          chargeFx.p0 = PANEL; chargeFx.c = [(PANEL[0] + path.p1[0]) / 2, PANEL[1] + 10];
        }
      }
      const canSkip = T.skip && !reduce;
      panel.innerHTML = `${MODE()}<h3>${T.ico} ${T.n}</h3><p>${type === 'sun' ? 'Sinar matahari ke panel kanopi, lalu ke taksi.' : type === 'petir' ? 'Petir ditangkap menara SPKLU. Penuh seketika.' : type === 'fast' ? 'Arus besar, baterai naik cepat.' : 'Arus pelan, ramah di kantong.'}</p>
        <div class="kn-bar2 big"><i id="knProg"></i><span id="knPct"></span></div>
        <div class="kn-acts">${canSkip ? btn('skip', `⏩ Lewati (+${SKIP_COST} koin)`, 'btn-ghost', st.coins < SKIP_COST) : ''}</div>`;
      const bar = $('knProg'), pct = $('knPct');
      actions.skip = async () => {
        if (skip || st.coins < SKIP_COST) return;
        if (sesi) { const d = await mainApi({ act: 'isi', skip: true }); if (!d.ok) { toast('⚠️ ' + (d.error || 'Gagal')); return; } }
        skip = true; addCoins(-SKIP_COST);
      };
      const f = (now) => {
        let t = Math.min(1, (now - t0) / ms);
        if (skip) t = 1;
        st.batt = b0 + (100 - b0) * t; hud();
        bar.style.width = st.batt + '%'; pct.textContent = Math.round(st.batt) + '%';
        if (t < 1) return requestAnimationFrame(f);
        if (done) return; done = true;
        chargeFx = null; if (rays) rays.remove(); sfxLoop('', false); actions.skip = null;
        res();
      };
      requestAnimationFrame(f);
    });
  }
  function lightning() {
    const x = PANEL[0], top = 120;
    const cloud = el('g', { class: 'kn-storm' }, Lfx);
    [[-22, 0, 26, 12], [8, -6, 24, 13], [26, 4, 18, 9]].forEach(([dx, dy, rx, ry]) => el('ellipse', { cx: x + dx, cy: top + dy, rx, ry }, cloud));
    const zig = el('polyline', { class: 'kn-bolt-line', points: `${x},${top + 10} ${x - 10},${top + 60} ${x + 6},${top + 70} ${x - 6},${PANEL[1] - 6}` }, Lfx);
    flash(); sfx('gedebuk', 0.7); ring(x, PANEL[1], '#fff');
    setTimeout(() => { zig.remove(); tween(500, (t) => cloud.setAttribute('opacity', 1 - t)).then(() => cloud.remove()); }, 700 * SP);
  }
  async function derek(target) {
    setStage('Isi daya', 2, 6, 'Derek Awan datang');
    progress('Derek Awan', 'Baterai tidak cukup untuk terbang ke SPKLU. Balon derek menarik taksimu (−10 koin).');
    toast('🎈 Derek Awan menjemput (−10 koin)');
    const g = el('g', { class: 'kn-derek' }, Ltaxi);
    el('line', { class: 'kn-rope', x1: 0, y1: 16, x2: 0, y2: 46 }, g);
    el('ellipse', { cx: 0, cy: -2, rx: 15, ry: 18, fill: '#e5484d' }, g);
    el('path', { d: 'M-15 -2 a15 18 0 0 0 30 0', fill: '#fff', opacity: 0.35 }, g);
    el('rect', { x: -6, y: 12, width: 12, height: 7, rx: 1.5, fill: '#8a5a2b' }, g);
    const place = (y) => g.setAttribute('transform', `translate(${f1(player.x)} ${f1(y)})`);
    const hang = () => player.y - player.z - 72;
    const startY = player.y - 220;
    await tween(1200, (t) => place(startY + (hang() - startY) * t), easeOut);
    player.g.classList.remove('parked');
    await tween(600, (t) => { player.z = 18 * t; player.draw(); place(hang()); });
    await addCoins(-10);
    const x0 = player.x, y0 = player.y;
    await tween(2800, (t) => { player.x = x0 + (target.x - x0) * t; player.y = y0 + (target.y - y0) * t; player.draw(); place(hang()); });
    await tween(600, (t) => { player.z = 18 * (1 - t); player.draw(); place(hang()); });
    player.g.classList.add('parked'); player.atKey = 'spklu';
    tween(900, (t) => { place(hang() - 150 * t); g.setAttribute('opacity', 1 - t); }).then(() => g.remove());
  }
  function npcAtCharger() {
    npcCharger.at(PADS.spklu); npcCharger.show(true); npcCharger.tag('mengisi');
    const plug = [npcCharger.x - 8, npcCharger.y - 7];
    npcCable = el('path', { class: 'kn-cable', d: `M${f1(POLE[0])} ${f1(POLE[1])} Q${f1((POLE[0] + plug[0]) / 2)} ${f1(Math.max(POLE[1], plug[1]) + 12)} ${f1(plug[0])} ${f1(plug[1])}` }, Lground);
  }
  async function npcLeave() {
    if (npcCable) { npcCable.remove(); npcCable = null; }
    npcCharger.tag(''); sfx('whoosh', 0.4);
    const k = pick(STOPS);
    await fly(npcCharger, PADS[k], { cruise: 50, land: false });
    npcCharger.show(false);
  }

  // ---------- aksi tombol ----------
  const actions = {
    order: newOrder,
    accept: acceptOrder,
    decline: () => declineOrder(false),
    toCharge: () => { clearTimeout(orderTimer); clearOrderVisuals(); order = null; chargeMenu(); },
    charge: chargeMenu,
    go: (v) => startCharge(v),
    cancel: () => idle(),
    skip: null
  };
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const fn = actions[b.dataset.act];
    if (fn) fn(b.dataset.v);
  });
  sndBtn.addEventListener('click', () => {
    st.sound = !st.sound;
    sndBtn.setAttribute('aria-pressed', st.sound);
    sndBtn.textContent = st.sound ? '🔊 Suara' : '🔈 Suara';
    if (st.sound) sfx('pop', 0.4);
  });

  // ---------- loop utama ----------
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt;
      const k = Math.min(1, p.t / p.life);
      p.upd(p, k);
      if (k >= 1) { p.e.remove(); parts.splice(i, 1); }
    }
    updateCharge(dt);
    updateCamera(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  hud();
  idle('Kamu di Akademi Pilot dengan taksi pinjaman. Ambil order pertamamu.');
  startSesi();
  root.classList.add('kn-ready');
})();

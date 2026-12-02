// Kota Langit · permainan: taksi listrik toska berkeliling Jabodetabek di atas awan lewat jalan biasa, jembatan layang,
// dan tol layang (Tol Dalam Kota, JORR, JORR 2). Semua driver tinggal di Langit Residence (SPKLU + gedung parkir).
// Wajib login (Instagram/TikTok + PIN). Driver "online" mencari penumpang; order datang setelah jeda acak dari server,
// dengan notifikasi "Taksi, Taksi, Taksi", dan diterima otomatis. Isi daya dan servis di Bengkel Langit tetap manual.
// Jam Kota Langit (1 detik = 1 menit) mengatur siang-malam; cuaca berganti tiap 3 jam Kota Langit. Sama di semua perangkat.
// Pengunjung melihat taksi warga lain yang sedang aktif secara realtime (/api/kota), lengkap dengan balon nama.
// Parameter uji: ?cepat=1 (animasi 4x lebih cepat), ?jam=19&menit=30 (paksa jam Kota Langit), ?cuaca=hujan, ?baterai=5, ?antre=1|0.
import { W2S, STOPS as STOPS0, KM as KM0, DRAIN as DRAIN0, CHARGE, SKIP_COST as SKIP0, SERVIS_COST, START, padKey, gameClock, GAME_RATE, weatherAt, WEATHER, TOLLS, DEPOTS, DEPOT_DEFAULT, lambungOf, ISL, POI, SPKLU_UMUM, STOCKYARD, tarifIsi, antreanSpklu, SPKLU_GRATIS, BONUS_DAFTAR, setSibuk, SPKLU_STASIUN, isSpkluUmum, CUCI_COST, KOPI_COST, DEREK_COST, BENGKEL_BUKA } from '/kota-langit/peta.js?v=105';
import { openShare } from '/kota-langit/bagikan.js?v=98';
import { LENCANA, PANGKAT, EVENT, eventAktif, AJAK_KOIN, jamSibuk } from '/kota-langit/progres.js?v=105';
import { KERJA_MAX, STREAK_MAX, ISTIRAHAT, TIPS, TD_RUTE, msToGameMin, gameMinMs, hitungKerja } from '/kota-langit/aturan.js?v=105';
import { createCity, phaseAtMin, easeInOut as eIO, easeOut as eO } from '/kota-langit/kota.js?v=105';

(function () {
  'use strict';
  const root = document.getElementById('kn');
  if (!root) return;
  const KL = window.__kl || { step() {}, done() {} }; // layar pembuka (splash)

  const $ = (id) => document.getElementById(id);
  const svg = $('knSvg'), panel = $('knPanel'), sheetEl = $('knSheet') || panel, stageEl = $('knStage'), liveEl = $('knLive');
  const toastEl = $('knToast'), flashEl = $('knFlash'), notifEl = $('orderNotif'), phaseEl = $('phase');
  const battFill = $('knBattFill'), battTxt = $('knBattTxt'), coinsEl = $('knCoins'), tripsEl = $('knTrips'), coinsBox = $('knCoinsBox');
  const sndBtn = $('knSnd'), whoEl = $('knWho');
  const clockEl = $('knClock'), kondEl = $('knKond'), onlineEl = $('knOnline'), kerjaEl = $('knKerja');

  const qs = new URLSearchParams(location.search);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FAST = qs.has('cepat') ? 0.25 : 1;
  const SP = FAST * (reduce ? 0.2 : 1); // skala waktu untuk gerak
  const SPT = FAST; // skala waktu untuk aturan main di browser (hitung mundur, lama isi daya)

  // ---------- jam Kota Langit & cuaca (dari waktu server, sama untuk semua pemain) ----------
  let srvOff = 0; // selisih jam server - jam perangkat (ms)
  const srvNow = () => Date.now() + srvOff;
  const syncTime = (t) => { if (Number.isFinite(t) && t > 1e12) srvOff = t - Date.now(); };
  const gameNow = () => {
    const g = gameClock(srvNow());
    if (qs.has('jam')) { const m = Number(qs.get('jam')) * 60 + Number(qs.get('menit') || 0); return { ...g, h: Math.floor(m / 60) % 24, m: m % 60, minutes: m % 1440 }; }
    return g;
  };
  const weatherNow = () => (qs.has('cuaca') && WEATHER[qs.get('cuaca')] ? { k: qs.get('cuaca'), ...WEATHER[qs.get('cuaca')] } : weatherAt(srvNow()));
  let PH = phaseAtMin(gameNow().minutes), WX = weatherNow();

  // ---------- utilitas & kota ----------
  const easeInOut = eIO, easeOut = eO;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // Mode hemat: otomatis di ponsel ber-RAM/CPU kecil atau hemat data; bisa diubah lewat menu akun.
  const hematPref = (() => { try { return localStorage.getItem('kl_hemat'); } catch (e) { return null; } })();
  const hemat = qs.has('hemat') || hematPref === '1' || (hematPref !== '0' && !!((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.connection && navigator.connection.saveData)));
  if (hemat) root.classList.add('kn-hemat');
  const city = createCity(svg, { phase: PH, weather: WX, reduce, SP, hemat, raster: false });
  KL.step(70, 'Menghidupkan taksi…');
  const { el, tween, PADS, PANEL, POLE } = city;
  const W = city.W, H = city.H, camG = city.camG;
  const Lground = city.L.ground, Lfx = city.L.fx, Ltaxi = city.L.car;
  const STOPS = STOPS0, KM = KM0, DRAIN = DRAIN0; // dari peta.js, sama dengan server
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * SP));
  const waitT = (ms) => new Promise((r) => setTimeout(r, ms * SPT));
  const qpt = (p0, c, p1, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]];
  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const f1 = (v) => (+v).toFixed(1);
  const head = (p0, c, p1, t) => { const q = lerp2(p0, c, t), r = qpt(p0, c, p1, t); return `M${f1(p0[0])} ${f1(p0[1])} Q${f1(q[0])} ${f1(q[1])} ${f1(r[0])} ${f1(r[1])}`; };
  const Taxi = city.Car;
  const tolOn = () => lsGet('kl_tol') !== '0'; // lewat tol (bawaan: ya)
  const fly = (car, to, o = {}) => (setSibuk(jamSibuk(gameNow().h)), city.drive(car, to, { tol: car === player && tolOn(), slow: car === player ? WX.slow || 1 : 1, ...o }));
  const route = (car, to, dest) => city.routeLine(car, to, dest, tolOn());
  const kmBetween = (n1, n2) => city.routeOf(n1, n2, tolOn()).len / KM;
  const needTo = (car, pad) => Math.round(kmBetween(car.node, pad.node) * DRAIN);
  const beside = (p) => W2S(p.a + 12, p.b - 12); // trotoar di samping titik jalan
  const escH = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const pad2 = (n) => String(n).padStart(2, '0');
  function applyPhase() {
    const g = gameNow(), ph = phaseAtMin(g.minutes), wx = weatherNow();
    if (ph !== PH || !root.dataset.phase) {
      PH = ph;
      city.setPhase(PH);
      root.dataset.phase = PH.k;
      root.classList.toggle('kn-night', !!PH.dark);
      root.style.setProperty('--sky-a', PH.sky[0]);
      root.style.setProperty('--sky-b', PH.sky[1]);
      document.documentElement.setAttribute('data-theme', PH.dark ? 'dark' : 'light');
    }
    if (wx.k !== WX.k || !root.dataset.cuaca) { WX = wx; city.setWeather(WX); root.dataset.cuaca = WX.k; }
    try { if ((wx.k === 'hujan' || wx.k === 'badai') && sesi && st.bersih > 30) { st.bersih = 30; saveBatt(); hud(); toast('🌧️ Hujan: mobil jadi kotor. Cuci di tempat cuci dekat SPKLU (4 koin).'); } } catch (e) {} // setelah hujan mobil kotor (abaikan saat inisialisasi)
    phaseEl.textContent = `${PH.ico} ${PH.n} · ${WX.ico} ${WX.n}`;
    if (clockEl) { clockEl.textContent = `🕐 ${pad2(g.h)}.${pad2(g.m)}`; clockEl.title = `Jam Kota Langit · hari ke-${g.day} (1 detik nyata = 1 menit)`; }
    try { if (st.w) kerjaHud(); } catch (e) {} // st belum ada saat panggilan pertama
  }
  applyPhase();
  setInterval(applyPhase, 250);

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
  // radar "mencari penumpang" di sekitar taksi pemain
  const radar = el('g', { class: 'kn-radar' }, Lfx);
  el('ellipse', { rx: 26, ry: 13, class: 'r1' }, radar);
  el('ellipse', { rx: 26, ry: 13, class: 'r2' }, radar);
  radar.style.display = 'none';

  // ---------- kamera (peta mengisi layar; ikuti taksi bila tidak seluruh peta terlihat) ----------
  // Dunia (W x H) lebih besar dari bingkai SVG (viewBox VBW x VBH): kamera menggeser & memperbesar.
  const VBW = svg.viewBox.baseVal.width || 1180, VBH = svg.viewBox.baseVal.height || 740;
  // Peta digerakkan dengan transform CSS (lapisan GPU), bukan atribut SVG: geser/ikuti taksi tanpa menggambar ulang kota.
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.removeAttribute('preserveAspectRatio');
  Object.assign(svg.style, { position: 'absolute', left: '0', top: '0', right: 'auto', bottom: 'auto', width: W + 'px', height: H + 'px', transformOrigin: '0 0', willChange: 'transform' });
  let appW = 0, appH = 0, rasterZ = 0;
  const cam = { x: W / 2, y: H / 2, z: 0.6 };
  let boost = 1, focus = null, vw = VBW, vh = VBH, scale = 1, sheetH = 0, narrow = false;
  let manual = null; // { x, y, z } saat peta digeser/di-zoom pengguna (hanya ketika tidak sedang narik)
  function measure() {
    const r = root.getBoundingClientRect();
    if (!r.width) return;
    appW = r.width; appH = r.height;
    scale = Math.max(r.width / VBW, r.height / VBH); // preserveAspectRatio slice
    vw = r.width / scale; vh = r.height / scale;
    narrow = r.width < 720;
    sheetH = narrow ? sheetEl.getBoundingClientRect().height : 0;
    root.style.setProperty('--sheet-h', Math.round(sheetEl.getBoundingClientRect().height) + 'px');
  }
  measure();
  window.addEventListener('resize', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(sheetEl);
  // ---------- panel bawah (ponsel): kecil saat mengemudi, setengah saat santai, penuh untuk formulir ----------
  const SIZES = ['peek', 'half', 'full'];
  let autoSize = 'half', userSize = null;
  function sizeFor() {
    if (panel.querySelector('.kn-q, .kn-depots, .kn-steps, .kn-sim, .kn-react, .kn-opt')) return 'full';
    if (panel.querySelector('.kn-bar2, .kn-live-dot')) return 'peek';
    return 'half';
  }
  function applySize() { sheetEl.dataset.size = userSize || autoSize; }
  new MutationObserver(() => { const a = sizeFor(); if (a !== autoSize) { autoSize = a; userSize = null; } applySize(); }).observe(panel, { childList: true });
  const handle = $('knHandle');
  if (handle) {
    let y0 = null, moved = false;
    const step = (d) => { const i = SIZES.indexOf(sheetEl.dataset.size); userSize = SIZES[Math.max(0, Math.min(2, i + d))]; applySize(); };
    handle.addEventListener('pointerdown', (e) => { y0 = e.clientY; moved = false; try { handle.setPointerCapture(e.pointerId); } catch (er) {} });
    handle.addEventListener('pointermove', (e) => { if (y0 === null) return; const dy = e.clientY - y0; if (Math.abs(dy) > 36) { step(dy < 0 ? 1 : -1); y0 = e.clientY; moved = true; } });
    handle.addEventListener('pointerup', () => { if (y0 !== null && !moved) { const i = SIZES.indexOf(sheetEl.dataset.size); userSize = SIZES[(i + 1) % 3]; applySize(); } y0 = null; });
    handle.addEventListener('pointercancel', () => { y0 = null; });
  }
  const fitZ = () => Math.min(vw / W, vh / H);
  const overZ = () => (narrow ? Math.max(fitZ(), 0.42) : fitZ() * 1.04);
  const TRAVEL = () => (qs.has('promo') ? 1.7 : 1.45); // di ponsel dikali NEAR (lihat updateCamera)
  const NEAR = () => (narrow && !qs.has('promo') ? 1.2 : 1);
  let lastTf = '';
  function clampAxis(c, half, size, extra = 0) { return half * 2 >= size + extra ? size / 2 + extra / 2 : clamp(c, half, size - half + extra); }
  function updateCamera(dt) {
    let tz = overZ(), tx = W / 2, ty = H / 2;
    if (narrow && !qs.has('promo')) { const c = W2S(380, 380); tx = c[0]; ty = c[1]; tz = 0.72; } // ponsel: mulai di Jakarta Pusat, cubit untuk melihat seluruh kota
    if (manual) { tx = manual.x; ty = manual.y; tz = manual.z; }
    else if (focus) {
      tz = boost * NEAR();
      if (focus instanceof Taxi) { tx = focus.x; ty = focus.y - focus.z - 10; } else { tx = focus.x; ty = focus.y; }
      ty += sheetH / 2 / scale / cam.z; // di ponsel panel bawah menutupi sebagian layar
    }
    const k = reduce ? 1 : 1 - Math.pow(0.03, dt); // kamera mengikuti dengan lembut
    cam.z += (tz - cam.z) * k; cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    const hw = vw / 2 / cam.z, hh = vh / 2 / cam.z, ex = sheetH / scale / cam.z;
    if (manual) { manual.x = clampAxis(manual.x, hw, W); manual.y = clampAxis(manual.y, hh, H, ex); }
    const cx = clampAxis(cam.x, hw, W), cy = clampAxis(cam.y, hh, H, ex);
    const sc = cam.z * scale;
    const tf = `translate3d(${(appW / 2 - cx * sc).toFixed(1)}px,${(appH / 2 - cy * sc).toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
    if (tf !== lastTf) { lastTf = tf; svg.style.transform = tf; }
    // setelah zoom berhenti, minta browser menggambar ulang lapisan pada skala baru supaya tetap tajam
    if (Math.abs(tz - cam.z) < 0.003 && Math.abs(cam.z / (rasterZ || 1) - 1) > 0.12) { rasterZ = cam.z; svg.style.willChange = 'auto'; requestAnimationFrame(() => { svg.style.willChange = 'transform'; }); }
    const far = cam.z < 0.85;
    if (far !== root.classList.contains('kn-far')) root.classList.toggle('kn-far', far);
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

  // ---------- suara (nyala secara bawaan; bisa dimatikan) ----------
  const SFX = {};
  let loopAudio = null;
  const sfxUrl = (n) => (n === 'taksi' ? '/kota-langit/sfx/taksi.mp3?v=86' : '/video-kit/sfx/' + n + '.mp3');
  function sfx(n, vol = 0.6) {
    if (!st.sound) return;
    try {
      if (!SFX[n]) SFX[n] = new Audio(sfxUrl(n));
      const a = SFX[n].cloneNode(); a.volume = vol; a.play().catch(() => {});
    } catch (e) {}
  }
  function sfxLoop(n, on) {
    if (loopAudio) { loopAudio.pause(); loopAudio = null; }
    if (!on || !st.sound) return;
    try { loopAudio = new Audio(sfxUrl(n)); loopAudio.loop = true; loopAudio.volume = 0.35; loopAudio.play().catch(() => {}); } catch (e) {}
  }

  // ---------- status & HUD ----------
  const num = (k, d) => (qs.has(k) && Number.isFinite(+qs.get(k)) ? +qs.get(k) : d);
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  const st = { batt: clamp(num('baterai', 100), 0, 100), coins: 0, coinsShown: 0, trips: 0, busy: false, sound: lsGet('kl_sound') !== '0', online: false, kondisi: 100, bersih: 100, doing: '' };
  function hud() {
    const b = clamp(st.batt, 0, 100);
    battFill.style.width = b + '%';
    battTxt.textContent = Math.round(b) + '%';
    root.classList.toggle('kn-low', b < 10); // merah < 10%
    root.classList.toggle('kn-warn', b >= 10 && b <= 30); // kuning ≤ 30%
    coinsEl.textContent = (Math.round(st.coinsShown * 10) / 10).toLocaleString('id-ID'); // koin boleh desimal 1 angka
    tripsEl.textContent = st.trips;
    kerjaHud();
    if (kondEl) { kondEl.textContent = '🔧 ' + Math.round(st.kondisi) + '% · 🧽 ' + Math.round(st.bersih) + '%'; kondEl.classList.toggle('bad', st.kondisi < 30); kondEl.title = 'Kondisi taksi. Servis di Bengkel Langit bila di bawah 30%.'; }
  }
  // jam kerja di HUD berjalan bersama jam Kota Langit selama bertugas (dipanggil juga tiap 250 ms dari applyPhase)
  function kerjaHud() {
    if (kerjaEl) {
      const k = kerjaLive(), m = k.kerja, sm = k.streak;
      kerjaEl.hidden = !sesi;
      kerjaEl.textContent = narrow ? `⏱️ ${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, '0')}/8j` : `⏱️ ${Math.floor(m / 60)}j ${String(Math.round(m % 60)).padStart(2, '0')}m / 8j`;
      kerjaEl.classList.toggle('bad', m >= KERJA_MAX - 60 || sm >= STREAK_MAX - 30);
      kerjaEl.title = `Jam kerja hari ini (maks 8 jam), dihitung selama online, mangkal, dan narik; isi daya & offline = istirahat. Bertugas tanpa jeda: ${Math.floor(sm / 60)} jam ${Math.round(sm % 60)} menit (wajib istirahat 30 menit tiap 4 jam).`;
    }
  }
  function addCoins(d) {
    const a = st.coinsShown; st.coins = Math.max(0, st.coins + d); const b = st.coins;
    return tween(500, (t) => { st.coinsShown = a + (b - a) * t; hud(); }, easeOut);
  }
  function setSoundBtn() { sndBtn.textContent = st.sound ? '🔊' : '🔇'; sndBtn.setAttribute('aria-pressed', String(st.sound)); sndBtn.title = st.sound ? 'Suara nyala' : 'Suara mati'; }
  setSoundBtn();

  // ---------- sesi warga (login di modal, lihat warga.js) ----------
  const SESS_KEY = 'kl_sesi_v1';
  let sesi = null; // { token, username, tipe, gmv, rank, nomor }
  const readSesi = () => { try { const v = JSON.parse(lsGet(SESS_KEY) || 'null'); return v && /^[0-9a-f]{48}$/.test(v.token) ? v : null; } catch (e) { return null; } };
  const battKey = () => 'kl_batt_' + (sesi ? sesi.username : '');
  function saveBatt() { if (sesi) { lsSet(battKey(), String(Math.round(st.batt))); lsSet('kl_bersih_' + sesi.username, String(Math.round(st.bersih))); } }
  const loadBersih = () => { const v = sesi ? Number(lsGet('kl_bersih_' + sesi.username)) : NaN; st.bersih = Number.isFinite(v) && lsGet('kl_bersih_' + (sesi && sesi.username)) !== null ? clamp(v, 0, 100) : 100; };
  async function mainApi(body) {
    let r, d;
    try {
      r = await fetch('/api/main', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, token: sesi && sesi.token }) });
      d = await r.json().catch(() => ({ ok: false, error: 'Jawaban server tidak terbaca.' }));
    } catch (e) { return { ok: false, error: 'Gagal terhubung. Periksa koneksi.' }; }
    if (d && d.now) syncTime(d.now);
    if (r.status === 401 && sesi) endSesi(d.error || 'Sesi berakhir. Masuk lagi untuk bermain.');
    return d;
  }
  // jam kerja hari ini (menit Kota Langit); 0 bila hari sudah berganti
  // dihitung langsung dari titik hitung server (dutyAt) supaya sinkron dengan jam permainan
  function kerjaLive() { return st.w ? hitungKerja(st.w, srvNow(), gameClock) : { kerja: 0, streak: 0 }; }
  function kerjaHariIni() { return kerjaLive().kerja; }
  const fmtGM = (ms) => { const m = Math.max(1, Math.ceil(msToGameMin(ms))); return m >= 60 ? `${Math.floor(m / 60)} jam ${m % 60} menit` : `${m} menit`; };
  function applyWarga(w, rank) {
    if (!sesi) return;
    st.w = w;
    sesi.tipe = w.tipe; sesi.gmv = w.gmv; sesi.rank = rank; sesi.nomor = w.nomor;
    st.trips = w.trips; st.kondisi = w.kondisi == null ? 100 : w.kondisi;
    sesi.nama = w.username;
    const lb = lambungOf(w.depot, w.lambung);
    player.balloon((w.pangkat ? w.pangkat.ico + ' ' : '') + '@' + w.username + (lb ? ' · ' + lb : ''), true);
    const delta = w.koin - st.coins;
    if (delta) addCoins(delta); else hud();
    whoEl.hidden = false;
    whoEl.innerHTML = `GMV <b>${Number(w.gmv).toLocaleString('id-ID')}</b>${rank ? ` · #${rank}` : ''}${w.tipe === 'sementara' ? ' · ⏳' : ''}`;
    window.dispatchEvent(new CustomEvent('kl-warga', { detail: { warga: w, rank } }));
  }
  const openLogin = () => window.dispatchEvent(new CustomEvent('kl-login-open'));
  function resetPlay() {
    st.online = false; clearTimeout(searchTimer); radar.style.display = 'none';
    clearTimeout(orderTimer); clearTimeout(autoTimer); hideNotif();
    if (order && !st.busy) { clearOrderVisuals(); order = null; }
  }
  function endSesi(msg) {
    resetPlay();
    if (order && order.id && sesi) mainApi({ act: 'batal', orderId: order.id });
    lsSet(SESS_KEY, null);
    sesi = null; whoEl.hidden = true; player.balloon('');
    st.coins = 0; st.coinsShown = 0; st.trips = 0; hud();
    if (!st.busy) gate(msg);
    openLogin();
  }
  async function startSesi(info) {
    const v = readSesi();
    if (!v) { gate(); return false; }
    if (st.busy) return false;
    sesi = { token: v.token, username: v.username };
    panel.innerHTML = '<h3>Masuk ke Kota Langit…</h3><p>Menyiapkan taksimu.</p>';
    const d = await mainApi({ act: 'sesi' });
    if (!d.ok) { if (sesi) { sesi = null; whoEl.hidden = true; } gate(d.error ? escH(d.error) : ''); return false; }
    st.coins = 0; st.coinsShown = 0;
    const bs = lsGet(battKey());
    if (bs !== null && Number.isFinite(+bs) && !qs.has('baterai')) st.batt = clamp(+bs, 0, 100);
    loadBersih();
    player.at(PADS[padKey(d.warga.pos)]);
    applyWarga(d.warga, d.rank);
    const temp = d.warga.tipe === 'sementara';
    const hello = info && info.baru
      ? `Selamat datang, <b>@${escH(sesi.username)}</b>! Taksimu menunggu di <b>Langit Residence</b>.` + (temp ? ` Kamu <b>warga sementara</b> sampai ${escH(new Date(d.warga.expiresAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }))}; follow <b>@kota.taksilangit</b> atau @taksi.langit supaya jadi tetap.` : '')
      : `Selamat datang kembali, <b>@${escH(sesi.username)}</b>. Taksimu di ${escH(PADS[padKey(d.warga.pos)].n)}.`;
    idle(hello + (d.warga.sim ? ' Tekan <b>Mulai narik</b> untuk mencari penumpang.' : ''));
    beat(); pollKota();
    return true;
  }
  window.addEventListener('kl-sesi', (e) => startSesi(e.detail));
  window.addEventListener('kl-logout', () => endSesi('Kamu sudah keluar. Masuk lagi untuk bermain.'));

  function setStage(flow, i, n, text) {
    stageEl.innerHTML = flow ? `<b>${flow} · ${i}/${n}</b> ${text}` : text;
    liveEl.textContent = (flow ? flow + ', tahap ' + i + ' dari ' + n + ': ' : '') + text.replace(/<[^>]+>/g, '');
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
  player.at(PADS[START]);
  // taksi otomatis (NPC) supaya kota selalu hidup; tidak masuk leaderboard dan tidak dihitung sebagai driver aktif
  const npcs = Array.from({ length: hemat ? 3 : 6 }, () => new Taxi(true));
  const npcCharger = new Taxi(true); npcCharger.show(false);
  let npcCable = null;
  let order = null, orderTimer = 0, autoTimer = 0, searchTimer = 0;
  async function ambient(tx) {
    const busyNow = () => [player.atKey, order && order.pickup, order && order.dest, ...npcs.map((n) => n !== tx && n.atKey)];
    tx.at(PADS[pick(STOPS.filter((k) => !busyNow().includes(k)))]);
    if (reduce) return;
    for (;;) {
      await new Promise((r) => setTimeout(r, rand(1800, 4200) * SPT));
      const pool = Math.random() < 0.5 ? Object.keys(POI).filter((k2) => PADS[k2]) : STOPS; // NPC sering mangkal di POI Taksi
      const k = pick(pool.filter((s2) => s2 !== tx.atKey && !busyNow().includes(s2)));
      await fly(tx, PADS[k]);
    }
  }
  npcs.forEach((n) => ambient(n));
  // lalu-lalang 24 jam: taksi keluar-masuk pool depot, area pengendapan, dan SPKLU
  async function poolLoop(tx, k) {
    const P = PADS[k]; if (!P) return;
    tx.at(P); if (reduce) return;
    const dekat = STOPS.filter((s2) => PADS[s2]).sort((x, y) => (Math.abs(PADS[x].a - P.a) + Math.abs(PADS[x].b - P.b)) - (Math.abs(PADS[y].a - P.a) + Math.abs(PADS[y].b - P.b))).slice(0, 4);
    for (;;) {
      await new Promise((r) => setTimeout(r, rand(4000, 12000) * SPT));
      await fly(tx, PADS[pick(dekat)]);
      await new Promise((r) => setTimeout(r, rand(3000, 9000) * SPT));
      await fly(tx, P);
    }
  }
  [...Object.values(DEPOTS).map((d) => d.pad), 'endap', 'spklu'].filter((k) => PADS[k]).slice(0, hemat ? 3 : 9).forEach((k) => poolLoop(new Taxi(true), k));

  // ---------- panel ----------
  const MODE = () => (sesi ? `<span class="kn-mode">${sesi.tipe === 'sementara' ? 'Warga sementara ⏳' : 'Warga'} @${escH(sesi.username)}</span>` : '');
  const btn = (act, label, cls = 'btn-ghost', dis = false, extra = '') => `<button type="button" class="btn ${cls}" data-act="${act}"${dis ? ' disabled' : ''}${extra}>${label}</button>`;
  // Order selalu diterima otomatis. Isi daya dan servis tetap manual.
  const autoOn = () => !!sesi && lsGet('kl_auto') !== '0'; // terima otomatis bisa dimatikan
  function autoHtml() {
    if (!sesi) return '';
    return `<div class="kn-opts"><label class="kn-auto"><input type="checkbox" data-act="auto"${autoOn() ? ' checked' : ''}> 🤖 <span>Terima order otomatis</span></label>
      <label class="kn-auto"><input type="checkbox" data-act="tol"${tolOn() ? ' checked' : ''}> 🛣️ <span>Lewat tol (lebih cepat, tarif dibayar penumpang)</span></label></div>`;
  }
  function gate(msg) {
    focus = null; boost = 1;
    player.balloon('');
    setStage('', 0, 0, 'Masuk untuk bermain');
    panel.innerHTML = `<h3>Masuk untuk bermain</h3>
      <p>${msg || 'Login dengan username Instagram atau TikTok, lalu jadi driver taksi listrik keliling Jabodetabek. GMV-mu masuk Leaderboard GMV Taksi Langit.'}</p>
      <div class="kn-acts">${btn('login', '🔑 Masuk dengan Instagram / TikTok', 'btn-gold')}${canInstall() ? btn('pasang', '📲 Pasang aplikasi Kota Langit') : ''}</div>`;
  }
  function idle(msg) {
    if (!sesi) return gate(msg);
    if (st.w && !st.w.sim) return onboard(msg);
    if (st.w && !st.w.lambung && !profilAsked) { profilAsked = true; return profilForm(msg); }
    if (st.online && !st.busy && !order) return showSearching(msg);
    if (!manual) focus = player;
    boost = 1;
    const low = st.batt < 20, worn = st.kondisi < 10;
    if (low) setStage('Isi daya', 1, 6, 'Baterai rendah: SPKLU menyala');
    else if (worn) setStage('Servis', 1, 4, 'Taksi wajib servis');
    else setStage('', 0, 0, '⚪ Offline · geser & zoom peta');
    panel.innerHTML = `${MODE()}<h3>${low ? 'Baterai rendah' : worn ? 'Taksi perlu servis' : 'Siap narik'}</h3>
      <p>${msg || (low ? 'Baterai di bawah 20%. Isi daya dulu di SPKLU Langit Residence sebelum mencari penumpang.' : worn ? 'Kondisi taksi di bawah 10%. Servis dulu di Bengkel Langit.' : 'Tekan <b>Mulai narik</b> untuk online. Selama offline, peta bisa digeser dan di-zoom.')}</p>
      ${autoHtml()}
      <div class="kn-acts">${btn('online', '🟢 Mulai narik', low || worn ? 'btn-ghost' : 'btn-gold')}${btn('charge', '⚡ Isi daya', low ? 'btn-gold' : 'btn-ghost', st.batt >= 100)}${btn('servis', `🔧 Servis (${SERVIS_COST} koin)`, worn ? 'btn-gold' : 'btn-ghost', st.kondisi >= 100)}</div>
      <div class="kn-acts three">${btn('cuci', `🧽 Cuci (${CUCI_COST} koin)`, st.bersih < 50 ? 'btn-gold' : 'btn-ghost', st.bersih >= 100)}${btn('kopi', `☕ Kopi (${KOPI_COST} koin)`)}${btn('pulang', '🏁 Pulang ke pool')}</div>
      <div class="kn-acts three">${btn('misi', '🎯 Misi')}${btn('profil', '🚖 Pool')}${btn('bagikan', '📤 Bagikan')}</div>`;
  }

  // ---------- online: mencari penumpang ----------
  let notifAsked = false;
  function askNotif() {
    if (notifAsked || !('Notification' in window) || Notification.permission !== 'default') return;
    notifAsked = true;
    try { Notification.requestPermission(); } catch (e) {}
  }
  function goOnline() {
    if (!sesi) return openLogin();
    if (st.busy || order) return;
    if (st.batt < 20) { idle('Baterai di bawah 20%. Isi daya dulu sebelum mencari penumpang.'); return; }
    if (st.kondisi < 10) { idle('Kondisi taksi di bawah 10%. Servis dulu di Bengkel Langit.'); return; }
    if (st.w && !st.w.sim) return onboard();
    if (st.w && st.w.sehatDue) return sehatTest();
    if (st.bersih < 50) { idle('🧽 Mobil kotor. Cuci dulu di tempat cuci dekat SPKLU sebelum narik: mobil kotor menurunkan rating.'); return; }
    if (st.batt < 100) toast('🔋 Sebaiknya mulai narik dengan baterai penuh.');
    st.online = true; manual = null; askNotif(); sfx('klik'); beat();
    searchLoop();
  }
  function goOffline(msg) {
    st.online = false; clearTimeout(searchTimer); radar.style.display = 'none';
    beat();
    if (!st.busy && !order) idle(msg || 'Kamu offline. Penumpang tidak akan mencarimu. Peta bisa digeser dan di-zoom.');
  }
  function showSearching(msg) {
    focus = player; boost = 1;
    setStage('', 0, 0, '🟢 Online · mencari penumpang');
    const [x, y] = W2S(player.a, player.b);
    radar.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
    radar.style.display = '';
    panel.innerHTML = `${MODE()}<h3><span class="kn-live-dot"></span>Mencari penumpang…</h3>
      <p>${msg ? msg + ' ' : ''}Order bisa datang kapan saja. Kamu akan mendengar <b>“Taksi, Taksi, Taksi”</b>.</p>
      <p class="kn-tip">${pick(TIPS)}</p>
      ${autoHtml()}
      <div class="kn-acts">${btn('offline', '⏸️ Berhenti narik')}${btn('charge', '⚡ Isi daya', 'btn-ghost', st.batt >= 100)}${btn('servis', '🔧 Servis', 'btn-ghost', st.kondisi >= 100)}</div>`;
  }
  // Belum ada penumpang: menuju POI Taksi terdekat dan mangkal di sana (order datang lebih cepat di POI).
  let poiCoba = false;
  async function kePoi() {
    if (st.busy || order || !sesi || !PADS[player.atKey]) return false;
    const opsi = Object.keys(POI).filter((k) => PADS[k] && k !== player.atKey).map((k) => ({ k, need: needTo(player, PADS[k]) })).sort((a, b) => a.need - b.need);
    const t = opsi[0];
    if (!t || st.batt - t.need < 25) return false; // jaga baterai
    const d = await mainApi({ act: 'poi', pad: t.k });
    if (!d.ok) return false;
    st.busy = true; st.doing = 'poi';
    const P = PADS[t.k];
    progress('Menuju POI Taksi', `Belum ada penumpang. Mangkal di <b>${escH(POI[t.k])}</b>, penumpang lebih cepat datang.`);
    player.tag('🅿️ POI');
    const r = route(player, P); await r.grow();
    const b0 = st.batt;
    await fly(player, P, { onStep: (x) => { st.batt = Math.max(0, b0 - t.need * x); hud(); r.consume(x); } });
    r.remove(); player.tag(''); player.atKey = t.k;
    st.busy = false; st.doing = ''; saveBatt();
    toast(`🅿️ Mangkal di POI ${POI[t.k]}`);
    if (st.online && !order) showSearching();
    return true;
  }
  async function searchLoop() {
    clearTimeout(searchTimer);
    if (!st.online || st.busy || order || !sesi) return;
    showSearching();
    const d = await mainApi({ act: 'order', tol: tolOn() });
    if (!st.online || !sesi || st.busy || order) return;
    if (d.ok) { radar.style.display = 'none'; presentOrder(d.order); return; }
    if (d.code === 'tunggu') {
      if (!POI[player.atKey] && !poiCoba) { poiCoba = true; await kePoi(); if (!st.online || !sesi || order) return; }
      searchTimer = setTimeout(searchLoop, Math.min(25000, (d.retryMs || 3000) + 150)); return;
    }
    if (d.code === 'servis') { st.kondisi = 0; hud(); goOffline('<span class="kn-bad">Taksi perlu servis di Bengkel Langit dulu.</span>'); return; }
    if (d.code === 'sim') { st.online = false; radar.style.display = 'none'; beat(); onboard(); return; }
    if (d.code === 'sehat') { st.online = false; radar.style.display = 'none'; beat(); sehatTest(); return; }
    if (d.code === 'kopi') { goOffline(`☕ <b>${d.malam ? 'Shift malam wajib kopi.' : 'Sudah lewat 8 jam kerja.'}</b> Beli kopi (${KOPI_COST} koin) untuk lanjut narik. Satu kopi berlaku 4 jam Kota Langit.`); return; }
    if (d.code === 'endap') { if (await keEndap()) { searchLoop(); return; } goOffline('<span class="kn-bad">' + escH(d.error) + '</span>'); return; }
    if (d.code === 'batas') { goOffline(`⏱️ <b>Batas 8 jam kerja hari ini tercapai.</b> Sesuai UU LLAJ Pasal 90, istirahat dulu. Bisa narik lagi dalam ±${fmtGM(d.retryMs)} Kota Langit (besok pukul 00.00).`); return; }
    if (d.code === 'istirahat') { goOffline(`😴 <b>Waktunya istirahat.</b> Setelah 4 jam mengemudi wajib istirahat 30 menit. Sisa ±${fmtGM(d.retryMs)} Kota Langit.`); return; }
    goOffline('<span class="kn-bad">' + escH(d.error || 'Gagal mencari penumpang.') + '</span>');
  }

  // ---------- notifikasi order masuk ----------
  let notifT = 0, titleT = 0;
  const baseTitle = document.title;
  function hideNotif() { notifEl.classList.remove('show'); clearTimeout(notifT); }
  function notify(o) {
    const P1 = PADS[o.pickup], P2 = PADS[o.dest];
    sfx('taksi', 0.95);
    try { if (navigator.vibrate) navigator.vibrate([180, 90, 180, 90, 180]); } catch (e) {}
    notifEl.innerHTML = `<b>🚖 Taksi! Order masuk</b><span>${P1.i} ${escH(P1.n)} → ${P2.i} ${escH(P2.n)}</span><small>${o.km} km · ${o.pay} Koin Awan${(o.bonus || []).map((b) => ' · ' + b.ico + ' ' + escH(b.n)).join('')}</small>`;
    notifEl.hidden = false;
    requestAnimationFrame(() => notifEl.classList.add('show'));
    clearTimeout(notifT); notifT = setTimeout(hideNotif, 4500);
    if (document.hidden) {
      clearInterval(titleT);
      let on = false;
      titleT = setInterval(() => { document.title = (on = !on) ? '🚖 Order masuk!' : baseTitle; if (!document.hidden) { clearInterval(titleT); document.title = baseTitle; } }, 900);
      try { if ('Notification' in window && Notification.permission === 'granted') new Notification('🚖 Taksi! Order masuk', { body: `${P1.n} → ${P2.n} · ${o.pay} Koin Awan`, icon: '/icon.svg', tag: 'kl-order' }); } catch (e) {}
    }
  }

  // ---------- A. alur jemput order ----------
  const ORDER_SECS = 15;
  function presentOrder(srv) {
    poiCoba = false;
    if (srv.from !== player.atKey && PADS[srv.from]) player.at(PADS[srv.from]);
    const P1 = PADS[srv.pickup], P2 = PADS[srv.dest];
    const km1 = kmBetween(player.node, P1.node), km2 = kmBetween(P1.node, P2.node);
    order = { pickup: srv.pickup, dest: srv.dest, km: Math.round(km1 + km2), need1: Math.round(km1 * DRAIN), need2: Math.round(km2 * DRAIN), pay: srv.pay, id: srv.id, tol: !!srv.tol, fee: srv.fee || 0, tolls: srv.tolls || [], bonus: srv.bonus || [] };
    order.need = order.need1 + order.need2;
    order.pin = makePin(P1);
    city.markPads([srv.pickup, srv.dest]);
    const sp1 = beside(P1);
    order.person = new Person(sp1[0], sp1[1]);
    focus = P1; boost = 1.08;
    setStage('Jemput', 1, 7, 'Order masuk');
    notify(order);
    const ok = st.batt >= order.need;
    const auto = ok && autoOn();
    const secs = ORDER_SECS * SPT;
    panel.innerHTML = `${MODE()}<h3>🚖 Order masuk</h3>
      <div class="kn-trip"><b>${P1.i} ${escH(P1.n)}</b><span>→</span><b>${P2.i} ${escH(P2.n)}</b></div>
      <dl class="kn-kv"><dt>Jarak</dt><dd>${order.km} km (${Math.round(km1)} km ke penjemputan)</dd>
      <dt>Bayaran</dt><dd>${order.pay} Koin Awan${order.bonus.length ? `<span class="kn-chips">${order.bonus.map((b) => `<i>${b.ico} ${escH(b.n)} ×${String(b.x).replace('.', ',')}</i>`).join('')}</span>` : ''}</dd>
      <dt>Rute</dt><dd>${order.tolls.length ? '🛣️ ' + order.tolls.map((t) => TOLLS[t].n).join(' · ') + ` <small>(tarif ${order.fee} koin)</small>` : '🚗 Jalan biasa'}</dd>
      <dt>Baterai dibutuhkan</dt><dd class="${ok ? '' : 'kn-bad'}">${order.need}% · sisa ${Math.round(st.batt)}%</dd></dl>
      ${ok ? '' : '<p class="kn-bad">Baterai tidak cukup untuk order ini. Isi daya dulu di SPKLU.</p>'}
      ${auto ? '<p class="kn-auto-on">🤖 Auto terima…</p>' : ''}
      <div class="kn-acts">${ok
        ? btn('accept', `<svg class="kn-ring" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9" style="--d:${secs}s"/></svg> Terima`, 'btn-gold')
        : btn('toCharge', '⚡ Ke SPKLU dulu', 'btn-gold')}${btn('decline', 'Lewati order')}</div>`;
    orderTimer = setTimeout(() => declineOrder(true), secs * 1000);
    if (auto) autoTimer = setTimeout(() => { if (order && order.id === srv.id) acceptOrder(); }, 1500 * SPT);
    else if (!ok && autoOn()) autoTimer = setTimeout(() => { if (order && order.id === srv.id) { declineOrder(false); goOffline('🤖 Auto terima berhenti: baterai tidak cukup. Isi daya dulu.'); } }, 1500 * SPT);
  }
  function clearOrderVisuals() {
    city.markPads([]);
    if (!order) return;
    if (order.pin) order.pin.remove();
    if (order.person) order.person.fade();
  }
  function declineOrder(timeout) {
    clearTimeout(orderTimer); clearTimeout(autoTimer); hideNotif();
    if (!order || st.busy) return;
    if (sesi && order.id) mainApi({ act: 'batal', orderId: order.id });
    clearOrderVisuals(); order = null;
    const msg = timeout ? `Order terlewat karena tidak diterima dalam ${ORDER_SECS} detik.` : 'Order dilewati.';
    if (st.online) { toast(msg); searchTimer = setTimeout(searchLoop, 600); showSearching(msg); }
    else idle(msg);
  }
  function progress(title, text) {
    panel.innerHTML = `${MODE()}<h3>${title}</h3><p>${text}</p><div class="kn-bar2"><i id="knProg"></i></div>`;
    return $('knProg');
  }
  async function acceptOrder() {
    clearTimeout(orderTimer); clearTimeout(autoTimer); hideNotif();
    if (!order || st.busy) return;
    st.busy = true; sfx('klik');
    const o = order, P1 = PADS[o.pickup], P2 = PADS[o.dest];
    // 2. diterima
    setStage('Jemput', 2, 7, 'Order diterima');
    focus = player; boost = TRAVEL();
    let bar = progress('Menuju penjemputan', `Penumpang menunggu di <b>${escH(P1.n)}</b>.`);
    const r1 = route(player, P1); await r1.grow();
    sfx('whoosh');
    // 3. menuju penjemputan
    setStage('Jemput', 3, 7, 'Menuju penjemputan');
    let b0 = st.batt;
    await fly(player, P1, { onStep: (t, dur) => { st.batt = b0 - o.need1 * t; hud(); r1.consume(t); bar.style.width = t * 100 + '%'; player.tag('Tiba ±' + Math.max(1, Math.ceil(((1 - t) * dur * GAME_RATE) / 1000 / SP)) + ' mnt'); } });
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
    boost = TRAVEL();
    bar = progress('Mengantar penumpang', `Tujuan: <b>${escH(P2.n)}</b>. Setiap 🌱 berarti 0 g asap knalpot.`);
    const flag = makePin(P2, '#2dccd3');
    const r2 = route(player, P2, true); await r2.grow();
    sfx('whoosh');
    b0 = st.batt;
    let leafT = 0;
    await fly(player, P2, { onStep: (t, dur) => {
      st.batt = b0 - o.need2 * t; hud(); r2.consume(t); bar.style.width = t * 100 + '%';
      player.tag('Tiba ±' + Math.max(1, Math.ceil(((1 - t) * dur * GAME_RATE) / 1000 / SP)) + ' mnt');
      if (t - leafT > 0.12) { leafT = t; leaf(player); }
    } });
    player.tag(''); r2.remove(); flag.remove();
    // 6. tiba (server mengonfirmasi; durasi minimum dijaga server)
    setStage('Jemput', 6, 7, 'Tiba');
    boost = 1.15; dust(player);
    const out = new Person(player.x + 6, player.y + 2);
    out.walkTo(player.x + 22, player.y + 8, 700).then(() => out.wave());
    let stars = 5, conf = null, confErr = '';
    panel.innerHTML = `${MODE()}<h3>Tiba di ${escH(P2.n)}</h3><p>Mengonfirmasi perjalanan ke Menara Kendali…</p>`;
    for (let i = 0; i < 30 && sesi; i++) {
      const d = await mainApi({ act: 'selesai', orderId: o.id, kotor: st.bersih < 50 || st.kondisi < 30 });
      if (d.ok) { conf = d; stars = d.rating; break; }
      if (d.code === 'cepat') { await new Promise((r) => setTimeout(r, Math.min(15000, d.retryMs + 250))); continue; }
      confErr = d.error || 'Perjalanan tidak tercatat.'; break;
    }
    if (!sesi) { order = null; st.busy = false; out.fade(); gate('Sesi berakhir. Masuk lagi untuk bermain.'); return; }
    panel.innerHTML = `${MODE()}<h3>Tiba di ${escH(P2.n)}</h3><div class="kn-stars" aria-label="Rating ${stars} dari 5">${'<span>★</span>'.repeat(5)}</div><p>Penumpang memberi rating…</p>`;
    const spans = panel.querySelectorAll('.kn-stars span');
    if (conf) for (let i = 0; i < stars; i++) { await wait(260); spans[i].classList.add('on'); sfx('pop', 0.35); }
    await wait(300);
    if (conf) {
      await flyCoins(conf.pay); if (conf.tip) toast(`💛 Tips penumpang +${conf.tip} koin`); applyWarga(conf.warga, conf.rank); window.dispatchEvent(new CustomEvent('kl-trip'));
      rayakan(conf);
    }
    else if (confErr) toast('⚠️ ' + confErr);
    saveBatt();
    await wait(400);
    // 7. ringkasan
    setStage('Jemput', 7, 7, 'Ringkasan');
    boost = 1;
    const tip = confErr ? '<span class="kn-bad">' + escH(confErr) + '</span>'
      : st.kondisi < 10 ? 'Kondisi taksi di bawah 10%. Servis dulu di Bengkel Langit.'
      : st.kondisi < 30 ? 'Kondisi taksi mulai menurun. Mampir Bengkel Langit untuk servis.'
      : st.batt < 20 ? 'Baterai di bawah 20%. Mampir SPKLU dulu sebelum mencari penumpang lagi.'
      : sesi.tipe === 'tetap' ? 'GMV-mu tercatat di Leaderboard GMV Taksi Langit.' : 'GMV-mu masuk leaderboard, tapi hilang saat masa warga sementara habis. Follow @kota.taksilangit atau @taksi.langit supaya jadi warga tetap.';
    const goOn = st.online && st.batt >= 20 && st.kondisi >= 10 && !confErr;
    panel.innerHTML = `${MODE()}<h3>Perjalanan selesai</h3>
      <div class="kn-stars on-all">${'<span class="on">★</span>'.repeat(conf ? stars : 0)}${'<span>★</span>'.repeat(5 - (conf ? stars : 0))}</div>
      <ul class="kn-sum"><li>🪙 +${conf ? conf.pay : 0} Koin Awan${conf ? ` <small>(42% dari tarif ${conf.fare} koin${conf.tip ? ` + tips ${conf.tip}` : ''})</small>` : ''}</li>${conf ? `<li>📈 GMV total ${Number(conf.warga.gmv).toLocaleString('id-ID')} · ${conf.rank ? 'peringkat #' + conf.rank : '-'}${conf.warga.tipe === 'sementara' ? ' ⏳' : ''}</li>` : ''}${conf && conf.fee ? `<li>🛣️ −${conf.fee} koin tarif tol</li>` : ''}<li>🔋 −${o.need}% baterai (${o.km} km)</li>${conf ? `<li>🔧 kondisi taksi ${Math.round(st.kondisi)}% (−${conf.wear}%)</li>` : ''}<li>🌱 0 g asap knalpot</li>${conf ? hadiahHtml(conf) : ''}</ul>
      <p class="kn-note">${tip}</p>
      ${goOn ? '<p class="kn-next">🟢 Mencari order berikutnya…</p>' : ''}
      <div class="kn-acts">${goOn ? btn('offline', '⏸️ Berhenti narik') : btn('online', '🟢 Mulai narik', st.batt < 20 || st.kondisi < 10 ? 'btn-ghost' : 'btn-gold')}${btn('charge', '⚡ Isi daya', st.batt < 20 ? 'btn-gold' : 'btn-ghost', st.batt >= 100)}${btn('servis', '🔧 Servis', st.kondisi < 10 ? 'btn-gold' : 'btn-ghost', st.kondisi >= 100)}${conf ? btn('bagikan', '📤 Bagikan pencapaian') : ''}</div>`;
    setTimeout(() => out.fade(), 1500 * SP);
    order = null; st.busy = false; city.markPads([]);
    if (st.online && st.kondisi < 10) { st.online = false; beat(); setStage('Servis', 1, 4, 'Taksi wajib servis'); }
    else if (st.online && st.batt < 20) { st.online = false; beat(); setStage('Isi daya', 1, 6, 'Baterai rendah: SPKLU menyala'); }
    else if (goOn) searchTimer = setTimeout(searchLoop, 3000 * SPT);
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
  // Lama pengisian = sisa baterai x kecepatan charger (detik per 1%). Makin cepat, makin mahal.
  const CH = {
    reg: { n: 'Reguler', ico: '🐢', kw: 'AC 7 kW', spp: 0.12, color: '#22c55e', rate: 9, speed: 0.55, size: 2.4, skip: true },
    fast: { n: 'Fast Charging', ico: '⚡', kw: 'DC 60 kW', spp: 0.035, color: '#2dccd3', rate: 26, speed: 1.8, streak: true, skip: true },
    sun: { n: 'Tenaga Surya', ico: '☀️', kw: 'panel surya', spp: 0.16, color: '#ffce00', rate: 7, speed: 0.45, size: 2.6, skip: true, day: true },
    petir: { n: 'Ultra Petir', ico: '🌩️', kw: 'DC 350 kW · event Badai', spp: 0.008 }
  };
  const SKIP_COST = SKIP0;
  for (const k in CH) CH[k].cost = CHARGE[k].cost; // biaya sama dengan server
  const chargeMs = (k, b) => Math.max(600, ((100 - b) / 100) * gameMinMs((CHARGE[k] && CHARGE[k].min) || 40)); // lama isi penuh: Surya 60, Reguler 40, Fast 15 menit Kota Langit
  const fmtDtk = (ms) => (ms < 10000 ? (ms / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) : Math.round(ms / 1000)) + ' dtk';
  // ---------- perjalanan singkat tanpa penumpang (cuci, pengendapan, pulang) ----------
  async function pergiKe(k, judul, ket) {
    const P = PADS[k]; if (!P) return false;
    if (player.atKey !== k) {
      const need = needTo(player, P);
      if (need > st.batt) { toast('🔋 Baterai tidak cukup.'); return false; }
      focus = player; boost = TRAVEL();
      progress(judul, ket);
      const r = route(player, P); await r.grow();
      const b0 = st.batt;
      await fly(player, P, { onStep: (t) => { st.batt = Math.max(0, b0 - need * t); hud(); r.consume(t); } });
      r.remove();
    }
    player.atKey = k; saveBatt();
    return true;
  }
  async function startCuci() {
    if (!sesi) return openLogin();
    if (st.busy || order || st.online) { if (st.online) toast('Berhenti narik dulu sebelum mencuci.'); return; }
    st.busy = true; st.doing = 'cuci';
    const d = await mainApi({ act: 'cuci' });
    if (!d.ok) { st.busy = false; st.doing = ''; idle('<span class="kn-bad">' + escH(d.error) + '</span>'); return; }
    const umum = [...SPKLU_UMUM, ...SPKLU_STASIUN].filter((k) => PADS[k]).map((k) => ({ k, need: needTo(player, PADS[k]) })).sort((a, b) => a.need - b.need)[0];
    const k = umum && umum.need < needTo(player, PADS.spklu) ? umum.k : 'spklu';
    await pergiKe(k, 'Menuju tempat cuci', 'Tempat cuci mobil ada di dekat SPKLU.');
    addCoins(-d.cost);
    const bar = progress('🧽 Cuci mobil', 'Mobil dicuci sampai bersih.');
    const b0 = st.bersih;
    await tween(2200, (t) => { st.bersih = b0 + (100 - b0) * t; hud(); bar.style.width = t * 100 + '%'; });
    st.bersih = 100; st.busy = false; st.doing = ''; saveBatt();
    applyWarga(d.warga, d.rank);
    idle('✨ Mobil bersih. Siap narik!');
  }
  async function beliKopi() {
    if (!sesi) return openLogin();
    const d = await mainApi({ act: 'kopi' });
    if (!d.ok) { toast('⚠️ ' + (d.error || 'Gagal membeli kopi.')); return; }
    addCoins(-d.cost); applyWarga(d.warga, d.rank);
    toast(`☕ Kopi diminum (−${d.cost} koin). Berlaku 4 jam Kota Langit.`);
    if (!st.busy && !order) goOnline();
  }
  async function keEndap() {
    if (!(st.w && st.w.depot === 'cengkareng') || !PADS.endap || st.busy || order) return false;
    const d = await mainApi({ act: 'poi', pad: 'endap' });
    if (!d.ok) return false;
    st.busy = true; st.doing = 'poi';
    const ok = await pergiKe('endap', 'Menuju Pengendapan Taksi', 'Unit CG wajib masuk Pengendapan Taksi sebelum menjemput di Terminal 1, 2, atau 3.');
    st.busy = false; st.doing = '';
    if (ok) toast('🅿️ Masuk Pengendapan Taksi');
    return ok;
  }
  async function pulangPool() {
    if (!sesi) return openLogin();
    if (st.online) { toast('Ubah status ke Offline dulu, baru pulang ke pool.'); return; }
    if (st.busy || order) return;
    const d = await mainApi({ act: 'pulang' });
    if (!d.ok) { idle('<span class="kn-bad">' + escH(d.error) + '</span>'); return; }
    st.busy = true; st.doing = 'pulang';
    const pad = d.pos;
    if (PADS[pad] && player.atKey !== pad && needTo(player, PADS[pad]) <= st.batt) await pergiKe(pad, 'Pulang ke pool', 'Selesai kerja: taksi dikembalikan ke pool depot.');
    else player.atKey = pad;
    st.busy = false; st.doing = '';
    applyWarga(d.warga, d.rank);
    idle('🏁 Taksi sudah di pool. Terima kasih, sampai jumpa di shift berikutnya!');
  }

  let resumeOnline = false;
  function chargeMenu() {
    if (!sesi) return openLogin();
    if (st.busy) return;
    clearTimeout(orderTimer); clearTimeout(autoTimer); hideNotif();
    if (order) { if (order.id) mainApi({ act: 'batal', orderId: order.id }); clearOrderVisuals(); order = null; }
    resumeOnline = resumeOnline || st.online;
    st.online = false; clearTimeout(searchTimer); radar.style.display = 'none';
    focus = PADS.spklu; boost = 1.08;
    setStage('Isi daya', 2, 6, 'Pilih SPKLU & jenis pengisian');
    const h = gameNow().h, gratis = SPKLU_GRATIS(h);
    const need = player.atKey === 'spklu' ? 0 : needTo(player, PADS.spklu);
    // SPKLU umum terdekat (lebih mahal, tanpa antrean panjang)
    const um = [...SPKLU_UMUM, ...SPKLU_STASIUN].filter((k) => PADS[k]).map((k) => ({ k, need: player.atKey === k ? 0 : needTo(player, PADS[k]) })).sort((a, b) => a.need - b.need)[0];
    const row = (k, spklu, nd) => {
      const arrive = Math.max(0, st.batt - nd);
      const c = CH[k], cost = tarifIsi(k, h, !!spklu, 100 - arrive);
      if (cost == null) return '';
      const dis = (c.day && !PH.sunlit) ? `${PH.n.toLowerCase()}: panel surya tidak menyala` : (c.day && WX.k !== 'cerah' && WX.k !== 'berawan') ? `${WX.n.toLowerCase()}: panel surya redup` : (k === 'petir' && WX.k !== 'badai') ? 'hanya saat badai' : st.coins < cost ? `koin kurang (${cost})` : '';
      return `<button type="button" class="btn btn-ghost kn-opt" data-act="go" data-v="${k}" data-s="${spklu || ''}"${dis ? ' disabled' : ''}><span>${c.ico} ${c.n}<small class="kw">${c.kw}</small></span><small>${dis || (cost ? cost + ' koin' : 'gratis') + ' · ≈ ' + fmtDtk(chargeMs(k, arrive) * SPT) + ' + antre'}</small></button>`.replace(' + antre', spklu ? '' : ' + antre');
    };
    const rowsL = Object.keys(CH).map((k) => row(k, '', need)).join('');
    const rowsU = um ? ['sun', 'reg', 'fast'].map((k) => row(k, um.k, um.need)).join('') : '';
    panel.innerHTML = `${MODE()}<h3>⚡ Isi daya</h3>
      <p><b>SPKLU Taksi Langit</b> (Langit Residence): <b>GRATIS</b> (Surya &amp; Reguler), antreannya paling lama. ${need > st.batt ? `<span class="kn-bad">Baterai tidak cukup ke sana (butuh ${need}%), Derek Awan menjemput (${DEREK_COST} koin).</span>` : `Ke sana ±${need}% baterai.`}</p>
      <div class="kn-acts">${rowsL}</div>
      ${um ? `<p><b>${escH(PADS[um.k].n)}</b> (terdekat): tarif umum lebih mahal, tanpa antrean panjang. Ke sana ±${um.need}% baterai.</p><div class="kn-acts">${um.need > st.batt ? '<span class="kn-bad">Baterai tidak cukup ke SPKLU umum.</span>' : rowsU}</div>` : ''}
      <div class="kn-acts">${btn('cancel', 'Batal')}</div>`;
  }
  async function startCharge(type, spklu) {
    if (st.busy || !sesi) return;
    st.busy = true; sfx('klik'); manual = null; st.doing = 'isi';
    const umum = isSpkluUmum(spklu || '') && PADS[spklu];
    const T = CH[type], target = umum ? PADS[spklu] : PADS.spklu, here = umum ? spklu : 'spklu';
    focus = player; boost = TRAVEL();
    let srvLast = null;
    progress('Menghubungi SPKLU…', 'Memesan slot pengisian.');
    const needD = !umum && player.atKey !== 'spklu' && needTo(player, target) > st.batt;
    if (needD) { const d = await mainApi({ act: 'derek' }); if (!d.ok) { st.busy = false; st.doing = ''; if (sesi) idle('<span class="kn-bad">' + escH(d.error) + '</span>'); return; } srvLast = d; }
    const pct = Math.round(100 - Math.max(0, st.batt - (player.atKey === here ? 0 : Math.min(st.batt, needTo(player, target)))));
    const d = await mainApi({ act: 'isi', type, spklu: umum ? spklu : '', pct });
    if (!d.ok) { st.busy = false; st.doing = ''; if (srvLast) applyWarga(srvLast.warga, srvLast.rank); if (sesi) idle('<span class="kn-bad">' + escH(d.error) + '</span>'); return; }
    srvLast = d;
    // SPKLU Taksi Langit murah/gratis tapi antreannya panjang (malam lebih panjang); SPKLU umum tanpa antrean
    const nAntre = umum ? 0 : qs.has('antre') ? Number(qs.get('antre')) || 0 : antreanSpklu(gameNow().h, Math.random());
    if (player.atKey !== here) {
      const need = needTo(player, target);
      if (need > st.batt) {
        await derek(target);
      } else {
        const queue = nAntre > 0;
        if (queue) npcAtCharger();
        setStage('Isi daya', 2, 6, umum ? 'Menuju SPKLU umum' : 'Menuju SPKLU Taksi Langit');
        progress(umum ? 'Menuju ' + target.n : 'Menuju SPKLU Taksi Langit', queue ? `Antrean ${nAntre} taksi di depanmu.` : 'Parkir di depan tiang pengisian.');
        const dst = queue ? PADS.antre : target;
        const r = route(player, dst); await r.grow(); sfx('whoosh');
        const b0 = st.batt;
        await fly(player, dst, { onStep: (t) => { st.batt = Math.max(0, b0 - need * t); hud(); r.consume(t); } });
        r.remove();
        if (queue) {
          setStage('Isi daya', 3, 6, 'Antre');
          toast(`⏳ Antrean SPKLU Taksi Langit: ${nAntre} taksi`);
          for (let q = nAntre; q >= 1; q--) {
            progress('Antre di SPKLU Taksi Langit', `${q} taksi lagi di depanmu. SPKLU gratis, antreannya paling lama.`);
            player.tag('Antrean ' + q);
            await waitT(2600);
          }
          await npcLeave();
          player.tag('');
          await fly(player, target);
        }
      }
    }
    player.atKey = here;
    // 4. parkir & colok
    setStage('Isi daya', 4, 6, 'Parkir & colok');
    boost = 1.2; focus = player;
    const plug = [player.x - 6, player.y - 8];
    const pole = umum ? [player.x + 16, player.y - 26] : POLE; // SPKLU umum: tiang di samping taksi
    const cc = [(pole[0] + plug[0]) / 2, Math.max(pole[1], plug[1]) + 14];
    const cable = el('path', { class: 'kn-cable' }, Lground);
    await tween(600, (t) => cable.setAttribute('d', head(pole, cc, plug, Math.max(0.001, t))), easeOut);
    ring(plug[0], plug[1], '#ffce00'); sfx('klik');
    await wait(250);
    // 5. mengisi
    setStage('Isi daya', 5, 6, 'Mengisi · ' + T.n);
    if (srvLast && srvLast.cost) await addCoins(-srvLast.cost);
    await chargeAnim(type, { p0: pole, c: cc, p1: plug });
    // 6. selesai
    setStage('Isi daya', 6, 6, 'Selesai');
    root.classList.add('kn-spark'); setTimeout(() => root.classList.remove('kn-spark'), 900);
    sfx('sound_logo', 0.5);
    await tween(450, (t) => cable.setAttribute('d', head(pole, cc, plug, Math.max(0.001, 1 - t))), easeInOut);
    cable.remove();
    await tween(500, (t) => { player.z = Math.sin(Math.PI * t) * 6; player.draw(); });
    boost = 1;
    st.busy = false; st.doing = '';
    saveBatt();
    if (srvLast && sesi) { applyWarga(srvLast.warga, srvLast.rank); rayakan(srvLast); }
    if (resumeOnline) { resumeOnline = false; st.online = true; toast('🔋 Baterai penuh. Kembali mencari penumpang'); searchLoop(); }
    else idle('Baterai penuh lagi. Siap narik!');
  }
  function chargeAnim(type, path) {
    const T = CH[type];
    return new Promise((res) => {
      const b0 = st.batt, ms = chargeMs(type, b0) * SPT, t0 = performance.now();
      let skip = false, rays = null, done = false;
      sfxLoop('isi_daya', true);
      if (type === 'petir') lightning();
      else {
        chargeFx = { ...path, color: T.color, rate: T.rate, speed: T.speed, size: T.size || 2, streak: !!T.streak, acc: 0 };
        if (type === 'sun' && PH.sun) {
          rays = el('g', {}, Lfx);
          [-8, 0, 8].forEach((dx) => el('line', { x1: PH.sun[0] * city.phaseScale[0], y1: PH.sun[1] * city.phaseScale[1], x2: PANEL[0] + dx, y2: PANEL[1], class: 'kn-ray' }, rays));
          chargeFx.p0 = PANEL; chargeFx.c = [(PANEL[0] + path.p1[0]) / 2, PANEL[1] + 10];
        }
      }
      const canSkip = T.skip && !reduce && ms > 2500;
      panel.innerHTML = `${MODE()}<h3>${T.ico} ${T.n} <small class="kw">${T.kw}</small></h3><p>${type === 'sun' ? 'Sinar matahari ke panel kanopi, lalu ke taksi.' : type === 'petir' ? 'Petir ditangkap menara SPKLU. Penuh seketika.' : type === 'fast' ? 'Arus searah besar, baterai naik cepat.' : 'Arus bolak-balik pelan, ramah di kantong.'} Perkiraan ${fmtDtk(ms)}.</p>
        <div class="kn-bar2 big"><i id="knProg"></i><span id="knPct"></span></div>
        <div class="kn-acts">${canSkip ? btn('skip', `⏩ Lewati (+${SKIP_COST} koin)`, 'btn-ghost', st.coins < SKIP_COST) : ''}</div>`;
      const bar = $('knProg'), pct = $('knPct');
      actions.skip = async () => {
        if (skip || st.coins < SKIP_COST) return;
        const d = await mainApi({ act: 'isi', skip: true });
        if (!d.ok) { toast('⚠️ ' + (d.error || 'Gagal')); return; }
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
    const x = PANEL[0], top = PANEL[1] - 170;
    const cloud = el('g', { class: 'kn-storm' }, Lfx);
    [[-22, 0, 26, 12], [8, -6, 24, 13], [26, 4, 18, 9]].forEach(([dx, dy, rx, ry]) => el('ellipse', { cx: x + dx, cy: top + dy, rx, ry }, cloud));
    const zig = el('polyline', { class: 'kn-bolt-line', points: `${x},${top + 10} ${x - 10},${top + 60} ${x + 6},${top + 70} ${x - 6},${PANEL[1] - 6}` }, Lfx);
    flash(); sfx('gedebuk', 0.7); ring(x, PANEL[1], '#fff');
    setTimeout(() => { zig.remove(); tween(500, (t) => cloud.setAttribute('opacity', 1 - t)).then(() => cloud.remove()); }, 700 * SP);
  }
  async function derek(target) {
    setStage('Isi daya', 2, 6, 'Derek Awan datang');
    progress('Derek Awan', `Baterai tidak cukup untuk sampai ke SPKLU. Balon Derek Awan mengangkat taksimu ke sana (−${DEREK_COST} koin).`);
    toast(`🎈 Derek Awan menjemput (−${DEREK_COST} koin)`);
    const g = el('g', { class: 'kn-derek' }, Ltaxi);
    el('line', { class: 'kn-rope', x1: 0, y1: 16, x2: 0, y2: 46 }, g);
    el('ellipse', { cx: 0, cy: -2, rx: 15, ry: 18, fill: '#e5484d' }, g);
    el('path', { d: 'M-15 -2 a15 18 0 0 0 30 0', fill: '#fff', opacity: 0.35 }, g);
    el('rect', { x: -6, y: 12, width: 12, height: 7, rx: 1.5, fill: '#8a5a2b' }, g);
    const place = (y) => g.setAttribute('transform', `translate(${f1(player.x)} ${f1(y)})`);
    const hang = () => player.top()[1] - 48;
    const startY = player.y - 220;
    await tween(1200, (t) => place(startY + (hang() - startY) * t), easeOut);
    await tween(600, (t) => { player.z = 18 * t; player.draw(); place(hang()); });
    await addCoins(-10);
    await city.drive(player, target, { z: 18, onStep: () => place(hang()) });
    await tween(600, (t) => { player.z = 18 * (1 - t); player.draw(); place(hang()); });
    player.atKey = 'spklu';
    tween(900, (t) => { place(hang() - 150 * t); g.setAttribute('opacity', 1 - t); }).then(() => g.remove());
  }
  function npcAtCharger() {
    npcCharger.at(PADS.spklu); npcCharger.show(true); npcCharger.tag('mengisi');
    const plug = [npcCharger.x - 6, npcCharger.y - 8];
    npcCable = el('path', { class: 'kn-cable', d: `M${f1(POLE[0])} ${f1(POLE[1])} Q${f1((POLE[0] + plug[0]) / 2)} ${f1(Math.max(POLE[1], plug[1]) + 12)} ${f1(plug[0])} ${f1(plug[1])}` }, Lground);
  }
  async function npcLeave() {
    if (npcCable) { npcCable.remove(); npcCable = null; }
    npcCharger.tag(''); sfx('whoosh', 0.4);
    await fly(npcCharger, PADS[pick(STOPS)]);
    npcCharger.show(false);
  }

  // ---------- C. servis di Bengkel Langit ----------
  async function startServis() {
    if (!sesi) return openLogin();
    if (st.busy || st.kondisi >= 100) return;
    if (!BENGKEL_BUKA(gameNow().h)) { toast('🔧 Bengkel Langit buka pukul 08.00–15.00 Kota Langit.'); return; }
    clearTimeout(orderTimer); clearTimeout(autoTimer); hideNotif();
    if (order) { if (order.id) mainApi({ act: 'batal', orderId: order.id }); clearOrderVisuals(); order = null; }
    const wasOnline = st.online;
    st.online = false; clearTimeout(searchTimer); radar.style.display = 'none';
    st.busy = true; st.doing = 'servis'; manual = null; sfx('klik');
    const target = PADS.bengkel;
    focus = player; boost = TRAVEL();
    progress('Menuju Bengkel Langit', 'Montir sudah menunggu di Bekasi.');
    setStage('Servis', 1, 4, 'Menuju bengkel');
    if (player.atKey !== 'bengkel') {
      const need = needTo(player, target);
      const r = route(player, target); await r.grow(); sfx('whoosh');
      const b0 = st.batt;
      await fly(player, target, { onStep: (t) => { st.batt = Math.max(1, b0 - need * t); hud(); r.consume(t); } });
      r.remove();
    }
    player.atKey = 'bengkel';
    setStage('Servis', 2, 4, 'Diperiksa montir');
    boost = 1.25;
    const d = await mainApi({ act: 'servis' });
    if (!d.ok) { st.busy = false; st.doing = ''; if (sesi) idle('<span class="kn-bad">' + escH(d.error || 'Servis gagal.') + '</span>'); return; }
    const bar = progress('🔧 Servis berkala', d.cost ? `Ganti ban, cek rem, dan perawatan baterai (−${d.cost} koin).` : 'Servis darurat gratis dari Bengkel Langit.');
    if (d.cost) addCoins(-d.cost);
    const k0 = st.kondisi, ms = 2600;
    const [x, y] = player.top();
    const wr = el('text', { x: x + 14, y: y + 4, class: 'kn-emoji kn-wrench' }, Lfx); wr.textContent = '🔧';
    await tween(ms, (t) => {
      st.kondisi = k0 + (100 - k0) * t; hud(); bar.style.width = t * 100 + '%';
      wr.setAttribute('transform', `rotate(${Math.sin(t * 40) * 25} ${x + 18} ${y})`);
      if (Math.random() < 0.15) ring(x + rand(-10, 10), y + rand(4, 14), '#ffce00');
    }, (t) => t);
    wr.remove();
    setStage('Servis', 3, 4, 'Uji jalan');
    await tween(500, (t) => { player.z = Math.sin(Math.PI * t) * 5; player.draw(); });
    setStage('Servis', 4, 4, 'Selesai');
    sfx('sound_logo', 0.5);
    st.busy = false; st.doing = '';
    applyWarga(d.warga, d.rank);
    if (wasOnline && st.batt >= 20) { st.online = true; toast('🔧 Taksi prima lagi. Kembali mencari penumpang'); searchLoop(); }
    else idle('🔧 Taksi prima lagi (100%). Siap narik!');
  }

  // ---------- geser & zoom peta (ketika tidak sedang narik) ----------
  const canPan = () => !st.online && !st.busy && !order;
  const ptrs = new Map();
  let pinch0 = null;
  const camNow = () => manual || { x: cam.x, y: cam.y, z: cam.z };
  function startManual() { if (!manual) { const c = camNow(); manual = { x: c.x, y: c.y, z: c.z }; } }
  function zoomBy(f) {
    if (!canPan()) { toast('Peta mengikuti taksi selama narik'); return; }
    startManual(); manual.z = clamp(manual.z * f, fitZ() * 0.95, 3.2);
  }
  // ketuk taksi warga lain: profil singkat
  const STATE_N = { online: 'mencari penumpang', narik: 'sedang mengantar', isi: 'mengisi daya', servis: 'di Bengkel Langit', jelajah: 'menjelajah kota' };
  function showPeer(id) {
    const rc = others.get(Number(id)); if (!rc || !rc.data) return;
    const c = rc.data, tujuan = c.order && PADS[c.order.dest] ? ' ke ' + PADS[c.order.dest].n : '';
    toast(`${c.pangkat ? c.pangkat + ' ' : ''}${c.nama}${c.lambung ? ' · ' + c.lambung : ''} · ${STATE_N[c.state] || 'aktif'}${c.state === 'narik' ? tujuan : ''}`);
  }
  svg.addEventListener('pointerdown', (e) => {
    const peer = e.target.closest && e.target.closest('[data-peer]');
    if (peer) { showPeer(peer.dataset.peer); return; }
    if (!canPan()) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { svg.setPointerCapture(e.pointerId); } catch (er) {}
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; startManual(); pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z: manual.z }; }
  });
  svg.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p || !canPan()) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2 && pinch0) {
      const [a, b] = [...ptrs.values()];
      manual.z = clamp((pinch0.z * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(1, pinch0.d), fitZ() * 0.95, 3.2);
      return;
    }
    if (Math.abs(dx) + Math.abs(dy) < 1) return;
    startManual();
    manual.x -= dx / scale / manual.z; manual.y -= dy / scale / manual.z;
    cam.x = manual.x; cam.y = manual.y; root.classList.add('kn-panning');
  });
  const endPtr = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = null; if (!ptrs.size) root.classList.remove('kn-panning'); };
  svg.addEventListener('pointerup', endPtr);
  svg.addEventListener('pointercancel', endPtr);
  svg.addEventListener('wheel', (e) => { if (!canPan()) return; e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
  const zIn = $('knZoomIn'), zOut = $('knZoomOut'), zHome = $('knRecenter');
  if (zIn) zIn.addEventListener('click', () => zoomBy(1.25));
  if (zOut) zOut.addEventListener('click', () => zoomBy(1 / 1.25));
  if (zHome) zHome.addEventListener('click', () => { manual = null; focus = sesi ? player : null; });

  // ---------- kehidupan kota realtime: taksi warga lain ----------
  const others = new Map(); // id -> { car, data, at, plans }
  let kotaT = 0, kotaAt = 0;
  const myId = () => (sesi && sesi.nomor) || -1;
  const PICK_MS = 2500; // jeda menjemput (sama dengan pemain)
  function remotePlans(o) {
    const P0 = PADS[o.src] || PADS[START], P1 = PADS[o.pickup], P2 = PADS[o.dest];
    if (!P1 || !P2) return null;
    const r1 = city.planNodes(city.routeOf(P0.node, P1.node, o.tol).nodes);
    const r2 = city.planNodes(city.routeOf(P1.node, P2.node, o.tol).nodes);
    return { r1, r2, t1: 900 + 1200 + r1.ms, t2: 900 + 1200 + r2.ms, P1, P2 };
  }
  function placeRemote(rc, now) {
    const d = rc.data, car = rc.car;
    if (d.order && rc.plans) {
      const pl = rc.plans, el2 = d.order.age + (now - rc.at);
      let r = null, pl2 = null, t = 0;
      if (el2 < pl.t1) { pl2 = pl.r1; t = clamp((el2 - 1200) / (pl.t1 - 1200), 0, 1); }
      else if (el2 < pl.t1 + PICK_MS) { car.a = pl.P1.a; car.b = pl.P1.b; car.z = 0; car.draw(); return; }
      else if (el2 < pl.t1 + PICK_MS + pl.t2) { pl2 = pl.r2; t = clamp((el2 - pl.t1 - PICK_MS - 1200) / (pl.t2 - 1200), 0, 1); }
      else { car.a = pl.P2.a; car.b = pl.P2.b; car.z = 0; car.draw(); return; }
      if (pl2.ms > 0) r = city.posAtT(pl2, easeInOut(t) * pl2.ms);
      if (r) { car.a = r.p[0]; car.b = r.p[1]; car.z = r.z; if (r.dir && r.dir !== car.dir) car.setDir(r.dir); car.draw(); }
      return;
    }
    const k = d.state === 'isi' ? 'antre' : d.state === 'servis' ? 'bengkel' : d.pos;
    const P = PADS[k] || PADS[START];
    // beberapa taksi di tempat yang sama: berjajar
    const slot = rc.slot || 0;
    const ta = P.a + (slot % 3) * 9 - 9, tb = P.b + Math.floor(slot / 3) * 9;
    car.a += (ta - car.a) * 0.08; car.b += (tb - car.b) * 0.08; car.z = 0; car.draw();
  }
  async function pollKota() {
    clearTimeout(kotaT);
    if (document.hidden) { kotaT = setTimeout(pollKota, 8000); return; }
    try {
      const r = await fetch('/api/kota', { cache: 'no-store' });
      const d = await r.json();
      if (d && d.ok) {
        if (!sesi) syncTime(d.now);
        kotaAt = Date.now();
        const seen = new Set(), slots = {};
        for (const c of d.cars) {
          if (c.id === myId()) continue;
          seen.add(c.id);
          let rc = others.get(c.id);
          const firstPad = PADS[(c.order && c.order.src) || c.pos] || PADS[START];
          if (!rc) { rc = { car: new Taxi(true) }; rc.car.g.classList.add('peer'); rc.car.g.dataset.peer = c.id; rc.car.at(firstPad); others.set(c.id, rc); }
          const key = c.order ? (c.order.pickup + c.order.dest + c.order.src) : '';
          if (key !== rc.key) { rc.plans = c.order ? remotePlans(c.order) : null; rc.key = key; }
          rc.at = kotaAt; rc.data = c;
          const sk = c.order ? '' : c.state + c.pos;
          rc.slot = sk ? (slots[sk] = (slots[sk] || 0) + 1) - 1 : 0;
          rc.car.balloon((c.pangkat ? c.pangkat + ' ' : '') + c.nama + (c.lambung ? ' · ' + c.lambung : ''), false);
          if (rc.car.bal) rc.car.bal.dataset.peer = c.id;
          rc.car.tag(c.order ? '' : c.state === 'isi' ? '⚡' : c.state === 'servis' ? '🔧' : c.state === 'online' ? '🟢' : '');
        }
        for (const [id, rc] of others) if (!seen.has(id)) { rc.car.remove(); others.delete(id); }
        const n = d.cars.length;
        if (onlineEl) { onlineEl.hidden = false; onlineEl.textContent = narrow ? `👥 ${n}` : `👥 ${n} driver aktif`; onlineEl.title = 'Taksi warga yang sedang aktif di Kota Langit sekarang'; }
      }
    } catch (e) {}
    kotaT = setTimeout(pollKota, 4000);
  }
  function updateOthers() { const now = Date.now(); for (const rc of others.values()) if (rc.data) placeRemote(rc, now); }
  // detak kehadiran: supaya taksimu terlihat di peta pengunjung lain
  let beatT = 0;
  function beat() {
    clearTimeout(beatT);
    if (!sesi) return;
    const state = st.doing || (order || st.busy ? 'narik' : st.online ? 'online' : 'jelajah');
    mainApi({ act: 'detak', state }).then((d) => { if (d && d.kerja && st.w) { Object.assign(st.w, d.kerja); kerjaHud(); } });
    beatT = setTimeout(beat, 25000);
  }
  window.addEventListener('pagehide', () => {
    if (!sesi) return;
    try { fetch('/api/main', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ act: 'offline', token: sesi.token }) }); } catch (e) {}
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { pollKota(); if (sesi) beat(); } });

  // ---------- badai: kilat sesekali ----------
  let boltT = 0;
  function weatherFx(dt) {
    if (WX.k !== 'badai' || reduce) return;
    boltT -= dt;
    if (boltT > 0) return;
    boltT = rand(4, 9);
    const x = rand(100, W - 100), y0 = rand(-20, H * 0.3), y1 = y0 + rand(160, 300);
    const zig = el('polyline', { class: 'kn-bolt-line sky', points: `${x},${y0} ${x - 14},${y0 + (y1 - y0) * 0.4} ${x + 8},${y0 + (y1 - y0) * 0.55} ${x - 6},${y1}` }, Lfx);
    flash();
    setTimeout(() => zig.remove(), 260);
  }

  // ---------- D. pelatihan keselamatan, test drive, SIM Langit ----------
  function simCard(w) {
    const t = w.simAt ? new Date(w.simAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
    return `<div class="kn-sim"><div class="kn-sim-h"><span>SIM LANGIT · A UMUM</span><small>Kota Langit · kartu virtual</small></div>
      <div class="kn-sim-b"><div class="kn-sim-ph">🧑‍✈️</div><dl><dt>Nama</dt><dd>@${escH(w.username)}</dd><dt>No.</dt><dd>${escH(w.sim)}</dd><dt>Terbit</dt><dd>${t}</dd><dt>Golongan</dt><dd>A Umum · taksi</dd></dl></div>
      <p class="kn-sim-f">Bukan dokumen resmi. Hanya berlaku di permainan Kota Langit.</p></div>`;
  }
  function onboard(msg) {
    focus = player; boost = 1;
    const w = st.w || {};
    const s1 = !!w.latih, s2 = !!w.testDrive, s3 = !!w.sim;
    setStage('SIM', s1 ? (s2 ? 3 : 2) : 1, 3, 'Sebelum mengemudi');
    const li = (ok, cur, t, d) => `<li class="${ok ? 'ok' : cur ? 'cur' : ''}"><b>${ok ? '✅' : cur ? '👉' : '⬜'} ${t}</b><span>${d}</span></li>`;
    panel.innerHTML = `${MODE()}<h3>🪪 Dapatkan SIM Langit dulu</h3>
      <p>${msg ? msg + ' ' : ''}Keselamatan nomor satu. Setiap driver Kota Langit wajib lulus pelatihan dan test drive sebelum menerima penumpang.</p>
      <ol class="kn-steps">${li(s1, !s1, 'Pelatihan keselamatan berlalu lintas', 'Materi mengacu aturan Korlantas & UU LLAJ · 6 soal, lulus minimal 5')}
      ${li(s2, s1 && !s2, 'Test drive bersama instruktur', 'Langit Residence → Bundaran HI → kembali, lewat jalan biasa')}
      ${li(s3, false, 'SIM Langit A Umum terbit', 'Kartu virtual, berlaku di Kota Langit')}</ol>
      <div class="kn-acts">${!s1 ? btn('kuis', '📘 Mulai pelatihan', 'btn-gold') : btn('td', '🚗 Mulai test drive', 'btn-gold')}</div>`;
  }
  let kuis = null;
  async function startKuis() {
    panel.innerHTML = `${MODE()}<h3>📘 Pelatihan keselamatan</h3><p>Memuat materi…</p>`;
    const d = await mainApi({ act: 'soal' });
    if (!d.ok) { onboard('<span class="kn-bad">' + escH(d.error || 'Gagal memuat soal.') + '</span>'); return; }
    kuis = { seed: d.seed, soal: d.soal, ans: [], i: 0 };
    tanyaKuis();
  }
  function tanyaKuis() {
    const k = kuis, q = k.soal[k.i];
    setStage('Pelatihan', k.i + 1, k.soal.length, 'Soal keselamatan');
    panel.innerHTML = `${MODE()}<h3>📘 Soal ${k.i + 1} dari ${k.soal.length}</h3><p class="kn-q">${escH(q.q)}</p>
      <div class="kn-acts">${q.o.map((o, j) => btn('jawab', escH(o), 'btn-ghost kn-opt', false, ` data-v="${j}"`)).join('')}</div>`;
  }
  async function jawabKuis(j) {
    const k = kuis; if (!k) return;
    k.ans[k.i] = j; sfx('klik', 0.4);
    if (++k.i < k.soal.length) return tanyaKuis();
    panel.innerHTML = `${MODE()}<h3>📘 Memeriksa jawaban…</h3>`;
    const d = await mainApi({ act: 'ujian', seed: k.seed, answers: k.ans });
    if (!d.ok) { onboard('<span class="kn-bad">' + escH(d.error || 'Gagal.') + '</span>'); return; }
    applyWarga(d.warga, d.rank);
    const salah = k.soal.map((q, i) => (d.benar[i] ? '' : `<li>${escH(q.q)}</li>`)).join('');
    kuis = null;
    panel.innerHTML = `${MODE()}<h3>${d.lulus ? '🎉 Lulus pelatihan' : '📘 Belum lulus'}</h3>
      <p>Skor <b>${d.skor}/${d.total}</b>. ${d.lulus ? 'Lanjut ke test drive bersama instruktur.' : 'Minimal 5 benar. Pelajari lagi lalu coba ulang.'}</p>
      ${salah ? `<p class="kn-note">Perlu dipelajari lagi:</p><ul class="kn-sum">${salah}</ul>` : ''}
      <div class="kn-acts">${d.lulus ? btn('td', '🚗 Mulai test drive', 'btn-gold') : btn('kuis', '🔁 Ulangi pelatihan', 'btn-gold')}</div>`;
  }
  async function startTestDrive() {
    if (st.busy) return;
    const d = await mainApi({ act: 'td_mulai' });
    if (!d.ok) { onboard('<span class="kn-bad">' + escH(d.error || 'Gagal memulai test drive.') + '</span>'); return; }
    st.busy = true; st.doing = 'narik'; manual = null;
    player.at(PADS[TD_RUTE[0]]);
    const tips = ['👨‍🏫 Pasang sabuk keselamatan', '👨‍🏫 Cek spion, beri sein', '👨‍🏫 Jaga jarak 3 detik', '👨‍🏫 Kurangi kecepatan di persimpangan', '👨‍🏫 Bagus, pertahankan'];
    for (let leg = 1; leg < TD_RUTE.length; leg++) {
      const to = PADS[TD_RUTE[leg]];
      setStage('Test drive', leg, TD_RUTE.length - 1, leg === 1 ? 'Menuju ' + to.n : 'Kembali ke Langit Residence');
      const bar = progress('🚗 Test drive', `Instruktur mendampingi. Tujuan: <b>${escH(to.n)}</b>, lewat jalan biasa.`);
      focus = player; boost = TRAVEL();
      const r = city.routeLine(player, to, leg === 2, false); await r.grow();
      let ti = -1;
      await city.drive(player, to, { tol: false, slow: WX.slow || 1, onStep: (t) => { r.consume(t); bar.style.width = t * 100 + '%'; const k = Math.min(tips.length - 1, Math.floor(t * tips.length)); if (k !== ti) { ti = k; player.tag(tips[(k + leg * 2) % tips.length]); } } });
      player.tag(''); r.remove(); dust(player);
      await wait(500);
    }
    panel.innerHTML = `${MODE()}<h3>🚗 Test drive selesai</h3><p>Instruktur menilai cara mengemudimu…</p>`;
    let res = null;
    for (let i = 0; i < 20 && sesi; i++) {
      const x = await mainApi({ act: 'td_selesai' });
      if (x.ok) { res = x; break; }
      if (x.code === 'cepat') { await new Promise((ok) => setTimeout(ok, Math.min(15000, x.retryMs + 250))); continue; }
      break;
    }
    st.busy = false; st.doing = '';
    if (!res) { onboard('<span class="kn-bad">Test drive belum tercatat. Coba lagi.</span>'); return; }
    applyWarga(res.warga, res.rank); rayakan(res);
    sfx('sound_logo', 0.5); flash();
    if (res.stockyard && PADS[STOCKYARD]) {
      // mitra driver baru: unit taksi diambil di Stockyard Gunung Sindur
      player.at(PADS[STOCKYARD]); player.atKey = STOCKYARD; focus = player; boost = 1.15; dust(player);
      setTimeout(() => toast(`🚗 Unit taksimu siap di Stockyard Gunung Sindur · Bonus driver baru Kota Langit +${res.bonusDaftar || BONUS_DAFTAR} koin`), 600);
    }
    setStage('SIM', 3, 3, 'SIM Langit terbit');
    panel.innerHTML = `${MODE()}<h3>🪪 SIM Langit terbit!</h3>${simCard(res.warga)}
      <p>Selamat, kamu resmi jadi driver Kota Langit.${res.stockyard ? ` Unit taksimu sudah diambil di <b>Stockyard Gunung Sindur</b>, tempat ratusan unit menunggu driver baru, dan kamu dapat <b>bonus ${res.bonusDaftar || BONUS_DAFTAR} Koin Awan</b>.` : ''} Utamakan keselamatan: maksimal 8 jam kerja sehari, istirahat 30 menit tiap 4 jam.</p>
      <div class="kn-acts">${btn('profil', '🚖 Pilih pool depot & nomor lambung', 'btn-gold')}</div>`;
  }

  // ---------- E. tes kesehatan pengemudi ----------
  let sehat = null;
  function sehatTest() {
    focus = player; boost = 1;
    setStage('Tes kesehatan', 1, 2, 'Pemeriksaan pengemudi');
    panel.innerHTML = `${MODE()}<h3>🩺 Tes kesehatan pengemudi</h3>
      <p>Kamu sudah mengemudi cukup lama atau pola kerjamu tidak biasa. Demi keselamatan, pastikan kamu fit sebelum lanjut.</p>
      <p class="kn-q">Apakah kamu merasa mengantuk atau lelah?</p>
      <div class="kn-acts">${btn('sehatYa', '😴 Ya, saya perlu istirahat')}${btn('sehatTidak', '💪 Tidak, saya fit', 'btn-gold')}</div>`;
  }
  async function sehatJawab(ngantuk) {
    const d0 = await mainApi({ act: 'sehat_mulai' });
    if (!d0.ok) return idle('<span class="kn-bad">' + escH(d0.error || 'Gagal.') + '</span>');
    const d = await mainApi({ act: 'sehat_jawab', tes: d0.tes, ngantuk: !!ngantuk });
    if (d.ok) applyWarga(d.warga, d.rank);
    idle('😴 Terima kasih sudah jujur. Istirahat 30 menit Kota Langit dulu, lalu lanjut narik dengan segar.');
  }
  async function sehatReaksi() {
    setStage('Tes kesehatan', 2, 2, 'Tes reaksi');
    panel.innerHTML = `${MODE()}<h3>🩺 Tes reaksi</h3><p>Tekan tombol <b>segera setelah lampu berubah hijau</b>. Jangan menekan sebelum hijau.</p>
      <div class="kn-react" id="knReact" data-s="wait">🔴</div><div class="kn-acts">${btn('reaksi', 'Tekan saat hijau!', 'btn-gold')}</div>`;
    const d = await mainApi({ act: 'sehat_mulai' });
    if (!d.ok) return idle('<span class="kn-bad">' + escH(d.error || 'Gagal.') + '</span>');
    sehat = { tes: d.tes, green: false, done: false };
    sehat.timer = setTimeout(() => { if (!sehat || sehat.done) return; sehat.green = true; const e = $('knReact'); if (e) { e.textContent = '🟢'; e.dataset.s = 'go'; } sfx('pop', 0.5); }, d.delayMs);
  }
  async function sehatTap() {
    if (!sehat || sehat.done) return;
    sehat.done = true; clearTimeout(sehat.timer);
    const d = await mainApi({ act: 'sehat_jawab', tes: sehat.tes, ngantuk: false });
    sehat = null;
    if (!d.ok) return idle('<span class="kn-bad">' + escH(d.error || 'Gagal.') + '</span>');
    applyWarga(d.warga, d.rank);
    const rt = (d.rt / 1000).toLocaleString('id-ID', { maximumFractionDigits: 2 });
    rayakan(d);
    if (d.hasil === 'lulus') idle(`✅ <b>Lulus tes kesehatan</b> (reaksi ${rt} detik). Tetap utamakan keselamatan.`);
    else if (d.hasil === 'cepat') { panel.innerHTML = `${MODE()}<h3>🩺 Terlalu cepat</h3><p>Tombol ditekan sebelum lampu hijau. Ulangi tesnya.</p><div class="kn-acts">${btn('sehatTidak', '🔁 Ulangi tes reaksi', 'btn-gold')}</div>`; }
    else idle(`😴 <b>Reaksi lambat</b> (${rt} detik). Tanda kelelahan. Wajib istirahat 30 menit Kota Langit dulu.`);
  }

  // ---------- F. pool depot & nomor lambung ----------
  let profilAsked = false;
  function profilForm(msg) {
    if (!sesi || st.busy) return;
    const w = st.w || {}, cur = w.depot || DEPOT_DEFAULT;
    focus = player; boost = 1;
    setStage('Profil', 1, 1, 'Pool depot & nomor lambung');
    const opts = Object.entries(DEPOTS).map(([k, d]) => `<label class="kn-depot"><input type="radio" name="depot" value="${k}"${k === cur ? ' checked' : ''}><span><b>🚖 Pool ${escH(d.n)}</b><small>${escH(d.ket || ISL[PADS[d.pad].isl].n)} · kode ${d.kode}</small></span></label>`).join('');
    panel.innerHTML = `${MODE()}<h3>🚖 Pool depot & nomor lambung</h3>
      <p>${msg ? msg + ' ' : ''}Pilih pool tempat taksimu diambil, dan nomor lambung di bodi taksi. Nomor lambung unik per depot.</p>
      <div class="kn-depots">${opts}</div>
      <label class="kn-lbl-in" for="knLambung">Nomor lambung (2 huruf kode depot + 5 angka; kosongkan untuk acak)</label>
      <div class="kn-lambung"><span id="knKode">${(DEPOTS[cur] || DEPOTS[DEPOT_DEFAULT]).kode}</span><input id="knLambung" inputmode="numeric" maxlength="5" pattern="[0-9]*" placeholder="01234" value="${escH(w.lambung || '')}"></div>
      <p class="kn-bad" id="knProfErr" role="alert"></p>
      <div class="kn-acts">${btn('simpanProfil', '💾 Simpan', 'btn-gold')}${w.lambung ? btn('cancel', 'Batal') : ''}</div>`;
    panel.querySelectorAll('input[name="depot"]').forEach((r) => r.addEventListener('change', () => { $('knKode').textContent = DEPOTS[r.value].kode; }));
    const inp = $('knLambung'); inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 5); });
  }
  async function simpanProfil() {
    const r = panel.querySelector('input[name="depot"]:checked'), no = ($('knLambung') || {}).value || '';
    const d = await mainApi({ act: 'profil', depot: r ? r.value : DEPOT_DEFAULT, lambung: no });
    if (!d.ok) { const e = $('knProfErr'); if (e) e.textContent = d.error || 'Gagal menyimpan.'; return; }
    applyWarga(d.warga, d.rank);
    const lb = lambungOf(d.warga.depot, d.warga.lambung), dep = DEPOTS[d.warga.depot];
    toast('🚖 Nomor lambung ' + lb);
    if (d.pindah && dep && player.atKey !== dep.pad) {
      st.busy = true; manual = null; focus = player; boost = TRAVEL();
      setStage('Profil', 1, 1, 'Menuju Pool ' + dep.n);
      const bar = progress('🚖 Menuju pool depot', `Mengambil taksi <b>${escH(lb)}</b> di <b>Pool ${escH(dep.n)}</b>.`);
      const target = PADS[dep.pad], r2 = city.routeLine(player, target, true, tolOn()); await r2.grow();
      await fly(player, target, { onStep: (t) => { r2.consume(t); bar.style.width = t * 100 + '%'; } });
      r2.remove(); dust(player); st.busy = false;
    }
    idle(`✅ Taksi <b>${escH(lb)}</b> siap di <b>Pool ${escH(dep ? dep.n : '')}</b>. Selamat bertugas, utamakan keselamatan.`);
  }
  function bagikan() {
    if (!sesi || !st.w) return openLogin();
    const w = st.w;
    openShare({ username: w.username, lambung: lambungOf(w.depot, w.lambung), depot: w.depot && DEPOTS[w.depot] ? DEPOTS[w.depot].n : '', sim: w.sim, gmv: w.gmv, trips: w.trips, rating: w.rating, rank: sesi.rank, tipe: w.tipe, pangkat: w.pangkat ? w.pangkat.ico + ' ' + w.pangkat.n : '', lencana: st.lencana ? st.lencana.length : 0 });
  }

  // ---------- G. misi harian, pangkat, lencana ----------
  st.lencana = null;
  function rayakan(d) {
    if (!d) return;
    const m = d.misiSelesai || [], l = d.lencanaBaru || [];
    if (l.length && st.lencana) st.lencana.push(...l);
    let delay = 0;
    for (const x of m) { setTimeout(() => { toast(`🎯 Misi selesai: ${x.n} (+${x.r} koin)`); sfx('sound_logo', 0.4); }, delay); delay += 2200; }
    for (const k of l) if (LENCANA[k]) { setTimeout(() => { toast(`${LENCANA[k].ico} Lencana baru: ${LENCANA[k].n}`); sfx('pop', 0.5); }, delay); delay += 2200; }
    if (d.bonusAjak) setTimeout(() => { toast(`🤝 Bonus ajak teman +${d.bonusAjak} Koin Awan`); sfx('sound_logo', 0.4); }, delay);
  }
  function hadiahHtml(d) {
    const m = (d.misiSelesai || []).map((x) => `<li>🎯 Misi selesai: ${escH(x.n)} <b>+${x.r} koin</b></li>`).join('');
    const l = (d.lencanaBaru || []).filter((k) => LENCANA[k]).map((k) => `<li>${LENCANA[k].ico} Lencana baru: <b>${escH(LENCANA[k].n)}</b></li>`).join('');
    return m + l;
  }
  async function misiPanel() {
    if (!sesi) return openLogin();
    if (st.busy) return;
    panel.innerHTML = `${MODE()}<h3>🎯 Misi & pangkat</h3><p>Memuat…</p>`;
    const d = await mainApi({ act: 'misi' });
    if (!d.ok) return idle('<span class="kn-bad">' + escH(d.error || 'Gagal memuat misi.') + '</span>');
    applyWarga(d.warga, d.rank);
    st.lencana = d.lencana.slice();
    const pk = d.warga.pangkat || { ico: '🟢', n: 'Driver Baru', prog: 0 };
    const nx = pk.next ? `<small>Berikutnya: ${escH(pk.next.n)} · ${d.warga.trips}/${pk.next.trips} perjalanan${pk.next.rating ? ` · rating ≥ ${String(pk.next.rating).replace('.', ',')}` : ''}</small><span class="kn-mini"><i style="width:${Math.round(pk.prog * 100)}%"></i></span>` : '<small>Pangkat tertinggi. Luar biasa!</small>';
    const ms = d.misi.map((m) => `<li class="${m.done ? 'ok' : ''}"><b>${m.done ? '✅' : m.ico} ${escH(m.n)}</b><span>${m.done ? 'Selesai' : `${Math.min(m.prog, m.t)}/${m.t}`} · hadiah ${m.r} koin</span><span class="kn-mini"><i style="width:${Math.round((Math.min(m.prog, m.t) / m.t) * 100)}%"></i></span></li>`).join('');
    const ls = Object.entries(LENCANA).map(([k, v]) => `<span class="kn-badge${d.lencana.includes(k) ? ' on' : ''}" title="${escH(v.n)}"><i>${v.ico}</i><small>${escH(v.n)}</small></span>`).join('');
    panel.innerHTML = `${MODE()}<h3>🎯 Misi & pangkat</h3>
      <div class="kn-rank"><b>${pk.ico} ${escH(pk.n)}</b>${nx}</div>
      <p class="kn-q">Misi hari ini <small class="kw">berganti tiap pukul 00.00 WIB · sama untuk semua driver</small></p>
      <ol class="kn-steps kn-misi">${ms}</ol>
      <p class="kn-q">Lencana <small class="kw">${d.lencana.length}/${Object.keys(LENCANA).length}</small></p>
      <div class="kn-badges">${ls}</div>
      <div class="kn-acts">${btn('cancel', 'Kembali')}${btn('bagikan', '📤 Bagikan pencapaian')}</div>`;
  }

  // ---------- H. pasang sebagai aplikasi (PWA) ----------
  let installEvt = null;
  const installBtn = $('installBtn');
  const standalone = () => (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const canInstall = () => !standalone() && !qs.has('promo') && (!!installEvt || isIOS);
  const syncInstall = () => { if (installBtn) installBtn.hidden = !canInstall(); };
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; syncInstall(); if (!sesi && !st.busy) gate(); });
  window.addEventListener('appinstalled', () => { installEvt = null; syncInstall(); toast('📲 Kota Langit terpasang di layar utama'); });
  syncInstall();
  async function doInstall() {
    if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; syncInstall(); return; }
    if (isIOS) {
      const t = document.createElement('div'); t.className = 'ios-tip'; t.setAttribute('role', 'status');
      t.innerHTML = '📲 Di Safari: ketuk ikon <b>Bagikan</b> (kotak dengan panah ke atas), lalu pilih <b>Tambah ke Layar Utama</b>.';
      document.body.appendChild(t); setTimeout(() => t.remove(), 9000); t.addEventListener('click', () => t.remove());
    }
  }
  if (installBtn) installBtn.addEventListener('click', doInstall);

  // ---------- aksi tombol ----------
  const actions = {
    login: openLogin,
    online: goOnline,
    offline: () => goOffline(),
    accept: acceptOrder,
    decline: () => declineOrder(false),
    servis: () => startServis(),
    kuis: () => startKuis(),
    jawab: (v) => jawabKuis(Number(v)),
    td: () => startTestDrive(),
    sehat: () => sehatTest(),
    sehatYa: () => sehatJawab(true),
    sehatTidak: () => sehatReaksi(),
    profil: () => profilForm(),
    simpanProfil: () => simpanProfil(),
    bagikan: () => bagikan(),
    misi: () => misiPanel(),
    pasang: () => doInstall(),
    reaksi: () => sehatTap(),
    auto: (v, elx) => { lsSet('kl_auto', elx.checked ? '1' : '0'); toast(elx.checked ? '🤖 Terima otomatis: aktif' : '✋ Terima otomatis: mati, terima order manual'); },
    cuci: () => startCuci(),
    kopi: () => beliKopi(),
    pulang: () => pulangPool(),
    tol: (v, elx) => { lsSet('kl_tol', elx.checked ? '1' : '0'); toast(elx.checked ? '🛣️ Lewat tol: lebih cepat, tarif dibayar penumpang' : '🚗 Jalan biasa'); },
    toCharge: () => { clearTimeout(orderTimer); clearTimeout(autoTimer); hideNotif(); if (order && order.id) mainApi({ act: 'batal', orderId: order.id }); clearOrderVisuals(); order = null; chargeMenu(); },
    charge: chargeMenu,
    go: (v, b) => startCharge(v, b && b.dataset ? b.dataset.s : ''),
    cancel: () => { if (resumeOnline) { resumeOnline = false; st.online = true; searchLoop(); } else idle(); },
    skip: null
  };
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const fn = actions[b.dataset.act];
    if (fn) fn(b.dataset.v, b);
  });
  sndBtn.addEventListener('click', () => {
    st.sound = !st.sound;
    lsSet('kl_sound', st.sound ? '1' : '0');
    setSoundBtn();
    if (st.sound) sfx('taksi', 0.8);
  });
  notifEl.addEventListener('click', () => { hideNotif(); panel.scrollIntoView({ block: 'nearest' }); });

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
    updateOthers();
    weatherFx(dt);
    updateCamera(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  hud();
  // ---------- riwayat driver: order, pendapatan, saldo koin (30 hari) ----------
  const rwDrawer = $('rwDrawer');
  const angkaRw = (n) => Number(n || 0).toLocaleString('id-ID');
  let rwTab = 'order';
  const tglRw = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
  const nmRw = (k) => (PADS[k] ? PADS[k].n : k || '–');
  const JENIS_RW = { order: '🚕 Order', tol: '🛣️ Tarif tol', isi: '⚡ Isi daya', derek: '🎈 Derek Awan', servis: '🔧 Servis', komisi: '🏢 Bagi hasil 58%', tips: '💛 Tips', cuci: '🧽 Cuci', kopi: '☕ Kopi', misi: '🎯 Misi harian', ajak: '🤝 Ajak teman', bonus: '🎁 Bonus' };
  async function rwLoad() {
    const body = $('rwBody'), note = $('rwNote');
    body.innerHTML = '<p class="empty">Memuat…</p>'; note.textContent = '';
    const d = await mainApi({ act: 'riwayat', tab: rwTab });
    if (!d.ok) { body.innerHTML = `<p class="empty">${escH(d.error || 'Riwayat belum bisa dimuat.')}</p>`; return; }
    const rows = d.rows || [];
    if (rwTab === 'order') {
      body.innerHTML = rows.length ? `<table class="lb-t rw-t"><thead><tr><th>Waktu</th><th>Rute</th><th class="lbn">Bayar</th></tr></thead><tbody>${rows.map((x) => `<tr><td class="rw-w">${tglRw(x.done_at)}</td><td class="nm">${x.pickup ? `${escH(nmRw(x.pickup))} → ${escH(nmRw(x.dest))}` : 'Order (sebelum riwayat lengkap)'}<small>${x.km ? x.km + ' km · ' : ''}${x.fee ? 'tol −' + x.fee + ' · ' : ''}${'★'.repeat(Number(x.rating) || 0)}</small></td><td class="lbn">+${angkaRw(x.pay)}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">Belum ada order dalam 30 hari terakhir.</p>';
      note.textContent = 'Order selesai 30 hari terakhir (maks. 60). Bayaran dalam Koin Awan virtual.';
    } else if (rwTab === 'pendapatan') {
      body.innerHTML = rows.length ? `<table class="lb-t rw-t"><thead><tr><th>Hari</th><th class="lbn">Order</th><th class="lbn">GMV</th><th class="lbn">Bonus</th><th class="lbn">Biaya</th><th class="lbn">Bersih</th></tr></thead><tbody>${rows.map((x) => `<tr><td class="rw-w">${new Date(x.hari + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</td><td class="lbn">${angkaRw(x.trips)}</td><td class="lbn">${angkaRw(x.gmv)}</td><td class="lbn">${angkaRw(x.bonus)}</td><td class="lbn">−${angkaRw(x.biaya)}</td><td class="lbn"><b>${Number(x.bersih) >= 0 ? '+' : ''}${angkaRw(x.bersih)}</b></td></tr>`).join('')}</tbody></table>` : '<p class="empty">Belum ada pendapatan tercatat.</p>';
      note.textContent = 'Per hari (WIB). GMV = bayaran order; bonus = misi, ajak teman, bonus mitra baru; biaya = isi daya, tol, servis, derek. Riwayat mulai tercatat sejak fitur ini aktif.';
    } else {
      body.innerHTML = `<p class="rw-saldo">🪙 Saldo sekarang <b>${angkaRw(d.saldo)}</b> Koin Awan</p>` + (rows.length ? `<table class="lb-t rw-t"><thead><tr><th>Waktu</th><th>Keterangan</th><th class="lbn">Koin</th></tr></thead><tbody>${rows.map((x) => { const od = x.jenis === 'order' && x.ket.includes('>') ? x.ket.split('>') : null; return `<tr><td class="rw-w">${tglRw(x.at)}</td><td class="nm">${JENIS_RW[x.jenis] || escH(x.jenis)}<small>${od ? escH(nmRw(od[0])) + ' → ' + escH(nmRw(od[1])) : escH(x.ket)}</small></td><td class="lbn ${x.delta < 0 ? 'rw-min' : 'rw-plus'}">${x.delta > 0 ? '+' : ''}${angkaRw(x.delta)}</td></tr>`; }).join('')}</tbody></table>` : '<p class="empty">Belum ada mutasi koin.</p>');
      note.textContent = 'Mutasi Koin Awan 30 hari terakhir (maks. 80). Koin Awan adalah nilai permainan, bukan uang.';
    }
  }
  function rwOpen() {
    if (!sesi) return openLogin();
    const m = $('accMenu'); if (m) m.hidden = true;
    rwDrawer.hidden = false; requestAnimationFrame(() => rwDrawer.classList.add('show'));
    rwLoad();
  }
  function rwClose() { rwDrawer.classList.remove('show'); setTimeout(() => { rwDrawer.hidden = true; }, 220); }
  $('rwBtn').addEventListener('click', rwOpen);
  $('rwClose').addEventListener('click', rwClose);
  rwDrawer.addEventListener('click', (e) => { if (e.target === rwDrawer) rwClose(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !rwDrawer.hidden) rwClose(); });
  document.querySelectorAll('[data-rw]').forEach((b) => b.addEventListener('click', () => {
    rwTab = b.dataset.rw;
    document.querySelectorAll('[data-rw]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    rwLoad();
  }));

  // ---------- Pekan Pembukaan: pengingat sekali sehari ----------
  if (eventAktif(Date.now()) && !qs.has('promo')) {
    const kunci = 'kl_event_' + EVENT.k + '_' + new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    if (!lsGet(kunci)) { lsSet(kunci, '1'); setTimeout(() => toast(`🎉 ${EVENT.n}! Narik 1 kali = lencana Pionir. Ajak teman: +${AJAK_KOIN} koin`), 6500); }
  }
  // ---------- awan pendukung: nama saja, 5 sekaligus, bergantian tiap 30 detik bila lebih dari 5 ----------
  (function awanDukung() {
    let list = [], idx = 0;
    const show = () => {
      const n = Math.min(5, list.length), pick = [];
      for (let i = 0; i < n; i++) pick.push(list[(idx + i) % list.length]);
      idx = list.length ? (idx + n) % list.length : 0;
      city.setAwanNama(pick);
    };
    async function load() {
      try {
        const d = await (await fetch('/api/dukung')).json();
        const nl = (d.awan || []).map((a) => String(a.n || '')).filter(Boolean);
        if (nl.join('|') !== list.join('|')) { list = nl; idx = 0; show(); }
      } catch (e) {}
    }
    load(); setInterval(load, 5 * 60000);
    setInterval(() => { if (list.length > 5 && !document.hidden) show(); }, 30000);
  })();
  KL.step(88, 'Menghubungi Menara Kendali…');
  // Mode rekam video promosi (?promo=1): tombol & panel disembunyikan, kamera bisa diarahkan dari skrip perekam.
  if (qs.has('promo')) {
    root.classList.add('kn-promo');
    window.__klPromo = {
      cam: (a, b, z) => { const [x, y] = W2S(a, b); manual = { x, y, z }; },
      free: () => { manual = null; },
      pad: (k) => PADS[k],
      act: (name, v) => { const fn = actions[name]; if (fn) fn(v, { checked: true }); }
    };
  }
  const hematBtn = $('hematBtn');
  if (hematBtn) {
    hematBtn.textContent = hemat ? '🔋 Mode hemat: nyala' : '🔋 Mode hemat: mati';
    hematBtn.addEventListener('click', () => { try { localStorage.setItem('kl_hemat', hemat ? '0' : '1'); } catch (e) {} location.reload(); });
  }
  pollKota();
  startSesi().then((ok) => {
    KL.done();
    if (!ok && !readSesi()) setTimeout(openLogin, 900); // langsung tawarkan login setelah kota tampil
  });
  root.classList.add('kn-ready');
})();

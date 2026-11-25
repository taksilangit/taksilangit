// Kota Langit · permainan: taksi listrik toska berkeliling Jabodetabek di atas awan lewat jalan dan jembatan layang.
// Wajib login (Instagram/TikTok + PIN) sebelum bermain. Driver "online" mencari penumpang; order datang setelah jeda
// acak dari server, dengan notifikasi "Taksi, Taksi, Taksi". Auto terima order terbuka setelah 100 order selesai.
// Tema mengikuti waktu perangkat (pagi, siang, sore, senja, malam, tengah malam, dini hari).
// Parameter uji: ?cepat=1 (animasi 4x lebih cepat), ?jam=19&menit=30 (paksa waktu), ?baterai=5, ?antre=1|0.
import { W2S, STOPS as STOPS0, KM as KM0, DRAIN as DRAIN0, CHARGE, SKIP_COST as SKIP0, START, padKey } from '/kota-langit/peta.js?v=86';
import { createCity, phaseAt, easeInOut as eIO, easeOut as eO } from '/kota-langit/kota.js?v=86';

(function () {
  'use strict';
  const root = document.getElementById('kn');
  if (!root) return;
  const KL = window.__kl || { step() {}, done() {} }; // layar pembuka (splash)

  const $ = (id) => document.getElementById(id);
  const svg = $('knSvg'), panel = $('knPanel'), stageEl = $('knStage'), liveEl = $('knLive');
  const toastEl = $('knToast'), flashEl = $('knFlash'), notifEl = $('orderNotif'), phaseEl = $('phase');
  const battFill = $('knBattFill'), battTxt = $('knBattTxt'), coinsEl = $('knCoins'), tripsEl = $('knTrips'), coinsBox = $('knCoinsBox');
  const sndBtn = $('knSnd'), whoEl = $('knWho');

  const qs = new URLSearchParams(location.search);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FAST = qs.has('cepat') ? 0.25 : 1;
  const SP = FAST * (reduce ? 0.2 : 1); // skala waktu untuk gerak
  const SPT = FAST; // skala waktu untuk aturan main di browser (hitung mundur, lama isi daya)

  // ---------- waktu & tema ----------
  const clockNow = () => {
    const d = new Date();
    if (qs.has('jam')) d.setHours(Number(qs.get('jam')), Number(qs.get('menit') || 0));
    return d;
  };
  let PH = phaseAt(clockNow());

  // ---------- utilitas & kota ----------
  const easeInOut = eIO, easeOut = eO;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const city = createCity(svg, { phase: PH, reduce, SP });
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
  const fly = (car, to, o = {}) => city.drive(car, to, o);
  const route = (car, to, dest) => city.routeLine(car, to, dest);
  const kmBetween = (n1, n2) => city.routeLen(n1, n2) / KM;
  const needTo = (car, pad) => Math.round(kmBetween(car.node, pad.node) * DRAIN);
  const beside = (p) => W2S(p.a + 12, p.b - 12); // trotoar di samping titik jalan
  const escH = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  function applyPhase() {
    PH = phaseAt(clockNow());
    city.setPhase(PH);
    root.dataset.phase = PH.k;
    root.classList.toggle('kn-night', !!PH.dark);
    root.style.setProperty('--sky-a', PH.sky[0]);
    root.style.setProperty('--sky-b', PH.sky[1]);
    document.documentElement.setAttribute('data-theme', PH.dark ? 'dark' : 'light');
    const t = clockNow().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
    phaseEl.textContent = `${PH.ico} ${PH.n} · ${t}`;
  }
  applyPhase();
  setInterval(applyPhase, 30000);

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
  const cam = { x: W / 2, y: H / 2, z: 1 };
  let boost = 1, focus = null, vw = W, vh = H, scale = 1, sheetH = 0, narrow = false;
  function measure() {
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    scale = Math.max(r.width / W, r.height / H); // preserveAspectRatio slice
    vw = r.width / scale; vh = r.height / scale;
    narrow = r.width < 720;
    sheetH = narrow ? panel.getBoundingClientRect().height : 0;
  }
  measure();
  window.addEventListener('resize', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(panel);
  const TRAVEL = () => (narrow ? 1.15 : 1.45);
  function updateCamera(dt) {
    const tz = boost;
    let tx = W / 2, ty = H / 2;
    if (focus) {
      if (focus instanceof Taxi) { tx = focus.x; ty = focus.y - focus.z - 10; } else { tx = focus.x; ty = focus.y; }
      ty += sheetH / 2 / scale / cam.z; // di ponsel panel bawah menutupi sebagian layar
    }
    const k = reduce ? 1 : 1 - Math.pow(0.002, dt);
    cam.z += (tz - cam.z) * k; cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    const hw = Math.min(W / 2, vw / 2 / cam.z), hh = Math.min(H / 2, vh / 2 / cam.z);
    const cx = clamp(cam.x, hw, W - hw), cy = clamp(cam.y, hh, H - hh + sheetH / scale / cam.z);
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
  const st = { batt: clamp(num('baterai', 100), 0, 100), coins: 0, coinsShown: 0, trips: 0, busy: false, sound: lsGet('kl_sound') !== '0', online: false };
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
  function setSoundBtn() { sndBtn.textContent = st.sound ? '🔊' : '🔇'; sndBtn.setAttribute('aria-pressed', String(st.sound)); sndBtn.title = st.sound ? 'Suara nyala' : 'Suara mati'; }
  setSoundBtn();

  // ---------- sesi warga (login di modal, lihat warga.js) ----------
  const SESS_KEY = 'kl_sesi_v1';
  let sesi = null; // { token, username, tipe, gmv, rank, nomor }
  const readSesi = () => { try { const v = JSON.parse(lsGet(SESS_KEY) || 'null'); return v && /^[0-9a-f]{48}$/.test(v.token) ? v : null; } catch (e) { return null; } };
  const battKey = () => 'kl_batt_' + (sesi ? sesi.username : '');
  function saveBatt() { if (sesi) lsSet(battKey(), String(Math.round(st.batt))); }
  async function mainApi(body) {
    let r, d;
    try {
      r = await fetch('/api/main', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, token: sesi && sesi.token }) });
      d = await r.json().catch(() => ({ ok: false, error: 'Jawaban server tidak terbaca.' }));
    } catch (e) { return { ok: false, error: 'Gagal terhubung. Periksa koneksi.' }; }
    if (r.status === 401 && sesi) endSesi(d.error || 'Sesi berakhir. Masuk lagi untuk bermain.');
    return d;
  }
  function applyWarga(w, rank) {
    if (!sesi) return;
    sesi.tipe = w.tipe; sesi.gmv = w.gmv; sesi.rank = rank; sesi.nomor = w.nomor;
    st.trips = w.trips;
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
    sesi = null; whoEl.hidden = true;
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
    player.at(PADS[padKey(d.warga.pos)]);
    applyWarga(d.warga, d.rank);
    const temp = d.warga.tipe === 'sementara';
    const hello = info && info.baru
      ? `Selamat datang, <b>@${escH(sesi.username)}</b>! Taksimu menunggu di ${escH(PADS[padKey(d.warga.pos)].n)}.` + (temp ? ' Kamu <b>warga sementara</b> (3 hari). Follow @taksi.langit di Instagram supaya jadi warga tetap.' : ' Kamu <b>warga tetap</b>.')
      : `Selamat datang kembali, <b>@${escH(sesi.username)}</b>.`;
    idle(hello + ' Tekan <b>Mulai narik</b> untuk mencari penumpang.');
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
  const npcs = [new Taxi(true), new Taxi(true), new Taxi(true), new Taxi(true)];
  const npcCharger = new Taxi(true); npcCharger.show(false);
  let npcCable = null;
  let order = null, orderTimer = 0, autoTimer = 0, searchTimer = 0;
  async function ambient(tx) {
    const busyNow = () => [player.atKey, order && order.pickup, order && order.dest, ...npcs.map((n) => n !== tx && n.atKey)];
    tx.at(PADS[pick(STOPS.filter((k) => !busyNow().includes(k)))]);
    if (reduce) return;
    for (;;) {
      await new Promise((r) => setTimeout(r, rand(1800, 4200) * SPT));
      const k = pick(STOPS.filter((s2) => s2 !== tx.atKey && !busyNow().includes(s2)));
      await fly(tx, PADS[k]);
    }
  }
  npcs.forEach((n) => ambient(n));

  // ---------- panel ----------
  const MODE = () => (sesi ? `<span class="kn-mode">${sesi.tipe === 'sementara' ? 'Warga sementara ⏳' : 'Warga'} @${escH(sesi.username)}</span>` : '');
  const btn = (act, label, cls = 'btn-ghost', dis = false, extra = '') => `<button type="button" class="btn ${cls}" data-act="${act}"${dis ? ' disabled' : ''}${extra}>${label}</button>`;
  // Auto terima order: terbuka setelah 100 order selesai.
  const AUTO_MIN = 100;
  const autoKey = () => 'kl_auto_' + (sesi ? sesi.username : '');
  const autoUnlocked = () => !!sesi && st.trips >= AUTO_MIN;
  const autoOn = () => autoUnlocked() && lsGet(autoKey()) === '1';
  function autoHtml() {
    if (!sesi) return '';
    if (!autoUnlocked()) return `<div class="kn-auto lock">🔒 <span>Auto terima order terbuka setelah ${AUTO_MIN} order <b>(${st.trips}/${AUTO_MIN})</b></span><span class="kn-mini"><i style="width:${Math.min(100, st.trips)}%"></i></span></div>`;
    return `<label class="kn-auto"><input type="checkbox" data-act="auto"${autoOn() ? ' checked' : ''}> 🤖 <span>Auto terima order</span></label>`;
  }
  function gate(msg) {
    focus = null; boost = 1;
    setStage('', 0, 0, 'Masuk untuk bermain');
    panel.innerHTML = `<h3>Masuk untuk bermain</h3>
      <p>${msg || 'Login dengan username Instagram atau TikTok, lalu jadi driver taksi listrik keliling Jabodetabek. GMV-mu masuk Leaderboard GMV Taksi Langit.'}</p>
      <div class="kn-acts">${btn('login', '🔑 Masuk dengan Instagram / TikTok', 'btn-gold')}</div>`;
  }
  function idle(msg) {
    if (!sesi) return gate(msg);
    if (st.online && !st.busy && !order) return showSearching(msg);
    focus = player; boost = 1;
    const low = st.batt < 20;
    if (low) setStage('Isi daya', 1, 6, 'Baterai rendah: SPKLU menyala');
    else setStage('', 0, 0, '⚪ Offline');
    panel.innerHTML = `${MODE()}<h3>${low ? 'Baterai rendah' : 'Siap narik'}</h3>
      <p>${msg || (low ? 'Baterai di bawah 20%. Isi daya dulu di SPKLU sebelum mencari penumpang.' : 'Tekan <b>Mulai narik</b> untuk online dan mencari penumpang.')}</p>
      ${autoHtml()}
      <div class="kn-acts">${btn('online', '🟢 Mulai narik', low ? 'btn-ghost' : 'btn-gold')}${btn('charge', '⚡ Isi daya', low ? 'btn-gold' : 'btn-ghost', st.batt >= 100)}</div>`;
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
    st.online = true; askNotif(); sfx('klik');
    searchLoop();
  }
  function goOffline(msg) {
    st.online = false; clearTimeout(searchTimer); radar.style.display = 'none';
    if (!st.busy && !order) idle(msg || 'Kamu offline. Penumpang tidak akan mencarimu.');
  }
  function showSearching(msg) {
    focus = player; boost = 1;
    setStage('', 0, 0, '🟢 Online · mencari penumpang');
    const [x, y] = W2S(player.a, player.b);
    radar.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
    radar.style.display = '';
    panel.innerHTML = `${MODE()}<h3><span class="kn-live-dot"></span>Mencari penumpang…</h3>
      <p>${msg ? msg + ' ' : ''}Order bisa datang kapan saja. Kamu akan mendengar <b>“Taksi, Taksi, Taksi”</b>.</p>
      ${autoHtml()}
      <div class="kn-acts">${btn('offline', '⏸️ Berhenti narik')}${btn('charge', '⚡ Isi daya', 'btn-ghost', st.batt >= 100)}</div>`;
  }
  async function searchLoop() {
    clearTimeout(searchTimer);
    if (!st.online || st.busy || order || !sesi) return;
    showSearching();
    const d = await mainApi({ act: 'order' });
    if (!st.online || !sesi || st.busy || order) return;
    if (d.ok) { radar.style.display = 'none'; presentOrder(d.order); return; }
    if (d.code === 'tunggu') { searchTimer = setTimeout(searchLoop, Math.min(25000, (d.retryMs || 3000) + 150)); return; }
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
    notifEl.innerHTML = `<b>🚖 Taksi! Order masuk</b><span>${P1.i} ${escH(P1.n)} → ${P2.i} ${escH(P2.n)}</span><small>${o.km} km · ${o.pay} Koin Awan</small>`;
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
    if (srv.from !== player.atKey && PADS[srv.from]) player.at(PADS[srv.from]);
    const P1 = PADS[srv.pickup], P2 = PADS[srv.dest];
    const km1 = kmBetween(player.node, P1.node), km2 = kmBetween(P1.node, P2.node);
    order = { pickup: srv.pickup, dest: srv.dest, km: Math.round(km1 + km2), need1: Math.round(km1 * DRAIN), need2: Math.round(km2 * DRAIN), pay: srv.pay, id: srv.id };
    order.need = order.need1 + order.need2;
    order.pin = makePin(P1);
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
      <dt>Bayaran</dt><dd>${order.pay} Koin Awan</dd>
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
    boost = TRAVEL();
    bar = progress('Mengantar penumpang', `Tujuan: <b>${escH(P2.n)}</b>. Setiap 🌱 berarti 0 g asap knalpot.`);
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
    // 6. tiba (server mengonfirmasi; durasi minimum dijaga server)
    setStage('Jemput', 6, 7, 'Tiba');
    boost = 1.15; dust(player);
    const out = new Person(player.x + 6, player.y + 2);
    out.walkTo(player.x + 22, player.y + 8, 700).then(() => out.wave());
    let stars = 5, conf = null, confErr = '';
    panel.innerHTML = `${MODE()}<h3>Tiba di ${escH(P2.n)}</h3><p>Mengonfirmasi perjalanan ke Menara Kendali…</p>`;
    for (let i = 0; i < 30 && sesi; i++) {
      const d = await mainApi({ act: 'selesai', orderId: o.id });
      if (d.ok) { conf = d; stars = d.rating; break; }
      if (d.code === 'cepat') { await new Promise((r) => setTimeout(r, Math.min(15000, d.retryMs + 250))); continue; }
      confErr = d.error || 'Perjalanan tidak tercatat.'; break;
    }
    if (!sesi) { order = null; st.busy = false; out.fade(); gate('Sesi berakhir. Masuk lagi untuk bermain.'); return; }
    panel.innerHTML = `${MODE()}<h3>Tiba di ${escH(P2.n)}</h3><div class="kn-stars" aria-label="Rating ${stars} dari 5">${'<span>★</span>'.repeat(5)}</div><p>Penumpang memberi rating…</p>`;
    const spans = panel.querySelectorAll('.kn-stars span');
    if (conf) for (let i = 0; i < stars; i++) { await wait(260); spans[i].classList.add('on'); sfx('pop', 0.35); }
    await wait(300);
    if (conf) { await flyCoins(o.pay); applyWarga(conf.warga, conf.rank); window.dispatchEvent(new CustomEvent('kl-trip')); }
    else if (confErr) toast('⚠️ ' + confErr);
    saveBatt();
    await wait(400);
    // 7. ringkasan
    setStage('Jemput', 7, 7, 'Ringkasan');
    boost = 1;
    const unlockedNow = conf && conf.warga.trips === AUTO_MIN;
    const tip = confErr ? '<span class="kn-bad">' + escH(confErr) + '</span>'
      : unlockedNow ? '🎉 100 order selesai! <b>Auto terima order</b> sekarang terbuka.'
      : st.batt < 20 ? 'Baterai di bawah 20%. Mampir SPKLU dulu sebelum mencari penumpang lagi.'
      : sesi.tipe === 'tetap' ? 'GMV-mu tercatat di Leaderboard GMV Taksi Langit.' : 'GMV-mu masuk leaderboard, tapi hilang setelah 3 hari. Follow @taksi.langit supaya jadi warga tetap.';
    const goOn = st.online && st.batt >= 20 && !confErr;
    panel.innerHTML = `${MODE()}<h3>Perjalanan selesai</h3>
      <div class="kn-stars on-all">${'<span class="on">★</span>'.repeat(conf ? stars : 0)}${'<span>★</span>'.repeat(5 - (conf ? stars : 0))}</div>
      <ul class="kn-sum"><li>🪙 +${conf ? o.pay : 0} Koin Awan</li>${conf ? `<li>📈 GMV total ${Number(conf.warga.gmv).toLocaleString('id-ID')} · ${conf.rank ? 'peringkat #' + conf.rank : '-'}${conf.warga.tipe === 'sementara' ? ' ⏳' : ''}</li>` : ''}<li>🔋 −${o.need}% baterai (${o.km} km)</li><li>🌱 0 g asap knalpot</li></ul>
      <p class="kn-note">${tip}</p>
      ${goOn ? '<p class="kn-next">🟢 Mencari order berikutnya…</p>' : ''}
      <div class="kn-acts">${goOn ? btn('offline', '⏸️ Berhenti narik') : btn('online', '🟢 Mulai narik', st.batt < 20 ? 'btn-ghost' : 'btn-gold')}${btn('charge', '⚡ Isi daya', st.batt < 20 ? 'btn-gold' : 'btn-ghost', st.batt >= 100)}</div>`;
    setTimeout(() => out.fade(), 1500 * SP);
    order = null; st.busy = false;
    if (st.online && st.batt < 20) { st.online = false; setStage('Isi daya', 1, 6, 'Baterai rendah: SPKLU menyala'); }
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
    sun: { n: 'Surya Gratis', ico: '☀️', kw: 'panel surya', spp: 0.16, color: '#ffce00', rate: 7, speed: 0.45, size: 2.6, skip: true, day: true },
    petir: { n: 'Ultra Petir', ico: '🌩️', kw: 'DC 350 kW · event Badai', spp: 0.008 }
  };
  const SKIP_COST = SKIP0;
  for (const k in CH) CH[k].cost = CHARGE[k].cost; // biaya sama dengan server
  const chargeMs = (k, b) => Math.max(600, (100 - b) * CH[k].spp * 1000);
  const fmtDtk = (ms) => (ms < 10000 ? (ms / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) : Math.round(ms / 1000)) + ' dtk';
  let resumeOnline = false;
  function chargeMenu() {
    if (!sesi) return openLogin();
    if (st.busy) return;
    clearTimeout(orderTimer); clearTimeout(autoTimer); hideNotif();
    if (order) { if (order.id) mainApi({ act: 'batal', orderId: order.id }); clearOrderVisuals(); order = null; }
    resumeOnline = resumeOnline || st.online;
    st.online = false; clearTimeout(searchTimer); radar.style.display = 'none';
    focus = PADS.spklu; boost = 1.08;
    setStage('Isi daya', 2, 6, 'Pilih jenis pengisian');
    const need = player.atKey === 'spklu' ? 0 : needTo(player, PADS.spklu);
    const arrive = Math.max(0, st.batt - need);
    const rows = Object.keys(CH).map((k) => {
      const c = CH[k];
      const dis = (c.day && !PH.sunlit) ? `${PH.n.toLowerCase()}: panel surya tidak menyala` : st.coins < c.cost ? `koin kurang (${c.cost})` : '';
      return `<button type="button" class="btn btn-ghost kn-opt" data-act="go" data-v="${k}"${dis ? ' disabled' : ''}><span>${c.ico} ${c.n}<small class="kw">${c.kw}</small></span><small>${dis || (c.cost ? c.cost + ' koin' : 'gratis') + ' · ≈ ' + fmtDtk(chargeMs(k, arrive) * SPT)}</small></button>`;
    }).join('');
    panel.innerHTML = `${MODE()}<h3>Isi daya di SPKLU Langit</h3>
      <p>${need > st.batt ? `<span class="kn-bad">Baterai tidak cukup untuk sampai ke SPKLU (butuh ${need}%). Derek Awan akan menjemput, biaya 10 koin.</span>` : `Perjalanan ke SPKLU memakai ±${need}% baterai. Lama mengisi tergantung kecepatan charger.`}</p>
      <div class="kn-acts">${rows}${btn('cancel', 'Batal')}</div>`;
  }
  async function startCharge(type) {
    if (st.busy || !sesi) return;
    st.busy = true; sfx('klik');
    const T = CH[type], target = PADS.spklu;
    focus = player; boost = TRAVEL();
    let srvLast = null;
    progress('Menghubungi SPKLU…', 'Memesan slot pengisian.');
    const needD = player.atKey !== 'spklu' && needTo(player, target) > st.batt;
    if (needD) { const d = await mainApi({ act: 'derek' }); if (!d.ok) { st.busy = false; if (sesi) idle('<span class="kn-bad">' + escH(d.error) + '</span>'); return; } srvLast = d; }
    const d = await mainApi({ act: 'isi', type });
    if (!d.ok) { st.busy = false; if (srvLast) applyWarga(srvLast.warga, srvLast.rank); if (sesi) idle('<span class="kn-bad">' + escH(d.error) + '</span>'); return; }
    srvLast = d;
    if (player.atKey !== 'spklu') {
      const need = needTo(player, target);
      if (need > st.batt) {
        await derek(target);
      } else {
        const queue = qs.has('antre') ? qs.get('antre') === '1' : Math.random() < 0.5;
        if (queue) npcAtCharger();
        setStage('Isi daya', 2, 6, 'Menuju SPKLU');
        progress('Menuju SPKLU', queue ? 'SPKLU sedang dipakai taksi lain.' : 'Parkir di depan tiang pengisian.');
        const dst = queue ? PADS.antre : target;
        const r = route(player, dst); await r.grow(); sfx('whoosh');
        const b0 = st.batt;
        await fly(player, dst, { onStep: (t) => { st.batt = Math.max(0, b0 - need * t); hud(); r.consume(t); } });
        r.remove();
        if (queue) {
          setStage('Isi daya', 3, 6, 'Antre');
          progress('Antre di SPKLU', 'Satu taksi sedang mengisi daya. Kamu di urutan pertama.');
          player.tag('Antrean 1'); toast('⏳ SPKLU sedang dipakai, antre dulu');
          await waitT(2600);
          await npcLeave();
          player.tag('');
          await fly(player, target);
        }
      }
    }
    player.atKey = 'spklu';
    // 4. parkir & colok
    setStage('Isi daya', 4, 6, 'Parkir & colok');
    boost = 1.2; focus = player;
    const plug = [player.x - 6, player.y - 8];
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
    await tween(500, (t) => { player.z = Math.sin(Math.PI * t) * 6; player.draw(); });
    boost = 1;
    st.busy = false;
    saveBatt();
    if (srvLast && sesi) applyWarga(srvLast.warga, srvLast.rank);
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
          [-8, 0, 8].forEach((dx) => el('line', { x1: PH.sun[0], y1: PH.sun[1], x2: PANEL[0] + dx, y2: PANEL[1], class: 'kn-ray' }, rays));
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
    progress('Derek Awan', 'Baterai tidak cukup untuk sampai ke SPKLU. Balon Derek Awan mengangkat taksimu ke sana (−10 koin).');
    toast('🎈 Derek Awan menjemput (−10 koin)');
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

  // ---------- aksi tombol ----------
  const actions = {
    login: openLogin,
    online: goOnline,
    offline: () => goOffline(),
    accept: acceptOrder,
    decline: () => declineOrder(false),
    toCharge: () => { clearTimeout(orderTimer); clearTimeout(autoTimer); hideNotif(); if (order && order.id) mainApi({ act: 'batal', orderId: order.id }); clearOrderVisuals(); order = null; chargeMenu(); },
    charge: chargeMenu,
    go: (v) => startCharge(v),
    cancel: () => { if (resumeOnline) { resumeOnline = false; st.online = true; searchLoop(); } else idle(); },
    auto: (v, elx) => { lsSet(autoKey(), elx.checked ? '1' : '0'); toast(elx.checked ? '🤖 Auto terima order nyala' : 'Auto terima order mati'); },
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
    updateCamera(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  hud();
  KL.step(88, 'Menghubungi Menara Kendali…');
  startSesi().then((ok) => {
    KL.done();
    if (!ok && !readSesi()) setTimeout(openLogin, 900); // langsung tawarkan login setelah kota tampil
  });
  root.classList.add('kn-ready');
})();

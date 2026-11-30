// Kota Langit Live: layar siaran TikTok LIVE (mode Mobile Gaming / berbagi layar di ponsel host).
// Event (komentar, like, gift, penonton masuk) dibaca langsung dari EulerStream memakai token sementara dari /api/live.
// Taksi siaran terpisah dari akun pemain: gift tidak pernah menambah Koin Awan atau peringkat siapa pun.
import { createCity, phaseAtMin } from '/kota-langit/kota.js?v=105';
import { PLACES, STOPS, ISL, gameClock, weatherAt, DRAIN, KM } from '/kota-langit/peta.js?v=105';
import { isClean } from '/kota-langit/live/saring.js?v=1';

const $ = (id) => document.getElementById(id);
const qs = new URLSearchParams(location.search);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const escH = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

// ---------- aturan (bisa disesuaikan setelah uji siaran) ----------
const ATUR = {
  likeBooster: 100, boosterMs: 30000, voteMs: 9000, maxQueue: 20, maxShow: 8,
  joinCooldown: 10 * 60000, chatCooldown: 60000, giftMid: 100, giftBig: 1000, bigGap: 5 * 60000, escortMs: 2 * 60000,
  slowNormal: 0.35, slowBoost: 0.15
};

// ---------- gaya kota: dipinjam dari halaman Kota Langit supaya tampilan sama ----------
async function pinjamGaya() {
  try {
    const html = await (await fetch('/kota-langit/', { cache: 'no-store' })).text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const css = [...doc.querySelectorAll('style')].map((s) => s.textContent).join('\n');
    const st = document.createElement('style'); st.textContent = css;
    document.head.prepend(st);
    for (const l of doc.querySelectorAll('link[rel="stylesheet"]')) { const n = document.createElement('link'); n.rel = 'stylesheet'; n.href = l.href; document.head.prepend(n); }
  } catch (e) {}
}

// ---------- tujuan dari komentar ----------
const UMUM = new Set(['stasiun', 'kota', 'jalan', 'taman', 'pasar', 'rumah', 'sakit', 'umum', 'spklu', 'terminal', 'mall', 'plaza', 'antrean', 'pool', 'depot', 'bandara', 'the', 'and', 'raya', 'baru', 'barat', 'timur', 'utara', 'selatan', 'pusat']);
const KATA = new Map(); // kata -> [kunci tempat]
const tambahKata = (w, k) => { w = w.toLowerCase(); if (w.length < 3 || UMUM.has(w)) return; if (!KATA.has(w)) KATA.set(w, []); KATA.get(w).push(k); };
const pecah = (s) => String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
for (const k of STOPS) { const p = PLACES[k]; if (!p) continue; pecah(p.n).forEach((w) => tambahKata(w, k)); const i = ISL[p.isl]; if (i) pecah(i.n).forEach((w) => tambahKata(w, k)); }
const TERMINAL = ['t1', 't2', 't3'].filter((k) => STOPS.includes(k));
function tujuanDari(text) {
  const t = String(text || '').toLowerCase().trim();
  if (/^!?bandara\b|soetta|soekarno|cengkareng/.test(t)) return pick(TERMINAL.length ? TERMINAL : STOPS);
  if (/^!naik\b/.test(t)) return pick(STOPS);
  for (const w of pecah(t)) if (KATA.has(w)) return pick(KATA.get(w));
  return null;
}

// ---------- kota & kamera ----------
const app = $('app'), svg = $('knSvg');
let city, PADS, taxi, cam = { x: 0, y: 0, z: 1 };
const gNow = () => gameClock(Date.now());
function initCity() {
  const PH = phaseAtMin(gNow().minutes);
  city = createCity(svg, { phase: PH, weather: weatherAt(Date.now()), reduce: false, SP: 1, hemat: false, raster: false });
  PADS = city.PADS;
  svg.setAttribute('width', city.W); svg.setAttribute('height', city.H);
  svg.style.width = city.W + 'px'; svg.style.height = city.H + 'px';
  taxi = new city.Car(false);
  taxi.at(PADS.residence || PADS[STOPS[0]]);
  cam = { x: taxi.x, y: taxi.y, z: 1 };
  setInterval(() => { const ph = phaseAtMin(gNow().minutes); city.setPhase && city.setPhase(ph); const wx = weatherAt(Date.now()); city.setWeather && city.setWeather(wx); hujan = wx.k === 'hujan' || wx.k === 'badai'; malam = !!ph.dark; }, 20000);
  const loop = () => {
    const vw = app.clientWidth, vh = app.clientHeight;
    const z = Math.max(0.6, Math.min(2.2, vw / 520));
    const tx = taxi.x, ty = taxi.y - taxi.z - 10 + 40 / z;
    cam.x += (tx - cam.x) * 0.08; cam.y += (ty - cam.y) * 0.08; cam.z += (z - cam.z) * 0.08;
    svg.style.transform = `translate3d(${(vw / 2 - cam.x * cam.z).toFixed(1)}px,${(vh / 2 - cam.y * cam.z).toFixed(1)}px,0) scale(${cam.z.toFixed(4)})`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
let hujan = false, malam = false;

// ---------- status siaran ----------
let batt = 100, likes = 0, boostUntil = 0, escortUntil = 0, lastBig = 0, sedang = null;
const antre = []; // { u, dest, vip }
const terakhir = new Map(); // username -> waktu terakhir masuk antrean
const bigQ = [];
let vote = null;

function setStat(t, on) { $('lvStat').textContent = t; $('lvDot').classList.toggle('on', !!on); }
function chat(html, cls = '') {
  const box = $('lvChat'), p = document.createElement('p');
  if (cls) p.className = cls; p.innerHTML = html; box.appendChild(p);
  while (box.children.length > 6) box.firstChild.remove();
}
let bannerT = 0;
function banner(html, cls = '', ms = 5000) {
  document.querySelectorAll('.lv-banner').forEach((b) => b.remove());
  const b = document.createElement('div'); b.className = 'lv-banner ' + cls; b.innerHTML = html; app.appendChild(b);
  clearTimeout(bannerT); bannerT = setTimeout(() => b.remove(), ms);
}
function renderQ() {
  const vip = antre.filter((x) => x.vip), biasa = antre.filter((x) => !x.vip);
  $('lvQ').innerHTML = [...vip, ...biasa].slice(0, ATUR.maxShow).map((x) => `<li class="${x.vip ? 'vip' : ''}">${x.vip ? '⭐ ' : ''}@${escH(x.u)} → ${escH((PLACES[x.dest] || {}).n || '')}</li>`).join('') || '<li style="list-style:none;opacity:.7">Ketik !naik untuk ikut</li>';
  $('lvNow').textContent = sedang ? `🚕 ${sedang}` : 'Menunggu penumpang…';
}
function renderBars() {
  const bb = $('lvBatt'); bb.querySelector('span').textContent = Math.round(batt) + '%'; bb.querySelector('i').style.width = batt + '%'; bb.classList.toggle('low', batt < 20);
  const now = Date.now(), on = now < boostUntil, bo = $('lvBoost');
  bo.querySelector('span').textContent = on ? `AKTIF ${Math.ceil((boostUntil - now) / 1000)} dtk` : `${likes}/${ATUR.likeBooster} like`;
  bo.querySelector('i').style.width = (on ? 100 : Math.min(100, (likes / ATUR.likeBooster) * 100)) + '%';
}
setInterval(renderBars, 500);

function masukAntre(u, dest, vip) {
  const ada = antre.find((x) => x.u === u);
  if (ada) { if (vip) ada.vip = true; if (dest) ada.dest = dest; renderQ(); return true; }
  if (antre.length >= ATUR.maxQueue && !vip) return false;
  antre.push({ u, dest: dest || pick(STOPS), vip: !!vip });
  terakhir.set(u, Date.now()); renderQ(); return true;
}

// ---------- event dari TikTok ----------
const namaDari = (user) => { const u = String((user && (user.displayId || user.uniqueId || user.nickname)) || '').replace(/^@/, '').slice(0, 24); return u && isClean(u) ? u : ''; };
function onChat(d) {
  const u = namaDari(d.user), text = String(d.content || d.comment || '').slice(0, 120);
  if (!u || !text) return;
  if (!isClean(text.replace(/\s+/g, ''))) return;
  if (vote && !vote.sudah.has(u)) {
    const t = text.trim().toLowerCase();
    if (t === '1' || t === '2' || (vote.cuci && t === 'cuci')) { vote.sudah.add(u); vote.n[t]++; renderVote(); }
  }
  chat(`<b>@${escH(u)}</b> ${escH(text)}`);
  const dest = tujuanDari(text);
  if (dest && Date.now() - (terakhir.get(u) || 0) > ATUR.chatCooldown) { if (masukAntre(u, dest, false)) chat(`🙋 <b>@${escH(u)}</b> menunggu di lobi → ${escH(PLACES[dest].n)}`, 'join'); }
}
function onJoin(d) {
  const u = namaDari(d.user); if (!u) return;
  chat(`👋 <b>@${escH(u)}</b> masuk ke Kota Langit`, 'join');
  if (Date.now() - (terakhir.get(u) || 0) > ATUR.joinCooldown && antre.filter((x) => !x.vip).length < ATUR.maxShow) masukAntre(u, null, false);
}
function onLike(d) {
  const n = Math.max(1, Number(d.count || d.likeCount || 1));
  if (Date.now() < boostUntil) return;
  likes += n;
  if (likes >= ATUR.likeBooster) { likes = 0; boostUntil = Date.now() + ATUR.boosterMs; banner('⚡ BOOSTER AKTIF!<small>Lampu hijau sepanjang jalan, taksi melaju lebih cepat</small>', 'lite', 3500); }
}
function onGift(d) {
  const g = d.gift || d.giftDetails || {}, u = namaDari(d.user) || 'penonton';
  const combo = !!(g.combo || g.type === 1);
  if (combo && d.repeatEnd !== undefined && !Number(d.repeatEnd) && d.repeatEnd !== true) return; // tunggu kombo selesai
  const total = Number(g.diamondCount || d.diamondCount || 0) * Math.max(1, Number(d.repeatCount || 1));
  const nama = escH(String(g.name || d.giftName || 'gift').slice(0, 30));
  chat(`🎁 <b>@${escH(u)}</b> mengirim ${nama}${d.repeatCount > 1 ? ' ×' + Number(d.repeatCount) : ''}`, 'gift');
  if (total >= ATUR.giftBig) { bigQ.push(u); jalankanBig(); return; }
  if (total >= ATUR.giftMid) {
    if (batt < 60) { batt = 100; banner(`🔌 FAST CHARGING INSTAN<small>dari @${escH(u)} · baterai 100%</small>`, 'mid'); }
    else { escortUntil = Date.now() + ATUR.escortMs; banner(`🛣️ ESCORT TOL BEBAS HAMBATAN<small>2 menit dari @${escH(u)}</small>`, 'mid'); }
    masukAntre(u, null, true); return;
  }
  const efek = hujan ? `🧽 Cuci mobil instan` : malam ? `☕ Kopi untuk sopir shift malam` : `💛 Koin tips untuk sopir`;
  banner(`${efek}<small>terima kasih @${escH(u)} · kamu masuk antrean VIP</small>`, 'lite', 3500);
  masukAntre(u, null, true);
}
async function jalankanBig() {
  if (!bigQ.length || Date.now() - lastBig < ATUR.bigGap) { if (bigQ.length) setTimeout(jalankanBig, ATUR.bigGap - (Date.now() - lastBig) + 500); return; }
  const u = bigQ.shift(); lastBig = Date.now();
  banner(`👑 ORDERAN SULTAN<br>BANDARA – BANDUNG<small>persembahan @${escH(u)} · bonus besar untuk sopir!</small>`, '', 9000);
  const jauh = STOPS.filter((k) => PADS[k]).sort((a, b) => (Math.abs(PADS[b].a - (PADS.t3 || PADS[b]).a) + Math.abs(PADS[b].b - (PADS.t3 || PADS[b]).b)) - (Math.abs(PADS[a].a - (PADS.t3 || PADS[a]).a) + Math.abs(PADS[a].b - (PADS.t3 || PADS[a]).b)))[0];
  antre.unshift({ u, dest: jauh, vip: true, from: TERMINAL[2] || TERMINAL[0], sultan: true }); renderQ();
  if (city.setAwanNama) try { city.setAwanNama([{ nama: '@' + u }]); } catch (e) {}
  if (bigQ.length) setTimeout(jalankanBig, ATUR.bigGap + 500);
}
function handle(raw) {
  let d = raw;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { return; } }
  const list = Array.isArray(d && d.messages) ? d.messages : Array.isArray(d) ? d : [d];
  for (const m of list) {
    if (!m) continue;
    const type = String(m.type || m.method || m.event || ''), data = m.data || m.message || m;
    if (/Chat/i.test(type)) onChat(data);
    else if (/Gift/i.test(type)) onGift(data);
    else if (/Like/i.test(type)) onLike(data);
    else if (/Member/i.test(type)) onJoin(data);
    else if (/RoomUser/i.test(type) && (data.viewerCount || data.total)) setStat('👀 ' + Number(data.viewerCount || data.total).toLocaleString('id-ID') + ' penonton', true);
  }
}

// ---------- voting rute ----------
function renderVote() {
  let v = document.querySelector('.lv-vote');
  if (!vote) { if (v) v.remove(); return; }
  if (!v) { v = document.createElement('div'); v.className = 'lv-vote'; app.appendChild(v); }
  const s = Math.max(0, Math.ceil((vote.until - Date.now()) / 1000));
  v.innerHTML = `<h4>🗳️ Pilih rute · ${s} dtk</h4><div><span>Ketik <b>1</b>${vote.n['1']} · Tol</span><span>Ketik <b>2</b>${vote.n['2']} · Dalam kota</span>${vote.cuci ? `<span>Ketik <b>CUCI</b>${vote.n.cuci} · Cuci</span>` : ''}</div>`;
}
async function voting() {
  vote = { until: Date.now() + ATUR.voteMs, n: { 1: 0, 2: 0, cuci: 0 }, sudah: new Set(), cuci: hujan };
  const t = setInterval(renderVote, 500); renderVote();
  await sleep(ATUR.voteMs); clearInterval(t);
  const r = vote; vote = null; renderVote();
  if (r.cuci && r.n.cuci > r.n['1'] && r.n.cuci > r.n['2']) banner('🧽 Penonton memilih CUCI<small>mobil bersih lagi sebelum jalan</small>', 'lite', 3000);
  return r.n['2'] > r.n['1'] ? false : true; // seri / tanpa suara: lewat tol
}

// ---------- jalannya taksi siaran ----------
const slowNow = () => (Date.now() < boostUntil || Date.now() < escortUntil ? ATUR.slowBoost : ATUR.slowNormal);
async function jalan(k, tol) {
  const P = PADS[k]; if (!P || taxi.atKey === k) return;
  const r = city.routeOf ? city.routeOf(taxi.node, P.node, tol) : null;
  await city.drive(taxi, P, { tol: Date.now() < escortUntil ? true : tol, slow: slowNow() });
  if (r && r.len) batt = Math.max(0, batt - (r.len / KM) * DRAIN);
}
async function isiDaya() {
  sedang = 'Mengisi daya di SPKLU'; renderQ();
  const k = PADS.spklu ? 'spklu' : STOPS[0];
  await jalan(k, true);
  for (let i = 0; i < 20 && batt < 100; i++) { batt = Math.min(100, batt + 5); await sleep(250); }
  batt = 100;
}
async function mesin() {
  for (;;) {
    try {
      if (batt < 20) await isiDaya();
      if (!antre.length) { sedang = null; renderQ(); taxi.balloon(''); await sleep(1000); continue; }
      const i = antre.findIndex((x) => x.vip), p = antre.splice(i >= 0 ? i : 0, 1)[0];
      const lobi = p.from || STOPS.filter((k) => PADS[k]).sort((a, b) => (Math.abs(PADS[a].a - taxi.a) + Math.abs(PADS[a].b - taxi.b)) - (Math.abs(PADS[b].a - taxi.a) + Math.abs(PADS[b].b - taxi.b))).find((k) => /🛍️|🚉|🏬/.test(PLACES[k].i || '')) || pick(STOPS);
      sedang = `Menjemput @${p.u} di ${PLACES[lobi].n}`; renderQ();
      taxi.balloon('Menjemput @' + p.u);
      await jalan(lobi, true);
      const tol = await voting();
      sedang = `@${p.u} → ${PLACES[p.dest].n}`; renderQ();
      taxi.balloon('@' + p.u + ' → ' + PLACES[p.dest].n);
      await jalan(p.dest, tol);
      chat(`✅ <b>@${escH(p.u)}</b> sampai di ${escH(PLACES[p.dest].n)}${p.sultan ? ' · 👑 orderan sultan selesai!' : ''}`, 'join');
      taxi.balloon('');
    } catch (e) { await sleep(1500); }
  }
}

// ---------- sambungan ----------
const TUTUP = { 4400: 'Pengaturan sambungan tidak valid.', 4401: 'Token ditolak EulerStream.', 4403: 'Token tidak berlaku untuk akun ini.', 4404: 'Akun belum LIVE. Mulai LIVE di TikTok, sambungan dicoba ulang otomatis.', 4429: 'Terlalu sering menyambung, menunggu sebentar.', 4005: 'Siaran TikTok berakhir.', 4555: 'Sambungan mencapai batas 8 jam, menyambung ulang.' };
async function sambung(pin) {
  setStat('menyambung…', false);
  let d;
  try { d = await (await fetch('/api/live', { method: 'POST', headers: { 'X-Live-Pin': pin } })).json(); } catch (e) { d = { ok: false, error: 'Tidak ada koneksi internet.' }; }
  if (!d.ok) { $('lvErr').textContent = d.error || 'Gagal.'; $('lvSetup').hidden = false; setStat('belum tersambung', false); return; }
  ls.set('kl_live_pin', pin); $('lvSetup').hidden = true;
  const ws = new WebSocket(`wss://ws.eulerstream.com?uniqueId=${encodeURIComponent(d.uniqueId)}&jwtKey=${encodeURIComponent(d.token)}`);
  ws.onopen = () => setStat('tersambung · @' + d.uniqueId, true);
  ws.onmessage = async (e) => { const t = typeof e.data === 'string' ? e.data : e.data && e.data.text ? await e.data.text() : ''; if (t) handle(t); };
  ws.onclose = (e) => {
    setStat(TUTUP[e.code] || 'sambungan terputus, mencoba lagi…', false);
    if ([4400, 4401, 4403].includes(e.code)) { $('lvErr').textContent = TUTUP[e.code]; $('lvSetup').hidden = false; return; }
    setTimeout(() => sambung(pin), e.code === 4404 ? 15000 : e.code === 4429 ? 30000 : 5000);
  };
}
function demo() {
  $('lvSetup').hidden = true; setStat('MODE DEMO', true);
  const nama = ['rina_bsd', 'budi.bekasi', 'sari_pik', 'andi.depok', 'dewi.tangsel', 'joko_bogor', 'mega.ojol', 'tono.cawang'];
  const kom = ['!naik', 'BSD', 'Bekasi', 'PIK', '!bandara', 'Depok', 'mantap bang', '1', '2', 'Bogor'];
  setInterval(() => {
    const r = Math.random(), user = { displayId: pick(nama) };
    if (r < 0.45) handle({ type: 'WebcastChatMessage', data: { user, content: pick(kom) } });
    else if (r < 0.75) handle({ type: 'WebcastLikeMessage', data: { user, count: 5 + Math.floor(Math.random() * 15) } });
    else if (r < 0.85) handle({ type: 'WebcastMemberMessage', data: { user } });
    else if (r < 0.96) handle({ type: 'WebcastGiftMessage', data: { user, repeatEnd: 1, repeatCount: 1, gift: { name: 'Rose', diamondCount: 1 } } });
    else handle({ type: 'WebcastGiftMessage', data: { user, repeatEnd: 1, repeatCount: 1, gift: { name: Math.random() < 0.8 ? 'Topi' : 'Singa', diamondCount: Math.random() < 0.8 ? 199 : 29999 } } });
  }, 1600);
}

// ---------- mulai ----------
(async () => {
  await pinjamGaya();
  initCity(); renderQ(); renderBars(); mesin();
  try { if (navigator.wakeLock) await navigator.wakeLock.request('screen'); } catch (e) {}
  $('lvForm').addEventListener('submit', (e) => { e.preventDefault(); $('lvErr').textContent = ''; sambung($('lvPin').value.trim()); });
  $('lvDemo').addEventListener('click', demo);
  if (qs.has('demo')) demo();
  else if (ls.get('kl_live_pin')) sambung(ls.get('kl_live_pin'));
  else $('lvSetup').hidden = false;
})();

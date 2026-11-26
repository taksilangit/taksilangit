// Pembuat Reel harian @kota.taksilangit.
// Merekam Kota Langit yang sedang berjalan di taksilangit.my.id (mode promo), menambah teks, suara AI
// (ElevenLabs, suara dari video-kit/suara.json), efek suara, lalu menyusun video 1080x1920.
//
//   node tools/reel/buat-reel.mjs [--slot pagi|siang|malam] [--tema <tema>] [--idx N] [--base URL] [--out DIR] [--tanggal YYYY-MM-DD] [--tanpa-suara]
// Tema & isi per slot mengikuti tools/reel/rotasi.mjs (3 Reel per hari).
//
// Hasil di DIR (bawaan tools/reel/out/<tanggal>): reel.mp4, meta.json (tema, caption, durasi, thumb_offset).
// Semua permintaan HTTP memakai curl supaya mengikuti proxy lingkungan (kunci API disuntikkan proxy).
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ISL, WEATHER, weatherAt, gameClock, PLACES, POI, DEPOTS } from '../../kota-langit/peta.js';
import { SEHARI, PENUMPANG, HOROR, FITUR } from './cerita.mjs';
import { rencana, slotDariJam, KAWASAN, POI_KEYS, DEPOT_KEYS, NAMA_TEMA } from './rotasi.mjs';
import { EVENT, eventAktif, AJAK_KOIN } from '../../kota-langit/progres.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const has = (k) => process.argv.includes('--' + k);
const BASE = arg('base', 'https://taksilangit.my.id');
const TGL = arg('tanggal', new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
const OUT = path.resolve(arg('out', path.join(ROOT, 'tools/reel/out', TGL)));
const FPS = 30, X = 0.35;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const sh = (cmd, args, opt = {}) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20, ...opt });
const getJson = (u) => { try { return JSON.parse(sh('curl', ['-sS', '--max-time', '20', u]).toString()); } catch (e) { return null; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const durOf = (f) => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// ---------- data kota ----------
const now = Date.now();
const kota = getJson(BASE + '/api/kota') || { cars: [] };
const dukung = getJson(BASE + '/api/dukung') || { awan: [] };
const lb = getJson(BASE + '/api/main?lb=7') || { rows: [] };
const g = gameClock(now), wx = weatherAt(now);
const hariKe = Math.floor((Date.parse(TGL) - Date.UTC(2026, 10, 26)) / 86400000); // 0 = hari pertama akun
const seed = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; }; };
const rnd = seed('kota-' + TGL);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const islands = Object.values(ISL).filter((i) => i.k !== 'LR');
const ctr = (i) => [i.a0 + i.sa / 2, i.b0 + i.sb / 2];
const awanNama = (dukung.awan || []).map((a) => a.n).slice(0, 5);
const juara = (lb.rows || [])[0];
const nDriver = (kota.cars || []).length;

// tiga Reel per hari: slot pagi, siang, malam (bawaan dari jam WIB saat dijalankan)
const SLOT = arg('slot', slotDariJam(new Date(Date.now() + 7 * 3600000).getUTCHours()));
const RC = rencana(TGL, SLOT);
let tema = arg('tema', RC.tema);
if (tema === 'awan' && !awanNama.length) tema = 'laporan'; // belum ada pendukung: ganti laporan
const IDX = Number(arg('idx', RC.idx));
const mod = (n, m) => ((n % m) + m) % m;
const BANK = { sehari: SEHARI, penumpang: PENUMPANG, horor: HOROR, fitur: FITUR };
const cerita = BANK[tema] ? BANK[tema][mod(IDX, BANK[tema].length)] : null;
const JUDUL = tema === RC.tema && IDX === RC.idx ? RC.judul : (cerita ? NAMA_TEMA[tema] + ': ' + cerita.judul : NAMA_TEMA[tema] || tema);
// kamera menuju sebuah tempat (kunci PLACES), sedikit bergeser & mendekat
const camAt = (k, z0 = 1.35, z1 = 1.6) => { const p = PLACES[k]; return [[p.a - 30, p.b - 20, z0], [p.a + 8, p.b + 6, z1]]; };
const bersih = (n) => String(n).replace('·', 'dan');
const angka = (n) => Number(n).toLocaleString('id-ID');
const tanpaAt = (s) => String(s || '').replace(/^@/, '');
const WIDE = [390, 370, 0.66]; // seluruh kota memenuhi layar 9:16
const TERANG = 10; // jam untuk adegan pendukung supaya jelas terlihat

// Setiap adegan: { jam, cuaca, cam: [[a,b,z] awal, [a,b,z] akhir], lab, l1, l2, sub, vo, min }
function naskah() {
  const jamSekarang = g.h, cuacaK = wx.k;
  const isl = [...islands].sort(() => rnd() - 0.5);
  const S = [];
  if (tema === 'perkenalan') {
    // Reel pertama akun: perkenalan + ajakan. Tidak masuk giliran harian (jalankan dengan --tema perkenalan).
    return [
      { jam: 10, cuaca: 'cerah', cam: [[390, 370, 0.62], [390, 370, 0.78]], lab: 'KENALAN YUK', l1: 'Ini Kota Langit', l2: 'Jabodetabek di atas awan', sub: '22 kawasan · 130+ tempat', vo: 'Kenalan yuk, ini Kota Langit. Jabodetabek yang melayang di atas awan.', min: 4.4 },
      { jam: 9, cuaca: 'cerah', cam: [[-20, 250, 1.05], [60, 300, 1.2]], lab: 'JADI DRIVER', l1: 'Taksi listrik', l2: 'jemput & antar penumpang', sub: 'Dari Bandara Soekarno-Hatta sampai Bogor', vo: 'Di sini kamu jadi driver taksi listrik. Jemput penumpang dan antar ke seluruh kota.', min: 4.4 },
      { jam: 15, cuaca: 'cerah', cam: [[620, 180, 1.2], [520, 200, 1.25]], lab: 'JALAN TOL & SPKLU', l1: 'Lewat tol,', l2: 'isi daya, servis', sub: 'Tol Dalam Kota, JORR, sampai JORR 2', vo: 'Lewat tol, isi daya di SPKLU, dan rawat taksimu di bengkel.', min: 4.2 },
      { jam: 21, cuaca: 'hujan', cam: [[330, 300, 1.25], [380, 340, 1.35]], lab: 'HIDUP BERSAMA', l1: 'Siang, malam,', l2: 'sampai badai', sub: 'Jam & cuaca sama untuk semua pemain', vo: 'Siang, malam, sampai badai, semuanya berjalan langsung bersama pemain lain.', min: 4.2 },
      { jam: 17, cuaca: 'cerah', cam: [[600, 600, 1.0], [560, 560, 1.1]], lab: 'MISI & PERINGKAT', l1: 'Misi harian', l2: '& leaderboard GMV', sub: 'Naik pangkat sampai Legenda Langit 👑', vo: 'Selesaikan misi harian dan naik ke puncak leaderboard.', min: 3.8 },
      { jam: 18, cuaca: 'cerah', cam: [[390, 370, 0.8], [390, 370, 0.66]], lab: 'GRATIS', l1: 'Main & follow', l2: '@kota.taksilangit', sub: 'taksilangit.my.id/kota-langit · link di bio', vo: 'Main gratis lewat link di bio, dan follow kota taksi langit buat kabar kota setiap hari.', min: 4.4 }
    ];
  }
  if (cerita) {
    const malam = tema === 'horor';
    cerita.s.forEach((c) => S.push({ jam: c.jam, cuaca: c.cuaca, cam: camAt(c.at, c.z || 1.35, (c.z || 1.35) + 0.25), lab: c.lab, l1: c.l1, l2: c.l2, sub: c.sub, vo: c.vo, min: 3.6 }));
    S.push({ jam: malam ? 23 : 17, cuaca: 'cerah', cam: [[390, 370, 0.8], [390, 370, 0.68]], lab: malam ? 'BERANI NARIK MALAM?' : 'MAIN GRATIS', l1: cerita.tanya, l2: '', sub: 'Main gratis: taksilangit.my.id/kota-langit · link di bio', vo: cerita.tanya.replace(/[👇👀🎂]/gu, '').trim() + ' Tulis di komentar.', min: 3.8, akhir: true });
    return S;
  }
  if (tema === 'kawasan') {
    const i = ISL[KAWASAN[mod(IDX, KAWASAN.length)]], [a, b] = ctr(i);
    const tempat = Object.entries(PLACES).filter(([, v]) => v.isl === i.k);
    const utama = tempat.filter(([k]) => !/^pool|^spklu|^antre$|^endap$/.test(k));
    const pilih = [0, 1, 2].map((n) => utama[Math.floor((n * utama.length) / 3)]).filter(Boolean);
    S.push({ jam: TERANG, cuaca: 'cerah', cam: [[a - 50, b - 30, 0.95], [a, b, 1.15]], lab: 'KENALI KAWASAN', l1: i.n, l2: '', sub: `${tempat.length} tempat di kawasan ini`, vo: `Kenali kawasan ${bersih(i.n)} di Kota Langit. Ada ${tempat.length} tempat di sini.`, min: 4 });
    pilih.forEach(([k, v], n) => S.push({ jam: [11, 14, 17][n], cuaca: 'cerah', cam: camAt(k), lab: n === 0 ? 'ADA APA SAJA?' : '', l1: v.i + ' ' + v.n, l2: '', sub: n === pilih.length - 1 ? 'Juga ada: ' + tempat.filter(([kk]) => !pilih.some(([pk]) => pk === kk)).slice(0, 4).map(([, x]) => x.n).join(', ') : '', vo: (n === 0 ? 'Ada ' : n === pilih.length - 1 ? 'Dan ' : '') + v.n + '.', min: 3 }));
  } else if (tema === 'poi') {
    const ks = [0, 1, 2].map((n) => POI_KEYS[mod(IDX + n, POI_KEYS.length)]);
    S.push({ jam: TERANG, cuaca: 'cerah', cam: camAt(ks[0], 1.0, 1.25), lab: 'KENALI POI TAKSI', l1: 'Tempat mangkal', l2: 'saat sepi order', sub: 'Order datang lebih cepat di POI', vo: 'Sepi order? Mangkal di POI Taksi, order datang lebih cepat.', min: 4 });
    ks.forEach((k, n) => S.push({ jam: [11, 15, 18][n], cuaca: 'cerah', cam: camAt(k), lab: `POI ${n + 1}/3`, l1: POI[k], l2: '', sub: ISL[PLACES[k].isl].n, vo: `POI ${POI[k]}.`, min: 3 }));
  } else if (tema === 'pool') {
    const ks = [0, 1].map((n) => DEPOT_KEYS[mod(IDX + n, DEPOT_KEYS.length)]);
    S.push({ jam: 7, cuaca: 'cerah', cam: camAt(DEPOTS[ks[0]].pad, 1.0, 1.25), lab: 'KENALI POOL DEPOT', l1: 'Rumah', l2: 'taksi langit', sub: 'Tempat taksi diambil & dikembalikan', vo: 'Kenalan dengan pool depot, rumah para taksi.', min: 4 });
    ks.forEach((k, n) => { const d = DEPOTS[k]; S.push({ jam: [8, 20][n], cuaca: 'cerah', cam: camAt(d.pad), lab: 'POOL DEPOT', l1: d.n, l2: `kode lambung ${d.kode}`, sub: d.ket || ISL[PLACES[d.pad].isl].n, vo: `Pool Depot ${d.n.replace(/\s*\(.*\)/, '')}. Nomor lambungnya diawali ${d.kode.split('').join(' ')}.`, min: 3.6 }); });
    S.push({ jam: 9, cuaca: 'cerah', cam: camAt('stockyard'), lab: 'DRIVER BARU?', l1: 'Ambil unit di', l2: 'Stockyard Gunung Sindur', sub: 'Bonus 45 Koin Awan setelah daftar', vo: 'Driver baru ambil unitnya di Stockyard Gunung Sindur, plus bonus empat puluh lima koin.', min: 4 });
  } else if (tema === 'pembukaan' || tema === 'ajak') {
    const sampai = new Date(EVENT.selesai - 1).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' });
    const S2 = tema === 'pembukaan'
      ? [
          { jam: 9, cuaca: 'cerah', cam: [WIDE, [390, 370, 0.8]], lab: 'PEKAN PEMBUKAAN', l1: 'Kota Langit', l2: 'resmi dibuka!', sub: `Sampai ${sampai}`, vo: 'Pekan Pembukaan Kota Langit sudah dimulai!', min: 3.8 },
          { jam: 11, cuaca: 'cerah', cam: [[-20, 250, 1.05], [60, 300, 1.2]], lab: 'LENCANA PIONIR', l1: 'Narik 1 kali', l2: 'dapat lencana 🎉', sub: 'Hanya selama Pekan Pembukaan', vo: 'Narik satu kali saja, kamu dapat lencana Pionir. Cuma minggu ini.', min: 4 },
          { jam: 16, cuaca: 'cerah', cam: [[600, 600, 1.0], [560, 560, 1.1]], lab: '10 BESAR', l1: 'Leaderboard', l2: 'Pekan Pembukaan', sub: '10 besar GMV dapat lencana 🏅', vo: 'Sepuluh driver dengan GMV tertinggi dapat lencana khusus.', min: 3.8 }
        ]
      : [
          { jam: 10, cuaca: 'cerah', cam: [[380, 380, 1.0], [400, 360, 1.15]], lab: 'AJAK TEMAN', l1: 'Narik bareng', l2: 'lebih seru', sub: 'Menu akun → 🤝 Ajak teman', vo: 'Narik bareng teman lebih seru. Kirim link undanganmu dari menu akun.', min: 4.2 },
          { jam: 15, cuaca: 'cerah', cam: [[620, 180, 1.2], [540, 210, 1.25]], lab: 'BONUS UNDANGAN', l1: `+${AJAK_KOIN} Koin Awan`, l2: 'untuk kalian berdua', sub: 'Setelah temanmu selesai 1 perjalanan', vo: `Begitu temanmu selesai satu perjalanan, kalian berdua dapat ${AJAK_KOIN} Koin Awan.`, min: 4.2 },
          { jam: 18, cuaca: 'cerah', cam: [[330, 300, 1.2], [370, 330, 1.3]], lab: 'LENCANA PERINTIS', l1: 'Jadi Perintis', l2: 'Kota Langit 🤝', sub: 'Tag teman yang cocok jadi driver 👇', vo: 'Dan kamu dapat lencana Perintis Kota. Tag temanmu di komentar!', min: 4 }
        ];
    S.push(...S2);
  } else if (tema === 'laporan') {
    S.push({ jam: jamSekarang, cuaca: cuacaK, cam: [WIDE, [380, 380, 0.8]], lab: 'LAPORAN KOTA LANGIT', l1: `Hari ke-${g.day}`, l2: `${wx.ico} ${wx.n}`, sub: `Pukul ${String(g.h).padStart(2, '0')}.${String(g.m).padStart(2, '0')} waktu Kota Langit`, vo: `Laporan Kota Langit hari ini. Cuaca ${wx.n.toLowerCase()}, taksi listrik terus berkeliling.`, min: 4.2 });
    const i = isl[0], [a, b] = ctr(i);
    S.push({ jam: TERANG, cuaca: 'cerah', cam: [[a - 40, b - 30, 1.0], [a + 20, b + 20, 1.3]], lab: 'KAWASAN HARI INI', l1: i.n, l2: '', sub: '', vo: `Hari ini kita mampir ke ${i.n.replace('·', 'dan')}.`, min: 3.6 });
    S.push({ jam: 21, cuaca: 'cerah', cam: [[560, 300, 0.9], [520, 330, 1.05]], lab: 'MALAM INI', l1: 'Kota tetap hidup', l2: 'sampai subuh', sub: 'SPKLU Taksi Langit gratis 23.00–06.00', vo: 'Malam nanti, isi daya di SPKLU Taksi Langit gratis mulai jam sebelas.', min: 4 });
  } else if (tema === 'timelapse') {
    const J = [[5, 'Subuh', 'Lampu kota masih menyala'], [9, 'Pagi', 'Jam sibuk dimulai'], [13, 'Siang', 'Panel surya bekerja penuh'], [18, 'Senja', 'Langit berubah jingga'], [21, 'Malam', 'Kota tetap hidup']];
    J.forEach(([j, n, sub], k) => S.push({ jam: j, cuaca: 'cerah', cam: [[390 + k * 10, 370 - k * 6, 0.68 + k * 0.04], [398 + k * 10, 364 - k * 6, 0.72 + k * 0.04]], lab: k === 0 ? 'SATU HARI DI KOTA LANGIT' : '', l1: `${String(j).padStart(2, '0')}.00`, l2: n, sub, vo: k === 0 ? 'Satu hari di Kota Langit cuma dua puluh empat menit.' : '', min: 2.6 }));
  } else if (tema === 'tur') {
    isl.slice(0, 3).forEach((i, k) => { const [a, b] = ctr(i); S.push({ jam: 10 + k * 4, cuaca: 'cerah', cam: [[a - 50, b, 1.05], [a + 40, b + 10, 1.25]], lab: k === 0 ? 'TUR KOTA LANGIT' : '', l1: i.n, l2: '', sub: '', vo: (k === 0 ? 'Tur Kota Langit. ' : '') + i.n.replace('·', 'dan') + '.', min: 3.4 }); });
  } else if (tema === 'cuaca') {
    S.push({ jam: 16, cuaca: 'hujan', cam: [[330, 300, 1.2], [370, 330, 1.35]], lab: 'PRAKIRAAN CUACA', l1: 'Hujan turun', l2: 'di Kota Langit', sub: 'Order hujan dapat bonus ×1,15', vo: 'Hujan turun di Kota Langit. Order saat hujan dapat bonus.', min: 4 });
    S.push({ jam: 21, cuaca: 'badai', cam: [[480, 260, 1.1], [450, 290, 1.25]], lab: '', l1: 'Badai petir', l2: 'bonus ×1,25', sub: 'Tetap utamakan keselamatan', vo: 'Badai petir? Bonusnya lebih besar, tapi keselamatan tetap nomor satu.', min: 4.2 });
  } else if (tema === 'awan') {
    S.push({ jam: 10, cuaca: 'cerah', cam: [WIDE, [400, 340, 0.78]], lab: 'AWAN TERIMA KASIH', l1: 'Nama mereka', l2: 'melayang di langit', sub: awanNama.join(' · '), vo: 'Terima kasih untuk para pendukung. Nama kalian melayang di awan Kota Langit hari ini.', min: 5 });
  }
  S.push({ jam: tema === 'timelapse' ? 22 : 17, cuaca: 'cerah', cam: [[390, 370, 0.8], [390, 370, 0.68]], lab: 'MAIN GRATIS', l1: 'Jadi driver', l2: 'taksi listrik', sub: 'taksilangit.my.id/kota-langit · link di bio', vo: tema === 'timelapse' ? 'Kamu biasanya narik jam berapa? Tulis di komentar.' : 'Ayo ikut narik di Kota Langit. Gratis, link di bio.', min: 3.8 });
  return S;
}

// ---------- suara ----------
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'video-kit/suara.json'), 'utf8'));
function tts(text, file) {
  const body = JSON.stringify({ text, model_id: cfg.model, voice_settings: cfg.setelan });
  sh('curl', ['-sS', '--fail', '--max-time', '60', '-X', 'POST', `https://api.elevenlabs.io/v1/text-to-speech/${cfg.voiceId}?output_format=mp3_44100_128`,
    '-H', 'Content-Type: application/json', '-H', 'xi-api-key: disuntik-proxy', '--data-binary', body, '-o', file]);
}

// ---------- rekam ----------
const CAP = `
.cap{position:fixed;left:24px;right:48px;top:64px;z-index:999;text-align:center;pointer-events:none}
.cap .lab{display:inline-block;background:#FFCE00;color:#1B1500;font:700 13.6px Inter,sans-serif;letter-spacing:.06em;padding:5px 10px;border-radius:6px;opacity:0;transform:translateY(20px);animation:up .5s ease-out .05s forwards}
.cap h1{margin:10px 0 0;font:800 36px/1.08 Sora,Inter,sans-serif;color:#fff;text-shadow:0 3px 14px rgba(0,0,0,.55);opacity:0;transform:translateY(20px);animation:up .5s ease-out .2s forwards}
.cap h1 em{font-style:normal;color:#7FF0F5;display:block}
.cap p{margin:10px 0 0;font:600 15px Inter,sans-serif;color:#CFE6EC;text-shadow:0 2px 8px rgba(0,0,0,.6);opacity:0;animation:up .5s ease-out .45s forwards}
.shade{position:fixed;left:0;right:0;top:0;height:340px;z-index:998;pointer-events:none;background:linear-gradient(180deg,rgba(7,21,29,.8) 0,rgba(7,21,29,.55) 55%,rgba(7,21,29,0))}
.wm{position:fixed;right:14px;bottom:18px;z-index:999;font:700 13px Inter,sans-serif;color:#fff;opacity:.85;text-shadow:0 1px 6px rgba(0,0,0,.6)}
@keyframes up{to{opacity:1;transform:none}}`;
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

async function rekam(browser, sc, i, dur) {
  const ctx = await browser.newContext({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/kota-langit/?promo=1&jam=${sc.jam}&cuaca=${sc.cuaca}&utm_source=reel`, { waitUntil: 'load', timeout: 60000 });
  await p.waitForFunction(() => !document.getElementById('splash') && window.__klPromo, { timeout: 30000 });
  const [c0, c1] = sc.cam;
  await p.evaluate(([a, b, z]) => window.__klPromo.cam(a, b, z), c0);
  await wait(2500);
  await p.evaluate(([css, h]) => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); document.body.insertAdjacentHTML('beforeend', h); },
    [CAP, (sc.lab || sc.l1 ? `<div class="shade"></div><div class="cap">${sc.lab ? `<span class="lab">${esc(sc.lab)}</span>` : ''}<h1>${esc(sc.l1)}${sc.l2 ? `<em>${esc(sc.l2)}</em>` : ''}</h1>${sc.sub ? `<p>${esc(sc.sub)}</p>` : ''}</div>` : '') + '<div class="wm">@kota.taksilangit</div>']);
  const cdp = await ctx.newCDPSession(p);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => { frames.push({ t: f.metadata.timestamp, d: f.data }); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
  const steps = Math.ceil((dur * 1000) / 100);
  for (let k = 1; k <= steps; k++) {
    const t = k / steps, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await p.evaluate(([a, b, z]) => window.__klPromo.cam(a, b, z), [c0[0] + (c1[0] - c0[0]) * e, c0[1] + (c1[1] - c0[1]) * e, c0[2] + (c1[2] - c0[2]) * e]);
    await wait(100);
  }
  await wait(400);
  await cdp.send('Page.stopScreencast');
  await ctx.close();
  // bingkai -> segmen 30 fps dengan durasi pas
  const dir = path.join(OUT, 'f' + i); fs.mkdirSync(dir, { recursive: true });
  const t0 = frames[0].t, list = frames.map((f, j) => { const fn = path.join(dir, `f${String(j).padStart(5, '0')}.jpg`); fs.writeFileSync(fn, Buffer.from(f.d, 'base64')); return { fn, t: f.t - t0 }; });
  const ts = list.map((x) => x.t), lines = [];
  let j = 0;
  for (let n = 0; n < Math.round(dur * FPS); n++) { const t = n / FPS; while (j + 1 < ts.length && ts[j + 1] <= t) j++; lines.push(`file '${list[j].fn}'\nduration ${(1 / FPS).toFixed(6)}`); }
  lines.push(`file '${list[j].fn}'`);
  fs.writeFileSync(path.join(OUT, `s${i}.txt`), lines.join('\n'));
  sh('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, `s${i}.txt`), '-vf', `fps=${FPS},scale=1080:1920,format=yuv420p`, '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', path.join(OUT, `s${i}.mp4`)]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`adegan ${i}: ${frames.length} bingkai, ${dur.toFixed(1)} dtk`);
}

// ---------- susun ----------
(async () => {
  const S = naskah();
  console.log('tema', tema, '· adegan', S.length, '· driver aktif', nDriver);
  const suara = !has('tanpa-suara');
  S.forEach((sc, i) => {
    sc.voFile = null; sc.voDur = 0;
    if (suara && sc.vo) { sc.voFile = path.join(OUT, `vo${i}.mp3`); tts(sc.vo, sc.voFile); sc.voDur = durOf(sc.voFile); }
    sc.dur = Math.max(sc.min, sc.voDur + 0.9);
  });
  // VO timelapse hanya di adegan pertama/terakhir: beri ruang agar tidak terpotong
  const browser = await chromium.launch();
  for (let i = 0; i < S.length; i++) await rekam(browser, S[i], i, S[i].dur);
  await browser.close();

  const T = [0]; for (let k = 1; k < S.length; k++) T.push(T[k - 1] + S[k - 1].dur - X);
  const total = T[T.length - 1] + S[S.length - 1].dur;
  const vin = S.flatMap((_, i) => ['-i', path.join(OUT, `s${i}.mp4`)]);
  const fc = []; let prev = '0:v';
  for (let k = 1; k < S.length; k++) { fc.push(`[${prev}][${k}:v]xfade=transition=fade:duration=${X}:offset=${T[k].toFixed(3)}[v${k}]`); prev = `v${k}`; }
  fc.push(`[${prev}]format=yuv420p[vout]`);
  sh('ffmpeg', ['-loglevel', 'error', '-y', ...vin, '-filter_complex', fc.join(';'), '-map', '[vout]', '-c:v', 'libx264', '-crf', '22', '-maxrate', '4M', '-bufsize', '8M', '-preset', 'medium', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS), path.join(OUT, 'video.mp4')]);

  const SFX = path.join(ROOT, 'video-kit/sfx/');
  const ev = [];
  S.forEach((sc, k) => { if (sc.voFile) ev.push([sc.voFile, T[k] + 0.35, 0]); });
  for (let k = 1; k < S.length; k++) ev.push([SFX + 'whoosh.mp3', Math.max(0, T[k] - 0.15), -15]);
  if (tema === 'cuaca') ev.push([SFX + 'jalan.mp3', 0.2, -20]);
  ev.push([SFX + 'sound_logo.mp3', Math.max(0, total - 1.6), -8]);
  const a = ['-loglevel', 'error', '-y', '-stream_loop', '-1', '-i', SFX + 'ambien.mp3'];
  ev.forEach(([f]) => a.push('-i', f));
  const af = [`[0:a]volume=-22dB,atrim=0:${total.toFixed(3)},afade=t=out:st=${(total - 1).toFixed(3)}:d=1[bed]`], mix = ['[bed]'];
  ev.forEach(([, s, gdb], i) => { af.push(`[${i + 1}:a]aresample=48000,volume=${gdb}dB,adelay=${Math.round(s * 1000)}|${Math.round(s * 1000)}[a${i + 1}]`); mix.push(`[a${i + 1}]`); });
  af.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9[aout]`);
  sh('ffmpeg', [...a, '-filter_complex', af.join(';'), '-map', '[aout]', '-ar', '48000', '-c:a', 'pcm_s16le', path.join(OUT, 'audio.wav')]);
  sh('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(OUT, 'video.mp4'), '-i', path.join(OUT, 'audio.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(OUT, 'reel.mp4')]);
  for (const f of fs.readdirSync(OUT)) if (/^(s\d+\.(mp4|txt)|video\.mp4|audio\.wav)$/.test(f)) fs.rmSync(path.join(OUT, f));
  sh('ffmpeg', ['-loglevel', 'error', '-y', '-ss', '1.4', '-i', path.join(OUT, 'reel.mp4'), '-frames:v', '1', '-q:v', '3', path.join(OUT, 'sampul.jpg')]);

  const meta = { id: `${TGL}-${SLOT}`, slot: SLOT, tema, idx: IDX, judul: JUDUL, durasi: +total.toFixed(2), thumb_offset: 1400, caption: caption(S), adegan: S.map((s) => ({ l1: s.l1, l2: s.l2, vo: s.vo })), nama_file: `${TGL}-${SLOT}-${tema}.mp4`, bytes: fs.statSync(path.join(OUT, 'reel.mp4')).size };
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 2));
  console.log(JSON.stringify({ out: OUT, tema, durasi: meta.durasi, bytes: meta.bytes }));
})().catch((e) => { console.error('GAGAL', e); process.exit(1); });

function caption(S) {
  const tag = '#kotalangit #taksilangit #taksilistrik #mobillistrik #jabodetabek #gamesimulasi #gameindonesia #ev' + ({ horor: ' #ceritahoror #horor', penumpang: ' #ceritasopir #kisahpenumpang', sehari: ' #ceritasopir #sopirtaksi' }[tema] || '');
  const H = {
    perkenalan: ['☁️ Kenalan yuk! Ini Kota Langit: Jabodetabek yang melayang di atas awan, dan kamu driver taksi listriknya.', '', '🚖 Jemput penumpang dari Bandara Soekarno-Hatta sampai Bogor', '🛣️ Lewat Tol Dalam Kota, JORR, sampai JORR 2', '⚡ Isi daya di SPKLU, servis di Bengkel Langit', '🌧️ Siang, malam, hujan, badai: berjalan langsung bersama pemain lain', '🏆 Misi harian, pangkat, dan Leaderboard GMV', '', 'Follow @kota.taksilangit untuk laporan kota setiap hari, dan ajak temanmu narik bareng 👇', '💬 Kawasan mana yang mau kamu datangi pertama?'],
    laporan: [`☁️ Laporan Kota Langit, hari ke-${g.day}: ${wx.ico} ${wx.n.toLowerCase()}.`, '⚡ Malam nanti isi daya gratis di SPKLU Taksi Langit mulai 23.00.', '💬 Kamu narik pagi atau malam?'],
    kawasan: [`🗺️ Kenali kawasan ${S[0].l1} di Kota Langit!`, '', ...S.slice(1).filter((x) => !x.akhir && x.lab !== 'MAIN GRATIS').map((x) => '📍 ' + x.l1), '', '💬 Tempat mana yang paling sering kamu datangi?'],
    poi: ['🚖 Sepi order? Mangkal di POI Taksi, order datang lebih cepat.', '', ...S.slice(1).filter((x) => x.lab && x.lab.startsWith('POI ')).map((x) => `📍 ${x.l1} (${x.sub})`), '', '💬 POI mana yang paling dekat rumahmu?'],
    pool: ['🏠 Kenali pool depot Kota Langit: tempat taksi diambil dan dikembalikan.', '', ...S.filter((x) => x.lab === 'POOL DEPOT').map((x) => `🚖 ${x.l1}: ${x.l2}`), '🚗 Driver baru ambil unit di Stockyard Gunung Sindur (+45 Koin Awan)', '', '💬 Kamu pilih pool mana?'],
    fitur: cerita ? [`✨ Fitur Kota Langit: ${cerita.judul}.`, '', ...cerita.s.map((x) => `• ${x.l1} ${x.l2}`.trim()), '', '💬 ' + cerita.tanya] : [],
    sehari: cerita ? [`🎬 Sehari di Kota Langit · Episode ${mod(IDX, SEHARI.length) + 1}: ${cerita.judul}`, '', cerita.s.map((x) => x.vo).slice(0, 2).join(' '), '', '💬 ' + cerita.tanya, '', 'Cerita fiksi. Follow biar nggak ketinggalan episode berikutnya.'] : [],
    penumpang: cerita ? [`🚖 Kisah Penumpang: ${cerita.judul}`, '', cerita.s[0].vo, '', '💬 ' + cerita.tanya, '', 'Cerita fiksi, terinspirasi keseharian driver taksi.'] : [],
    horor: cerita ? [`👻 Cerita Horor Kota Langit: ${cerita.judul}`, '', cerita.s[0].vo + '…', '', '💬 ' + cerita.tanya, '', 'Cerita fiksi. Tetap utamakan keselamatan saat narik malam.'] : [],
    timelapse: ['🕐 Satu hari di Kota Langit cuma 24 menit. Dari subuh sampai malam, taksi listrik nggak berhenti narik.', '💬 Kamu biasanya narik jam berapa? Tulis di komentar!'],
    tur: [`🗺️ Tur Kota Langit: ${S.filter((s) => s.l1 && s.lab !== 'MAIN GRATIS').map((s) => s.l1).join(', ')}.`, '💬 Kawasan mana yang paling sering kamu lewati?'],
    cuaca: ['🌧️ Hujan dan badai di Kota Langit = bonus order. Tapi keselamatan tetap nomor satu.', '💬 Kamu tetap narik pas hujan?'],
    pembukaan: [`🎉 Pekan Pembukaan Kota Langit sudah dimulai, sampai ${new Date(EVENT.selesai - 1).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' })}!`, '', '🎉 Narik 1 kali = lencana Pionir', '🏅 10 besar GMV = lencana 10 Besar', `🤝 Ajak teman = +${AJAK_KOIN} Koin Awan untuk kalian berdua`, '', 'Hadiahnya lencana di dalam game (bukan uang, bukan undian).'],
    ajak: [`🤝 Narik bareng teman lebih seru! Kirim link undanganmu dari menu akun Kota Langit.`, `Begitu temanmu selesai 1 perjalanan, kalian berdua dapat +${AJAK_KOIN} Koin Awan, dan kamu dapat lencana Perintis Kota.`, '', '💬 Tag teman yang cocok jadi driver taksi listrik 👇'],
    awan: [`☕ Terima kasih ${awanNama.join(', ')}! Nama kalian melayang di awan Kota Langit.`, 'Mau namamu juga di awan? Traktir lewat halaman Dukung di taksilangit.my.id/dukung']
  }[tema] || [];
  return [...H, '', '🚖 Main gratis jadi driver taksi listrik di Jabodetabek di atas awan: link di bio.', '', tag].join('\n');
}

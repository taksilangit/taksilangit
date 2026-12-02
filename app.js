import { checkName, checkPhone, checkSimNumber, checkSimType, checkDepot, checkGender, checkExperience, checkExpDuration, toWa62, DEPOTS, EXP_DURATIONS } from './validasi.js?v=87';
import { MITRA_TL, MITRA_TL_UPDATED } from './mitra-data.js?v=3';
import {
  MITRA_SUBTABS,
  AIRPORT_WAVES,
  ANTREAN_DATA,
  PHRASE_CATS,
  AIRPORT_PHRASES,
  VFE34_TROUBLESHOOT,
  SAFETY_CATEGORIES,
  SAFETY_ARTICLES,
  SAFETY_QUIZ
} from './content-data.js?v=81';
import {
  getSavedLang,
  saveLang,
  tr,
  ROUTE_TOLL_MAP,
  renderSpkluDirectoryHtml,
  renderVlogShowcaseHtml,
  openCabinQrModal,
  initPwaInstallHook,
  triggerPwaInstall,
  openCampaignInterestModal
} from './extras-v27.js?v=81';
let EN_ARTICLE_MAP = {};
let EN_QUIZ = [];
let __tlEnLoaded = false;
let __tlEnLoading = null;
let __tlApplyEnDom = null;

function applyEnglishDomTranslation(root) {
  if (__tlApplyEnDom && root) __tlApplyEnDom(root);
}

async function ensureEnglishLoaded() {
  if (__tlEnLoaded) return true;
  if (!__tlEnLoading) {
    __tlEnLoading = import('./i18n-en.js?v=80')
      .then((mod) => {
        EN_ARTICLE_MAP = mod.EN_ARTICLE_MAP || {};
        EN_QUIZ = mod.EN_QUIZ || [];
        __tlApplyEnDom = mod.applyEnglishDomTranslation || null;
        __tlEnLoaded = true;
        return true;
      })
      .catch(() => false);
  }
  return __tlEnLoading;
}


const VIEWS = ['beranda', 'dasbor', 'catat', 'riwayat', 'pencapaian', 'publik', 'pengaturan'];
const CHECKS = [
  'Kendaraan listrik VF e34 sudah dicek (baterai, ban, rem, lampu)',
  'Sabuk pengaman dipakai pengemudi & penumpang',
  'Istirahat cukup sebelum mengemudi',
  'Ponsel terpasang di holder & tidak dipegang saat mengemudi',
  'Patuh batas kecepatan & aturan area Bandara Soekarno-Hatta'
];
const LEVELS = [
  { n: 'Pemula', p: 0 },
  { n: 'Waspada', p: 100 },
  { n: 'Andal', p: 300 },
  { n: 'Tangguh', p: 600 },
  { n: 'Bintang Keselamatan', p: 1000 }
];

// Peta area lebih detail (15 zona operasional Jabodetabek & Bandara Soekarno-Hatta)
const AREAS = [
  { id: 'soetta_t1', n: 'Bandara Soetta - Terminal 1', s: 'T1 Soetta', p: '45,92 102,82 114,122 52,130', x: 80, y: 108 },
  { id: 'soetta_t2', n: 'Bandara Soetta - Terminal 2', s: 'T2 Soetta', p: '102,82 156,74 166,116 114,122', x: 134, y: 98 },
  { id: 'soetta_t3', n: 'Bandara Soetta - Terminal 3', s: 'T3 Soetta', p: '156,74 205,86 196,138 166,116', x: 182, y: 108 },
  { id: 'pik_pluit', n: 'PIK / Pluit / Penjaringan', s: 'PIK & Pluit', p: '205,86 278,74 286,120 202,126', x: 244, y: 102 },
  { id: 'tng_kota', n: 'Kota Tangerang & Cipondoh', s: 'Kota Tangerang', p: '52,130 166,116 196,138 192,198 118,212 58,184', x: 124, y: 168 },
  { id: 'jakbar', n: 'Jakarta Barat (Tomang / Puri / Joglo)', s: 'Jakarta Barat', p: '196,138 282,124 288,196 192,198', x: 240, y: 162 },
  { id: 'jakut', n: 'Jakarta Utara (Kelapa Gading / Ancol)', s: 'Jakarta Utara', p: '278,74 432,84 422,138 286,120', x: 356, y: 108 },
  { id: 'jakpus', n: 'Jakarta Pusat (Thamrin / Sudirman / Gambir)', s: 'Jakarta Pusat', p: '282,124 352,128 364,186 288,196', x: 322, y: 160 },
  { id: 'jaktim', n: 'Jakarta Timur (Cawang / Halim / Pulogadung)', s: 'Jakarta Timur', p: '352,128 422,138 468,176 452,246 378,252 364,186', x: 412, y: 192 },
  { id: 'bks', n: 'Bekasi Kota & Cikarang', s: 'Bekasi', p: '432,84 530,96 592,154 574,240 520,276 452,246 468,176 422,138', x: 518, y: 182 },
  { id: 'scbd_senayan', n: 'SCBD / Senayan / Kebayoran', s: 'SCBD & Senayan', p: '266,196 326,192 332,242 264,244', x: 298, y: 220 },
  { id: 'jaksel', n: 'Jakarta Selatan (Mampang / TB Simatupang)', s: 'Jakarta Selatan', p: '326,192 364,186 378,252 356,296 272,292 264,244 332,242', x: 332, y: 256 },
  { id: 'bsd_tangsel', n: 'BSD / Serpong / Bintaro', s: 'Tangsel & BSD', p: '118,212 192,198 266,196 264,244 272,292 220,312 124,296 92,254', x: 184, y: 258 },
  { id: 'dpk', n: 'Depok & Cinere', s: 'Depok', p: '272,292 356,296 374,340 296,356 232,344 220,312', x: 302, y: 326 },
  { id: 'bgr', n: 'Bogor & Sentul', s: 'Bogor', p: '232,344 296,356 374,340 434,362 402,408 248,412 186,380', x: 312, y: 384 }
];

const VIS_DEF = {
  name: true,
  km: true,
  income: false,
  days: true,
  trips: true,
  map: true,
  route: true,
  safety: true,
  recentTrips: true,
  dailyEarnings: true
};

const VIS_LABEL = [
  ['name', 'Nama pengemudi', 'Tampil di judul halaman utama publik.'],
  ['km', 'Total kilometer', 'Total km mingguan, bulanan, semua waktu, dan grafiknya.'],
  ['trips', 'Jumlah pesanan (trip)', 'Total pesanan selesai per periode.'],
  ['income', 'Pendapatan bersih (net)', 'Nominal rupiah bersih per periode. Bawaan: tidak tampil.'],
  ['days', 'Hari aktif', 'Jumlah hari kerja yang tercatat.'],
  ['map', 'Peta area operasional', 'Zona Jabodetabek & terminal Bandara Soetta yang dilalui.'],
  ['route', 'Rute target kilometer', 'Progres pos Mulai, Konsisten, Target, dan Tuntas bulan ini.'],
  ['safety', 'Tantangan Keselamatan', 'Level keselamatan, hari aman beruntun, dan lencana.'],
  ['recentTrips', 'Riwayat perjalanan ringkas', 'Daftar pesanan terbaru (tanggal, rute asal-tujuan, km) tanpa nominal biaya.'],
  ['dailyEarnings', 'Ringkasan Pendapatan', 'Rekap bulanan dan grafik tren Bersih Murni interaktif di halaman publik.']
];

const $ = (id) => document.getElementById(id);

const THEME_KEY = 'gsm_theme_pref_v1';
function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (e) {}
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
let currentTheme = getInitialTheme();
function applyTheme(t) {
  currentTheme = t === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  if (document.body) document.body.setAttribute('data-theme', currentTheme);
  try { localStorage.setItem(THEME_KEY, currentTheme); } catch (e) {}
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', currentTheme === 'dark' ? 'true' : 'false');
    btn.setAttribute('aria-label', currentTheme === 'dark' ? 'Ganti ke mode siang (terang)' : 'Ganti ke mode malam (gelap)');
    btn.setAttribute('title', currentTheme === 'dark' ? 'Mode Siang' : 'Mode Malam');
    btn.innerHTML = currentTheme === 'dark'
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  });
}
applyTheme(currentTheme);

const TL_BRAND_SVG = '<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true"><rect width="120" height="120" rx="26" fill="#0b1f29"/><path d="M22 34 H64 L60 46 H45 L36 92 H24 L33 46 H19 Z" fill="#2dccd3"/><path d="M74 16 H87 L84 26 H71 Z" fill="#ffce00"/><path d="M68 32 H80 L71 78 H95 L92 90 H56 Z" fill="#ffce00"/></svg>';
const TL_SOCIAL_BAR = `<div class="soc-bar"><span class="tl-corner-badge"><span class="mini-ico">${TL_BRAND_SVG}</span><span>Taksi Langit · Green SM Airport</span></span><div class="soc-icons" aria-label="Media Sosial Taksi Langit"><a class="soc-link" href="https://www.tiktok.com/@taksi.langit" target="_blank" rel="noopener noreferrer" aria-label="TikTok Taksi Langit" title="TikTok"><svg viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg></a><a class="soc-link" href="https://www.instagram.com/taksi.langit/" target="_blank" rel="noopener noreferrer" aria-label="Instagram Taksi Langit" title="Instagram"><svg viewBox="0 0 24 24"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25zM12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg></a><a class="soc-link" href="https://www.facebook.com/profile.php?id=61595903068929" target="_blank" rel="noopener noreferrer" aria-label="Facebook Taksi Langit" title="Facebook"><svg viewBox="0 0 24 24"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg></a><a class="soc-link" href="https://www.youtube.com/@TaksiLangit" target="_blank" rel="noopener noreferrer" aria-label="YouTube Taksi Langit" title="YouTube"><svg viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a></div></div>`;
const TL_SOCIAL_TOP = TL_SOCIAL_BAR.slice(TL_SOCIAL_BAR.indexOf('<div class="soc-icons"'), TL_SOCIAL_BAR.lastIndexOf('</div>'));

const rp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
const nf = (n) => (Math.round((n || 0) * 10) / 10).toLocaleString('id-ID');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = new Date();
const todayStr = ymd(today);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const short = (v) => v >= 1e6 ? (Math.round(v / 1e5) / 10).toLocaleString('id-ID') + ' jt' : (v >= 1000 ? Math.round(v / 1000) + ' rb' : String(Math.round(v)));

/* ---------- State Aplikasi ---------- */
let state = {
  month: todayStr.slice(0, 7),
  name: 'Taksi Langit',
  opStatus: { state: 'aktif', label: 'Aktif Beroperasi · Bandara Soetta' },
  gate: true,
  targetKm: 3000,
  wkDaysTarget: 4,
  wkKmTarget: 700,
  tiers: [
    { t: 1500, b: 500000 },
    { t: 2500, b: 1000000 },
    { t: 3500, b: 1750000 }
  ],
  trips: [], // [{ _id, tripDate, tripTime, origin, destination, areaId, km, netIncome, note }]
  days: {},  // { 'YYYY-MM-DD': { _id, dayDate, vio, chk, note } }
  vis: JSON.parse(JSON.stringify(VIS_DEF)),
};


function aqBars(vals, labels, aria, unit, plain) {
  const max = Math.max.apply(null, vals);
  const mn = Math.min.apply(null, vals);
  return `<div class="aq-bars aq-anim" role="img" aria-label="${esc(aria)}">${vals.map((v, i) => {
    const cls = plain ? 'aq-bar' : v === mn ? 'aq-bar best' : v === max ? 'aq-bar worst' : 'aq-bar';
    return `<div class="aq-col"><span class="aq-val">${v}${unit || ''}</span><div class="${cls}" style="height:${Math.max(6, Math.round((v / max) * 100))}%;animation-delay:${i * 40}ms"></div><span class="aq-lbl">${esc(labels[i])}</span></div>`;
  }).join('')}</div>`;
}

function aqStack(peng, sisa, labels, aria) {
  const tot = peng.map((p, i) => p + sisa[i]);
  const max = Math.max.apply(null, tot);
  return `<div class="aq-bars aq-anim" role="img" aria-label="${esc(aria)}">${tot.map((t, i) => `<div class="aq-col"><span class="aq-val">${t}</span><div class="aq-seg" style="height:${Math.max(8, Math.round((t / max) * 100))}%;animation-delay:${i * 35}ms"><i class="aq-s2" style="flex:${sisa[i]}"></i><i class="aq-s1" style="flex:${peng[i]}"></i></div><span class="aq-lbl">${esc(labels[i])}</span></div>`).join('')}</div>`;
}

function aqLine(series, labels, aria) {
  const W = 320, H = 150, P = 22;
  const all = series.reduce((x, s) => x.concat(s.v), []);
  const lo = Math.min.apply(null, all) - 6, hi = Math.max.apply(null, all) + 6;
  const n = labels.length;
  const X = (i) => P + (i * (W - 2 * P)) / (n - 1);
  const Y = (v) => H - P - ((v - lo) / (hi - lo)) * (H - 2 * P);
  const step = Math.ceil(n / 6);
  return `<svg class="aq-line aq-anim" viewBox="0 0 ${W} ${H + 14}" role="img" aria-label="${esc(aria)}">
    ${series.map((s, k) => `<path d="${s.v.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ')}" class="aq-path k${k}" pathLength="1"/>
    ${s.v.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.8" class="aq-dot k${k}" style="animation-delay:${600 + i * 40}ms"/>`).join('')}
    <text x="${X(0)}" y="${(Y(s.v[0]) - 8).toFixed(1)}" class="aq-t" text-anchor="start">${s.v[0]}</text>
    <text x="${X(n - 1)}" y="${(Y(s.v[n - 1]) - 8).toFixed(1)}" class="aq-t" text-anchor="end">${s.v[n - 1]}</text>`).join('')}
    ${labels.map((l, i) => (i % step === 0 || i === n - 1 ? `<text x="${X(i).toFixed(1)}" y="${H + 10}" class="aq-l" text-anchor="middle">${esc(l)}</text>` : '')).join('')}
  </svg>`;
}

function aqDur(m) {
  const t = Math.max(0, Math.round(m));
  const h = Math.floor(t / 60);
  const r = t % 60;
  return h ? (r ? h + ' jam ' + r + ' mnt' : h + ' jam') : r + ' mnt';
}
function aqClock(min) {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  const day = Math.floor(Math.round(min) / 1440);
  return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0') + (day >= 1 ? ' (besok)' : '');
}
function aqInterp(x, k) {
  const C = ANTREAN_DATA.calc;
  const c = x - 0.5;
  const i0 = Math.floor(c);
  const f = c - i0;
  const a = C[((i0 % 24) + 24) % 24][k];
  const b = C[(((i0 + 1) % 24) + 24) % 24][k];
  return a * (1 - f) + b * f;
}

function aqCalcResult(day, time, target) {
  const D = ANTREAN_DATA;
  const parts = String(time || '04:00').split(':');
  const hh = Math.min(23, Math.max(0, Number(parts[0]) || 0));
  const mm = Math.min(59, Math.max(0, Number(parts[1]) || 0));
  const x = hh + mm / 60;
  const arr = hh * 60 + mm;
  const mult = D.pengali[day] || 1;
  const g = (k) => (x < 1 ? D.calc[0][k] : aqInterp(x, k)) * mult;
  let p25 = g(1), p50 = g(2), p75 = g(3), p90 = g(4), peng = (x < 1 ? D.calc[0][5] : aqInterp(x, 5)) * mult;
  if (x >= 1 && x < 6.5) {
    // Dini hari: tamu keluar dalam gelombang pagi, jadi dihitung dari jam tamu, bukan lama tunggu.
    const c = Math.min(6, Math.max(1, x - 0.5));
    const i0 = Math.floor(c);
    const i1 = Math.min(6, i0 + 1);
    const f = c - i0;
    const q = (k) => D.pagiQ[i0][k] * (1 - f) + D.pagiQ[i1][k] * f;
    p25 = Math.max(10, q(0) - arr);
    p50 = Math.max(15, q(1) - arr);
    p75 = Math.max(20, q(2) - arr);
    p90 = Math.max(30, q(3) - arr);
    peng = Math.max(5, p50 - 40);
  }
  const tgtH = Number(String(target || '07:00').split(':')[0]);
  const row = D.pagi.find((r) => Number(r.h.slice(0, 2)) === hh);
  const pk = tgtH <= 6 ? 'p06' : tgtH === 7 ? 'p07' : 'p08';
  const tgtTxt = String(tgtH).padStart(2, '0') + '.00';
  let cls = 'ok', verdict = '', sleep = '';
  if (x >= 18 || x < 0.5) {
    verdict = 'Dapat tamu malam ini sekitar ' + aqClock(arr + p50) + '. Antrean malam relatif lancar.';
    sleep = 'Tidak perlu menginap. Tamu malam hari datang cepat.';
  } else if (x < 2.5) {
    cls = 'warn';
    verdict = 'Tengah malam: kalau masih ada penerbangan malam, tamu bisa datang dalam 1–2 jam. Kalau antrean sudah beku, baru bergerak sekitar 06.00–07.00.';
    sleep = 'Tidur di pengendapan dari jam ini tidak mempercepat tamu pagi. Masuk baris Perdana pukul 04.00–05.30 dapat tamu pertama di jam yang sama (sekitar 06.15), tanpa menunggu lama.' + (row ? ' Peluang sebelum ' + tgtTxt + ': ' + row[pk] + '%.' : '');
  } else if (x < 5) {
    verdict = 'Jendela terbaik tamu pertama pagi, asal masuk baris Perdana: perkiraan tamu ' + aqClock(arr + p50) + '.';
    sleep = 'Tidak perlu tidur sejak malam. Masuk baris Perdana (bukan antrean biasa); tamu pertama sekitar 06.15, sama seperti yang masuk lebih awal.' + (row ? ' Peluang dapat tamu sebelum ' + tgtTxt + ': ' + row[pk] + '%.' : '');
  } else if (x < 6) {
    cls = 'warn';
    verdict = 'Sudah mulai terlambat untuk gelombang pertama pagi: perkiraan tamu ' + aqClock(arr + p50) + '.';
    sleep = 'Masih bisa asal masuk Perdana sebelum 06.00 (tamu sekitar 06.15, peluang sebelum 07.00 sekitar 78%). Kalau masuk antrean biasa, tamu baru sekitar 09.00.';
  } else if (x < 9) {
    cls = 'warn';
    verdict = 'Gelombang pagi pertama sudah lewat; antrean pagi paling panjang. Perkiraan tamu ' + aqClock(arr + p50) + '.';
    sleep = 'Perdana sudah lewat (tamu 07.40 ke atas). Tidur tidak membantu; bila fleksibel, mundur ke sore (pukul 18.00–21.00) jauh lebih cepat.';
  } else {
    verdict = 'Antrean siang sampai sore: perkiraan tamu ' + aqClock(arr + p50) + '.';
    sleep = 'Tidak perlu menginap. Waktu tunggu paling pendek ada pukul 18.00–21.00.';
  }
  const span = p90 + 20;
  return `<div class="aq-out ${cls}">
    <div class="aq-out-row"><span>Keluar pengendapan</span><b>±${aqClock(arr + peng)}</b><small>setelah menunggu ±${aqDur(peng)}</small></div>
    <div class="aq-out-row main"><span>Perkiraan dapat tamu</span><b>±${aqClock(arr + p50)}</b><small>total ±${aqDur(p50)} (pengendapan + terminal)</small></div>
    <div class="aq-range"><div class="aq-range-bar"><i style="left:${Math.min(96, (p25 / span) * 100).toFixed(1)}%;width:${Math.max(4, ((p75 - p25) / span) * 100).toFixed(1)}%"></i></div>
      <small>Biasanya antara <b>${aqClock(arr + p25)}</b> dan <b>${aqClock(arr + p75)}</b>. Hampir pasti sebelum <b>${aqClock(arr + p90)}</b>.</small></div>
    <p class="aq-verdict">${esc(verdict)}</p>
    <p class="aq-sleep"><b>Perlu menginap?</b> ${esc(sleep)}</p>
  </div>`;
}

function aqCalcHtml() {
  const st = (window.__aq = window.__aq || {});
  if (st.day == null) st.day = (new Date(Date.now() + 7 * 3600e3).getUTCDay() + 6) % 7;
  st.time = st.time || '04:00';
  st.target = st.target || '07:00';
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  return `<div class="aq-calc" data-aq-calc="1">
    <label>Hari tiba<select data-aq-in="day">${days.map((d, i) => `<option value="${i}"${st.day === i ? ' selected' : ''}>${d}</option>`).join('')}</select></label>
    <label>Jam tiba di pengendapan<input type="time" data-aq-in="time" value="${st.time}"></label>
    <label>Target tamu pertama<select data-aq-in="target">${['06:00', '07:00', '08:00'].map((t) => `<option value="${t}"${st.target === t ? ' selected' : ''}>sebelum ${t.replace(':', '.')}</option>`).join('')}</select></label>
  </div><div id="aqCalcOut" aria-live="polite">${aqCalcResult(st.day, st.time, st.target)}</div>`;
}

function renderAntreanHtml() {
  const D = ANTREAN_DATA;
  const fmtN = (n) => Number(n).toLocaleString('id-ID');
  let s = `<section class="panel aq-card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div><h2>Berapa Lama dari Pengendapan Sampai Dapat Tamu?</h2>
      <p class="fineprint" style="margin:3px 0 0">Total waktu tunggu = antre di pengendapan + perjalanan ke terminal + antre di T1, T2, atau T3. ${fmtN(D.sampel)} perjalanan antre, ${esc(D.periode)}.</p></div>
      <span class="hud-tag">Perkiraan</span>
    </div>
    <div class="aq-kpis">
      <div class="aq-kpi big"><b><span data-aq-to="${D.terbaru.tot}">${D.terbaru.tot}</span> menit</b><span>Waktu tunggu total tengah (median) pada Oktober–November. Sekitar ${aqDur(D.terbaru.tot)}.</span></div>
      <div class="aq-kpi"><b><span data-aq-to="${D.terbaru.peng}">${D.terbaru.peng}</span> mnt</b><span>di pengendapan (waktu tunggu utama)</span></div>
      <div class="aq-kpi"><b><span data-aq-to="${D.terbaru.dalam2jam}">${D.terbaru.dalam2jam}</span>%</b><span>selesai dalam 2 jam</span></div>
    </div>
    <div class="aq-split aq-anim"><i class="a" style="flex:${D.terbaru.peng}"></i><i class="b" style="flex:${D.terbaru.transit}"></i><i class="c" style="flex:${D.terbaru.term}"></i></div>
    <div class="aq-legend"><span><u class="a"></u>Pengendapan ${D.terbaru.peng} mnt</span><span><u class="b"></u>Ke terminal ${D.terbaru.transit} mnt</span><span><u class="c"></u>Antre terminal ${D.terbaru.term} mnt</span></div>
    <p class="fineprint">Seluruh periode (Juni–November): total ${D.semua.tot} menit, pengendapan ${D.semua.peng} menit. Waktu tunggu terus membaik.</p>
  </section>`;
  s += `<section class="panel aq-card"><h2>Hitung Perkiraan Anda</h2>
    <p class="fineprint" style="margin:3px 0 0">Pilih hari dan jam tiba di pengendapan, lalu lihat perkiraan jam keluar dan jam dapat tamu.</p>
    ${aqCalcHtml()}
    <p class="fineprint">Memakai data terbaru dan pola hari. Ini perkiraan, bukan janji. Jam tiba dihitung sejak unit mulai tercatat di barisan.</p>
  </section>`;
  s += `<section class="panel aq-card"><h2>Perlu Tidur di Pengendapan?</h2>
    <p class="fineprint" style="margin:3px 0 0">Baris <b>Perdana</b> (Perdana 1–4) berisi unit yang memutuskan istirahat atau tidur dan mengambil tamu pertama pagi. Aktif sekitar 19.00–08.00.</p>
    <h3 class="aq-h3">Jam masuk Perdana → jam tamu pertama (median)</h3>
    <div class="aq-table-wrap"><table class="aq-table aq-anim"><thead><tr><th>Masuk</th><th>Tamu pertama</th><th>Tunggu</th></tr></thead><tbody>${
      D.perdana.masuk.map((r) => `<tr><td>${r.j}</td><td><b>${r.tamu}</b></td><td>${String(r.tunggu).replace('.', ',')} jam</td></tr>`).join('')
    }</tbody></table></div>
    <div class="wave-tip">💡 Masuk Perdana pukul 02.30 atau 05.30, tamu pertama sama: sekitar <b>06.15</b>. Tidur lebih awal tidak membuat berangkat lebih awal. Setelah 06.00 Perdana sudah lewat (tamu 07.40 ke atas).</div>
    <p class="fineprint">Yang tiba pukul 03.00–05.59 tetapi <b>tidak masuk Perdana</b> baru dapat tamu sekitar ${D.perdana.biasa.tamu}, menunggu rata-rata ${String(D.perdana.biasa.tunggu).replace('.', ',')} jam. Hanya ${D.perdana.biasa.p07}% yang dapat sebelum 07.00.</p>
    <h3 class="aq-h3">Berapa ritase semalam? (18.00–10.00)</h3>
    ${D.perdana.strategi.map((r) => `<div class="aq-trow"><div class="aq-trow-h"><b>${r.k}</b><span>${esc(r.lbl)}</span></div>
      <div class="aq-trow-f"><span><b>${String(r.trip).replace('.', ',')}</b> ritase</span><span>${String(r.jam).replace('.', ',')} jam di pengendapan</span><span>${String(r.jpt).replace('.', ',')} jam/ritase</span></div></div>`).join('')}
    <div class="wave-tip">💡 <b>Cara paling efektif: B.</b> Narik di malam hari, pulang atau istirahat di luar, lalu masuk Perdana pukul <b>04.00–05.30</b>. Hasilnya sekitar 2,1 ritase dengan 2,7 jam di pengendapan. Tidur di pengendapan sejak malam (A) hanya sekitar 1,2 ritase dengan 5,8 jam di pengendapan, dan tamu pertamanya tetap sekitar 06.15.</div>
    <p class="fineprint">Ini data pengamatan, bukan percobaan: pengemudi yang narik malam bisa saja memang lebih aktif. Ritase dihitung dari tamu yang tercatat di terminal (sampel 56.444 perjalanan, ±2.700 lewat Perdana). Tengah malam–03.00 hampir tidak ada penerbangan, jadi unit yang menunggu di sana tidak bergerak.</p>
  </section>`;
  s += `<section class="panel aq-card"><h2>Seberapa Lama Biasanya?</h2>
    <p class="fineprint" style="margin:3px 0 0">Dari 100 perjalanan antre (Juni–November), berapa yang selesai dalam rentang waktu tertentu.</p>
    ${aqBars(D.sebaran.map((x) => x.pct), D.sebaran.map((x) => x.lbl), 'Sebaran waktu tunggu total', '%', true)}
    <div class="wave-tip">💡 Sekitar 6 dari 10 (${D.semua.dalam2jam}%) selesai dalam 2 jam, dan ${D.semua.dalam3jam}% dalam 3 jam. Hanya 5 dari 100 yang lebih dari 4 jam.</div>
  </section>`;
  s += `<section class="panel aq-card"><h2>Jam Tiba Paling Cepat</h2>
    <p class="fineprint" style="margin:3px 0 0">Median menit menurut jam tiba di pengendapan. Biru = pengendapan, kuning = perjalanan dan antre terminal.</p>
    ${aqStack(D.jam.peng, D.jam.sisa, D.jam.labels, 'Waktu tunggu per jam tiba')}
    <div class="wave-tip">💡 Paling cepat tiba pukul 19.00 (67 menit). Paling lama pukul 05.00 (195 menit). Sore dan malam (13.00–21.00) hanya 67–101 menit.</div>
  </section>`;
  s += `<section class="panel aq-card"><h2>Hari Paling Cepat</h2>
    <p class="fineprint" style="margin:3px 0 0">Median menit total per hari tiba.</p>
    ${aqBars(D.hari.median, D.hari.labels, 'Waktu tunggu total per hari', '')}
    <div class="wave-tip">💡 Minggu paling cepat (87 menit) dan Jumat 97 menit. Selasa paling lama (123 menit).</div>
  </section>`;
  s += `<section class="panel aq-card"><h2>Tren Bulanan</h2>
    <p class="fineprint" style="margin:3px 0 0">Median menit. Garis biru = total, garis kuning = hanya di pengendapan.</p>
    ${aqLine([{ v: D.bulan.tot }, { v: D.bulan.peng }], D.bulan.labels, 'Tren waktu tunggu bulanan')}
    <div class="wave-tip">💡 Total turun dari ${D.bulan.tot[0]} ke ${D.bulan.tot[5]} menit, dan waktu di pengendapan turun lebih tajam: dari ${D.bulan.peng[0]} ke ${D.bulan.peng[5]} menit.</div>
  </section>`;
  s += `<section class="panel aq-card"><h2>Tren Mingguan</h2>
    <p class="fineprint" style="margin:3px 0 0">Median menit total per minggu (tanggal = Senin awal minggu).</p>
    ${aqLine([{ v: D.minggu.tot }], D.minggu.labels, 'Tren waktu tunggu mingguan')}
    <div class="wave-tip">💡 Turun tajam sejak pertengahan Agustus; sejak Oktober stabil di 76–98 menit.</div>
  </section>`;
  s += `<section class="panel aq-card"><h2>Dikirim ke Terminal Mana?</h2>
    <p class="fineprint" style="margin:3px 0 0">Semua taksi menjemput di lobby kedatangan. Di T1 dan T2 antre dulu di hub taksi; di T3 langsung di area antrean T3. Median menit, Oktober–November.</p>
    ${D.terminal.map((t) => `<div class="aq-trow"><div class="aq-trow-h"><b>${esc(t.lbl)}</b><span>${t.share}% dari pengiriman</span><em>${t.tot} mnt</em></div>
      <div class="aq-split aq-anim"><i class="a" style="flex:${t.peng}"></i><i class="b" style="flex:${t.transit}"></i><i class="c" style="flex:${t.term}"></i></div>
      <div class="aq-trow-f"><span>Pengendapan ${t.peng}</span><span>Ke terminal ${t.transit}</span><span>Antre ${t.id === 'T3' ? 'T3' : 'hub'} ${t.term}</span><span>${t.le2}% dalam 2 jam</span></div></div>`).join('')}
    <div class="aq-legend"><span><u class="a"></u>Pengendapan</span><span><u class="b"></u>Perjalanan ke terminal</span><span><u class="c"></u>Antre di terminal</span></div>
    <h3 class="aq-h3">Menurut jam tiba di pengendapan (median total, menit)</h3>
    <div class="aq-table-wrap"><table class="aq-table"><thead><tr><th>Jam tiba</th>${D.terminal.map((t) => `<th>${t.id}</th>`).join('')}</tr></thead><tbody>${
      [['Pagi 04.00–11.59', 'pagi'], ['Siang 12.00–17.59', 'siang'], ['Malam 18.00–23.59', 'malam']].map((r) => {
        const vals = D.terminal.map((t) => t[r[1]]);
        const mn = Math.min.apply(null, vals);
        return `<tr><td>${r[0]}</td>${vals.map((v) => `<td>${v === mn ? '<b class="aq-best">' + v + '</b>' : v}</td>`).join('')}</tr>`;
      }).join('')
    }</tbody></table></div>
    <div class="wave-tip">💡 Selisihnya kecil: total 88–92 menit di ketiga terminal. T3 sedikit lebih cepat secara keseluruhan, dan menerima separuh pengiriman. Malam hari T1 dan T2 lebih cepat (65–67 menit dibanding 76 di T3). Pagi hari T2 paling cepat (116 menit).</div>
    <p class="fineprint">Tujuan ditentukan petugas pengendapan, jadi ini gambaran, bukan pilihan sendiri.</p>
  </section>`;
  s += `<section class="panel aq-card"><h2>Cara Membaca &amp; Seberapa Yakin?</h2>
    <div class="step-list">
      <div class="step-item"><span class="step-num">1</span><div class="step-body"><b>Median, bukan rata-rata</b><p>Beberapa antrean sangat lama menarik rata-rata naik. Median menunjukkan kondisi tipikal: separuh lebih cepat, separuh lebih lambat.</p></div></div>
      <div class="step-item"><span class="step-num">2</span><div class="step-body"><b>Sampel besar</b><p>Lebih dari 56 ribu perjalanan antre selama 158 hari, jadi pola utamanya (pagi lambat, malam cepat) sangat konsisten.</p></div></div>
      <div class="step-item"><span class="step-num">3</span><div class="step-body"><b>Keterbatasan</b><p>Dihitung dari laporan koordinasi mitra. Antrean yang tidak dilaporkan tidak terhitung, dan jam tiba dihitung sejak unit tercatat di barisan, bukan saat benar-benar parkir.</p></div></div>
    </div>
    <p class="fineprint">Bukan data resmi Green SM. Tidak memuat nomor lambung atau nama siapa pun.</p>
  </section>`;
  return s;
}

const APP_VERSION = 'v106';

(function aqObserver() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      if (el.classList.contains('aq-anim')) el.classList.add('in');
      if (el.hasAttribute('data-aq-to') && !reduce) {
        const to = Number(el.getAttribute('data-aq-to'));
        const t0 = performance.now();
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / 1100);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
  }, { threshold: 0.2 });
  const scan = () => document.querySelectorAll('.aq-anim:not(.in), [data-aq-to]').forEach((el) => { if (!el.__aq) { el.__aq = 1; io.observe(el); } });
  const calcUpdate = (ev) => {
    const el = ev.target;
    if (!el || !el.getAttribute || !el.getAttribute('data-aq-in')) return;
    const st = (window.__aq = window.__aq || {});
    const k = el.getAttribute('data-aq-in');
    st[k] = k === 'day' ? Number(el.value) : el.value;
    const out = document.getElementById('aqCalcOut');
    if (out) out.innerHTML = aqCalcResult(st.day, st.time, st.target);
  };
  document.addEventListener('input', calcUpdate);
  document.addEventListener('change', calcUpdate);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan);
})();
let ui = { metric: 'km', selDate: null, period: 'all', metric2: null, filterDate: '', areaGroup: 'all', tripFilter: 'all', tripMonth: '2026-11', tripLimit: 5, tripExpanded: false, routeMonth: 'all', routeQuery: '', routeLimit: 15, mstatExpanded: false, dearnMonth: '2026-10', dearnExpanded: false, mstatMetric: 'trips', selMstatPeriod: null, selDearnDate: null, tripSearch: '', editingTripId: null, zoneFilter: 'all', hasUnpublished: false, pubTab: 'daftar-driver', sceneTerm: 'T1', sceneSpeed: 'normal', scenePhaseIdx: 0, scenePaused: false, gmvFilter: 'all', homeRepTab: 'gmv', prestasiSubTab: 'gmv', trophyModalOpen: false, selBadgeId: null, ecoSimRoute: 'sudirman', selEcoMonth: null, safeCat: 'all', openSafeArtId: 'defensive-driving-3detik', safeSpeed: 60, safeRoad: 'dry', quizIdx: 0, quizAns: {}, safeDemoChk: [true, true, true, true, true], mitraSub: 'baterai', mitraBatPct: 65, mitraBatRoute: 'bekasi', mitraBatLoad: 'normal', mitraPhraseCat: 'pickup', mitraTargetNet: 10000000, mitraWorkDays: 24, mitraTlFilter: 'all', lang: getSavedLang(), spkluZone: 'all' };
let published = null;


try {
  const seedEl = document.getElementById('seedData');
  if (seedEl && seedEl.textContent) {
    const parsedSeed = JSON.parse(seedEl.textContent);
    if (parsedSeed.published && !published) published = parsedSeed.published;
    if (Array.isArray(parsedSeed.trips) && parsedSeed.trips.length && !state.trips.length) {
      state.trips = parsedSeed.trips;
      state.month = '2026-11';
    }
    if (Array.isArray(parsedSeed.days) && parsedSeed.days.length && !Object.keys(state.days || {}).length) {
      parsedSeed.days.forEach((d) => {
        if (d && d.dayDate) state.days[d.dayDate] = d;
      });
    }
  }
} catch (e) {}


/* ---------- Snapshot Publik (dari Cloudflare D1) ---------- */
async function loadPublicSnapshot() {
  try {
    const r = await fetch('/api/snapshot', { cache: 'no-store' });
    const data = await r.json();
    if (data && data.ok && data.exists) {
      if (data.snapshot) {
        published = { at: data.publishedAt || '', m: data.snapshot };
        try { localStorage.setItem('gsm_pub_snapshot_v1', JSON.stringify(published)); } catch (e) {}
        return;
      }
      published = null;
      try { localStorage.removeItem('gsm_pub_snapshot_v1'); } catch (e) {}
      return;
    }
  } catch (e) {}
  try {
    const cached = localStorage.getItem('gsm_pub_snapshot_v1');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.m) { published = parsed; return; }
    }
  } catch (e) {}
  try {
    const seedEl = document.getElementById('seedData');
    if (seedEl && seedEl.textContent) {
      const parsedSeed = JSON.parse(seedEl.textContent);
      if (parsedSeed && parsedSeed.published && parsedSeed.published.m) {
        published = parsedSeed.published;
      }
    }
  } catch (e) {}
}

/* ---------- Agregasi Rekap Harian dari Per Pesanan ---------- */
function getDailySummaries() {
  const byDate = {};
  state.trips.forEach((t) => {
    const d = t.tripDate;
    if (!byDate[d]) {
      byDate[d] = { d, tripCount: 0, km: 0, netIncome: 0, areas: new Set(), trips: [] };
    }
    byDate[d].tripCount += 1;
    byDate[d].km += Number(t.km || 0);
    byDate[d].netIncome += Number(t.netIncome || 0);
    if (t.areaId) byDate[d].areas.add(t.areaId);
    byDate[d].trips.push(t);
  });

  Object.keys(state.days).forEach((d) => {
    if (!byDate[d]) {
      byDate[d] = { d, tripCount: 0, km: 0, netIncome: 0, areas: new Set(), trips: [] };
    }
  });

  return Object.keys(byDate).sort().map((d) => {
    const row = byDate[d];
    const dayRec = state.days[d] || { vio: 0, chk: [], note: '' };
    const hasTrips = row.tripCount > 0;
    return {
      d,
      tripCount: hasTrips ? row.tripCount : Number(dayRec.ordersCount || 0),
      km: hasTrips ? row.km : Number(dayRec.km || 0),
      netIncome: hasTrips ? row.netIncome : Number(dayRec.netIncome || 0),
      grossTotal: Number(dayRec.grossTotal || 0),
      fareAmount: Number(dayRec.fareAmount || 0),
      commissionTax: Number(dayRec.commissionTax || 0),
      onlineMinutes: Number(dayRec.onlineMinutes || 0),
      areas: Array.from(row.areas),
      trips: row.trips,
      vio: Number(dayRec.vio || 0),
      chk: Array.isArray(dayRec.chk) ? dayRec.chk : [],
      note: dayRec.note || ''
    };
  });
}

function monthDailySummaries() {
  return getDailySummaries().filter((e) => e.d.slice(0, 7) === state.month);
}

function monthTrips() {
  return state.trips
    .filter((t) => t.tripDate.slice(0, 7) === state.month)
    .sort((a, b) => (b.tripDate + b.tripTime).localeCompare(a.tripDate + a.tripTime));
}

function sortedTiers() {
  return state.tiers.filter((x) => x.t > 0).slice().sort((a, b) => a.t - b.t);
}

const nChk = (e) => (e.chk || []).filter(Boolean).length;
function streaks(es) {
  let cur = 0, best = 0;
  es.forEach((e) => {
    if (e.vio === 0) {
      cur++;
      if (cur > best) best = cur;
    } else {
      cur = 0;
    }
  });
  return { cur, best };
}
function daysIn(m) {
  const p = m.split('-');
  return new Date(+p[0], +p[1], 0).getDate();
}
const sum = (es, k) => es.reduce((a, e) => a + Number(e[k] || 0), 0);
const pct = (a, b) => (b > 0 ? Math.min(100, (a / b) * 100) : 0);
const bar = (p, cls) => `<div class="bar slim"><div class="fill ${cls || ''}" style="width:${p}%"></div></div>`;

function pointsOf(es) {
  const km = sum(es, 'km');
  const inc = sum(es, 'netIncome');
  const vio = sum(es, 'vio');
  const safe = es.filter((e) => e.vio === 0 && (e.tripCount > 0 || nChk(e) > 0)).length;
  const chk = es.reduce((a, e) => a + nChk(e), 0);
  return Math.max(0, safe * 20 + chk * 4 + Math.floor(km / 50) + Math.floor(inc / 500000) - vio * 30);
}
function levelOf(pts) {
  let li = 0;
  LEVELS.forEach((l, i) => { if (pts >= l.p) li = i; });
  return li;
}
function badgesOf(es) {
  const km = sum(es, 'km');
  const vio = sum(es, 'vio');
  const safe = es.filter((e) => e.vio === 0 && e.tripCount > 0).length;
  const sm = streaks(es);
  const perfect = es.filter((e) => nChk(e) === CHECKS.length).length;
  return [
    { n: 'Langkah Aman', d: '1 hari kerja tanpa pelanggaran', on: safe >= 1 },
    { n: 'Tiga Hari Aman', d: '3 hari aman beruntun', on: sm.best >= 3 },
    { n: 'Sepekan Aman', d: '7 hari aman beruntun', on: sm.best >= 7 },
    { n: 'Dua Pekan Aman', d: '14 hari aman beruntun', on: sm.best >= 14 },
    { n: 'Checklist Disiplin', d: '5 hari dengan checklist lengkap', on: perfect >= 5 },
    { n: 'Rutin Mencatat', d: '10 hari aktif dalam satu periode', on: es.length >= 10 },
    { n: '500 km', d: 'Total 500 km di periode', on: km >= 500 },
    { n: '1.000 km Aman', d: '1.000 km tanpa pelanggaran', on: km >= 1000 && vio === 0 },
    { n: 'Target Kilometer', d: 'Target km bulanan tercapai', on: km >= state.targetKm },
    { n: 'Periode Bersih', d: '7+ hari kerja, 0 pelanggaran', on: es.length >= 7 && vio === 0 }
  ];
}

function wkStart(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function buildPublicModel() {
  const vis = state.vis;
  const es = getDailySummaries();
  const now = new Date();

  function agg(list) {
    const o = { km: 0, income: 0, days: 0, trips: 0, areas: {} };
    list.forEach((e) => {
      o.km += e.km;
      o.income += e.netIncome;
      o.trips += e.tripCount;
      if (e.tripCount > 0 || e.km > 0) o.days++;
      e.areas.forEach((a) => { o.areas[a] = (o.areas[a] || 0) + 1; });
    });
    return o;
  }

  function pick(o, l) {
    const r = {};
    if (l !== undefined) r.l = l;
    if (vis.km) r.km = Math.round(o.km * 10) / 10;
    if (vis.income) r.income = Math.round(o.income);
    if (vis.trips) r.trips = o.trips;
    if (vis.days && l === undefined) r.days = o.days;
    return r;
  }

  const w0 = wkStart(now);
  const mk = ymd(now).slice(0, 7);
  const inRange = (a, b) => es.filter((e) => e.d >= a && e.d <= b);
  const P = {
    week: agg(inRange(ymd(w0), ymd(addDays(w0, 6)))),
    month: agg(es.filter((e) => e.d.slice(0, 7) === mk)),
    all: agg(es)
  };

  const sw = [];
  for (let i = 7; i >= 0; i--) {
    const s = addDays(w0, -7 * i);
    sw.push(pick(agg(inRange(ymd(s), ymd(addDays(s, 6)))), pad(s.getDate()) + '/' + pad(s.getMonth() + 1)));
  }

  function monthSeries(n) {
    const out = [];
    for (let k = n - 1; k >= 0; k--) {
      const d = new Date(now.getFullYear(), now.getMonth() - k, 1);
      const key = d.getFullYear() + '-' + pad(d.getMonth() + 1);
      out.push(pick(agg(es.filter((e) => e.d.slice(0, 7) === key)), MON[d.getMonth()] + (n > 6 ? ' ' + String(d.getFullYear()).slice(2) : '')));
    }
    return out;
  }
  const sm = monthSeries(6);
  const sa = monthSeries(12);
  const me = es.filter((e) => e.d.slice(0, 7) === mk);
  const act = me.filter((e) => e.tripCount > 0 || e.km > 0).length;
  const tiers = sortedTiers();
  const topTier = tiers.length ? tiers[tiers.length - 1].t : state.targetKm;

  const recentTrips = vis.recentTrips
    ? state.trips
        .slice()
        .sort((a, b) => (b.tripDate + b.tripTime).localeCompare(a.tripDate + a.tripTime))
        .slice(0, 8)
        .map((t) => ({
          date: t.tripDate,
          time: t.tripTime,
          origin: simplifyPublicPlace(t.origin),
          destination: simplifyPublicPlace(t.destination),
          isAirport: isAirportTrip(t),
          km: Math.round(t.km * 10) / 10
        }))
    : [];

  return {
    name: vis.name ? (state.name || 'Taksi Langit') : '',
    opStatus: state.opStatus || (published && published.m && published.m.opStatus) || { state: 'aktif', label: 'Aktif Beroperasi · Bandara Soetta' },
    insights: (published && published.m && published.m.insights) || null,
    monthlyStats: (published && published.m && published.m.monthlyStats) || [],
    gmvAchievements: (published && published.m && published.m.gmvAchievements) || DEFAULT_GMV_ACHIEVEMENTS,
    dailyEarningsSeries: vis.dailyEarnings ? Object.values(state.days || {}).filter((d) => d && d.dayDate && (Number(d.ordersCount || 0) > 0 || Number(d.grossTotal || 0) > 0 || Number(d.onlineMinutes || 0) > 0 || d.isLeave || d.status === 'cuti')).sort((a, b) => String(a.dayDate).localeCompare(String(b.dayDate))) : [],
    driverCareerStats: (published && published.m && published.m.driverCareerStats) || null,
    dailyEarnings: vis.dailyEarnings
      ? (() => {
          const fromState = Object.values(state.days || {})
            .filter((d) => d && /^\d{4}-\d{2}-\d{2}$/.test(String(d.dayDate || '')) && (d.isLeave || Number(d.ordersCount || 0) > 0 || Number(d.grossTotal || 0) > 0 || Number(d.onlineMinutes || 0) > 0))
            .map((d) => ({
              dayDate: d.dayDate,
              monthKey: d.monthKey || String(d.dayDate).slice(0, 7),
              ordersCount: Number(d.ordersCount || 0),
              onlineMinutes: Number(d.onlineMinutes || 0),
              grossTotal: Number(d.grossTotal || 0),
              fareAmount: Number(d.fareAmount || 0),
              commissionTax: Number(d.commissionTax || 0),
              netIncome: Number(d.netIncome || 0)
            }))
            .sort((a, b) => b.dayDate.localeCompare(a.dayDate));
          return fromState.length ? fromState : ((published && published.m && published.m.dailyEarnings) || []);
        })()
      : [],
    vis,
    periods: {
      week: pick(P.week),
      month: pick(P.month),
      all: (published && published.m && Array.isArray(published.m.monthlyStats) && published.m.monthlyStats.length)
        ? {
            trips: published.m.monthlyStats.reduce((a, b) => a + Number(b.trips || 0), 0),
            km: Math.round(published.m.monthlyStats.reduce((a, b) => a + Number(b.execKm || 0), 0) * 10) / 10,
            income: pick(P.all).income || 0,
            days: published.m.monthlyStats.length
          }
        : pick(P.all)
    },
    series: {
      week: sw.map((item, idx) => {
        const s = addDays(w0, -7 * (7 - idx));
        const e = addDays(s, 6);
        const wList = state.trips.filter((t) => t.tripDate >= ymd(s) && t.tripDate <= ymd(e));
        return {
          l: item.l,
          km: Math.round(wList.reduce((acc, t) => acc + Number(t.km || 0), 0) * 10) / 10,
          income: Math.round(wList.reduce((acc, t) => acc + Number(t.netIncome || 0), 0)),
          trips: wList.length
        };
      }),
      month: sm,
      all: sa
    },
    insights: computePublicInsightsFromTrips(state.trips),
    groups: {
      airport: {
        trips: state.trips.filter(isAirportTrip).length,
        km: Math.round(state.trips.filter(isAirportTrip).reduce((s, t) => s + Number(t.km || 0), 0) * 10) / 10
      },
      nonAirport: {
        trips: state.trips.filter((t) => !isAirportTrip(t)).length,
        km: Math.round(state.trips.filter((t) => !isAirportTrip(t)).reduce((s, t) => s + Number(t.km || 0), 0) * 10) / 10
      }
    },
    areas: vis.map ? { week: P.week.areas, month: P.month.areas, all: P.all.areas } : null,
    route: vis.route ? {
      pct: Math.round(pct(P.month.km, state.targetKm)),
      stops: [
        { n: 'Mulai', d: 'Pesanan pertama', on: P.month.trips >= 1 },
        { n: 'Konsisten', d: '7 hari aktif', on: act >= 7 },
        { n: 'Target', d: nf(state.targetKm) + ' km', on: P.month.km >= state.targetKm },
        { n: 'Tuntas', d: 'Semua tier km tercapai', on: P.month.km >= topTier }
      ]
    } : null,
    safety: vis.safety ? {
      level: LEVELS[levelOf(pointsOf(me))].n,
      streak: streaks(es).cur,
      badges: badgesOf(me).map((b) => ({ n: b.n, d: b.d, on: b.on }))
    } : null,
    recentTrips
  };
}

/* ---------- Adegan Animasi Green SM Indonesia (Bandara Soekarno-Hatta) ---------- */
const SCENE_PHASES = [
  { id: 'pagi', label: 'Pagi', icon: '🌅' },
  { id: 'siang', label: 'Siang', icon: '☀️' },
  { id: 'sore', label: 'Sore', icon: '🌇' },
  { id: 'malam', label: 'Malam', icon: '🌙' },
  { id: 'tengah-malam', label: 'Tengah Malam', icon: '🌌' },
  { id: 'dini-hari', label: 'Dini Hari', icon: '🌄' }
];
const SCENE_TERMS = ['T1', 'T2', 'T3'];

function renderEvTaxiUnit(fleetCode) {
  return `<g class="car car-click" data-scene-car="1">
    <ellipse cx="318" cy="285" rx="96" ry="5.5" fill="#000000" opacity=".24"/>
    <line class="ev-wind" x1="216" y1="246" x2="184" y2="246" stroke="#2DCCD3" stroke-width="2" stroke-linecap="round"/>
    <line class="ev-wind w2" x1="212" y1="256" x2="174" y2="256" stroke="#FFCE00" stroke-width="1.8" stroke-linecap="round"/>
    <line class="ev-wind w3" x1="218" y1="265" x2="190" y2="265" stroke="#2DCCD3" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse class="car-aura" cx="318" cy="252" rx="108" ry="34" fill="#2DCCD3" opacity=".22"/>
    <polygon class="beam" points="412,251 520,237 520,275 412,259" fill="url(#beamGrad)"/>
    <path d="M224 270 L224 252 Q224 243 236 241 L269 238 L289 219 Q294 215 303 215 L351 215 Q360 215 366 221 L384 241 L405 245 Q414 247 414 258 L414 270Z" fill="url(#carBodyGrad)"/>
    <path d="M294 218 L350 218 Q356 218 360 222 L374 237 L276 237 Z" fill="#ffffff" opacity=".12"/>
    <rect x="224" y="257" width="190" height="3.2" fill="#0c6b70" opacity=".35"/>
    <text x="275" y="252" text-anchor="middle" style="fill:#06282b;font-size:7.6px;font-weight:800;letter-spacing:.05em">GREEN SM</text>
    <text x="348" y="252" text-anchor="middle" style="fill:#06282b;font-size:6.2px;font-weight:800;letter-spacing:.04em">14068</text>
    <text x="242" y="266" text-anchor="middle" style="fill:#06282b;font-size:5.2px;font-weight:700">${fleetCode}</text>
    <path d="M291 241 L303 221 L351 221 L369 241Z" fill="url(#glassGrad)"/>
    <rect x="331" y="221" width="4" height="20" fill="#2DCCD3"/>
    <circle cx="316" cy="229" r="5.8" fill="#e0a97e"/><path d="M310 228 Q310 222 316 222 Q322 222 322 228Z" fill="#1a1a1a"/>
    <rect x="311" y="234" width="10" height="7" rx="2" fill="#2DCCD3"/>
    <rect x="311" y="207" width="32" height="8" rx="2" fill="#2DCCD3" stroke="#06282b" stroke-width=".8"/>
    <text x="327" y="213.2" text-anchor="middle" style="fill:#06282b;font-size:5.8px;font-weight:800">TAKSI</text>
    <rect class="rotary-beacon" x="344" y="209" width="5" height="6" rx="2" fill="#ff7a00"/>
    <rect x="405" y="251" width="9" height="5" rx="2" fill="#fff8d6"/>
    <rect x="224" y="252" width="4.5" height="6.5" rx="1" fill="#ff3b30"/>
    <rect x="404" y="263" width="9" height="4" rx="1" fill="#FFCE00" stroke="#1e90ff" stroke-width=".7"/>
    <g transform="translate(258 270)"><circle r="15" fill="#182022"/><circle r="11" fill="#293437"/><g class="spin"><circle r="8.5" fill="#d3e0e2"/><rect x="-1.2" y="-8.5" width="2.4" height="17" fill="#5e7276"/><rect x="-8.5" y="-1.2" width="17" height="2.4" fill="#5e7276"/><circle r="2.6" fill="#2DCCD3"/></g></g>
    <g transform="translate(378 270)"><circle r="15" fill="#182022"/><circle r="11" fill="#293437"/><g class="spin"><circle r="8.5" fill="#d3e0e2"/><rect x="-1.2" y="-8.5" width="2.4" height="17" fill="#5e7276"/><rect x="-8.5" y="-1.2" width="17" height="2.4" fill="#5e7276"/><circle r="2.6" fill="#2DCCD3"/></g></g>
  </g>`;
}

function buildSceneSvg(termCode) {
  const tCode = termCode === 'T1' || termCode === 'T2' ? termCode : 'T3';
  const tLabel = tCode === 'T1' ? 'TERMINAL 1 →' : (tCode === 'T2' ? 'TERMINAL 2 →' : 'TERMINAL 3 →');
  const bubbleTxt = tCode === 'T1' ? 'Jemput Terminal 1 Soetta' : (tCode === 'T2' ? 'Jemput Terminal 2 Soetta' : 'Green SM · Terminal 3 EV');
  return `<svg class="scene" viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Animasi armada taksi listrik Green SM VinFast VF e34 melaju di Bandara Soekarno-Hatta">
  <defs>
    <linearGradient id="skyPagi" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#5cc2e6"/><stop offset="60%" stop-color="#b9ecfa"/><stop offset="100%" stop-color="#fff0c7"/>
    </linearGradient>
    <linearGradient id="skySiang" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38b2e2"/><stop offset="62%" stop-color="#a2e3f8"/><stop offset="100%" stop-color="#eaf9fb"/>
    </linearGradient>
    <linearGradient id="skySore" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#443c73"/><stop offset="52%" stop-color="#d46c47"/><stop offset="100%" stop-color="#ffc36e"/>
    </linearGradient>
    <linearGradient id="skyMalam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#07192c"/><stop offset="62%" stop-color="#10324a"/><stop offset="100%" stop-color="#1a485c"/>
    </linearGradient>
    <linearGradient id="skyTengahMalam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#020812"/><stop offset="62%" stop-color="#061424"/><stop offset="100%" stop-color="#0c2236"/>
    </linearGradient>
    <linearGradient id="skyDiniHari" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0e1a36"/><stop offset="55%" stop-color="#363963"/><stop offset="85%" stop-color="#8b5c74"/><stop offset="100%" stop-color="#e39c76"/>
    </linearGradient>
    <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#fff6c2" stop-opacity=".88"/><stop offset="100%" stop-color="#fff6c2" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="carBodyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#48e1e8"/><stop offset="55%" stop-color="#2DCCD3"/><stop offset="100%" stop-color="#169fa6"/>
    </linearGradient>
    <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e5359"/><stop offset="100%" stop-color="#0c262a"/>
    </linearGradient>
  </defs>

  <!-- 6-Phase Sky Layers (Smooth 60s Day-Night Cycle) -->
  <rect class="sky-layer sky-pagi" width="800" height="300" fill="url(#skyPagi)"/>
  <rect class="sky-layer sky-siang" width="800" height="300" fill="url(#skySiang)"/>
  <rect class="sky-layer sky-sore" width="800" height="300" fill="url(#skySore)"/>
  <rect class="sky-layer sky-malam" width="800" height="300" fill="url(#skyMalam)"/>
  <rect class="sky-layer sky-tengah-malam" width="800" height="300" fill="url(#skyTengahMalam)"/>
  <rect class="sky-layer sky-dini-hari" width="800" height="300" fill="url(#skyDiniHari)"/>

  <!-- Sun (Moves across sky from Pagi -> Siang -> Sore) -->
  <g class="celestial-sun">
    <circle cx="118" cy="68" r="42" fill="#FFCE00" opacity=".20"/>
    <circle class="sun" cx="118" cy="68" r="25" fill="#FFCE00"/>
  </g>

  <!-- Moon (Moves across sky from Malam -> Tengah Malam -> Dini Hari) -->
  <g class="celestial-moon" aria-hidden="true">
    <circle cx="122" cy="64" r="36" fill="#FFF2B2" opacity=".14"/>
    <path d="M126 40 A24 24 0 1 0 144 84 A18 18 0 1 1 126 40 Z" fill="#FFF2B2"/>
  </g>

  <!-- Stars & Shooting Star -->
  <g class="celestial-stars" aria-hidden="true">
    <circle class="star" cx="56" cy="40" r="1.9" fill="#ffffff"/>
    <circle class="star st2" cx="212" cy="34" r="2.1" fill="#FFF2B2"/>
    <circle class="star st3" cx="294" cy="54" r="1.6" fill="#ffffff"/>
    <circle class="star" cx="386" cy="28" r="2.0" fill="#FFF2B2"/>
    <circle class="star st2" cx="492" cy="44" r="1.8" fill="#ffffff"/>
    <circle class="star st3" cx="628" cy="32" r="2.2" fill="#FFF2B2"/>
    <circle class="star" cx="740" cy="52" r="1.7" fill="#ffffff"/>
    <circle class="star st2" cx="268" cy="94" r="1.4" fill="#ffffff"/>
    <line class="shoot-star" x1="690" y1="36" x2="735" y2="18" stroke="#fff8d6" stroke-width="2" stroke-linecap="round"/>
  </g>

  <!-- Parallax Clouds -->
  <g transform="translate(0,52)"><g class="cloud" fill="var(--cloud)" opacity=".85"><ellipse cx="0" cy="0" rx="44" ry="13"/><ellipse cx="24" cy="-9" rx="26" ry="13"/><ellipse cx="-22" cy="-6" rx="22" ry="9"/></g></g>
  <g transform="translate(0,112)"><g class="cloud c2" fill="var(--cloud)" opacity=".70"><ellipse cx="0" cy="0" rx="36" ry="10"/><ellipse cx="18" cy="-8" rx="22" ry="10"/></g></g>

  <!-- Airplane Taking Off -->
  <g transform="translate(0,78)"><g class="plane">
    <rect x="-152" y="-1" width="114" height="2.4" rx="1" fill="var(--cloud)" opacity=".75"/>
    <path d="M-34 0 Q-34 -8 -18 -9 L28 -9 Q44 -8 46 0 Q44 6 28 7 L-18 7 Q-34 6 -34 0Z" fill="#ffffff" stroke="var(--roof)" stroke-width=".9"/>
    <path d="M-30 -3 L-36 -19 L-25 -19 L-12 -4Z" fill="#0b6e75"/>
    <path d="M2 4 L-12 21 L-2 21 L18 4Z" fill="#dff1f3" stroke="var(--roof)" stroke-width=".8"/>
    <rect x="-14" y="-3" width="46" height="2.6" fill="#FFCE00"/>
    <circle cx="30" cy="-4.5" r="1.6" fill="var(--roof)"/><circle cx="22" cy="-4.5" r="1.4" fill="var(--roof)"/><circle cx="14" cy="-4.5" r="1.4" fill="var(--roof)"/>
  </g></g>

  <!-- Distant Horizon & Airport Skyline Silhouette -->
  <path d="M0 236 L0 214 L38 214 L38 202 L68 202 L68 216 L130 216 L130 206 L178 206 L178 218 L272 218 L272 198 L314 198 L314 214 L410 214 L410 236 Z" fill="var(--terminal)" opacity=".45"/>

  <!-- Elevated Skytrain (Kalayang) Bridge & Moving Train -->
  <rect x="0" y="198" width="800" height="4" fill="var(--roof)" opacity=".55"/>
  <g fill="var(--roof)" opacity=".45">
    <rect x="42" y="202" width="5" height="34"/><rect x="148" y="202" width="5" height="34"/><rect x="254" y="202" width="5" height="34"/><rect x="360" y="202" width="5" height="34"/>
  </g>
  <g class="kalayang">
    <rect x="0" y="185" width="76" height="13" rx="4" fill="#f5fbfc" stroke="#0d5b61" stroke-width="1"/>
    <rect x="80" y="185" width="76" height="13" rx="4" fill="#f5fbfc" stroke="#0d5b61" stroke-width="1"/>
    <rect x="75" y="190" width="6" height="4" fill="#0d5b61"/>
    <rect x="6" y="188" width="14" height="5" rx="1" fill="#2DCCD3"/><rect x="24" y="188" width="14" height="5" rx="1" fill="#2DCCD3"/><rect x="42" y="188" width="14" height="5" rx="1" fill="#2DCCD3"/><rect x="60" y="188" width="11" height="5" rx="1" fill="#FFCE00"/>
    <rect x="86" y="188" width="14" height="5" rx="1" fill="#2DCCD3"/><rect x="104" y="188" width="14" height="5" rx="1" fill="#2DCCD3"/><rect x="122" y="188" width="14" height="5" rx="1" fill="#2DCCD3"/><rect x="140" y="188" width="11" height="5" rx="1" fill="#FFCE00"/>
  </g>

  <!-- Airport Apron & Runway Guide Lights -->
  <rect x="0" y="236" width="800" height="16" fill="var(--apron)"/>
  <g aria-hidden="true">
    <circle class="runway-led" cx="30" cy="244" r="2.2" fill="#2DCCD3"/>
    <circle class="runway-led r2" cx="110" cy="244" r="2.2" fill="#FFCE00"/>
    <circle class="runway-led r3" cx="190" cy="244" r="2.2" fill="#2DCCD3"/>
    <circle class="runway-led" cx="270" cy="244" r="2.2" fill="#FFCE00"/>
    <circle class="runway-led r2" cx="350" cy="244" r="2.2" fill="#2DCCD3"/>
    <circle class="runway-led r3" cx="430" cy="244" r="2.2" fill="#FFCE00"/>
  </g>

  <!-- Soekarno-Hatta ATC Tower -->
  <g>
    <rect x="452" y="124" width="14" height="112" fill="var(--terminal)"/>
    <path d="M443 124 L475 124 L469 102 L449 102Z" fill="var(--roof)"/>
    <rect x="450" y="106" width="18" height="8" fill="#FFCE00"/>
    <rect x="458" y="88" width="2" height="14" fill="var(--roof)"/>
    <circle class="atc-beacon" cx="459" cy="87" r="3.2" fill="#ff3b30"/>
  </g>

  <!-- Terminal Building (Auto-scrolls between T1, T2, T3) -->
  <g class="terminal-group">
    <rect x="500" y="176" width="280" height="62" fill="var(--terminal)"/>
    <path d="M488 180 Q640 118 792 180 L792 190 L488 190Z" fill="var(--roof)"/>
    <text id="sceneTerminalRoofTxt" x="640" y="170" text-anchor="middle" style="fill:var(--roof-ink);font-size:11px;font-weight:700;letter-spacing:.14em">SOEKARNO-HATTA · ${tCode}</text>
    <rect class="scene-glass" x="512" y="198" width="256" height="30" fill="var(--glass)"/>
    <rect class="night-glow" x="512" y="198" width="256" height="30" fill="#FFCE00"/>
    <g fill="var(--terminal)"><rect x="538" y="198" width="3" height="30"/><rect x="564" y="198" width="3" height="30"/><rect x="590" y="198" width="3" height="30"/><rect x="616" y="198" width="3" height="30"/><rect x="642" y="198" width="3" height="30"/><rect x="668" y="198" width="3" height="30"/><rect x="694" y="198" width="3" height="30"/><rect x="720" y="198" width="3" height="30"/><rect x="746" y="198" width="3" height="30"/></g>
    <rect x="600" y="228" width="80" height="8" fill="var(--roof)"/>
  </g>

  <!-- Road & Animated Lane Dashes -->
  <rect y="250" width="800" height="50" fill="var(--road)"/>
  <rect y="250" width="800" height="3" fill="var(--apron)"/>
  <line class="dash" x1="0" x2="800" y1="280" y2="280" stroke="#ffffff" stroke-width="3" stroke-dasharray="26 22" opacity=".88"/>

  <!-- Moving Airport Road Signs -->
  <g transform="translate(0,250)">
    <g class="sign s1"><rect x="-1.5" y="-56" width="3" height="56" fill="#8a9a9d"/><circle cx="0" cy="-68" r="15" fill="#ffffff" stroke="#d92d20" stroke-width="4.5"/><text y="-63" text-anchor="middle" style="fill:#111;font-size:14px;font-weight:700">40</text></g>
    <g class="sign s2"><rect x="-1.5" y="-60" width="3" height="60" fill="#8a9a9d"/><rect x="-44" y="-88" width="88" height="28" rx="4" fill="#0f7a4a"/><text id="sceneRoadSignTxt" y="-69" text-anchor="middle" style="fill:#fff;font-size:10.5px;font-weight:700">${tLabel}</text></g>
    <g class="sign s3"><rect x="-1.5" y="-50" width="3" height="50" fill="#8a9a9d"/><rect x="-20" y="-78" width="40" height="28" rx="4" fill="#0a7a82"/><text y="-59" text-anchor="middle" style="fill:#FFCE00;font-size:12.5px;font-weight:800">EV</text></g>
    <g class="sign s4"><rect x="-1.5" y="-52" width="3" height="52" fill="#8a9a9d"/><polygon points="0,-92 17,-74 0,-56 -17,-74" fill="#FFCE00" stroke="#1a1a1a" stroke-width="2"/><text y="-68" text-anchor="middle" style="fill:#111;font-size:15px;font-weight:700">!</text></g>
  </g>

  <!-- Friendly Terminal Coordinator -->
  <g>
    <rect x="62" y="232" width="6" height="17" fill="#1a1a1a"/><rect x="72" y="232" width="6" height="17" fill="#1a1a1a"/>
    <rect x="60" y="247" width="9" height="4" rx="2" fill="#111"/><rect x="71" y="247" width="9" height="4" rx="2" fill="#111"/>
    <rect x="58" y="204" width="24" height="32" rx="5" fill="#2DCCD3"/>
    <path d="M64 204 L70 212 L76 204Z" fill="#e8fbfc"/>
    <rect x="71" y="213" width="6" height="6" rx="1" fill="#169fa6"/>
    <rect x="52" y="206" width="7" height="12" rx="3" fill="#2DCCD3"/><rect x="52.5" y="218" width="6" height="11" rx="3" fill="#e0a97e"/>
    <g class="wave"><line x1="82" y1="209" x2="90" y2="197" stroke="#2DCCD3" stroke-width="7" stroke-linecap="round"/><line x1="91" y1="195" x2="96" y2="185" stroke="#e0a97e" stroke-width="5.5" stroke-linecap="round"/><circle cx="97" cy="183" r="3.6" fill="#e0a97e"/></g>
    <rect x="66" y="196" width="8" height="8" fill="#d89a70"/><circle cx="70" cy="188" r="11" fill="#e0a97e"/>
    <path d="M59 187 Q59 175 70 175 Q81 175 81 187 Q76 181 70 181 Q64 181 59 187Z" fill="#1a1a1a"/>
    <circle cx="66" cy="190" r="1.3" fill="#1a1a1a"/><circle cx="74" cy="190" r="1.3" fill="#1a1a1a"/><path d="M66 194 Q70 197.5 74 194" fill="none" stroke="#7a3b25" stroke-width="1.3" stroke-linecap="round"/>
  </g>
  <g>
    <rect x="92" y="134" width="176" height="28" rx="14" fill="#ffffff" stroke="var(--roof)" stroke-width="1.4"/>
    <polygon points="96,160 90,176 108,160" fill="#ffffff" stroke="var(--roof)" stroke-width="1.4"/>
    <rect x="94" y="157" width="18" height="4" fill="#ffffff"/>
    <text id="sceneBubbleTxt" x="180" y="152" text-anchor="middle" style="fill:#0f2a2d;font-size:10.5px;font-weight:700">${bubbleTxt}</text>
  </g>

  <!-- Taxi Relay Pair: Rear Chaser catches up & replaces Front Lead every time change -->
  <g class="car-chaser-wrap" id="sceneCarChaser">${renderEvTaxiUnit('CG 10350')}</g>
  <g class="car-lead-wrap" id="sceneCarLead">${renderEvTaxiUnit('CG 10350')}</g>
</svg>`;
}
/* ---------- Peta Area Detail Jabodetabek ---------- */
function mapSVG(counts) {
  counts = counts || {};
  let mx = 1;
  AREAS.forEach((a) => { if ((counts[a.id] || 0) > mx) mx = counts[a.id]; });
  let s = '<svg viewBox="0 0 640 425" width="100%" role="img" aria-label="Peta zona operasional Green SM Jabodetabek dan Terminal Bandara Soekarno-Hatta">';
  s += '<rect width="640" height="425" rx="10" fill="var(--sea)"/>';
  s += '<text x="340" y="34" text-anchor="middle" style="font-size:11px;letter-spacing:.22em">LAUT JAWA</text>';
  AREAS.forEach((a) => {
    const c = counts[a.id] || 0;
    s += `<polygon points="${a.p}" fill="${c ? 'var(--accent)' : 'var(--land)'}" fill-opacity="${c ? (0.35 + 0.6 * c / mx).toFixed(2) : '1'}" stroke="var(--surface)" stroke-width="2.5" stroke-linejoin="round"><title>${esc(a.n)}: ${c} hari</title></polygon>`;
  });
  const hub = AREAS[2]; // T3 Soetta hub
  AREAS.forEach((a) => {
    if (!a.id.startsWith('soetta') && counts[a.id]) {
      s += `<line class="rt" x1="${hub.x}" y1="${hub.y - 4}" x2="${a.x}" y2="${a.y - 4}" stroke="var(--fg)" stroke-width="1.8" stroke-dasharray="5 5" stroke-linecap="round" opacity=".45"/>`;
    }
  });
  AREAS.forEach((a) => {
    const c = counts[a.id] || 0;
    if (c) s += `<circle class="pg" cx="${a.x}" cy="${a.y - 4}" r="4" fill="none" stroke="var(--accent-ink)" stroke-width="2"/>`;
    s += `<circle cx="${a.x}" cy="${a.y - 4}" r="${c ? 4.2 : 2.8}" fill="${c ? 'var(--accent-ink)' : 'var(--muted)'}"/>`;
    s += `<text x="${a.x}" y="${a.y + 10}" text-anchor="middle" style="fill:var(--fg);font-size:10px;font-weight:600;paint-order:stroke;stroke:var(--surface);stroke-width:3px;stroke-linejoin:round">${esc(a.s)}</text>`;
  });
  s += '<g transform="translate(592 48)"><circle r="15" fill="var(--surface)" opacity=".9"/><path d="M0 -10 L4.5 5 L0 2 L-4.5 5Z" fill="var(--accent-ink)"/><text y="-16" text-anchor="middle" style="font-size:9px;font-weight:700">U</text></g>';
  return s + '</svg>';
}

function barChart(series, metric) {
  const W = 640, H = 190, T = 24, B = 26, L = 8, R = 8;
  const n = Math.max(series.length, 1);
  let mx = 1;
  series.forEach((it) => { if ((it[metric] || 0) > mx) mx = it[metric]; });
  const bw = (W - L - R) / n;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Grafik batang">`;
  s += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--line)"/>`;
  series.forEach((it, i) => {
    const v = it[metric] || 0;
    const h = (v / mx) * (H - T - B);
    const x = L + i * bw + bw * 0.17;
    const w = bw * 0.66;
    const y = H - B - h;
    const labelVal = metric === 'km' ? nf(v) : (metric === 'trips' ? String(v) : short(v));
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(h, 1.5).toFixed(1)}" rx="4" fill="var(--accent-ink)" opacity="${i === n - 1 ? 1 : 0.5}"/>`;
    s += `<text x="${(x + w / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" style="fill:var(--fg);font-size:10px;font-weight:600">${labelVal}</text>`;
    s += `<text x="${(x + w / 2).toFixed(1)}" y="${H - 9}" text-anchor="middle" style="font-size:10px">${esc(it.l)}</text>`;
  });
  return s + '</svg>';
}

/* ---------- Halaman Utama (Publik & Pratinjau) ---------- */
const PLBL = { week: 'Minggu ini', month: 'Bulan ini', all: 'Semua waktu' };

function renderBadgeCard(b) {
  const ico = b.on
    ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>'
    : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  return `<div class="badge${b.on ? ' on' : ''}"><div class="badge-head"><b>${esc(b.n)}</b><span class="badge-ico">${ico}</span></div><span>${esc(b.d)}</span><span class="st">${b.on ? 'Terbuka' : 'Terkunci'}</span></div>`;
}

const DEFAULT_GMV_ACHIEVEMENTS = {"periodRange":"Nov 2025 – Okt 2026","specials":[{"rank":2,"id":"ramadhan-2026","note":"Bukan bagian dari peringkat Top Driver GMV Bandara bulanan.","rankLabel":"Juara 2","title":"Program Khusus: Ramadhan Berkah 2026","monthLabel":"Maret 2026","period":"2026-03"},{"rank":1,"id":"peak-days-okt-2026","note":"Pencapaian khusus periode Peak Days Oktober 2026.","rankLabel":"Juara 1","title":"Peak Days Okt 2026","monthLabel":"Okt 2026","period":"2026-10"}],"summary":{"gold":5,"specialCount":2,"top4":1,"silver":2,"total":9,"bronze":1,"monthlyCount":7},"timeline":[{"rank":null,"label":"Nov 2025","rankLabel":"Mulai periode timeline","category":"start","period":"2025-11"},{"rank":1,"label":"Des 2025","rankLabel":"Juara 1","category":"monthly","period":"2025-12"},{"rank":null,"label":"Jan 2026","rankLabel":"Tidak ada pencapaian tercantum","category":"none","period":"2026-01"},{"rank":1,"label":"Feb 2026","rankLabel":"Juara 1","category":"monthly","period":"2026-02"},{"rank":null,"label":"Mar 2026","rankLabel":"Tidak ada pencapaian GMV Bandara bulanan tercantum","category":"none","period":"2026-03"},{"rank":1,"label":"Apr 2026","rankLabel":"Juara 1","category":"monthly","period":"2026-04"},{"rank":1,"label":"Mei 2026","rankLabel":"Juara 1","category":"monthly","period":"2026-05"},{"rank":null,"label":"Jun 2026","rankLabel":"Tidak ada pencapaian tercantum","category":"none","period":"2026-06"},{"rank":null,"label":"Jul 2026","rankLabel":"Tidak ada pencapaian tercantum","category":"none","period":"2026-07"},{"rank":4,"label":"Agu 2026","rankLabel":"Peringkat 4","category":"monthly","period":"2026-08"},{"rank":3,"label":"Sep 2026","rankLabel":"Juara 3","category":"monthly","period":"2026-09"},{"rank":2,"label":"Okt 2026","rankLabel":"Juara 2","category":"monthly","period":"2026-10"}]};

function gmvMedalIcon(rank) {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  if (rank === 4) return '4️⃣';
  return '•';
}

function getGmvBadgesForPeriod(gmv, period) {
  const data = gmv || DEFAULT_GMV_ACHIEVEMENTS;
  const out = [];
  const mItem = (data.timeline || []).find((x) => x.period === period && x.rank);
  if (mItem) out.push({ icon: gmvMedalIcon(mItem.rank), text: mItem.rankLabel + ' GMV Bandara', rank: mItem.rank });
  (data.specials || []).filter((s) => s.period === period).forEach((s) => {
    out.push({ icon: gmvMedalIcon(s.rank), text: s.rankLabel + ' ' + s.title.replace(/^Program Khusus:\s*/i, ''), rank: s.rank, special: true });
  });
  return out;
}

function renderGmvFullShowcase(gmv, filterMode) {
  const data = gmv || DEFAULT_GMV_ACHIEVEMENTS;
  const sum = data.summary || { total: 9, monthlyCount: 7, specialCount: 2, gold: 5, silver: 2, bronze: 1, top4: 1 };
  const fm = filterMode || 'all';
  let out = `<div class="gmv-strip">
    <div class="gmv-stat gold"><b>🥇 ${sum.gold}×</b><span>Juara 1</span></div>
    <div class="gmv-stat"><b>🥈 ${sum.silver}×</b><span>Juara 2</span></div>
    <div class="gmv-stat"><b>🥉 ${sum.bronze}×</b><span>Juara 3</span></div>
    <div class="gmv-stat"><b>4️⃣ ${sum.top4}×</b><span>Peringkat 4</span></div>
  </div>`;

  out += `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0">
    <span class="fineprint">Periode: <b>${esc(data.periodRange || 'Nov 2025 – Okt 2026')}</b> · Tren Q3–Q4 naik: Peringkat 4 → Juara 3 → Juara 2 + Juara 1 Peak Days</span>
    <div class="tabs" role="group" aria-label="Filter Pencapaian GMV">
      <button type="button" data-gmv-f="all" aria-pressed="${fm === 'all'}">Semua (${sum.total})</button>
      <button type="button" data-gmv-f="monthly" aria-pressed="${fm === 'monthly'}">Bulanan (${sum.monthlyCount})</button>
      <button type="button" data-gmv-f="special" aria-pressed="${fm === 'special'}">Program Khusus (${sum.specialCount})</button>
    </div>
  </div>`;

  if (fm === 'all' || fm === 'special') {
    out += '<div class="gmv-specials-grid">';
    (data.specials || []).forEach((sp) => {
      out += `<article class="gmv-special-card">
        <div class="sp-top"><span class="hud-tag">${esc(sp.monthLabel)}</span><span class="sp-rank">${gmvMedalIcon(sp.rank)} ${esc(sp.rankLabel)}</span></div>
        <div class="sp-title">${esc(sp.title)}</div>
        <div class="sp-note">${esc(sp.note)}</div>
      </article>`;
    });
    out += '</div>';
  }

  if (fm === 'all' || fm === 'monthly') {
    const tlItems = fm === 'monthly'
      ? (data.timeline || []).filter((x) => x.rank)
      : (data.timeline || []);
    out += '<div class="gmv-tl-grid">';
    tlItems.forEach((it) => {
      const cls = it.rank === 1 ? 'has-win rank-1' : (it.rank ? 'has-win' : 'is-empty');
      out += `<div class="gmv-tl-item ${cls}">
        <span class="gmv-tl-mon">${esc(it.label)}</span>
        <div class="gmv-tl-val">${it.rank ? '<span>' + gmvMedalIcon(it.rank) + '</span>' : ''}<span>${esc(it.rank ? it.rankLabel : (it.category === 'start' ? 'Mulai' : '—'))}</span></div>
        ${!it.rank ? '<span class="gmv-tl-note">' + esc(it.rankLabel) + '</span>' : '<span class="gmv-tl-note">Top Driver GMV Bandara</span>'}
      </div>`;
    });
    out += '</div>';
  }
  return out;
}



function computeGamificationModel(m) {
  const ms = Array.isArray(m.monthlyStats) ? m.monthlyStats : [];
  const cs = m.driverCareerStats || {};
  const gmv = m.gmvAchievements || DEFAULT_GMV_ACHIEVEMENTS;
  const gSum = gmv.summary || { total: 9, gold: 5, silver: 2, bronze: 1, top4: 1 };

  const totalTrips = cs.totalTrips12m || ms.reduce((s, x) => s + Number(x.trips || 0), 0);
  const totalExecKm = cs.totalExecKm || ms.reduce((s, x) => s + Number(x.execKm || 0), 0);
  const totalOdoKm = cs.totalOdoKm || ms.reduce((s, x) => s + Number(x.odoKm || 0), 0);
  const totalFiveStar = cs.totalFiveStarTrips || ms.reduce((s, x) => s + Number(x.fiveStarTrips || 0), 0);

  // 1. Career XP & Level
  // 10 XP per trip + 1 XP per 10 exec km + 15 XP per 5-star + 500 XP per GMV Gold + 250 per other trophy
  const xp = Math.round(
    totalTrips * 10 +
    totalExecKm * 0.1 +
    totalFiveStar * 15 +
    (gSum.gold || 0) * 500 +
    Math.max(0, (gSum.total || 0) - (gSum.gold || 0)) * 250
  );
  const xpPerLevel = 1800;
  const level = Math.max(1, Math.floor(xp / xpPerLevel) + 1);
  const curLevelXp = xp % xpPerLevel;
  const levelPct = Math.min(100, Math.round((curLevelXp / xpPerLevel) * 100));
  const rankTitle = level >= 12 ? 'Kapten Bandara · Rank S' : (level >= 8 ? 'Navigator EV · Rank A' : 'Mitra Andalan · Rank B');

  // Season Pass Milestones
  const passMilestones = [
    { target: 500, label: '500 Trip', reward: 'Lencana Perintis' },
    { target: 1000, label: '1.000 Trip', reward: 'Klub Seribu Trip' },
    { target: 1500, label: '1.500 Trip', reward: 'Elit Bandara Soetta' },
    { target: 2000, label: '2.000 Trip', reward: 'Legenda Taksi Langit' }
  ];
  let foundNext = false;
  const seasonPass = passMilestones.map((node) => {
    const done = totalTrips >= node.target;
    const isNext = !done && !foundNext;
    if (isNext) foundNext = true;
    return { ...node, done, isNext };
  });

  // 2. Eco-Impact EV (VinFast VF e34 vs avg petrol taxi ~0.125 kg CO2/km; 1 mature tree absorbs ~21 kg CO2/yr)
  const ecoBaseKm = Math.max(totalExecKm, totalOdoKm || 0);
  const co2SavedKg = Math.round(ecoBaseKm * 0.125);
  const co2SavedTonNum = co2SavedKg / 1000;
  const co2SavedTon = co2SavedTonNum.toFixed(2).replace('.', ',');
  const treesEq = Math.max(1, Math.round(co2SavedKg / 21));
  const fuelSavedLiters = Math.round(ecoBaseKm / 11.5);
  const fuelTanksEq = Math.max(1, Math.round(fuelSavedLiters / 45));
  const jktSbyPpEq = Math.max(1, Math.round(ecoBaseKm / 1560));

  const ecoStagesRaw = [
    { ton: 1, name: 'Penggerak Hijau' },
    { ton: 5, name: 'Pahlawan Udara Bersih' },
    { ton: 9, name: 'Penjaga Langit Biru' },
    { ton: 15, name: 'Duta Nol Emisi' }
  ];
  let activeEcoIdx = 0;
  ecoStagesRaw.forEach((st, idx) => { if (co2SavedTonNum >= st.ton) activeEcoIdx = idx; });
  const ecoTier = ecoStagesRaw[activeEcoIdx].name;
  const nextEcoStage = ecoStagesRaw[activeEcoIdx + 1] || null;
  const ecoNextPct = nextEcoStage
    ? Math.min(100, Math.round(((co2SavedTonNum - ecoStagesRaw[activeEcoIdx].ton) / (nextEcoStage.ton - ecoStagesRaw[activeEcoIdx].ton)) * 100))
    : 100;
  const ecoStages = ecoStagesRaw.map((st, idx) => ({
    ...st,
    done: idx < activeEcoIdx,
    active: idx === activeEcoIdx,
    next: idx === activeEcoIdx + 1
  }));
  const ecoSimRoutes = [
    { id: 'pik', label: 'PIK / Pluit', km: 18, normalMin: '20–30 mnt', peakMin: '35–50 mnt' },
    { id: 'sudirman', label: 'Sudirman / Thamrin', km: 30, normalMin: '35–45 mnt', peakMin: '55–80 mnt' },
    { id: 'scbd', label: 'SCBD / Kuningan', km: 33, normalMin: '40–50 mnt', peakMin: '60–85 mnt' },
    { id: 'bsd', label: 'BSD / Tangsel', km: 34, normalMin: '35–45 mnt', peakMin: '50–70 mnt' },
    { id: 'jaksel', label: 'Jakarta Selatan', km: 38, normalMin: '45–60 mnt', peakMin: '70–95 mnt' },
    { id: 'depok', label: 'Depok / Cinere', km: 48, normalMin: '55–70 mnt', peakMin: '80–110 mnt' },
    { id: 'bekasi', label: 'Bekasi', km: 52, normalMin: '60–75 mnt', peakMin: '85–120 mnt' },
    { id: 'bogor', label: 'Bogor / Sentul', km: 82, normalMin: '75–95 mnt', peakMin: '105–140 mnt' }
  ];

  // 3. Personal Best / Hall of Fame
  const peakTripsMonth = ms.slice().sort((a, b) => Number(b.trips || 0) - Number(a.trips || 0))[0] || null;
  const peakKmMonth = ms.slice().sort((a, b) => Number(b.execKm || 0) - Number(a.execKm || 0))[0] || null;
  const compIns = computePublicInsightsFromTrips(m.recentTrips || []);
  const longestKm = (m.insights && m.insights.longest && m.insights.longest.km) || compIns.longestKm || 0;
  const longestRoute = (m.insights && m.insights.longest && m.insights.longest.route) || compIns.longestDest || '-';
  const dSeries = Array.isArray(m.dailyEarningsSeries) ? m.dailyEarningsSeries : [];
  let bestDay = null;
  dSeries.forEach((d) => {
    const pure = Math.round(Number(d.fareAmount || 0) * 0.4179);
    if (!bestDay || pure > bestDay.pure) {
      bestDay = { date: d.dayDate, pure, orders: Number(d.ordersCount || 0) };
    }
  });

  // 4. Unlockable Interactive Badges
  const unlockableBadges = [
    {
      id: 'gmv-5gold',
      icon: '🥇',
      title: '5× Emas GMV',
      unlocked: (gSum.gold || 0) >= 5,
      short: 'Juara 1 sebanyak 5 kali dalam 12 bulan.',
      detail: 'Tercapai melalui Juara 1 GMV Bandara (Des 2025, Feb 2026, Apr 2026, Mei 2026) dan Juara 1 Peak Days Okt 2026.'
    },
    {
      id: 'comeback-q4',
      icon: '📈',
      title: 'Comeback Q3–Q4',
      unlocked: true,
      short: 'Peringkat naik 3 bulan beruntun.',
      detail: 'Progres konsisten dari Peringkat 4 (Agu 2026) → Juara 3 (Sep 2026) → Juara 2 + Juara 1 Peak Days (Okt 2026).'
    },
    {
      id: 'ramadhan-2026',
      icon: '🌙',
      title: 'Pejuang Ramadhan',
      unlocked: (gmv.specials || []).some((s) => s.id === 'ramadhan-2026'),
      short: 'Juara 2 Program Ramadhan Berkah 2026.',
      detail: 'Meraih Juara 2 pada program khusus Ramadhan Berkah Maret 2026 (terpisah dari peringkat GMV bulanan).'
    },
    {
      id: 'km-35k',
      icon: '🛣️',
      title: 'Penjelajah 35K KM',
      unlocked: totalExecKm >= 35000,
      short: 'Menembus 35.000 km jarak berpenumpang.',
      detail: 'Total jarak berpenumpang tercatat ' + nf(totalExecKm) + ' km dari ' + Number(totalOdoKm || 0).toLocaleString('id-ID') + ' km ODO.'
    },
    {
      id: 'perfect-service',
      icon: '⭐',
      title: 'Layanan Sempurna',
      unlocked: totalFiveStar >= 250,
      short: 'Rating 5,0 ★ & 100% penerimaan.',
      detail: 'Mengumpulkan ' + Number(totalFiveStar).toLocaleString('id-ID') + ' penilaian bintang 5 penuh sepanjang periode 12 bulan.'
    },
    {
      id: 'target-1500',
      icon: '🎯',
      title: 'Elit 1.500 Trip',
      unlocked: totalTrips >= 1500,
      short: 'Target berikutnya: 1.500 trip tercapai.',
      detail: 'Saat ini di ' + Number(totalTrips).toLocaleString('id-ID') + ' / 1.500 trip (kurang ' + Math.max(0, 1500 - totalTrips) + ' trip lagi untuk membuka lencana ini).'
    },
    {
      id: 'eco-langit-biru',
      icon: '🌿',
      title: 'Penjaga Langit Biru',
      unlocked: co2SavedTonNum >= 9,
      short: 'Menghemat 9+ ton CO₂ dengan armada 100% EV.',
      detail: 'Hanya dari 1 unit taksi listrik Green SM (VinFast VF e34) tanpa emisi knalpot sejauh ' + Number(ecoBaseKm).toLocaleString('id-ID') + ' km, menghemat ±' + co2SavedTon + ' ton CO₂ (setara ' + treesEq.toLocaleString('id-ID') + ' pohon).'
    }
  ];

  // 5. Territory Mastery (from areas & terminal breakdown)
  const tb = compIns.terminalBreakdown || {};
  const allAreas = (m.areas && (m.areas.all || m.areas.month)) || {};
  const masteryRaw = [
    { name: 'Terminal 3 Soetta', count: (tb.T3 || 0) + (allAreas.soetta_t3 ? (allAreas.soetta_t3.totalDays || allAreas.soetta_t3 || 0) : 0), unit: 'aktivitas' },
    { name: 'Terminal 2 Soetta', count: (tb.T2 || 0) + (allAreas.soetta_t2 ? (allAreas.soetta_t2.totalDays || allAreas.soetta_t2 || 0) : 0), unit: 'aktivitas' },
    { name: 'Terminal 1 Soetta', count: (tb.T1 || 0) + (allAreas.soetta_t1 ? (allAreas.soetta_t1.totalDays || allAreas.soetta_t1 || 0) : 0), unit: 'aktivitas' },
    ...AREAS.filter((a) => !a.id.startsWith('soetta_')).map((a) => {
      const val = allAreas[a.id];
      const cnt = typeof val === 'object' ? (val.totalDays || 0) : Number(val || 0);
      return { name: a.s, count: cnt, unit: 'hari aktif' };
    })
  ].filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 6);

  const maxM = Math.max(1, ...masteryRaw.map((x) => x.count));
  const masteryList = masteryRaw.map((x) => {
    const ratio = x.count / maxM;
    const tier = ratio >= 0.75 ? 'Master' : (ratio >= 0.45 ? 'Ahli' : (ratio >= 0.2 ? 'Andal' : 'Pemula'));
    const pctW = Math.max(18, Math.round(ratio * 100));
    return { ...x, tier, pctW };
  });

  // 6. Live Quests (Active Goals)
  const routePct = (m.route && Number(m.route.pct)) || 0;
  const streakDays = (m.safety && Number(m.safety.streak)) || 0;
  const nextMilestone = seasonPass.find((n) => !n.done) || seasonPass[seasonPass.length - 1];
  const passPct = Math.min(100, Math.round((totalTrips / nextMilestone.target) * 100));
  const liveQuests = [
    { title: 'Target Kilometer Bulanan', prog: routePct + '%', pct: Math.min(100, routePct) },
    { title: 'Menuju ' + nextMilestone.label, prog: Number(totalTrips).toLocaleString('id-ID') + ' / ' + Number(nextMilestone.target).toLocaleString('id-ID'), pct: passPct },
    { title: 'Rangkaian Hari Aman', prog: streakDays + ' hari', pct: Math.min(100, Math.max(15, streakDays * 10)) }
  ];

  return {
    xp, level, curLevelXp, xpPerLevel, levelPct, rankTitle,
    seasonPass, liveQuests,
    eco: { ecoBaseKm, co2SavedKg, co2SavedTon, co2SavedTonNum, treesEq, fuelSavedLiters, fuelTanksEq, jktSbyPpEq, ecoTier, ecoStages, nextEcoStage, ecoNextPct, ecoSimRoutes },
    hof: { peakTripsMonth, peakKmMonth, longestKm, longestRoute, bestDay },
    unlockableBadges,
    masteryList
  };
}

let lastRenderedPublicModel = null;

let reconRoutesMod = null;
let reconRoutesLoading = false;
function ensureReconRoutesLoaded(onReady) {
  if (reconRoutesMod) return reconRoutesMod;
  if (!reconRoutesLoading) {
    reconRoutesLoading = true;
    import('./routes-recon.js?v=80')
      .then((mod) => {
        reconRoutesMod = mod;
        reconRoutesLoading = false;
        if (typeof onReady === 'function') onReady();
      })
      .catch(() => { reconRoutesLoading = false; });
  }
  return null;
}


async function openEcoPosterModal(m) {
  try {
    const mod = await import('./poster-gen.js?v=80');
    mod.openEcoPosterModal(m, {
      esc,
      getTheme: () => currentTheme,
      getLang: () => ui.lang,
      getPublished: () => published,
      buildPublicModel,
      computeGamificationModel,
      DEFAULT_GMV_ACHIEVEMENTS
    });
  } catch (err) {
    alert('Gagal membuka generator poster. Silakan muat ulang halaman dan coba lagi.');
  }
}

let __tlRouteArchive = null;
let __tlRoutesByMonth = null;
let __tlRouteMonthsAsc = [];
let __tlRouteArchiveLoading = false;
async function ensureRouteArchiveLoaded(rerenderFn) {
  if (__tlRouteArchive || __tlRouteArchiveLoading) return;
  __tlRouteArchiveLoading = true;
  try {
    const r = await fetch('./routes-history.json?v=81', { cache: 'no-cache' });
    if (r.ok) {
      const data = await r.json();
      __tlRouteArchive = data;
      const byM = {};
      const list = Array.isArray(data.trips) ? data.trips : [];
      for (let i = 0; i < list.length; i++) {
        const x = list[i];
        const mk = String(x.d || '').slice(0, 7);
        if (!mk) continue;
        if (!byM[mk]) byM[mk] = [];
        byM[mk].push({
          date: x.d,
          time: x.t,
          origin: x.o,
          destination: x.x,
          km: x.k,
          isAirport: x.a === 1,
          isReconstructed: x.r === 1,
          isSpecial: x.s === 1
        });
      }
      __tlRoutesByMonth = byM;
      __tlRouteMonthsAsc = Object.keys(byM).sort();
      if (typeof rerenderFn === 'function') rerenderFn();
    }
  } catch (e) {
  } finally {
    __tlRouteArchiveLoading = false;
  }
}

// Bagian "Mitra via Taksi Langit": daftar nama samaran per depot (data: mitra-data.js).
// Daftar mitra diambil langsung dari database (/api/mitra-publik, sudah tersamar di server),
// jadi ikut berubah begitu status diubah di halaman /kelola/. mitra-data.js hanya cadangan kalau API gagal.
let mitraLive = null;
let mitraLiveAt = '';
let mitraLiveLoading = false;
function loadMitraLive() {
  if (mitraLive || mitraLiveLoading) return;
  mitraLiveLoading = true;
  fetch('/api/mitra-publik', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || !d.ok || !Array.isArray(d.list) || !d.list.length) return;
      mitraLive = d.list;
      mitraLiveAt = d.updatedAt || '';
      const sec = document.getElementById('mitraTaksiLangit');
      if (sec) sec.outerHTML = renderMitraTlSection();
    })
    .catch(() => {})
    .finally(() => { mitraLiveLoading = false; });
}
function mitraUpdatedLabel() {
  const t = Date.parse(mitraLiveAt || '');
  if (!t) return MITRA_TL_UPDATED;
  return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
}

function renderMitraTlSection() {
  loadMitraLive();
  const list = Array.isArray(mitraLive) ? mitraLive : Array.isArray(MITRA_TL) ? MITRA_TL : [];
  if (!list.length) return '';
  const f = ['all', 'ok', 'pr'].includes(ui.mitraTlFilter) ? ui.mitraTlFilter : 'all';
  const nOk = list.filter((r) => r[2] === 'ok').length;
  const nPr = list.length - nOk;
  const byDepot = {};
  list.forEach((r) => { (byDepot[r[1]] = byDepot[r[1]] || []).push(r); });
  const depots = Object.keys(byDepot).sort((a, b) => {
    const oa = byDepot[a].filter((r) => r[2] === 'ok').length;
    const ob = byDepot[b].filter((r) => r[2] === 'ok').length;
    const la = a === 'Depot menyusul', lb = b === 'Depot menyusul';
    if (la !== lb) return la ? 1 : -1;
    return ob - oa || byDepot[b].length - byDepot[a].length || a.localeCompare(b, 'id');
  });
  const chip = (id, txt, n) => `<button type="button" class="mtl-chip" data-mtl-filter="${id}" aria-pressed="${f === id}">${txt} <span>${n}</span></button>`;
  const cards = depots.map((d) => {
    const rows = byDepot[d].slice().sort((a, b) => (a[2] === b[2] ? 0 : a[2] === 'ok' ? -1 : 1)).filter((r) => f === 'all' || r[2] === f);
    if (!rows.length) return '';
    return `<article class="mtl-depot">
      <header><b>📍 ${esc(d)}</b><span>${rows.length} orang</span></header>
      <ul>${rows.map((r) => `<li class="mtl-person is-${r[2]}"><span class="mtl-av" aria-hidden="true">${esc(r[0].charAt(0))}</span><span class="mtl-name">${esc(r[0])}</span><span class="mtl-badge">${r[2] === 'ok' ? '✓ Bergabung' : 'Proses'}</span></li>`).join('')}</ul>
    </article>`;
  }).join('');
  return `<section class="panel dd-panel mtl" id="mitraTaksiLangit" aria-labelledby="mtlTitle">
    <div class="mtl-head">
      <span class="dd-kicker mtl-kicker">🤝 Bukti nyata</span>
      <h2 id="mtlTitle">Mitra Bergabung via Taksi Langit</h2>
      <p class="fineprint" style="margin:0">Calon mitra pengemudi Green SM yang kami dampingi dari daftar sampai serah terima unit. Nama disamarkan demi privasi.</p>
    </div>
    <div class="mtl-stats">
      <div class="mtl-stat is-ok"><b>${nOk}</b><span>Sudah Bergabung</span></div>
      <div class="mtl-stat is-pr"><b>${nPr}</b><span>Dalam Proses</span></div>
      <div class="mtl-stat"><b>${depots.filter((d) => d !== 'Depot menyusul').length}</b><span>Depot</span></div>
    </div>
    <div class="mtl-chips" role="group" aria-label="Saring status">${chip('all', 'Semua', list.length)}${chip('ok', 'Sudah Bergabung', nOk)}${chip('pr', 'Dalam Proses', nPr)}</div>
    <div class="mtl-grid">${cards}</div>
    <p class="fineprint" style="margin:0">Diperbarui ${esc(mitraUpdatedLabel())}. Yang batal tidak ditampilkan.</p>
  </section>`;
}

function renderMitraJoinFormHtml(formId) {
  return `<form id="${formId}" class="mitra-join-form" data-mitra-join-form="1" data-t0="${Date.now()}" novalidate>
    <input type="text" name="mfWebsite" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0" />
    <p class="fineprint" style="margin:0 0 10px">Isian 1–7 sama dengan formulir referral resmi Green SM, jadi data Anda langsung bisa kami teruskan tanpa ada yang terlewat.</p>
    <div class="mitra-form-grid">
      <label class="mf-field">
        <span>1. Nama Lengkap (sesuai KTP) *</span>
        <input type="text" name="mfName" required maxlength="60" placeholder="Contoh: Budi Santoso" autocomplete="name" />
      </label>
      <label class="mf-field">
        <span>2. Nomor WhatsApp Aktif *</span>
        <input type="tel" name="mfPhone" required maxlength="18" placeholder="Contoh: 62812xxxxxxxx" autocomplete="tel" />
      </label>
      <fieldset class="mf-field mf-radio-group" data-mf-group="mfGender">
        <legend>3. Jenis Kelamin *</legend>
        <div class="mf-radios">
          <label class="mf-radio"><input type="radio" name="mfGender" value="Laki-Laki" /><span>Laki-Laki</span></label>
          <label class="mf-radio"><input type="radio" name="mfGender" value="Perempuan" /><span>Perempuan</span></label>
        </div>
      </fieldset>
      <label class="mf-field">
        <span>4. Depot Tujuan Pendaftaran *</span>
        <select name="mfDepot" required>
          <option value="">— Pilih depot —</option>
          ${DEPOTS.map((d) => `<option value="${d}">${d}</option>`).join('')}
          <option value="Belum tahu">Belum tahu, tolong beri info</option>
        </select>
      </label>
      <label class="mf-field">
        <span>5. Nomor SIM *</span>
        <input type="text" name="mfSim" required inputmode="numeric" maxlength="20" placeholder="16 digit, sama dengan NIK" autocomplete="off" data-sim-count="1" />
        <small class="sim-count" aria-live="polite">Nomor SIM sekarang 16 digit, sama dengan NIK di KTP.</small>
      </label>
      <label class="mf-field">
        <span>Jenis SIM *</span>
        <select name="mfSimType">
          <option value="SIM A">SIM A</option>
          <option value="SIM A Umum">SIM A Umum</option>
          <option value="SIM BI Umum">SIM BI Umum</option>
        </select>
      </label>
      <fieldset class="mf-field mf-radio-group mf-wide" data-mf-group="mfExp">
        <legend>6. Pernah punya pengalaman di layanan serupa? (Grab, Gojek, Blue Bird, inDrive, Maxim, Lalamove, dll.) *</legend>
        <div class="mf-radios">
          <label class="mf-radio"><input type="radio" name="mfExp" value="Ya" data-mf-exp="1" /><span>Ya</span></label>
          <label class="mf-radio"><input type="radio" name="mfExp" value="Tidak" data-mf-exp="1" /><span>Tidak</span></label>
        </div>
      </fieldset>
      <fieldset class="mf-field mf-radio-group mf-wide" data-mf-group="mfExpDur" data-mf-expdur="1" hidden>
        <legend>7. Berapa lama aktif di layanan tersebut? *</legend>
        <div class="mf-radios">
          ${EXP_DURATIONS.map((d) => `<label class="mf-radio"><input type="radio" name="mfExpDur" value="${d}" /><span>${d}</span></label>`).join('')}
        </div>
      </fieldset>
    </div>

    <div class="kicker" style="margin-top:14px">Checklist Persyaratan Calon Mitra (Wajib Dicentang)</div>
    <div class="mf-checklist">
      <label class="mf-chk-item"><input type="checkbox" name="mfReq" value="Usia 21-54 tahun & sehat jasmani/rohani" /><span>Berusia <b>21 – 54 tahun</b>, sehat jasmani &amp; rohani, serta berpenampilan rapi.</span></label>
      <label class="mf-chk-item"><input type="checkbox" name="mfReq" value="SIM A / A Umum / BI Umum aktif & pengalaman mengemudi min. 6 bulan" /><span>Memiliki <b>SIM A / SIM A Umum / SIM BI Umum</b> yang masih berlaku dan <b>pengalaman mengemudi minimal 6 bulan</b>.</span></label>
      <label class="mf-chk-item"><input type="checkbox" name="mfReq" value="Siap membawa e-KTP/IKD, fotokopi KK, SKCK & surat tes kesehatan (boleh menyusul)" /><span>Menyiapkan <b>e-KTP asli (atau IKD), fotokopi KK</b>, serta <b>SKCK dan surat tes kesehatan</b> (dua terakhir boleh menyusul).</span></label>
      <label class="mf-chk-item"><input type="checkbox" name="mfReq" value="Smartphone Android aktif & siap mengikuti pelatihan Green SM" /><span>Memiliki <b>smartphone Android</b> dengan GPS akurat &amp; siap mengikuti pelatihan Green SM.</span></label>
    </div>

    <div class="mf-status" data-mf-status="1" role="status" aria-live="polite"></div>

    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px">
      <span class="fineprint" style="margin:0">🔒 Data dikirim aman dan hanya digunakan untuk tindak lanjut info rekrutmen mitra.</span>
      <button type="submit" class="btn-primary" data-mf-submit="1">Kirim Pendaftaran Mitra →</button>
    </div>
  </form>`;
}

async function handleMitraJoinFormSubmit(form, sourceTag) {
  const statusEl = form.querySelector('[data-mf-status="1"]') || form.querySelector('#mfStatusMsg');
  const submitBtn = form.querySelector('[data-mf-submit="1"]') || form.querySelector('#mfSubmitBtn');
  const name = String((form.querySelector('[name="mfName"]') || {}).value || '').trim();
  const phone = String((form.querySelector('[name="mfPhone"]') || {}).value || '').trim();
  const simNo = String((form.querySelector('[name="mfSim"]') || {}).value || '').trim();
  const simType = String((form.querySelector('[name="mfSimType"]') || {}).value || 'SIM A').trim();
  const depot = String((form.querySelector('[name="mfDepot"]') || {}).value || '').trim();
  const radioVal = (n) => String((form.querySelector('input[name="' + n + '"]:checked') || {}).value || '');
  const gender = radioVal('mfGender');
  const experience = radioVal('mfExp');
  const expDuration = experience === 'Ya' ? radioVal('mfExpDur') : '';
  const reqBoxes = Array.from(form.querySelectorAll('input[name="mfReq"]'));
  const checkedReqs = reqBoxes.filter((b) => b.checked).map((b) => b.value);

  const setErr = (msg) => {
    if (statusEl) {
      statusEl.className = 'mf-status is-err';
      statusEl.textContent = msg;
    }
  };
  const fields = [
    ['mfName', checkName(name)],
    ['mfPhone', checkPhone(phone)],
    ['mfSim', checkSimNumber(simNo)],
    ['mfSimType', checkSimType(simType)],
    ['mfDepot', checkDepot(depot)],
    ['mfGender', checkGender(gender)],
    ['mfExp', checkExperience(experience)],
    ['mfExpDur', checkExpDuration(experience, expDuration)]
  ];
  const problems = [];
  fields.forEach(([fname, r]) => {
    const group = form.querySelector('[data-mf-group="' + fname + '"]');
    const input = group || form.querySelector('[name="' + fname + '"]');
    if (input) input.setAttribute('aria-invalid', r.error ? 'true' : 'false');
    if (r.error) problems.push(r.error);
  });
  if (problems.length) {
    setErr(problems.join(' '));
    const firstBad = form.querySelector('[aria-invalid="true"]');
    const focusEl = firstBad && (firstBad.matches('fieldset') ? firstBad.querySelector('input') : firstBad);
    if (focusEl && focusEl.focus) focusEl.focus();
    return;
  }
  const nameClean = fields[0][1].value;
  const phoneClean = fields[1][1].value;
  const simClean = fields[2][1].value;
  if (checkedReqs.length < reqBoxes.length) {
    if (statusEl) {
      statusEl.className = 'mf-status is-err';
      statusEl.textContent = 'Mohon centang seluruh ' + reqBoxes.length + ' persyaratan calon mitra (' + checkedReqs.length + '/' + reqBoxes.length + ' tercentang).';
    }
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim data...';
  }
  if (statusEl) {
    statusEl.className = 'mf-status';
    statusEl.textContent = '';
  }

  const payload = {
    name: nameClean,
    contact: phoneClean,
    role: 'Calon Mitra Driver Green SM',
    interestLevel: 'Pendaftaran Calon Mitra',
    simNumber: simClean,
    simType,
    depot,
    gender,
    experience,
    expDuration,
    requirementsChecked: checkedReqs,
    source: sourceTag || 'mitra-join-form',
    lang: ui.lang === 'en' ? 'en' : 'id',
    hp: String((form.querySelector('[name="mfWebsite"]') || {}).value || ''),
    fillMs: Date.now() - (Number(form.getAttribute('data-t0')) || Date.now())
  };

  try {
    const res = await fetch('/api/daftar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || out.ok === false) {
      setErr(out.error || 'Pendaftaran belum berhasil dikirim. Silakan coba lagi beberapa saat lagi.');
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Kirim Pendaftaran Mitra →'; }
      return;
    }
  } catch (err) {
    setErr('Koneksi bermasalah, pendaftaran belum terkirim. Periksa internet Anda lalu coba lagi.');
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Kirim Pendaftaran Mitra →'; }
    return;
  }

  form.innerHTML = `<div class="mf-success">
    <div style="font-size:1.9rem;line-height:1">✅</div>
    <b>Pendaftaran Calon Mitra Berhasil Dikirim!</b>
    <p>Terima kasih, <b>${esc(nameClean)}</b>. Data Anda (<b>${esc(toWa62(phoneClean))}</b> · <b>${esc(simType)} ${esc(simClean)}</b> · depot <b>${esc(depot)}</b>) dan seluruh 4 persyaratan telah tercatat.</p>
    <p><b>Langkah berikutnya:</b> kami akan menghubungi Anda lewat nomor di atas. Sementara itu, pastikan HP aktif dan dokumen SIM siap.</p>
  </div>`;
}

function openMitraJoinModal() {
  const existing = document.getElementById('mitraJoinModalBackdrop');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.id = 'mitraJoinModalBackdrop';
  backdrop.className = 'mitra-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'mitraModalTitle');

  backdrop.innerHTML = `<div class="mitra-modal panel-anim-outline">
    <div class="mitra-modal-head">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <h2 id="mitraModalTitle" style="margin:0;font-size:1.08rem">Formulir Minat Bergabung Mitra Green SM</h2>
          <span class="try-pill">📝 Daftar Sekarang</span>
        </div>
        <p class="fineprint" style="margin:4px 0 0">Lengkapi data diri dan centang persyaratan di bawah ini untuk mengajukan minat bergabung sebagai mitra pengemudi Green SM.</p>
      </div>
      <button type="button" class="mitra-modal-close" data-close-mitra-modal="1" aria-label="Tutup">✕</button>
    </div>
    <div style="margin-top:8px"><span class="hud-badge">Gratis · Tanpa Biaya</span></div>
    ${renderMitraJoinFormHtml('mitraJoinModalForm')}
  </div>`;

  const closeModal = () => {
    document.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeModal();
  };
  document.addEventListener('keydown', onKeyDown);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || (e.target && e.target.closest && e.target.closest('[data-close-mitra-modal]'))) {
      closeModal();
    }
  });

  const modalForm = backdrop.querySelector('#mitraJoinModalForm');
  if (modalForm) {
    modalForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      handleMitraJoinFormSubmit(modalForm, 'hero-mitra-popup');
    });
  }

  document.body.appendChild(backdrop);
  if (ui.lang === 'en') applyEnglishDomTranslation(backdrop);
}

/* ---------- Bagikan halaman & alamat per halaman (#/tab/sub) ---------- */
const PUB_TAB_IDS = ['daftar-driver', 'misi-hijau', 'ringkasan', 'keselamatan', 'panduan-mitra', 'pendapatan', 'rute', 'statistik', 'prestasi'];
const PRESTASI_SUBS = ['gmv', 'badges', 'safety'];

function applyHashToUi() {
  try {
    const parts = String(location.hash || '').replace(/^#\/?/, '').split('/');
    const t = parts[0], s = parts[1];
    if (!PUB_TAB_IDS.includes(t)) return false;
    ui.pubTab = t;
    if (t === 'panduan-mitra' && MITRA_SUBTABS.some((x) => x.id === s)) ui.mitraSub = s;
    if (t === 'prestasi' && PRESTASI_SUBS.includes(s)) ui.prestasiSubTab = s;
    return true;
  } catch (e) { return false; }
}

function currentPageId(m, curTab) {
  if (curTab === 'panduan-mitra') return 'panduan-mitra/' + (MITRA_SUBTABS.some((x) => x.id === ui.mitraSub) ? ui.mitraSub : 'baterai');
  if (curTab === 'prestasi') return 'prestasi/' + (ui.prestasiSubTab === 'safety' && m.safety ? 'safety' : (ui.prestasiSubTab === 'badges' ? 'badges' : 'gmv'));
  return curTab;
}

function collectShareFacts(m, gm) {
  const ms = Array.isArray(m.monthlyStats) ? m.monthlyStats : [];
  const cs = m.driverCareerStats || {};
  const gmv = m.gmvAchievements || DEFAULT_GMV_ACHIEVEMENTS;
  const gs = gmv.summary || {};
  const ser = Array.isArray(m.dailyEarningsSeries) ? m.dailyEarningsSeries : [];
  const best = ms.slice().sort((x, y) => Number(y.trips || 0) - Number(x.trips || 0))[0];
  const lg = (m.insights && m.insights.longest) || {};
  return {
    eco: gm.eco,
    antrean: ANTREAN_DATA,
    totT: cs.totalTrips12m || ms.reduce((s, x) => s + Number(x.trips || 0), 0),
    totK: cs.totalExecKm || ms.reduce((s, x) => s + Number(x.execKm || 0), 0),
    months: ms.length || 22,
    bestMonth: best ? { trips: Number(best.trips || 0), label: best.label } : null,
    earn: {
      days: ser.filter((d) => Number(d.ordersCount || 0) > 0).length,
      trips: ser.reduce((s, d) => s + Number(d.ordersCount || 0), 0),
      argo: ser.reduce((s, d) => s + Number(d.fareAmount || 0), 0)
    },
    gold: gs.gold, silver: gs.silver, bronze: gs.bronze, gmvTotal: gs.total,
    badgesUnlocked: gm.unlockableBadges.filter((b) => b.unlocked).length,
    badgesTotal: gm.unlockableBadges.length,
    streak: m.safety ? Number(m.safety.streak || 0) : 0,
    safetyLevel: m.safety ? m.safety.level : '',
    longest: { km: lg.km || (gm.hof && gm.hof.longestKm) || '', route: lg.route || (gm.hof && gm.hof.longestRoute) || '' },
    routeCount: gm.masteryList ? gm.masteryList.length : 0,
    phrases: AIRPORT_PHRASES.length,
    troubleshoot: VFE34_TROUBLESHOOT.length,
    safetyArticles: SAFETY_ARTICLES.length,
    safetyQuiz: SAFETY_QUIZ.length
  };
}

function afterHomeRender(m, gm, curTab, root) {
  const id = currentPageId(m, curTab);
  try {
    const want = '#/' + id;
    if (location.hash !== want) history.replaceState(null, '', location.pathname + location.search + want);
  } catch (e) { /* hash opsional */ }
  const bar = document.createElement('div');
  bar.className = 'share-bar';
  bar.innerHTML = '<button type="button" class="share-page-btn" data-share-page="' + id + '">📤 <span>Bagikan halaman ini</span></button><small>Poster 9:16 + narasi + caption</small>';
  let anchor = null;
  if (curTab === 'panduan-mitra') anchor = root.querySelector('.mitra-subnav');
  else if (curTab === 'prestasi') anchor = root.querySelector('.tabs[aria-label="Sub-Tab Prestasi"]');
  if (!anchor) anchor = root.querySelector('.pub-nav-tabs');
  // Satu tombol bagikan saja, di akhir halaman.
  bar.classList.add('share-bar-foot');
  root.appendChild(bar);
}

async function openPageShareModal(id) {
  const m = lastRenderedPublicModel;
  if (!m) return;
  try {
    const mod = await import('./share-page.js?v=80');
    const info = mod.getPageInfo(id, collectShareFacts(m, computeGamificationModel(m)));
    mod.openPageShare(info, { theme: currentTheme });
  } catch (err) {
    alert('Gagal membuka menu bagikan. Silakan muat ulang halaman dan coba lagi.');
  }
}

if (typeof window !== 'undefined' && !window.__tlHashHooked) {
  window.__tlHashHooked = true;
  window.addEventListener('hashchange', () => {
    if (!lastRenderedPublicModel) return;
    if (applyHashToUi() && document.getElementById('home')) renderHome(lastRenderedPublicModel, document.getElementById('home'), '');
  });
}

function renderHome(m, el, banner) {
  lastRenderedPublicModel = m;
  const v = m.vis || VIS_DEF;
  const p = ui.period;
  const P = (m.periods && m.periods[p]) || {};
  let op = m.opStatus || { state: 'aktif', label: 'Aktif Beroperasi · Bandara Soetta' };
  // Status sementara (mis. libur) kembali otomatis ke aktif pada tanggal `until` (WIB).
  if (op.until && new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10) >= op.until) {
    op = { state: 'aktif', label: 'Aktif Beroperasi · Bandara Soetta' };
  }
  const opCls = op.state === 'aktif' ? 'aktif' : (op.state === 'off' ? 'off' : 'cuti');
  const gmv = m.gmvAchievements || DEFAULT_GMV_ACHIEVEMENTS;
  const gm = computeGamificationModel(m);

  const hasDailyEarn = v.dailyEarnings !== false && Array.isArray(m.dailyEarningsSeries) && m.dailyEarningsSeries.length > 0;
  const hasMonthlyStats = Array.isArray(m.monthlyStats) && m.monthlyStats.length > 0;
  const tLbl = tr(ui.lang, 'tabs');
  const pubTabs = [
    { id: 'daftar-driver', lbl: tLbl['daftar-driver'] || 'Daftar Driver', ico: '🚕', featured: true },
    { id: 'misi-hijau', lbl: tLbl['misi-hijau'], ico: '🌿' },
    { id: 'ringkasan', lbl: tLbl.ringkasan, ico: '⚡' },
    { id: 'keselamatan', lbl: tLbl.keselamatan, ico: '🛡️' },
    { id: 'panduan-mitra', lbl: tLbl['panduan-mitra'], ico: '🚕' }
  ];
  if (hasDailyEarn) pubTabs.push({ id: 'pendapatan', lbl: tLbl.pendapatan, ico: '💰' });
  pubTabs.push({ id: 'rute', lbl: tLbl.rute, ico: '🗺️' });
  if (hasMonthlyStats) pubTabs.push({ id: 'statistik', lbl: tLbl.statistik, ico: '📊' });
  pubTabs.push({ id: 'prestasi', lbl: tLbl.prestasi, ico: '🏆' });

  const curTab = pubTabs.some((tb) => tb.id === ui.pubTab) ? ui.pubTab : 'daftar-driver';

  let heroHost = el.querySelector('#pubHeroMount');
  let bodyHost = el.querySelector('#pubBodyMount');
  if (!heroHost || !bodyHost) {
    el.innerHTML = '<div class="pub-shell"><div id="pubHeroMount"></div><div class="pub-tab-body" id="pubBodyMount"></div></div>';
    heroHost = el.querySelector('#pubHeroMount');
    bodyHost = el.querySelector('#pubBodyMount');
  }

  // Mount Hero & Airport Animation ONCE so tab/chart/simulator clicks never flicker or reset the 60s cycle
  if (!heroHost.firstElementChild) {
    heroHost.innerHTML = `<section class="hero-unified">
    <div class="scenebox scene-stage${ui.scenePaused ? ' is-paused' : ''}" id="airportSceneStage" data-sky-phase="${(SCENE_PHASES[ui.scenePhaseIdx || 0] || SCENE_PHASES[0]).id}">
      <div class="scene-hud-top">
        <div class="scene-hud-pill scene-phase-only" title="Fase Waktu Berjalan (Siklus Otomatis 1 Menit)">
          <span class="scene-phase-badge" id="scenePhaseBadge">${(SCENE_PHASES[ui.scenePhaseIdx || 0] || SCENE_PHASES[0]).icon} ${(SCENE_PHASES[ui.scenePhaseIdx || 0] || SCENE_PHASES[0]).label}</span>
        </div>
      </div>
      ${buildSceneSvg(ui.sceneTerm)}
    </div>
    <div class="hero-hud-foot">
      <div class="hero-hud-top">
        <div class="hero-hud-title">
          <h1>${m.name ? 'Perjalanan ' + esc(m.name) : 'Taksi Langit · Green SM'}</h1>
          <span>Armada Taksi Listrik VinFast VF e34 · Bandara Soekarno-Hatta</span>
        </div>
        <div class="hud-badges" aria-label="Pencapaian Pengemudi">
          <button type="button" class="hud-badge eco-hero-btn" data-jump-eco="1" title="Lihat Misi Hijau EV &amp; Dampak Lingkungan">🌿 ${esc(gm.eco.ecoTier)}</button>
          <button type="button" class="hud-badge gold btn-trophy" data-open-trophy="1" title="Buka Lemari Trofi GMV Bandara">🏆 ${(gmv.summary && gmv.summary.gold) || 5}× Juara 1 GMV</button>
          <span class="hud-badge gold">★ 5,0 · Rank S</span>
          <span class="hud-badge">100% Penerimaan</span>
        </div>
      </div>
      <div class="hero-hud-bottom">
        <div class="hero-status-row">
          <div class="op-status"><span class="op-dot ${opCls}" aria-hidden="true"></span><span>Status: <b>${esc(op.label)}</b></span></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button type="button" class="pwa-install-btn" data-pwa-install="1">📲 ${tr(ui.lang, 'installBtn')}</button></div>
      </div>
    </div>
  </section>`;

  }

  let h = '';
  h += banner || '';

  const colsCls = pubTabs.length >= 8 ? ' cols-8' : pubTabs.length >= 7 ? ' cols-7' : pubTabs.length === 6 ? ' cols-6' : pubTabs.length === 5 ? ' cols-5' : pubTabs.length === 3 ? ' cols-3' : pubTabs.length === 2 ? ' cols-2' : '';
  h += `<nav class="pub-nav-tabs${colsCls}" role="tablist" aria-label="Navigasi Utama">`;
  pubTabs.forEach((tb) => {
    h += `<button type="button" class="pub-nav-btn${tb.featured ? ' is-campaign' : ''}" role="tab" data-pub-tab="${tb.id}" aria-selected="${curTab === tb.id}"><span aria-hidden="true">${tb.ico}</span><span>${tb.lbl}</span></button>`;
  });
  h += '</nav>';

  // === TAB UTAMA: DAFTAR DRIVER (Pendaftaran Mitra Pengemudi) ===
  if (curTab === 'daftar-driver') {
    const waLink = 'https://wa.me/62895395110000?text=' + encodeURIComponent('Halo Taksi Langit, saya ingin tanya pendaftaran mitra pengemudi Green SM.');
    h += `<section class="dd-hero" id="daftarDriverHero">
      <span class="dd-kicker">🚕 Pendaftaran Mitra Pengemudi · Taksi Listrik Green SM</span>
      <h2>Jadi Mitra Pengemudi Taksi Listrik Green SM</h2>
      <p>Kerja dengan mobil listrik VinFast, tanpa biaya bensin. Isi formulir singkat, tim kami bantu arahkan ke depot rekrutmen terdekat.</p>
      <div class="dd-cta-row">
        <button type="button" class="dd-cta-main" data-open-mitra-modal="1">🚕 Daftar Sekarang</button>
        <a class="dd-cta-wa" href="${waLink}" target="_blank" rel="noopener">💬 Tanya via WhatsApp</a>
      </div>
    </section>
    <section class="panel dd-panel">
      <h2>Benefit Mitra Pengemudi</h2>
      <div class="dd-benefits">
        <div class="dd-benefit"><span>🎓</span><b>Bonus insentif selama training</b></div>
        <div class="dd-benefit"><span>🛡️</span><b>Jaminan pendapatan</b></div>
        <div class="dd-benefit"><span>🏆</span><b>Bonus kinerja</b></div>
        <div class="dd-benefit"><span>⚡</span><b>Charging gratis</b></div>
      </div>
    </section>
    <section class="panel dd-panel">
      <h2>Skema Pendaftaran</h2>
      <ol class="dd-steps">
        <li><b>Isi formulir</b> di situs ini: nama, nomor WhatsApp, jenis kelamin, depot, nomor SIM, dan pengalaman. Isiannya sama dengan formulir referral resmi Green SM.</li>
        <li><b>Verifikasi berkas</b>: e-KTP, Kartu Keluarga, SKCK aktif, SIM A / A Umum / BI Umum, rekening atas nama pribadi.</li>
        <li><b>Wawancara dan tes mengemudi</b> dengan VinFast di depot rekrutmen Green SM.</li>
        <li><b>Training</b> layanan, keselamatan, aplikasi pengemudi, dan pengisian daya.</li>
        <li><b>Serah terima unit</b>, lalu mulai beroperasi.</li>
      </ol>
      <p class="fineprint">Syarat umum: usia 21–54 tahun, pengalaman mengemudi minimal 6 bulan, smartphone Android dengan GPS. Syarat resmi bisa berubah; pastikan di kanal resmi Green SM. <a href="/gabung-mitra-green-sm/">Baca syarat lengkap →</a></p>
    </section>`;
    h += renderMitraTlSection();
  }

  // === TAB UTAMA: PENJAGA LANGIT BIRU · MISI HIJAU EV ===
  if (curTab === 'misi-hijau') {
    const activeSim = gm.eco.ecoSimRoutes.find((r) => r.id === ui.ecoSimRoute) || gm.eco.ecoSimRoutes[0];
    const simCo2 = (activeSim.km * 0.125).toFixed(2).replace('.', ',');
    const simFuel = (activeSim.km / 11.5).toFixed(1).replace('.', ',');

    h += `<section class="eco-hero-banner" id="ecoCampaignHero">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <span class="eco-hero-kicker">${tr(ui.lang, 'ecoBannerKicker')}</span>
        <span class="hud-badge eco-hero-btn" style="cursor:default">Tier Aktif: ${esc(gm.eco.ecoTier)}</span>
      </div>
      <h2>${tr(ui.lang, 'ecoTitle')}</h2>
      <div class="eco-one-unit-banner"><span class="eco-one-unit-badge">${tr(ui.lang, 'oneUnitBadge')}</span><span>${tr(ui.lang, 'oneUnitText')}</span></div>
      <p class="eco-hero-lead">${tr(ui.lang, 'ecoLead')}</p>

      <div class="eco-grid" style="margin-top:2px">
        <div class="eco-card"><span>Emisi CO₂ Dihemat</span><b>${esc(gm.eco.co2SavedTon)} ton</b><small>±${gm.eco.co2SavedKg.toLocaleString('id-ID')} kg CO₂ tidak dilepas</small></div>
        <div class="eco-card"><span>Setara Penanaman Pohon</span><b>${gm.eco.treesEq.toLocaleString('id-ID')} pohon</b><small>Daya serap pohon dewasa per tahun</small></div>
        <div class="eco-card"><span>Estimasi BBM Dihemat</span><b>${gm.eco.fuelSavedLiters.toLocaleString('id-ID')} liter</b><small>Dibanding taksi konvensional bensin</small></div>
      </div>

      <div class="eco-relatable">
        <div class="eco-rel-item">⛽ Setara <b>${gm.eco.fuelTanksEq.toLocaleString('id-ID')} tangki penuh</b> bensin mobil konvensional yang tidak terbakar.</div>
        <div class="eco-rel-item">🗺️ Setara <b>${gm.eco.jktSbyPpEq.toLocaleString('id-ID')}× pulang-pergi Jakarta–Surabaya</b> (${Number(gm.eco.ecoBaseKm).toLocaleString('id-ID')} km) nol emisi knalpot.</div>
      </div>

      <div class="eco-prog-wrap">
        <div class="prog" style="margin:0"><span>Jalur Level Misi Hijau</span><span>${gm.eco.nextEcoStage ? 'Menuju ' + esc(gm.eco.nextEcoStage.name) + ' (' + gm.eco.nextEcoStage.ton + ' ton CO₂)' : 'Level Tertinggi Tercapai!'}</span></div>
        <div class="eco-prog-bar"><div class="eco-prog-fill" style="width:${gm.eco.ecoNextPct}%"></div></div>
        <div class="eco-tier-track">${gm.eco.ecoStages.map((st) => `<div class="eco-tier-node${st.active ? ' active' : (st.done ? ' done' : '')}"><span>${st.active ? '★ Aktif' : (st.done ? '✓ Tercapai' : 'Target')}</span><b>${esc(st.name)}</b><small>${st.ton} ton CO₂</small></div>`).join('')}</div>
      </div>

      <div class="eco-cta-row">
        <button type="button" class="eco-cta-primary" data-share-eco="1">🌿 ${tr(ui.lang, 'shareClean')}</button>
        <button type="button" class="eco-cta-secondary" data-open-qr="1">${tr(ui.lang, 'qrBtn')}</button>
        <button type="button" class="interest-cta-btn" data-open-interest="1">${tr(ui.lang, 'interestBtn')}</button>
        <button type="button" class="eco-cta-secondary" data-pub-tab="ringkasan">Lihat Ringkasan Perjalanan →</button>
        <button type="button" class="eco-cta-secondary" data-pub-tab="prestasi">Lihat Prestasi &amp; Lencana</button>
      </div>
    </section>`;

    // Simulasi Hemat Emisi Rute Bandara (8 Rute Populer + Efek Kolektif)
    h += `<section class="panel eco-panel">
      <div class="eco-sim-head">
        <div>
          <h2>Simulasi Hemat Emisi Rute Bandara</h2>
          <p class="fineprint" style="margin:3px 0 0">Pilih tujuan populer dari Bandara Soekarno-Hatta untuk melihat estimasi waktu tempuh dan kontribusi hijau dalam 1× perjalanan.</p>
        </div>
        <span class="hud-badge">0g Emisi Knalpot</span>
      </div>
      <div class="eco-sim-box" style="margin-top:10px">
        <div class="eco-sim-btns" role="group" aria-label="Pilih Rute Simulasi Emisi">${gm.eco.ecoSimRoutes.map((r) => `<button type="button" class="eco-sim-btn" data-eco-sim="${r.id}" aria-pressed="${activeSim.id === r.id}">${esc(r.label)}</button>`).join('')}</div>
        <div class="eco-sim-result">
          <div>Bandara Soekarno-Hatta → <b>${esc(activeSim.label)}</b> (~<b>${activeSim.km} km</b> · Estimasi normal <b>${esc(activeSim.normalMin || '35–50 mnt')}</b>)</div>
          <div class="eco-sim-metrics"><span>🌿 Hemat ±${simCo2} kg CO₂</span><span>⛽ Hemat ±${simFuel} liter BBM</span><span>💨 0g Emisi Knalpot</span></div>
          <div class="eco-sim-collective"><span>🌍 Efek Kolektif: Jika 100 penumpang memilih rute ini dengan EV, total hemat <b>±${Math.round(activeSim.km * 0.125 * 100).toLocaleString('id-ID')} kg CO₂</b> (setara <b>${Math.max(1, Math.round((activeSim.km * 0.125 * 100) / 21))} pohon</b>).</span></div>
        </div>
      </div>
      <p class="eco-formula-note">Catatan: seluruh angka merupakan dampak dari 1 unit kendaraan taksi listrik Green SM (VinFast VF e34) yang beroperasi. Dasar estimasi: rata-rata emisi taksi bensin ±125 g CO₂/km vs 0 g emisi knalpot EV (1 pohon dewasa ≈ 21 kg CO₂/tahun, 1 tangki ≈ 45 liter BBM).</p>
    </section>`;

    // Kontribusi Hijau Bulanan (12 Bulan CO2 Dihemat)
    if (hasMonthlyStats) {
      const MON_S = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
      const ecoMonths = m.monthlyStats.map((ms) => {
        const kmBase = Math.max(Number(ms.odoKm || 0), Number(ms.execKm || 0));
        const co2Kg = Math.round(kmBase * 0.125);
        return { period: ms.period, label: ms.label, kmBase, co2Kg, trips: Number(ms.trips || 0) };
      });
      const maxCo2 = Math.max(1, ...ecoMonths.map((x) => x.co2Kg));
      h += `<section class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <h2>Jejak Penghematan Emisi Bulanan</h2>
            <p class="fineprint" style="margin:3px 0 0">Estimasi kg CO₂ yang berhasil dihemat setiap bulan (${m.monthlyStats[0] ? m.monthlyStats[0].label : "02/2025"} – ${m.monthlyStats[m.monthlyStats.length - 1] ? m.monthlyStats[m.monthlyStats.length - 1].label : "11/2026"}). Ketuk batang untuk detail bulan.</p>
          </div>
          <span class="hud-tag">Puncak: ${maxCo2.toLocaleString('id-ID')} kg CO₂</span>
        </div>
        <div class="eco-chart-bars">`;
      ecoMonths.forEach((em) => {
        const pctH = Math.max(8, Math.round((em.co2Kg / maxCo2) * 100));
        const isPeak = em.co2Kg === maxCo2 && em.co2Kg > 0;
        const isSel = ui.selEcoMonth === em.period;
        const parts = String(em.period || '').split('-');
        const mLbl = MON_S[(parseInt(parts[1], 10) || 1) - 1] || em.label;
        h += `<div class="eco-bar-col${isPeak ? ' peak' : ''}${isSel ? ' sel' : ''}" data-eco-month="${esc(em.period)}" title="${esc(em.label)}: Hemat ±${em.co2Kg.toLocaleString('id-ID')} kg CO₂ (${em.kmBase.toLocaleString('id-ID')} km)"><span class="eco-bar-val">${em.co2Kg}</span><div class="eco-bar-fill" style="height:${pctH}%"></div><span class="eco-bar-lbl">${esc(mLbl)}</span></div>`;
      });
      h += '</div>';
      if (ui.selEcoMonth) {
        const selEm = ecoMonths.find((x) => x.period === ui.selEcoMonth);
        if (selEm) {
          const treesM = Math.max(1, Math.round(selEm.co2Kg / 21));
          h += `<div class="sel-callout"><div>Bulan <b>${esc(selEm.label)}</b> · <b>🌿 Hemat ±${selEm.co2Kg.toLocaleString('id-ID')} kg CO₂</b> (setara <b>${treesM} pohon</b>) · Operasional <b>${selEm.kmBase.toLocaleString('id-ID')} km</b> (${selEm.trips} trip)</div><button type="button" class="ghost" data-clear-eco-month="1">Tutup</button></div>`;
        }
      }
      h += '</section>';
    }

    // Profil Armada & Spesifikasi Edukatif VinFast VF e34
    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>Kenali Armada: VinFast VF e34</h2>
          <p class="fineprint" style="margin:3px 0 0">Spesifikasi utama kendaraan listrik yang melayani penumpang dari Bandara Soekarno-Hatta.</p>
        </div>
        <span class="hud-tag">100% Baterai · Hotline 14068</span>
      </div>
      <div class="fleet-spec-grid">
        <div class="fleet-spec-card"><span>Penggerak</span><b>100% Listrik Murni</b><small>Tanpa bahan bakar fosil, 0g emisi knalpot, dan dilengkapi pengereman regeneratif.</small></div>
        <div class="fleet-spec-card"><span>Kabin &amp; Bagasi</span><b>4 Penumpang + Koper</b><small>SUV listrik kompak dengan ruang kaki lega dan bagasi belakang luas untuk koper bandara.</small></div>
        <div class="fleet-spec-card"><span>Kenyamanan</span><b>Senyap &amp; Bebas Bau</b><small>Tanpa getaran mesin pembakaran, AC dingin cepat, ideal setelah penerbangan panjang.</small></div>
        <div class="fleet-spec-card"><span>Identitas Resmi</span><b>Green SM · EV Plate</b><small>Bodi warna toska khas Green SM dengan pelat kuning berlis biru khusus kendaraan listrik.</small></div>
      </div>
    </section>`;

    // Pusat Edukasi & FAQ Interaktif Penumpang
    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>Tanya Jawab Seputar Taksi Langit &amp; Misi Hijau EV</h2>
          <p class="fineprint" style="margin:3px 0 0">Informasi singkat mengenai cara pemesanan di bandara, metodologi hitung emisi, dan privasi data.</p>
        </div>
        <span class="hud-badge">FAQ Penumpang</span>
      </div>
      <div class="faq-list">
        <details class="faq-item" open>
          <summary>Bagaimana cara memesan taksi listrik Green SM di Bandara Soekarno-Hatta?</summary>
          <p>Penumpang dapat memesan melalui aplikasi <b>Green SM</b>, menghubungi call center <a href="tel:14068"><b>14068</b></a>, atau langsung menuju antrean resmi taksi listrik Green SM di area kedatangan Terminal 1, Terminal 2, dan Terminal 3 Bandara Soekarno-Hatta.</p>
        </details>
        <details class="faq-item">
          <summary>Mengapa hanya dari 1 unit kendaraan saja bisa menghindari lebih dari ${Math.floor(Number(gm.eco.co2SavedTon))} ton emisi CO₂ knalpot?</summary>
          <p>Taksi bandara menempuh jarak operasional harian yang jauh lebih tinggi dibanding mobil pribadi (hingga puluhan ribu kilometer per tahun). Dengan mengganti 1 unit taksi bensin ke 100% mobil listrik VinFast VF e34 sejauh ${Number(gm.eco.ecoBaseKm).toLocaleString('id-ID')} km, estimasi emisi knalpot yang tidak dilepas mencapai ±${esc(gm.eco.co2SavedTon)} ton CO₂ (belum memperhitungkan emisi pembangkit listrik untuk mengisi baterai).</p>
        </details>
        <details class="faq-item">
          <summary>Bagaimana dasar perhitungan penghematan CO₂, pohon, dan BBM di website ini?</summary>
          <p>Perhitungan menggunakan acuan rata-rata emisi taksi konvensional bensin sebesar <b>±125 g CO₂/km</b> dibandingkan <b>0 g emisi knalpot</b> pada mobil listrik, konsumsi rata-rata bensin <b>11,5 km/liter</b> (1 tangki ≈ 45 liter), dan daya serap 1 pohon dewasa sekitar <b>21 kg CO₂/tahun</b>.</p>
        </details>
        <details class="faq-item">
          <summary>Apakah koper besar muat di bagasi VinFast VF e34?</summary>
          <p>Ya. VinFast VF e34 dirancang berformat SUV kompak dengan ruang bagasi belakang yang mampu menampung koper ukuran kabin maupun bagasi besar untuk kebutuhan perjalanan udara.</p>
        </details>
        <details class="faq-item">
          <summary>Apakah alamat pribadi penumpang aman pada riwayat perjalanan publik?</summary>
          <p>Aman. Seluruh alamat rumah atau titik pribadi penumpang disamarkan secara otomatis menjadi nama wilayah umum (kecamatan/area), sementara lokasi publik seperti terminal bandara, hotel, atau pusat bisnis tetap ditampilkan sebagai informasi rute.</p>
        </details>
      </div>
    </section>`;
  }

  // === TAB 1: RINGKASAN ===
  if (curTab === 'ringkasan') {
    const hasNum = v.km || v.trips || v.income || v.days;

    // PANEL 1: Ringkasan Perjalanan & Rekor Tertinggi (Tanpa filter Semua/Bulanan)
    if (hasNum) {
      const hof = gm.hof || {};
      const cs = m.driverCareerStats || {};
      const totT = cs.totalTrips12m || (hasMonthlyStats ? m.monthlyStats.reduce((a, b) => a + Number(b.trips || 0), 0) : 0);
      const totK = cs.totalExecKm || (hasMonthlyStats ? m.monthlyStats.reduce((a, b) => a + Number(b.execKm || 0), 0) : 0);
      const firstLbl = hasMonthlyStats && m.monthlyStats[0] ? m.monthlyStats[0].label : '02/2025';
      const lastLbl = hasMonthlyStats && m.monthlyStats[m.monthlyStats.length - 1] ? m.monthlyStats[m.monthlyStats.length - 1].label : '11/2026';

      // Compute Peak Monthly Income (Argo & Bersih Murni) from dailyEarningsSeries
      const earnByM = {};
      (m.dailyEarningsSeries || []).forEach((d) => {
        const mk = String(d.monthKey || d.dayDate || '').slice(0, 7);
        if (!mk) return;
        const argo = Number(d.fareAmount || 0);
        if (!earnByM[mk]) earnByM[mk] = { mk, argo: 0, pure: 0, days: 0 };
        earnByM[mk].argo += argo;
        earnByM[mk].pure += Math.round(argo * 0.4179);
        if (Number(d.ordersCount || 0) > 0) earnByM[mk].days++;
      });
      const peakEarnMonth = Object.values(earnByM).sort((a, b) => b.argo - a.argo)[0] || null;
      const peakEarnMLbl = peakEarnMonth ? (peakEarnMonth.mk.slice(5) + '/' + peakEarnMonth.mk.slice(0, 4)) : '10/2026';
      const bestDayLbl = hof.bestDay && hof.bestDay.date
        ? (hof.bestDay.date.slice(8, 10) + '/' + hof.bestDay.date.slice(5, 7) + '/' + hof.bestDay.date.slice(0, 4))
        : '-';
      const longestKmVal = (m.insights && m.insights.longest && Number(m.insights.longest.km)) || Number(hof.longestKm || 0) || 178.4;
      const longestRouteVal = (m.insights && m.insights.longest && m.insights.longest.route) || hof.longestRoute || 'Bandara Soetta → Padjajaran, Bandung';

      h += `<section class="panel">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <h2>Ringkasan Perjalanan</h2>
            <span class="hud-tag">${hasMonthlyStats ? m.monthlyStats.length : 22} Bulan · ${esc(firstLbl)} – ${esc(lastLbl)}</span>
          </div>
          <span class="hud-badge gold">★ Rekor Tertinggi</span>
        </div>`;

      if (hasMonthlyStats) {
        h += `<div class="hero-highlight">
          <div class="hh-item"><span>Akumulasi ${m.monthlyStats.length} Bulan</span><b>${Number(totT).toLocaleString('id-ID')} trip</b><small>${nf(totK)} km berpenumpang</small></div>
          <div class="hh-item"><span>Total ODO Armada</span><b>${Number(cs.totalOdoKm || 0).toLocaleString('id-ID')} km</b><small>Efektivitas Eksekusi/ODO ${cs.avgExecOdoRate || 46.4}%</small></div>
          <div class="hh-item"><span>Performa Layanan</span><b>5,0 ★ · 100% Terima</b><small>660 ulasan 5★ · 524 hari aman (0 pelanggaran)</small></div>
        </div>`;
      }

      h += `<div class="kicker" style="margin-top:14px">Capaian Tertinggi per Kategori</div>
        <div class="hof-grid" style="margin-top:8px">
          <div class="hof-card">
            <span>🛣️ Pengantaran Terjauh</span>
            <b>${nf(longestKmVal)} km</b>
            <small>${esc(longestRouteVal)}</small>
          </div>
          <div class="hof-card">
            <span>💰 Pendapatan Bulanan Tertinggi</span>
            <b>${peakEarnMonth ? rp(peakEarnMonth.pure) : 'Rp 12.419.578'}</b>
            <small>${esc(peakEarnMLbl)} · Argo ${peakEarnMonth ? rp(peakEarnMonth.argo) : 'Rp 29.719.020'} (Bersih Murni 41,79%)</small>
          </div>
          <div class="hof-card">
            <span>⚡ Pendapatan Harian Tertinggi</span>
            <b>${hof.bestDay ? rp(hof.bestDay.pure) : '-'}</b>
            <small>${esc(bestDayLbl)} · Bersih Murni 1 hari shift</small>
          </div>
          <div class="hof-card">
            <span>🚕 Bulan Tersibuk</span>
            <b>${hof.peakTripsMonth ? hof.peakTripsMonth.trips + ' trip' : '360 trip'}</b>
            <small>${esc(hof.peakTripsMonth ? hof.peakTripsMonth.label : '10/2025')} · ${hof.peakKmMonth ? 'Rekor jarak ' + nf(hof.peakKmMonth.execKm) + ' km (' + esc(hof.peakKmMonth.label) + ')' : ''}</small>
          </div>
        </div>
      </section>`;
    }

    // PANEL 2: Layanan Bandara Soekarno-Hatta (Diprioritaskan untuk penumpang)
    h += `<section class="panel svc-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <h2>Layanan Bandara Soekarno-Hatta</h2>
        <span class="hud-badge">Armada EV Green SM</span>
      </div>
      <p class="fineprint" style="margin:4px 0 0">Siap mengantar perjalanan Anda dari Bandara Soekarno-Hatta ke seluruh Jabodetabek dengan kabin 100% mobil listrik yang senyap dan nyaman.</p>
      <div class="svc-terms" aria-label="Area Penjemputan Bandara">
        <span class="svc-term-chip">Terminal 1 (1A–1C)</span>
        <span class="svc-term-chip">Terminal 2 (2D–2F)</span>
        <span class="svc-term-chip">Terminal 3 Domestik &amp; Internasional</span>
      </div>
      <div class="svc-grid">
        <div class="svc-item"><b>⚡ 100% Mobil Listrik</b><p>Menggunakan armada VinFast VF e34 yang senyap, lega, bebas asap knalpot, dan dingin sepanjang perjalanan.</p></div>
        <div class="svc-item"><b>🛡️ Driver Berpengalaman</b><p>Standar layanan ramah bandara dengan rating 5,0 ★ dan kepatuhan keselamatan berkendara.</p></div>
        <div class="svc-item"><b>📍 Rute Jabodetabek</b><p>Melayani tujuan Jakarta, Tangerang/BSD, Bekasi, Depok, hingga Bogor dengan tarif transparan sesuai aplikasi.</p></div>
      </div>
    </section>`;

    // PANEL 3: Etalase Sorotan Vlog & Kartu QR Kabin
    h += renderVlogShowcaseHtml(ui.lang, TL_SOCIAL_BAR);

    // PANEL 4: Sorotan Karier & Reputasi 1 Baris (Gerbang ringkas ke Prestasi & Keselamatan)
    const gSum = gmv.summary || { gold: 5, total: 9 };
    const safeStreak = (m.safety && m.safety.streak) || 3;
    h += `<section class="panel career-mini-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <h2>Sorotan Karier &amp; Reputasi</h2>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="eco-cta-secondary" data-pub-tab="prestasi">🏆 Lihat Prestasi →</button>
          <button type="button" class="eco-cta-secondary" data-pub-tab="keselamatan">🛡️ Pusat Keselamatan →</button>
        </div>
      </div>
      <div class="career-mini-grid">
        <div class="career-mini-item">
          <span>Level &amp; Peringkat</span>
          <b>Lv.${gm.level} · ${esc(gm.rankTitle)}</b>
          <small>Total ${gm.xp.toLocaleString('id-ID')} XP</small>
        </div>
        <div class="career-mini-item is-gold">
          <span>GMV Bandara Soetta</span>
          <b>🏆 ${gSum.gold}× Juara 1</b>
          <small>${gSum.total} Pencapaian GMV Bandara</small>
        </div>
        <div class="career-mini-item is-eco">
          <span>Keselamatan Berkendara</span>
          <b>🛡️ ${safeStreak} Hari Aman</b>
          <small>0 Kecelakaan · 0 Pelanggaran Lalu Lintas</small>
        </div>
      </div>
    </section>`;
  }

  // === TAB 2: PENDAPATAN ===
  if (curTab === 'pendapatan' && hasDailyEarn) {
    // Urutkan bulan dari paling lama (kiri) ke paling baru (kanan)
    const monthsAvail = Array.from(new Set(m.dailyEarningsSeries.map((d) => String(d.dayDate || '').slice(0, 7)).filter(Boolean))).sort();
    const curDm = monthsAvail.includes(ui.dearnMonth) ? ui.dearnMonth : monthsAvail[monthsAvail.length - 1];

    // Ringkasan Total Pendapatan (Semua Periode Tercatat)
    const allSeries = m.dailyEarningsSeries || [];
    const isDayLeave = (d) => Boolean(d.isLeave) || d.status === 'cuti' || (Number(d.ordersCount || 0) === 0 && Number(d.grossTotal || 0) === 0 && Number(d.netIncome || 0) === 0);
    const allLeaveDays = allSeries.filter(isDayLeave).length;
    const allActiveDays = allSeries.length - allLeaveDays;
    const allOrd = allSeries.reduce((s, d) => s + Number(d.ordersCount || 0), 0);
    const allGross = allSeries.reduce((s, d) => s + Number(d.grossTotal || 0), 0);
    const allFare = allSeries.reduce((s, d) => s + Number(d.fareAmount || 0), 0);
    const allReimb = allGross - allFare;
    const allComm = allSeries.reduce((s, d) => s + Number(d.commissionTax || 0), 0);
    const allNetApp = allSeries.reduce((s, d) => s + Number(d.netIncome || 0), 0);
    const allPureNet = Math.round(allFare * 0.4179);
    const allMin = allSeries.reduce((s, d) => s + Number(d.onlineMinutes || 0), 0);
    const avgPurePerActiveDay = allActiveDays > 0 ? Math.round(allPureNet / allActiveDays) : 0;
    const firstMk = monthsAvail[0] ? (monthsAvail[0].slice(5) + '/' + monthsAvail[0].slice(0, 4)) : '';
    const lastMk = monthsAvail[monthsAvail.length - 1] ? (monthsAvail[monthsAvail.length - 1].slice(5) + '/' + monthsAvail[monthsAvail.length - 1].slice(0, 4)) : '';

    h += `<section class="panel dearn-total-panel">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
        <div>
          <h2>Ringkasan Total Pendapatan</h2>
          <p class="fineprint" style="margin:3px 0 0">Akumulasi seluruh periode tercatat (<b>${esc(firstMk)} – ${esc(lastMk)}</b> · ${monthsAvail.length} bulan).</p>
        </div>
        <span class="hud-badge gold">Semua Periode</span>
      </div>
      <div class="dearn-sum-grid">
        <div class="dearn-sum-card"><span>Total Kotor / Argo</span><b>${rp(allGross)}</b><small>Argo: ${rp(allFare)}</small></div>
        <div class="dearn-sum-card"><span>Pengganti Non-Argo</span><b>${rp(allReimb)}</b><small>Tol, parkir, biaya tambahan</small></div>
        <div class="dearn-sum-card"><span>Total Komisi + Pajak</span><b>${rp(allComm)}</b><small>Akumulasi bagi hasil</small></div>
        <div class="dearn-sum-card is-focal"><span>Total Bersih Murni</span><b>${rp(allPureNet)}</b><small>Bersih Aplikasi: ${rp(allNetApp)}</small></div>
      </div>
      <div class="dearn-total-strip">
        <span class="dearn-total-pill">📅 Hari Aktif: <b>${allActiveDays} hari</b></span>
        ${allSeries.some(d => d.isEstimated) ? `<span class="dearn-total-pill">📐 Estimasi Tarif: <b>${allSeries.filter(d => d.isEstimated).length} hari</b></span>` : ''}
        <span class="dearn-total-pill">🏖️ Libur Cuti: <b>${allLeaveDays} hari</b></span>
        <span class="dearn-total-pill">🚕 Total Trip: <b>${allOrd.toLocaleString('id-ID')} trip</b></span>
        <span class="dearn-total-pill">⏱️ Online: <b>${fmtDurationId(allMin)}</b></span>
        <span class="dearn-total-pill">📊 Rata-rata / Hari Aktif: <b>${rp(avgPurePerActiveDay)}</b></span>
      </div>
      <p class="fineprint" style="margin:8px 0 0">ℹ️ <b>Bersih Murni = Pendapatan × 41,79%</b> (di luar bonus skema pendapatan &amp; program bonus Green SM). Hari bertanda <span class="est-badge">~ Estimasi</span> dihitung dari jarak eksekusi dengan asumsi tarif <b>Rp 9.600/km pertama + Rp 5.800/km berikutnya</b>.</p>
    </section>`;

    // Rincian Pendapatan per Bulan
    const rowsInMonth = allSeries
      .filter((d) => String(d.dayDate || '').slice(0, 7) === curDm)
      .sort((a, b) => String(b.dayDate || '').localeCompare(String(a.dayDate || '')));
    const ascRows = rowsInMonth.slice().reverse();
    const mLeaveDays = rowsInMonth.filter(isDayLeave).length;
    const mActiveDays = rowsInMonth.length - mLeaveDays;
    const totOrd = rowsInMonth.reduce((s, d) => s + Number(d.ordersCount || 0), 0);
    const totGross = rowsInMonth.reduce((s, d) => s + Number(d.grossTotal || 0), 0);
    const totFare = rowsInMonth.reduce((s, d) => s + Number(d.fareAmount || 0), 0);
    const totReimb = totGross - totFare;
    const totComm = rowsInMonth.reduce((s, d) => s + Number(d.commissionTax || 0), 0);
    const totNetApp = rowsInMonth.reduce((s, d) => s + Number(d.netIncome || 0), 0);
    const totPureNet = Math.round(totFare * 0.4179);
    const totMin = rowsInMonth.reduce((s, d) => s + Number(d.onlineMinutes || 0), 0);
    const maxPure = Math.max(1, ...ascRows.map((d) => Math.round(Math.max(0, Number(d.fareAmount || 0)) * 0.4179)));
    const dmLbl = curDm ? (curDm.slice(5) + '/' + curDm.slice(0, 4)) : '';
    const monthGmvBadges = getGmvBadgesForPeriod(gmv, curDm);

    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
        <h2>Rincian Bulanan</h2>
        <span class="fineprint">← Paling lama · Geser · Paling baru →</span>
      </div>
      <div class="dearn-month-tabs" role="group" aria-label="Pilih Bulan Pendapatan">`;
    monthsAvail.forEach((mk) => {
      const mShort = mk.slice(5) + '/' + mk.slice(0, 4);
      h += `<button type="button" data-dm="${esc(mk)}" aria-pressed="${curDm === mk}">${esc(mShort)}</button>`;
    });
    h += `</div><p class="fineprint" style="margin:6px 0 8px">Periode <b>${esc(dmLbl)}</b> (${mActiveDays} hari aktif${rowsInMonth.filter(d => d.isEstimated).length ? ' · <span class="est-badge">~ ' + rowsInMonth.filter(d => d.isEstimated).length + ' hari estimasi</span>' : ''}${mLeaveDays ? ' · ' + mLeaveDays + ' hari cuti' : ''}) · ${totOrd} trip · Online ${fmtDurationId(totMin)} · <b>Bersih Murni = Pendapatan × 41,79%</b> (di luar penggantian tol, parkir, biaya tambahan, serta di luar bonus skema pendapatan &amp; program bonus Green SM).</p>`;

    if (monthGmvBadges.length) {
      h += `<div class="gmv-ribbon"><div>Pencapaian periode ${esc(dmLbl)}: ${monthGmvBadges.map((b) => `<b>${b.icon} ${esc(b.text)}</b>`).join(' · ')}</div><button type="button" class="ghost" data-open-trophy="1">Lihat Semua Trofi</button></div>`;
    }

    h += `<div class="dearn-sum-grid">
      <div class="dearn-sum-card"><span>Total Kotor / Argo</span><b>${rp(totGross)}</b><small>Argo: ${rp(totFare)}</small></div>
      <div class="dearn-sum-card"><span>Pengganti Non-Argo</span><b>${rp(totReimb)}</b><small>Tol, parkir, biaya tambahan</small></div>
      <div class="dearn-sum-card"><span>Komisi + Pajak</span><b>${rp(totComm)}</b><small>Potongan bagi hasil</small></div>
      <div class="dearn-sum-card is-focal"><span>Bersih Murni</span><b>${rp(totPureNet)}</b><small>Bersih Aplikasi: ${rp(totNetApp)}</small></div>
    </div>`;

    h += `<div class="dearn-chart-box"><div class="dearn-chart-head"><span>Tren Bersih Murni Harian (${esc(dmLbl)}) · Ketuk batang untuk rincian hari</span><span>Puncak: <b style="color:var(--warn)">${rp(maxPure)}</b></span></div><div class="dearn-bars">`;
    ascRows.forEach((d) => {
      const isCuti = isDayLeave(d);
      const pureVal = Math.round(Math.max(0, Number(d.fareAmount || 0)) * 0.4179);
      const pctH = Math.max(5, Math.round((pureVal / maxPure) * 100));
      const isPeak = !isCuti && pureVal === maxPure && pureVal > 0;
      const isSel = ui.selDearnDate === d.dayDate;
      const dayNum = String(d.dayDate || '').slice(8, 10);
      const tipTxt = isCuti
        ? (String(d.dayDate || '').slice(8, 10) + '/' + String(d.dayDate || '').slice(5, 7) + ': Libur Cuti')
        : (String(d.dayDate || '').slice(8, 10) + '/' + String(d.dayDate || '').slice(5, 7) + ': Bersih Murni ' + rp(pureVal) + ' (' + Number(d.ordersCount || 0) + ' trip)');
      h += `<div class="dearn-col${isSel ? ' sel' : ''}" data-dearn-sel="${esc(d.dayDate)}" title="${esc(tipTxt)}"><div class="dearn-bar${isCuti ? ' cuti' : (d.isEstimated ? ' est' : (isPeak ? ' peak' : ''))}" style="height:${isCuti ? 10 : pctH}%"></div><span class="dearn-col-lbl">${esc(dayNum)}</span></div>`;
    });
    h += '</div></div>';

    if (ui.selDearnDate) {
      const sDay = rowsInMonth.find((x) => x.dayDate === ui.selDearnDate);
      if (sDay) {
        const sCuti = isDayLeave(sDay);
        const sDt = String(sDay.dayDate || '');
        const sLbl = sDt.length >= 10 ? (sDt.slice(8, 10) + '/' + sDt.slice(5, 7) + '/' + sDt.slice(0, 4)) : sDt;
        if (sCuti) {
          h += `<div class="sel-callout"><div><b>${esc(sLbl)}</b> · <span class="cuti-badge">🏖️ Libur Cuti</span> · Tidak ada pendapatan tercatat pada tanggal ini.</div><button type="button" class="ghost" data-clear-dearn="1">Tutup</button></div>`;
        } else {
          const sGross = Number(sDay.grossTotal || 0);
          const sFare = Number(sDay.fareAmount || 0);
          const sReimb = sGross - sFare;
          const sComm = Number(sDay.commissionTax || 0);
          const sNetApp = Number(sDay.netIncome || 0);
          const sPure = Math.round(sFare * 0.4179);
          const sMeta = Number(sDay.onlineMinutes || 0) > 0 ? ('Online ' + esc(fmtDurationId(sDay.onlineMinutes))) : (Number(sDay.km || 0) > 0 ? (nf(sDay.km) + ' km eksekusi') : 'Rekap Harian');
          const sEstTag = sDay.isEstimated ? ' <span class="est-badge">~ Estimasi Tarif</span>' : '';
          h += `<div class="sel-callout"><div><b>${esc(sLbl)}</b>${sEstTag} · ${Number(sDay.ordersCount || 0)} trip · ${sMeta}<br>Kotor ${rp(sGross)} · Argo ${rp(sFare)} · Pengganti ${rp(sReimb)} · Komisi ${rp(sComm)} · Bersih Aplikasi ${rp(sNetApp)} · <b>Bersih Murni ${rp(sPure)}</b></div><button type="button" class="ghost" data-clear-dearn="1">Tutup</button></div>`;
        }
      }
    }
    h += '</section>';
  }

  // === TAB 3: RUTE & PETA ===
  if (curTab === 'rute') {
    if (!__tlRouteArchive && !__tlRouteArchiveLoading) {
      ensureRouteArchiveLoaded(() => {
        if (lastRenderedPublicModel && $('home')) renderHome(lastRenderedPublicModel, $('home'));
      });
    }

    // PANEL 1: Peta Sebaran Area (Di posisi teratas sebagai visual utama Tab Rute & Peta)
    if (v.map && m.areas) {
      const rawMap = m.areas[p] || m.areas.all || {};
      const grpMode = ui.areaGroup || 'all';
      const counts = {};
      AREAS.forEach((a) => {
        const val = rawMap[a.id];
        if (!val) return;
        if (typeof val === 'object') {
          if (grpMode === 'airport') counts[a.id] = val.airportDays || 0;
          else if (grpMode === 'non_airport') counts[a.id] = val.nonAirportDays || 0;
          else counts[a.id] = val.totalDays || ((val.airportDays || 0) + (val.nonAirportDays || 0));
        } else {
          counts[a.id] = val;
        }
      });
      const list = AREAS.filter((a) => counts[a.id]).sort((a, b) => counts[b.id] - counts[a.id]);
      const grpCounts = m.groups || null;

      h += `<section class="panel"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h2>Peta Sebaran Area</h2><div class="tabs" role="group" aria-label="Kelompok Order">` +
        [['all', 'Semua Rute'], ['airport', 'Rute Bandara'], ['non_airport', 'Non-Bandara']].map(([gk, gl]) =>
          `<button type="button" data-g="${gk}" aria-pressed="${grpMode === gk}">${gl}</button>`
        ).join('') +
        `</div></div><p class="fineprint" style="margin:6px 0 10px">${PLBL[p]} · Sebaran 15 zona layanan Jabodetabek &amp; Bandara Soekarno-Hatta.</p>`;

      if (grpCounts && (grpCounts.airport.trips + grpCounts.nonAirport.trips > 0)) {
        const totG = grpCounts.airport.trips + grpCounts.nonAirport.trips;
        const apPct = Math.round((grpCounts.airport.trips / totG) * 100);
        const nonPct = 100 - apPct;
        const apPhase = grpCounts.airportPhase || null;
        h += `<div class="prop-box" aria-label="Proporsi Order Bandara vs Non-Bandara">
          <div class="prop-labels">
            <span><span class="prop-dot" style="background:var(--accent-ink)"></span>Rute Bandara: <b>${Number(grpCounts.airport.trips).toLocaleString('id-ID')} trip (${apPct}%)</b></span>
            <span><span class="prop-dot" style="background:var(--yellow)"></span>Reguler / Non-Bandara: <b>${Number(grpCounts.nonAirport.trips).toLocaleString('id-ID')} trip (${nonPct}%)</b></span>
          </div>
          <div class="prop-bar"><div class="prop-ap" style="width:${apPct}%"></div><div class="prop-non" style="width:${nonPct}%"></div></div>
          ${apPhase ? `<div class="prop-phase-note">✈️ <b>Fase Taksi Bandara (mulai ${esc(apPhase.since)}):</b> <b>${Number(apPhase.airportTrips).toLocaleString('id-ID')} / ${Number(apPhase.totalTrips).toLocaleString('id-ID')} trip (${apPhase.airportPct}%)</b> berangkat dari Bandara Soekarno-Hatta · Fase 1 (Feb – 2 Nov 2025) adalah operasional reguler DKI Jakarta.</div>` : ''}
        </div>`;
      }

      h += `${mapSVG(counts)}<div class="maplegend"><span>Jarang</span><i></i><span>Sering</span></div><div class="areachip-wrap">${
        list.length ? list.map((a) => {
          const raw = rawMap[a.id];
          const tag = typeof raw === 'object'
            ? (grpMode === 'all' ? `${raw.totalDays} hr (${raw.airportDays} bandara / ${raw.nonAirportDays} non)` : `${counts[a.id]} hari`)
            : `${counts[a.id]} hari`;
          return `<span class="areachip">${esc(a.n)} <b>${tag}</b></span>`;
        }).join('') : '<span class="fineprint">Belum ada area tercatat pada kategori ini.</span>'
      }</div></section>`;
    }

    // PANEL 2: Riwayat Perjalanan (Ringan & Cepat — Filter 1 Baris Berdasarkan Bulan)
    if (v.recentTrips && (Array.isArray(m.recentTrips) || __tlRouteArchive)) {
      let monthsAsc = __tlRouteMonthsAsc.slice();
      let byMonth = __tlRoutesByMonth;
      if (!byMonth) {
        byMonth = {};
        (m.recentTrips || []).forEach((x) => {
          const mk = String(x.date || '').slice(0, 7);
          if (!mk) return;
          if (!byMonth[mk]) byMonth[mk] = [];
          byMonth[mk].push({ ...x, isReconstructed: false, isSpecial: false });
        });
        monthsAsc = Object.keys(byMonth).sort();
      }

      const curTm = monthsAsc.includes(ui.tripMonth) ? ui.tripMonth : (monthsAsc[monthsAsc.length - 1] || '');
      const monthTripsList = (curTm && byMonth[curTm]) ? byMonth[curTm] : [];
      const curLimit = ui.tripLimit || 5;
      const shownTrips = monthTripsList.slice(0, curLimit);
      const totalArch = (__tlRouteArchive && __tlRouteArchive.total) || monthTripsList.length;
      const tmLbl = curTm ? (curTm.slice(5) + '/' + curTm.slice(0, 4)) : '-';
      const mApCnt = monthTripsList.filter((t) => typeof t.isAirport === 'boolean' ? t.isAirport : isAirportTrip(t)).length;
      const mKmTot = monthTripsList.reduce((s, t) => s + Number(t.km || 0), 0);

      h += `<section class="panel">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
          <h2>Riwayat Perjalanan</h2>
          <span class="fineprint">← Paling lama · Geser · Paling baru →</span>
        </div>
        <div class="dearn-month-tabs" role="group" aria-label="Pilih Bulan Riwayat Perjalanan">`;
      monthsAsc.forEach((mk) => {
        const mShort = mk.slice(5) + '/' + mk.slice(0, 4);
        h += `<button type="button" data-tm="${esc(mk)}" aria-pressed="${curTm === mk}">${esc(mShort)}</button>`;
      });
      h += `</div>
        <p class="fineprint" style="margin:6px 0 12px">Periode <b>${esc(tmLbl)}</b> · <b>${monthTripsList.length} perjalanan</b> (${mApCnt} bandara · ${monthTripsList.length - mApCnt} reguler · ${nf(mKmTot)} km) · Total arsip ${Number(totalArch).toLocaleString('id-ID')} trip. Hari tanpa tangkapan layar ditandai <span class="est-badge">~ Rekonstruksi</span>.</p>`;

      if (!monthTripsList.length) {
        h += '<p class="fineprint">Belum ada perjalanan tercatat pada bulan ini.</p>';
      } else {
        h += '<div class="trip-cards">';
        shownTrips.forEach((t) => {
          const isAp = typeof t.isAirport === 'boolean' ? t.isAirport : isAirportTrip(t);
          const kmText = Number(t.km) > 0 ? nf(t.km) + ' km' : '—';
          const origDisp = simplifyPublicPlace(t.origin);
          const destDisp = simplifyPublicPlace(t.destination);
          const tagExtra = t.isSpecial
            ? '<span class="trip-badge gold">★ Luar Kota</span>'
            : (t.isReconstructed ? '<span class="est-badge">~ Rekonstruksi</span>' : '<span class="trip-badge ok">✓ Aktual</span>');
          h += `<article class="trip-card">
            <div class="trip-card-top">
              <div class="trip-meta">
                <span class="trip-badge ${isAp ? 'ap' : 'non'}">${isAp ? 'Bandara' : 'Reguler'}</span>
                ${tagExtra}
                <span>${esc(t.date.slice(8) + '/' + t.date.slice(5, 7) + '/' + t.date.slice(2, 4))}</span>
              </div>
              <span class="trip-km">${kmText}</span>
            </div>
            <div class="trip-route">
              <div class="trip-pt"><span class="dot orig" aria-hidden="true"></span><span>${esc(origDisp)}</span></div>
              <div class="trip-pt"><span class="dot dest" aria-hidden="true"></span><span><b>${esc(destDisp)}</b></span></div>
            </div>
          </article>`;
        });
        h += '</div>';
        if (monthTripsList.length > curLimit) {
          h += `<div class="trip-more-wrap"><button type="button" class="trip-more-btn" data-trip-more="1">Buka 15 Trip Lagi (${curLimit} / ${monthTripsList.length} trip)</button></div>`;
        } else if (curLimit > 5) {
          h += `<div class="trip-more-wrap"><button type="button" class="trip-more-btn" data-trip-reset="1">Lipat ke 5 Terbaru</button></div>`;
        }
      }
      if (!__tlRouteArchive && __tlRouteArchiveLoading) {
        h += '<p class="fineprint" style="margin-top:8px">Memuat arsip lengkap 22 bulan...</p>';
      }
      h += '</section>';
    }
  }

    if (curTab === 'rute' && gm.masteryList.length) {
    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>Penguasaan Wilayah Operasional</h2>
          <p class="fineprint" style="margin:3px 0 0">Tingkat pengalaman di tiap terminal Bandara Soekarno-Hatta dan zona Jabodetabek (Pemula → Andal → Ahli → Master).</p>
        </div>
        <span class="hud-tag">Territory Mastery</span>
      </div>
      <div class="mastery-grid">${gm.masteryList.map((ms) => `<div class="mastery-card">
        <div class="mastery-top"><span class="mastery-name">${esc(ms.name)}</span><span class="mastery-tier${ms.tier === 'Master' ? ' t-master' : ''}">${esc(ms.tier)}</span></div>
        <div class="quest-bar"><div class="quest-fill" style="width:${ms.pctW}%"></div></div>
        <div class="mastery-sub"><span>${ms.count} ${esc(ms.unit)}</span><span>${ms.pctW}%</span></div>
      </div>`).join('')}</div>
    </section>`;
  }

  if (curTab === 'rute') {
    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>${tr(ui.lang, 'pickupTitle')}</h2>
          <p class="fineprint" style="margin:3px 0 0">${tr(ui.lang, 'pickupSub')}</p>
        </div>
        <span class="hud-badge">Layanan 24 Jam · 14068</span>
      </div>
      <div class="pickup-grid">
        <div class="pickup-card">
          <div class="pickup-head"><b>Terminal 1 (1A · 1B · 1C)</b><span class="pickup-tag">Domestik</span></div>
          <p>Keluar menuju selasar kedatangan, ikuti penunjuk area antrean taksi resmi. Armada Green SM berwarna toska mudah dikenali dengan tanda atap TAKSI.</p>
        </div>
        <div class="pickup-card">
          <div class="pickup-head"><b>Terminal 2 (2D · 2E · 2F)</b><span class="pickup-tag">Domestik &amp; Int'l</span></div>
          <p>Menuju jalur penjemputan lantai kedatangan sesuai gerbang keluar. Anda dapat memesan lewat aplikasi Green SM atau melalui petugas koordinator terminal.</p>
        </div>
        <div class="pickup-card">
          <div class="pickup-head"><b>Terminal 3 (Domestik &amp; Int'l)</b><span class="pickup-tag">Hub Utama</span></div>
          <p>Ikuti jalur menuju Pick-up Zone Taksi di lantai kedatangan (Gate 1–5). Tersedia petugas bandara yang membantu mengarahkan ke armada listrik terdekat.</p>
        </div>
      </div>
      <div class="pickup-tips">💡 <b>Tips Cepat:</b> Setelah mengambil bagasi, aktifkan lokasi di aplikasi <b>Green SM</b> atau informasikan nomor pintu keluar (<i>Gate</i>) kepada pengemudi agar penjemputan lebih cepat dan akurat.</div>
    </section>`;

    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>${tr(ui.lang, 'routeTblTitle')}</h2>
          <p class="fineprint" style="margin:3px 0 0">${tr(ui.lang, 'routeTblSub')}</p>
        </div>
        <span class="hud-tag">Soetta · Gol. I</span>
      </div>
      <div class="route-tbl-wrap">
        <table class="route-tbl">
          <thead>
            <tr>
              <th>${tr(ui.lang, 'thDest')}</th>
              <th>${tr(ui.lang, 'thDist')}</th>
              <th>${tr(ui.lang, 'thNormal')}</th>
              <th>${tr(ui.lang, 'thPeak')}</th>
              <th>${tr(ui.lang, 'thTollRoad')}</th>
              <th>${tr(ui.lang, 'thTollFee')}</th>
              <th>${tr(ui.lang, 'thCo2')}</th>
            </tr>
          </thead>
          <tbody>${gm.eco.ecoSimRoutes.map((r) => {
            const tl = ROUTE_TOLL_MAP[r.id] || { road: 'Tol Bandara Soedijatmo', fee: 'Sesuai struk' };
            return `<tr>
            <td><b>${esc(r.label)}</b></td>
            <td>~${r.km} km</td>
            <td>${esc(r.normalMin)}</td>
            <td>${esc(r.peakMin)}</td>
            <td>${esc(tl.road)}</td>
            <td class="toll-cell">${esc(tl.fee)}</td>
            <td class="co2-cell">🌿 ±${(r.km * 0.125).toFixed(2).replace('.', ',')} kg CO₂</td>
          </tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <div class="toll-note-box">${tr(ui.lang, 'tollNote')}</div>
    </section>`;
  }

    // === TAB 4: STATISTIK 12 BULAN ===
  if (curTab === 'statistik' && hasMonthlyStats) {
    const cs = m.driverCareerStats || {};
    const totTrips11 = cs.totalTrips12m || m.monthlyStats.reduce((a, b) => a + Number(b.trips || 0), 0);
    const totStar11 = cs.totalFiveStarTrips || m.monthlyStats.reduce((a, b) => a + Number(b.fiveStarTrips || 0), 0);
    const totExec11 = cs.totalExecKm || m.monthlyStats.reduce((a, b) => a + Number(b.execKm || 0), 0);
    const totOdo11 = cs.totalOdoKm || m.monthlyStats.reduce((a, b) => a + Number(b.odoKm || 0), 0);
    h += `<section class="panel"><h2>Statistik Bulanan (${m.monthlyStats[0] ? m.monthlyStats[0].label : "02/2025"} – ${m.monthlyStats[m.monthlyStats.length - 1] ? m.monthlyStats[m.monthlyStats.length - 1].label : "11/2026"})</h2><p class="fineprint" style="margin:4px 0 8px">Rekam jejak bulanan selama ${m.monthlyStats.length} bulan tercatat: total trip selesai, penilaian bintang 5, efektivitas jarak berpenumpang (Eksekusi/ODO), dan peringkat GMV Bandara.</p>`;
    h += `<div class="stats-summary-strip"><div class="stat-mini"><span>Total Perjalanan</span><b>${Number(totTrips11).toLocaleString('id-ID')} trip</b></div><div class="stat-mini"><span>Penilaian 5★</span><b>${Number(totStar11).toLocaleString('id-ID')} trip</b></div><div class="stat-mini"><span>Jarak Berpenumpang</span><b>${nf(totExec11)} km</b></div><div class="stat-mini"><span>Total ODO</span><b>${Number(totOdo11).toLocaleString('id-ID')} km</b></div></div>`;
    const mm = ui.mstatMetric === 'km' ? 'km' : 'trips';
    const valOfMs = (x) => mm === 'km' ? Number(x.execKm || 0) : Number(x.trips || 0);
    const maxVal12 = Math.max(1, ...m.monthlyStats.map(valOfMs));
    const MON_S = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    h += '<div class="mstat-chart"><div class="mstat-metric-row"><span style="font-size:.78rem;color:var(--muted)">Tren ' + (m.monthlyStats.length) + ' bulan (klik batang untuk menyorot)</span><div class="tabs" role="group" aria-label="Metrik Tren Bulanan"><button type="button" data-mm="trips" aria-pressed="' + (mm === 'trips') + '">Trip</button><button type="button" data-mm="km" aria-pressed="' + (mm === 'km') + '">Jarak (km)</button></div></div>';
    h += '<div class="mstat-chart-head"><span>' + (mm === 'km' ? 'Jarak eksekusi per bulan (' + (m.monthlyStats[0] ? m.monthlyStats[0].label : "02/2025") + ' – ' + (m.monthlyStats[m.monthlyStats.length - 1] ? m.monthlyStats[m.monthlyStats.length - 1].label : "11/2026") + ')' : 'Jumlah perjalanan per bulan (' + (m.monthlyStats[0] ? m.monthlyStats[0].label : "02/2025") + ' – ' + (m.monthlyStats[m.monthlyStats.length - 1] ? m.monthlyStats[m.monthlyStats.length - 1].label : "11/2026") + ')') + '</span><span>Puncak: <b style="color:var(--warn)">' + (mm === 'km' ? nf(maxVal12) + ' km' : maxVal12 + ' trip') + '</b></span></div><div class="mstat-bars">';
    m.monthlyStats.forEach((ms) => {
      const vNum = valOfMs(ms);
      const pct = Math.max(6, Math.round((vNum / maxVal12) * 100));
      const isPeak = vNum === maxVal12 && vNum > 0;
      const isSel = ui.selMstatPeriod === ms.period;
      const parts = String(ms.period || '').split('-');
      const mLbl = MON_S[(parseInt(parts[1], 10) || 1) - 1] || ms.label;
      const topLbl = mm === 'km' ? Math.round(vNum) : vNum;
      h += `<div class="mstat-col${isSel ? ' sel' : ''}" data-mstat-sel="${esc(ms.period)}" title="${esc(ms.label)}: ${Number(ms.trips || 0)} trip · ${nf(ms.execKm)} km"><span class="mstat-val">${topLbl}</span><div class="mstat-bar${isPeak ? ' peak' : ''}" style="height:${pct}%"></div><span class="mstat-lbl">${esc(mLbl)}</span></div>`;
    });
    h += '</div></div>';
    if (ui.selMstatPeriod) {
      const selMs = m.monthlyStats.find((x) => x.period === ui.selMstatPeriod);
      if (selMs) {
        const sBadges = getGmvBadgesForPeriod(gmv, selMs.period);
        const mEcoKm = Math.max(Number(selMs.odoKm || 0), Number(selMs.execKm || 0));
        const mCo2Kg = Math.round(mEcoKm * 0.125);
        h += `<div class="sel-callout"><div>Periode terpilih: <b>${esc(selMs.label)}</b> · <b>${Number(selMs.trips || 0)} trip</b> · <b>${nf(selMs.execKm)} km</b> (${selMs.execOdoRate}% dari ${Number(selMs.odoKm || 0).toLocaleString('id-ID')} km ODO) · ★5: <b>${Number(selMs.fiveStarTrips || 0)} trip</b> · <b>🌿 Hemat ±${mCo2Kg.toLocaleString('id-ID')} kg CO₂</b>${sBadges.length ? ' · ' + sBadges.map((b) => '<b>' + b.icon + ' ' + esc(b.text) + '</b>').join(' · ') : ''}</div><button type="button" class="ghost" data-clear-mstat="1">Tutup</button></div>`;
      }
    }
    const orderedMs = m.monthlyStats.slice().reverse();
    const selIdx = ui.selMstatPeriod ? orderedMs.findIndex((x) => x.period === ui.selMstatPeriod) : -1;
    const shownMs = ui.mstatExpanded
      ? orderedMs
      : (selIdx >= 4 ? [orderedMs[selIdx], ...orderedMs.slice(0, 3)] : orderedMs.slice(0, 4));
    h += '<div class="mstat-grid">';
    shownMs.forEach((ms) => {
      const isSel = ui.selMstatPeriod === ms.period;
      const mBadges = getGmvBadgesForPeriod(gmv, ms.period);
      h += `<article class="mstat-card${isSel ? ' sel' : ''}"><div class="mstat-top"><span class="mstat-period">${esc(ms.label)}</span><span class="mstat-badge">${Number(ms.trips || 0)} trip · ${Number(ms.fiveStarTrips || 0)} ★5</span></div><div class="mstat-meta"><span>Terima: <b>${ms.acceptanceRate}%</b></span><span>Batal: <b>${ms.cancellationRate}%</b></span><span>Selesai: <b>${ms.completionRate}%</b></span></div><div class="mstat-odo">Eksekusi/ODO: <b>${ms.execOdoRate}%</b> (${nf(ms.execKm)} / ${Number(ms.odoKm || 0).toLocaleString('id-ID')} km)</div>${mBadges.length ? '<div class="mstat-gmv-tags">' + mBadges.map((b) => '<span class="mstat-gmv-pill">' + b.icon + ' ' + esc(b.text) + '</span>').join('') + '</div>' : ''}</article>`;
    });
    h += '</div>';
    if (orderedMs.length > 4) {
      h += `<div class="mstat-toggle-wrap"><button type="button" class="trip-more-btn" data-mstat-toggle="1">${ui.mstatExpanded ? 'Lipat Statistik Bulanan' : 'Lihat Semua ' + orderedMs.length + ' Bulan'}</button></div>`;
    }
    h += '</section>';
  }

  if (curTab === 'statistik' && hasMonthlyStats) {
    const msList = m.monthlyStats || [];
    const mCount = Math.max(1, msList.length);
    const sumTrips = msList.reduce((s, x) => s + Number(x.trips || 0), 0);
    const sumExecKm = msList.reduce((s, x) => s + Number(x.execKm || 0), 0);
    const sumOdoKm = msList.reduce((s, x) => s + Number(x.odoKm || 0), 0);
    const sum5Star = msList.reduce((s, x) => s + Number(x.fiveStarTrips || 0), 0);
    const avgTripsMo = Math.round(sumTrips / mCount);
    const avgKmPerTrip = sumTrips > 0 ? (sumExecKm / sumTrips).toFixed(1).replace('.', ',') : '0';
    const effRatio = sumOdoKm > 0 ? ((sumExecKm / sumOdoKm) * 100).toFixed(1).replace('.', ',') : '0';
    const fiveStarPct = sumTrips > 0 ? ((sum5Star / sumTrips) * 100).toFixed(1).replace('.', ',') : '0';

    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>Wawasan &amp; Efisiensi Operasional</h2>
          <p class="fineprint" style="margin:3px 0 0">Ringkasan analitik otomatis dari performa ${m.monthlyStats.length} bulan tercatat (${m.monthlyStats[0] ? m.monthlyStats[0].label : "02/2025"} – ${m.monthlyStats[m.monthlyStats.length - 1] ? m.monthlyStats[m.monthlyStats.length - 1].label : "11/2026"}).</p>
        </div>
        <span class="hud-tag">Analisis Otomatis</span>
      </div>
      <div class="stat-insight-grid">
        <div class="stat-insight-card"><span>Rata-rata / Bulan</span><b>${avgTripsMo} trip</b><small>Konsistensi melayani penumpang bandara tiap bulan.</small></div>
        <div class="stat-insight-card"><span>Rata-rata / Trip</span><b>${avgKmPerTrip} km</b><small>Karakter rute bandara jarak menengah–jauh.</small></div>
        <div class="stat-insight-card"><span>Efektivitas Jarak</span><b>${effRatio}%</b><small>Rasio km berpenumpang dibanding total ODO.</small></div>
        <div class="stat-insight-card"><span>Ulasan Bintang 5</span><b>${fiveStarPct}%</b><small>${sum5Star.toLocaleString('id-ID')} dari ${sumTrips.toLocaleString('id-ID')} trip memberi ulasan 5★.</small></div>
      </div>
    </section>`;
  }

    // === TAB 5: PRESTASI ===
  if (curTab === 'prestasi') {
    const hof = gm.hof;
    const bestDayLbl = hof.bestDay && hof.bestDay.date
      ? (hof.bestDay.date.slice(8, 10) + '/' + hof.bestDay.date.slice(5, 7) + '/' + hof.bestDay.date.slice(0, 4))
      : '-';

    // Profil Karier, Season Pass & Misi Aktif (Dipindahkan dari Ringkasan agar terpusat di Prestasi)
    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <h2>Profil Karier &amp; Misi Aktif</h2>
        <span class="hud-tag">Season 2025–2026</span>
      </div>
      <div class="xp-card">
        <div class="xp-top">
          <div class="xp-title-wrap">
            <div class="xp-lv-orb">Lv.${gm.level}</div>
            <div class="xp-meta">
              <b>${esc(gm.rankTitle)}</b>
              <span>Total ${gm.xp.toLocaleString('id-ID')} XP · ${(gm.xpPerLevel - gm.curLevelXp).toLocaleString('id-ID')} XP lagi ke Lv.${gm.level + 1}</span>
            </div>
          </div>
          <span class="xp-num">${gm.levelPct}%</span>
        </div>
        ${bar(gm.levelPct)}
        <div class="spass-track">${gm.seasonPass.map((nd) => `<div class="spass-node${nd.done ? ' done' : (nd.isNext ? ' next' : '')}"><span>${nd.done ? '✓ Tercapai' : (nd.isNext ? 'Target Berikutnya' : 'Terkunci')}</span><b>${esc(nd.label)}</b><small>${esc(nd.reward)}</small></div>`).join('')}</div>
      </div>
      <div class="kicker" style="margin-top:12px">Misi Aktif Saat Ini</div>
      <div class="quest-list">${gm.liveQuests.map((q) => `<div class="quest-item"><div class="quest-head"><b>${esc(q.title)}</b><span>${esc(q.prog)}</span></div><div class="quest-bar"><div class="quest-fill" style="width:${q.pct}%"></div></div></div>`).join('')}</div>
    </section>`;

    // Gamification 4: Hall of Fame (Personal Best)
    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>Papan Rekor Pribadi</h2>
          <p class="fineprint" style="margin:3px 0 0">Catatan capaian tertinggi sepanjang operasional Taksi Langit.</p>
        </div>
        <span class="hud-badge gold">★ Hall of Fame</span>
      </div>
      <div class="hof-grid">
        <div class="hof-card"><span>Bulan Tersibuk</span><b>${hof.peakTripsMonth ? hof.peakTripsMonth.trips + ' trip' : '-'}</b><small>${esc(hof.peakTripsMonth ? hof.peakTripsMonth.label : '-')}</small></div>
        <div class="hof-card"><span>Jarak Bulanan Tertinggi</span><b>${hof.peakKmMonth ? nf(hof.peakKmMonth.execKm) + ' km' : '-'}</b><small>${esc(hof.peakKmMonth ? hof.peakKmMonth.label : '-')}</small></div>
        <div class="hof-card"><span>Rute Terjauh</span><b>${hof.longestKm ? nf(hof.longestKm) + ' km' : '-'}</b><small>${esc(hof.longestRoute)}</small></div>
        <div class="hof-card"><span>Puncak Bersih Murni</span><b>${hof.bestDay ? rp(hof.bestDay.pure) : '-'}</b><small>${esc(bestDayLbl)}${hof.bestDay ? ' · ' + hof.bestDay.orders + ' trip' : ''}</small></div>
      </div>
    </section>`;

    const pSub = ui.prestasiSubTab === 'safety' && m.safety
      ? 'safety'
      : (ui.prestasiSubTab === 'badges' ? 'badges' : 'gmv');
    h += `<section class="panel panel-anim-outline is-gold">
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h2>Pencapaian GMV Bandara</h2><span class="try-pill gold">🏆 Prestasi Utama</span></div>
          <p class="fineprint" style="margin:3px 0 0">Daftar prestasi bulanan, koleksi lencana interaktif, serta rekam jejak keselamatan berkendara.</p>
        </div>
        <div class="tabs" role="group" aria-label="Sub-Tab Prestasi">
          <button type="button" data-psub="gmv" aria-pressed="${pSub === 'gmv'}">🏆 GMV Bandara</button>
          <button type="button" data-psub="badges" aria-pressed="${pSub === 'badges'}">🏅 Lencana (${gm.unlockableBadges.filter((b) => b.unlocked).length}/${gm.unlockableBadges.length})</button>
          ${m.safety ? '<button type="button" data-psub="safety" aria-pressed="' + (pSub === 'safety') + '">🛡️ Keselamatan</button>' : ''}
        </div>
      </div>`;

    if (pSub === 'gmv') {
      h += renderGmvFullShowcase(gmv, ui.gmvFilter);
    } else if (pSub === 'badges') {
      // Gamification 5: Interactive Unlockable Badges
      const selB = ui.selBadgeId ? gm.unlockableBadges.find((b) => b.id === ui.selBadgeId) : null;
      h += `<p class="fineprint" style="margin:10px 0 4px">Ketuk salah satu lencana untuk melihat detail syarat dan pencapaiannya.</p>`;
      if (selB) {
        h += `<div class="sel-callout"><div><b>${selB.icon} ${esc(selB.title)}</b> (${selB.unlocked ? 'Terbuka' : 'Target Berikutnya'}) — ${esc(selB.detail)}</div><button type="button" class="ghost" data-clear-badge="1">Tutup</button></div>`;
      }
      h += '<div class="ubadge-grid">';
      gm.unlockableBadges.forEach((b) => {
        const isSel = ui.selBadgeId === b.id;
        h += `<button type="button" class="ubadge-btn ${b.unlocked ? 'unlocked' : 'locked'}${isSel ? ' sel' : ''}" data-badge-sel="${esc(b.id)}">
          <div class="ubadge-head"><span class="ubadge-ico">${b.icon}</span><span class="ubadge-st ${b.unlocked ? 'on' : 'off'}">${b.unlocked ? 'Terbuka' : 'Terkunci'}</span></div>
          <div class="ubadge-title">${esc(b.title)}</div>
          <div class="ubadge-desc">${esc(b.short)}</div>
        </button>`;
      });
      h += '</div>';
    } else if (m.safety) {
      h += `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px"><div class="kicker">Tantangan Keselamatan</div><span class="hud-badge gold">${esc(m.safety.level)}</span></div><div class="streak" style="margin-top:10px"><div><b>${m.safety.streak}</b><span>Hari kerja aman beruntun</span></div></div><div class="badges">${(m.safety.badges || []).map(renderBadgeCard).join('')}</div>`;
    }
    h += '</section>';
  }

  // === TAB KHUSUS: KESELAMATAN DI JALAN RAYA ===
  if (curTab === 'keselamatan') {
    const safeCat = ui.safeCat || 'all';
    const filteredArts = safeCat === 'all'
      ? SAFETY_ARTICLES
      : SAFETY_ARTICLES.filter((a) => a.cat === safeCat);

    // 1. Hero Banner Keselamatan & 4 Pilar Utama
    h += `<section class="safe-hero-banner" id="safetyHubHero">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <span class="safe-hero-kicker">🛡️ Pusat Keselamatan Jalan Raya</span>
        ${m.safety ? '<span class="hud-badge gold">Level: ' + esc(m.safety.level) + ' · ' + Number(m.safety.streak || 0) + ' Hari Aman</span>' : '<span class="hud-badge">Safety First · 0 Pelanggaran</span>'}
      </div>
      <h2>Keselamatan Berlalu Lintas &amp; Profesionalisme Mitra Driver</h2>
      <p class="safe-hero-lead">Keselamatan adalah prioritas utama di setiap perjalanan <b>Taksi Langit</b>. Halaman ini memuat panduan mendalam mengenai <b>Defensive Driving</b>, etika bijak di jalan raya, keselamatan khusus mobil listrik <b>VinFast VF e34</b>, serta standar profesionalisme mitra driver <b>Green SM</b> di Bandara Soekarno-Hatta.</p>
      <div class="safe-pillars">
        <div class="safe-pillar"><span>Pilar 1 · Pengemudi</span><b>Fokus &amp; Bugar</b><small>Bebas distraksi ponsel, kelola emosi, dan disiplin istirahat anti-microsleep.</small></div>
        <div class="safe-pillar"><span>Pilar 2 · Armada EV</span><b>Inspeksi Rutin</b><small>Cek baterai, tekanan ban, rem regeneratif, lampu, dan wiper sebelum bertugas.</small></div>
        <div class="safe-pillar"><span>Pilar 3 · Jalan Raya</span><b>Jarak &amp; Antisipasi</b><small>Aturan 3 detik, kuasai blind spot, dan adaptif saat hujan atau tol padat.</small></div>
        <div class="safe-pillar"><span>Pilar 4 · Penumpang</span><b>Nyaman &amp; Aman</b><small>Sabuk pengaman aktif, laju halus, privasi terjaga, dan siap tanggap darurat.</small></div>
      </div>
    </section>`;

    // 2. Pustaka Artikel Interaktif (8 Artikel Mendalam + Filter Kategori)
    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>Pustaka Artikel Keselamatan &amp; Etika Mengemudi</h2>
          <p class="fineprint" style="margin:3px 0 0">Pilih topik di bawah atau ketuk <b>Baca Artikel Lengkap</b> untuk mempelajari panduan praktisnya.</p>
        </div>
        <span class="hud-tag">${filteredArts.length} Artikel</span>
      </div>
      <div class="safe-cat-tabs" role="group" aria-label="Filter Kategori Artikel Keselamatan">${
        SAFETY_CATEGORIES.map((c) => `<button type="button" class="safe-cat-btn" data-safe-cat="${c.id}" aria-pressed="${safeCat === c.id}">${esc(c.label)}</button>`).join('')
      }</div>
      <div class="safe-art-grid">`;

    filteredArts.forEach((rawArt) => {
      const enOver = ui.lang === 'en' ? EN_ARTICLE_MAP[rawArt.id] : null;
      const art = enOver ? { ...rawArt, ...enOver } : rawArt;
      const isOpen = ui.openSafeArtId === art.id;
      h += `<article class="safe-art-card${isOpen ? ' is-open' : ''}">
        <div class="safe-art-meta">
          <span class="safe-art-cat">${esc(art.catLabel)}</span>
          <span class="safe-art-read">⏱ ${esc(art.readTime)}</span>
        </div>
        <h3 class="safe-art-title">${esc(art.title)}</h3>
        <p class="safe-art-sum">${esc(art.summary)}</p>`;
      if (isOpen) {
        h += `<div class="safe-art-body">
          <p>${esc(art.intro)}</p>
          <ol class="safe-art-list">${art.points.map((pt) => `<li><b>${esc(pt.h)}:</b> ${esc(pt.t)}</li>`).join('')}</ol>
          <div class="safe-art-tip">💡 ${esc(art.tip)}</div>
        </div>`;
      }
      h += `<button type="button" class="safe-art-btn" data-safe-art="${esc(art.id)}" aria-expanded="${isOpen}">${isOpen ? '▲ Tutup Artikel' : '📖 Baca Artikel Lengkap'}</button>
      </article>`;
    });
    h += '</div></section>';

    // 2b. Kalkulator Jarak Pengereman & Jarak Aman Interaktif
    const spKmh = Number(ui.safeSpeed || 60);
    const isWet = ui.safeRoad === 'wet';
    const spMs = spKmh / 3.6;
    const reactM = Math.round(spMs * 1.0); // ~1 detik waktu reaksi rata-rata pengemudi
    const mu = isWet ? 0.42 : 0.72; // koefisien gesek aspal basah vs kering
    const brakeM = Math.round((spMs * spMs) / (2 * 9.81 * mu));
    const totalStopM = reactM + brakeM;
    const carLenEq = (totalStopM / 4.3).toFixed(1).replace('.', ','); // panjang VF e34 ~4,3 m
    const safeSec = isWet ? 4 : 3;
    const safeGapM = Math.round(spMs * safeSec);
    const reactPct = Math.max(15, Math.round((reactM / Math.max(1, totalStopM)) * 100));
    const brakePct = 100 - reactPct;

    h += `<section class="panel panel-anim-outline">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h2>Simulasi Jarak Henti &amp; Jarak Aman Kendaraan</h2><span class="try-pill">✨ Coba Interaktif</span></div>
          <p class="fineprint" style="margin:3px 0 0">Lihat seberapa jauh mobil masih melaju sebelum berhenti total berdasarkan kecepatan dan kondisi aspal.</p>
        </div>
        <span class="hud-tag">Edukasi Interaktif</span>
      </div>
      <div class="safe-calc-box">
        <div class="safe-calc-row">
          <span class="safe-calc-lbl">Kecepatan Laju:</span>
          <div class="safe-calc-btns" role="group" aria-label="Pilih Kecepatan">${
            [40, 60, 80, 100].map((spd) => `<button type="button" class="safe-pill-btn" data-safe-speed="${spd}" aria-pressed="${spKmh === spd}">${spd} km/jam</button>`).join('')
          }</div>
        </div>
        <div class="safe-calc-row">
          <span class="safe-calc-lbl">Kondisi Jalan:</span>
          <div class="safe-calc-btns" role="group" aria-label="Pilih Kondisi Jalan">
            <button type="button" class="safe-pill-btn" data-safe-road="dry" aria-pressed="${!isWet}">☀️ Aspal Kering</button>
            <button type="button" class="safe-pill-btn wet" data-safe-road="wet" aria-pressed="${isWet}">🌧️ Hujan / Basah</button>
          </div>
        </div>
        <div class="safe-dist-grid">
          <div class="safe-dist-card"><span>Jarak Reaksi (~1 dtk)</span><b>${reactM} m</b><small>Saat mata melihat bahaya s.d. menginjak rem</small></div>
          <div class="safe-dist-card"><span>Jarak Pengereman</span><b>${brakeM} m</b><small>${isWet ? 'Aspal basah butuh jarak jauh lebih panjang' : 'Cengkeraman ban normal di aspal kering'}</small></div>
          <div class="safe-dist-card total"><span>Total Jarak Henti</span><b>${totalStopM} m</b><small>Setara ±${carLenEq}× panjang mobil VF e34</small></div>
          <div class="safe-dist-card"><span>Jarak Aman (${safeSec} dtk)</span><b>${safeGapM} m</b><small>Rekomendasi jarak minimal dari mobil depan</small></div>
        </div>
        <div class="safe-stop-vis">
          <div class="safe-stop-bar" aria-label="Proporsi Jarak Reaksi dan Jarak Pengereman">
            <div class="safe-stop-react" style="width:${reactPct}%"></div>
            <div class="safe-stop-brake" style="width:${brakePct}%"></div>
          </div>
          <div class="safe-stop-legend">
            <span>🟡 Jarak Reaksi: <b>${reactM} m</b> (${reactPct}%)</span>
            <span>🔴 Jarak Pengereman: <b>${brakeM} m</b> (${brakePct}%)</span>
          </div>
        </div>
      </div>
    </section>`;

    // 2c. Kuis Interaktif Uji Wawasan Keselamatan Jalan Raya
    const qTotal = SAFETY_QUIZ.length;
    const qAnsMap = ui.quizAns || {};
    const qAnsweredCount = Object.keys(qAnsMap).length;
    const qCorrectCount = SAFETY_QUIZ.reduce((acc, item, i) => acc + (qAnsMap[i] === item.ans ? 1 : 0), 0);
    const qDone = ui.quizIdx >= qTotal;

    h += `<section class="panel panel-anim-outline is-gold">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h2>Kuis Singkat: Uji Wawasan Keselamatan Jalan</h2><span class="try-pill gold">🎯 Coba Kuis</span></div>
          <p class="fineprint" style="margin:3px 0 0">Jawab 5 skenario nyata di jalan raya untuk menguji pemahaman keselamatan berkendara Anda.</p>
        </div>
        <span class="hud-badge gold">Skor: ${qCorrectCount}/${qTotal}</span>
      </div>`;

    if (qDone) {
      const qTitle = qCorrectCount === qTotal
        ? '🏆 Duta Keselamatan Jalan Raya'
        : (qCorrectCount >= 3 ? '🛡️ Pengemudi Bijak & Andal' : '📘 Perlu Penyegaran Keselamatan');
      const qNote = qCorrectCount === qTotal
        ? 'Luar biasa! Seluruh skenario keselamatan dijawab dengan tepat. Terus pertahankan budaya Safety First di jalan.'
        : 'Bagus! Anda dapat meninjau kembali pustaka artikel di atas untuk memperkuat teknik Defensive Driving.';
      h += `<div class="quiz-result-card" style="margin-top:10px">
        <div class="quiz-score-big">${qCorrectCount} / ${qTotal} Benar</div>
        <b>${qTitle}</b>
        <p class="fineprint" style="margin:0;max-width:480px">${qNote}</p>
        <button type="button" class="eco-cta-primary" data-quiz-reset="1">↻ Ulangi Kuis Keselamatan</button>
      </div>`;
    } else {
      const qIdx = Math.max(0, Math.min(qTotal - 1, Number(ui.quizIdx || 0)));
      const rawQ = SAFETY_QUIZ[qIdx];
      const qItem = (ui.lang === 'en' && EN_QUIZ[qIdx]) ? { ...rawQ, ...EN_QUIZ[qIdx] } : rawQ;
      const picked = qAnsMap[qIdx];
      const hasPicked = picked !== undefined;
      h += `<div class="quiz-box">
        <div class="quiz-prog-row"><span>Pertanyaan ${qIdx + 1} dari ${qTotal}</span><span>Terjawab: ${qAnsweredCount}/${qTotal}</span></div>
        <h3 class="quiz-q">${esc(qItem.q)}</h3>
        <div class="quiz-opts">${qItem.opts.map((opt, oi) => {
          let cls = 'quiz-opt-btn';
          if (hasPicked) {
            if (oi === qItem.ans) cls += ' is-correct';
            else if (oi === picked) cls += ' is-wrong';
          }
          const letter = ['A', 'B', 'C'][oi] || String(oi + 1);
          return `<button type="button" class="${cls}" data-quiz-opt="${oi}"${hasPicked ? ' disabled' : ''}><b>${letter}.</b><span>${esc(opt)}</span></button>`;
        }).join('')}</div>`;
      if (hasPicked) {
        const isRight = picked === qItem.ans;
        h += `<div class="quiz-fb"><b>${isRight ? '✓ Jawaban Tepat!' : '✕ Kurang Tepat.'}</b> ${esc(qItem.exp)}</div>`;
      }
      h += `<div class="quiz-foot">
        <button type="button" class="ghost" data-quiz-reset="1">↻ Mulai Ulang</button>
        ${hasPicked ? '<button type="button" class="primary" data-quiz-next="1">' + (qIdx + 1 < qTotal ? 'Pertanyaan Berikutnya →' : 'Lihat Hasil Akhir →') + '</button>' : '<span class="fineprint">Pilih salah satu jawaban di atas</span>'}
      </div></div>`;
    }
    h += '</section>';

    // 3. Standar 5 Pemeriksaan Pra-Operasi (Interaktif) & Rekam Jejak Keselamatan
    const demoChk = Array.isArray(ui.safeDemoChk) && ui.safeDemoChk.length === CHECKS.length
      ? ui.safeDemoChk
      : CHECKS.map(() => true);
    const demoDoneCnt = demoChk.filter(Boolean).length;
    const demoPct = Math.round((demoDoneCnt / CHECKS.length) * 100);

    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>Checklist Wajib Sebelum Beroperasi</h2>
          <p class="fineprint" style="margin:3px 0 0">Lima standar pemeriksaan harian sebelum menjemput penumpang di Bandara Soekarno-Hatta (ketuk item untuk simulasi cek).</p>
        </div>
        <span class="hud-badge">${demoDoneCnt}/${CHECKS.length} Siap Jalan</span>
      </div>
      ${bar(demoPct)}
      <div class="safe-check-list">${CHECKS.map((ck, idx) => {
        const on = Boolean(demoChk[idx]);
        return `<button type="button" class="safe-check-item safe-check-btn${on ? ' done' : ''}" data-safe-chk="${idx}" aria-pressed="${on}"><span class="safe-check-ico">${on ? '✓' : (idx + 1)}</span><span>${esc(ck)}</span></button>`;
      }).join('')}</div>`;

    if (m.safety) {
      h += `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px;padding-top:12px;border-top:1px dashed var(--line)"><div class="kicker">Rekam Jejak Tantangan Keselamatan</div><span class="hud-badge gold">${esc(m.safety.level)}</span></div>
      <div class="streak" style="margin-top:8px"><div><b>${m.safety.streak}</b><span>Hari kerja aman beruntun (0 pelanggaran)</span></div></div>
      <div class="badges">${(m.safety.badges || []).map(renderBadgeCard).join('')}</div>`;
    }
    h += '</section>';

    // 4. Direktori Nomor Darurat & Layanan Penting Jabodetabek
    h += `<section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <h2>Nomor Darurat &amp; Bantuan Jalan Raya</h2>
          <p class="fineprint" style="margin:3px 0 0">Simpan dan ingat nomor resmi berikut untuk respons cepat saat menghadapi keadaan darurat.</p>
        </div>
        <span class="hud-tag">Siaga 24 Jam</span>
      </div>
      <div class="emg-grid">
        <div class="emg-card priority"><span>Call Center Resmi Green SM</span><b><a href="tel:14068" style="color:inherit">14068</a></b><small>Layanan pelanggan, bantuan armada &amp; barang tertinggal.</small></div>
        <div class="emg-card"><span>Call Center Tol Jasa Marga</span><b>14080</b><small>Derek tol resmi, patroli &amp; info lalu lintas tol Jabodetabek.</small></div>
        <div class="emg-card"><span>Kepolisian (Darurat)</span><b>110</b><small>Laporan kecelakaan lalu lintas &amp; gangguan keamanan jalan.</small></div>
        <div class="emg-card"><span>Ambulans / Medis Darurat</span><b>118 / 119</b><small>Pertolongan medis gawat darurat 24 jam.</small></div>
        <div class="emg-card"><span>Pemadam Kebakaran</span><b>113</b><small>Penanganan kebakaran kendaraan &amp; penyelamatan darurat.</small></div>
        <div class="emg-card"><span>Contact Center Bandara Soetta</span><b>138</b><small>Informasi terminal &amp; layanan resmi bandara (InJourney).</small></div>
      </div>
    </section>`;
  }

    // === TAB KHUSUS: PANDUAN & REFERENSI MITRA PENGEMUDI GREEN SM ===
  if (curTab === 'panduan-mitra') {
    const mSub = MITRA_SUBTABS.some((x) => x.id === ui.mitraSub) ? ui.mitraSub : 'baterai';

    // Hero Banner Referensi Mitra
    h += `<section class="mitra-hero" id="mitraHubHero">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <span class="mitra-hero-kicker">🚕 Referensi Mitra Bandara Soetta</span>
        <span class="hud-badge" style="background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.3)">VinFast VF e34 · Green SM</span>
      </div>
      <h2>Pusat Panduan &amp; Alat Bantu Mitra Pengemudi</h2>
      <p>Kumpulan panduan lapangan yang ringkas, praktis, dan mudah dipahami untuk sesama mitra maupun calon mitra taksi listrik <b>Green SM Bandara Soekarno-Hatta</b>: mulai dari kalkulator baterai EV, ritme gelombang terminal, buku saku Bahasa Inggris, perencanaan shift, perawatan unit, hingga panduan bergabung.</p>
      <div><button type="button" class="interest-cta-btn" data-open-interest="1">${tr(ui.lang, 'interestBtn')}</button></div>
    </section>`;

    // 6-Module Sub-Navigation
    h += `<div class="mitra-subnav" role="tablist" aria-label="Modul Panduan Mitra">${
      MITRA_SUBTABS.map((tb) => `<button type="button" class="mitra-sub-btn" data-mitra-sub="${tb.id}" aria-pressed="${mSub === tb.id}"><span class="m-ico" aria-hidden="true">${tb.ico}</span><span>${esc(tb.lbl)}</span></button>`).join('')
    }</div>`;

    // --- MODUL 1: BATERAI EV & CHARGING PLAYBOOK ---
    if (mSub === 'baterai') {
      const batPct = Number(ui.mitraBatPct || 65);
      const isHeavy = ui.mitraBatLoad === 'heavy';
      const kmPerPct = isHeavy ? 2.2 : 2.6; // Real-world VF e34 Jakarta: ~260 km normal, ~220 km heavy traffic/AC max
      const routes = gm.eco.ecoSimRoutes;
      const selR = routes.find((r) => r.id === ui.mitraBatRoute) || routes[0];
      const estRangeNow = Math.round(batPct * kmPerPct);
      const oneWayPct = Math.ceil(selR.km / kmPerPct);
      const arrivePct = Math.max(0, batPct - oneWayPct);
      const roundTripPct = Math.max(0, batPct - oneWayPct * 2);

      let vCls = 'ok', vTitle = '✅ Aman Pulang-Pergi ke Bandara Soetta', vDesc = 'Baterai cukup untuk mengantar ke ' + selR.label + ' dan kembali ke area Bandara Soekarno-Hatta dengan sisa cadangan aman (±' + roundTripPct + '%).';
      if (arrivePct < 20) {
        vCls = 'bad';
        vTitle = '⛔ Wajib Isi Daya Dahulu Sebelum Berangkat';
        vDesc = 'Jika memaksakan rute ' + selR.label + ', baterai berisiko turun ke ~' + arrivePct + '% (di bawah batas aman 20%). Lakukan top-up daya terlebih dahulu.';
      } else if (roundTripPct < 20) {
        vCls = 'warn';
        vTitle = '⚠️ Aman Sekali Jalan · Rencanakan Charging Setelah Tiba';
        vDesc = 'Aman mengantar penumpang hingga ' + selR.label + ' (sisa ~' + arrivePct + '%), namun disarankan mengisi daya di SPKLU/depot terdekat sebelum kembali ke bandara.';
      }

      h += `<section class="panel panel-anim-outline">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h2>Kalkulator Jarak Aman Baterai VinFast VF e34</h2><span class="try-pill">⚡ Coba Kalkulator</span></div>
            <p class="fineprint" style="margin:3px 0 0">Simulasikan kecukupan baterai sebelum menerima rute jarak menengah–jauh dari Bandara Soekarno-Hatta.</p>
          </div>
          <span class="hud-tag">Batas Aman ≥20%</span>
        </div>
        <div class="safe-calc-box">
          <div class="safe-calc-row">
            <span class="safe-calc-lbl">Baterai Saat Ini:</span>
            <div class="safe-calc-btns">${[20, 35, 50, 65, 80, 95].map((bp) => `<button type="button" class="safe-pill-btn" data-mbat-pct="${bp}" aria-pressed="${batPct === bp}">${bp}%</button>`).join('')}</div>
          </div>
          <div class="safe-calc-row">
            <span class="safe-calc-lbl">Kondisi Lalu Lintas &amp; AC:</span>
            <div class="safe-calc-btns">
              <button type="button" class="safe-pill-btn" data-mbat-load="normal" aria-pressed="${!isHeavy}">⚡ Normal (~260 km/100%)</button>
              <button type="button" class="safe-pill-btn wet" data-mbat-load="heavy" aria-pressed="${isHeavy}">🚦 Macet / AC Maks (~220 km/100%)</button>
            </div>
          </div>
          <div class="safe-calc-row">
            <span class="safe-calc-lbl">Tujuan dari Bandara:</span>
            <div class="safe-calc-btns">${routes.map((r) => `<button type="button" class="safe-pill-btn" data-mbat-route="${r.id}" aria-pressed="${selR.id === r.id}">${esc(r.label)} (~${r.km} km)</button>`).join('')}</div>
          </div>
          <div class="safe-dist-grid">
            <div class="safe-dist-card"><span>Jarak Tersisa Kini</span><b>~${estRangeNow} km</b><small>Estimasi aktual di ${batPct}%</small></div>
            <div class="safe-dist-card"><span>Kebutuhan 1× Jalan</span><b>~${oneWayPct}%</b><small>Untuk jarak ~${selR.km} km</small></div>
            <div class="safe-dist-card total"><span>Sisa Saat Tiba</span><b>~${arrivePct}%</b><small>Di lokasi tujuan penumpang</small></div>
            <div class="safe-dist-card"><span>Estimasi Sisa PP</span><b>~${roundTripPct}%</b><small>Jika langsung kembali ke Soetta</small></div>
          </div>
          <div class="bat-verdict ${vCls}"><b>${vTitle}</b><span>${esc(vDesc)}</span></div>
        </div>
      </section>`;

      h += `<section class="panel">
        <h2>Strategi Charging Cerdas &amp; Hemat Daya EV</h2>
        <p class="fineprint" style="margin:3px 0 0">Kebiasaan pengisian daya yang menjaga performa baterai tetap sehat sekaligus memaksimalkan jam produktif.</p>
        <div class="fleet-spec-grid">
          <div class="fleet-spec-card"><span>Aturan 20% – 85%</span><b>Zona Pengisian Tercepat</b><small>Pengisian DC fast charging paling cepat di rentang 20%–80%. Di atas 85% arus melambat demi melindungi sel baterai.</small></div>
          <div class="fleet-spec-card"><span>Jam Emas Charging</span><b>13.30 – 14.30 WIB</b><small>Isi daya dan istirahat singkat sebelum gelombang puncak sore Terminal 3 dimulai pukul 15.00 WIB.</small></div>
          <div class="fleet-spec-card"><span>Teknik Hemat Daya</span><b>Regen &amp; Gas Halus</b><small>Akselerasi bertahap dan lepas pedal lebih awal sebelum lampu merah agar pengereman regeneratif mengisi balik energi.</small></div>
          <div class="fleet-spec-card"><span>Efisiensi AC Kabin</span><b>Suhu 22°–24°C</b><small>Parkir di area teduh saat antre dan jaga suhu AC ideal agar penumpang sejuk tanpa menguras baterai berlebihan.</small></div>
        </div>
      </section>`;

      // Direktori Titik SPKLU Strategis
      h += renderSpkluDirectoryHtml(ui.spkluZone);
    }

    if (mSub === 'antrean' || mSub === 'perbantuan') {
      h += `<section class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div><h2>🛬 Perbantuan Bandara untuk Unit Non-Stiker</h2>
          <p class="fineprint" style="margin:3px 0 0">Animasi alur dari Semanggi sampai penumpang naik, bergaya Kota Langit: tol, putar balik Perimeter Utara, pengendapan Parkir 1, pos keluar LTA, lalu hub atau lobby Terminal 1, 2, 3.</p></div>
          <span class="hud-tag">VFe34 · tiba maks. 15.00</span>
        </div>
        ${mSub === 'perbantuan' ? `<div class="step-list">
          <div class="step-item"><span class="step-num">1</span><div class="step-body"><b>Menuju pengendapan</b><p>Tol Dalam Kota, keluar Kapuk/Sedyatmo, Tol Sedyatmo, lalu di Simpang Susun Bandara ke Perimeter Utara dan putar balik di bundaran. Lewat Perimeter Selatan memutari pengendapan.</p></div></div>
          <div class="step-item"><span class="step-num">2</span><div class="step-body"><b>Parkir 1 &amp; antre</b><p>Masuk palang, bayar Rp10.000 (ditanggung driver), simpan karcis. Antre sesuai arahan petugas Green SM.</p></div></div>
          <div class="step-item"><span class="step-num">3</span><div class="step-body"><b>Pos keluar</b><p>Tunjukkan karcis ke LTA (kemeja kuning). LTA menentukan tujuan: langsung ke lobby atau ke hub dulu.</p></div></div>
          <div class="step-item"><span class="step-num">4</span><div class="step-body"><b>Terminal</b><p>T1: belok kiri ke hub, lalu lobby B dan C. T2: tidak belok ke T1, putar balik dan masuk pintu Parkir T2, Buffer Taksi, lalu lobby D dan F. T3: lewati T2, putar balik di ujung Jl. P2, masuk antrean taksi.</p></div></div>
        </div>` : ''}
        <a class="interest-cta-btn" href="/perbantuan-bandara/" style="display:inline-block;margin-top:10px;text-decoration:none">▶ Buka animasi alur perbantuan</a>
        <p class="fineprint" style="margin:8px 0 0">Gambaran untuk sesama driver, bukan dokumen resmi Green SM atau pengelola bandara. Syarat bisa berbeda per pengumuman, selalu ikuti arahan petugas.</p>
      </section>`;
    }

    if (mSub === 'antrean') {
      h += renderAntreanHtml();
    }

    // --- MODUL 2: RITME JAM SIBUK & ROTASI TERMINAL ---
    if (mSub === 'ritme') {
      h += `<section class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <h2>Peta Gelombang Kedatangan Bandara Soekarno-Hatta</h2>
            <p class="fineprint" style="margin:3px 0 0">Memahami pola jam ramai Terminal 1, Terminal 2, dan Terminal 3 membantu menentukan waktu operasional dan istirahat.</p>
          </div>
          <span class="hud-tag">T1 · T2 · T3</span>
        </div>
        <div class="wave-grid">${AIRPORT_WAVES.map((w) => `<article class="wave-card">
          <div class="wave-head"><span class="wave-time">🕒 ${esc(w.time)}</span><span class="wave-level ${w.level}">${esc(w.levelLbl)}</span></div>
          <h3>${esc(w.title)}</h3>
          <p>${esc(w.desc)}</p>
          <div class="wave-tip">💡 ${esc(w.tip)}</div>
        </article>`).join('')}</div>
      </section>`;

      h += `<section class="panel">
        <h2>Strategi Efisiensi Jarak (Km Berpenumpang vs ODO)</h2>
        <p class="fineprint" style="margin:3px 0 0">Cara menekan kilometer kosong agar baterai lebih awet dan rasio pendapatan per kilometer lebih tinggi.</p>
        <div class="step-list">
          <div class="step-item"><span class="step-num">1</span><div class="step-body"><b>Kapan Langsung Kembali ke Bandara?</b><p>Jika baru mengantar ke area dekat bandara (PIK, Pluit, Kota Tangerang, Puri, atau BSD) dan sedang jam puncak kedatangan (15.00–21.00 WIB), langsung kembali ke antrean bandara biasanya lebih cepat menghasilkan trip bernilai tinggi.</p></div></div>
          <div class="step-item"><span class="step-num">2</span><div class="step-body"><b>Kapan Ambil Order Searah Pulang?</b><p>Jika mengantar jauh hingga Bekasi, Depok, atau Bogor di luar jam puncak, aktifkan aplikasi sejenak di area strategis (hotel/stasiun/pusat bisnis) untuk menangkap pesanan menuju Jakarta Barat atau Bandara Soetta agar tidak pulang kosong.</p></div></div>
          <div class="step-item"><span class="step-num">3</span><div class="step-body"><b>Hindari Berkeliling Tanpa Arah (Cruising)</b><p>Berkeliling terus-menerus di jalan kota hanya menambah ODO dan menguras baterai. Lebih baik berhenti rapi di titik parkir aman dekat zona permintaan sambil memantau aplikasi.</p></div></div>
          <div class="step-item"><span class="step-num">4</span><div class="step-body"><b>Manfaatkan Info Jadwal Kedatangan Pesawat</b><p>Pantau jam pendaratan maskapai besar di Terminal 3 Internasional &amp; Domestik agar posisi unit sudah siap 15–20 menit sebelum penumpang keluar dari pengambilan bagasi.</p></div></div>
        </div>
      </section>`;
    }

    // --- MODUL 3: BUKU SAKU BAHASA INGGRIS PRAKTIS BANDARA ---
    if (mSub === 'inggris') {
      const pCat = PHRASE_CATS.some((c) => c.id === ui.mitraPhraseCat) ? ui.mitraPhraseCat : 'pickup';
      const listPh = AIRPORT_PHRASES.filter((p) => p.cat === pCat);

      h += `<section class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <h2>Buku Saku Bahasa Inggris Praktis Bandara</h2>
            <p class="fineprint" style="margin:3px 0 0">Kalimat sopan siap pakai saat melayani penumpang mancanegara di Terminal 2F &amp; Terminal 3 Internasional — dilengkapi panduan cara baca dan tombol salin.</p>
          </div>
          <span class="hud-badge">16 Kalimat Praktis</span>
        </div>
        <div class="safe-cat-tabs" role="group" aria-label="Pilih Situasi Percakapan">${
          PHRASE_CATS.map((c) => `<button type="button" class="safe-cat-btn" data-mphrase-cat="${c.id}" aria-pressed="${pCat === c.id}">${esc(c.lbl)}</button>`).join('')
        }</div>
        <div class="phrase-grid">${listPh.map((ph, idx) => `<article class="phrase-card">
          <div class="phrase-en">“${esc(ph.en)}”</div>
          <div class="phrase-id">${esc(ph.id)}</div>
          <div class="phrase-pron">🗣️ <b>Cara baca:</b> ${esc(ph.pron)}</div>
          <div class="phrase-foot">
            <span class="fineprint">Siap kirim via chat aplikasi</span>
            <button type="button" class="phrase-copy-btn" data-copy-phrase="${esc(ph.en)}">📋 Salin Teks</button>
          </div>
        </article>`).join('')}</div>
      </section>`;
    }

    // --- MODUL 4: KALKULATOR TARGET & PERENCANAAN SHIFT ---
    if (mSub === 'target') {
      const tNet = Number(ui.mitraTargetNet || 10000000);
      const wDays = Number(ui.mitraWorkDays || 24);
      const dailyNet = Math.round(tNet / wDays);
      const weeklyNet = Math.round(tNet / 4);
      const estTripsDay = Math.max(2, Math.round(dailyNet / 115000));
      const estKmDay = estTripsDay * 29; // rata-rata rute bandara ~29 km berpenumpang/trip

      const posKeluarga = Math.round(dailyNet * 0.50);
      const posTabungan = Math.round(dailyNet * 0.30);
      const posOps = dailyNet - posKeluarga - posTabungan;

      h += `<section class="panel panel-anim-outline is-gold">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h2>Kalkulator Target &amp; Perencanaan Shift Mitra</h2><span class="try-pill gold">🧮 Coba Kalkulator</span></div>
            <p class="fineprint" style="margin:3px 0 0">Rencanakan target pendapatan bulanan yang sehat dan terukur tanpa mengorbankan waktu istirahat dan keselamatan.</p>
          </div>
          <span class="hud-tag">Simulasi Kerja Sehat</span>
        </div>
        <div class="safe-calc-box">
          <div class="safe-calc-row">
            <span class="safe-calc-lbl">Target Bersih / Bulan:</span>
            <div class="safe-calc-btns">${[5000000, 8000000, 10000000, 12000000, 15000000].map((val) => `<button type="button" class="safe-pill-btn" data-mtarget-net="${val}" aria-pressed="${tNet === val}">Rp ${(val / 1e6).toLocaleString('id-ID')} jt</button>`).join('')}</div>
          </div>
          <div class="safe-calc-row">
            <span class="safe-calc-lbl">Hari Kerja / Bulan:</span>
            <div class="safe-calc-btns">${[20, 24, 26].map((d) => `<button type="button" class="safe-pill-btn" data-mtarget-days="${d}" aria-pressed="${wDays === d}">${d} hari (Libur ${30 - d} hari)</button>`).join('')}</div>
          </div>
          <div class="safe-dist-grid">
            <div class="safe-dist-card total"><span>Target Bersih / Hari</span><b>${rp(dailyNet)}</b><small>Rata-rata per hari aktif</small></div>
            <div class="safe-dist-card"><span>Target / Minggu</span><b>${rp(weeklyNet)}</b><small>Acuan evaluasi mingguan</small></div>
            <div class="safe-dist-card"><span>Estimasi Trip / Hari</span><b>±${estTripsDay} trip</b><small>Asumsi rute bandara Jabodetabek</small></div>
            <div class="safe-dist-card"><span>Perkiraan Jarak / Hari</span><b>±${estKmDay} km</b><small>Jarak berpenumpang (~29 km/trip)</small></div>
          </div>
          <div class="kicker" style="margin-top:4px">Saran Alokasi Arus Kas Harian (Formula 50 / 30 / 20)</div>
          <div class="cash-grid">
            <div class="cash-card"><span>50% Keluarga &amp; Kebutuhan</span><b>${rp(posKeluarga)}</b><small>Kebutuhan pokok bulanan &amp; tanggungan rumah tangga.</small></div>
            <div class="cash-card"><span>30% Tabungan &amp; Darurat</span><b>${rp(posTabungan)}</b><small>Simpanan rutin, dana cadangan hari libur, atau tujuan jangka panjang.</small></div>
            <div class="cash-card"><span>20% Operasional Harian</span><b>${rp(posOps)}</b><small>Cadangan isi ulang e-toll, makan minum, serta keperluan kerja harian.</small></div>
          </div>
        </div>
        <p class="fineprint" style="margin:8px 0 0">Angka simulasi bersifat perkiraan edukatif untuk perencanaan pribadi dan dapat bervariasi mengikuti permintaan harian serta program insentif yang berlaku.</p>
      </section>`;
    }

    // --- MODUL 5: PERAWATAN HARIAN & TROUBLESHOOTING VF e34 ---
    if (mSub === 'rawat') {
      h += `<section class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <h2>Perawatan Harian Armada VinFast VF e34</h2>
            <p class="fineprint" style="margin:3px 0 0">Empat kebiasaan sederhana agar unit selalu prima, nyaman bagi penumpang, dan minim kendala di jalan.</p>
          </div>
          <span class="hud-badge">Rawat Harian</span>
        </div>
        <div class="fleet-spec-grid">
          <div class="fleet-spec-card"><span>Ban &amp; Tekanan</span><b>33 – 36 PSI</b><small>Cek visual paku/sobekan dan tekanan angin rutin karena bobot baterai EV menuntut ban selalu ideal.</small></div>
          <div class="fleet-spec-card"><span>Kebersihan Kabin</span><b>Wangi Netral &amp; Rapi</b><small>Bersihkan karpet, tisu, dan bagasi tiap jeda. Gunakan pengharum lembut (hindari aroma terlalu menyengat).</small></div>
          <div class="fleet-spec-card"><span>Kaca &amp; Wiper</span><b>Pandangan Jernih</b><small>Pastikan air washer kaca penuh dan karet wiper tidak berdecit agar siap menghadapi hujan mendadak.</small></div>
          <div class="fleet-spec-card"><span>Perlengkapan Kerja</span><b>Siap di Kabin</b><small>Kartu e-toll bersaldo cukup, kabel charger HP, holder kokoh, senter, serta segitiga pengaman di bagasi.</small></div>
        </div>
      </section>`;

      h += `<section class="panel">
        <h2>Panduan Troubleshooting Ringan di Lapangan</h2>
        <p class="fineprint" style="margin:3px 0 0">Langkah cepat dan aman menghadapi kendala teknis yang paling sering ditemui saat bertugas.</p>
        <div class="faq-list">${VFE34_TROUBLESHOOT.map((item, i) => `<details class="faq-item"${i === 0 ? ' open' : ''}>
          <summary>${esc(item.q)}</summary>
          <p>${esc(item.a)}</p>
        </details>`).join('')}</div>
      </section>`;
    }

    // --- MODUL 6: POJOK CALON MITRA (PANDUAN BERGABUNG GREEN SM) ---
    if (mSub === 'gabung') {
      h += `<section class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <h2>Pojok Calon Mitra: Panduan Bergabung Green SM</h2>
            <p class="fineprint" style="margin:3px 0 0">Gambaran umum syarat, alur pendaftaran, dan tips adaptasi minggu pertama bagi rekan yang berminat menjadi mitra taksi listrik Green SM.</p>
          </div>
          <span class="hud-badge gold">Info Calon Mitra</span>
        </div>
        <div class="fleet-spec-grid">
          <div class="fleet-spec-card"><span>Usia &amp; Fisik</span><b>21 – 54 Tahun</b><small>Sehat jasmani dan rohani, berpenampilan rapi, serta siap melayani penumpang secara ramah.</small></div>
          <div class="fleet-spec-card"><span>Lisensi Mengemudi</span><b>SIM A / A Umum / BI</b><small>Memiliki SIM aktif (SIM A, SIM A Umum, atau SIM BI Umum) dengan rekam jejak berkendara baik.</small></div>
          <div class="fleet-spec-card"><span>Dokumen Umum</span><b>KTP · KK · SKCK</b><small>Menyiapkan e-KTP asli, Kartu Keluarga, SKCK aktif, serta nomor HP dan rekening aktif atas nama pribadi.</small></div>
          <div class="fleet-spec-card"><span>Perangkat</span><b>Smartphone Android</b><small>Ponsel dengan GPS akurat, baterai sehat, dan kuota internet stabil untuk menjalankan aplikasi mitra.</small></div>
        </div>

        <div class="kicker" style="margin-top:14px">Alur Umum Bergabung Hingga Mulai Beroperasi</div>
        <div class="step-list">
          <div class="step-item"><span class="step-num">1</span><div class="step-body"><b>Pendaftaran &amp; Verifikasi Berkas</b><p>Mendaftar melalui kanal resmi atau datang langsung (walk-in interview) di depot/kantor rekrutmen resmi Green SM dengan membawa dokumen asli.</p></div></div>
          <div class="step-item"><span class="step-num">2</span><div class="step-body"><b>Wawancara &amp; Tes Mengemudi</b><p>Penilaian sikap pelayanan, pemahaman rambu lalu lintas, serta praktik berkendara halus menggunakan kendaraan listrik VinFast VF e34.</p></div></div>
          <div class="step-item"><span class="step-num">3</span><div class="step-body"><b>Pelatihan (Training) Layanan &amp; Keselamatan</b><p>Pembekalan standar 3S, penggunaan aplikasi pengemudi, pengoperasian fitur EV, tata cara pengisian daya, dan etika penjemputan bandara.</p></div></div>
          <div class="step-item"><span class="step-num">4</span><div class="step-body"><b>Serah Terima Unit &amp; Mulai Operasi</b><p>Pemeriksaan kondisi unit bersama tim operasional sebelum menerima kendaraan listrik dan resmi mulai melayani penumpang.</p></div></div>
        </div>

        <div class="pickup-tips" style="margin-top:12px">💡 <b>Tips Adaptasi Minggu Pertama di Bandara Soetta:</b> Jangan terburu-buru mengejar angka besar di hari pertama. Fokus mengenal jalur masuk-keluar Terminal 1, 2, dan 3, membiasakan karakter pedal gas &amp; regen braking VF e34, serta menjaga rating <b>5,0 ★</b> sejak trip pertama. Untuk informasi rekrutmen terbaru, selalu pastikan melalui kanal resmi Green SM atau <b>Hotline 14068</b>.</div>
      </section>`;

      // Pendaftaran cukup satu tempat: tab Daftar Driver (formulir sama dengan Google Form referral).
      h += `<section class="panel dd-panel"><h2>Siap mendaftar?</h2><p class="fineprint" style="margin:0">Pendaftaran mitra Green SM ada di tab Daftar Driver. Isiannya sama dengan formulir referral resmi Green SM.</p><div class="dd-cta-row"><button type="button" class="dd-cta-main" data-pub-tab="daftar-driver">🚕 Ke Halaman Daftar Driver</button></div></section>`;
    }
  }

    h += '<div style="display:flex;justify-content:flex-end"><button type="button" class="back-top-btn" data-scroll-top="1">↑ Kembali ke Atas</button></div>';
  if (ui.trophyModalOpen) {
    h += `<div class="trophy-backdrop" data-close-trophy-bg="1" role="dialog" aria-modal="true" aria-label="Lemari Trofi GMV Bandara">
      <div class="trophy-modal">
        <div class="trophy-head">
          <h2>🏆 Lemari Trofi · GMV Bandara Soekarno-Hatta</h2>
          <button type="button" class="ghost" data-close-trophy="1" aria-label="Tutup">✕ Tutup</button>
        </div>
        ${renderGmvFullShowcase(gmv, ui.gmvFilter)}
      </div>
    </div>`;
  }

  const __savedHScrolls = [
    ['.pub-nav-tabs', bodyHost.querySelector('.pub-nav-tabs')],
    ['.dearn-month-tabs', bodyHost.querySelector('.dearn-month-tabs')],
    ['.mstat-bars', bodyHost.querySelector('.mstat-bars')],
    ['.eco-chart-bars', bodyHost.querySelector('.eco-chart-bars')]
  ].map(([sel, node]) => [sel, node ? node.scrollLeft : null]);

  bodyHost.innerHTML = h;
  for (let __i = 0; __i < __savedHScrolls.length; __i++) {
    const [__sel, __sl] = __savedHScrolls[__i];
    if (__sl !== null) {
      const __n = bodyHost.querySelector(__sel);
      if (__n) __n.scrollLeft = __sl;
    }
  }
  afterHomeRender(m, gm, curTab, bodyHost);
  if (ui.lang === 'en') applyEnglishDomTranslation(el);
  applyTheme(currentTheme);
}

function homeEvents(el, rawRerender) {
  function scrollTabHorizOnly(btn, align, smooth) {
    if (!btn || !btn.parentElement) return;
    const box = btn.parentElement;
    const maxScroll = Math.max(0, box.scrollWidth - box.clientWidth);
    let target = 0;
    if (align === 'end') {
      target = maxScroll;
    } else {
      target = btn.offsetLeft - (box.clientWidth - btn.offsetWidth) / 2;
    }
    target = Math.max(0, Math.min(maxScroll, target));
    if (box.scrollTo) box.scrollTo({ left: target, behavior: smooth ? 'smooth' : 'auto' });
    else box.scrollLeft = target;
  }

  function rerenderKeepScroll(afterFn) {
    const savedY = window.scrollY || window.pageYOffset || 0;
    rawRerender();
    window.scrollTo(0, savedY);
    if (typeof afterFn === 'function') afterFn();
    requestAnimationFrame(() => {
      window.scrollTo(0, savedY);
    });
  }

  const rerender = () => rerenderKeepScroll();

  el.addEventListener('click', (e) => {
    // 0a. Close Trophy Modal when clicking backdrop
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-close-trophy-bg')) {
      ui.trophyModalOpen = false;
      rerender();
      return;
    }

    // 0b. Tap EV Taxi in animation for headlight flash & EV aura
    if (e.target.closest && e.target.closest('[data-scene-car]')) {
      const stage = document.getElementById('airportSceneStage');
      if (stage) {
        stage.classList.add('is-flash');
        setTimeout(() => stage.classList.remove('is-flash'), 650);
      }
      return;
    }

    // 1. Check clickable chart bars first (div elements)
    const colEl = e.target.closest && e.target.closest('[data-mstat-sel], [data-dearn-sel], [data-eco-month]');
    if (colEl) {
      const msP = colEl.getAttribute('data-mstat-sel');
      if (msP) {
        ui.selMstatPeriod = ui.selMstatPeriod === msP ? null : msP;
        rerender();
        return;
      }
      const dDt = colEl.getAttribute('data-dearn-sel');
      if (dDt) {
        ui.selDearnDate = ui.selDearnDate === dDt ? null : dDt;
        rerender();
        return;
      }
      const eMon = colEl.getAttribute('data-eco-month');
      if (eMon) {
        ui.selEcoMonth = ui.selEcoMonth === eMon ? null : eMon;
        rerender();
        return;
      }
    }

    // 2. Check button controls
    const t = e.target.closest && e.target.closest('button');
    if (!t) return;

    if (t.getAttribute('data-jump-eco')) {
      ui.pubTab = 'misi-hijau';
      rawRerender();
      const activeBtn = el.querySelector('.pub-nav-btn[aria-selected="true"]');
      scrollTabHorizOnly(activeBtn, 'center', true);
      requestAnimationFrame(() => {
        const ep = document.getElementById('ecoCampaignHero');
        if (ep) {
          const y = Math.max(0, Math.round(ep.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - 68));
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      });
      return;
    }

    if (t.getAttribute('data-clear-eco-month')) { ui.selEcoMonth = null; rerender(); return; }

    if (t.getAttribute('data-share-page')) {
      openPageShareModal(t.getAttribute('data-share-page'));
      return;
    }

    if (t.getAttribute('data-share-eco')) {
      openEcoPosterModal(lastRenderedPublicModel);
      return;
    }

    const ecoSim = t.getAttribute('data-eco-sim');
    if (ecoSim) { ui.ecoSimRoute = ecoSim; rerender(); return; }

    if (t.getAttribute('data-open-trophy')) { ui.trophyModalOpen = true; rerender(); return; }
    if (t.getAttribute('data-close-trophy')) { ui.trophyModalOpen = false; rerender(); return; }

    const gmvF = t.getAttribute('data-gmv-f');
    if (gmvF) { ui.gmvFilter = gmvF; rerender(); return; }

    const hrep = t.getAttribute('data-hrep');
    if (hrep) { ui.homeRepTab = hrep; rerender(); return; }

    const bSel = t.getAttribute('data-badge-sel');
    if (bSel) { ui.selBadgeId = ui.selBadgeId === bSel ? null : bSel; rerender(); return; }
    if (t.getAttribute('data-clear-badge')) { ui.selBadgeId = null; rerender(); return; }

    const safeCat = t.getAttribute('data-safe-cat');
    if (safeCat) {
      ui.safeCat = safeCat;
      const firstMatch = safeCat === 'all' ? SAFETY_ARTICLES[0] : SAFETY_ARTICLES.find((a) => a.cat === safeCat);
      ui.openSafeArtId = firstMatch ? firstMatch.id : null;
      rerender();
      return;
    }

    const safeArt = t.getAttribute('data-safe-art');
    if (safeArt) {
      ui.openSafeArtId = ui.openSafeArtId === safeArt ? null : safeArt;
      rerender();
      return;
    }

    const sSpd = t.getAttribute('data-safe-speed');
    if (sSpd) { ui.safeSpeed = Number(sSpd) || 60; rerender(); return; }

    const sRoad = t.getAttribute('data-safe-road');
    if (sRoad) { ui.safeRoad = sRoad === 'wet' ? 'wet' : 'dry'; rerender(); return; }

    const qOpt = t.getAttribute('data-quiz-opt');
    if (qOpt !== null && qOpt !== '') {
      const qi = Number(ui.quizIdx || 0);
      if (!ui.quizAns) ui.quizAns = {};
      if (ui.quizAns[qi] === undefined) {
        ui.quizAns[qi] = Number(qOpt);
        rerender();
      }
      return;
    }

    if (t.getAttribute('data-quiz-next')) {
      ui.quizIdx = Number(ui.quizIdx || 0) + 1;
      rerender();
      return;
    }

    if (t.getAttribute('data-quiz-reset')) {
      ui.quizIdx = 0;
      ui.quizAns = {};
      rerender();
      return;
    }

    const sChk = t.getAttribute('data-safe-chk');
    if (sChk !== null && sChk !== '') {
      const ci = Number(sChk);
      if (!Array.isArray(ui.safeDemoChk) || ui.safeDemoChk.length !== CHECKS.length) {
        ui.safeDemoChk = CHECKS.map(() => true);
      }
      if (ci >= 0 && ci < ui.safeDemoChk.length) {
        ui.safeDemoChk[ci] = !ui.safeDemoChk[ci];
        rerender();
      }
      return;
    }

    const mSub = t.getAttribute('data-mitra-sub');
    if (mSub) { ui.mitraSub = mSub; rerender(); return; }

    const mbPct = t.getAttribute('data-mbat-pct');
    if (mbPct) { ui.mitraBatPct = Number(mbPct) || 65; rerender(); return; }

    const mbLoad = t.getAttribute('data-mbat-load');
    if (mbLoad) { ui.mitraBatLoad = mbLoad === 'heavy' ? 'heavy' : 'normal'; rerender(); return; }

    const mbRoute = t.getAttribute('data-mbat-route');
    if (mbRoute) { ui.mitraBatRoute = mbRoute; rerender(); return; }

    const mpCat = t.getAttribute('data-mphrase-cat');
    if (mpCat) { ui.mitraPhraseCat = mpCat; rerender(); return; }

    const cpPhrase = t.getAttribute('data-copy-phrase');
    if (cpPhrase) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(cpPhrase).then(() => {
          const prev = t.textContent;
          t.textContent = '✓ Tersalin!';
          setTimeout(() => { t.textContent = prev; }, 1600);
        }).catch(() => {});
      }
      return;
    }

    const mtNet = t.getAttribute('data-mtarget-net');
    if (mtNet) { ui.mitraTargetNet = Number(mtNet) || 10000000; rerender(); return; }

    const mtDays = t.getAttribute('data-mtarget-days');
    if (mtDays) { ui.mitraWorkDays = Number(mtDays) || 24; rerender(); return; }

    if (t.getAttribute('data-open-qr')) {
      const mNow = lastRenderedPublicModel || (published && published.m) || buildPublicModel();
      const gmNow = computeGamificationModel(mNow);
      openCabinQrModal(gmNow.eco, ui.lang);
      const qm = document.getElementById('cabinQrModal');
      if (ui.lang === 'en' && qm) applyEnglishDomTranslation(qm);
      return;
    }

    if (t.getAttribute('data-open-interest')) {
      const d1InterestAdapter = async (_path, body) => {
        const itemData = (body && body.dataItem && body.dataItem.data) ? body.dataItem.data : (body || {});
        const res = await fetch('/api/daftar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...itemData, source: itemData.source || 'campaign-interest-modal' })
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || out.ok === false) {
          const e = new Error(out.error || 'Gagal menyimpan ke Cloudflare D1');
          if (res.status >= 400 && res.status < 500) e.validation = true;
          throw e;
        }
        return out;
      };
      openCampaignInterestModal(ui.lang, d1InterestAdapter);
      return;
    }

    if (t.getAttribute('data-open-mitra-modal')) { openMitraJoinModal(); return; }
    const mtlF = t.getAttribute('data-mtl-filter');
    if (mtlF) { ui.mitraTlFilter = mtlF; rerender(); return; }
    if (t.getAttribute('data-pwa-install')) {
      triggerPwaInstall(ui.lang);
      return;
    }

    const spZone = t.getAttribute('data-spklu-zone');
    if (spZone) { ui.spkluZone = spZone; rerender(); return; }

    const psub = t.getAttribute('data-psub');
    if (psub) { ui.prestasiSubTab = psub; rerender(); return; }

    const pubTab = t.getAttribute('data-pub-tab');
    if (pubTab) {
      const prevY = window.scrollY || window.pageYOffset || 0;
      const prevNav = el.querySelector('.pub-nav-tabs');
      const navDocTop = prevNav ? Math.round(prevNav.getBoundingClientRect().top + prevY) : 0;
      const wasBelowNav = prevNav && (prevY > navDocTop - 20);
      ui.pubTab = pubTab;
      rawRerender();
      const newNav = el.querySelector('.pub-nav-tabs');
      const activeBtn = el.querySelector('.pub-nav-btn[aria-selected="true"]');
      scrollTabHorizOnly(activeBtn, 'center', true);
      if (pubTab === 'pendapatan' || pubTab === 'rute') {
        const activeM = el.querySelector('.dearn-month-tabs button[aria-pressed="true"]');
        scrollTabHorizOnly(activeM, 'center', false);
      }
      if (wasBelowNav && newNav) {
        const targetY = Math.max(0, Math.round(newNav.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - 10));
        window.scrollTo(0, targetY);
        requestAnimationFrame(() => window.scrollTo(0, targetY));
      } else {
        window.scrollTo(0, prevY);
        requestAnimationFrame(() => window.scrollTo(0, prevY));
      }
      return;
    }

    const p = t.getAttribute('data-p');
    if (p) { ui.period = p; rerender(); return; }

    const g = t.getAttribute('data-g');
    if (g) { ui.areaGroup = g; rerender(); return; }

    const m2 = t.getAttribute('data-m2');
    if (m2) { ui.metric2 = m2; rerender(); return; }

    const tm = t.getAttribute('data-tm');
    if (tm) {
      ui.tripMonth = tm;
      ui.tripLimit = 5;
      rerenderKeepScroll(() => {
        const activeTm = el.querySelector('.dearn-month-tabs button[data-tm][aria-pressed="true"]');
        scrollTabHorizOnly(activeTm, 'center', true);
      });
      return;
    }
    if (t.getAttribute('data-trip-more')) { ui.tripLimit = (ui.tripLimit || 5) + 15; rerenderKeepScroll(); return; }
    if (t.getAttribute('data-trip-reset')) { ui.tripLimit = 5; rerenderKeepScroll(); return; }

    if (t.getAttribute('data-trip-toggle')) { ui.tripExpanded = !ui.tripExpanded; rerender(); return; }

    const dm = t.getAttribute('data-dm');
    if (dm) {
      ui.dearnMonth = dm;
      ui.dearnExpanded = false;
      ui.selDearnDate = null;
      rerenderKeepScroll(() => {
        const activeM = el.querySelector('.dearn-month-tabs button[data-dm][aria-pressed="true"]');
        scrollTabHorizOnly(activeM, 'center', true);
      });
      return;
    }

    if (t.getAttribute('data-dearn-toggle')) { ui.dearnExpanded = !ui.dearnExpanded; rerender(); return; }
    if (t.getAttribute('data-clear-dearn')) { ui.selDearnDate = null; rerender(); return; }

    const mm = t.getAttribute('data-mm');
    if (mm) { ui.mstatMetric = mm; rerender(); return; }

    if (t.getAttribute('data-mstat-toggle')) { ui.mstatExpanded = !ui.mstatExpanded; rerender(); return; }
    if (t.getAttribute('data-clear-mstat')) { ui.selMstatPeriod = null; rerender(); return; }

    if (t.getAttribute('data-scroll-top')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (t.getAttribute('data-share-site')) {
      const shareData = {
        title: 'Taksi Langit · Green SM Airport',
        text: 'Pantau catatan perjalanan & misi hijau Taksi Langit Bandara Soekarno-Hatta',
        url: 'https://bit.ly/taksilangit'
      };
      if (navigator.share) {
        navigator.share(shareData).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(shareData.url).then(() => {
          const sp = t.querySelector('span');
          if (sp) {
            sp.textContent = 'Link Disalin!';
            setTimeout(() => { sp.textContent = 'Bagikan'; }, 1800);
          }
        }).catch(() => {});
      }
    }
  });

  el.addEventListener('submit', (ev) => {
    const form = ev.target && ev.target.id === 'mitraJoinForm' ? ev.target : null;
    if (!form) return;
    ev.preventDefault();
    handleMitraJoinFormSubmit(form, 'mitra-join-form');
  });
}

/* ---------- Tampilan Publik ---------- */
function mountPublic() {
  const m = published && published.m;
  $('app').innerHTML = `
    <div class="wrap">
      <header class="top">
        <div class="row">
          <div class="brand-row">
            <div class="tl-brand-mark">${TL_BRAND_SVG}</div>
            <div>
              <p class="brand-name">${m && m.name ? esc(m.name) : 'Green SM Airport Tracker'}</p>
              <p id="pubBrandSub">${tr(ui.lang, 'brandSub')}</p>
            </div>
          </div>
          <div class="header-controls">${TL_SOCIAL_TOP}<button type="button" class="lang-toggle-btn" data-lang-toggle="1" title="Ganti Bahasa / Switch Language">${ui.lang === 'en' ? '🌐 EN' : '🌐 ID'}</button><button type="button" class="theme-toggle-btn" data-theme-toggle="1"></button></div>
        </div>
        <nav class="kl-nav" aria-label="Kota Langit">
          <a class="kl-cta" href="/kota-langit/"><span class="kl-cta-car" aria-hidden="true">🎮</span> Main Kota Langit<span class="kl-cta-new">GAME</span></a>
          <a class="kl-menu" href="/dukung/">☕ Dukung</a>
        </nav>
      </header>
      <div class="view" id="home"></div>
      <p class="fineprint" id="pfoot"></p>
    </div>
  `;
  applyTheme(currentTheme);
  const home = $('home');
  const draw = () => {
    if (!m) {
      home.innerHTML = '<div class="panel"><h2>Belum ada data yang diterbitkan</h2><p class="fineprint">Data perjalanan belum diterbitkan. Silakan kunjungi kembali beberapa saat lagi.</p></div>';
      return;
    }
    renderHome(m, home, '');
  };
  homeEvents(home, draw);
  draw();

  

  $('pfoot').textContent = m && published.at
    ? `Terakhir diperbarui: ${published.at} · Taksi Langit Bandara Soekarno-Hatta · Versi ${APP_VERSION}`
    : 'Taksi Langit · Mitra Driver Green SM Bandara Soekarno-Hatta';
  if (ui.lang === 'en') applyEnglishDomTranslation($('pfoot'));
}

/* ---------- Shared Trip/Date Helpers & Loader ---------- */
function isAirportTrip(t) {
  const o = String(t.origin || '').toLowerCase();
  const d = String(t.destination || '').toLowerCase();
  const n = String(t.note || '').toLowerCase();
  return (
    o.includes('soekarno-hatta') ||
    o.includes('terminal 1') ||
    o.includes('terminal 2') ||
    o.includes('terminal 3') ||
    o.includes('kalayang') ||
    o.includes('soetta') ||
    o.includes('-6.119983') ||
    d.includes('soekarno-hatta') ||
    d.includes('terminal 1') ||
    d.includes('terminal 2') ||
    d.includes('terminal 3') ||
    n.includes('wilayah bandara')
  );
}


function computePublicInsightsFromTrips(list) {
  const arr = Array.isArray(list) ? list : [];
  const measured = arr.filter((t) => Number(t.km || 0) > 0);
  const sumKm = measured.reduce((s, t) => s + Number(t.km || 0), 0);
  const avgKm = measured.length ? Math.round((sumKm / measured.length) * 10) / 10 : 0;
  let longest = null;
  measured.forEach((t) => { if (!longest || Number(t.km) > Number(longest.km)) longest = t; });
  const terms = { T1: 0, T2: 0, T3: 0, Lainnya: 0 };
  arr.forEach((t) => {
    const isAp = typeof t.isAirport === 'boolean' ? t.isAirport : isAirportTrip(t);
    if (!isAp) return;
    const o = String(t.origin || '').toLowerCase();
    if (o.includes('terminal 1') || o.includes('1c')) terms.T1++;
    else if (o.includes('terminal 2') || o.includes('2d') || o.includes('2f')) terms.T2++;
    else if (o.includes('terminal 3') || o.includes('kalayang')) terms.T3++;
    else terms.Lainnya++;
  });
  const topT = Object.entries(terms).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1])[0] || ['-', 0];
  const zMap = {};
  arr.forEach((t) => {
    const d = String(t.destination || '').toLowerCase();
    let z = 'Lainnya';
    if (d.includes('jakarta selatan') || d.includes('pasar minggu') || d.includes('pancoran') || d.includes('rasuna') || d.includes('bintaro') || d.includes('kebayoran') || d.includes('botanica')) z = 'Jakarta Selatan';
    else if (d.includes('bekasi') || d.includes('pondok gede') || d.includes('harapan indah')) z = 'Bekasi';
    else if (d.includes('jakarta timur') || d.includes('rawamangun') || d.includes('halim')) z = 'Jakarta Timur';
    else if (d.includes('jakarta pusat') || d.includes('rspad') || d.includes('mangga dua') || d.includes('yuan garden')) z = 'Jakarta Pusat';
    else if (d.includes('jakarta utara') || d.includes('ancol') || d.includes('sunter')) z = 'Jakarta Utara';
    else if (d.includes('jakarta barat') || d.includes('sukabumi utara') || d.includes('kebon jeruk')) z = 'Jakarta Barat';
    else if (d.includes('bsd') || d.includes('tangerang')) z = 'BSD / Tangsel';
    zMap[z] = (zMap[z] || 0) + 1;
  });
  const topZ = Object.entries(zMap).sort((a, b) => b[1] - a[1])[0] || ['-', 0];
  return {
    avgKm,
    measuredCount: measured.length,
    longestKm: longest ? Math.round(Number(longest.km) * 10) / 10 : 0,
    longestDest: longest ? simplifyPublicPlace(longest.destination) : '-',
    busiestTerminal: topT[0] === 'Lainnya' ? 'Area Soetta' : (topT[0] === '-' ? '-' : 'Terminal ' + topT[0].replace('T', '')),
    busiestTerminalTrips: topT[1],
    terminalBreakdown: terms,
    topZoneName: topZ[0],
    topZoneTrips: topZ[1]
  };
}


function simplifyPublicPlace(raw) {
  const s = String(raw || '').trim();
  const l = s.toLowerCase();
  if (l.includes('terminal 1c') || l.includes('kedatangan 1c') || l.includes('terminal 1')) return 'Terminal 1C · Bandara Soetta';
  if (l.includes('terminal 2f')) return 'Terminal 2F · Bandara Soetta';
  if (l.includes('2d') || l.includes('terminal 2')) return 'Terminal 2D · Bandara Soetta';
  if (l.includes('kalayang')) return 'Shelter Kalayang T3 · Bandara Soetta';
  if (l.includes('terminal 3') && (l.includes('domestic') || l.includes('domestik'))) return 'Terminal 3 Domestik · Bandara Soetta';
  if (l.includes('terminal 3') && (l.includes('arrival international') || l.includes('internasional') || l.includes('terminal 3 int'))) return 'Terminal 3 Internasional · Bandara Soetta';
  if (l.includes('terminal 3')) return 'Terminal 3 · Bandara Soetta';
  if (l.includes('-6.119983') || l.includes('area bandara soetta') || l.includes('soekarno-hatta')) return 'Area Bandara Soekarno-Hatta';
  if (l.includes("d'primahotel") || l.includes('yuan garden')) return "Mangga Dua, Jakarta Utara";
  if (l.includes('northland ancol')) return 'Northland Ancol Residence, Jakarta Utara';
  if (l.includes('sinarmas land')) return 'Sinarmas Land Campus, BSD';
  if (l.includes('robinson pasar minggu')) return 'Robinson Pasar Minggu, Jakarta Selatan';
  if (l.includes('rspad')) return 'Gatot Subroto, Jakarta Pusat';
  if (l.includes('botanica')) return 'Kebayoran Lama, Jakarta Selatan';
  if (l.includes('smp negeri 178')) return 'Bintaro, Tangerang Selatan';
  if (l.includes('horison ultima')) return 'Kuningan, Jakarta Selatan';
  if (l.includes('sdn sukabumi utara')) return 'Kebon Jeruk, Jakarta Barat';
  if (l.includes('karmila') || l.includes('jalan ayat') || l.includes('pondok gede')) return 'Pondok Gede, Bekasi';
  if (l.includes('lumintu') || l.includes('halim')) return 'Halim Perdanakusuma, Jakarta Timur';
  if (l.includes('rawamangun')) return 'Rawamangun, Jakarta Timur';
  if (l.includes('rukita mulia') || l.includes('pagedangan')) return 'Area BSD, Pagedangan';
  if (l.includes('pengadegan') || l.includes('pancoran')) return 'Pancoran, Jakarta Selatan';
  if (l.includes('raya pasar minggu')) return 'Pasar Minggu, Jakarta Selatan';
  if (l.includes('sunter agung') || l.includes('blk. b9')) return 'Sunter Agung, Jakarta Utara';
  if (l.includes('harapan indah') || l.includes('taman puspa')) return 'Harapan Indah, Bekasi';
  const isPublic = /(terminal|bandara|soetta|hotel|rs\b|rspad|rumah sakit|sdn|smp|sma|universitas|kampus|mall|plaza|stasiun|apartemen|residence|tower|pasar|masjid|gereja|kantor|gedung)/i.test(s);
  if (isPublic) return s.replace(/,?\s*(rt\.?\s*\d+\/rw\.?\s*\d+|indonesia|daerah khusus ibukota|dki)/gi, '').replace(/\s+/g, ' ').trim();
  const parts = s.split(',').map((p) => p.trim()).filter(Boolean);
  return parts.length >= 2 ? parts.slice(-2).join(', ') : s.replace(/\b(no\.?\s*\d+\w*|blok\s*[\w\d]+|blk\.?\s*[\w\d]+|rt\.?\s*\d+\/rw\.?\s*\d+)\b/gi, '').replace(/\s+/g, ' ').trim();
}


function fmtDurationId(mins) {
  const m = Math.max(0, Math.round(Number(mins || 0)));
  return Math.floor(m / 60) + 'j ' + (m % 60) + 'm';
}

function areaName(id) {
  const a = AREAS.find((x) => x.id === id);
  return a ? a.s : id;
}


/* ---------- Automatic 60s Day-Night, Terminal Scroll & Taxi Relay Loop ---------- */
let sceneCycleTimer = null;
let sceneRelayTimeout = null;
let sceneTermShiftTimeout = null;

function applySceneStateToDom(triggerRelay, triggerTermGlide) {
  const stage = document.getElementById('airportSceneStage');
  if (!stage) return;

  const phase = SCENE_PHASES[ui.scenePhaseIdx % SCENE_PHASES.length] || SCENE_PHASES[0];
  const tCode = ui.sceneTerm || 'T1';
  const tLabel = tCode === 'T1' ? 'TERMINAL 1 →' : (tCode === 'T2' ? 'TERMINAL 2 →' : 'TERMINAL 3 →');
  const bubbleTxt = tCode === 'T1' ? 'Jemput Terminal 1 Soetta' : (tCode === 'T2' ? 'Jemput Terminal 2 Soetta' : 'Green SM · Terminal 3 EV');

  stage.setAttribute('data-sky-phase', phase.id);

  const roofTxt = document.getElementById('sceneTerminalRoofTxt');
  if (roofTxt) roofTxt.textContent = 'SOEKARNO-HATTA · ' + tCode;

  const roadTxt = document.getElementById('sceneRoadSignTxt');
  if (roadTxt) roadTxt.textContent = tLabel;

  const bubTxt = document.getElementById('sceneBubbleTxt');
  if (bubTxt) bubTxt.textContent = bubbleTxt;

  const phaseBadge = document.getElementById('scenePhaseBadge');
  if (phaseBadge) phaseBadge.textContent = phase.icon + ' ' + phase.label;
  if (ui.lang === 'en') applyEnglishDomTranslation(stage);

  if (triggerTermGlide) {
    stage.classList.remove('is-term-shift');
    void stage.offsetWidth;
    stage.classList.add('is-term-shift');
    clearTimeout(sceneTermShiftTimeout);
    sceneTermShiftTimeout = setTimeout(() => {
      const s = document.getElementById('airportSceneStage');
      if (s) s.classList.remove('is-term-shift');
    }, 1200);
  }

  if (triggerRelay) {
    stage.classList.remove('is-relay');
    void stage.offsetWidth;
    stage.classList.add('is-relay');
    clearTimeout(sceneRelayTimeout);
    sceneRelayTimeout = setTimeout(() => {
      const s = document.getElementById('airportSceneStage');
      if (s) s.classList.remove('is-relay');
    }, 3650);
  }
}

function startAirportSceneLoop() {
  if (sceneCycleTimer) clearInterval(sceneCycleTimer);
  // 6 time phases (Pagi -> Siang -> Sore -> Malam -> Tengah Malam -> Dini Hari)
  // 10 seconds per phase = 60 seconds (1 minute) for 1 full day-night cycle
  sceneCycleTimer = setInterval(() => {
    if (ui.scenePaused) return;
    const stage = document.getElementById('airportSceneStage');
    if (!stage) return;

    ui.scenePhaseIdx = ((ui.scenePhaseIdx || 0) + 1) % SCENE_PHASES.length;
    const curTermIdx = SCENE_TERMS.indexOf(ui.sceneTerm || 'T1');
    ui.sceneTerm = SCENE_TERMS[(curTermIdx + 1) % SCENE_TERMS.length];
    applySceneStateToDom(true, true);
  }, 10000);
}

startAirportSceneLoop();

// Pause airport animation & timer when browser tab is hidden to save mobile battery & CPU
if (!window.__tlVisibilityHooked) {
  window.__tlVisibilityHooked = true;
  document.addEventListener('visibilitychange', () => {
    const stage = document.getElementById('airportSceneStage');
    if (document.hidden) {
      ui.scenePaused = true;
      if (stage) stage.classList.add('is-paused');
    } else {
      ui.scenePaused = false;
      if (stage) stage.classList.remove('is-paused');
    }
  });
}

// Keyboard accessibility: close active modals with Escape key
if (!window.__tlEscKeyHooked) {
  window.__tlEscKeyHooked = true;
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    const posterModal = document.getElementById('ecoPosterModal');
    if (posterModal) { posterModal.remove(); return; }
    const qrModal = document.getElementById('cabinQrModal');
    if (qrModal) { qrModal.remove(); return; }
    const pwaModal = document.getElementById('pwaGuideModal');
    if (pwaModal) { pwaModal.remove(); return; }
    const intModal = document.getElementById('campaignInterestModal');
    if (intModal) { intModal.remove(); return; }
    if (ui.trophyModalOpen) {
      const closeBtn = document.querySelector('[data-close-trophy="1"]');
      if (closeBtn) closeBtn.click();
    }
  });
}

// Global theme toggle listener
if (!window.__tlThemeHooked) {
  window.__tlThemeHooked = true;
  document.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest && ev.target.closest('[data-theme-toggle]');
    if (!btn) return;
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  });
}

initPwaInstallHook();

if (!window.__tlLangHooked) {
  window.__tlLangHooked = true;
  document.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest && ev.target.closest('[data-lang-toggle]');
    if (!btn) return;
    ui.lang = saveLang(ui.lang === 'en' ? 'id' : 'en');
    if (ui.lang === 'en' && !__tlEnLoaded) {
      ensureEnglishLoaded().then(() => { if (lastRenderedPublicModel) mountPublic(); });
    }
    btn.textContent = ui.lang === 'en' ? '🌐 EN' : '🌐 ID';
    const subEl = document.getElementById('pubBrandSub');
    if (subEl) subEl.textContent = tr(ui.lang, 'brandSub');
    const heroMount = document.getElementById('pubHeroMount');
    if (heroMount) heroMount.innerHTML = '';
    if (published && published.m && document.getElementById('home')) {
      renderHome(published.m, document.getElementById('home'), '');
    }
    const pfoot = document.getElementById('pfoot');
    if (pfoot) {
      pfoot.textContent = published && published.at
        ? (ui.lang === 'en'
          ? 'Last updated: ' + published.at + ' · Taksi Langit · Soekarno-Hatta Airport · Version ' + APP_VERSION
          : 'Terakhir diperbarui: ' + published.at + ' · Taksi Langit Bandara Soekarno-Hatta · Versi ' + APP_VERSION)
        : (ui.lang === 'en'
          ? 'Taksi Langit · Green SM Electric Taxi · Soekarno-Hatta Airport'
          : 'Taksi Langit · Mitra Driver Green SM Bandara Soekarno-Hatta');
    }
  });
}

/* ---------- Bootstrap ---------- */
async function boot() {
  applyHashToUi();
  if (ui.lang === 'en') await ensureEnglishLoaded();


  if (published && published.m) {
    mountPublic();
  }
  try {
    await loadPublicSnapshot();
  } catch (e) {}
  mountPublic();
}


if (!window.__tlVisPauseHooked && typeof document !== 'undefined') {
  window.__tlVisPauseHooked = true;
  document.addEventListener('visibilitychange', () => {
    const stage = document.getElementById('airportSceneStage');
    if (!stage) return;
    if (document.hidden) stage.classList.add('is-paused');
    else if (!ui.scenePaused) stage.classList.remove('is-paused');
  });
}

boot();

// Penghitung digit nomor SIM (nomor SIM = NIK, 16 digit).
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el || !el.matches || !el.matches('[data-sim-count]')) return;
  const n = String(el.value || '').replace(/\D/g, '').length;
  const out = el.parentElement && el.parentElement.querySelector('.sim-count');
  if (!out) return;
  out.textContent = n === 0 ? 'Nomor SIM sekarang 16 digit, sama dengan NIK di KTP.'
    : n === 16 ? '✓ 16 digit.'
    : n + ' digit. Nomor SIM harus 16 digit (sama dengan NIK).';
  out.classList.toggle('warn', n !== 0 && n !== 16);
});

// Pertanyaan 7 (lama aktif) hanya muncul kalau pertanyaan 6 dijawab "Ya", sama seperti Google Form.
document.addEventListener('change', (e) => {
  const el = e.target;
  if (!el || !el.matches || !el.matches('[data-mf-exp]')) return;
  const form = el.closest('form');
  const box = form && form.querySelector('[data-mf-expdur="1"]');
  if (!box) return;
  const show = el.value === 'Ya';
  box.hidden = !show;
  if (!show) box.querySelectorAll('input').forEach((r) => { r.checked = false; });
});

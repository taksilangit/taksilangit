// Bagikan halaman: poster 9:16, narasi, caption, dan tombol bagikan untuk setiap menu / sub-menu terdalam.
const SITE = 'https://taksilangit.my.id/';
const fmt = (n) => Number(n || 0).toLocaleString('id-ID');
const rp = (n) => 'Rp' + fmt(Math.round(n));

export function pageUrl(id) {
  return SITE + '#/' + id;
}

// d = fakta dinamis dari app.js (model publik + data konten)
export function getPageInfo(id, d) {
  d = d || {};
  const eco = d.eco || {};
  const A = d.antrean || {};
  const P = {
    'misi-hijau': {
      ico: '🌿', title: 'Misi Hijau EV',
      tagline: 'Hanya dari 1 unit taksi listrik Green SM di Bandara Soekarno-Hatta',
      kpis: [
        { v: '±' + (eco.co2SavedTon || '-') + ' ton', l: 'CO₂ dihemat' },
        { v: fmt(eco.treesEq), l: 'pohon setara' },
        { v: fmt(eco.fuelTanksEq), l: 'tangki BBM setara' },
        { v: '0 g', l: 'emisi knalpot' }
      ],
      narasi: 'Satu taksi listrik VinFast VF e34 yang melayani Bandara Soekarno-Hatta setiap hari sudah menghemat emisi sebesar ±' + (eco.co2SavedTon || '-') + ' ton CO₂. Kabin senyap, tanpa asap knalpot, dan setiap perjalanan ikut menjaga langit tetap biru.'
    },
    ringkasan: {
      ico: '⚡', title: 'Ringkasan Perjalanan',
      tagline: 'Rekam jejak Taksi Langit dari bulan ke bulan',
      kpis: [
        { v: fmt(d.totT), l: 'perjalanan' },
        { v: fmt(d.totK) + ' km', l: 'jarak tempuh' },
        { v: fmt(d.months) + ' bln', l: 'tercatat' },
        { v: (d.gold || 0) + '× Juara 1', l: 'GMV Bandara' }
      ],
      narasi: 'Dari ' + fmt(d.totT) + ' perjalanan dan ' + fmt(d.totK) + ' km selama ' + fmt(d.months) + ' bulan, semuanya dicatat terbuka: rating 5,0, penerimaan order 100%, dan ' + (d.gold || 0) + ' kali juara 1 GMV Bandara.'
    },
    keselamatan: {
      ico: '🛡️', title: 'Pusat Keselamatan',
      tagline: 'Berkendara aman, bijak, dan profesional',
      kpis: [
        { v: String(d.safetyArticles || 10), l: 'artikel panduan' },
        { v: '3 detik', l: 'jarak aman minimal' },
        { v: String(d.safetyQuiz || 5), l: 'soal kuis' },
        { v: '4', l: 'topik utama' }
      ],
      narasi: 'Defensive driving, bijak di jalan, keselamatan kendaraan listrik, dan profesionalisme layanan. Ada kuis dan simulasi jarak aman supaya setiap perjalanan sampai dengan selamat.'
    },
    'panduan-mitra/baterai': {
      ico: '🔋', title: 'Baterai EV',
      tagline: 'Hitung sisa baterai sebelum mengantar jauh',
      kpis: [
        { v: '±260 km', l: 'jarak normal VF e34' },
        { v: '±220 km', l: 'macet & AC penuh' },
        { v: '20%', l: 'batas aman tiba' },
        { v: 'PP', l: 'cek pulang-pergi' }
      ],
      narasi: 'Kalkulator baterai membantu mitra memutuskan: aman tidak mengantar ke tujuan dan kembali ke bandara. Pilih sisa baterai, beban AC, dan rute, lalu lihat sisa cadangannya.'
    },
    'panduan-mitra/ritme': {
      ico: '✈️', title: 'Ritme Terminal',
      tagline: 'Kapan bandara ramai, kapan sepi',
      kpis: [
        { v: '4', l: 'gelombang penerbangan' },
        { v: '04.00', l: 'gelombang pertama' },
        { v: '15.00–21.30', l: 'puncak sore-malam' },
        { v: 'T1 · T2 · T3', l: 'tiga terminal' }
      ],
      narasi: 'Bandara punya empat gelombang dalam sehari: dini hari, siang, sore hingga malam, dan penerbangan terakhir. Mengenali ritmenya membantu mitra memilih jam dan terminal yang tepat.'
    },
    'panduan-mitra/antrean': {
      ico: '⏱️', title: 'Antrean Bandara',
      tagline: 'Analisa ' + fmt(A.sampel) + ' perjalanan antre dari pengendapan hingga terminal',
      kpis: [
        { v: ((A.terbaru && A.terbaru.tot) || '-') + ' menit', l: 'median tunggu (Okt–Nov)' },
        { v: ((A.terbaru && A.terbaru.dalam2jam) || '-') + '%', l: 'selesai dalam 2 jam' },
        { v: '≈06.15', l: 'tamu pertama via Perdana' },
        { v: '2,1×', l: 'ritase: narik malam + Perdana' }
      ],
      narasi: 'Dari pengendapan ke terminal, rata-rata menunggu ' + ((A.terbaru && A.terbaru.tot) || '-') + ' menit. Tidur di pengendapan sejak malam tidak membuat tamu pertama lebih cepat; yang paling efektif narik malam, lalu masuk baris Perdana pukul 04.00–05.30.'
    },
    'panduan-mitra/inggris': {
      ico: '🗣️', title: 'Inggris Bandara',
      tagline: 'Kalimat siap pakai untuk penumpang internasional',
      kpis: [
        { v: String(d.phrases || 0), l: 'kalimat siap pakai' },
        { v: '4', l: 'kategori percakapan' },
        { v: 'Koper', l: 'penjemputan' },
        { v: 'Tol', l: 'konfirmasi rute' }
      ],
      narasi: 'Dari menyapa dan membantu koper, konfirmasi rute dan tol, kenyamanan kabin listrik, sampai cek barang saat tiba. Kalimat pendek yang mudah dipakai mitra di bandara.'
    },
    'panduan-mitra/target': {
      ico: '🎯', title: 'Target & Shift',
      tagline: 'Rencana target bulanan yang sehat dan terukur',
      kpis: [
        { v: 'Target', l: 'pendapatan bulanan' },
        { v: 'Hari kerja', l: 'atur shift sendiri' },
        { v: '50·30·20', l: 'keluarga · tabungan · operasional' },
        { v: 'Istirahat', l: 'tetap prioritas' }
      ],
      narasi: 'Kalkulator ini mengubah target bulanan menjadi target harian, jumlah trip, dan pembagian uang, tanpa mengorbankan waktu istirahat dan keselamatan.'
    },
    'panduan-mitra/rawat': {
      ico: '🔧', title: 'Rawat VF e34',
      tagline: 'Panduan merawat taksi listrik harian',
      kpis: [
        { v: String(d.troubleshoot || 0), l: 'panduan masalah umum' },
        { v: '33–36 PSI', l: 'tekanan ban ideal' },
        { v: '4', l: 'kebiasaan rawat harian' },
        { v: '<15%', l: 'baterai: ada langkah darurat' }
      ],
      narasi: 'Empat kebiasaan sederhana yang menjaga mobil listrik tetap siap jalan, ditambah langkah awal saat muncul masalah umum seperti konektor pengisian terkunci atau baterai menipis di tengah macet.'
    },
    'panduan-mitra/gabung': {
      ico: '🤝', title: 'Gabung Mitra Green SM',
      tagline: 'Syarat dan alur menjadi mitra taksi listrik',
      kpis: [
        { v: '21–55', l: 'tahun usia' },
        { v: 'SIM A', l: 'A / A Umum / BI' },
        { v: 'KTP·KK·SKCK', l: 'dokumen' },
        { v: 'Android', l: 'smartphone' }
      ],
      narasi: 'Ingin jadi mitra taksi listrik Green SM? Ini gambaran syarat, dokumen, dan tips adaptasi minggu pertama, ditulis oleh sesama pengemudi.'
    },
    pendapatan: {
      ico: '💰', title: 'Pendapatan Harian',
      tagline: 'Catatan argo terbuka, per hari dan per bulan',
      kpis: [
        { v: fmt((d.earn || {}).days) + ' hari', l: 'hari kerja tercatat' },
        { v: fmt((d.earn || {}).trips), l: 'order' },
        { v: rp((d.earn || {}).argo), l: 'total argo' },
        { v: rp(((d.earn || {}).days ? (d.earn || {}).argo / (d.earn || {}).days : 0)), l: 'rata-rata argo/hari' }
      ],
      narasi: 'Argo dicatat apa adanya setiap hari kerja, sehingga calon mitra bisa melihat gambaran nyata, bukan janji.'
    },
    rute: {
      ico: '🗺️', title: 'Rute & Perjalanan',
      tagline: 'Tujuan favorit dan rute terjauh',
      kpis: [
        { v: fmt(d.totT), l: 'perjalanan' },
        { v: fmt(d.totK) + ' km', l: 'total jarak' },
        { v: ((d.longest || {}).km || '-') + ' km', l: 'rute terjauh' },
        { v: String(d.routeCount || '-'), l: 'rute dikuasai' }
      ],
      narasi: 'Dari bandara ke seluruh Jabodetabek bahkan Bandung. Rute terjauh: ' + ((d.longest || {}).route || 'Bandara Soetta → Bandung') + '.'
    },
    statistik: {
      ico: '📊', title: 'Statistik Bulanan',
      tagline: 'Perjalanan dan jarak bulan ke bulan',
      kpis: [
        { v: fmt(d.months) + ' bln', l: 'tercatat' },
        { v: fmt(d.totT), l: 'perjalanan' },
        { v: fmt((d.bestMonth || {}).trips), l: 'terbanyak (' + ((d.bestMonth || {}).label || '-') + ')' },
        { v: fmt(d.totK) + ' km', l: 'total jarak' }
      ],
      narasi: 'Grafik bulanan menunjukkan naik turunnya perjalanan, dan bulan terbaik tercatat ' + fmt((d.bestMonth || {}).trips) + ' perjalanan pada ' + ((d.bestMonth || {}).label || '-') + '.'
    },
    'prestasi/gmv': {
      ico: '🏆', title: 'Prestasi GMV Bandara',
      tagline: 'Juara bulanan Green SM Bandara',
      kpis: [
        { v: String(d.gold || 0) + '×', l: 'Juara 1' },
        { v: String(d.silver || 0) + '×', l: 'Juara 2' },
        { v: String(d.bronze || 0) + '×', l: 'Juara 3' },
        { v: String(d.gmvTotal || 0), l: 'total penghargaan' }
      ],
      narasi: 'Bukti kerja konsisten: ' + (d.gold || 0) + ' kali juara 1, ' + (d.silver || 0) + ' kali juara 2, dan ' + (d.bronze || 0) + ' kali juara 3 GMV Bandara.'
    },
    'prestasi/badges': {
      ico: '🏅', title: 'Koleksi Lencana',
      tagline: 'Lencana yang sudah dibuka',
      kpis: [
        { v: (d.badgesUnlocked || 0) + '/' + (d.badgesTotal || 0), l: 'lencana terbuka' },
        { v: String(d.gold || 0) + '×', l: 'Juara 1 GMV' },
        { v: '5,0', l: 'rating' },
        { v: '100%', l: 'penerimaan order' }
      ],
      narasi: 'Setiap lencana menandai satu pencapaian nyata: layanan, konsistensi, dan keselamatan.'
    },
    'prestasi/safety': {
      ico: '🛡️', title: 'Rekam Jejak Keselamatan',
      tagline: 'Hari kerja aman beruntun',
      kpis: [
        { v: String(d.streak || 0), l: 'hari aman beruntun' },
        { v: d.safetyLevel || '-', l: 'level keselamatan' },
        { v: '0', l: 'pelanggaran' },
        { v: '5,0', l: 'rating' }
      ],
      narasi: 'Keselamatan dicatat terbuka: ' + (d.streak || 0) + ' hari kerja beruntun tanpa pelanggaran.'
    }
  };
  const p = P[id] || P['misi-hijau'];
  const tags = ['#TaksiLangit', '#GreenSM', '#TaksiListrik', '#BandaraSoekarnoHatta'];
  p.id = P[id] ? id : 'misi-hijau';
  p.url = pageUrl(p.id);
  p.tags = tags;
  p.caption = p.ico + ' ' + p.title + ' · Taksi Langit\n\n' + p.narasi + '\n\n' +
    p.kpis.map((k) => '• ' + k.v + ' ' + k.l).join('\n') + '\n\n🔗 ' + p.url + '\n' + tags.join(' ');
  return p;
}

/* ---------- Poster 1080×1920 ---------- */
const STYLES = {
  malam: { name: 'Malam', bg1: '#06141f', bg2: '#0c3a4a', fg: '#f4fbff', mut: '#a6c7d3', card: 'rgba(255,255,255,.09)', line: 'rgba(120,220,235,.35)', acc: '#ffd200', acc2: '#2dccd3' },
  siang: { name: 'Siang', bg1: '#e9f8fb', bg2: '#bfe8ef', fg: '#0b2a36', mut: '#3b6573', card: 'rgba(255,255,255,.72)', line: 'rgba(11,42,54,.18)', acc: '#e59a00', acc2: '#0e8f98' }
};

function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/), lines = [];
  let cur = '';
  words.forEach((w) => {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  });
  if (cur) lines.push(cur);
  return lines;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function buildPagePoster(info, styleId) {
  const st = STYLES[styleId] || STYLES.malam;
  const W = 1080, H = 1920;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const FONT = '"Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif';
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, st.bg1); g.addColorStop(1, st.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // garis langit halus
  ctx.strokeStyle = st.line; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(W + 120, -120, 420 + i * 110, 0, Math.PI * 2); ctx.stroke(); }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

  // Brand (area aman atas 150px)
  ctx.fillStyle = st.acc; ctx.font = '800 44px ' + FONT;
  ctx.fillText('TAKSI LANGIT', 80, 190);
  ctx.fillStyle = st.mut; ctx.font = '500 30px ' + FONT;
  ctx.fillText('Green SM · Bandara Soekarno-Hatta', 80, 236);

  // Ikon + judul
  ctx.fillStyle = st.card; rr(ctx, 80, 300, 200, 200, 48); ctx.fill();
  ctx.strokeStyle = st.line; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = '120px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = st.fg;
  ctx.fillText(info.ico, 180, 440);
  ctx.textAlign = 'left';
  let ty = 580;
  ctx.fillStyle = st.fg;
  let fs = 92;
  ctx.font = '800 ' + fs + 'px ' + FONT;
  while (wrap(ctx, info.title, W - 160).length > 2 && fs > 60) { fs -= 4; ctx.font = '800 ' + fs + 'px ' + FONT; }
  wrap(ctx, info.title, W - 160).forEach((ln) => { ctx.fillText(ln, 80, ty); ty += fs * 1.12; });
  ty += 4;
  ctx.fillStyle = st.mut; ctx.font = '500 38px ' + FONT;
  wrap(ctx, info.tagline, W - 160).slice(0, 3).forEach((ln) => { ctx.fillText(ln, 80, ty + 38); ty += 52; });

  // KPI 2×2
  const top = Math.max(ty + 60, 860), cw = 444, ch = 236, gap = 32;
  info.kpis.slice(0, 4).forEach((k, i) => {
    const x = 80 + (i % 2) * (cw + gap), y = top + Math.floor(i / 2) * (ch + gap);
    ctx.fillStyle = st.card; rr(ctx, x, y, cw, ch, 36); ctx.fill();
    ctx.strokeStyle = st.line; ctx.lineWidth = 2; ctx.stroke();
    let vs = 70;
    ctx.font = '800 ' + vs + 'px ' + FONT;
    while (ctx.measureText(k.v).width > cw - 60 && vs > 30) { vs -= 4; ctx.font = '800 ' + vs + 'px ' + FONT; }
    ctx.fillStyle = i % 2 ? st.acc2 : st.acc;
    ctx.fillText(k.v, x + 30, y + 110);
    ctx.fillStyle = st.mut; ctx.font = '500 30px ' + FONT;
    wrap(ctx, k.l, cw - 60).slice(0, 2).forEach((ln, j) => ctx.fillText(ln, x + 30, y + 168 + j * 38));
  });

  // Narasi
  let ny = top + 2 * (ch + gap) + 40;
  ctx.fillStyle = st.fg; ctx.font = '500 36px ' + FONT;
  const maxL = Math.max(3, Math.floor((1690 - ny) / 52));
  const sents = String(info.narasi).split(/(?<=[.!?])\s+/);
  let nl = wrap(ctx, sents.join(' '), W - 160);
  while (nl.length > maxL && sents.length > 1) { sents.pop(); nl = wrap(ctx, sents.join(' '), W - 160); }
  nl.slice(0, maxL).forEach((ln, i, arr) => {
    const out = (i === arr.length - 1 && nl.length > maxL) ? ln.replace(/\s*\S*$/, '…') : ln;
    ctx.fillText(out, 80, ny); ny += 52;
  });

  // Footer: link
  ctx.fillStyle = st.acc; rr(ctx, 80, 1720, W - 160, 96, 48); ctx.fill();
  ctx.fillStyle = '#0b1f29'; ctx.font = '800 38px ' + FONT; ctx.textAlign = 'center';
  ctx.fillText('taksilangit.my.id', W / 2, 1782);
  ctx.textAlign = 'left';
  return c;
}

/* ---------- Modal bagikan ---------- */
export function openPageShare(info, opts) {
  opts = opts || {};
  const old = document.getElementById('pageShareModal');
  if (old) old.remove();
  let styleId = opts.theme === 'light' ? 'siang' : 'malam';
  let canvas = buildPagePoster(info, styleId);
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  const bd = document.createElement('div');
  bd.id = 'pageShareModal';
  bd.className = 'eco-poster-backdrop';
  bd.setAttribute('role', 'dialog');
  bd.setAttribute('aria-modal', 'true');
  bd.setAttribute('aria-label', 'Bagikan halaman ' + info.title);
  bd.innerHTML = `<div class="eco-poster-modal">
    <div class="eco-poster-head"><h2>${esc(info.ico)} Bagikan: ${esc(info.title)}</h2>
      <button type="button" class="ghost" id="psClose" aria-label="Tutup">✕ Tutup</button></div>
    <p class="fineprint" style="margin:0">Poster <b>1080×1920 px (9:16)</b> berisi ringkasan halaman ini. Tautan di caption langsung membuka halaman yang sama.</p>
    <div class="ps-styles" role="group" aria-label="Gaya poster">
      <button type="button" data-ps-style="malam" aria-pressed="${styleId === 'malam'}">🌙 Malam</button>
      <button type="button" data-ps-style="siang" aria-pressed="${styleId === 'siang'}">☀️ Siang</button>
    </div>
    <div class="eco-poster-preview-wrap"><img class="eco-poster-img" id="psImg" src="${canvas.toDataURL('image/png')}" alt="Poster 9:16 ${esc(info.title)}" /></div>
    <label class="ps-lbl" for="psCaption">Narasi &amp; caption (bisa diubah)</label>
    <textarea id="psCaption" class="ps-caption" rows="9">${esc(info.caption)}</textarea>
    <div class="ps-net" role="group" aria-label="Bagikan ke">
      <button type="button" data-ps-net="wa" class="ps-wa">WhatsApp</button>
      <button type="button" data-ps-net="fb">Facebook</button>
      <button type="button" data-ps-net="x">X</button>
      <button type="button" data-ps-net="tg">Telegram</button>
    </div>
    <div class="eco-poster-actions">
      <button type="button" class="eco-cta-primary btn-full" id="psShare">📤 Bagikan Poster + Caption (WA, IG, TikTok, dll.)</button>
      <button type="button" class="eco-cta-secondary" id="psDl">⬇️ Unduh PNG</button>
      <button type="button" class="eco-cta-secondary" id="psCopy">📋 Salin Caption</button>
    </div>
    <p class="eco-poster-msg" id="psMsg"></p>
  </div>`;
  document.body.appendChild(bd);

  const $ = (i) => bd.querySelector('#' + i);
  const msg = (t) => { $('psMsg').textContent = t; };
  const cap = () => $('psCaption').value;
  const fname = () => 'taksi-langit-' + info.id.replace('/', '-') + '-' + styleId + '-9x16.png';
  const download = () => { const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); };
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(cap()).then(() => true).catch(() => false) : Promise.resolve(false));
  const close = () => bd.remove();

  $('psClose').addEventListener('click', close);
  bd.addEventListener('click', (e) => { if (e.target === bd) close(); });
  bd.querySelectorAll('[data-ps-style]').forEach((b) => b.addEventListener('click', () => {
    styleId = b.getAttribute('data-ps-style');
    canvas = buildPagePoster(info, styleId);
    $('psImg').src = canvas.toDataURL('image/png');
    bd.querySelectorAll('[data-ps-style]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  $('psDl').addEventListener('click', () => { download(); msg('✓ Poster diunduh. Unggah ke Story / Reels / TikTok, caption bisa disalin.'); });
  $('psCopy').addEventListener('click', async () => { msg((await copy()) ? '✓ Caption disalin.' : 'Gagal menyalin otomatis; pilih teks lalu salin manual.'); });
  bd.querySelectorAll('[data-ps-net]').forEach((b) => b.addEventListener('click', () => {
    const t = encodeURIComponent(cap()), u = encodeURIComponent(info.url), k = b.getAttribute('data-ps-net');
    const L = {
      wa: 'https://wa.me/?text=' + t,
      fb: 'https://www.facebook.com/sharer/sharer.php?u=' + u + '&quote=' + encodeURIComponent(info.title + ' · Taksi Langit'),
      x: 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(info.ico + ' ' + info.title + ' · Taksi Langit ' + info.tags.slice(0, 2).join(' ')) + '&url=' + u,
      tg: 'https://t.me/share/url?url=' + u + '&text=' + encodeURIComponent(info.narasi)
    };
    window.open(L[k], '_blank', 'noopener');
    msg(k === 'wa' ? 'WhatsApp terbuka dengan caption dan tautan. Untuk mengirim poster juga, pakai tombol Bagikan Poster + Caption.' : 'Jendela bagikan dibuka.');
  }));
  $('psShare').addEventListener('click', async () => {
    msg('Menyiapkan poster...');
    try {
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
      const file = blob ? new File([blob], fname(), { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await copy();
        await navigator.share({ title: info.title + ' · Taksi Langit', text: cap(), files: [file] });
        msg('✓ Siap dibagikan. Caption juga sudah disalin kalau aplikasi tujuan tidak memuatnya.');
        return;
      }
      download(); await copy();
      msg('✓ Poster diunduh dan caption disalin. Unggah ke aplikasi pilihan Anda.');
    } catch (err) {
      if (err && err.name === 'AbortError') { msg(''); return; }
      download();
      msg('✓ Poster diunduh agar bisa diunggah manual.');
    }
  });
}

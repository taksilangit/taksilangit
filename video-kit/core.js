/* Taksi Langit · Video Kit · INTI: kanvas, easing, teks keterangan berzona aman */
(function (TLV) {
  'use strict';
  const T = TLV.tokens, C = T.color, W = T.canvas.w, H = T.canvas.h;
  const core = TLV.core = {};
  core.W = W; core.H = H;
  core.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  core.prog = (t, a, b) => core.clamp((t - a) / (b - a));
  core.eo = x => 1 - Math.pow(1 - x, 3);
  core.eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  core.back = x => { const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  core.lerp = (a, b, x) => a + (b - a) * x;
  core.mkRnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  core.hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  core.fmt = (v, d = 0) => Number(v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });

  let ctx = null;
  core.bind = c => { ctx = c; core.ctx = c; };
  core.rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  core.vgrad = (y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  core.text = (str, x, y, size, color, weight = 700, align = 'center', alpha = 1) => {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.font = `${weight} ${size}px ${T.font}`; ctx.fillText(str, x, y); ctx.restore();
  };
  core.fit = (str, size, maxW, weight = 800) => { ctx.font = `${weight} ${size}px ${T.font}`; const w = ctx.measureText(str).width; return w > maxW ? Math.floor(size * maxW / w) : size; };

  /* Catatan posisi teks keterangan, dipakai alat pemeriksa zona aman */
  core.captionLog = [];
  function logCaption(str, x, y, size, align, weight) {
    if (!TLV.debug) return;
    ctx.font = `${weight} ${size}px ${T.font}`;
    const w = ctx.measureText(str).width, x0 = align === 'center' ? x - w / 2 : (align === 'right' ? x - w : x);
    core.captionLog.push({ str, x0: Math.round(x0), x1: Math.round(x0 + w), y0: Math.round(y - size), y1: Math.round(y + size * .25) });
  }
  core.log = (str, x, y, size, align = 'center', weight = 800) => logCaption(str, x, y, size, align, weight);
  core.checkSafe = box => { const s = T.safe; return box.x0 >= s.left && box.x1 <= W - s.right && box.y0 >= s.top && box.y1 <= H - s.bottom; };
  /* Area tengah zona aman (bukan tengah kanvas), karena sisi kanan lebih lebar zonanya */
  core.CX = Math.round((T.safe.left + W - T.safe.right) / 2);

  /* Teks keterangan: muncul naik + memudar */
  core.rise = (str, y, size, color, lt, start, weight = 800, opt = {}) => {
    const p = core.eo(core.prog(lt, start, start + T.motion.enter)); if (p <= 0 || !str) return;
    const x = opt.x ?? core.CX, align = opt.align || 'center', s = core.fit(str, size, opt.maxW || T.captionMaxW, weight), yy = y + (1 - p) * T.motion.rise;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
    core.text(str, x, yy, s, color, weight, align, p); ctx.restore();
    if (p >= 1) logCaption(str, x, yy, s, align, weight);
  };
  /* Label: kotak kuning di atas judul */
  core.label = (str, lt, start, y = 260) => {
    const p = core.eo(core.prog(lt, start, start + .45)); if (p <= 0 || !str) return;
    const s = core.fit(str, T.type.label, T.captionMaxW - 56, 800);
    ctx.save(); ctx.globalAlpha *= p; ctx.font = `800 ${s}px ${T.font}`;
    const w = ctx.measureText(str).width + 56, dy = (1 - p) * 30;
    core.rr(core.CX - w / 2, y - 46 + dy, w, 62, 31); ctx.fillStyle = C.yellow; ctx.fill();
    core.text(str, core.CX, y - 3 + dy, s, C.yellowInk, 800); ctx.restore();
    if (p >= 1) logCaption(str, core.CX, y - 3, s, 'center', 800);
  };
  core.topScrim = (h = 820) => { ctx.fillStyle = core.vgrad(0, h, [[0, 'rgba(3,12,18,.82)'], [.6, 'rgba(3,12,18,.45)'], [1, 'rgba(3,12,18,0)']]); ctx.fillRect(0, 0, W, h); };
  core.cam = (lt, len, zoom = T.motion.camZoomMax) => { const z = 1 + Math.min(zoom, T.motion.camZoomMax) * (lt / len); ctx.translate(W / 2, H * .62); ctx.scale(z, z); ctx.translate(-W / 2, -H * .62); };
  /* Angka -> kata bahasa Indonesia, untuk voice over ("89" -> "delapan puluh sembilan") */
  const SAT = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  function bil(n) {
    if (n < 12) return SAT[n];
    if (n < 20) return bil(n - 10) + ' belas';
    if (n < 100) return bil(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + bil(n % 10) : '');
    if (n < 200) return 'seratus' + (n - 100 ? ' ' + bil(n - 100) : '');
    if (n < 1000) return bil(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + bil(n % 100) : '');
    if (n < 2000) return 'seribu' + (n - 1000 ? ' ' + bil(n - 1000) : '');
    if (n < 1e6) return bil(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + bil(n % 1000) : '');
    if (n < 1e9) return bil(Math.floor(n / 1e6)) + ' juta' + (n % 1e6 ? ' ' + bil(n % 1e6) : '');
    return String(n);
  }
  core.terbilang = (v, dec = 0) => {
    const s = Number(v).toFixed(dec), [i, d] = s.split('.');
    return bil(Math.abs(parseInt(i, 10))) + (d ? ' koma ' + d.split('').map(c => SAT[+c]).join(' ') : '');
  };
  /* Angka tertulis di teks ("56.444", "16,23", "Terminal 3") -> kata */
  core.ucapAngka = str => String(str).replace(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g, m => {
    const [i, d] = m.replace(/\./g, '').split(','); return core.terbilang(Number(i + (d ? '.' + d : '')), d ? d.length : 0);
  });

  /* Isi {placeholder} dari data situs / naskah */
  core.fill = (str, vars) => String(str ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
})(window.TLV = window.TLV || {});

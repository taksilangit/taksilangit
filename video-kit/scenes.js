/* Taksi Langit · Video Kit · PUSTAKA ADEGAN
   Setiap adegan berlangsung di satu lokasi baku Kota Taksi Langit (video-kit/kota.js, properti `lokasi`).
   Dipanggil: TLV.scenes[jenis].draw(lt, t, p, D)  lt = detik sejak adegan mulai, p = teks naskah, D = data situs. */
(function (TLV) {
  'use strict';
  const T = TLV.tokens, C = T.color, K = TLV.core, A = TLV.assets, W = K.W;
  const { prog, eo, eio, back, lerp, fmt, rise, label, topScrim, cam } = K;
  const S = TLV.scenes = {};
  const TY = T.type, KOTA = TLV.kota;

  /* Kartu angka yang boleh dipakai (semua dari data situs) */
  TLV.METRICS = {
    trips: { dec: 0, suf: '', label: 'perjalanan selesai' },
    safeDays: { dec: 0, suf: '', label: 'hari tanpa pelanggaran' },
    rating: { dec: 1, suf: ' ★', label: 'rating · {fiveStar} ulasan bintang 5' },
    co2Ton: { dec: 2, suf: ' ton', label: 'perkiraan CO₂ dihemat' },
    trees: { dec: 0, suf: '', label: 'pohon setara serapan CO₂' },
    queueMin: { dec: 0, suf: ' mnt', label: 'median tunggu antrean bandara' },
    odoKm: { dec: 0, suf: ' km', label: 'total jarak tempuh' },
    months: { dec: 0, suf: '', label: 'bulan beroperasi' }
  };

  S.mendarat = {
    min: 3, lokasi: 'LOK-01', fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi);
      KOTA.gambar('LOK-01', t, {});
      const q = eio(prog(lt, 0, p.durasi)); A.airliner(lerp(-160, 760, q), lerp(1000, 1450, q), 1.7, .12 - q * .1, 1, true);
      ctx.restore();
      topScrim(); label(p.label, lt, .2);
      rise(p.judul, 420, TY.titleXL, C.white, lt, .5); rise(p.judul2, 530, TY.titleXL, C.cyanHi, lt, .75);
    }
  };

  S.pengendapan = {
    min: 3.4, lokasi: 'LOK-02', fields: ['label', 'judul', 'sub', 'catatan', 'jamMulai', 'vo'],
    draw(lt, t, p, D) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi);
      const TT = KOTA.lokasi['LOK-02'].titik; KOTA.gambar('LOK-02', t, {});
      /* papan jam: maju sebanyak median tunggu dari data */
      const [h0, m0] = String(p.jamMulai || '03.40').split('.').map(Number), start = h0 * 60 + m0, k = eio(prog(lt, .4, p.durasi - .5));
      const m = Math.round(start + D.queueMin * k), clock = String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
      A.queueBoard(...TT.papanAntrean, clock, Math.max(1, Math.round(lerp(37, 1, k))));
      A.vfe34(...TT.parkirDepan, 1.25, { t }); A.driver(...TT.driverBerdiri, 250);
      ctx.restore();
      topScrim(); label(p.label, lt, .1);
      rise(p.judul, 400, 80, C.white, lt, .3); rise(p.sub, 490, TY.sub, C.cyanHi, lt, .55); rise(p.catatan, 556, TY.note, C.textSoft, lt, .75, 600);
    }
  };

  S.keTerminal = {
    min: 3, lokasi: 'LOK-03', fields: ['label', 'terminal', 'judul', 'notif', 'notifSub', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi, .03);
      /* kamera ikut mobil: 600 px/detik; semua benda dekat (jalan, rambu, palem) bergerak bersama */
      const camX = lt * 600, TT = KOTA.lokasi['LOK-03'].titik;
      KOTA.gambar('LOK-03', t, { x: camX, kereta: lerp(1200, -700, prog(lt, 0, p.durasi)) });
      A.roadSign(TT.rambu[0] - camX, TT.rambu[1], [p.terminal + ' ↑', 'Kedatangan'], 400);
      A.vfe34(lerp(-300, 560, eo(prog(lt, 0, 1.6))), 1760, 1.2, { rot: t * 12, driver: true, t });
      ctx.restore();
      topScrim(); label(p.label, lt, .1); rise(p.judul, 400, 80, C.white, lt, .3);
      const s = back(prog(lt, .9, 1.5)); if (s > 0) A.phoneNotice(K.CX, 560, s, p.notif, p.notifSub);
    }
  };

  S.kedatangan = {
    min: 3.4, lokasi: 'LOK-04', lokasiBoleh: ['LOK-04', 'LOK-08'], fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi, .04);
      KOTA.gambar(p.lokasi || 'LOK-04', t, {});
      const hatch = eio(prog(lt, 1.3, 2.1)) * (1 - eio(prog(lt, p.durasi - .7, p.durasi - .1))), pw = eo(prog(lt, 0, 1.6)), loaded = prog(lt, 2.3, 2.9);
      A.person(lerp(-60, 200, pw), 1540, 240, { shirt: '#e9e2d6', shirtHi: '#ffffff', pants: '#2f3a52', hijab: '#7a4a5e', walking: pw < 1, walk: t * 9, carry: loaded < .05 ? '#3d4f8a' : null, skin: '#d1a07a' });
      TLV.ph.kru(p.driver || 0, 330, 1552, 250, { flip: true, wave: lt < 1.3, walk: t * 4 });
      A.vfe34(700, 1790, 1.18, { hatch, t, beacon: true });
      if (loaded > 0 && loaded < 1) { ctx.fillStyle = '#3d4f8a'; K.rr(lerp(250, 400, loaded), lerp(1468, 1600, eio(loaded)), 60, 90, 8); ctx.fill(); }
      ctx.restore();
      topScrim(700); label(p.label, lt, .1); rise(p.judul, 400, TY.title, C.white, lt, .3); rise(p.judul2, 500, TY.title, C.cyanHi, lt, .5);
    }
  };

  S.tol = {
    min: 3, lokasi: 'LOK-05', fields: ['label', 'judul', 'judul2', 'rambu', 'rambu2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save();
      const camX = lt * 900, TT = KOTA.lokasi['LOK-05'].titik;   // kecepatan tol: 900 px/detik untuk semua benda dekat
      KOTA.gambar('LOK-05', t, { x: camX });
      A.gantrySign(TT.gantry[0] - camX, TT.gantry[1], p.rambu || 'JAKARTA ↑', p.rambu2 || 'Tol Bandara');
      ctx.save(); ctx.globalAlpha *= .35; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const y = 1560 + i * 34, x = ((i * 230 - t * 2200) % 1400 + 1400) % 1400 - 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 160, y); ctx.stroke(); }
      ctx.restore();
      A.vfe34(560, 1770 + Math.sin(t * 18) * 1.5, 1.22, { rot: t * 20, driver: true, t });
      ctx.restore();
      topScrim(); label(p.label, lt, .1); rise(p.judul, 400, TY.title, C.white, lt, .3); rise(p.judul2, 500, TY.title, C.cyanHi, lt, .5);
      const bp = eo(prog(lt, .9, 1.6)); if (bp > 0) {
        const x = K.CX; ctx.save(); ctx.globalAlpha *= bp; K.rr(x - 230, 560, 460, 76, 38); ctx.fillStyle = 'rgba(3,12,18,.7)'; ctx.fill();
        K.rr(x - 200, 584, 300, 28, 14); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
        const lvl = lerp(.86, .78, prog(lt, 1, p.durasi)); ctx.fillStyle = C.green; K.rr(x - 196, 588, 292 * lvl, 20, 10); ctx.fill();
        K.text(Math.round(lvl * 100) + '%', x + 160, 610, 34, '#ffffff', 800); ctx.restore();
      }
    }
  };

  S.rekamJejak = {
    min: 3, lokasi: 'LOK-06', fields: ['label', 'judul', 'penutup', 'vo'],
    draw(lt, t, p, D) {
      const ctx = K.ctx; KOTA.gambar('LOK-06', t, { x: lt * 20 });
      ctx.fillStyle = 'rgba(3,12,18,.72)'; ctx.fillRect(0, 0, W, K.H);
      rise(p.label, 260, 44, C.yellow, lt, .05); rise(p.judul, 350, 66, C.white, lt, .2);
      (p.angka || []).slice(0, 4).forEach((key, i) => {
        const M = TLV.METRICS[key]; if (!M || D[key] == null) return;
        const st = .4 + i * .3, q = eo(prog(lt, st, st + .5)); if (q <= 0) return;
        const y = 430 + i * 250, x0 = T.safe.left + 40, x1 = W - T.safe.right;
        ctx.save(); ctx.globalAlpha *= q; ctx.translate((1 - q) * (i % 2 ? 160 : -160), 0);
        K.rr(x0, y, x1 - x0, 210, 30); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.cardLine; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = C.yellow; K.rr(x0, y, 14, 210, 7); ctx.fill();
        K.text(fmt(D[key] * eo(prog(lt, st, st + 1.4)), M.dec) + M.suf, x0 + 60, y + 118, TY.stat, C.white, 800, 'left');
        const lb = K.fill(M.label, { ...D, fiveStar: fmt(D.fiveStar) });
        K.text(lb, x0 + 60, y + 176, K.fit(lb, 40, x1 - x0 - 100, 600), C.cyanHi, 600, 'left');
        ctx.restore();
      });
      rise(p.penutup, 1460, TY.note, C.textSoft, lt, 1.6, 600);
    }
  };

  /* ---------- ILUSTRASI (gambar dari pembuat gambar AI + lapisan gerak & teks) ---------- */
  const WARNA_LABEL = { abu: '#5b6770', cyan: '#128F98', kuning: '#FFCE00', merah: '#E63946' };
  function bungkus(str, maxW, size, weight) { const ctx = K.ctx; ctx.font = `${weight} ${size}px ${T.font}`; const out = []; let line = ''; for (const w of String(str).split(' ')) { const tr = line ? line + ' ' + w : w; if (ctx.measureText(tr).width > maxW && line) { out.push(line); line = w; } else line = tr; } if (line) out.push(line); return out; }
  /* gambar cover-fit dalam kotak (x,y,w,h) dengan Ken Burns (s = zoom, ox/oy = geser px) */
  function gambarCover(gid, x, y, w, h, s, ox, oy) {
    const ctx = K.ctx, img = TLV.img && TLV.img[gid];
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (img) { const sc = Math.max(w / img.width, h / img.height) * s, iw = img.width * sc, ih = img.height * sc; ctx.drawImage(img, x + (w - iw) / 2 + ox, y + (h - ih) / 2 + oy, iw, ih); }
    else { /* pengganti: tampilkan apa yang harus digambar */
      ctx.fillStyle = K.vgrad(y, y + h, [[0, '#f6e7cf'], [1, '#e2c39c']]); ctx.fillRect(x, y, w, h);
      const il = TLV.naskah && TLV.naskah.ilustrasi, g = il && il.gambar && il.gambar[gid];
      K.text('ILUSTRASI ' + gid, x + w / 2, y + h * .42, Math.min(86, w * .12), '#7a4e2a', 900);
      if (g) bungkus(`${g.lokasi}: ${g.isi}`, w - 120, w > 600 ? 34 : 24, 600).slice(0, 9).forEach((l, i) => K.text(l, x + w / 2, y + h * .42 + 70 + i * (w > 600 ? 44 : 32), w > 600 ? 34 : 24, '#5a3a1f', 600));
      K.text('(ganti dengan gambar dari Gemini)', x + w / 2, y + h * .42 + 520, w > 600 ? 28 : 22, '#9a6a3e', 700);
    }
    ctx.restore();
  }
  /* label nama ala stiker */
  function labelNama(l, k) {
    if (k <= 0) return; const ctx = K.ctx, s = back(k), size = 46;
    ctx.font = `900 ${size}px ${T.font}`; const w = ctx.measureText(l.teks).width + 64;
    const lx = K.clamp(l.x, T.safe.left + w / 2 + 6, W - T.safe.right - w / 2 - 6); l = { ...l, x: lx }; // selalu di dalam zona aman
    ctx.save(); ctx.translate(l.x, l.y); ctx.scale(s, s); ctx.rotate(l.miring ?? -0.03); ctx.font = `900 ${size}px ${T.font}`;
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    K.rr(-w / 2, -44, w, 88, 22); ctx.fillStyle = WARNA_LABEL[l.warna] || l.warna || WARNA_LABEL.abu; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.fillStyle = WARNA_LABEL[l.warna] || WARNA_LABEL.abu; ctx.beginPath(); ctx.moveTo(-14, 42); ctx.lineTo(0, 62); ctx.lineTo(14, 42); ctx.fill();
    K.text(l.teks, 0, 16, size, l.warna === 'kuning' ? C.yellowInk : '#ffffff', 900); ctx.restore();
    K.log(l.teks, l.x, l.y + 16, size, 'center', 900);
  }
  /* pil centang */
  function pil(str, x, y, k, tanda) {
    if (k <= 0) return; const ctx = K.ctx, s = back(k), size = K.fit(str + '  ' + tanda, 34, 760, 800);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `800 ${size}px ${T.font}`;
    const tw = ctx.measureText(str).width, tdw = tanda ? ctx.measureText('  ' + tanda).width : 0, w = tw + tdw + 64;
    ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5; K.rr(-w / 2, -40, w, 80, 40); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.lineWidth = 5; ctx.strokeStyle = '#1a1a1a'; ctx.stroke();
    K.text(str, -w / 2 + 32, 12, size, '#1a1a1a', 800, 'left'); if (tanda) K.text(tanda, -w / 2 + 32 + tw + tdw * .5, 12, size, '#1f9d55', 900, 'left');
    ctx.restore(); K.log(str + '  ' + tanda, x, y + 12, size, 'center', 800);
  }
  /* teks per kata (karaoke): kata muncul saat diucapkan, frasa sorotan kuning */
  function teksBerjalan(p, lt) {
    const ctx = K.ctx, VD = T.audio.voDelay, vo = p._vo;
    let kata = vo && vo.kata;
    if (!kata) { const ws = String(p.vo || '').split(/\s+/).filter(Boolean), a = 0, b = Math.max(1, (vo ? vo.dur : p.durasi - VD - T.audio.voTail)); kata = ws.map((w, i) => ({ w, s: a + (b - a) * i / ws.length, e: a + (b - a) * (i + 1) / ws.length })); }
    if (!kata.length) return;
    const norm = w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), sorot = new Set();
    for (const f of p.sorot || []) { const ft = f.split(/\s+/).map(norm); for (let i = 0; i + ft.length <= kata.length; i++) if (ft.every((x, j) => norm(kata[i + j].w) === x)) for (let j = 0; j < ft.length; j++) sorot.add(i + j); }
    const grup = []; let g = [];
    kata.forEach((k, i) => { g.push(i); if (g.length === 3 || /[.,?!…]$/.test(k.w)) { grup.push(g); g = []; } }); if (g.length) grup.push(g);
    const ct = lt - VD; let aktif = null;
    for (const gr of grup) if (kata[gr[0]].s <= ct + .05) aktif = gr;
    if (!aktif || ct > kata[kata.length - 1].e + .7) return;
    const tampil = aktif.filter(i => kata[i].s <= ct + .05), teks = aktif.map(i => kata[i].w.replace(/[,]$/, '')).join(' ').toUpperCase();
    let size = K.fit(teks, 92, 880, 900); ctx.save(); ctx.font = `900 ${size}px ${T.font}`;
    const lebar = aktif.map(i => ctx.measureText(kata[i].w.replace(/[,]$/, '').toUpperCase()).width), spasi = ctx.measureText(' ').width + 22, total = lebar.reduce((a, b) => a + b, 0) + spasi * (aktif.length - 1);
    let x = K.CX - total / 2; const y = p.teksY || 1470;
    aktif.forEach((i, j) => {
      const w = kata[i].w.replace(/[,]$/, '').toUpperCase();
      if (tampil.includes(i)) { const pop = 1 + .12 * (1 - K.clamp((ct - kata[i].s) / .15));
        ctx.save(); ctx.translate(x + lebar[j] / 2, y); ctx.scale(pop, pop); ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#0b1f29'; ctx.textAlign = 'center';
        ctx.strokeText(w, 0, 0); ctx.fillStyle = sorot.has(i) ? C.yellow : '#ffffff'; ctx.fillText(w, 0, 0); ctx.restore(); }
      x += lebar[j] + spasi;
    });
    ctx.restore(); K.log(teks, K.CX, y, size, 'center', 900);
  }

  S.ilustrasi = {
    min: 2.4, lokasi: 'ILUSTRASI', fields: ['vo'],
    draw(lt, t, p) {
      const ctx = K.ctx, k = prog(lt, 0, p.durasi), kb = p.kb || { dari: [1.02, 0, 0], ke: [1.1, 0, -30] };
      const s = lerp(kb.dari[0], kb.ke[0], k), ox = lerp(kb.dari[1], kb.ke[1], k), oy = lerp(kb.dari[2], kb.ke[2], k);
      const g = [].concat(p.gambar || []);
      ctx.save(); if (p.kartu) ctx.filter = 'blur(16px) brightness(.55)';
      if (g.length === 2) { gambarCover(g[0], 0, 0, W / 2, K.H, s, -ox, oy); gambarCover(g[1], W / 2, 0, W / 2, K.H, s, ox, oy); ctx.fillStyle = '#ffffff'; ctx.fillRect(W / 2 - 5, 0, 10, K.H); }
      else gambarCover(g[0], 0, 0, W, K.H, s, ox, oy);
      ctx.restore();
      /* bayangan atas & bawah agar teks terbaca */
      ctx.fillStyle = K.vgrad(0, 520, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, 520);
      ctx.fillStyle = K.vgrad(1150, 1600, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]); ctx.fillRect(0, 1150, W, 450);
      (p.label || []).forEach((l, i) => labelNama(l, prog(lt, .15 + i * .15, .6 + i * .15)));
      if (p.centang) {
        const c = p.centang, items = c.frasa ? c.frasa.map(n => (TLV.frasa || [])[n - 1] || ('frasa ' + n)) : (c.teks || []);
        items.forEach((str, i) => pil(str, K.CX, (c.y || 330) + i * 104, prog(lt, (c.mulai ?? .4) + i * (c.jeda ?? .7), (c.mulai ?? .4) + i * (c.jeda ?? .7) + .35), c.tanda ?? '✓'));
      }
      if (p.kartu) {
        const kp = prog(lt, .15, .6), kb2 = back(prog(lt, .45, .9));
        rise(p.kartu.atas, 760, 92, '#ffffff', lt, .15, 900);
        if (kp > 0) K.text('=', K.CX, 860, 80, '#ffffff', 900, 'center', kp);
        if (kb2 > 0) { ctx.save(); ctx.translate(K.CX, 1000); ctx.rotate(-.04); ctx.scale(kb2, kb2); const str = p.kartu.besar + (p.kartu.ikon ? ' ' + p.kartu.ikon : ''), fs = K.fit(str, 118, 760, 900);
          ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 12; ctx.fillStyle = WARNA_LABEL.merah; ctx.fillRect(-440, -95, 880, 190); ctx.shadowColor = 'transparent';
          K.text(str, 0, fs * .36, fs, '#ffffff', 900); ctx.restore(); K.log(str, K.CX, 1000 + fs * .36, fs, 'center', 900); }
      }
      teksBerjalan(p, lt);
    }
  };

  /* ---------- KOTA HIDUP ---------- */
  const PH = () => TLV.ph;
  const menitDari = j => { const [h, m] = String(j).split('.').map(Number); return ((h * 60 + m) - 240 + 1440) % 1440; }; // "05.30" -> menit sejak 04.00
  const lerpV = (a, b, k) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), skala: a.skala * Math.pow(b.skala / a.skala, k), layarY: lerp(a.layarY ?? 1060, b.layarY ?? 1060, k) });
  const LABEL_HUD = [['Antre', '🅿️'], ['Istirahat', '☕'], ['Ke terminal', '✈️'], ['Antar penumpang', '🧳'], ['Kembali antre', '↩️'], ['Isi daya', '⚡'], ['Pulang / di rumah', '🏠']];

  S.petaHidup = {
    min: 3, lokasi: 'PETA', fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p, D) {
      const ctx = K.ctx, k = K.eio(prog(lt, 0, p.durasi)), m0 = menitDari(p.jam?.[0] || '05.00'), m1 = menitDari(p.jam?.[1] || '23.00') || 1440;
      const menit = lerp(m0, m1 < m0 ? m1 + 1440 : m1, prog(lt, 0, p.durasi)) % (PH().MENIT - 1);
      const v = lerpV(p.kamera?.dari || { cx: 300, cy: 215, skala: 2.1 }, p.kamera?.ke || p.kamera?.dari || { cx: 300, cy: 215, skala: 2.1 }, k);
      PH().gambar(menit, v);
      topScrim(760);
      label(p.label, lt, .1); rise(p.judul, 400, 76, C.white, lt, .3); rise(p.judul2, 480, 46, C.cyanHi, lt, .5, 700);
      /* jam */
      const jp = eo(prog(lt, .2, .7)); if (jp > 0) { ctx.save(); ctx.globalAlpha *= jp; K.rr(K.CX - 150, 540, 300, 96, 20); ctx.fillStyle = 'rgba(3,12,18,.78)'; ctx.fill(); K.text(PH().jam(menit), K.CX, 612, 68, C.yellow, 800); ctx.restore(); }
      /* penghitung */
      if (p.penghitung !== false) {
        const c = PH().hitung(menit), hp = eo(prog(lt, .4, 1)); if (hp > 0) {
          ctx.save(); ctx.globalAlpha *= hp; ctx.fillStyle = 'rgba(3,12,18,.8)'; K.rr(T.safe.left, 1410, W - T.safe.left - T.safe.right, 180, 22); ctx.fill();
          LABEL_HUD.forEach(([kunci, ik], i) => { const col = i % 4, row = Math.floor(i / 4), x = T.safe.left + 24 + col * 225, y = 1462 + row * 80;
            K.text(`${ik} ${c[kunci] || 0}`, x, y, 34, C.white, 800, 'left'); K.text(kunci, x, y + 30, 19, C.textSoft, 600, 'left'); });
          ctx.restore();
        }
      }
      /* tujuan nyata (opsional) */
      if (p.tampilTujuan) {
        const tot = TLV.tujuan.reduce((a, x) => a + x.bobot, 0), top = TLV.tujuan.slice(0, 3), tp = eo(prog(lt, .8, 1.4));
        if (tp > 0) { ctx.save(); ctx.globalAlpha *= tp; ctx.fillStyle = 'rgba(3,12,18,.8)'; K.rr(T.safe.left, 660, W - T.safe.left - T.safe.right, 230, 22); ctx.fill();
          K.text('Tujuan terbanyak dari bandara (data nyata)', T.safe.left + 24, 704, 24, C.textSoft, 700, 'left');
          top.forEach((x, i) => { const pc = x.bobot / tot, y = 748 + i * 50; K.text(x.singkat, T.safe.left + 24, y + 10, 28, C.white, 800, 'left');
            ctx.fillStyle = C.yellow; K.rr(T.safe.left + 300, y - 14, 380 * pc / (top[0].bobot / tot) * tp, 26, 13); ctx.fill(); K.text(Math.round(pc * 100) + '%', T.safe.left + 700, y + 10, 26, C.white, 800, 'left'); });
          ctx.restore(); }
      }
    }
  };

  S.istirahat = {
    min: 4, lokasi: 'LOK-10', fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx, camX = K.eio(prog(lt, .3, p.durasi - .3)) * 1080, TT = KOTA.lokasi['LOK-10'].titik, kru = PH().kru;
      ctx.save(); KOTA.gambar('LOK-10', t, { x: camX });
      const X = x => x - camX;
      /* kantin: tiga driver makan */
      TT.kursiKantin.forEach(([x, y], i) => kru(1 + i, X(x), y, 230, { duduk: true, makan: i !== 1, walk: t * (1 + i * .3) }));
      /* musala: dua di dalam (tampak di jendela), satu berjalan masuk berpeci */
      kru(4, X(TT.pintuMusala[0]) + 120 - K.eo(prog(lt, 0, 2.5)) * 110, TT.pintuMusala[1], 240, { peci: true, walking: lt < 2.5, walk: t * 8, flip: true });
      /* kamar mandi: membawa handuk */
      kru(5, X(TT.pintuMandi[0]) - 160 + K.eo(prog(lt, .5, 3.5)) * 150, TT.pintuMandi[1], 240, { handuk: '#f2c94c', walking: lt > .5 && lt < 3.5, walk: t * 8 });
      /* cuci mobil: taksi + driver dengan ember, semprotan air */
      A.vfe34(X(TT.cuciMobil[0]), TT.cuciMobil[1], 1.05, { t });
      kru(6, X(TT.pencuci[0]), TT.pencuci[1], 240, { ember: '#2d7fd1', walk: t * 3 });
      ctx.save(); ctx.globalAlpha *= .7; ctx.fillStyle = '#bfe6ff';
      for (let i = 0; i < 18; i++) { const a = (t * 3 + i * .37) % 1, x = X(1700) + a * 160, y = 1610 + Math.sin(i) * 40 - a * 60 + a * a * 120; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.29); ctx.fill(); }
      ctx.restore();
      ctx.restore();
      topScrim(760); label(p.label, lt, .1); rise(p.judul, 400, TY.title, C.white, lt, .3); rise(p.judul2, 500, TY.title, C.cyanHi, lt, .5);
    }
  };

  S.antarKota = {
    min: 3.4, lokasi: 'LOK-12', fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx, TT = KOTA.lokasi['LOK-12'].titik, kru = PH().kru; ctx.save(); cam(lt, p.durasi, .04);
      KOTA.gambar('LOK-12', t, {});
      const tiba = K.eo(prog(lt, 0, 1.4)), turun = prog(lt, 1.6, 3.2);
      if (turun > 0) A.person(lerp(TT.penumpangTurun[0], TT.penumpangTurun[0] - 260, turun), TT.penumpangTurun[1], 238, { shirt: '#2f3a52', shirtHi: '#45526e', pants: '#1c1c1c', walking: turun < 1, walk: t * 8, carry: '#5a3d2b', flip: true, skin: '#c58a62' });
      A.vfe34(lerp(-320, TT.lobi[0], tiba), TT.lobi[1], 1.18, { rot: (1 - tiba) * t * 14, driver: true, t, brake: tiba > .9 && tiba < 1 });
      ctx.restore();
      topScrim(760); label(p.label, lt, .1); rise(p.judul, 400, TY.title, C.white, lt, .3); rise(p.judul2, 500, TY.title, C.cyanHi, lt, .5);
    }
  };

  S.pulang = {
    min: 3.4, lokasi: 'LOK-11', fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx, TT = KOTA.lokasi['LOK-11'].titik, kru = PH().kru; ctx.save(); cam(lt, p.durasi, .03);
      KOTA.gambar('LOK-11', t, {});
      const tiba = K.eo(prog(lt, 0, 1.5)), jalan = prog(lt, 1.8, 3.6);
      A.vfe34(lerp(-340, TT.carport[0], tiba), TT.carport[1], 1.1, { rot: (1 - tiba) * t * 12, lights: tiba < 1, t, driver: jalan <= 0 });
      if (jalan > 0) {
        ctx.strokeStyle = '#151a1d'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(TT.colokan[0], TT.colokan[1] + 20); ctx.quadraticCurveTo(TT.colokan[0] - 40, 1700, TT.carport[0] + 220, 1690); ctx.stroke();
        kru(p.driver || 0, lerp(TT.carport[0] + 260, TT.pintu[0], jalan), TT.pintu[1], 240, { walking: jalan < 1, walk: t * 8 });
      }
      ctx.restore();
      topScrim(760); label(p.label, lt, .1); rise(p.judul, 400, TY.title, C.white, lt, .3); rise(p.judul2, 500, TY.title, C.cyanHi, lt, .5);
    }
  };

  S.penutup = {
    min: 3, lokasi: 'LOK-06', lokasiBoleh: ['LOK-06', 'LOK-07', 'LOK-09', 'LOK-11'], fields: ['kalimat', 'ajakan', 'situs', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi, .03); KOTA.gambar(p.lokasi || 'LOK-06', t, { x: lt * 20 }); ctx.restore();
      ctx.fillStyle = 'rgba(3,12,18,.55)'; ctx.fillRect(0, 0, W, K.H); topScrim(900);
      const s = back(prog(lt, .1, .7)); if (s > 0) A.logo(K.CX, 250, 180 * s);
      rise(p.kalimat, 430, 44, C.textSoft, lt, .3, 600); rise('TAKSI LANGIT', 520, 80, C.white, lt, .5); rise(p.ajakan, 600, TY.sub, C.cyanHi, lt, .7);
      const bp = back(prog(lt, 1.0, 1.5)); if (bp > 0 && p.situs) {
        ctx.save(); ctx.translate(K.CX, 720); ctx.scale(bp, bp);
        const fs = K.fit(p.situs, 50, 620); ctx.font = `800 ${fs}px ${T.font}`; const w = Math.max(420, ctx.measureText(p.situs).width + 110);
        K.rr(-w / 2, -56, w, 112, 56); ctx.fillStyle = C.yellow; ctx.fill(); K.text(p.situs, 0, 17, fs, C.yellowInk, 800); ctx.restore();
      }
      rise(T.disclaimer, 820, TY.small, 'rgba(207,230,236,.75)', lt, 1.3, 500);
    }
  };

  S.spklu = {
    min: 3, lokasi: 'LOK-07', fields: ['label', 'kalimat', 'judul2', 'ajakan', 'situs', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi, .03);
      const TT = KOTA.lokasi['LOK-07'].titik; KOTA.gambar('LOK-07', t, {});
      A.charger(...TT.pengisiDaya, Math.round(lerp(34, 92, eio(prog(lt, .2, p.durasi - .2)))));
      A.vfe34(...TT.parkirIsi, 1.15, { t });
      ctx.strokeStyle = '#151a1d'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(900, 1520); ctx.bezierCurveTo(820, 1720, 760, 1700, 700, 1660); ctx.stroke();
      ctx.save(); ctx.fillStyle = C.green; ctx.globalAlpha *= .6 + .4 * Math.sin(t * 6); ctx.beginPath(); ctx.arc(700, 1660, 9, 0, 6.29); ctx.fill(); ctx.restore();
      A.driver(...TT.driverBerdiri, 250);
      ctx.restore();
      topScrim(900);
      if (!p.situs) { /* dipakai di tengah cerita: tanpa logo/ajakan */
        label(p.label || 'SPKLU', lt, .1); rise(p.kalimat, 400, 70, C.white, lt, .3); rise(p.judul2, 490, TY.sub, C.cyanHi, lt, .5);
        return;
      }
      const s = back(prog(lt, .1, .7)); if (s > 0) A.logo(K.CX, 250, 180 * s);
      rise(p.kalimat, 430, 44, C.textSoft, lt, .3, 600); rise('TAKSI LANGIT', 520, 80, C.white, lt, .5); rise(p.ajakan, 600, TY.sub, C.cyanHi, lt, .7);
      const bp = back(prog(lt, 1.0, 1.5)); if (bp > 0 && p.situs) {
        ctx.save(); ctx.translate(K.CX, 720); ctx.scale(bp, bp);
        const fs = K.fit(p.situs, 50, 620); ctx.font = `800 ${fs}px ${T.font}`; const w = Math.max(420, ctx.measureText(p.situs).width + 110);
        K.rr(-w / 2, -56, w, 112, 56); ctx.fillStyle = C.yellow; ctx.fill(); K.text(p.situs, 0, 17, fs, C.yellowInk, 800); ctx.restore();
      }
      rise(T.disclaimer, 820, TY.small, 'rgba(207,230,236,.75)', lt, 1.3, 500);
    }
  };
})(window.TLV = window.TLV || {});

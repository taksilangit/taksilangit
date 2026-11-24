/* Taksi Langit · Video Kit · PUSTAKA ADEGAN
   Setiap adegan = satu lokasi nyata dengan cahaya tetap (lihat tokens.light).
   Dipanggil: TLV.scenes[jenis].draw(lt, t, p, D)  lt = detik sejak adegan mulai, p = teks naskah, D = data situs. */
(function (TLV) {
  'use strict';
  const T = TLV.tokens, C = T.color, K = TLV.core, A = TLV.assets, W = K.W;
  const { prog, eo, eio, back, lerp, fmt, rise, label, topScrim, cam } = K;
  const S = TLV.scenes = {};
  const L = T.light, TY = T.type;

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
    min: 3, fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi);
      A.sky(L.mendarat, 1450); A.stars(t, .8); A.sun(820, 1430, 46, '#ffb36b'); A.clouds(t, 520, .18, '#ffd7c2', 18);
      A.atcTower(860, 1450, 1.1, t, true);
      ctx.fillStyle = '#1a2230'; ctx.fillRect(0, 1450, W, 470); ctx.fillStyle = '#2a3442'; ctx.fillRect(0, 1520, W, 150);
      for (let x = 0; x < W; x += 60) { ctx.fillStyle = (Math.floor(x / 60 + t * 6) % 6 === 0) ? '#ffffff' : '#ffcf4a'; ctx.beginPath(); ctx.arc(x + 20, 1528, 5, 0, 6.29); ctx.arc(x + 20, 1662, 5, 0, 6.29); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let x = 0; x < W; x += 140) ctx.fillRect(x, 1592, 80, 8);
      const q = eio(prog(lt, 0, p.durasi)); A.airliner(lerp(-160, 760, q), lerp(1000, 1450, q), 1.7, .12 - q * .1, 1, true);
      ctx.restore();
      topScrim(); label(p.label, lt, .2);
      rise(p.judul, 420, TY.titleXL, C.white, lt, .5); rise(p.judul2, 530, TY.titleXL, C.cyanHi, lt, .75);
    }
  };

  S.pengendapan = {
    min: 3.4, fields: ['label', 'judul', 'sub', 'catatan', 'jamMulai', 'vo'],
    draw(lt, t, p, D) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi);
      A.sky(L.pengendapan, 1300); A.stars(t, .4); A.clouds(t, 700, .15, '#ffd7c2', 10); A.atcTower(940, 1270, .7, t, true);
      ctx.fillStyle = '#20262c'; ctx.fillRect(0, 1270, W, 650);
      for (let x = 40; x < W; x += 340) A.streetLight(x, 1290, 520, true, '#56636a');
      ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let x = 0; x < W; x += 150) { ctx.fillRect(x, 1320, 6, 70); ctx.fillRect(x, 1460, 6, 90); }
      ctx.save(); ctx.globalAlpha *= .55; for (let i = -1; i < 4; i++) A.vfe34(i * 330 + 60, 1395, .5); ctx.restore();
      ctx.save(); ctx.globalAlpha *= .8; for (let i = -1; i < 3; i++) A.vfe34(i * 470 + 120, 1530, .72); ctx.restore();
      /* papan jam: maju sebanyak median tunggu dari data */
      const [h0, m0] = String(p.jamMulai || '03.40').split('.').map(Number), start = h0 * 60 + m0, k = eio(prog(lt, .4, p.durasi - .5));
      const m = Math.round(start + D.queueMin * k), clock = String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
      A.queueBoard(70, 900, clock, Math.max(1, Math.round(lerp(37, 1, k))));
      A.vfe34(620, 1760, 1.25, { t }); A.driver(170, 1770, 250);
      ctx.restore();
      topScrim(); label(p.label, lt, .1);
      rise(p.judul, 400, 80, C.white, lt, .3); rise(p.sub, 490, TY.sub, C.cyanHi, lt, .55); rise(p.catatan, 556, TY.note, C.textSoft, lt, .75, 600);
    }
  };

  S.keTerminal = {
    min: 3, fields: ['label', 'terminal', 'judul', 'notif', 'notifSub', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi, .03);
      A.sky(L.keTerminal, 1300); A.sun(200, 760, 50, '#fff1c4'); A.clouds(t, 640, .7, '#ffffff', 25); A.skyline(1300, t, 20, false, 9);
      ctx.fillStyle = '#c3cfd4'; ctx.fillRect(0, 1180, W, 120); A.waveRoof(1150, 60, false);
      A.kalayang(1060, lerp(1200, -700, prog(lt, 0, p.durasi)));
      A.palm(140, 1420, 260, '#2f5d3a', t); A.palm(980, 1420, 300, '#2f5d3a', t);
      ctx.fillStyle = '#7f8d68'; ctx.fillRect(0, 1400, W, 40); A.road(1430, 1920, t, 900, false);
      A.roadSign(lerp(1150, -500, prog(lt, .6, p.durasi)), 1040, [p.terminal + ' ↑', 'Kedatangan'], 400);
      A.vfe34(lerp(-300, 560, eo(prog(lt, 0, 1.6))), 1760, 1.2, { rot: t * 12, driver: true, t });
      ctx.restore();
      topScrim(); label(p.label, lt, .1); rise(p.judul, 400, 80, C.white, lt, .3);
      const s = back(prog(lt, .9, 1.5)); if (s > 0) A.phoneNotice(K.CX, 560, s, p.notif, p.notifSub);
    }
  };

  S.kedatangan = {
    min: 3.4, fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi, .04);
      A.sky(L.kedatangan, 900); A.terminalGlass(920, 1480, t, false); A.waveRoof(860, 110, false);
      for (let x = 120; x < W; x += 420) { ctx.fillStyle = '#eef2f3'; ctx.fillRect(x, 960, 22, 520); }
      ctx.fillStyle = '#5f6b70'; ctx.fillRect(536, 970, 8, 40); ctx.fillRect(736, 970, 8, 40);
      K.rr(420, 1006, 440, 112, 10); ctx.fillStyle = '#10181c'; ctx.fill();
      K.text('KEDATANGAN', 640, 1056, 40, C.yellow, 800); K.text('ARRIVAL · TAKSI 🚕', 640, 1098, 28, '#ffffff', 700);
      ctx.fillStyle = '#d6dadc'; ctx.fillRect(0, 1480, W, 70); ctx.fillStyle = '#a9b0b3'; ctx.fillRect(0, 1546, W, 10); A.road(1556, 1920, 0, 0, false);
      const hatch = eio(prog(lt, 1.3, 2.1)) * (1 - eio(prog(lt, p.durasi - .7, p.durasi - .1))), pw = eo(prog(lt, 0, 1.6)), loaded = prog(lt, 2.3, 2.9);
      A.person(lerp(-60, 200, pw), 1540, 240, { shirt: '#e9e2d6', shirtHi: '#ffffff', pants: '#2f3a52', hijab: '#7a4a5e', walking: pw < 1, walk: t * 9, carry: loaded < .05 ? '#3d4f8a' : null, skin: '#d1a07a' });
      A.driver(330, 1552, 250, { flip: true, wave: lt < 1.3, walk: t * 4 });
      A.vfe34(700, 1790, 1.18, { hatch, t, beacon: true });
      if (loaded > 0 && loaded < 1) { ctx.fillStyle = '#3d4f8a'; K.rr(lerp(250, 400, loaded), lerp(1468, 1600, eio(loaded)), 60, 90, 8); ctx.fill(); }
      ctx.restore();
      topScrim(700); label(p.label, lt, .1); rise(p.judul, 400, TY.title, C.white, lt, .3); rise(p.judul2, 500, TY.title, C.cyanHi, lt, .5);
    }
  };

  S.tol = {
    min: 3, fields: ['label', 'judul', 'judul2', 'rambu', 'rambu2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save();
      A.sky(L.tol, 1350); A.sun(860, 380, 54, '#fff6cf'); A.clouds(t, 560, .8, '#ffffff', 40); A.skyline(1320, t, 60, false, 21);
      ctx.fillStyle = '#5e8a57'; ctx.fillRect(0, 1300, W, 60);
      for (let i = 0; i < 8; i++) { const x = ((i * 170 - t * 260) % 1360 + 1360) % 1360 - 140; ctx.fillStyle = '#3d6b3f'; ctx.beginPath(); ctx.arc(x, 1300, 70, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = '#b9c1c4'; ctx.fillRect(0, 1350, W, 26);
      for (let i = 0; i < 6; i++) A.streetLight(((i * 300 - t * 900) % 1800 + 1800) % 1800 - 200, 1360, 480, false, '#8c999f');
      A.road(1376, 1920, t, 1400, false);
      A.gantrySign(lerp(1300, -700, prog(lt, .4, p.durasi)), 920, p.rambu || 'JAKARTA ↑', p.rambu2 || 'Tol Bandara');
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
    min: 3, fields: ['label', 'judul', 'penutup', 'vo'],
    draw(lt, t, p, D) {
      const ctx = K.ctx; A.sky(L.rekamJejak, 1500); A.skyline(1500, t, 8, true, 33);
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

  S.spklu = {
    min: 3, fields: ['kalimat', 'ajakan', 'situs', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi, .03);
      A.sky(L.spklu, 1400); A.stars(t, 1); A.skyline(1400, t, 0, true, 41);
      ctx.fillStyle = '#11181c'; ctx.fillRect(0, 1400, W, 520);
      ctx.fillStyle = '#e8eef0'; ctx.fillRect(0, 1060, W, 36); ctx.fillStyle = '#9fb0b6'; ctx.fillRect(80, 1096, 24, 330); ctx.fillRect(W - 104, 1096, 24, 330);
      const g = ctx.createLinearGradient(0, 1096, 0, 1600); g.addColorStop(0, 'rgba(220,250,255,.35)'); g.addColorStop(1, 'rgba(220,250,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 1096, W, 500);
      K.text('SPKLU', 200, 1088, 26, '#0b2a36', 800);
      A.charger(880, 1290, Math.round(lerp(34, 92, eio(prog(lt, .2, p.durasi - .2)))));
      A.vfe34(470, 1780, 1.15, { t });
      ctx.strokeStyle = '#151a1d'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(900, 1520); ctx.bezierCurveTo(820, 1720, 760, 1700, 700, 1660); ctx.stroke();
      ctx.save(); ctx.fillStyle = C.green; ctx.globalAlpha *= .6 + .4 * Math.sin(t * 6); ctx.beginPath(); ctx.arc(700, 1660, 9, 0, 6.29); ctx.fill(); ctx.restore();
      A.driver(170, 1790, 250);
      ctx.restore();
      topScrim(900);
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

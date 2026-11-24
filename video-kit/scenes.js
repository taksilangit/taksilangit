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
    min: 3.4, lokasi: 'LOK-04', fields: ['label', 'judul', 'judul2', 'vo'],
    draw(lt, t, p) {
      const ctx = K.ctx; ctx.save(); cam(lt, p.durasi, .04);
      KOTA.gambar('LOK-04', t, {});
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

  S.spklu = {
    min: 3, lokasi: 'LOK-07', fields: ['kalimat', 'ajakan', 'situs', 'vo'],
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

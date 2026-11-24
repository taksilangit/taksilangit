/* Taksi Langit · Video Kit · KOTA TAKSI LANGIT
   Satu dunia cerita. Setiap lokasi punya kode tetap (LOK-xx), satu gambar baku, dan cahaya tetap.
   Adegan TIDAK menggambar latar sendiri: ia memanggil TLV.kota.gambar(kode, t, kamera) lalu menambah tokoh & teks.
   Kamera { x } menggeser panggung (lapisan dekat bergerak penuh, lapisan jauh lebih lambat = paralaks),
   jadi tempat yang sama selalu identik, hanya sudut pandangnya yang bergeser.
   Peta & lembar referensi: video-kit/kota.html · Aturan: VIDEO.md bagian "Kota Taksi Langit". */
(function (TLV) {
  'use strict';
  const T = TLV.tokens, C = T.color, K = TLV.core, A = TLV.assets, W = K.W, H = K.H;
  const { rr, vgrad, text, mkRnd } = K;
  const kota = TLV.kota = {};

  /* ---------- Cakrawala Jakarta: SATU-SATUNYA definisi, dipakai di semua lokasi ---------- */
  const PERIODE = 1760, MONAS_X = 820; // posisi Monas di dalam satu periode cakrawala (penanda kota, selalu ada)
  const GEDUNG = (() => {
    const r = mkRnd(2026), out = []; let x = 0;
    while (x < PERIODE) { const w = 70 + Math.round(r() * 60), h = 160 + Math.round(r() * 380); out.push({ x, w, h, atap: r() < .3 ? 'menara' : (r() < .5 ? 'miring' : 'rata') }); x += w + 20 + Math.round(r() * 30); }
    return out.filter(b => b.x + b.w < MONAS_X - 90 || b.x > MONAS_X + 90); // ruang terbuka di sekitar Monas
  })();
  function monas(x, base, s, night) {
    const ctx = K.ctx; ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    ctx.fillStyle = night ? '#c9d6de' : '#f4f6f7';   // marmer putih (malam: tersorot lampu)
    ctx.fillRect(-70, -40, 140, 40); ctx.fillRect(-46, -70, 92, 30);                       // pelataran & cawan bawah
    ctx.beginPath(); ctx.moveTo(-16, -70); ctx.lineTo(-9, -380); ctx.lineTo(9, -380); ctx.lineTo(16, -70); ctx.closePath(); ctx.fill(); // tugu
    ctx.fillRect(-20, -392, 40, 12);                                                       // cawan atas
    ctx.fillStyle = night ? '#ffcf4a' : '#e0b23a'; ctx.beginPath(); ctx.moveTo(-10, -392); ctx.quadraticCurveTo(-12, -420, 0, -440); ctx.quadraticCurveTo(12, -420, 10, -392); ctx.closePath(); ctx.fill(); // lidah api emas
    ctx.restore();
  }
  kota.jakarta = (base, scrollX, night, s = 1, alpha = 1, denganMonas = true) => {
    const ctx = K.ctx, P = PERIODE * s, off = ((scrollX % P) + P) % P;
    ctx.save(); ctx.globalAlpha *= alpha;
    for (let rep = -1; rep < Math.ceil(W / P) + 1; rep++) {
      const ox = rep * P - off;
      for (const b of GEDUNG) {
        const x = ox + b.x * s, w = b.w * s, h = b.h * s; if (x > W || x + w < 0) continue;
        ctx.fillStyle = night ? '#0f2230' : '#7f9fb0'; ctx.fillRect(x, base - h, w, h);
        if (b.atap === 'menara') ctx.fillRect(x + w / 2 - 2 * s, base - h - 40 * s, 4 * s, 40 * s);
        if (b.atap === 'miring') { ctx.beginPath(); ctx.moveTo(x, base - h); ctx.lineTo(x + w, base - h - 30 * s); ctx.lineTo(x + w, base - h); ctx.fill(); }
        if (night) { ctx.fillStyle = 'rgba(255,214,140,.7)'; for (let yy = base - h + 16 * s; yy < base - 10 * s; yy += 26 * s) for (let xx = x + 8 * s; xx < x + w - 8 * s; xx += 18 * s) if ((Math.round(xx / s) * 7 + Math.round(yy / s) * 3) % 5 < 2) ctx.fillRect(xx, yy, 8 * s, 10 * s); }
      }
      if (denganMonas) monas(ox + MONAS_X * s, base, s * 0.9, night);
    }
    ctx.restore();
  };

  /* ---------- Daftar lokasi ---------- */
  kota.lokasi = {
    'LOK-01': {
      nama: 'Landasan & Menara ATC Soekarno-Hatta', cahaya: 'subuh',
      ket: 'Landasan pacu dengan lampu kuning-putih, menara ATC di kanan, matahari terbit di belakang menara.',
      titik: { menaraATC: [860, 1450] },
      gambar(t, cam) {
        const ctx = K.ctx, cx = cam.x || 0;
        A.sky('subuh', 1450); A.stars(t, .8); A.sun(820 - cx * .05, 1430, 46, '#ffb36b'); A.clouds(t, 520, .18, '#ffd7c2', 18);
        A.atcTower(860 - cx * .4, 1450, 1.1, t, true);
        ctx.fillStyle = '#1a2230'; ctx.fillRect(0, 1450, W, 470); ctx.fillStyle = '#2a3442'; ctx.fillRect(0, 1520, W, 150);
        const o = ((cx % 60) + 60) % 60;
        for (let x = -o; x < W + 60; x += 60) { const k = Math.round((x + cx) / 60); ctx.fillStyle = ((k + Math.floor(t * 6)) % 6 === 0) ? '#ffffff' : '#ffcf4a'; ctx.beginPath(); ctx.arc(x + 20, 1528, 5, 0, 6.29); ctx.arc(x + 20, 1662, 5, 0, 6.29); ctx.fill(); }
        const m = ((cx % 140) + 140) % 140; ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let x = -m; x < W + 140; x += 140) ctx.fillRect(x, 1592, 80, 8);
      }
    },
    'LOK-02': {
      nama: 'Pengendapan Taksi Bandara', cahaya: 'subuh',
      ket: 'Lapangan parkir antre taksi: dua baris taksi cyan, lampu jalan natrium, papan jam & nomor antre di kiri, menara ATC kecil di kanan jauh.',
      titik: { papanAntrean: [70, 900], parkirDepan: [620, 1760], driverBerdiri: [170, 1770] },
      gambar(t, cam) {
        const ctx = K.ctx, cx = cam.x || 0;
        A.sky('subuh', 1300); A.stars(t, .4); A.clouds(t, 700, .15, '#ffd7c2', 10); A.atcTower(940 - cx * .3, 1270, .7, t, true);
        ctx.fillStyle = '#20262c'; ctx.fillRect(0, 1270, W, 650);
        for (let x = 40 - cx; x < W + 340; x += 340) if (x > -340) A.streetLight(x, 1290, 520, true, '#56636a');
        ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let x = -(cx % 150); x < W; x += 150) { ctx.fillRect(x, 1320, 6, 70); ctx.fillRect(x, 1460, 6, 90); }
        ctx.save(); ctx.globalAlpha *= .55; for (let i = -1; i < 4; i++) A.vfe34(i * 330 + 60 - cx * .8, 1395, .5); ctx.restore();
        ctx.save(); ctx.globalAlpha *= .8; for (let i = -1; i < 3; i++) A.vfe34(i * 470 + 120 - cx * .9, 1530, .72); ctx.restore();
      }
    },
    'LOK-03': {
      nama: 'Jalan Akses Terminal 3', cahaya: 'pagi',
      ket: 'Jalan menuju Terminal 3: rel Kalayang melayang, atap gelombang T3 di belakang, pohon palem, cakrawala Jakarta samar di kejauhan.',
      titik: { kalayangY: 1060, rambu: [1510, 1040] },
      gambar(t, cam) {
        const ctx = K.ctx, cx = cam.x || 0;
        A.sky('pagi', 1300); A.sun(200, 760, 50, '#fff1c4'); A.clouds(t, 640, .7, '#ffffff', 25);
        kota.jakarta(1300, cx * .05, false, .7, .55);
        ctx.fillStyle = '#c3cfd4'; ctx.fillRect(0, 1180, W, 120); A.waveRoof(1150, 60, false);
        A.kalayang(1060, cam.kereta ?? 1200);
        for (const px of [140, 980, 1720, 2560, 3400]) { const x = px - cx * .7; if (x > -200 && x < W + 200) A.palm(x, 1420, px % 2 ? 300 : 260, '#2f5d3a', t); }
        ctx.fillStyle = '#7f8d68'; ctx.fillRect(0, 1400, W, 40); A.road(1430, 1920, cx, 1, false);
      }
    },
    'LOK-04': {
      nama: 'Kurb Kedatangan Terminal 3', cahaya: 'pagi',
      ket: 'Trotoar kedatangan T3: kanopi atap gelombang, dinding kaca dengan penumpang di dalam, tiang putih, papan KEDATANGAN · ARRIVAL · TAKSI.',
      titik: { papanKedatangan: [420, 1006], trotoarY: 1540, parkirTaksi: [700, 1790] },
      gambar(t, cam) {
        const ctx = K.ctx;
        A.sky('pagi', 900); A.terminalGlass(920, 1480, t, false); A.waveRoof(860, 110, false);
        for (let x = 120; x < W; x += 420) { ctx.fillStyle = '#eef2f3'; ctx.fillRect(x, 960, 22, 520); }
        ctx.fillStyle = '#5f6b70'; ctx.fillRect(536, 970, 8, 40); ctx.fillRect(736, 970, 8, 40);
        rr(420, 1006, 440, 112, 10); ctx.fillStyle = '#10181c'; ctx.fill();
        text('KEDATANGAN', 640, 1056, 40, C.yellow, 800); text('ARRIVAL · TAKSI 🚕', 640, 1098, 28, '#ffffff', 700);
        ctx.fillStyle = '#d6dadc'; ctx.fillRect(0, 1480, W, 70); ctx.fillStyle = '#a9b0b3'; ctx.fillRect(0, 1546, W, 10); A.road(1556, 1920, 0, 0, false);
      }
    },
    'LOK-05': {
      nama: 'Tol Bandara menuju Jakarta', cahaya: 'siang',
      ket: 'Jalan tol bandara: cakrawala Jakarta (dengan Monas) di kejauhan, deretan pohon, pagar pembatas, lampu jalan, gantry hijau JAKARTA.',
      titik: { gantry: [1660, 920] },
      gambar(t, cam) {
        const ctx = K.ctx, cx = cam.x || 0;
        A.sky('siang', 1350); A.sun(860, 380, 54, '#fff6cf'); A.clouds(t, 560, .8, '#ffffff', 40);
        kota.jakarta(1320, cx * .06, false, .85);
        ctx.fillStyle = '#5e8a57'; ctx.fillRect(0, 1300, W, 60);
        for (let i = -1; i < 9; i++) { const x = i * 170 - ((cx * .3) % 170); ctx.fillStyle = '#3d6b3f'; ctx.beginPath(); ctx.arc(x, 1300, 70, Math.PI, 0); ctx.fill(); }
        ctx.fillStyle = '#b9c1c4'; ctx.fillRect(0, 1350, W, 26);
        for (let x = -((cx % 300)) - 200; x < W + 300; x += 300) A.streetLight(x, 1360, 480, false, '#8c999f');
        A.road(1376, 1920, cx, 1, false);
      }
    },
    'LOK-06': {
      nama: 'Cakrawala Jakarta saat senja', cahaya: 'senja',
      ket: 'Latar kota untuk adegan angka/penutup: cakrawala Jakarta yang sama dengan Monas, lampu gedung mulai menyala.',
      titik: {},
      gambar(t, cam) { const ctx = K.ctx; A.sky('senja', 1500); kota.jakarta(1500, (cam.x || 0) * .1, true, 1.1); ctx.fillStyle = vgrad(1500, H, [[0, '#1a2a36'], [1, '#0b161d']]); ctx.fillRect(0, 1500, W, H - 1500); }
    },
    'LOK-07': {
      nama: 'SPKLU (Stasiun Pengisian Kendaraan Listrik)', cahaya: 'malam',
      ket: 'SPKLU di tepi kota: kanopi putih dengan dua tiang, pilar pengisi daya di kanan, cakrawala Jakarta malam di belakang.',
      titik: { pengisiDaya: [880, 1290], parkirIsi: [470, 1780], driverBerdiri: [170, 1790] },
      gambar(t, cam) {
        const ctx = K.ctx;
        A.sky('malam', 1400); A.stars(t, 1); kota.jakarta(1400, (cam.x || 0) * .05, true, 1);
        ctx.fillStyle = '#11181c'; ctx.fillRect(0, 1400, W, 520);
        ctx.fillStyle = '#e8eef0'; ctx.fillRect(0, 1060, W, 36); ctx.fillStyle = '#9fb0b6'; ctx.fillRect(80, 1096, 24, 330); ctx.fillRect(W - 104, 1096, 24, 330);
        const g = ctx.createLinearGradient(0, 1096, 0, 1600); g.addColorStop(0, 'rgba(220,250,255,.35)'); g.addColorStop(1, 'rgba(220,250,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 1096, W, 500);
        text('SPKLU', 200, 1088, 26, '#0b2a36', 800);
      }
    }
  };
  /* Paviliun beratap joglo khas Terminal 1 & 2 Soekarno-Hatta. (x,base) = tengah bawah paviliun. */
  function joglo(x, base, s) {
    const ctx = K.ctx; ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    ctx.fillStyle = '#efe3cf'; ctx.fillRect(-150, -150, 300, 150);                                   // dinding krem
    ctx.fillStyle = 'rgba(60,40,25,.18)'; for (let i = -2; i <= 2; i++) ctx.fillRect(i * 56 - 18, -120, 36, 90); // jendela kayu
    ctx.fillStyle = '#6b3a22'; for (const cx of [-150, -90, -30, 30, 90, 150]) ctx.fillRect(cx - 6, -175, 12, 175); // tiang kayu
    ctx.fillStyle = vgrad(-260, -170, [[0, '#b3582d'], [1, '#8a3f1f']]);                             // atap bawah (penanggap)
    ctx.beginPath(); ctx.moveTo(-200, -170); ctx.lineTo(-120, -250); ctx.lineTo(120, -250); ctx.lineTo(200, -170); ctx.closePath(); ctx.fill();
    ctx.fillStyle = vgrad(-370, -250, [[0, '#c0632f'], [1, '#9a4622']]);                             // atap atas (brunjung) curam
    ctx.beginPath(); ctx.moveTo(-120, -250); ctx.lineTo(-50, -360); ctx.lineTo(50, -360); ctx.lineTo(120, -250); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a2c16'; ctx.fillRect(-56, -366, 112, 8); ctx.fillRect(-204, -172, 408, 6);       // bubungan & lisplang
    ctx.strokeStyle = 'rgba(80,35,15,.35)'; ctx.lineWidth = 2;                                         // garis genteng
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-200 + i * 13, -170 - i * 13); ctx.lineTo(200 - i * 13, -170 - i * 13); ctx.stroke(); }
    ctx.restore();
  }
  function pohon(x, base, r, warna = '#3d6b3f') {
    const ctx = K.ctx; ctx.fillStyle = '#5b4030'; ctx.fillRect(x - 6, base - r * 1.4, 12, r * 1.4);
    ctx.fillStyle = warna; ctx.beginPath(); ctx.arc(x, base - r * 1.6, r, 0, 6.29); ctx.arc(x - r * .6, base - r * 1.25, r * .7, 0, 6.29); ctx.arc(x + r * .6, base - r * 1.25, r * .7, 0, 6.29); ctx.fill();
  }

  kota.lokasi['LOK-08'] = {
    nama: 'Kurb Kedatangan Terminal 1 & 2', cahaya: 'pagi',
    ket: 'Deretan paviliun beratap joglo genteng terakota dengan tiang kayu, taman tropis di antaranya, rel Kalayang di kejauhan, kurb kedatangan dengan papan KEDATANGAN · TERMINAL 2.',
    titik: { papanKedatangan: [420, 1006], trotoarY: 1540, parkirTaksi: [700, 1790], driverBerdiri: [330, 1552] },
    gambar(t, cam) {
      const ctx = K.ctx, cx = cam.x || 0;
      A.sky('pagi', 900); A.sun(860, 520, 44, '#fff1c4'); A.clouds(t, 420, .6, '#ffffff', 18);
      ctx.fillStyle = '#c9d2d6'; ctx.fillRect(0, 760, W, 14); for (let x = 60 - ((cx * .2) % 300); x < W; x += 300) ctx.fillRect(x, 774, 16, 160); // rel Kalayang jauh
      ctx.fillStyle = '#7e9b6f'; ctx.fillRect(0, 930, W, 560);                                          // taman
      for (const px of [-260, 120, 500, 880, 1260, 1640]) { const x = px - cx * .5; if (x > -300 && x < W + 300) joglo(x, 1215, 1.2); }
      for (const px of [-70, 310, 690, 1070, 1450]) { const x = px - cx * .5; if (x > -100 && x < W + 100) { A.palm(x, 1330, 240, '#2f5d3a', t); pohon(x + 60, 1340, 34, '#4f7f45'); } }
      ctx.fillStyle = '#e9dcc6'; ctx.fillRect(0, 1340, W, 140);                                          // selasar (lorong beratap)
      ctx.fillStyle = '#6b3a22'; for (let x = 60 - ((cx) % 160); x < W; x += 160) ctx.fillRect(x, 1250, 14, 230);
      ctx.fillStyle = vgrad(1230, 1262, [[0, '#a5512b'], [1, '#7e3b1f']]); ctx.fillRect(0, 1230, W, 32);
      ctx.fillStyle = '#5f6b70'; ctx.fillRect(536, 970, 8, 40); ctx.fillRect(736, 970, 8, 40);
      rr(420, 1006, 440, 112, 10); ctx.fillStyle = '#10181c'; ctx.fill();
      text('KEDATANGAN', 640, 1056, 40, C.yellow, 800); text('TERMINAL 2 · TAKSI 🚕', 640, 1098, 28, '#ffffff', 700);
      ctx.fillStyle = '#d6dadc'; ctx.fillRect(0, 1480, W, 70); ctx.fillStyle = '#a9b0b3'; ctx.fillRect(0, 1546, W, 10); A.road(1556, 1920, cx, 1, false);
    }
  };

  kota.lokasi['LOK-09'] = {
    nama: 'Pusat Kota Jakarta (Monas)', cahaya: 'siang',
    ket: 'Monas dari dekat di tengah taman Medan Merdeka: pepohonan rindang, pagar taman, cakrawala Jakarta yang sama di belakang, jalan raya lebar di depan.',
    titik: { monas: [540, 1330], tepiJalan: [700, 1780], driverBerdiri: [200, 1552] },
    gambar(t, cam) {
      const ctx = K.ctx, cx = cam.x || 0;
      A.sky('siang', 1330); A.sun(170, 360, 50, '#fff6cf'); A.clouds(t, 520, .8, '#ffffff', 22);
      kota.jakarta(1330, 400 + cx * .08, false, .8, .9, false);                                           // cakrawala yang sama; Monas-nya adalah yang besar di depan
      ctx.fillStyle = '#6f9a5a'; ctx.fillRect(0, 1320, W, 160);                                            // taman Medan Merdeka
      ctx.fillStyle = '#d9d2bf'; ctx.fillRect(330 - cx * .4, 1330, 420, 26);                               // pelataran
      monas(540 - cx * .4, 1340, 1.75, false);
      for (const px of [-40, 120, 280, 820, 980, 1140, 1300]) { const x = px - cx * .6; if (x > -80 && x < W + 80) pohon(x, 1470, 46); }
      ctx.fillStyle = '#4d5a52'; ctx.fillRect(0, 1466, W, 6); for (let x = -((cx * .9) % 24); x < W; x += 24) ctx.fillRect(x, 1440, 4, 32); // pagar taman
      ctx.fillStyle = '#cfd3d4'; ctx.fillRect(0, 1480, W, 70); ctx.fillStyle = '#a9b0b3'; ctx.fillRect(0, 1546, W, 10);
      A.road(1556, 1920, cx, 1, false);
    }
  };
  /* ---------- LOK-10 Fasilitas Pengendapan: panorama 2160 px, urutan sama dengan peta: kantin, musala, kamar mandi, cuci ---------- */
  function papanNama(x, y, w, judul, sub) { const ctx = K.ctx; rr(x, y, w, sub ? 74 : 54, 8); ctx.fillStyle = '#10181c'; ctx.fill(); text(judul, x + w / 2, y + 38, 30, C.yellow, 800); if (sub) text(sub, x + w / 2, y + 64, 20, '#ffffff', 700); }
  kota.lokasi['LOK-10'] = {
    nama: 'Fasilitas Pengendapan (kantin, musala, kamar mandi, cuci mobil)', cahaya: 'siang',
    ket: 'Deretan fasilitas di tepi pengendapan, kiri ke kanan sama seperti di peta: kantin beratap seng dengan meja panjang, musala berkubah hijau dengan rak sandal, kamar mandi bertegel, area cuci mobil berselang air. Barisan taksi antre samar di belakang. Panorama 2160 px; kamera bergeser 0 s.d. 1080.',
    titik: { kursiKantin: [[150, 1500], [250, 1500], [350, 1500]], pintuMusala: [800, 1520], dalamMusala: [[690, 1430], [760, 1430], [830, 1430]], pintuMandi: [1290, 1530], cuciMobil: [1900, 1790], pencuci: [1660, 1780] },
    gambar(t, cam) {
      const ctx = K.ctx, cx = cam.x || 0, X = x => x - cx;
      A.sky('siang', 1250); A.sun(880, 300, 48, '#fff6cf'); A.clouds(t, 480, .7, '#ffffff', 14); A.atcTower(980 - cx * .3, 1150, .6, t, false);
      ctx.save(); ctx.globalAlpha *= .45; for (let i = -1; i < 7; i++) A.vfe34(i * 330 + 60 - cx * .6, 1150, .45); ctx.restore();
      ctx.fillStyle = '#b9bfc2'; ctx.fillRect(0, 1150, W, 770);                                                      // lantai beton
      ctx.fillStyle = 'rgba(0,0,0,.06)'; for (let x = -((cx) % 160); x < W; x += 160) ctx.fillRect(x, 1150, 3, 770);
      /* kantin */
      ctx.fillStyle = '#dfe3e5'; ctx.fillRect(X(20), 1180, 470, 380); ctx.fillStyle = '#9aa5ab'; ctx.beginPath(); ctx.moveTo(X(0), 1190); ctx.lineTo(X(510), 1190); ctx.lineTo(X(480), 1130); ctx.lineTo(X(30), 1130); ctx.closePath(); ctx.fill();
      for (let x = 30; x < 480; x += 22) { ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(X(x), 1130, 2, 60); }
      papanNama(X(150), 1210, 220, 'KANTIN', 'Warung Makan');
      ctx.fillStyle = '#ffffff'; rr(X(40), 1300, 160, 90, 6); ctx.fill(); ctx.fillStyle = '#e8a33c'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(X(65 + (k % 3) * 50), 1330 + Math.floor(k / 3) * 34, 12, 0, 6.29); ctx.fill(); } // etalase lauk
      ctx.fillStyle = '#8a5a3a'; ctx.fillRect(X(110), 1440, 300, 14); ctx.fillRect(X(120), 1454, 10, 60); ctx.fillRect(X(390), 1454, 10, 60);   // meja panjang
      ctx.fillStyle = '#6b4329'; ctx.fillRect(X(100), 1500, 320, 10);                                                    // bangku
      for (const px of [150, 250, 350]) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(X(px + 30), 1438, 18, 5, 0, 0, 6.29); ctx.fill(); ctx.fillStyle = '#7a5130'; ctx.fillRect(X(px + 60), 1424, 8, 14); }
      /* musala */
      ctx.fillStyle = '#f1efe6'; ctx.fillRect(X(620), 1250, 360, 310); ctx.fillStyle = '#2f7d55'; ctx.beginPath(); ctx.moveTo(X(600), 1260); ctx.lineTo(X(1000), 1260); ctx.lineTo(X(940), 1200); ctx.lineTo(X(660), 1200); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(X(800), 1200, 56, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#e0b23a'; ctx.fillRect(X(797), 1120, 6, 26); ctx.beginPath(); ctx.arc(X(800), 1116, 7, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#cfe7f0'; for (const wx of [650, 880]) { rr(X(wx), 1300, 70, 90, 30); ctx.fill(); }
      ctx.fillStyle = '#6b4329'; rr(X(760), 1400, 80, 160, 6); ctx.fill(); papanNama(X(700), 1292, 200, 'MUSALA');
      ctx.fillStyle = '#7a6a5a'; ctx.fillRect(X(860), 1520, 90, 8); for (let k = 0; k < 5; k++) { ctx.fillStyle = ['#2b2b2b', '#6b3a22', '#1d3b5e', '#2b2b2b', '#4a4a4a'][k]; rr(X(865 + k * 17), 1510, 14, 8, 3); ctx.fill(); } // rak sandal
      /* kamar mandi */
      ctx.fillStyle = '#dfe9ee'; ctx.fillRect(X(1110), 1250, 380, 310); ctx.fillStyle = '#8fa3ad'; ctx.fillRect(X(1100), 1236, 400, 20);
      ctx.strokeStyle = 'rgba(80,110,125,.25)'; ctx.lineWidth = 2; for (let y = 1270; y < 1560; y += 30) { ctx.beginPath(); ctx.moveTo(X(1110), y); ctx.lineTo(X(1490), y); ctx.stroke(); }
      for (const dx of [1160, 1260, 1360]) { ctx.fillStyle = '#4f7d93'; rr(X(dx), 1380, 70, 180, 4); ctx.fill(); ctx.fillStyle = '#cfd8dc'; ctx.fillRect(X(dx + 56), 1468, 6, 10); }
      papanNama(X(1170), 1278, 260, 'KAMAR MANDI', 'Toilet · Mandi');
      /* area cuci mobil */
      ctx.fillStyle = '#9aa1a4'; ctx.fillRect(X(1560), 1560, 580, 360); ctx.fillStyle = 'rgba(120,170,200,.35)'; for (const [px, w] of [[1620, 140], [1800, 200], [1990, 120]]) { ctx.beginPath(); ctx.ellipse(X(px), 1830, w / 2, 14, 0, 0, 6.29); ctx.fill(); }
      ctx.fillStyle = '#6c7a80'; ctx.fillRect(X(1580), 1240, 14, 320); ctx.fillRect(X(2120), 1240, 14, 320); ctx.fillStyle = '#e8eef0'; ctx.fillRect(X(1570), 1230, 580, 22);
      papanNama(X(1720), 1270, 260, 'CUCI MOBIL', 'Area Bilas');
      ctx.strokeStyle = '#2f8f5a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(X(1594), 1420); ctx.bezierCurveTo(X(1610), 1700, X(1640), 1760, X(1680), 1700); ctx.stroke(); // selang
    }
  };

  /* ---------- LOK-11 Rumah Driver (malam) ---------- */
  kota.lokasi['LOK-11'] = {
    nama: 'Rumah Driver (malam)', cahaya: 'malam',
    ket: 'Rumah sederhana di perkampungan pinggir kota: atap genteng, lampu teras menyala, pagar besi, carport dengan colokan pengisian di dinding, rumah tetangga, lampu jalan, bulan.',
    titik: { carport: [380, 1790], pintu: [760, 1560], teras: [700, 1560], colokan: [560, 1420] },
    gambar(t, cam) {
      const ctx = K.ctx, cx = cam.x || 0;
      A.sky('malam', 1300); A.stars(t, 1); ctx.fillStyle = '#fff2b2'; ctx.beginPath(); ctx.arc(840, 380, 46, 0, 6.29); ctx.fill(); ctx.fillStyle = '#0a1d30'; ctx.beginPath(); ctx.arc(862, 366, 42, 0, 6.29); ctx.fill();
      for (const [hx, hw, warna] of [[-180, 300, '#26333d'], [980, 320, '#2b3742']]) { const x = hx - cx * .5; ctx.fillStyle = warna; ctx.fillRect(x, 1180, hw, 380); ctx.fillStyle = '#3a2a24'; ctx.beginPath(); ctx.moveTo(x - 20, 1190); ctx.lineTo(x + hw / 2, 1060); ctx.lineTo(x + hw + 20, 1190); ctx.fill(); ctx.fillStyle = 'rgba(255,210,130,.6)'; ctx.fillRect(x + 50, 1300, 60, 70); }
      const x0 = 160 - cx;
      ctx.fillStyle = '#e6dccb'; ctx.fillRect(x0, 1220, 760, 340);                                                         // dinding
      ctx.fillStyle = vgrad(1040, 1230, [[0, '#a5512b'], [1, '#7e3b1f']]); ctx.beginPath(); ctx.moveTo(x0 - 40, 1230); ctx.lineTo(x0 + 380, 1040); ctx.lineTo(x0 + 800, 1230); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,140,.85)'; rr(x0 + 470, 1300, 90, 110, 6); ctx.fill(); rr(x0 + 650, 1300, 70, 110, 6); ctx.fill();          // jendela menyala
      ctx.fillStyle = '#6b4329'; rr(x0 + 570, 1380, 70, 180, 4); ctx.fill();                                                 // pintu
      const g = ctx.createRadialGradient(x0 + 600, 1300, 4, x0 + 600, 1300, 260); g.addColorStop(0, 'rgba(255,220,150,.55)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(x0 + 340, 1040, 520, 520);
      ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(x0 + 600, 1300, 8, 0, 6.29); ctx.fill();                          // lampu teras
      ctx.fillStyle = '#5a6268'; ctx.fillRect(x0, 1250, 380, 14); ctx.fillRect(x0 + 10, 1264, 10, 296); ctx.fillRect(x0 + 360, 1264, 10, 296); // carport
      ctx.fillStyle = '#e8eef0'; rr(x0 + 390, 1400, 30, 46, 4); ctx.fill(); ctx.fillStyle = C.green; ctx.fillRect(x0 + 400, 1412, 10, 6);            // colokan dinding
      ctx.fillStyle = '#2a3238'; ctx.fillRect(0, 1560, W, 360); ctx.fillStyle = '#3b444a'; ctx.fillRect(0, 1560, W, 18);
      ctx.strokeStyle = '#1b2226'; ctx.lineWidth = 6; for (let x = x0 + 380; x < x0 + 780; x += 26) { ctx.beginPath(); ctx.moveTo(x, 1480); ctx.lineTo(x, 1560); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x0 + 380, 1484); ctx.lineTo(x0 + 780, 1484); ctx.stroke(); // pagar
      A.streetLight(990 - cx, 1580, 520, true, '#56636a');
    }
  };

  /* ---------- LOK-12 Perkantoran Sudirman-SCBD (siang) ---------- */
  kota.lokasi['LOK-12'] = {
    nama: 'Perkantoran Sudirman–SCBD (titik turun penumpang)', cahaya: 'siang',
    ket: 'Lobi drop-off gedung perkantoran tinggi berkaca: kanopi lobi, trotoar lebar dengan pohon, halte, gedung-gedung tinggi di kiri-kanan, cakrawala Jakarta yang sama di belakang.',
    titik: { lobi: [640, 1790], penumpangTurun: [430, 1552], driverBerdiri: [300, 1552] },
    gambar(t, cam) {
      const ctx = K.ctx, cx = cam.x || 0;
      A.sky('siang', 1300); A.clouds(t, 420, .7, '#ffffff', 26);
      kota.jakarta(1250, 900 + cx * .05, false, .9, .8);
      for (const [gx, gw, gh, warna] of [[-120, 340, 1150, '#6f8fa3'], [760, 380, 1250, '#5f7f95']]) {
        const x = gx - cx * .4; ctx.fillStyle = warna; ctx.fillRect(x, 1480 - gh, gw, gh);
        ctx.fillStyle = 'rgba(220,240,250,.35)'; for (let yy = 1480 - gh + 20; yy < 1460; yy += 36) ctx.fillRect(x + 12, yy, gw - 24, 18);
        ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(x + gw * .2, 1480 - gh); ctx.lineTo(x + gw * .45, 1480 - gh); ctx.lineTo(x + gw * .1, 1480); ctx.lineTo(x - gw * .15, 1480); ctx.fill();
      }
      ctx.fillStyle = '#d7dde0'; ctx.fillRect(260 - cx * .4, 1180, 520, 300); ctx.fillStyle = 'rgba(160,200,220,.6)'; ctx.fillRect(290 - cx * .4, 1220, 460, 260); // lobi kaca
      ctx.fillStyle = '#e8eef0'; ctx.fillRect(220 - cx * .4, 1160, 600, 26); ctx.fillStyle = '#9aa7ad'; ctx.fillRect(240 - cx * .4, 1186, 12, 300); ctx.fillRect(790 - cx * .4, 1186, 12, 300);
      papanNama(380 - cx * .4, 1080, 280, 'LOBI', 'Drop-off Taksi');
      for (const px of [60, 900]) { const x = px - cx * .8; ctx.fillStyle = '#5b4030'; ctx.fillRect(x - 6, 1380, 12, 100); ctx.fillStyle = '#3d6b3f'; ctx.beginPath(); ctx.arc(x, 1340, 70, 0, 6.29); ctx.fill(); }
      ctx.fillStyle = '#cfd3d4'; ctx.fillRect(0, 1480, W, 70); ctx.fillStyle = '#a9b0b3'; ctx.fillRect(0, 1546, W, 10); A.road(1556, 1920, cx, 1, false);
    }
  };

  /* Lokasi yang sudah ada di peta tapi belum digambar sebagai panggung */
  kota.rencana = {};

  kota.gambar = (kode, t, cam = {}) => {
    const L = kota.lokasi[kode]; if (!L) throw new Error('Lokasi tidak dikenal: ' + kode);
    if (!T.sky[L.cahaya]) throw new Error('cahaya tidak dikenal: ' + L.cahaya);
    L.gambar(t, cam);
  };

  /* ---------- Peta kota: SATU peta untuk semua, geografi zona situs (koordinat 640x425), digambar oleh petahidup.js ---------- */
  kota.peta = {
    ukuran: [1600, 1100],
    /* posisi penanda lokasi dalam koordinat zona */
    tempat: {
      'LOK-01': [112, 84], 'LOK-02': [150, 116], 'LOK-03': [176, 117], 'LOK-04': [188, 103], 'LOK-05': [228, 116],
      'LOK-06': [352, 176], 'LOK-07': [214, 140], 'LOK-08': [118, 99], 'LOK-09': [306, 172],
      'LOK-10': [150, 136], 'LOK-11': [112, 176], 'LOK-12': [282, 236]
    }
  };
  kota.gambarPeta = () => {
    const ctx = K.ctx, [PW, PH] = kota.peta.ukuran, v = { cx: 300, cy: 200, skala: 2.45, layarX: PW / 2 - 20, layarY: PH / 2 - 40, siang: true, tanpaAgen: true };
    TLV.ph.gambar(0, v);
    const X = x => v.layarX + (x - v.cx) * v.skala, Y = y => v.layarY + (y - v.cy) * v.skala;
    for (const [kode, [x, y]] of Object.entries(kota.peta.tempat)) {
      const aktif = !!kota.lokasi[kode];
      ctx.beginPath(); ctx.arc(X(x), Y(y), 19, 0, 6.29); ctx.fillStyle = aktif ? C.navy : '#9aa4ab'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = aktif ? C.yellow : '#ffffff'; ctx.stroke();
      text(kode.slice(4), X(x), Y(y) + 7, 18, '#ffffff', 800);
    }
    ctx.save(); ctx.translate(1520, 1010); ctx.fillStyle = C.navy; ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(16, 10); ctx.lineTo(0, 0); ctx.lineTo(-16, 10); ctx.closePath(); ctx.fill(); text('U', 0, -56, 22, C.navy, 800); ctx.restore();
  };
})(window.TLV = window.TLV || {});

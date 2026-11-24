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
  /* Lokasi yang sudah ada di peta tapi belum digambar sebagai panggung */
  kota.rencana = {};

  kota.gambar = (kode, t, cam = {}) => {
    const L = kota.lokasi[kode]; if (!L) throw new Error('Lokasi tidak dikenal: ' + kode);
    if (!T.sky[L.cahaya]) throw new Error('cahaya tidak dikenal: ' + L.cahaya);
    L.gambar(t, cam);
  };

  /* ---------- Peta kota (tampak atas, ilustratif; bukan peta skala) ---------- */
  kota.peta = {
    ukuran: [1600, 1100],
    tempat: {
      'LOK-01': [300, 380], 'LOK-02': [570, 560], 'LOK-03': [560, 440], 'LOK-04': [700, 365],
      'LOK-05': [900, 520], 'LOK-06': [1340, 440], 'LOK-07': [1255, 655], 'LOK-08': [505, 392], 'LOK-09': [1380, 560]
    }
  };
  kota.gambarPeta = () => {
    const ctx = K.ctx, [PW, PH] = kota.peta.ukuran;
    ctx.fillStyle = '#e9f1ea'; ctx.fillRect(0, 0, PW, PH);                                          // daratan
    ctx.fillStyle = '#9fd3e6'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(PW, 0); ctx.lineTo(PW, 210);   // Laut Jawa
    for (let x = PW; x >= 0; x -= 40) ctx.lineTo(x, 200 + 26 * Math.sin(x / 120)); ctx.closePath(); ctx.fill();
    text('LAUT JAWA', 800, 110, 34, '#2f7f99', 800);
    /* kawasan bandara */
    rr(150, 270, 560, 360, 40); ctx.fillStyle = '#d7e7da'; ctx.fill(); ctx.strokeStyle = '#9bbf9f'; ctx.lineWidth = 4; ctx.stroke();
    text('BANDARA SOEKARNO-HATTA', 430, 662, 26, '#2c5a3a', 800);
    ctx.fillStyle = '#5a6670'; rr(190, 300, 480, 26, 8); ctx.fill(); rr(190, 590, 480, 26, 8); ctx.fill();   // dua landasan pacu
    ctx.fillStyle = '#ffffff'; for (let x = 210; x < 650; x += 40) { ctx.fillRect(x, 311, 22, 4); ctx.fillRect(x, 601, 22, 4); }
    ctx.fillStyle = '#c96f3b'; rr(390, 345, 70, 40, 8); ctx.fill(); rr(390, 400, 70, 40, 8); ctx.fill();    // T1, T2 (joglo)
    text('T1', 425, 373, 20, '#fff', 800); text('T2', 425, 428, 20, '#fff', 800);
    ctx.fillStyle = '#9aa8b0'; rr(560, 335, 110, 60, 20); ctx.fill(); text('T3', 615, 372, 22, '#fff', 800);   // T3 (atap gelombang)
    ctx.strokeStyle = '#0d5f9e'; ctx.lineWidth = 6; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(425, 455); ctx.lineTo(425, 470); ctx.lineTo(615, 470); ctx.lineTo(615, 395); ctx.stroke(); ctx.setLineDash([]);
    text('Kalayang', 520, 495, 18, '#0d5f9e', 700);
    ctx.fillStyle = C.cyan; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) ctx.fillRect(420 + c * 18, 525 + r * 14, 12, 8);  // pengendapan
    ctx.fillStyle = '#5a6670'; ctx.fillRect(296, 330, 8, 50); ctx.beginPath(); ctx.arc(300, 328, 12, 0, 6.29); ctx.fill();              // menara ATC
    /* tol bandara */
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(680, 520); ctx.bezierCurveTo(820, 560, 960, 470, 1150, 500); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
    text('Tol Bandara', 915, 470, 22, '#8a6a00', 800);
    /* Jakarta */
    rr(1150, 330, 330, 380, 50); ctx.fillStyle = '#e2e6ee'; ctx.fill(); ctx.strokeStyle = '#b9c1d0'; ctx.lineWidth = 4; ctx.stroke();
    const r = mkRnd(7); for (let i = 0; i < 26; i++) { ctx.fillStyle = ['#7f9fb0', '#8fa9b8', '#6f8fa0'][i % 3]; ctx.fillRect(1180 + r() * 260, 360 + r() * 300, 18 + r() * 22, 18 + r() * 22); }
    ctx.fillStyle = '#e0b23a'; ctx.beginPath(); ctx.arc(1380, 560, 14, 0, 6.29); ctx.fill(); text('Monas', 1380, 600, 18, '#7a5a00', 800);
    text('JAKARTA', 1315, 745, 26, '#3d4a66', 800);
    ctx.fillStyle = '#ffffff'; rr(1150, 630, 70, 46, 10); ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 3; ctx.stroke(); text('⚡', 1185, 664, 26, C.cyan, 800);
    text('TANGERANG', 430, 760, 22, '#6b7b70', 700);
    /* penanda lokasi */
    for (const [kode, [x, y]] of Object.entries(kota.peta.tempat)) {
      const aktif = !!kota.lokasi[kode];
      ctx.beginPath(); ctx.arc(x, y, 24, 0, 6.29); ctx.fillStyle = aktif ? C.navy : '#9aa4ab'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = aktif ? C.yellow : '#ffffff'; ctx.stroke();
      text(kode.slice(4), x, y + 8, 22, '#ffffff', 800);
    }
    /* kompas */
    ctx.save(); ctx.translate(1520, 900); ctx.fillStyle = C.navy; ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(16, 10); ctx.lineTo(0, 0); ctx.lineTo(-16, 10); ctx.closePath(); ctx.fill(); text('U', 0, -56, 22, C.navy, 800); ctx.restore();
  };
})(window.TLV = window.TLV || {});

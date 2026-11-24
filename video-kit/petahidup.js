/* Taksi Langit · Video Kit · PETA HIDUP
   Simulasi banyak driver di Kota Taksi Langit, tampak atas, memakai geografi zona yang sama dengan peta situs
   (koordinat 640x425; sumber TLV.zona dari data.js). Hasil simulasi selalu sama (acak ber-seed).
   Siklus driver: rumah -> pengendapan (antre; selama antre: kantin, musala, kamar mandi, cuci mobil)
   -> dipanggil ke T1/T2/T3 -> jemput -> antar ke tujuan (bobot = data nyata TLV.tujuan) -> kembali antre,
   atau mampir SPKLU bila baterai rendah, atau pulang ke rumah bila sudah malam.
   API: TLV.ph.sim (hasil, 1 snapshot per menit), TLV.ph.gambar(menit, view), view = { cx, cy, skala } */
(function (TLV) {
  'use strict';
  const T = TLV.tokens, C = T.color, K = TLV.core, W = K.W, H = K.H;
  const { rr, text, mkRnd, clamp, lerp } = K;
  const ph = TLV.ph = {};

  /* ---------- dunia (koordinat zona situs) ---------- */
  const N = {
    LOT: [150, 121], AIR: [168, 117], GATE: [200, 121], T1: [82, 112], T2: [130, 106], T3: [182, 110],
    SPKLU: [214, 132], PLUIT: [248, 118], TOMANG: [266, 160], KEMAYORAN: [330, 140], SEMANGGI: [306, 198],
    CAWANG: [376, 206], TNGJ: [122, 150], SELATAN: [300, 280]
  };
  const TOL = [['GATE', 'PLUIT'], ['PLUIT', 'TOMANG'], ['TOMANG', 'SEMANGGI'], ['PLUIT', 'KEMAYORAN'], ['KEMAYORAN', 'CAWANG'], ['SEMANGGI', 'CAWANG']];
  const ARTERI = [['LOT', 'AIR'], ['AIR', 'T2'], ['T2', 'T1'], ['AIR', 'T3'], ['AIR', 'GATE'], ['T1', 'TNGJ'], ['GATE', 'SPKLU'], ['SPKLU', 'PLUIT'], ['SEMANGGI', 'SELATAN'], ['KEMAYORAN', 'SEMANGGI']];
  /* tujuan (id zona situs) -> simpul jalan terdekat */
  const SAMBUNG = { pik_pluit: 'PLUIT', tng_kota: 'TNGJ', jakbar: 'TOMANG', jaksel: 'SELATAN', jaktim: 'CAWANG', jakpus: 'KEMAYORAN', bsd_tangsel: 'TNGJ', bks: 'CAWANG', scbd_senayan: 'SEMANGGI', dpk: 'SELATAN', jakut: 'KEMAYORAN', bgr: 'SELATAN' };
  /* fasilitas di pengendapan (titik orang berdiri) */
  const FAS = { kantin: [138, 127], musala: [145, 131], mandi: [155, 131], cuci: [163, 127] };
  const LOT_BOX = [137, 116, 28, 9]; // x, y, w, h area parkir antre

  const zona = TLV.zona || [], zonaById = Object.fromEntries(zona.map(z => [z.id, z]));
  const tujuan = (TLV.tujuan || []).filter(t => zonaById[t.id] && SAMBUNG[t.id]);
  tujuan.forEach(t => { N['D_' + t.id] = [zonaById[t.id].x, zonaById[t.id].y]; ARTERI.push(['D_' + t.id, SAMBUNG[t.id]]); });

  const adj = {}; const tambah = (a, b, tol) => { (adj[a] = adj[a] || []).push({ b, tol }); (adj[b] = adj[b] || []).push({ b: a, tol }); };
  TOL.forEach(([a, b]) => tambah(a, b, true)); ARTERI.forEach(([a, b]) => tambah(a, b, false));
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  function rute(a, b) { // Dijkstra -> daftar titik
    const d = { [a]: 0 }, prev = {}, todo = new Set(Object.keys(N));
    while (todo.size) {
      let u = null; for (const k of todo) if (d[k] != null && (u == null || d[k] < d[u])) u = k;
      if (u == null || u === b) break; todo.delete(u);
      for (const e of adj[u] || []) { const nd = d[u] + dist(N[u], N[e.b]) / (e.tol ? 1.6 : 1); if (d[e.b] == null || nd < d[e.b]) { d[e.b] = nd; prev[e.b] = u; } }
    }
    const path = [b]; while (path[0] !== a) path.unshift(prev[path[0]]);
    return path.map(k => N[k]);
  }
  const panjang = pts => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1], p) : 0), 0);
  function titikDi(pts, d) { for (let i = 1; i < pts.length; i++) { const L = dist(pts[i - 1], pts[i]); if (d <= L || i === pts.length - 1) { const k = L ? clamp(d / L) : 1; return { x: lerp(pts[i - 1][0], pts[i][0], k), y: lerp(pts[i - 1][1], pts[i][1], k), a: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) }; } d -= L; } const p = pts[pts.length - 1]; return { x: p[0], y: p[1], a: 0 }; }

  /* ---------- driver ---------- */
  const R = mkRnd(4207), pilih = (arr, w) => { let s = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < arr.length; i++) { s -= w[i]; if (s <= 0) return arr[i]; } return arr[arr.length - 1]; };
  const JUMLAH = 36, KULIT = ['#8d5a3b', '#b97c55', '#c58a62', '#d1a07a', '#a86d48', '#e0b08a'];
  const RUMAH_ZONA = ['tng_kota', 'jakbar', 'bks', 'dpk', 'bsd_tangsel', 'jaktim', 'jakut', 'jaksel'];
  ph.driver = Array.from({ length: JUMLAH }, (_, i) => {
    const rz = zonaById[pilih(RUMAH_ZONA, [5, 4, 4, 3, 3, 3, 2, 2])] || zona[0];
    const home = [rz.x + (R() - .5) * 24, rz.y + (R() - .5) * 18], hn = 'H' + i;
    N[hn] = home; tambah(hn, SAMBUNG[rz.id] || 'TNGJ', false);
    return { i, kode: i === 0 ? (TLV.unit && TLV.unit.kode) || 'CG 10350' : 'CG ' + (10351 + Math.floor(R() * 8000)), kulit: KULIT[i % KULIT.length], rumah: hn,
      rambut: ['pendek', 'pendek', 'ikal', 'botak', 'pendek', 'ikal'][Math.floor(R() * 6)], hair: R() < .2 ? '#7a7a7a' : '#15110e', kacamata: R() < .25, tinggi: .92 + R() * .16,
      malam: i % 4 === 3, mulai: i % 4 === 3 ? 15 * 60 + Math.floor(R() * 180) : 3 * 60 + 30 + Math.floor(R() * 180), muslim: R() < .88, bat: 55 + R() * 45 };
  });

  Object.assign(ph.driver[0], { kulit: T.driver.skin, rambut: 'pendek', hair: '#15110e', kacamata: false, tinggi: 1, malam: false }); // tokoh utama tetap

  /* Gambar driver nomor i (tampak samping) dengan ciri tetapnya; driver 0 = tokoh utama (Pak Langit) */
  ph.kru = (i, x, base, h, o = {}) => { const d = ph.driver[i % JUMLAH]; TLV.assets.driver(x, base, h * d.tinggi, { skin: d.kulit, hair: d.hair, rambut: d.rambut, kacamata: d.kacamata, ...o }); };

  /* ---------- simulasi: 2 hari, snapshot tiap menit 04.00 hari ke-2 s.d. 04.00 hari ke-3 ---------- */
  const SHALAT = [[4, 25], [11, 55], [15, 15], [17, 55], [19, 5]].map(([h, m]) => h * 60 + m);
  const LAJU = h => (h >= 4 && h < 8) || (h >= 15 && h < 22) ? .17 : ((h >= 8 && h < 14) || h >= 22 || h < 2 ? .115 : .04); // panggilan per menit (gelombang ritme terminal)
  const KEC = 7; // satuan peta per menit (~60 km/jam)
  const TERMINAL = [['T1', .22], ['T2', .36], ['T3', .42]];
  function jalankan() {
    const S = [], antre = [], slot = new Array(40).fill(null);
    const st = ph.driver.map(d => ({ s: 'RUMAH', bat: d.bat, path: null, pos: 0, len: 0, tm: 0, akt: null, aktF: 0, slot: -1, makan: -300, mandi: false, cuci: false, pulang: false, kerja: 0, tujuan: null, term: null }));
    const posRumah = d => N[d.rumah];
    const jalan = (o, pts, s) => { o.path = pts; o.pos = 0; o.len = panjang(pts); o.s = s; };
    const masukAntre = (o, i) => { o.s = 'ANTRE'; o.slot = slot.indexOf(null); slot[o.slot] = i; antre.push(i); o.path = null; };
    const keluarAntre = (o, i) => { antre.splice(antre.indexOf(i), 1); slot[o.slot] = null; o.slot = -1; };
    const slotXY = k => [LOT_BOX[0] + 2 + (k % 10) * 2.7, LOT_BOX[1] + 2 + Math.floor(k / 10) * 2.2];
    for (let m = 0; m <= 52 * 60; m++) {   // dua hari; yang direkam hari ke-2 (keadaan sudah stabil)
      const jam = (m / 60) % 24, mm = m % 1440;
      /* panggilan dari terminal */
      let panggil = 0, l = LAJU(Math.floor(jam)); while (R() < l) { panggil++; l *= .5; }
      for (let c = 0; c < panggil; c++) {
        const i = antre.find(j => !st[j].akt); if (i == null) break;
        const o = st[i]; keluarAntre(o, i); o.term = pilih(TERMINAL.map(t => t[0]), TERMINAL.map(t => t[1]));
        jalan(o, rute('LOT', o.term), 'KE_TERMINAL');
      }
      st.forEach((o, i) => {
        const d = ph.driver[i];
        if (o.s === 'RUMAH') {
          if (mm === d.mulai % 1440) { o.pulang = false; o.kerja = 0; o.mandi = false; o.cuci = false; jalan(o, rute(d.rumah, 'LOT'), 'BERANGKAT'); }
          if (o.bat < 100) o.bat = Math.min(100, o.bat + .25); // dicas di rumah
          return;
        }
        o.kerja++;
        if (o.path) {
          o.pos += KEC; o.bat -= KEC * .053;
          if (o.pos >= o.len) {
            o.path = null;
            if (o.s === 'BERANGKAT' || o.s === 'KEMBALI') masukAntre(o, i);
            else if (o.s === 'KE_TERMINAL') { o.s = 'JEMPUT'; o.tm = 3 + Math.floor(R() * 4); }
            else if (o.s === 'ANTAR') { o.s = 'TURUN'; o.tm = 2; }
            else if (o.s === 'KE_SPKLU') { o.s = 'ISI'; }
            else if (o.s === 'PULANG') { o.s = 'RUMAH'; }
          }
          return;
        }
        if (o.s === 'JEMPUT' && --o.tm <= 0) { const t = pilih(tujuan, tujuan.map(x => x.bobot)); o.tujuan = t.id; jalan(o, rute(o.term, 'D_' + t.id), 'ANTAR'); return; }
        if (o.s === 'TURUN' && --o.tm <= 0) {
          const dari = 'D_' + o.tujuan, malam = jam >= 20 || jam < 3, cukup = d.malam ? (o.kerja > 11 * 60 && jam >= 5 && jam < 10) : (o.kerja > 9 * 60 && malam);
          if (o.bat < 35) jalan(o, rute(dari, 'SPKLU'), 'KE_SPKLU');
          else if ((cukup || o.kerja > 15 * 60) && !o.pulang) { o.pulang = true; jalan(o, rute(dari, d.rumah), 'PULANG'); }
          else jalan(o, rute(dari, 'LOT'), 'KEMBALI');
          return;
        }
        if (o.s === 'ISI') { o.bat += 1.6; if (o.bat >= 90) jalan(o, rute('SPKLU', 'LOT'), 'KEMBALI'); return; }
        if (o.s === 'ANTRE') {
          if (o.akt) { if (--o.aktF <= 0) o.akt = null; return; }
          let a = null, lama = 0;
          if (d.muslim && SHALAT.some(s => Math.abs(mm - s) < 2) && R() < .8) { a = 'musala'; lama = 14; }
          else if (m - o.makan > 300 && ((jam >= 6 && jam < 9) || (jam >= 11 && jam < 14) || (jam >= 18 && jam < 21) || (d.malam && jam >= 0 && jam < 2)) && R() < .015) { a = 'kantin'; lama = 22 + Math.floor(R() * 10); o.makan = m; }
          else if (!o.mandi && ((jam >= 14 && jam < 18) || (jam >= 5 && jam < 8)) && R() < .04) { a = 'mandi'; lama = 15; o.mandi = true; }
          else if (!o.cuci && antre.indexOf(i) > 5 && R() < .03) { a = 'cuci'; lama = 25; o.cuci = true; }
          if (a) { o.akt = a; o.aktF = lama; o.aktL = lama; }
        }
      });
      if (m < 28 * 60) continue;
      /* snapshot */
      S.push(st.map((o, i) => {
        if (o.s === 'RUMAH') { const p = posRumah(ph.driver[i]); return { s: 'RUMAH', x: p[0], y: p[1], a: 0 }; }
        if (o.path) { const p = titikDi(o.path, Math.min(o.pos, o.len)); return { s: o.s, x: p.x, y: p.y, a: p.a, bat: o.bat }; }
        if (o.s === 'ANTRE') {
          const [x, y] = slotXY(o.slot), r = { s: 'ANTRE', x, y, a: 0, no: antre.indexOf(i) + 1 };
          if (o.akt) { const jalanM = 3, k = o.aktL - o.aktF, f = FAS[o.akt], gx = f[0] + ((i * 7) % 5 - 2) * 1.3, gy = f[1] - 2.6 + (Math.floor(i / 5) % 3) * 1.1; const prog = k < jalanM ? k / jalanM : (o.aktF < jalanM ? o.aktF / jalanM : 1); r.akt = o.akt; r.ox = lerp(x, gx, prog); r.oy = lerp(y, gy, prog); r.tiba = prog >= 1; } // berdiri menyebar di sekitar fasilitas
          return r;
        }
        const p = o.s === 'ISI' ? N.SPKLU : (o.s === 'JEMPUT' ? N[o.term] : N['D_' + o.tujuan]);
        return { s: o.s, x: p[0], y: p[1], a: 0, bat: o.bat };
      }));
    }
    return S;
  }
  ph.sim = jalankan();
  ph.MENIT = ph.sim.length; // 1441 (04.00 -> 04.00)

  /* ringkasan untuk HUD */
  const KELOMPOK = { ANTRE: 'Antre', KE_TERMINAL: 'Ke terminal', JEMPUT: 'Ke terminal', ANTAR: 'Antar penumpang', TURUN: 'Antar penumpang', KEMBALI: 'Kembali antre', BERANGKAT: 'Kembali antre', KE_SPKLU: 'Isi daya', ISI: 'Isi daya', PULANG: 'Pulang / di rumah', RUMAH: 'Pulang / di rumah' };
  ph.hitung = menit => { const s = ph.sim[clamp(Math.round(menit), 0, ph.MENIT - 1)], c = {}; s.forEach(o => { const k = o.akt && o.tiba ? 'Istirahat' : KELOMPOK[o.s]; c[k] = (c[k] || 0) + 1; }); return c; };
  ph.jam = menit => { const m = (4 * 60 + Math.round(menit)) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };

  /* ---------- gambar ---------- */
  function terang(menit) { const h = ((4 * 60 + menit) / 60) % 24; if (h >= 7 && h < 17) return 0; if (h >= 19 || h < 4.5) return 1; return h < 7 ? 1 - (h - 4.5) / 2.5 : (h - 17) / 2; } // 0 siang .. 1 malam
  ph.N = N; ph.FAS = FAS; ph.LOT_BOX = LOT_BOX;
  ph.gambar = (menit, v) => {
    const ctx = K.ctx, CW = ctx.canvas.width, CH = ctx.canvas.height, s = v.skala, X = x => (v.layarX ?? CW / 2) + (x - v.cx) * s, Y = y => (v.layarY ?? CH / 2) + (y - v.cy) * s, gelap = v.siang ? 0 : terang(menit);
    ctx.save();
    ctx.fillStyle = '#9fd3e6'; ctx.fillRect(0, 0, CW, CH);                                                      // laut
    const ZW = { jakpus: '#e6e2ee', scbd_senayan: '#e6e2ee', jaksel: '#e3ece3', jakbar: '#e3ece3', jakut: '#e3ece3', jaktim: '#e3ece3' };
    for (const z of zona) {
      const pts = z.poligon.split(' ').map(p => p.split(',').map(Number));
      ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.closePath();
      ctx.fillStyle = z.id.startsWith('soetta') ? '#d5e6d8' : (ZW[z.id] || '#eef2ea'); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, s * .5); ctx.stroke();
    }
    /* jalan */
    const garis = (pairs, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; pairs.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(X(N[a][0]), Y(N[a][1])); ctx.lineTo(X(N[b][0]), Y(N[b][1])); ctx.stroke(); }); };
    garis(ARTERI.filter(([a, b]) => !a.startsWith('H') && !b.startsWith('H')), clamp(s * .9, 3, 12), '#ffffff');
    garis(TOL, clamp(s * 1.8, 6, 20), '#f2b705');
    /* bandara: landasan, terminal, Kalayang, pengendapan + fasilitas */
    ctx.fillStyle = '#5a6670'; ctx.fillRect(X(55), Y(83), 145 * s, 3 * s); ctx.fillRect(X(52), Y(141), 140 * s, 3 * s);
    ctx.strokeStyle = '#0d5f9e'; ctx.lineWidth = Math.max(1.5, s * .6); ctx.setLineDash([s * 2, s * 1.5]); ctx.beginPath(); ctx.moveTo(X(82), Y(104)); ctx.lineTo(X(130), Y(99)); ctx.lineTo(X(182), Y(103)); ctx.stroke(); ctx.setLineDash([]);
    for (const [k, warna, lbl] of [['T1', '#c96f3b', 'T1'], ['T2', '#c96f3b', 'T2'], ['T3', '#9aa8b0', 'T3']]) { const [x, y] = N[k]; ctx.fillStyle = warna; rr(X(x) - 6 * s, Y(y) - 9 * s, 12 * s, 6 * s, 1.5 * s); ctx.fill(); if (s > 3) text(lbl, X(x), Y(y) - 4.6 * s, 3 * s, '#fff', 800); }
    ctx.fillStyle = '#3b4650'; rr(X(LOT_BOX[0]), Y(LOT_BOX[1]), LOT_BOX[2] * s, LOT_BOX[3] * s, s); ctx.fill();
    if (s > 3) {
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; for (let k = 0; k <= 10; k++) { ctx.beginPath(); ctx.moveTo(X(LOT_BOX[0] + .65 + k * 2.7), Y(LOT_BOX[1] + .5)); ctx.lineTo(X(LOT_BOX[0] + .65 + k * 2.7), Y(LOT_BOX[1] + 8.5)); ctx.stroke(); }
      for (const [k, ik, lbl] of [['kantin', '🍽️', 'Kantin'], ['musala', '🕌', 'Musala'], ['mandi', '🚿', 'Kamar mandi'], ['cuci', '🧽', 'Cuci mobil']]) {
        const [x, y] = FAS[k]; ctx.fillStyle = '#ffffff'; rr(X(x) - 3 * s, Y(y) - 2 * s, 6 * s, 4 * s, s); ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 2; ctx.stroke();
        text(ik, X(x), Y(y) + 1.2 * s, 3 * s, '#000', 400); text(lbl, X(x), Y(y) + 4.6 * s, 1.6 * s, '#0b2a36', 800);
      }
      text('PENGENDAPAN', X(LOT_BOX[0] + 14), Y(LOT_BOX[1]) - .8 * s, 1.9 * s, '#0b2a36', 800);
    }
    /* SPKLU & tujuan & rumah */
    { const [x, y] = N.SPKLU, r = Math.max(9, s * 2.6); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(x), Y(y), r, 0, 6.29); ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 3; ctx.stroke(); text('⚡', X(x), Y(y) + r * .4, r * 1.1, C.cyan, 800); }
    for (const t of tujuan) { const [x, y] = N['D_' + t.id]; ctx.fillStyle = C.navy; ctx.beginPath(); ctx.arc(X(x), Y(y), Math.max(4, s * 1.4), 0, 6.29); ctx.fill(); if (s < 4) text(t.singkat, X(x), Y(y) - Math.max(12, s * 2.4), Math.max(22, s * 3.4), '#2c3e50', 800); }
    ph.driver.forEach(d => { const [x, y] = N[d.rumah]; ctx.fillStyle = '#a3836a'; ctx.fillRect(X(x) - Math.max(3, s), Y(y) - Math.max(3, s), Math.max(6, 2 * s), Math.max(6, 2 * s)); });
    text('LAUT JAWA', X(330), Y(50), Math.max(22, s * 6), '#2f7f99', 800);
    /* malam */
    if (gelap > 0) { ctx.fillStyle = `rgba(6,16,36,${.55 * gelap})`; ctx.fillRect(0, 0, CW, CH); }
    if (v.tanpaAgen) { ctx.restore(); return; }
    /* taksi & orang */
    const snap = ph.sim[clamp(Math.floor(menit), 0, ph.MENIT - 1)], next = ph.sim[clamp(Math.floor(menit) + 1, 0, ph.MENIT - 1)], f = menit - Math.floor(menit);
    snap.forEach((o, i) => {
      const n = next[i], x = n.s === o.s ? lerp(o.x, n.x, f) : o.x, y = n.s === o.s ? lerp(o.y, n.y, f) : o.y;
      if (o.s === 'RUMAH') return;
      const L = Math.max(16, s * 2.2), Wd = L * .55;
      ctx.save(); ctx.translate(X(x), Y(y)); ctx.rotate(o.a || 0);
      if (gelap > .3 && o.s !== 'ANTRE' && o.s !== 'ISI') { ctx.fillStyle = `rgba(255,240,190,${.5 * gelap})`; ctx.beginPath(); ctx.moveTo(L * .5, -Wd * .3); ctx.lineTo(L * 2.2, -Wd); ctx.lineTo(L * 2.2, Wd); ctx.lineTo(L * .5, Wd * .3); ctx.fill(); }
      ctx.fillStyle = C.cyan; rr(-L / 2, -Wd / 2, L, Wd, Wd * .3); ctx.fill(); ctx.fillStyle = '#0b2430'; ctx.fillRect(L * .08, -Wd * .38, L * .22, Wd * .76);
      if (o.s === 'ANTAR' || o.s === 'TURUN') { ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(-L * .15, 0, Wd * .22, 0, 6.29); ctx.fill(); } // ada penumpang
      ctx.restore();
      if (o.akt && s > 3) {
        const ox = n.akt === o.akt ? lerp(o.ox, n.ox ?? o.ox, f) : o.ox, oy = n.akt === o.akt ? lerp(o.oy, n.oy ?? o.oy, f) : o.oy, r = s * .7;
        ctx.fillStyle = ph.driver[i].kulit; ctx.beginPath(); ctx.arc(X(ox), Y(oy) - r * 1.6, r * .7, 0, 6.29); ctx.fill();
        ctx.fillStyle = C.cyan; rr(X(ox) - r * .7, Y(oy) - r, r * 1.4, r * 1.6, r * .4); ctx.fill();
      }
    });
    ctx.restore();
  };
})(window.TLV = window.TLV || {});

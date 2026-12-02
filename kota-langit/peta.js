// Kota Langit · peta bersama. Dipakai oleh game di browser (kota.js, coba-narik.js) DAN server (functions/api/main.js),
// supaya rute jalan/tol, bayaran, tarif tol, dan durasi minimum dihitung sama persis.
//
// Kota Langit = Jabodetabek di atas awan, dengan arah mata angin seperti aslinya (utara = atas layar):
// Jakarta Pusat di tengah, kawasan Jakarta di sekelilingnya, lalu Tangerang, Tangsel, Depok, Bogor, Bekasi, Cikarang.
// Jalan tol mengikuti analisa 25 ruas tol Jabodetabek (BPJT):
//  - Tol Dalam Kota: lingkar dalam (Cawang–Tomang–Pluit + Cawang–Tj. Priok–Pluit), tertutup.
//  - JORR: lingkar luar 1 (W1, W2 Utara, S, E, Akses Tanjung Priok), tertutup.
//  - JORR 2: lingkar luar 2 berbentuk tapal kuda, TERBUKA di utara (laut): Cengkareng–Kunciran–Serpong–Cinere–
//    Jagorawi–Cimanggis–Cibitung–Cilincing.
//  - Radial: Prof. Sedyatmo (bandara), Jakarta–Tangerang, Jakarta–Cikampek, Jagorawi, Depok–Antasari.
// Dunia memakai grid (a, b). Proyeksi isometrik ke layar: x = O.x + (a - b)·0,866, y = O.y + (a + b)/2 - z.
// Jaringan dibangun otomatis: semua ruas sejajar sumbu; titik potong & sambungan T menjadi simpul.

export const C = 0.866;
const INS = 18; // jarak jalan lingkar pulau dari tepi pulau
// Skala kota: semua koordinat pulau, tol, dan jembatan dikali SC supaya bangunan tidak berdempetan.
// Satuan per km (KM) ikut dikali SC, jadi jarak dalam km, tarif, dan waktu tempuh tidak berubah.
export const SC = 1.4;
const sc = (x) => Math.round(x * SC);

// ---------- pulau wilayah & tempat ----------
// [kode, nama, a0, b0, lebar a, lebar b, tempat[]]. Tempat: [kunci, nama, ikon, opsi]. Opsi: at (posisi 0..1 di jalan lingkar), node.
const ISLANDS = [
  ['JP', 'Jakarta Pusat', 260, 260, 240, 240, [
    ['pool', 'Pool Depot Kemayoran', '🚖'], ['poolangkasa', 'Pool Depot Angkasa', '🚖'], ['jiexpo', 'JIExpo Kemayoran', '🎪'], ['senen', 'Pasar Senen', '🛒'], ['istiqlal', 'Masjid Istiqlal', '🕌'],
    ['katedral', 'Gereja Katedral', '⛪'], ['galnas', 'Galeri Nasional', '🖼️'], ['rscm', 'RSCM', '🏥'], ['tim', 'Taman Ismail Marzuki', '🎭'],
    ['suropati', 'Taman Suropati', '🌳'], ['hi', 'Bundaran HI', '⛲'], ['sarinah', 'Sarinah', '🛍️'], ['tanahabang', 'Pasar Tanah Abang', '🧵'],
    ['monas', 'Monas', '🗼'], ['gambir', 'Stasiun Gambir', '🚉'], ['pasarbaru', 'Pasar Baru', '🧺']]],
  ['JU', 'Jakarta Utara', 100, 100, 110, 110, [
    ['pik', 'Pantai Indah Kapuk', '🏖️'], ['pikave', 'PIK Avenue', '🛍️'], ['poolkapuk', 'Pool Depot Kapuk', '🚖'], ['muaraangke', 'Muara Angke', '🐟'], ['pluit', 'Waduk Pluit', '💧'], ['sundakelapa', 'Pelabuhan Sunda Kelapa', '⛵'],
    ['ancol', 'Ancol', '🎡'], ['seaworld', 'Sea World Ancol', '🐠'], ['priok', 'Tanjung Priok', '⚓'], ['manggadua', 'Mangga Dua', '🏬'], ['kotatua', 'Kota Tua', '🏛️']]],
  ['LR', 'Langit Residence', 260, 100, 110, 110, [
    ['residence', 'Langit Residence', '🏢', { at: 0.12 }], ['spklu', 'SPKLU Langit Residence', '⚡', { at: 0.55, node: 'sp', noBadge: true }],
    ['antre', 'Antrean SPKLU', '', { at: 0.63, node: 'ant' }]]],
  ['KG', 'Kelapa Gading', 390, 100, 110, 110, [
    ['jis', 'Jakarta International Stadium', '🏟️'], ['jgc', 'AEON Mall Jakarta Garden City', '🛍️'], ['sunter', 'Danau Sunter', '🛶'], ['kelapagading', 'Mall Kelapa Gading', '🛍️'], ['moi', 'Mall of Indonesia', '🏬']]],
  ['JT', 'Jakarta Timur', 550, 100, 110, 110, [
    ['pulogebang', 'Terminal Pulo Gebang', '🚌'], ['pulogadung', 'Kawasan Industri Pulogadung', '🏭'], ['rawamangun', 'Velodrome Rawamangun', '🚴'],
    ['jatinegara', 'Stasiun Jatinegara', '🚉'], ['kpmelayu', 'Terminal Kampung Melayu', '🚌']]],
  ['CH', 'Cawang · Halim', 550, 260, 110, 240, [
    ['halim', 'Bandara Halim', '✈️'], ['kcic', 'Stasiun Kereta Cepat Halim', '🚄'], ['tmii', 'TMII', '🏯'], ['pgc', 'PGC Cililitan', '🛒'],
    ['kalibata', 'Kalibata City', '🏢'], ['cawang', 'UKI Cawang', '🏫']]],
  ['JS', 'Jakarta Selatan', 550, 550, 110, 110, [
    ['blokm', 'Blok M', '🛍️'], ['lippokemang', 'Lippo Mall Kemang', '🛍️'], ['spklujs', 'SPKLU Umum Blok M', '⚡'], ['kemang', 'Kemang', '🍴'], ['ragunan', 'Ragunan', '🦒'], ['citos', 'Cilandak Town Square', '🎬'],
    ['fatmawati', 'RS Fatmawati', '🏥'], ['lebakbulus', 'MRT Lebak Bulus', '🚇'], ['pim', 'Pondok Indah Mall', '🛍️']]],
  ['SS', 'Sudirman · Senayan', 260, 550, 240, 110, [
    ['dukuhatas', 'Stasiun Dukuh Atas', '🚉'], ['kuningan', 'Kuningan', '🏙️'], ['itckuningan', 'ITC Kuningan', '🛍️'], ['lotteave', 'Lotte Avenue', '🛍️'], ['ciputraworld', 'Ciputra World 2', '🏙️'], ['ashta', 'Ashta District 8', '🏙️'], ['lmn', 'Lippo Mall Nusantara', '🛍️'], ['kokas', 'Kota Kasablanka', '🛍️'], ['manggarai', 'Stasiun Manggarai', '🚉'],
    ['scbd', 'SCBD', '🏢'], ['gbk', 'GBK Senayan', '🏟️'], ['plazasenayan', 'Plaza Senayan', '🛍️'], ['dpr', 'Gedung DPR', '🏛️']]],
  ['JB', 'Jakarta Barat', 100, 550, 110, 110, [
    ['kalideres', 'Terminal Kalideres', '🚌'], ['pooljoglo', 'Pool Depot Joglo', '🚖'], ['kembangan', 'Kantor Wali Kota Jakbar', '🏢'], ['kebonjeruk', 'Kebon Jeruk', '🍊'], ['meruya', 'Meruya', '🏘️'],
    ['puri', 'Puri Indah Mall', '🛍️']]],
  ['GS', 'Grogol · Slipi', 100, 260, 110, 240, [
    ['grogol', 'Terminal Grogol', '🚌'], ['trisakti', 'Kampus Trisakti', '🎓'], ['tamananggrek', 'Mal Taman Anggrek', '🛍️'], ['centralpark', 'Central Park', '🌳'],
    ['harapankita', 'RS Harapan Kita', '🏥'], ['roxy', 'Roxy Mas', '📱']]],
  ['AP', 'Bandara Soekarno-Hatta', -110, 150, 110, 180, [
    ['soetta', 'Bandara Soekarno-Hatta', '✈️'], ['spkluap', 'SPKLU Umum Soetta', '⚡'], ['poolcengkareng', 'Pool Depot Cengkareng', '🚖'], ['t1', 'Terminal 1 Soetta', '🛫'], ['t2', 'Terminal 2 Soetta', '🛫'], ['t3', 'Terminal 3 Soetta', '🛬'],
    ['kabandara', 'Stasiun KA Bandara', '🚆'], ['endap', 'Pengendapan Taksi', '🅿️'], ['kosambi', 'Kosambi', '🏘️']]],
  ['TG', 'Kota Tangerang', -110, 420, 110, 200, [
    ['tangerang', 'Kota Tangerang', '🏙️'], ['tangcity', 'Tang City Mall', '🛍️'], ['cisadane', 'Sungai Cisadane', '🚣'], ['alazhom', 'Masjid Raya Al-Azhom', '🕌'],
    ['poris', 'Stasiun Poris', '🚉']]],
  ['KR', 'Karawaci', -110, 760, 110, 110, [
    ['karawaci', 'Lippo Karawaci', '🏙️'], ['uph', 'Universitas Pelita Harapan', '🎓'], ['citraraya', 'Citra Raya', '🏘️'], ['jatake', 'Kawasan Industri Jatake', '🏭']]],
  ['SB', 'Serpong · BSD', 40, 760, 280, 110, [
    ['alamsutera', 'Alam Sutera', '🏘️'], ['livingworld', 'Living World Alam Sutera', '🛍️'], ['qbig', 'QBIG BSD', '🛍️'], ['stockyard', 'Stockyard Gunung Sindur', '🚗'], ['sms', 'Summarecon Mall Serpong', '🛍️'], ['ice', 'ICE BSD', '🎪'], ['aeon', 'AEON Mall BSD', '🛍️'],
    ['bsd', 'BSD City', '🏙️'], ['stserpong', 'Stasiun Serpong', '🚉']]],
  ['BC', 'Bintaro · Ciputat', 370, 760, 310, 110, [
    ['bintaro', 'Bintaro Jaya Xchange', '🛍️'], ['jurangmangu', 'Stasiun Jurangmangu', '🚉'], ['pondokaren', 'Pondok Aren', '🏘️'], ['ciputat', 'Pasar Ciputat', '🧺'],
    ['uin', 'UIN Jakarta', '🎓'], ['situgintung', 'Situ Gintung', '💧'], ['pamulang', 'Pamulang', '🏘️']]],
  ['DP', 'Depok', 760, 760, 110, 110, [
    ['ui', 'Kampus UI Depok', '🎓'], ['margonda', 'Margonda', '🍜'], ['margocity', 'Margo City', '🛍️'], ['depokbaru', 'Stasiun Depok Baru', '🚉'],
    ['sawangan', 'Sawangan', '🌾'], ['cinere', 'Cinere', '🏘️'], ['poolcinere', 'Pool Depot Cinere', '🚖']]],
  ['CB', 'Cibubur · Cimanggis', 760, 560, 110, 120, [
    ['cibubur', 'Cibubur Junction', '🛍️'], ['tsm', 'Trans Studio Mall Cibubur', '🛍️'], ['kotawisata', 'Kota Wisata', '🏘️'], ['buperta', 'Bumi Perkemahan Cibubur', '⛺'], ['cimanggis', 'Cimanggis', '🏘️'],
    ['harjamukti', 'LRT Harjamukti', '🚈']]],
  ['BK', 'Kota Bekasi', 760, 260, 110, 160, [
    ['bekasi', 'Kota Bekasi', '🏙️'], ['stbekasi', 'Stasiun Bekasi', '🚉'], ['bengkel', 'Bengkel Langit', '🔧', { at: 0.3 }], ['smb', 'Summarecon Mall Bekasi', '🛍️'],
    ['patriot', 'Stadion Patriot', '⚽'], ['galaxy', 'Grand Galaxy Park', '🌳'], ['spklubk', 'SPKLU Umum Bekasi', '⚡'], ['metmall', 'Metropolitan Mall', '🏬'], ['harapan', 'Harapan Indah', '🏘️'], ['poolbekasi', 'Pool Depot Bekasi', '🚖']]],
  ['CI', 'Cibitung', 760, -110, 110, 110, [
    ['tambun', 'Tambun', '🏘️'], ['grandwisata', 'Grand Wisata', '🏘️'], ['mm2100', 'Kawasan MM2100', '🏭'], ['stcibitung', 'Stasiun Cibitung', '🚉']]],
  ['CL', 'Cilincing · Marunda', 400, -110, 220, 110, [
    ['cilincing', 'Pantai Cilincing', '🏖️'], ['marunda', 'Rumah Si Pitung', '🏠'], ['kbn', 'KBN Marunda', '🏭'], ['jic', 'Jakarta Islamic Centre', '🕌']]],
  ['CK', 'Cikarang', 950, 200, 110, 120, [
    ['jababeka', 'Kawasan Jababeka', '🏭'], ['lippocikarang', 'Lippo Cikarang', '🏙️'], ['deltamas', 'Kota Deltamas', '🏘️'], ['aeondeltamas', 'AEON Mall Deltamas', '🛍️'], ['stcikarang', 'Stasiun Cikarang', '🚉']]],
  ['BG', 'Bogor', 965, 760, 120, 130, [
    ['kebunraya', 'Kebun Raya Bogor', '🌳'], ['istanabogor', 'Istana Bogor', '🏛️'], ['stbogor', 'Stasiun Bogor', '🚉'], ['botani', 'Botani Square', '🛍️'],
    ['ipb', 'IPB Dramaga', '🎓'], ['puncak', 'Puncak', '⛰️'], ['sentul', 'Sirkuit Sentul', '🏎️'], ['aeonsentul', 'AEON Mall Sentul', '🛍️'], ['pakansari', 'Stadion Pakansari', '⚽']]]
];

// ---------- jalan tol ----------
const J = 'j';
export const TOLLS = {
  td: { n: 'Tol Dalam Kota', fee: 2 },
  jr: { n: 'JORR', fee: 3 },
  j2: { n: 'JORR 2', fee: 4 },
  sd: { n: 'Tol Prof. Sedyatmo', fee: 3 },
  jt: { n: 'Tol Jakarta–Tangerang', fee: 3 },
  jc: { n: 'Tol Jakarta–Cikampek', fee: 3 },
  jg: { n: 'Tol Jagorawi', fee: 3 },
  da: { n: 'Tol Depok–Antasari', fee: 2 }
};
// Polyline tol: [jenis, titik...]
const TOLL_LINES = [
  ['td', [240, 240], [520, 240], [520, 520], [240, 520], [240, 240]],
  ['jr', [70, 70], [690, 70], [690, 690], [70, 690], [70, 70]],
  ['j2', [-140, 240], [-140, 900], [900, 900], [900, -140], [470, -140]], // tapal kuda, terbuka di utara
  ['sd', [240, 240], [35, 240]],
  ['jt', [240, 520], [35, 520]],
  ['jc', [520, 240], [925, 240]],
  ['jg', [520, 520], [935, 520], [935, 850]],
  ['da', [690, 600], [725, 600], [725, 790]]
];
for (const L of TOLL_LINES) for (let i = 1; i < L.length; i++) L[i] = [sc(L[i][0]), sc(L[i][1])];
// Papan nama ruas (nama asli ruas tol): [jenis, nama, a, b]
export const SIGNS = [
  ['td', 'Cawang–Tomang–Pluit', 380, 520], ['td', 'Cawang–Tj. Priok–Pluit', 380, 240],
  ['jr', 'JORR W1', 70, 200], ['jr', 'JORR W2 Utara', 70, 470], ['jr', 'JORR S', 420, 690], ['jr', 'JORR E', 690, 420], ['jr', 'Akses Tanjung Priok', 300, 70],
  ['j2', 'Cengkareng–Kunciran', -140, 520], ['j2', 'Kunciran–Serpong', 120, 900], ['j2', 'Serpong–Cinere', 420, 900], ['j2', 'Cinere–Jagorawi', 760, 900],
  ['j2', 'Cimanggis–Cibitung', 900, 400], ['j2', 'Cibitung–Cilincing', 700, -140],
  ['sd', 'Prof. Sedyatmo', 150, 240], ['jt', 'Jakarta–Tangerang', 150, 520], ['jc', 'Jakarta–Cikampek', 610, 240], ['jg', 'Jagorawi', 610, 520], ['da', 'Depok–Antasari', 725, 700]
];
for (const sg of SIGNS) { sg[2] = sc(sg[2]); sg[3] = sc(sg[3]); }
// Jembatan jalan biasa antarpulau: [pulau A, pulau B, koordinat silang]
const LINKS = [
  ['JP', 'LR', 300], ['JP', 'KG', 450], ['JP', 'CH', 300], ['JP', 'SS', 400], ['JP', 'GS', 400], ['JP', 'CH', 450], ['JP', 'SS', 300],
  ['JU', 'LR', 150], ['LR', 'KG', 170], ['KG', 'JT', 150], ['JT', 'CH', 600], ['CH', 'JS', 600], ['SS', 'JS', 600], ['JB', 'SS', 600], ['GS', 'JB', 150], ['JU', 'GS', 150],
  ['AP', 'JU', 180], ['TG', 'GS', 460], ['AP', 'GS', 300], ['TG', 'JB', 590], ['JB', 'SB', 150], ['SS', 'SB', 290], ['SS', 'BC', 440], ['JS', 'BC', 620],
  ['CH', 'BK', 340], ['JS', 'CB', 620], ['CL', 'JT', 590], ['CL', 'KG', 450], ['CI', 'BK', 815], ['CL', 'CI', -55],
  ['AP', 'TG', -55], ['TG', 'KR', -55], ['KR', 'SB', 815], ['SB', 'BC', 815], ['BC', 'DP', 815], ['CB', 'DP', 815], ['BK', 'CB', 815],
  ['BK', 'CK', 290], ['DP', 'BG', 815]
];
for (const l of LINKS) l[2] = sc(l[2]);
// Jalan biasa penghubung ujung tol ke pulau: [[a,b],[a,b]]
// Gerbang tol: hanya di titik ini jembatan jalan biasa tersambung ke tol. Persilangan lain lewat di bawah tol
// (tidak ada simpang), supaya perjalanan tol memakai ruas panjang dari gerbang ke gerbang.
const GATES = new Set([
  '300,240', '520,300', '400,520', '240,400', // Tol Dalam Kota
  '70,180', '70,460', '150,690', '440,690', '690,620', '690,340', '590,70', // JORR
  '900,290', '900,815', // JORR 2 (selain kedua ujungnya)
  '150,520', '600,240', '815,240', '600,520', '815,520', '935,815', '725,620' // radial
].map((k) => k.split(',').map((v) => sc(+v)).join(',')));
const RAMPS = [
  [[sc(35), sc(240)], [sc(0) - INS, sc(240)]], [[sc(35), sc(520)], [sc(0) - INS, sc(520)]], [[sc(925), sc(240)], [sc(950) + INS, sc(240)]], [[sc(935), sc(850)], [sc(965) + INS, sc(850)]],
  [[sc(660) - INS, sc(600)], [sc(690), sc(600)]], [[sc(725), sc(790)], [sc(760) + INS, sc(790)]], [[sc(-140), sc(240)], [sc(-110) + INS, sc(240)]], [[sc(470), sc(-140)], [sc(470), sc(-110) + INS]]
];

// ---------- pembangun jaringan ----------
export const ISL = {};
const PLACE_DEF = {};
const segs = []; // { p:[a,b], q:[a,b], t }
for (const [k, n, a00, b00, sa0, sb0, places] of ISLANDS) {
  const a0 = sc(a00), b0 = sc(b00), sa = sc(a00 + sa0) - sc(a00), sb = sc(b00 + sb0) - sc(b00);
  const r = { a0: a0 + INS, b0: b0 + INS, a1: a0 + sa - INS, b1: b0 + sb - INS };
  ISL[k] = { k, n, a0, b0, sa, sb, ring: r, depth: a0 + b0 + sa + sb };
  const ringPts = [[r.a0, r.b0], [r.a1, r.b0], [r.a1, r.b1], [r.a0, r.b1]];
  for (let i = 0; i < 4; i++) segs.push({ p: ringPts[i], q: ringPts[(i + 1) % 4], t: J });
  const la = r.a1 - r.a0, lb = r.b1 - r.b0, per = 2 * (la + lb);
  places.forEach(([key, name, icon, o = {}], i) => {
    let d = (o.at != null ? o.at : (i + 0.5) / places.length) * per;
    let a, b, ia = 0, ib = 0;
    if (d < la) { a = r.a0 + d; b = r.b0; ib = 1; }
    else if ((d -= la) < lb) { a = r.a1; b = r.b0 + d; ia = -1; }
    else if ((d -= lb) < la) { a = r.a1 - d; b = r.b1; ib = -1; }
    else { d -= la; a = r.a0; b = r.b1 - d; ia = 1; }
    PLACE_DEF[key] = { n: name, i: icon, isl: k, a: Math.round(a), b: Math.round(b), ia, ib, node: o.node || key, noBadge: !!o.noBadge };
  });
}
function islandSideFacing(A, B, axisA) {
  // jalan lingkar A yang menghadap B (sepanjang sumbu a bila axisA, selain itu sumbu b)
  return axisA ? (B.a0 >= A.a0 + A.sa ? A.ring.a1 : A.ring.a0) : (B.b0 >= A.b0 + A.sb ? A.ring.b1 : A.ring.b0);
}
for (const [x, y, c] of LINKS) {
  const A = ISL[x], B = ISL[y];
  const overlapB = Math.max(A.b0, B.b0) < Math.min(A.b0 + A.sb, B.b0 + B.sb);
  if (overlapB) segs.push({ p: [islandSideFacing(A, B, true), c], q: [islandSideFacing(B, A, true), c], t: J });
  else segs.push({ p: [c, islandSideFacing(A, B, false)], q: [c, islandSideFacing(B, A, false)], t: J });
}
for (const [p, q] of RAMPS) segs.push({ p, q, t: J });
// tempat yang terlalu dekat dengan sambungan jembatan/tanjakan digeser sedikit di sepanjang jalan lingkar
{
  const ends = [];
  for (const s of segs) if (s.t === J) ends.push(s.p, s.q);
  for (const k in PLACE_DEF) {
    const d = PLACE_DEF[k], r = ISL[d.isl].ring;
    for (let tries = 0; tries < 4; tries++) {
      const hit = ends.find((e) => Math.abs(e[0] - d.a) + Math.abs(e[1] - d.b) < 9 && (e[0] !== d.a || e[1] !== d.b || true));
      if (!hit) break;
      if (d.ib) { const dir = d.a - hit[0] >= 0 ? 1 : -1; let na = hit[0] + dir * 10; if (na > r.a1 - 4 || na < r.a0 + 4) na = hit[0] - dir * 10; d.a = na; }
      else { const dir = d.b - hit[1] >= 0 ? 1 : -1; let nb = hit[1] + dir * 10; if (nb > r.b1 - 4 || nb < r.b0 + 4) nb = hit[1] - dir * 10; d.b = nb; }
    }
  }
}
for (const [t, ...pts] of TOLL_LINES) for (let i = 1; i < pts.length; i++) segs.push({ p: pts[i - 1], q: pts[i], t });

const key2 = (a, b) => a + ',' + b;
const nodeAt = {}; // "a,b" -> id
export const NODES = {};
for (const k in PLACE_DEF) { const d = PLACE_DEF[k]; NODES[d.node] = [d.a, d.b]; nodeAt[key2(d.a, d.b)] = d.node; }
let nid = 0;
const idFor = (a, b) => { const k = key2(a, b); if (!nodeAt[k]) { const id = 'n' + nid++; nodeAt[k] = id; NODES[id] = [a, b]; } return nodeAt[k]; };
const alongA = (s) => s.p[1] === s.q[1];
const onSeg = (s, a, b) => (alongA(s) ? b === s.p[1] && a >= Math.min(s.p[0], s.q[0]) && a <= Math.max(s.p[0], s.q[0]) : a === s.p[0] && b >= Math.min(s.p[1], s.q[1]) && b <= Math.max(s.p[1], s.q[1]));
export const EDGES = [];
for (const s of segs) {
  const pts = [s.p, s.q];
  for (const k in PLACE_DEF) { const d = PLACE_DEF[k]; if (s.t === J && onSeg(s, d.a, d.b)) pts.push([d.a, d.b]); }
  for (const o of segs) {
    if (o === s) continue;
    for (const e of [o.p, o.q]) if (onSeg(s, e[0], e[1])) pts.push(e);
    if (alongA(o) !== alongA(s)) {
      const x = alongA(s) ? [o.p[0], s.p[1]] : [s.p[0], o.p[1]];
      const mixed = (s.t === J) !== (o.t === J);
      if (onSeg(s, x[0], x[1]) && onSeg(o, x[0], x[1]) && (!mixed || GATES.has(key2(x[0], x[1])))) pts.push(x);
    }
  }
  const i0 = alongA(s) ? 0 : 1;
  const uniq = [...new Map(pts.map((p) => [key2(p[0], p[1]), p])).values()].sort((u, v) => u[i0] - v[i0]);
  for (let i = 1; i < uniq.length; i++) EDGES.push([idFor(...uniq[i - 1]), idFor(...uniq[i]), s.t]);
}

// ---------- proyeksi & ukuran dunia ----------
let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
const grow = (a, b) => { minU = Math.min(minU, a - b); maxU = Math.max(maxU, a - b); minV = Math.min(minV, a + b); maxV = Math.max(maxV, a + b); };
for (const k in ISL) { const i = ISL[k]; grow(i.a0, i.b0); grow(i.a0 + i.sa, i.b0); grow(i.a0, i.b0 + i.sb); grow(i.a0 + i.sa, i.b0 + i.sb); }
for (const k in NODES) grow(...NODES[k]);
const MX = 70, TOP = 190, BOT = 160;
export const O = [Math.round(MX - minU * C), Math.round(TOP - minV / 2)];
export const VIEW = { W: Math.round((maxU - minU) * C + 2 * MX), H: Math.round((maxV - minV) / 2 + TOP + BOT) };
export const P = (o, a, b, z = 0) => [o[0] + (a - b) * C, o[1] + (a + b) * 0.5 - z];
export const W2S = (a, b, z = 0) => P(O, a, b, z);
for (const k in ISL) ISL[k].o = W2S(ISL[k].a0, ISL[k].b0);

export const ROAD_W = 16;
export const isToll = (t) => t !== J;

// Tempat (titik jemput/antar) dengan ikon.
const DEF = PLACE_DEF;
export const PLACES = DEF;
export const START = 'residence';

export function makePads() {
  const out = {};
  const cx = {};
  for (const k in ISL) { const i = ISL[k]; cx[k] = W2S(i.a0 + i.sa / 2, i.b0 + i.sb / 2)[0]; }
  for (const k in DEF) {
    const [a, b] = NODES[DEF[k].node];
    const [x, y] = W2S(a, b);
    out[k] = { ...DEF[k], k, a, b, x, y, side: x < cx[DEF[k].isl] - 4 ? 'kiri' : 'kanan' };
  }
  return out;
}
export const PAD_NODE = Object.fromEntries(Object.entries(DEF).map(([k, v]) => [k, v.node]));
export const padKey = (k) => (PAD_NODE[k] ? k : START); // posisi lama (versi sebelumnya) -> Langit Residence

// Tempat yang bisa jadi titik jemput/antar penumpang.
// Pool depot (mengikuti depot Green SM Jabodetabek di situs): tempat taksi diambil & dikembalikan. Kode untuk nomor lambung.
export const DEPOTS = {
  kemayoran: { n: 'Kemayoran', pad: 'pool', kode: 'KM' },
  cinere: { n: 'Cinere', pad: 'poolcinere', kode: 'CN' },
  kapuk: { n: 'Kapuk', pad: 'poolkapuk', kode: 'KP' },
  joglo: { n: 'Joglo', pad: 'pooljoglo', kode: 'JG' },
  bekasi: { n: 'Bekasi', pad: 'poolbekasi', kode: 'CT' },
  angkasa: { n: 'Angkasa (sementara)', pad: 'poolangkasa', kode: 'CA', ket: 'Depot sementara di Jl. Angkasa, Kemayoran' },
  cengkareng: { n: 'Cengkareng (Bandara)', pad: 'poolcengkareng', kode: 'CG', ket: 'Bandara Soekarno-Hatta' }
};
export const DEPOT_DEFAULT = 'kemayoran';
// Nomor lambung: 2 huruf kode depot + 5 angka, misalnya KM 01234.
export const LAMBUNG_DIGITS = 5;
export const lambungOf = (depot, no) => (no ? (DEPOTS[depot] || DEPOTS[DEPOT_DEFAULT]).kode + ' ' + no : '');
const POOL_PADS = Object.values(DEPOTS).map((d) => d.pad).filter((k) => k !== 'pool');
// SPKLU umum (milik pihak lain): lebih mahal, tanpa antrean panjang
export const SPKLU_UMUM = ['spkluap', 'spklujs', 'spklubk'];
// Setiap stasiun KRL punya SPKLU umum (tarif umum, tanpa antrean panjang). Stasiun tetap bisa jadi titik jemput/antar.
export const SPKLU_STASIUN = ['manggarai', 'jatinegara', 'dukuhatas', 'depokbaru', 'stbogor', 'stbekasi', 'stcibitung', 'stcikarang', 'poris', 'jurangmangu', 'stserpong'];
export const isSpkluUmum = (k) => SPKLU_UMUM.includes(k) || SPKLU_STASIUN.includes(k);
// Jalur kereta layang mengikuti konsep rute KRL Jabodetabek: urutan stasiun per lintas.
export const KRL = [
  { n: 'Lintas Bogor', c: '#e5484d', st: ['manggarai', 'depokbaru', 'stbogor'] },
  { n: 'Lintas Cikarang', c: '#2563eb', st: ['dukuhatas', 'manggarai', 'jatinegara', 'stbekasi', 'stcibitung', 'stcikarang'] },
  { n: 'Lintas Tangerang', c: '#8b5a2b', st: ['dukuhatas', 'poris'] },
  { n: 'Lintas Rangkasbitung', c: '#16a34a', st: ['dukuhatas', 'jurangmangu', 'stserpong'] }
];
export const STOCKYARD = 'stockyard'; // Stockyard Gunung Sindur: mitra driver baru mengambil unit taksinya di sini
export const STOPS = Object.keys(DEF).filter((k) => !['spklu', 'antre', 'bengkel', 'residence', STOCKYARD, ...SPKLU_UMUM, ...POOL_PADS].includes(k));
// POI Taksi: tempat mangkal saat belum ada penumpang. Order datang lebih cepat di POI.
export const POI = {
  livingworld: 'Living World Alam Sutera', qbig: 'QBIG BSD', aeondeltamas: 'AEON Deltamas Cikarang', aeonsentul: 'AEON Sentul', aeon: 'AEON BSD',
  jgc: 'AEON Jakarta Garden City', galaxy: 'Grand Galaxy Park Bekasi', metmall: 'Metropolitan Mall Bekasi', tsm: 'TSM Cibubur', ashta: 'Ashta District 8',
  kcic: 'KCIC Halim', lippokemang: 'Lippo Mall Kemang', lmn: 'Lippo Mall Nusantara', blokm: 'Blok M', itckuningan: 'ITC Kuningan', lotteave: 'Lotte Avenue',
  ciputraworld: 'Ciputra World 2', jatinegara: 'Stasiun Jatinegara', tangcity: 'TangCity Mall', pikave: 'PIK Avenue', moi: 'Mall of Indonesia', dukuhatas: 'Event MRT Dukuh Atas'
};
export const POI_WAIT = 0.6; // jeda menunggu order di POI (x)
export const GAME_RATE = 0.5; // menit Kota Langit per detik nyata (dipakai jam & waktu tempuh)
export const KM = 45 * SC; // satuan dunia per km
export const KWH = 40; // kapasitas baterai (kWh)
export const KM_PER_KWH = 6; // efisiensi: 1 kWh = 6 km -> jarak penuh 240 km
export const DRAIN = 100 / (KWH * KM_PER_KWH); // % baterai per km
// Waktu tempuh per satuan dunia (ms): tol lebih cepat dari jalan biasa.
// Dibuat pelan supaya gerak taksi halus: jalan biasa ±67 satuan/detik, tol ±2x lebih cepat.
// Waktu tempuh (menit Kota Langit per km): tol 1, dalam kota 2, dalam kota jam sibuk 5. Nilai = ms nyata per satuan dunia.
const MS_PER_KM = (gm) => (gm * 60000) / (GAME_RATE * 60) / KM;
export const SPEED = { j: 0, td: 0, jr: 0, j2: 0, sd: 0, jt: 0, jc: 0, jg: 0, da: 0 };
for (const k of Object.keys(SPEED)) SPEED[k] = MS_PER_KM(k === 'j' ? 2 : 1);
// Browser: jalan dalam kota melambat saat jam sibuk (server tetap memakai waktu normal sebagai batas minimum).
export const setSibuk = (on) => { SPEED.j = MS_PER_KM(on ? 5 : 2); };
export const segLen = (p, q) => Math.abs(NODES[p][0] - NODES[q][0]) + Math.abs(NODES[p][1] - NODES[q][1]);
const ADJ = {};
const ETYPE = {};
for (const [p, q, t] of EDGES) {
  (ADJ[p] = ADJ[p] || []).push([q, t]);
  (ADJ[q] = ADJ[q] || []).push([p, t]);
  ETYPE[p + '|' + q] = t; ETYPE[q + '|' + p] = t;
}
export const NEIGHBORS = ADJ;
export const edgeType = (p, q) => ETYPE[p + '|' + q] || J;
// Jarak lurus (Manhattan) antar tempat, untuk memilih order yang dekat tanpa menghitung rute.
export const manhattan = (k1, k2) => Math.abs(DEF[k1].a - DEF[k2].a) + Math.abs(DEF[k1].b - DEF[k2].b);

// Rute untuk pengemudi: lewat tol hanya bila menghemat waktu minimal 15% dibanding jalan biasa (seperti driver sungguhan).
export function shortestPath(from, to, tol = false) {
  const r0 = dijkstra(from, to, false);
  if (!tol || !r0) return r0;
  const r1 = dijkstra(from, to, true);
  return r1 && r1.fee && r1.ms <= r0.ms * 0.85 ? r1 : r0;
}
// Rute tercepat (tol boleh) atau rute jalan biasa saja (tol = false). Dijkstra dengan antrean biner.
function dijkstra(from, to, tol) {
  if (from === to) return { nodes: [from], len: 0, ms: 0, fee: 0, tolls: [] };
  const d = { [from]: 0 }, prev = {}, done = new Set();
  const h = [[0, from]];
  const push = (x) => { h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const pop = () => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
  let found = false;
  while (h.length) {
    const [du, u] = pop();
    if (done.has(u)) continue;
    if (u === to) { found = true; break; }
    done.add(u);
    for (const [v, t] of ADJ[u] || []) {
      if (!tol && t !== J) continue;
      const nd = du + segLen(u, v) * SPEED[t];
      if (d[v] === undefined || nd < d[v]) { d[v] = nd; prev[v] = u; push([nd, v]); }
    }
  }
  if (!found) return null;
  const nodes = [to];
  while (nodes[0] !== from) nodes.unshift(prev[nodes[0]]);
  return summarize(nodes);
}
// Panjang, waktu tempuh, dan tarif tol (dibayar sekali per masuk ruas tol yang berbeda).
export function summarize(nodes) {
  let len = 0, ms = 0, fee = 0, last = J;
  const tolls = [];
  for (let i = 1; i < nodes.length; i++) {
    const t = edgeType(nodes[i - 1], nodes[i]), l = segLen(nodes[i - 1], nodes[i]);
    len += l; ms += l * SPEED[t];
    if (t !== J && t !== last) { fee += TOLLS[t].fee; tolls.push(t); }
    last = t;
  }
  return { nodes, len, ms: Math.round(ms), fee, tolls };
}
export function padRoute(fromPad, toPad, tol = false) {
  return shortestPath(PAD_NODE[padKey(fromPad)], PAD_NODE[padKey(toPad)], tol);
}

// Bayaran dihitung dari jarak jalan biasa (adil, tidak tergantung pilihan tol).
// Tarif 2 koin per 3 km (hanya saat ada penumpang), dibulatkan ke atas ke koin utuh per perjalanan.
export const payFor = (len2) => Math.max(1, Math.ceil((len2 / KM) * 2 / 3));
// Bagi hasil tarif: 58% perusahaan, 42% pengemudi (koin boleh desimal 1 angka). Tips 100% pengemudi; tol & parkir dibayar pelanggan.
export const BAGI_DRIVER = 0.42;
export const bagianDriver = (fare) => Math.round(Number(fare || 0) * BAGI_DRIVER * 10) / 10;
export const r1 = (x) => Math.round(Number(x || 0) * 10) / 10;
// Lama berkendara satu kaki (ms, kecepatan normal): mulai + berhenti + jalan.
export const driveMs = (route) => 900 + (route ? route.ms : 0);
// Server menolak penyelesaian lebih cepat dari ini (75% waktu kedua kaki).
export const minTripMs = (r1, r2) => Math.round(0.75 * (driveMs(r1) + driveMs(r2)));

// Biaya isi penuh 40 kWh & lama isi penuh (menit Kota Langit). Surya 1 koin = 8 kWh, Reguler 1 koin = 4 kWh, Fast 1 koin = 2 kWh.
export const CHARGE = { sun: { cost: 5, min: 60 }, reg: { cost: 10, min: 40 }, fast: { cost: 20, min: 15 }, petir: { cost: 20, min: 5 } };
// Tarif SPKLU Taksi Langit (Langit Residence): diskon 50% pukul 06.00–23.00, GRATIS 23.00–06.00 (jam Kota Langit),
// tetapi antreannya panjang, apalagi malam hari. SPKLU umum lebih mahal (×2) tanpa antrean panjang; hanya Reguler & Fast.
// SPKLU Taksi Langit = SPKLU gratis wilayah ini (Surya & Reguler, antrean paling lama). SPKLU umum: Surya, Reguler, Fast berbayar.
export const SPKLU_GRATIS = () => true;
export function tarifIsi(type, h, umum, pct = 100) {
  const c = CHARGE[type]; if (!c) return null;
  if (!umum) return type === 'reg' || type === 'sun' ? 0 : null;
  if (type === 'petir') return null;
  return Math.round(c.cost * Math.max(0, Math.min(100, Number(pct) || 0)) / 10) / 10; // sebanding kWh yang diisi
}
// Antrean SPKLU Taksi Langit: jumlah taksi di depanmu (malam lebih panjang). r = angka acak 0..1
export const antreanSpklu = (h, r) => 4 + Math.floor(r * 4) + (h >= 21 || h < 6 ? 2 : 0);
export const BONUS_DAFTAR = 45; // koin untuk driver baru Kota Langit (game) setelah lulus SIM Langit
export const SKIP_COST = 4;
export const DEREK_COST = 50; // derek balon udara saat kehabisan baterai
export const SERVIS_COST = 15; // servis tiap 1.000 km; kondisi turun 0,1% per km
export const SERVIS_KM = 1000;
export const BENGKEL_BUKA = (h) => h >= 8 && h < 15; // Bengkel Langit buka 08.00–15.00
export const CUCI_COST = 4; // cuci mobil di dekat SPKLU
export const KOPI_COST = 2; // kopi: lanjut kerja >8 jam & wajib saat shift malam
export const KOPI_MIN = 4 * 60; // satu kopi berlaku 4 jam Kota Langit
export const shiftMalam = (h) => h >= 21 || h < 5;

// ---------- jam & cuaca Kota Langit (sama untuk semua pemain, dihitung dari waktu server) ----------
// 2 detik nyata = 1 menit Kota Langit -> 1 jam Kota Langit = 2 menit nyata, 1 hari = 48 menit nyata.
export const GAME_EPOCH = Date.UTC(2026, 10, 1, 0, 0, 0); // hari ke-1, pukul 06.00
export function gameClock(nowMs) {
  const mins = ((nowMs - GAME_EPOCH) / 1000) * GAME_RATE + 6 * 60;
  const day = Math.floor(mins / 1440) + 1;
  const m = ((mins % 1440) + 1440) % 1440;
  return { day, h: Math.floor(m / 60), m: Math.floor(m % 60), minutes: m };
}
// Cuaca berganti tiap 3 jam Kota Langit, acak tapi tetap (sama di semua perangkat).
export const WEATHER = {
  cerah: { n: 'Cerah', ico: '☀️' },
  berawan: { n: 'Berawan', ico: '⛅' },
  hujan: { n: 'Hujan', ico: '🌧️', slow: 1.15 },
  badai: { n: 'Badai petir', ico: '⛈️', slow: 1.3 }
};
function hash32(n) {
  let x = n | 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
export function weatherAt(nowMs) {
  const g = gameClock(nowMs);
  const block = (g.day * 8) + Math.floor(g.h / 3);
  const r = hash32(block * 2654435761);
  const k = r < 0.5 ? 'cerah' : r < 0.84 ? 'berawan' : r < 0.97 ? 'hujan' : 'badai'; // hujan ±1–2 kali per hari
  return { k, ...WEATHER[k] };
}

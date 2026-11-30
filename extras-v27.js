// Taksi Langit — Advanced Modular Features v27
const LANG_KEY = 'gsm_lang_pref_v1';
const SHORT_SITE_URL = 'https://' + 'bit.ly/taksilangit';
const MAPS_SEARCH_BASE = 'https://' + 'www.google.com/maps/search/?api=1&query=';

export function getSavedLang() {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v === 'en' || v === 'id') return v;
  } catch (e) {}
  return 'id';
}

export function saveLang(lang) {
  const next = lang === 'en' ? 'en' : 'id';
  try { localStorage.setItem(LANG_KEY, next); } catch (e) {}
  if (document.documentElement) document.documentElement.lang = next;
  return next;
}

export const I18N = {
  id: {
    brandSub: 'Mitra Driver Taksi Listrik · Bandara Soekarno-Hatta',
    tabs: {
      'daftar-driver': 'Daftar Driver',
      'misi-hijau': 'Misi Hijau EV',
      ringkasan: 'Ringkasan',
      keselamatan: 'Keselamatan',
      'panduan-mitra': 'Panduan Mitra',
      pendapatan: 'Pendapatan',
      rute: 'Rute & Peta',
      statistik: 'Statistik',
      prestasi: 'Prestasi'
    },
    shareClean: 'Bagikan Energi Bersih',
    installBtn: 'Pasang App',
    shareBtn: 'Bagikan',
    qrBtn: '📱 Kartu QR Kabin',
    interestBtn: '📝 Tertarik Buat Kampanye Ini?',
    ecoBannerKicker: '🌿 Misi Hijau EV · Taksi Langit',
    ecoTitle: 'Penjaga Langit Biru · Misi Hijau EV',
    oneUnitBadge: '1 Unit EV',
    oneUnitText: 'Seluruh penghematan emisi di bawah ini dihasilkan <b>hanya dari 1 unit kendaraan taksi listrik Green SM (VinFast VF e34)</b> yang beroperasi dari Bandara Soekarno-Hatta.',
    ecoLead: 'Bayangkan dampaknya bila semakin banyak perjalanan beralih ke mobil listrik: dari <b>1 unit taksi saja</b>, sudah ribuan liter BBM yang dihemat—setara dengan penanaman ratusan pohon—tanpa asap knalpot.',
    pickupTitle: 'Panduan Penjemputan Bandara Soekarno-Hatta',
    pickupSub: 'Informasi praktis bagi penumpang yang baru mendarat di Terminal 1, 2, maupun Terminal 3.',
    routeTblTitle: 'Estimasi Jarak, Waktu Tempuh, Tol & Hemat Emisi Rute Populer',
    routeTblSub: 'Acuan perkiraan perjalanan, ruas tol Golongan I, dan kontribusi hijau dari Bandara Soekarno-Hatta.',
    thDest: 'Tujuan Populer',
    thDist: 'Jarak',
    thNormal: 'Normal',
    thPeak: 'Jam Sibuk',
    thTollRoad: 'Ruas Tol Utama',
    thTollFee: 'Est. Tol (Gol. I)',
    thCo2: 'Hemat CO₂',
    tollNote: '💳 <b>Catatan Tol (Golongan I):</b> Biaya tol merupakan perkiraan acuan di luar argo perjalanan (dibayar sesuai struk gerbang tol / aplikasi). Mitra disarankan menjaga saldo e-Toll minimal <b>Rp 150.000</b> sebelum memulai shift bandara.'
  },
  en: {
    brandSub: '100% Electric Airport Taxi · Soekarno-Hatta Int’l Airport',
    tabs: {
      'daftar-driver': 'Become a Driver',
      'misi-hijau': 'Green EV Mission',
      ringkasan: 'Overview',
      keselamatan: 'Road Safety',
      'panduan-mitra': 'Driver Guide',
      pendapatan: 'Earnings',
      rute: 'Routes & Map',
      statistik: 'Career Stats',
      prestasi: 'Awards'
    },
    shareClean: 'Share Clean Energy',
    installBtn: 'Install App',
    shareBtn: 'Share',
    qrBtn: '📱 Cabin QR Card',
    interestBtn: '📝 Want a Campaign Like This?',
    ecoBannerKicker: '🌿 Green EV Mission · Taksi Langit',
    ecoTitle: 'Blue Sky Guardian · Green EV Mission',
    oneUnitBadge: '1 Single EV',
    oneUnitText: 'All emission savings below are achieved by <b>just 1 single Green SM electric taxi unit (VinFast VF e34)</b> operating from Soekarno-Hatta International Airport.',
    ecoLead: 'Imagine the collective impact as more rides switch to EVs: from <b>just 1 taxi unit</b>, thousands of liters of fuel have been saved—equal to planting hundreds of trees—with zero tailpipe smoke.',
    pickupTitle: 'Soekarno-Hatta Airport Pickup Guide',
    pickupSub: 'Quick arrival guide for passengers landing at Terminal 1, Terminal 2, or Terminal 3.',
    routeTblTitle: 'Popular Routes: Distance, Travel Time, Toll & CO₂ Savings',
    routeTblSub: 'Estimated airport transfers, Class I toll roads, and green impact from Soekarno-Hatta Airport.',
    thDest: 'Destination',
    thDist: 'Distance',
    thNormal: 'Normal',
    thPeak: 'Peak Hours',
    thTollRoad: 'Main Toll Roads',
    thTollFee: 'Est. Toll (Class I)',
    thCo2: 'CO₂ Saved',
    tollNote: '💳 <b>Toll Note (Class I):</b> Toll fees are approximate references outside the metered/app fare (billed per official toll receipt). Drivers are advised to keep at least <b>Rp 150,000</b> e-Toll balance before starting an airport shift.'
  }
};

export function tr(lang, key) {
  const dict = I18N[lang === 'en' ? 'en' : 'id'] || I18N.id;
  return dict[key] !== undefined ? dict[key] : (I18N.id[key] || key);
}

// =========================================================================
// 2. TOLL ROAD & GOLONGAN I FEE REFERENCE FOR THE 8 POPULAR AIRPORT ROUTES
// =========================================================================
export const ROUTE_TOLL_MAP = {
  pik: { road: 'Tol Soedijatmo (Exit Kamal/PIK)', fee: 'Rp 8.500 – 17.000' },
  sudirman: { road: 'Tol Soedijatmo + Tol Dalam Kota', fee: 'Rp 19.500 – 28.000' },
  scbd: { road: 'Tol Soedijatmo + Tol Dalam Kota (Semanggi)', fee: 'Rp 19.500 – 28.000' },
  bsd: { road: 'Tol Soedijatmo + JORR W2 + Kunciran–Serpong', fee: 'Rp 36.000 – 48.000' },
  jaksel: { road: 'Tol Soedijatmo + JORR W2 / Dalam Kota', fee: 'Rp 25.500 – 38.000' },
  depok: { road: 'Tol Soedijatmo + JORR + Tol Desari / Cijago', fee: 'Rp 38.000 – 54.000' },
  bekasi: { road: 'Tol Soedijatmo + Dalam Kota / JORR + Japek', fee: 'Rp 32.000 – 45.000' },
  bogor: { road: 'Tol Soedijatmo + JORR + Tol Jagorawi', fee: 'Rp 34.000 – 48.000' }
};

// =========================================================================
// 3. STRATEGIC SPKLU FAST-CHARGING DIRECTORY (JABODETABEK & SOETTA)
// =========================================================================
export const SPKLU_ZONES = [
  { id: 'all', lbl: 'Semua Zona (10)' },
  { id: 'soetta', lbl: '✈️ Bandara & Tangerang' },
  { id: 'jakarta', lbl: '🏙️ Jakarta' },
  { id: 'tangsel', lbl: '🛣️ BSD & Tangsel' },
  { id: 'bodetabek', lbl: '🌿 Bekasi · Depok · Bogor' }
];

export const SPKLU_STATIONS = [
  {
    zone: 'soetta',
    name: 'SPKLU Area Bandara Soekarno-Hatta (T3 & Perimeter)',
    power: 'DC 60–120 kW · CCS2',
    hours: '24 Jam',
    area: 'Bandara Soekarno-Hatta',
    note: 'Titik paling strategis untuk top-up cepat di sela gelombang kedatangan T1–T3. Cek ketersediaan slot di aplikasi sebelum merapat.',
    mapsQuery: 'SPKLU Bandara Soekarno Hatta Terminal 3'
  },
  {
    zone: 'soetta',
    name: 'SPKLU PLN UP3 Tangerang / Kawasan TangCity',
    power: 'DC 50–60 kW · CCS2',
    hours: '24 Jam',
    area: 'Kota Tangerang',
    note: 'Akses mudah setelah mengantar penumpang ke arah Kota Tangerang/Cipondoh. Dekat tempat makan dan mushola.',
    mapsQuery: 'SPKLU PLN Tangerang'
  },
  {
    zone: 'jakarta',
    name: 'SPKLU PIK Avenue / Kawasan Pantai Indah Kapuk',
    power: 'DC 60 kW · CCS2',
    hours: '06.00 – 23.00 / 24 Jam',
    area: 'PIK · Jakarta Utara',
    note: 'Sangat ideal setelah mengantar rute PIK/Pluit sebelum kembali masuk jalur Tol Soedijatmo menuju bandara.',
    mapsQuery: 'SPKLU Pantai Indah Kapuk Jakarta Utara'
  },
  {
    zone: 'jakarta',
    name: 'SPKLU PLN UID Jaya (Gambir / Thamrin)',
    power: 'DC 60–200 kW · CCS2',
    hours: '24 Jam',
    area: 'Jakarta Pusat',
    note: 'Kapasitas banyak dengan fast charging bertenaga besar. Cocok setelah rute hotel Sudirman–Thamrin–Gambir.',
    mapsQuery: 'SPKLU PLN UID Jakarta Raya Gambir'
  },
  {
    zone: 'jakarta',
    name: 'SPKLU SCBD / Senayan City & FX Sudirman',
    power: 'DC 50–60 kW · CCS2',
    hours: '24 Jam',
    area: 'SCBD · Jakarta Selatan',
    note: 'Lokasi premium di pusat bisnis Jakarta Selatan; memudahkan top-up sambil menunggu peluang order arah barat.',
    mapsQuery: 'SPKLU Senayan SCBD Jakarta Selatan'
  },
  {
    zone: 'jakarta',
    name: 'SPKLU PLN Bulungan / Pondok Indah',
    power: 'DC 50–100 kW · CCS2',
    hours: '24 Jam',
    area: 'Jakarta Selatan',
    note: 'Strategis untuk rute Kebayoran, Kemang, hingga TB Simatupang. Area istirahat dan toilet tersedia.',
    mapsQuery: 'SPKLU PLN Bulungan Jakarta Selatan'
  },
  {
    zone: 'tangsel',
    name: 'SPKLU AEON Mall BSD City & The Breeze',
    power: 'DC 60 kW · CCS2',
    hours: '08.00 – 22.00 / 24 Jam',
    area: 'BSD · Tangerang Selatan',
    note: 'Wajib catat untuk rute BSD/Serpong. Bisa isi daya 20–30 menit sebelum kembali ke Soetta via Tol Kunciran–Serpong.',
    mapsQuery: 'SPKLU AEON Mall BSD City'
  },
  {
    zone: 'tangsel',
    name: 'SPKLU Bintaro Jaya Xchange (BXC)',
    power: 'DC 50–60 kW · CCS2',
    hours: '24 Jam',
    area: 'Bintaro · Tangsel',
    note: 'Dekat akses Tol Pondok Aren menuju JORR W2 ke arah bandara.',
    mapsQuery: 'SPKLU Bintaro Jaya Xchange'
  },
  {
    zone: 'bodetabek',
    name: 'SPKLU Rest Area KM 19 Tol Jakarta–Cikampek & PLN Bekasi',
    power: 'DC 60–200 kW · CCS2',
    hours: '24 Jam',
    area: 'Bekasi',
    note: 'Sangat membantu saat mengantar rute jauh Bekasi/Cikarang agar baterai tetap aman di atas 40% sebelum perjalanan balik.',
    mapsQuery: 'SPKLU Rest Area KM 19 Tol Jakarta Cikampek'
  },
  {
    zone: 'bodetabek',
    name: 'SPKLU Rest Area KM 10 / KM 38 Tol Jagorawi & PLN Bogor',
    power: 'DC 50–100 kW · CCS2',
    hours: '24 Jam',
    area: 'Depok · Sentul · Bogor',
    note: 'Titik pengisian utama jalur Depok–Sentul–Bogor dengan area istirahat luas, mushola, dan kedai kopi untuk mencegah microsleep.',
    mapsQuery: 'SPKLU Rest Area Tol Jagorawi'
  }
];

export function renderSpkluDirectoryHtml(activeZone) {
  const z = SPKLU_ZONES.some((x) => x.id === activeZone) ? activeZone : 'all';
  const list = z === 'all' ? SPKLU_STATIONS : SPKLU_STATIONS.filter((s) => s.zone === z);
  return `<section class="panel">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div>
        <h2>Direktori Titik SPKLU Fast Charging Strategis</h2>
        <p class="fineprint" style="margin:3px 0 0">Rujukan titik pengisian daya cepat (CCS2) di sekitar Bandara Soekarno-Hatta dan koridor utama Jabodetabek — ketuk <b>Buka di Maps</b> untuk navigasi langsung.</p>
      </div>
      <span class="hud-badge">CCS2 · DC Fast</span>
    </div>
    <div class="safe-cat-tabs" role="group" aria-label="Filter Zona SPKLU">${
      SPKLU_ZONES.map((zn) => `<button type="button" class="safe-cat-btn" data-spklu-zone="${zn.id}" aria-pressed="${z === zn.id}">${zn.lbl}</button>`).join('')
    }</div>
    <div class="spklu-grid">${list.map((st) => `<article class="spklu-card">
      <div>
        <div class="spklu-top">
          <div class="spklu-name">${st.name}</div>
          <span class="spklu-kw">${st.power}</span>
        </div>
        <div class="spklu-meta" style="margin-top:4px"><span>📍 ${st.area}</span><span>🕒 ${st.hours}</span></div>
        <p class="spklu-note" style="margin-top:6px">${st.note}</p>
      </div>
      <div class="spklu-foot">
        <span class="fineprint">Navigasi Google Maps</span>
        <a class="spklu-maps-btn" href="${MAPS_SEARCH_BASE}${encodeURIComponent(st.mapsQuery)}" target="_blank" rel="noopener noreferrer">📍 Buka di Maps ↗</a>
      </div>
    </article>`).join('')}</div>
  </section>`;
}

// =========================================================================
// 4. VLOG & CONTENT SHOWCASE (REUSES EXISTING SOCIAL LINKS FROM TL_SOCIAL_BAR)
// =========================================================================
export function renderVlogShowcaseHtml(lang, socialBarHtml) {
  const isEn = lang === 'en';
  const extractHref = (titleKey, fallback) => {
    const m = String(socialBarHtml || '').match(new RegExp('href="([^"]+)"[^>]*title="' + titleKey + '"', 'i'));
    return (m && m[1]) || fallback;
  };
  const ttUrl = extractHref('TikTok', SHORT_SITE_URL);
  const igUrl = extractHref('Instagram', SHORT_SITE_URL);
  const ytUrl = extractHref('YouTube', SHORT_SITE_URL);
  const fbUrl = extractHref('Facebook', SHORT_SITE_URL);

  const cards = [
    {
      plat: 'TikTok · 9:16',
      badge: '@taksi.langit',
      title: isEn ? 'Daily Vlog: Airport EV Driver Shift' : 'Daily Vlog: Keseharian Driver EV Bandara',
      desc: isEn
        ? 'Short vertical stories of daily airport shifts, charging routines, and mileage milestones with VinFast VF e34.'
        : 'Cerita vertikal 9:16 keseharian shift Bandara Soekarno-Hatta, rutinitas pengisian daya EV, dan pencapaian kilometer.',
      cta: isEn ? 'Watch on TikTok ↗' : 'Tonton di TikTok ↗',
      url: ttUrl
    },
    {
      plat: 'Instagram Reels',
      badge: '@taksi.langit',
      title: isEn ? 'Blue Sky Mission & 1-Unit CO₂ Impact' : 'Misi Hijau EV & Dampak 1 Unit Armada',
      desc: isEn
        ? 'Visual infographics, clean energy posters, and real carbon-saving updates from Soekarno-Hatta Airport.'
        : 'Infografis visual, poster energi bersih, serta pembaruan nyata penghematan emisi karbon dari 1 unit armada.',
      cta: isEn ? 'Follow Instagram ↗' : 'Lihat Instagram ↗',
      url: igUrl
    },
    {
      plat: 'YouTube',
      badge: '@TaksiLangit',
      title: isEn ? 'Airport Routes, EV Tips & Safety Guides' : 'Rute Bandara, Tips EV & Edukasi Keselamatan',
      desc: isEn
        ? 'Longer episodes covering Terminal 1–3 pickup flow, smooth EV driving techniques, and Jabodetabek road stories.'
        : 'Video lengkap seputar alur penjemputan Terminal 1–3, teknik mengemudi halus mobil listrik, dan kisah perjalanan Jabodetabek.',
      cta: isEn ? 'Open YouTube ↗' : 'Buka YouTube ↗',
      url: ytUrl
    },
    {
      plat: 'Facebook',
      badge: 'Taksi Langit',
      title: isEn ? 'Driver Community & Daily Updates' : 'Komunitas Mitra & Update Operasional',
      desc: isEn
        ? 'Sharing helpful tips for fellow Green SM drivers, airport updates, and passenger-friendly EV stories.'
        : 'Berbagi pengalaman bersama rekan mitra pengemudi Green SM, info lapangan bandara, dan cerita perjalanan ramah lingkungan.',
      cta: isEn ? 'Visit Facebook ↗' : 'Kunjungi Facebook ↗',
      url: fbUrl
    }
  ];

  return `<section class="panel">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div>
        <h2>${isEn ? '🎬 Taksi Langit Content & Vlog Showcase' : '🎬 Etalase Sorotan Vlog & Konten Taksi Langit'}</h2>
        <p class="fineprint" style="margin:3px 0 0">${isEn ? 'Follow our daily EV airport stories and share our digital cabin QR card.' : 'Ikuti kisah keseharian armada EV Bandara Soetta di media sosial resmi Taksi Langit.'}</p>
      </div>
      <button type="button" class="eco-cta-secondary" data-open-qr="1">${tr(lang, 'qrBtn')}</button>
    </div>
    <div class="vlog-grid">${cards.map((c) => `<a class="vlog-card" href="${c.url}" target="_blank" rel="noopener noreferrer">
      <div>
        <div class="vlog-top"><span class="vlog-plat">${c.plat}</span><span class="vlog-badge">${c.badge}</span></div>
        <h3 class="vlog-title" style="margin-top:6px">${c.title}</h3>
        <p class="vlog-desc" style="margin-top:4px">${c.desc}</p>
      </div>
      <span class="vlog-cta">${c.cta}</span>
    </a>`).join('')}</div>
  </section>`;
}

// =========================================================================
// 5. PURE-JS STANDARDS-COMPLIANT QR CODE ENCODER (VERSION 3-M, 29x29)
// =========================================================================
function buildQrMatrixV3M(text) {
  const SIZE = 29;
  const DATA_CW = 44;
  const EC_CW = 26;

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];

  let gen = [1];
  for (let i = 0; i < EC_CW; i++) {
    const nextGen = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      nextGen[j] ^= gen[j];
      nextGen[j + 1] ^= gfMul(gen[j], EXP[i]);
    }
    gen = nextGen;
  }

  const bytes = Array.from(new TextEncoder().encode(String(text || SHORT_SITE_URL))).slice(0, 42);
  const bits = [];
  const pushBits = (val, n) => {
    for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  bytes.forEach((b) => pushBits(b, 8));
  const maxBits = DATA_CW * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data.push(b);
  }
  const padBytes = [0xec, 0x11];
  let pi = 0;
  while (data.length < DATA_CW) {
    data.push(padBytes[pi % 2]);
    pi++;
  }

  const rem = new Array(EC_CW).fill(0);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.shift();
    rem.push(0);
    for (let j = 0; j < EC_CW; j++) {
      rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  const fullCodewords = data.concat(rem);

  const mat = Array.from({ length: SIZE }, () => new Int8Array(SIZE));
  const isFunc = Array.from({ length: SIZE }, () => new Uint8Array(SIZE));

  const setFunc = (r, c, dark) => {
    if (r < 0 || c < 0 || r >= SIZE || c >= SIZE) return;
    mat[r][c] = dark ? 1 : -1;
    isFunc[r][c] = 1;
  };

  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || c < 0 || r >= SIZE || c >= SIZE) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (onBorder || inCenter));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, SIZE - 7);
  drawFinder(SIZE - 7, 0);

  for (let i = 8; i < SIZE - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      setFunc(22 + dr, 22 + dc, dark);
    }
  }
  setFunc(21, 8, true);

  for (let i = 0; i < 9; i++) {
    if (!isFunc[8][i]) setFunc(8, i, false);
    if (!isFunc[i][8]) setFunc(i, 8, false);
  }
  for (let i = SIZE - 8; i < SIZE; i++) {
    if (!isFunc[8][i]) setFunc(8, i, false);
    if (!isFunc[i][8]) setFunc(i, 8, false);
  }

  let bitIdx = 0;
  const totalBits = fullCodewords.length * 8;
  let upward = true;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < SIZE; vert++) {
      const r = upward ? (SIZE - 1 - vert) : vert;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (isFunc[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (fullCodewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
        }
        bitIdx++;
        const invert = ((r + c) % 2) === 0;
        mat[r][c] = (bit ^ (invert ? 1 : 0)) ? 1 : -1;
      }
    }
    upward = !upward;
  }

  const fmtBits = 0x5412;
  const getFmtBit = (i) => ((fmtBits >> i) & 1) === 1;
  const fCoords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  fCoords1.forEach(([r, c], idx) => { mat[r][c] = getFmtBit(14 - idx) ? 1 : -1; });
  for (let i = 0; i < 7; i++) mat[SIZE - 1 - i][8] = getFmtBit(i) ? 1 : -1;
  for (let i = 0; i < 8; i++) mat[8][SIZE - 8 + i] = getFmtBit(7 + i) ? 1 : -1;

  return mat;
}

// =========================================================================
// 6. DIGITAL CABIN QR CARD GENERATOR MODAL (PRINTABLE A5/A6 & SCREEN MODE)
// =========================================================================
const QR_CARD_STYLES = [
  {
    id: 'cabin-light',
    name: 'Cerah Cetak A5/A6',
    swatch: 'linear-gradient(135deg,#ffffff,#2DCCD3,#FFCE00)',
    bgStops: ['#f8feff', '#ecfeff', '#e0f7fa'],
    cardBg: '#ffffff',
    border: '#0a7a82',
    titleCol: '#06282b',
    subCol: '#0a7a82',
    accentCol: '#15803d',
    pillBg: '#0b1f29',
    pillFg: '#FFCE00',
    qrFg: '#06282b',
    footBg: '#0b1f29',
    footFg: '#ffffff'
  },
  {
    id: 'cabin-night',
    name: 'Neon Malam Kabin',
    swatch: 'linear-gradient(135deg,#041c24,#16a34a,#2DCCD3)',
    bgStops: ['#04151c', '#072d36', '#06352e'],
    cardBg: 'rgba(255,255,255,0.06)',
    border: '#2DCCD3',
    titleCol: '#ffffff',
    subCol: '#7eeef2',
    accentCol: '#4ade80',
    pillBg: '#16a34a',
    pillFg: '#ffffff',
    qrFg: '#05282b',
    footBg: 'rgba(3,18,24,0.85)',
    footFg: '#e0f7fa'
  },
  {
    id: 'cabin-gold',
    name: 'Emas Juara VIP',
    swatch: 'linear-gradient(135deg,#0f172a,#ca8a04,#FFCE00)',
    bgStops: ['#090e1c', '#131d33', '#0e222a'],
    cardBg: 'rgba(255,206,0,0.08)',
    border: '#FFCE00',
    titleCol: '#ffffff',
    subCol: '#fde047',
    accentCol: '#FFCE00',
    pillBg: '#FFCE00',
    pillFg: '#090e1c',
    qrFg: '#090e1c',
    footBg: 'rgba(9,14,28,0.9)',
    footFg: '#fde047'
  }
];

function rRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function buildCabinQrCanvas(eco, styleId) {
  const st = QR_CARD_STYLES.find((s) => s.id === styleId) || QR_CARD_STYLES[0];
  const W = 1080;
  const H = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, st.bgStops[0]);
  bg.addColorStop(0.55, st.bgStops[1]);
  bg.addColorStop(1, st.bgStops[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  rRect(ctx, 42, 42, W - 84, H - 84, 38);
  ctx.strokeStyle = st.border;
  ctx.lineWidth = 4;
  ctx.stroke();

  rRect(ctx, 210, 96, 660, 60, 30);
  ctx.fillStyle = st.pillBg;
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = st.pillFg;
  ctx.font = '800 24px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('TAKSI LANGIT · GREEN SM AIRPORT EV', W / 2, 134);

  ctx.fillStyle = st.titleCol;
  ctx.font = '900 54px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('SELAMAT DATANG DI', W / 2, 232);
  ctx.fillStyle = st.subCol;
  ctx.font = '900 58px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('TAKSI 100% LISTRIK', W / 2, 300);

  const co2Str = (eco && eco.co2SavedTon) ? eco.co2SavedTon : '9,89';
  const treesStr = (eco && eco.treesEq) ? eco.treesEq.toLocaleString('id-ID') : '471';
  rRect(ctx, 96, 338, W - 192, 114, 24);
  ctx.fillStyle = st.cardBg;
  ctx.fill();
  ctx.strokeStyle = st.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = st.accentCol;
  ctx.font = '800 30px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('🌿 1 Unit Ini Hemat ±' + co2Str + ' Ton CO₂ (' + treesStr + ' Pohon)', W / 2, 386);
  ctx.fillStyle = st.titleCol;
  ctx.font = '600 23px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('VinFast VF e34 · 0g Emisi Knalpot · Bandara Soekarno-Hatta', W / 2, 428);

  const qrBoxSize = 560;
  const qrBoxX = (W - qrBoxSize) / 2;
  const qrBoxY = 492;
  rRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 32);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#2DCCD3';
  ctx.lineWidth = 5;
  ctx.stroke();

  const matrix = buildQrMatrixV3M(SHORT_SITE_URL);
  const modCount = matrix.length;
  const quiet = 4;
  const cell = Math.floor((qrBoxSize - 44) / (modCount + quiet * 2));
  const totalDraw = cell * modCount;
  const startX = qrBoxX + Math.floor((qrBoxSize - totalDraw) / 2);
  const startY = qrBoxY + Math.floor((qrBoxSize - totalDraw) / 2);

  ctx.fillStyle = st.qrFg;
  for (let r = 0; r < modCount; r++) {
    for (let c = 0; c < modCount; c++) {
      if (matrix[r][c] === 1) {
        ctx.fillRect(startX + c * cell, startY + r * cell, cell, cell);
      }
    }
  }

  ctx.fillStyle = st.titleCol;
  ctx.font = '800 34px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('PINDAI QR UNTUK INFO PERJALANAN', W / 2, 1118);

  ctx.fillStyle = st.subCol;
  ctx.font = '700 28px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(SHORT_SITE_URL, W / 2, 1164);

  ctx.fillStyle = st.titleCol;
  ctx.font = '500 23px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('Lihat dampak hijau EV · Panduan Bandara · TikTok & YouTube', W / 2, 1212);

  rRect(ctx, 96, 1252, W - 192, 74, 18);
  ctx.fillStyle = st.cardBg;
  ctx.fill();
  ctx.strokeStyle = st.border;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = st.titleCol;
  ctx.font = '600 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('Scan to explore our Zero-Emission EV Mission & Airport Guide (ID / EN)', W / 2, 1297);

  rRect(ctx, 96, 1352, W - 192, 86, 22);
  ctx.fillStyle = st.footBg;
  ctx.fill();
  ctx.fillStyle = st.footFg;
  ctx.font = '800 24px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('TikTok & IG: @taksi.langit  ·  YouTube: @TaksiLangit  ·  Hotline 14068', W / 2, 1404);

  return { canvas, style: st };
}

export function openCabinQrModal(eco) {
  const existing = document.getElementById('cabinQrModal');
  if (existing) existing.remove();

  let selectedId = 'cabin-light';
  let cur = buildCabinQrCanvas(eco, selectedId);

  const backdrop = document.createElement('div');
  backdrop.id = 'cabinQrModal';
  backdrop.className = 'eco-poster-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Generator Kartu QR Digital Kabin');
  backdrop.innerHTML = `<div class="eco-poster-modal">
    <div class="eco-poster-head">
      <h2>📱 Kartu QR Digital Kabin</h2>
      <button type="button" class="ghost" id="closeQrModalBtn" aria-label="Tutup">✕ Tutup</button>
    </div>
    <p class="fineprint" style="margin:0">Kode QR asli siap pindai menuju <b>${SHORT_SITE_URL}</b>. Cocok dicetak ukuran A5/A6 untuk sandaran kursi penumpang atau ditampilkan di layar HP.</p>
    <div class="eco-style-bar">
      <span class="eco-style-lbl">Pilih Gaya Kartu QR:</span>
      <div class="eco-style-grid" id="qrStyleGrid">${
        QR_CARD_STYLES.map((st) => `<button type="button" class="eco-style-btn" data-qr-style="${st.id}" aria-pressed="${st.id === selectedId}"><span class="eco-style-dot" style="background:${st.swatch}"></span><span>${st.name}</span></button>`).join('')
      }</div>
    </div>
    <div class="eco-poster-preview-wrap">
      <img class="qr-preview-img" id="cabinQrImg" src="${cur.canvas.toDataURL('image/png')}" alt="Kartu QR Digital Kabin Taksi Langit" />
    </div>
    <div class="eco-poster-actions">
      <button type="button" class="eco-cta-primary btn-full" id="shareQrBtn">📤 Bagikan Kartu QR</button>
      <button type="button" class="eco-cta-secondary" id="dlQrBtn">⬇️ Unduh PNG (Siap Cetak)</button>
      <button type="button" class="eco-cta-secondary" id="printQrBtn">🖨️ Cetak Kartu</button>
    </div>
    <p class="eco-poster-msg" id="qrModalMsg"></p>
  </div>`;

  document.body.appendChild(backdrop);

  const close = () => backdrop.remove();
  const imgEl = document.getElementById('cabinQrImg');
  const msgEl = document.getElementById('qrModalMsg');
  const setMsg = (t) => { if (msgEl) msgEl.textContent = t; };
  const fileName = () => 'taksi-langit-kartu-qr-kabin-' + selectedId + '.png';

  const dl = () => {
    const a = document.createElement('a');
    a.href = cur.canvas.toDataURL('image/png');
    a.download = fileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  document.getElementById('closeQrModalBtn').addEventListener('click', close);
  backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) close(); });

  document.getElementById('qrStyleGrid').addEventListener('click', (ev) => {
    const btn = ev.target.closest && ev.target.closest('[data-qr-style]');
    if (!btn) return;
    const next = btn.getAttribute('data-qr-style');
    if (!next || next === selectedId) return;
    selectedId = next;
    cur = buildCabinQrCanvas(eco, selectedId);
    if (imgEl) imgEl.src = cur.canvas.toDataURL('image/png');
    document.querySelectorAll('[data-qr-style]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-qr-style') === selectedId ? 'true' : 'false');
    });
    setMsg('✓ Gaya "' + cur.style.name + '" diterapkan.');
  });

  document.getElementById('dlQrBtn').addEventListener('click', () => {
    dl();
    setMsg('✓ Kartu QR (1080×1520 px) siap cetak berhasil diunduh.');
  });

  document.getElementById('printQrBtn').addEventListener('click', () => {
    const w = window.open('', '_blank', 'width=640,height=860');
    if (!w) { dl(); setMsg('Popup cetak diblokir — file PNG otomatis diunduh.'); return; }
    w.document.write('<!doctype html><html><head><title>Kartu QR Kabin Taksi Langit</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#fff}img{max-width:100%;max-height:98vh}</style></head><body><img src="' + cur.canvas.toDataURL('image/png') + '" onload="window.print()" /></body></html>');
    w.document.close();
  });

  document.getElementById('shareQrBtn').addEventListener('click', async () => {
    setMsg('Menyiapkan kartu QR...');
    try {
      const blob = await new Promise((resolve) => cur.canvas.toBlob(resolve, 'image/png'));
      const file = blob ? new File([blob], fileName(), { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Kartu QR Kabin — Taksi Langit',
          text: 'Pindai QR Taksi Langit (100% Taksi Listrik Green SM Bandara Soekarno-Hatta): ' + SHORT_SITE_URL,
          files: [file]
        });
        setMsg('✓ Kartu QR siap dibagikan.');
        return;
      }
      dl();
      setMsg('✓ Kartu QR diunduh ke perangkat Anda.');
    } catch (e) {
      if (e && e.name === 'AbortError') setMsg('');
      else { dl(); setMsg('✓ Kartu QR diunduh.'); }
    }
  });
}

// =========================================================================
// 7. SMART PWA INSTALL HANDLER (ANDROID/DESKTOP PROMPT + iOS GUIDE MODAL)
// =========================================================================
let deferredPwaPrompt = null;

export function initPwaInstallHook() {
  if (window.__tlPwaHooked) return;
  window.__tlPwaHooked = true;
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    deferredPwaPrompt = ev;
  });
}

export async function triggerPwaInstall(lang) {
  if (deferredPwaPrompt) {
    try {
      deferredPwaPrompt.prompt();
      await deferredPwaPrompt.userChoice;
      deferredPwaPrompt = null;
      return;
    } catch (e) {}
  }

  const existing = document.getElementById('pwaGuideModal');
  if (existing) existing.remove();
  const isEn = lang === 'en';
  const backdrop = document.createElement('div');
  backdrop.id = 'pwaGuideModal';
  backdrop.className = 'eco-poster-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.innerHTML = `<div class="eco-poster-modal" style="max-width:410px">
    <div class="eco-poster-head">
      <h2>📲 ${isEn ? 'Install Taksi Langit App' : 'Pasang Aplikasi Taksi Langit'}</h2>
      <button type="button" class="ghost" id="closePwaGuideBtn">✕ Tutup</button>
    </div>
    <p class="fineprint" style="margin:0">${isEn
      ? 'Save Taksi Langit to your phone home screen for instant offline access to the EV Battery Calculator, Airport English Phrasebook, and Emergency Directory.'
      : 'Simpan Taksi Langit di layar utama HP agar Kalkulator Baterai EV, Buku Saku Inggris Bandara, dan Nomor Darurat bisa dibuka cepat layaknya aplikasi.'}</p>
    <ol class="pwa-guide-steps">
      <li><b>Android (Chrome):</b> ${isEn ? 'Tap the <b>⋮ (three dots)</b> menu at top-right → choose <b>Install app</b> or <b>Add to Home screen</b>.' : 'Ketuk ikon <b>⋮ (titik tiga)</b> di pojok kanan atas → pilih <b>Pasang aplikasi</b> atau <b>Tambahkan ke Layar utama</b>.'}</li>
      <li><b>iPhone (Safari):</b> ${isEn ? 'Tap the <b>Share (⬆️)</b> button at the bottom → scroll and choose <b>Add to Home Screen</b>.' : 'Ketuk tombol <b>Bagikan (⬆️)</b> di bagian bawah → gulir dan pilih <b>Tambah ke Layar Utama</b>.'}</li>
    </ol>
    <button type="button" class="eco-cta-primary" id="okPwaGuideBtn">${isEn ? 'Got It' : 'Mengerti'}</button>
  </div>`;
  document.body.appendChild(backdrop);
  const close = () => backdrop.remove();
  document.getElementById('closePwaGuideBtn').addEventListener('click', close);
  document.getElementById('okPwaGuideBtn').addEventListener('click', close);
  backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) close(); });
}

// =========================================================================
// 8. CAMPAIGN INTEREST SURVEY MODAL -> SAVES VIA D1 ADAPTER
// =========================================================================
export function openCampaignInterestModal(lang, cmsCallFn) {
  const existing = document.getElementById('campaignInterestModal');
  if (existing) existing.remove();

  const isEn = lang === 'en';
  let selectedInterest = isEn ? 'Very Interested' : 'Sangat Tertarik';

  const choices = isEn
    ? ['Very Interested', 'Interested, Tell Me More', 'Just Supporting']
    : ['Sangat Tertarik', 'Tertarik, Ingin Info Dulu', 'Sekadar Mendukung'];

  const roles = isEn
    ? ['Green SM Partner Driver', 'Prospective Green SM Driver', 'Passenger / EV Supporter', 'Other']
    : ['Mitra Driver Green SM', 'Calon Mitra Driver', 'Penumpang / Pendukung EV', 'Lainnya'];

  const backdrop = document.createElement('div');
  backdrop.id = 'campaignInterestModal';
  backdrop.className = 'eco-poster-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', isEn ? 'Campaign Interest Form' : 'Formulir Minat Kampanye');

  backdrop.innerHTML = `<div class="eco-poster-modal" style="max-width:470px">
    <div class="eco-poster-head">
      <h2>📝 ${isEn ? 'Interested in a Campaign Like This?' : 'Tertarik Membuat Kampanye Seperti Ini?'}</h2>
      <button type="button" class="ghost" id="closeInterestBtn" aria-label="Tutup">✕ ${isEn ? 'Close' : 'Tutup'}</button>
    </div>
    <p class="fineprint" style="margin:0">${isEn
      ? 'We are gauging interest from fellow EV drivers & supporters. Fill out this quick form and your response will be saved securely.'
      : 'Kami sedang mendata minat rekan mitra pengemudi maupun pendukung EV. Isi formulir singkat di bawah ini agar data Anda tersimpan rapi.'}</p>
    <form class="interest-form" id="campaignInterestForm">
      <div>
        <span class="eco-style-lbl" style="display:block;margin-bottom:6px">${isEn ? 'Are you interested in creating a campaign page like this? *' : 'Apakah Anda tertarik membuat kampanye seperti ini? *'}</span>
        <div class="interest-choice-grid" id="interestChoices" role="group">${
          choices.map((c, idx) => `<button type="button" class="interest-choice-btn" data-ic-val="${c}" aria-pressed="${idx === 0}">${idx === 0 ? '🌿 ' : (idx === 1 ? '💡 ' : '👀 ')}${c}</button>`).join('')
        }</div>
      </div>
      <div class="interest-row2">
        <label>${isEn ? 'Your Name *' : 'Nama Anda *'}
          <input type="text" id="icName" required maxlength="80" placeholder="${isEn ? 'e.g. Budi Santoso' : 'Contoh: Budi Santoso'}" />
        </label>
        <label>${isEn ? 'Role' : 'Peran'}
          <select id="icRole">${roles.map((r) => `<option value="${r}">${r}</option>`).join('')}</select>
        </label>
      </div>
      <div class="interest-row2">
        <label>${isEn ? 'WhatsApp / Email (Optional)' : 'WhatsApp / Email (Opsional)'}
          <input type="text" id="icContact" maxlength="100" placeholder="${isEn ? '08xx / email@...' : '08xx / email@...'}" />
        </label>
        <label>${isEn ? 'Area / City (Optional)' : 'Area / Kota (Opsional)'}
          <input type="text" id="icArea" maxlength="80" placeholder="${isEn ? 'e.g. Soetta Airport / Jakarta' : 'Contoh: Bandara Soetta / Jakarta'}" />
        </label>
      </div>
      <label>${isEn ? 'Idea or Short Note (Optional)' : 'Pesan atau Ide Kampanye (Opsional)'}
        <textarea id="icNote" maxlength="400" placeholder="${isEn ? 'Share what features or campaign ideas you would like...' : 'Tulis ide kampanye atau fitur yang Anda harapkan...'}"></textarea>
      </label>
      <button type="submit" class="eco-cta-primary" id="icSubmitBtn">🚀 ${isEn ? 'Submit & Save Response' : 'Kirim & Simpan Jawaban'}</button>
      <p class="fineprint" style="margin:0;text-align:center">🔒 ${isEn ? 'Your contact info is private and only visible to the site admin.' : 'Kontak Anda bersifat privat dan hanya dapat dilihat oleh pengelola website.'}</p>
      <p class="eco-poster-msg" id="icStatusMsg"></p>
    </form>
  </div>`;

  document.body.appendChild(backdrop);

  const close = () => backdrop.remove();
  document.getElementById('closeInterestBtn').addEventListener('click', close);
  backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) close(); });

  const choicesWrap = document.getElementById('interestChoices');
  choicesWrap.addEventListener('click', (ev) => {
    const btn = ev.target.closest && ev.target.closest('[data-ic-val]');
    if (!btn) return;
    selectedInterest = btn.getAttribute('data-ic-val') || selectedInterest;
    choicesWrap.querySelectorAll('[data-ic-val]').forEach((b) => {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
  });

  const form = document.getElementById('campaignInterestForm');
  const submitBtn = document.getElementById('icSubmitBtn');
  const statusMsg = document.getElementById('icStatusMsg');

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const nameVal = (document.getElementById('icName').value || '').trim();
    if (!nameVal) {
      statusMsg.textContent = isEn ? 'Please enter your name.' : 'Mohon isi nama Anda terlebih dahulu.';
      return;
    }

    const payload = {
      interested: selectedInterest,
      name: nameVal,
      role: document.getElementById('icRole').value || '',
      contact: (document.getElementById('icContact').value || '').trim(),
      area: (document.getElementById('icArea').value || '').trim(),
      note: (document.getElementById('icNote').value || '').trim(),
      submittedAt: new Date().toLocaleString('id-ID'),
      lang: isEn ? 'en' : 'id'
    };

    submitBtn.disabled = true;
    submitBtn.textContent = isEn ? 'Saving...' : 'Menyimpan data...';
    statusMsg.textContent = '';

    let savedToCloud = false;
    try {
      if (typeof cmsCallFn === 'function') {
        await cmsCallFn('/wix-data/v2/items', {
          dataCollectionId: 'CampaignInterest',
          dataItem: { data: payload }
        });
        savedToCloud = true;
      }
    } catch (err) {
      // Data ditolak server (mis. nama/kontak tidak valid): tampilkan alasannya, jangan pura-pura berhasil.
      if (err && err.validation) {
        statusMsg.textContent = err.message;
        submitBtn.disabled = false;
        submitBtn.textContent = isEn ? '🚀 Submit & Save Response' : '🚀 Kirim & Simpan Jawaban';
        return;
      }
      // Save locally as backup if network/cloud temporarily unreachable
      try {
        const key = 'tl_campaign_interest_backup_v1';
        const prev = JSON.parse(localStorage.getItem(key) || '[]');
        prev.push(payload);
        localStorage.setItem(key, JSON.stringify(prev));
      } catch (e) {}
    }

    form.innerHTML = `<div class="interest-success">
      <div style="font-size:2rem;line-height:1">🌿</div>
      <b>${isEn ? 'Thank You! Response Saved' : 'Terima Kasih! Data Anda Tersimpan'}</b>
      <p>${savedToCloud
        ? (isEn ? 'Your interest response has been recorded in our database. We appreciate your support for zero-emission mobility!' : 'Jawaban Anda telah tersimpan di database kami. Terima kasih atas dukungan Anda untuk gerakan langit biru!')
        : (isEn ? 'Your response has been saved on your device. Thank you for your support!' : 'Jawaban Anda tercatat dengan baik. Terima kasih atas dukungan Anda!')}</p>
      <button type="button" class="eco-cta-primary" id="icDoneBtn">${isEn ? 'Done' : 'Selesai'}</button>
    </div>`;
    const doneBtn = document.getElementById('icDoneBtn');
    if (doneBtn) doneBtn.addEventListener('click', close);
  });
}

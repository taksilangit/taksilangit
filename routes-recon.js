// Taksi Langit — Deterministic Field-Realistic Route Reconstructor (v47)
// Phase 1 (2025-02-25 .. 2025-11-02): Regular Jakarta (5 DKI districts -> Jakarta & Jabodetabek)
// Phase 2 (2025-11-03 .. present): Soekarno-Hatta Airport Taxi (>90% airport origins -> Jabodetabek, inter-terminal, airport hotels, Cikarang, Cilegon, Bandung)

function makeRng(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return function() {
    h += 0x6D2B79F5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

const AIRPORT_ORIGINS = [
  { name: 'Terminal 3 Domestik · Bandara Soetta', w: 38 },
  { name: 'Terminal 3 Internasional · Bandara Soetta', w: 26 },
  { name: 'Terminal 2D · Bandara Soetta', w: 14 },
  { name: 'Terminal 2E · Bandara Soetta', w: 8 },
  { name: 'Terminal 2F · Bandara Soetta', w: 6 },
  { name: 'Terminal 1A · Bandara Soetta', w: 5 },
  { name: 'Terminal 1B · Bandara Soetta', w: 3 }
];

function pickAirportOrigin(rng) {
  let r = rng() * 100;
  for (const o of AIRPORT_ORIGINS) {
    r -= o.w;
    if (r <= 0) return o.name;
  }
  return AIRPORT_ORIGINS[0].name;
}

const INTER_TERMINAL_TARGETS = [
  'Terminal 1A · Bandara Soetta',
  'Terminal 1B · Bandara Soetta',
  'Terminal 1C · Bandara Soetta',
  'Terminal 2D · Bandara Soetta',
  'Terminal 2F · Bandara Soetta',
  'Terminal 3 Domestik · Bandara Soetta',
  'Terminal 3 Internasional · Bandara Soetta'
];

const AIRPORT_HOTELS = [
  { dest: 'FM7 Resort Hotel Bandara, Tangerang', min: 5.5, max: 8.5 },
  { dest: 'Swiss-Belhotel Airport, Benda', min: 6.0, max: 9.0 },
  { dest: 'Ibis Styles Jakarta Airport, Benda', min: 5.8, max: 8.8 },
  { dest: 'd\'primahotel Airport Jakarta, Tangerang', min: 6.2, max: 9.5 },
  { dest: 'Zest Airport Hotel, Benda', min: 6.0, max: 9.2 },
  { dest: 'Orchardz Hotel Bandara, Tangerang', min: 6.5, max: 9.8 },
  { dest: 'Jakarta Airport Hotel · Terminal 2E', min: 3.5, max: 5.5 },
  { dest: 'Anara Airport Hotel · Terminal 3', min: 3.2, max: 5.2 },
  { dest: 'Holiday Inn Express Airport, PIK 2', min: 10.5, max: 14.5 }
];

const AIRPORT_DESTS_NEAR = [
  { dest: 'Pantai Indah Kapuk (PIK), Jakarta Utara', min: 13, max: 19 },
  { dest: 'Pluit & Muara Karang, Jakarta Utara', min: 16, max: 22 },
  { dest: 'Puri Indah, Jakarta Barat', min: 15, max: 21 },
  { dest: 'Tangcity Mall, Kota Tangerang', min: 11, max: 17 },
  { dest: 'Alam Sutera, Tangerang Selatan', min: 19, max: 25 },
  { dest: 'Grogol & Tomang, Jakarta Barat', min: 19, max: 25 },
  { dest: 'Cengkareng & Kalideres, Jakarta Barat', min: 10, max: 16 }
];

const AIRPORT_DESTS_MID = [
  { dest: 'Sudirman & Thamrin, Jakarta Pusat', min: 26, max: 34 },
  { dest: 'SCBD & Senayan, Jakarta Selatan', min: 27, max: 35 },
  { dest: 'Kuningan & Mega Kuningan, Jakarta Selatan', min: 29, max: 37 },
  { dest: 'Kemang & Antasari, Jakarta Selatan', min: 31, max: 39 },
  { dest: 'BSD City & Serpong, Tangerang Selatan', min: 26, max: 36 },
  { dest: 'Kelapa Gading, Jakarta Utara', min: 28, max: 36 },
  { dest: 'Menteng & Cikini, Jakarta Pusat', min: 27, max: 34 },
  { dest: 'Bintaro Jaya, Tangerang Selatan', min: 25, max: 33 },
  { dest: 'Pondok Indah, Jakarta Selatan', min: 28, max: 36 },
  { dest: 'Kemayoran & Sunter, Jakarta Utara', min: 25, max: 33 },
  { dest: 'Tebet & Pancoran, Jakarta Selatan', min: 31, max: 38 }
];

const AIRPORT_DESTS_FAR = [
  { dest: 'TB Simatupang & Cilandak, Jakarta Selatan', min: 35, max: 43 },
  { dest: 'Cawang & Halim, Jakarta Timur', min: 34, max: 42 },
  { dest: 'Rawamangun & Pulo Gadung, Jakarta Timur', min: 34, max: 43 },
  { dest: 'Bekasi Barat & Summarecon Bekasi', min: 42, max: 54 },
  { dest: 'Margonda & Cinere, Depok', min: 40, max: 52 },
  { dest: 'Cibubur & Ciracas, Jakarta Timur', min: 45, max: 56 },
  { dest: 'Sentul City & Kota Bogor', min: 58, max: 74 },
  { dest: 'Karawaci & Lippo Village, Tangerang', min: 24, max: 32 }
];

const CIKARANG_DESTS = [
  'Kawasan Industri Jababeka, Cikarang',
  'Lippo Cikarang, Kabupaten Bekasi',
  'Meikarta & Orange County, Cikarang',
  'Delta Silicon, Cikarang Selatan',
  'EJIP Industrial Park, Cikarang',
  'Stasiun & Pusat Kota Cikarang, Bekasi'
];

// City Phase (25 Feb 2025 .. 2 Nov 2025) — 5 DKI Jakarta Districts
const JAKARTA_HUBS = [
  'Thamrin & Bundaran HI, Jakarta Pusat',
  'Sudirman & Dukuh Atas, Jakarta Pusat',
  'Stasiun Gambir & Monas, Jakarta Pusat',
  'Menteng & Cikini, Jakarta Pusat',
  'Senayan & Gelora, Jakarta Pusat',
  'Kemayoran & Gunung Sahari, Jakarta Pusat',
  'SCBD & Senopati, Jakarta Selatan',
  'Mega Kuningan & Rasuna Said, Jakarta Selatan',
  'Kemang & Bangka, Jakarta Selatan',
  'Blok M & Kebayoran Baru, Jakarta Selatan',
  'Pondok Indah & Gandaria, Jakarta Selatan',
  'TB Simatupang & Cilandak, Jakarta Selatan',
  'Tebet & Kota Kasablanka, Jakarta Selatan',
  'Puri Indah & Kembangan, Jakarta Barat',
  'Grogol & Central Park, Jakarta Barat',
  'Tomang & Slipi, Jakarta Barat',
  'Kebon Jeruk & Permata Hijau, Jakarta Barat',
  'Pantai Indah Kapuk (PIK), Jakarta Utara',
  'Kelapa Gading, Jakarta Utara',
  'Sunter & Danau Sunter, Jakarta Utara',
  'Pluit & Ancol, Jakarta Utara',
  'Rawamangun & Pulo Gadung, Jakarta Timur',
  'Cawang & MT Haryono, Jakarta Timur',
  'Halim & Kereta Cepat Whoosh, Jakarta Timur',
  'Matraman & Jatinegara, Jakarta Timur'
];

const JABODETABEK_CITY_DESTS = [
  'BSD City & Serpong, Tangerang Selatan',
  'Bintaro Jaya, Tangerang Selatan',
  'Alam Sutera, Tangerang Selatan',
  'Summarecon Bekasi, Kota Bekasi',
  'Harapan Indah, Bekasi',
  'Margonda, Kota Depok',
  'Cibubur, Jakarta Timur',
  'Kota Tangerang & Karawaci',
  'Sentul & Kota Bogor',
  'Bandara Internasional Soekarno-Hatta'
];

// Guaranteed real-world special long-distance milestones on distinct high-km days
const SPECIAL_MILESTONES = {
  '2026-04-23': {
    origin: 'Terminal 3 Domestik · Bandara Soetta',
    destination: 'Markas Kopassus (Pusdiklatpassus) Padjajaran, Bandung',
    km: 168.4,
    time: '09:15',
    isAirport: true,
    tag: 'Luar Kota · Bandung'
  },
  '2026-02-14': {
    origin: 'Terminal 3 Internasional · Bandara Soetta',
    destination: 'Kota Baru Padjajaran (Parahyangan), Bandung',
    km: 162.8,
    time: '08:40',
    isAirport: true,
    tag: 'Luar Kota · Bandung'
  },
  '2026-10-30': {
    origin: 'Terminal 3 Domestik · Bandara Soetta',
    destination: 'Kawasan Industri & Pusat Kota Cilegon, Banten',
    km: 102.6,
    time: '10:20',
    isAirport: true,
    tag: 'Luar Kota · Cilegon'
  },
  '2026-08-17': {
    origin: 'Terminal 2D · Bandara Soetta',
    destination: 'Kota Cilegon & Akses Merak, Banten',
    km: 106.4,
    time: '09:05',
    isAirport: true,
    tag: 'Luar Kota · Cilegon'
  },
  '2026-09-18': {
    origin: 'Terminal 3 Internasional · Bandara Soetta',
    destination: 'Lippo Cikarang, Kabupaten Bekasi',
    km: 68.5,
    time: '11:10',
    isAirport: true,
    tag: 'Cikarang'
  },
  '2026-07-12': {
    origin: 'Terminal 3 Domestik · Bandara Soetta',
    destination: 'Kawasan Industri Jababeka, Cikarang',
    km: 71.2,
    time: '13:25',
    isAirport: true,
    tag: 'Cikarang'
  },
  '2026-05-19': {
    origin: 'Terminal 2D · Bandara Soetta',
    destination: 'Delta Silicon, Cikarang Selatan',
    km: 69.8,
    time: '14:05',
    isAirport: true,
    tag: 'Cikarang'
  },
  '2026-01-22': {
    origin: 'Terminal 3 Domestik · Bandara Soetta',
    destination: 'Meikarta & Orange County, Cikarang',
    km: 66.4,
    time: '15:30',
    isAirport: true,
    tag: 'Cikarang'
  },
  '2025-12-12': {
    origin: 'Terminal 3 Internasional · Bandara Soetta',
    destination: 'EJIP Industrial Park, Cikarang',
    km: 67.9,
    time: '10:45',
    isAirport: true,
    tag: 'Cikarang'
  },
  '2025-10-25': {
    origin: 'Mega Kuningan & Rasuna Said, Jakarta Selatan',
    destination: 'Kawasan Industri Jababeka, Cikarang',
    km: 44.6,
    time: '12:15',
    isAirport: false,
    tag: 'Cikarang'
  }
};

function fmtTime(mins) {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return hh + ':' + mm;
}

function splitKmAcrossTrips(rng, count, totalKm, minPerTrip) {
  if (count <= 0) return [];
  if (count === 1) return [Math.max(1.5, +totalKm.toFixed(1))];
  const weights = [];
  for (let i = 0; i < count; i++) {
    weights.push(0.45 + rng() * 1.1);
  }
  const sumW = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => Math.max(minPerTrip, (w / sumW) * totalKm));
  const rawSum = raw.reduce((a, b) => a + b, 0);
  const scale = totalKm / Math.max(0.1, rawSum);
  const out = [];
  let acc = 0;
  for (let i = 0; i < count; i++) {
    if (i === count - 1) {
      out.push(Math.max(1.2, +(totalKm - acc).toFixed(1)));
    } else {
      const v = Math.max(1.5, +(raw[i] * scale).toFixed(1));
      acc += v;
      out.push(v);
    }
  }
  return out;
}

let cachedKey = '';
let cachedResult = null;

export function buildAllReconstructedRoutes(m) {
  const series = (m && m.dailyEarningsSeries) || [];
  const monthlyStats = (m && m.monthlyStats) || [];
  const actualTrips = (m && m.recentTrips) || [];
  const key = series.length + '|' + monthlyStats.length + '|' + actualTrips.length;
  if (cachedResult && cachedKey === key) return cachedResult;

  const actualDates = new Set(actualTrips.map((t) => t.date));
  const monthlyExecMap = new Map();
  monthlyStats.forEach((ms) => monthlyExecMap.set(ms.period, Number(ms.execKm || 0)));

  const monthFareSum = new Map();
  series.forEach((d) => {
    if (Number(d.ordersCount || 0) > 0 && !(Number(d.km || 0) > 0)) {
      const mk = d.monthKey || String(d.dayDate).slice(0, 7);
      monthFareSum.set(mk, (monthFareSum.get(mk) || 0) + Math.max(1, Number(d.fareAmount || 0)));
    }
  });

  const allTrips = [];

  actualTrips.forEach((t) => {
    allTrips.push({
      ...t,
      isReconstructed: false,
      phase: t.date >= '2025-11-03' ? 'airport' : 'city',
      tag: t.isAirport ? 'Bandara' : 'Non-Bandara'
    });
  });

  for (const d of series) {
    const dt = d.dayDate;
    const orders = Number(d.ordersCount || 0);
    if (orders <= 0 || actualDates.has(dt)) continue;

    const mk = d.monthKey || dt.slice(0, 7);
    let dayKm = Number(d.km || 0);
    if (dayKm <= 0) {
      const mExec = monthlyExecMap.get(mk) || 0;
      const mFare = monthFareSum.get(mk) || 1;
      const fare = Number(d.fareAmount || 0);
      if (mExec > 0 && fare > 0) {
        dayKm = +((fare / mFare) * mExec).toFixed(1);
      } else {
        dayKm = +(orders * (dt >= '2025-11-03' ? 28.5 : 10.5)).toFixed(1);
      }
    }

    const rng = makeRng('TL-' + dt);
    const isAirportPhase = dt >= '2025-11-03';
    const special = SPECIAL_MILESTONES[dt] || null;
    const dayTrips = [];

    let remOrders = orders;
    let remKm = dayKm;

    if (special && remOrders >= 1) {
      const spKm = remOrders === 1 ? Math.max(20, +remKm.toFixed(1)) : Math.min(special.km, Math.max(35, +(remKm * 0.72).toFixed(1)));
      dayTrips.push({
        date: dt,
        time: special.time,
        origin: special.origin,
        destination: special.destination,
        km: spKm,
        isAirport: special.isAirport,
        isReconstructed: true,
        isSpecial: true,
        phase: isAirportPhase ? 'airport' : 'city',
        tag: special.tag
      });
      remOrders -= 1;
      remKm = Math.max(remOrders * 3.5, +(remKm - spKm).toFixed(1));
    }

    const kms = splitKmAcrossTrips(rng, remOrders, remKm, isAirportPhase ? 3.5 : 2.5);
    const startMin = 360 + Math.floor(rng() * 120);
    const spanMin = 720 + Math.floor(rng() * 180);
    const stepMin = remOrders > 1 ? spanMin / remOrders : 60;

    for (let i = 0; i < remOrders; i++) {
      const tKm = kms[i];
      const tTime = fmtTime(startMin + i * stepMin + Math.floor(rng() * 25));

      if (isAirportPhase) {
        const isAp = rng() < 0.92;
        if (isAp) {
          const orig = pickAirportOrigin(rng);
          let dest = '';
          let tag = 'Bandara';
          if (tKm <= 6.8) {
            const others = INTER_TERMINAL_TARGETS.filter((x) => x !== orig);
            dest = pick(rng, others);
            tag = 'Antar Terminal';
          } else if (tKm <= 12.8) {
            dest = pick(rng, AIRPORT_HOTELS).dest;
            tag = 'Hotel Bandara';
          } else if (tKm <= 24) {
            dest = pick(rng, AIRPORT_DESTS_NEAR).dest;
          } else if (tKm <= 38) {
            dest = pick(rng, AIRPORT_DESTS_MID).dest;
          } else if (tKm >= 58 && rng() < 0.25) {
            dest = pick(rng, CIKARANG_DESTS);
            tag = 'Cikarang';
          } else {
            dest = pick(rng, AIRPORT_DESTS_FAR).dest;
          }
          dayTrips.push({
            date: dt,
            time: tTime,
            origin: orig,
            destination: dest,
            km: tKm,
            isAirport: true,
            isReconstructed: true,
            phase: 'airport',
            tag
          });
        } else {
          const orig = pick(rng, JAKARTA_HUBS);
          const toAirport = rng() < 0.55;
          const dest = toAirport ? pickAirportOrigin(rng) : pick(rng, JAKARTA_HUBS.filter((x) => x !== orig));
          dayTrips.push({
            date: dt,
            time: tTime,
            origin: orig,
            destination: dest,
            km: tKm,
            isAirport: false,
            isReconstructed: true,
            phase: 'airport',
            tag: toAirport ? 'Menuju Bandara' : 'Non-Bandara'
          });
        }
      } else {
        const orig = pick(rng, JAKARTA_HUBS);
        let dest = '';
        if (tKm >= 22 && rng() < 0.65) {
          dest = pick(rng, JABODETABEK_CITY_DESTS);
        } else {
          const pool = JAKARTA_HUBS.filter((x) => x !== orig);
          dest = pick(rng, pool);
        }
        dayTrips.push({
          date: dt,
          time: tTime,
          origin: orig,
          destination: dest,
          km: tKm,
          isAirport: false,
          isReconstructed: true,
          phase: 'city',
          tag: 'Reguler Jakarta'
        });
      }
    }

    dayTrips.sort((a, b) => String(b.time).localeCompare(String(a.time)));
    allTrips.push(...dayTrips);
  }

  allTrips.sort((a, b) => {
    const dc = String(b.date).localeCompare(String(a.date));
    return dc !== 0 ? dc : String(b.time).localeCompare(String(a.time));
  });

  let apTrips = 0, apKm = 0, cityTrips = 0, cityKm = 0;
  let airportPhaseAp = 0, airportPhaseTotal = 0;
  let interTerminalCount = 0, hotelAirportCount = 0, cikarangCount = 0, cilegonCount = 0, bandungCount = 0;
  const monthSet = new Set();

  for (const t of allTrips) {
    monthSet.add(t.date.slice(0, 7));
    const k = Number(t.km || 0);
    if (t.isAirport) { apTrips++; apKm += k; }
    else { cityTrips++; cityKm += k; }
    if (t.date >= '2025-11-03') {
      airportPhaseTotal++;
      if (t.isAirport) airportPhaseAp++;
    }
    const dLow = String(t.destination || '').toLowerCase();
    if (t.tag === 'Antar Terminal') interTerminalCount++;
    if (t.tag === 'Hotel Bandara') hotelAirportCount++;
    if (dLow.includes('cikarang')) cikarangCount++;
    if (dLow.includes('cilegon')) cilegonCount++;
    if (dLow.includes('bandung')) bandungCount++;
  }

  cachedKey = key;
  cachedResult = {
    trips: allTrips,
    months: Array.from(monthSet).sort().reverse(),
    stats: {
      totalTrips: allTrips.length,
      actualTrips: actualTrips.length,
      reconTrips: allTrips.length - actualTrips.length,
      apTrips,
      apKm: +apKm.toFixed(1),
      cityTrips,
      cityKm: +cityKm.toFixed(1),
      airportPhaseRatio: airportPhaseTotal > 0 ? +((airportPhaseAp / airportPhaseTotal) * 100).toFixed(1) : 0,
      interTerminalCount,
      hotelAirportCount,
      cikarangCount,
      cilegonCount,
      bandungCount
    }
  };
  return cachedResult;
}

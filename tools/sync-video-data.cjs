#!/usr/bin/env node
/* Ambil angka nyata dari data situs lalu tulis video-kit/data.js.
   Pakai:  node tools/sync-video-data.cjs          (tulis ulang data.js)
           node tools/sync-video-data.cjs --check  (hanya cek; keluar kode 1 jika data.js usang) */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'video-kit', 'data.js');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

function collect() {
  const html = read('index.html');
  const seed = JSON.parse(html.match(/<script[^>]*id="seedData"[^>]*>([\s\S]*?)<\/script>/)[1]).published;
  const m = seed.m, cs = m.driverCareerStats || {};
  const ecoKm = Math.max(Number(cs.totalExecKm || 0), Number(cs.totalOdoKm || 0)); // sama dengan rumus app.js (0,125 kg CO2/km)
  const co2Kg = Math.round(ecoKm * 0.125);
  const cd = read('content-data.js'), ant = cd.slice(cd.indexOf('ANTREAN_DATA'));
  const app = read('app.js'), rating = app.match(/rating (\d),(\d) ★/);
  if (!rating) throw new Error('Rating "x,x ★" tidak ditemukan di app.js');
  /* tujuan antar dari bandara: bobot = jumlah hari ada perjalanan bandara -> area (areas.all.*.airportDays) */
  const AREAS = new Function('return ' + app.match(/const AREAS = (\[[\s\S]*?\n\]);/)[1])();
  const areaAll = (m.areas && m.areas.all) || {};
  const tujuan = AREAS.filter(a => !a.id.startsWith('soetta')).map(a => ({ id: a.id, nama: a.n, singkat: a.s, bobot: Number((areaAll[a.id] || {}).airportDays || 0) })).filter(a => a.bobot > 0).sort((x, y) => y.bobot - x.bobot);
  const zona = AREAS.map(a => ({ id: a.id, singkat: a.s, poligon: a.p, x: a.x, y: a.y }));
  const blokFrasa = cd.slice(cd.indexOf('AIRPORT_PHRASES'), cd.indexOf('];', cd.indexOf('AIRPORT_PHRASES')));
  const frasa = [...blokFrasa.matchAll(/\ben:\s*'((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replace(/\\'/g, "'"));
  return {
    zona, tujuan, frasa,
    data: {
      trips: Number(cs.totalTrips12m),
      fiveStar: Number(cs.totalFiveStarTrips),
      safeDays: Number(m.safety && m.safety.streak),
      rating: Number(rating[1] + '.' + rating[2]),
      co2Ton: Number((co2Kg / 1000).toFixed(2)),
      trees: Math.max(1, Math.round(co2Kg / 21)),
      odoKm: Number(cs.totalOdoKm),
      months: Number(cs.monthsCount),
      queueMin: Number(ant.match(/terbaru:\s*\{[^}]*?tot:\s*(\d+)/)[1]),
      queueN: Number(ant.match(/sampel:\s*(\d+)/)[1]).toLocaleString('id-ID'),
      queuePeriode: ant.match(/periode:\s*'([^']+)'/)[1],
      frasaInggris: (cd.slice(cd.indexOf('AIRPORT_PHRASES'), cd.indexOf('];', cd.indexOf('AIRPORT_PHRASES'))).match(/\ben:\s*'/g) || []).length
    },
    sumber: {
      trips: 'index.html seedData · driverCareerStats.totalTrips12m',
      fiveStar: 'index.html seedData · driverCareerStats.totalFiveStarTrips',
      safeDays: 'index.html seedData · safety.streak',
      rating: 'app.js · teks "rating x,x ★"',
      co2Ton: 'rumus app.js: max(totalExecKm,totalOdoKm) × 0,125 kg',
      trees: 'rumus app.js: kg CO₂ ÷ 21',
      odoKm: 'index.html seedData · driverCareerStats.totalOdoKm',
      months: 'index.html seedData · driverCareerStats.monthsCount',
      queueMin: 'content-data.js · ANTREAN_DATA.terbaru.tot (median)',
      queueN: 'content-data.js · ANTREAN_DATA.sampel',
      queuePeriode: 'content-data.js · ANTREAN_DATA.periode',
      frasaInggris: 'content-data.js · jumlah AIRPORT_PHRASES (halaman Inggris Bandara)'
    },
    diterbitkan: seed.at
  };
}

function render(o) {
  return `/* DIBUAT OTOMATIS oleh tools/sync-video-data.cjs. Jangan diedit manual.
   Sumber data situs diterbitkan: ${o.diterbitkan} */
(function (TLV) {
  TLV.data = Object.freeze(${JSON.stringify(o.data, null, 2).replace(/\n/g, '\n  ')});
  TLV.dataSumber = ${JSON.stringify(o.sumber, null, 2).replace(/\n/g, '\n  ')};
  TLV.dataDiterbitkan = ${JSON.stringify(o.diterbitkan)};
  /* Tujuan antar dari bandara (bobot = hari ada perjalanan bandara -> area) dan zona peta situs (viewBox 640x425) */
  TLV.tujuan = Object.freeze(${JSON.stringify(o.tujuan)});
  TLV.zona = Object.freeze(${JSON.stringify(o.zona)});
  /* Frasa bahasa Inggris halaman Inggris Bandara (urutan sama dengan situs; dirujuk naskah dengan nomor 1..n) */
  TLV.frasa = Object.freeze(${JSON.stringify(o.frasa)});
})(window.TLV = window.TLV || {});
`;
}

if (require.main === module) {
  const out = render(collect());
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (process.argv.includes('--check')) {
    if (old !== out) { console.error('✗ video-kit/data.js usang. Jalankan: node tools/sync-video-data.cjs'); process.exit(1); }
    console.log('✓ video-kit/data.js cocok dengan data situs');
  } else { fs.writeFileSync(OUT, out); console.log('✓ ditulis video-kit/data.js'); console.log(collect().data); }
}
module.exports = { collect };

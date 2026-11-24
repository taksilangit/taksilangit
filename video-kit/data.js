/* DIBUAT OTOMATIS oleh tools/sync-video-data.cjs. Jangan diedit manual.
   Sumber data situs diterbitkan: 23 November 2026 pukul 05.05 */
(function (TLV) {
  TLV.data = Object.freeze({
    "trips": 3422,
    "fiveStar": 660,
    "safeDays": 524,
    "rating": 5,
    "co2Ton": 16.23,
    "trees": 773,
    "odoKm": 129878,
    "months": 22,
    "queueMin": 89,
    "queueN": "56.444",
    "queuePeriode": "16 Jun – 23 Nov 2026"
  });
  TLV.dataSumber = {
    "trips": "index.html seedData · driverCareerStats.totalTrips12m",
    "fiveStar": "index.html seedData · driverCareerStats.totalFiveStarTrips",
    "safeDays": "index.html seedData · safety.streak",
    "rating": "app.js · teks \"rating x,x ★\"",
    "co2Ton": "rumus app.js: max(totalExecKm,totalOdoKm) × 0,125 kg",
    "trees": "rumus app.js: kg CO₂ ÷ 21",
    "odoKm": "index.html seedData · driverCareerStats.totalOdoKm",
    "months": "index.html seedData · driverCareerStats.monthsCount",
    "queueMin": "content-data.js · ANTREAN_DATA.terbaru.tot (median)",
    "queueN": "content-data.js · ANTREAN_DATA.sampel",
    "queuePeriode": "content-data.js · ANTREAN_DATA.periode"
  };
  TLV.dataDiterbitkan = "23 November 2026 pukul 05.05";
})(window.TLV = window.TLV || {});

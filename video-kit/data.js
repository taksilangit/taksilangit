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
    "queuePeriode": "16 Jun – 23 Nov 2026",
    "frasaInggris": 16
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
    "queuePeriode": "content-data.js · ANTREAN_DATA.periode",
    "frasaInggris": "content-data.js · jumlah AIRPORT_PHRASES (halaman Inggris Bandara)"
  };
  TLV.dataDiterbitkan = "23 November 2026 pukul 05.05";
  /* Tujuan antar dari bandara (bobot = hari ada perjalanan bandara -> area) dan zona peta situs (viewBox 640x425) */
  TLV.tujuan = Object.freeze([{"id":"pik_pluit","nama":"PIK / Pluit / Penjaringan","singkat":"PIK & Pluit","bobot":135},{"id":"tng_kota","nama":"Kota Tangerang & Cipondoh","singkat":"Kota Tangerang","bobot":134},{"id":"jakbar","nama":"Jakarta Barat (Tomang / Puri / Joglo)","singkat":"Jakarta Barat","bobot":118},{"id":"jaksel","nama":"Jakarta Selatan (Mampang / TB Simatupang)","singkat":"Jakarta Selatan","bobot":98},{"id":"jaktim","nama":"Jakarta Timur (Cawang / Halim / Pulogadung)","singkat":"Jakarta Timur","bobot":82},{"id":"jakpus","nama":"Jakarta Pusat (Thamrin / Sudirman / Gambir)","singkat":"Jakarta Pusat","bobot":79},{"id":"bsd_tangsel","nama":"BSD / Serpong / Bintaro","singkat":"Tangsel & BSD","bobot":77},{"id":"bks","nama":"Bekasi Kota & Cikarang","singkat":"Bekasi","bobot":69},{"id":"scbd_senayan","nama":"SCBD / Senayan / Kebayoran","singkat":"SCBD & Senayan","bobot":68},{"id":"dpk","nama":"Depok & Cinere","singkat":"Depok","bobot":56},{"id":"jakut","nama":"Jakarta Utara (Kelapa Gading / Ancol)","singkat":"Jakarta Utara","bobot":34},{"id":"bgr","nama":"Bogor & Sentul","singkat":"Bogor","bobot":31}]);
  TLV.zona = Object.freeze([{"id":"soetta_t1","singkat":"T1 Soetta","poligon":"45,92 102,82 114,122 52,130","x":80,"y":108},{"id":"soetta_t2","singkat":"T2 Soetta","poligon":"102,82 156,74 166,116 114,122","x":134,"y":98},{"id":"soetta_t3","singkat":"T3 Soetta","poligon":"156,74 205,86 196,138 166,116","x":182,"y":108},{"id":"pik_pluit","singkat":"PIK & Pluit","poligon":"205,86 278,74 286,120 202,126","x":244,"y":102},{"id":"tng_kota","singkat":"Kota Tangerang","poligon":"52,130 166,116 196,138 192,198 118,212 58,184","x":124,"y":168},{"id":"jakbar","singkat":"Jakarta Barat","poligon":"196,138 282,124 288,196 192,198","x":240,"y":162},{"id":"jakut","singkat":"Jakarta Utara","poligon":"278,74 432,84 422,138 286,120","x":356,"y":108},{"id":"jakpus","singkat":"Jakarta Pusat","poligon":"282,124 352,128 364,186 288,196","x":322,"y":160},{"id":"jaktim","singkat":"Jakarta Timur","poligon":"352,128 422,138 468,176 452,246 378,252 364,186","x":412,"y":192},{"id":"bks","singkat":"Bekasi","poligon":"432,84 530,96 592,154 574,240 520,276 452,246 468,176 422,138","x":518,"y":182},{"id":"scbd_senayan","singkat":"SCBD & Senayan","poligon":"266,196 326,192 332,242 264,244","x":298,"y":220},{"id":"jaksel","singkat":"Jakarta Selatan","poligon":"326,192 364,186 378,252 356,296 272,292 264,244 332,242","x":332,"y":256},{"id":"bsd_tangsel","singkat":"Tangsel & BSD","poligon":"118,212 192,198 266,196 264,244 272,292 220,312 124,296 92,254","x":184,"y":258},{"id":"dpk","singkat":"Depok","poligon":"272,292 356,296 374,340 296,356 232,344 220,312","x":302,"y":326},{"id":"bgr","singkat":"Bogor","poligon":"232,344 296,356 374,340 434,362 402,408 248,412 186,380","x":312,"y":384}]);
  /* Frasa bahasa Inggris halaman Inggris Bandara (urutan sama dengan situs; dirujuk naskah dengan nomor 1..n) */
  TLV.frasa = Object.freeze(["Good morning / Good evening, welcome to Green SM Electric Taxi. Let me help you with your luggage.","May I confirm your name and destination, please?","Please fasten your seatbelt for your safety.","I am waiting at Terminal 3 Arrival, Gate 3. My car is a turquoise Green SM electric taxi.","We are heading to your hotel via the Airport Toll Road. Is that okay with you?","The estimated travel time is about 45 minutes depending on traffic.","Please note that the toll fee is added according to the official receipt or app.","Traffic ahead is a bit heavy. Would you like me to take an alternative route?","Is the air conditioning temperature comfortable for you?","This is a 100% electric vehicle — quiet cabin and zero tailpipe emissions.","Feel free to let me know if you need a short rest stop or phone charging.","I will drive smoothly so you can relax after your flight.","We have arrived at your destination. Let me help unload your luggage.","Please double-check your phone, passport, wallet, and personal belongings.","Please exit from the left side for your safety. Watch out for motorbikes.","Thank you for riding with Green SM. Have a wonderful stay in Jakarta!"]);
})(window.TLV = window.TLV || {});

// Kota Langit · kartu "catatan nyata". Angka TIDAK diketik di sini: semuanya dari
// video-kit/data.js (dibuat otomatis oleh tools/sync-video-data.cjs dari data beranda).
(function () {
  'use strict';
  var box = document.getElementById('realStats'), note = document.getElementById('realNote');
  if (!box) return;
  var T = window.TLV || {}, d = T.data;
  if (!d) { box.innerHTML = '<p class="sec-p">Catatan belum bisa dimuat. <a href="/">Lihat di beranda</a>.</p>'; return; }
  var n = function (v, dec) { return Number(v).toLocaleString('id-ID', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }); };
  var cards = [
    ['🚕', n(d.trips), 'perjalanan selesai', 'dalam ' + n(d.months) + ' bulan'],
    ['⭐', n(d.rating, 1), 'rating penumpang', n(d.fiveStar) + ' ulasan bintang 5'],
    ['🛡️', n(d.safeDays), 'hari tanpa pelanggaran', 'berturut-turut'],
    ['🌿', '±' + n(d.co2Ton, 2) + ' ton', 'CO₂ dihemat', 'perkiraan, dibanding mobil bensin'],
    ['🌳', n(d.trees), 'pohon setara', 'penyerapan CO₂ setahun'],
    ['🛣️', n(d.odoKm), 'km ditempuh', 'tanpa setetes bensin']
  ];
  box.innerHTML = cards.map(function (c) {
    return '<div class="kpi"><b><span aria-hidden="true">' + c[0] + '</span> ' + c[1] + '</b><span>' + c[2] + '</span><small>' + c[3] + '</small></div>';
  }).join('');
  if (note && T.dataDiterbitkan) note.innerHTML = 'Data diterbitkan ' + T.dataDiterbitkan + '. Angka CO₂ dan pohon adalah perkiraan. <a href="/">Lihat data lengkap di beranda</a>.';
})();

/* Taksi Langit · Video Kit · TOKEN
   Satu-satunya sumber warna, huruf, ukuran, zona aman, dan gerak untuk semua video.
   Ubah di sini, semua video ikut berubah. Aturan lengkap: video-kit/VIDEO.md */
(function (TLV) {
  'use strict';
  TLV.tokens = Object.freeze({
    canvas: { w: 1080, h: 1920, fps: 30 },
    color: Object.freeze({
      cyan: '#2DCCD3',      // warna merek utama + bodi VF e34
      cyanHi: '#6FE6EC',    // sorotan cyan (teks aksen di atas gelap)
      cyanLo: '#128F98',    // bayangan cyan
      yellow: '#FFCE00',    // warna merek kedua: label, tombol, logo
      yellowInk: '#1B1500', // teks di atas kuning
      ink: '#06323A',       // teks di atas cyan (bodi mobil, lampu TAKSI)
      navy: '#0B1F29',      // latar logo
      white: '#FFFFFF',
      textSoft: '#CFE6EC',  // subjudul / catatan di atas gelap
      card: 'rgba(16,43,54,.92)', cardLine: '#1F4C5C',
      green: '#5DFF9D',     // baterai / pengisian daya
      signGreen: '#0D6B3C', // rambu jalan tol Indonesia
      danger: '#FF2D2D'
    }),
    font: 'Sora, Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    type: Object.freeze({ label: 34, title: 84, titleXL: 96, sub: 52, note: 36, small: 26, stat: 100 }),
    /* Zona aman teks keterangan (tombol & caption TikTok/Reels/Shorts menutupi tepi bawah dan kanan) */
    safe: Object.freeze({ top: 140, bottom: 320, left: 60, right: 120 }),
    captionMaxW: 840,
    motion: Object.freeze({ enter: 0.5, rise: 50, crossfade: 0.35, overlap: 0.2, camZoomMax: 0.05 }),
    /* Cahaya tetap per lokasi, supaya suasana tiap tempat selalu sama */
    light: Object.freeze({ mendarat: 'subuh', pengendapan: 'subuh', keTerminal: 'pagi', kedatangan: 'pagi', tol: 'siang', rekamJejak: 'senja', spklu: 'malam' }),
    sky: Object.freeze({
      subuh: [[0, '#0d1633'], [.45, '#33335e'], [.75, '#9a5d6e'], [1, '#f2a36f']],
      pagi: [[0, '#3f9fd6'], [.6, '#a9dcf2'], [1, '#fdebc8']],
      siang: [[0, '#2f97d6'], [.65, '#93d3f1'], [1, '#e4f5fa']],
      senja: [[0, '#2a2f5e'], [.5, '#b55a4a'], [1, '#ffb866']],
      malam: [[0, '#030a14'], [.6, '#0a1d30'], [1, '#173a4f']]
    }),
    /* Karakter tetap */
    driver: Object.freeze({ shirt: '#2DCCD3', shirtHi: '#6FE6EC', collar: true, badge: true, pants: '#1C2A33', skin: '#B97C55' }),
    /* Audio: sama untuk semua video. Suara (voice ID & setelan ElevenLabs) ada di video-kit/suara.json */
    audio: Object.freeze({
      voDelay: 0.3,        // detik setelah adegan mulai sebelum VO masuk
      voTail: 0.35,        // jeda minimal setelah VO selesai sebelum adegan berganti
      loudness: -14,       // LUFS terintegrasi (standar TikTok/Reels/Shorts)
      truePeak: -1.5,      // dBTP
      musicDb: -20,        // musik latar saat tidak ada VO
      /* Rantai olah VO ala studio: buang dengung <80 Hz, kurangi lumpur 300 Hz, tambah kejernihan 3 kHz,
         kurangi desis s, kompresi halus. Diterapkan ke setiap klip sebelum dicampur. */
      voChain: 'highpass=f=80,equalizer=f=300:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.5:g=2.5,deesser=i=0.4,acompressor=threshold=0.1:ratio=3:attack=8:release=120:makeup=2',
      duck: { threshold: 0.03, ratio: 8, attack: 20, release: 350 }
    }),
    disclaimer: 'Konten pribadi mitra · bukan akun resmi Green SM'
  });
})(window.TLV = window.TLV || {});

// Bank naskah Reel @kota.taksilangit yang bukan angka: cerita (fiksi) dan pengenalan fitur.
// Setiap adegan: { at: kunci tempat di PLACES (kamera menuju ke sana), jam, cuaca, lab, l1, l2, sub, vo, z? }
// Semua cerita FIKSI. Tanpa nama/data penumpang asli, tanpa politik/agama, horor ringan (tanpa darah/kekerasan).

// Seri bersambung "Sehari di Kota Langit" dengan tokoh Bang Raka, driver baru.
export const SEHARI = [
  { judul: 'Hari pertama Bang Raka', s: [
    { at: 'stockyard', jam: 7, cuaca: 'cerah', lab: 'SEHARI DI KOTA LANGIT · EP 1', l1: 'Hari pertama', l2: 'Bang Raka', sub: 'Cerita fiksi', vo: 'Ini Bang Raka. Hari ini hari pertamanya jadi driver taksi listrik di Kota Langit.' },
    { at: 'stockyard', jam: 8, cuaca: 'cerah', lab: 'STOCKYARD GUNUNG SINDUR', l1: 'Ratusan unit', l2: 'menunggu driver baru', sub: 'Di sinilah semua driver mengambil taksinya', vo: 'Pagi-pagi dia datang ke Stockyard Gunung Sindur. Ratusan taksi baru berjajar menunggu.' },
    { at: 'stockyard', jam: 9, cuaca: 'cerah', lab: 'BONUS DRIVER BARU', l1: '+45 Koin Awan', l2: 'langsung masuk', sub: 'Setelah pendaftaran selesai', vo: 'Pendaftaran beres, empat puluh lima Koin Awan langsung masuk. Lumayan buat modal awal.' },
    { at: 'aeon', jam: 10, cuaca: 'cerah', lab: 'MULAI NARIK', l1: 'Pertama kali', l2: 'nyalakan aplikasi', sub: 'Tujuan pertama: POI AEON BSD', vo: 'Dia nyalakan aplikasi dan menuju POI terdekat. Deg-degan nunggu order pertama.' }
  ], tanya: 'Kamu masih ingat hari pertamamu kerja?' },
  { judul: 'Order pertama', s: [
    { at: 'aeon', jam: 10, cuaca: 'cerah', lab: 'SEHARI DI KOTA LANGIT · EP 2', l1: 'Order pertama', l2: 'akhirnya masuk!', sub: 'Cerita fiksi', vo: 'Lima menit di POI AEON BSD, notifikasi berbunyi. Order pertama Bang Raka!' },
    { at: 'bsd', jam: 11, cuaca: 'cerah', lab: 'JEMPUT', l1: 'Sapa dulu,', l2: 'cek tujuan', sub: 'Penumpang minta ke Bandara Soekarno-Hatta', vo: 'Dia sapa penumpangnya, cek tujuan: Bandara Soekarno-Hatta.' },
    { at: 't3', jam: 12, cuaca: 'cerah', lab: 'ANTAR', l1: 'Sampai Terminal 3', l2: 'tepat waktu', sub: 'Bintang lima pertama ⭐', vo: 'Lewat tol, sampai Terminal tiga tepat waktu. Bintang lima pertamanya.' },
    { at: 'endap', jam: 13, cuaca: 'cerah', lab: 'PELAJARAN HARI INI', l1: 'Ramah, rapi,', l2: 'tepat waktu', sub: 'Tiga hal yang bikin penumpang balik lagi', vo: 'Pelajaran hari ini: ramah, rapi, dan tepat waktu.' }
  ], tanya: 'Order pertamamu dulu ke mana?' },
  { judul: 'Antre SPKLU tengah malam', s: [
    { at: 'spklu', jam: 23, cuaca: 'cerah', lab: 'SEHARI DI KOTA LANGIT · EP 3', l1: 'Baterai tinggal', l2: '12 persen', sub: 'Cerita fiksi', vo: 'Jam sebelas malam, baterai Bang Raka tinggal dua belas persen.' },
    { at: 'antre', jam: 23, cuaca: 'cerah', lab: 'SPKLU TAKSI LANGIT', l1: 'Gratis', l2: 'jam 23.00–06.00', sub: 'Siang diskon 50%', vo: 'Dia pilih SPKLU Taksi Langit. Jam segini gratis, tapi antreannya panjang.' },
    { at: 'antre', jam: 1, cuaca: 'cerah', lab: 'ANTREAN PANJANG', l1: 'Sabar menunggu,', l2: 'ngobrol sesama driver', sub: 'SPKLU umum lebih cepat, tapi lebih mahal', vo: 'Sambil antre, dia ngobrol sama driver lain. Ada yang pilih SPKLU umum biar cepat, walau lebih mahal.' },
    { at: 'spklu', jam: 4, cuaca: 'cerah', lab: 'PENUH LAGI', l1: 'Baterai 100%', l2: 'siap narik subuh', sub: 'Hemat, asal pintar atur waktu', vo: 'Subuh, baterai penuh lagi tanpa bayar. Hemat, asal pintar atur waktu.' }
  ], tanya: 'Kamu pilih antre gratis atau bayar biar cepat?' },
  { judul: 'Sepi order', s: [
    { at: 'blokm', jam: 14, cuaca: 'berawan', lab: 'SEHARI DI KOTA LANGIT · EP 4', l1: 'Siang yang sepi', l2: 'nggak ada order', sub: 'Cerita fiksi', vo: 'Siang itu sepi. Sudah setengah jam Bang Raka keliling tanpa order.' },
    { at: 'blokm', jam: 14, cuaca: 'berawan', lab: 'POI TAKSI', l1: 'Mangkal di', l2: 'POI Blok M', sub: 'Order datang lebih cepat di POI', vo: 'Dia ingat saran senior: kalau sepi, mangkal di POI Taksi. Dia menuju Blok M.' },
    { at: 'lippokemang', jam: 15, cuaca: 'berawan', lab: 'ORDER MASUK', l1: 'Belum sepuluh', l2: 'menit, ting!', sub: '22 POI Taksi tersebar di Jabodetabek', vo: 'Belum sepuluh menit, order masuk. Jemput di Lippo Mall Kemang.' },
    { at: 'blokm', jam: 16, cuaca: 'cerah', lab: 'TIPS', l1: 'Jangan muter', l2: 'tanpa tujuan', sub: 'Hemat baterai, order lebih cepat', vo: 'Tipsnya: jangan muter tanpa tujuan. Hemat baterai, order lebih cepat.' }
  ], tanya: 'POI favoritmu yang mana?' },
  { judul: 'Hujan di Sudirman', s: [
    { at: 'dukuhatas', jam: 17, cuaca: 'hujan', lab: 'SEHARI DI KOTA LANGIT · EP 5', l1: 'Hujan deras', l2: 'jam pulang kantor', sub: 'Cerita fiksi', vo: 'Sore itu hujan deras di Sudirman. Jam pulang kantor, order berdatangan.' },
    { at: 'scbd', jam: 17, cuaca: 'hujan', lab: 'BONUS HUJAN', l1: 'Order hujan', l2: 'bonus ×1,15', sub: 'Badai petir ×1,25', vo: 'Order saat hujan dapat bonus. Tapi Bang Raka tetap jalan pelan.' },
    { at: 'gbk', jam: 18, cuaca: 'hujan', lab: 'KESELAMATAN', l1: 'Jaga jarak,', l2: 'lampu menyala', sub: 'Jalan licin, rem lebih awal', vo: 'Jaga jarak, nyalakan lampu, rem lebih awal. Selamat sampai tujuan lebih penting.' },
    { at: 'kokas', jam: 19, cuaca: 'berawan', lab: 'TERIMA KASIH', l1: '"Makasih, Bang,', l2: 'pelan tapi aman"', sub: 'Pujian terbaik hari ini', vo: 'Penumpangnya turun sambil bilang, makasih Bang, pelan tapi aman.' }
  ], tanya: 'Kamu tetap narik pas hujan deras?' },
  { judul: 'Pulang ke pool', s: [
    { at: 'pool', jam: 21, cuaca: 'cerah', lab: 'SEHARI DI KOTA LANGIT · EP 6', l1: 'Waktunya', l2: 'pulang ke pool', sub: 'Cerita fiksi', vo: 'Jam sembilan malam, Bang Raka pulang ke Pool Depot Kemayoran.' },
    { at: 'pool', jam: 21, cuaca: 'cerah', lab: 'RIWAYAT PERJALANAN', l1: '14 order', l2: 'hari ini', sub: 'Menu akun → Riwayat', vo: 'Dia buka riwayat. Empat belas order hari ini, dari BSD sampai Kemang.' },
    { at: 'pool', jam: 22, cuaca: 'cerah', lab: 'RIWAYAT KOIN', l1: 'Koin masuk', l2: '& keluar tercatat', sub: 'Bonus, isi daya, servis', vo: 'Riwayat koin juga rapi: bonus masuk, biaya isi daya keluar. Semua tercatat.' },
    { at: 'residence', jam: 23, cuaca: 'cerah', lab: 'BESOK LAGI', l1: 'Istirahat dulu,', l2: 'besok narik lagi', sub: 'Bersambung…', vo: 'Istirahat dulu. Besok, Kota Langit menunggu lagi. Bersambung.' }
  ], tanya: 'Mau lanjut cerita Bang Raka ke mana?' }
];

// Kisah penumpang (fiksi, tanpa data pribadi).
export const PENUMPANG = [
  { judul: 'Kejar pesawat', s: [
    { at: 'gambir', jam: 5, cuaca: 'cerah', lab: 'KISAH PENUMPANG', l1: '"Bang, pesawat', l2: 'saya 50 menit lagi!"', sub: 'Cerita fiksi', vo: 'Subuh di Stasiun Gambir. Penumpang masuk sambil panik. Pesawatnya lima puluh menit lagi.' },
    { at: 'monas', jam: 5, cuaca: 'cerah', lab: 'TETAP TENANG', l1: 'Ambil tol,', l2: 'tetap aman', sub: 'Ngebut bukan pilihan', vo: 'Sopirnya tetap tenang. Ambil tol, tanpa ngebut.' },
    { at: 't3', jam: 6, cuaca: 'cerah', lab: 'TERMINAL 3', l1: 'Sampai 25 menit', l2: 'sebelum boarding', sub: 'Masih sempat check-in', vo: 'Sampai di Terminal tiga, dua puluh lima menit sebelum boarding. Masih sempat.' },
    { at: 'soetta', jam: 6, cuaca: 'cerah', lab: 'PESAN SOPIR', l1: 'Berangkat', l2: 'lebih awal ya!', sub: 'Jakarta susah ditebak', vo: 'Pesannya cuma satu: lain kali berangkat lebih awal ya.' }
  ], tanya: 'Pernah hampir ketinggalan pesawat?' },
  { judul: 'Kue ulang tahun', s: [
    { at: 'pasarbaru', jam: 15, cuaca: 'cerah', lab: 'KISAH PENUMPANG', l1: 'Seorang ibu', l2: 'memangku kue tart', sub: 'Cerita fiksi', vo: 'Seorang ibu naik di Pasar Baru, memangku kue ulang tahun tiga tingkat.' },
    { at: 'jis', jam: 15, cuaca: 'cerah', lab: 'PELAN-PELAN', l1: '"Pelan ya, Pak,', l2: 'buat cucu saya"', sub: 'Tujuan: Kelapa Gading', vo: 'Pelan ya, Pak. Ini buat ulang tahun cucu saya.' },
    { at: 'kelapagading', jam: 16, cuaca: 'cerah', lab: 'SAMPAI', l1: 'Kuenya', l2: 'selamat utuh 🎂', sub: 'Polisi tidur dilewati super pelan', vo: 'Setiap polisi tidur dilewati super pelan. Kuenya sampai utuh.' },
    { at: 'kelapagading', jam: 17, cuaca: 'cerah', lab: 'BONUS', l1: 'Dapat sepotong', l2: 'kue dan doa', sub: 'Rezeki nggak selalu berupa uang', vo: 'Sopirnya dapat sepotong kue dan doa. Rezeki nggak selalu berupa uang.' }
  ], tanya: 'Barang paling unik yang pernah kamu bawa naik taksi?' },
  { judul: 'Hari sidang skripsi', s: [
    { at: 'margonda', jam: 7, cuaca: 'berawan', lab: 'KISAH PENUMPANG', l1: 'Mahasiswa', l2: 'gemetar di jok belakang', sub: 'Cerita fiksi', vo: 'Pagi di Margonda. Seorang mahasiswa naik, tangannya gemetar pegang map.' },
    { at: 'ui', jam: 7, cuaca: 'berawan', lab: 'HARI PENTING', l1: '"Hari ini', l2: 'sidang skripsi, Pak"', sub: 'Tujuan: Kampus UI Depok', vo: 'Hari ini saya sidang skripsi, Pak. Doakan ya.' },
    { at: 'ui', jam: 8, cuaca: 'cerah', lab: 'SEMANGAT', l1: '"Kamu sudah', l2: 'sampai sejauh ini"', sub: 'Sopir ikut menyemangati', vo: 'Kamu sudah sampai sejauh ini. Tinggal satu langkah lagi.' },
    { at: 'margocity', jam: 13, cuaca: 'cerah', lab: 'SORENYA', l1: 'Rating bintang 5:', l2: '"LULUS, PAK!"', sub: 'Komentar terbaik minggu ini', vo: 'Sorenya, masuk rating bintang lima dengan komentar: lulus, Pak!' }
  ], tanya: 'Tag teman yang lagi berjuang skripsi 👇' },
  { judul: 'Senja di Sunda Kelapa', s: [
    { at: 'kotatua', jam: 16, cuaca: 'cerah', lab: 'KISAH PENUMPANG', l1: 'Wisatawan', l2: 'dari luar kota', sub: 'Cerita fiksi', vo: 'Dua wisatawan naik di Kota Tua. Pertama kali ke Jakarta.' },
    { at: 'kotatua', jam: 16, cuaca: 'cerah', lab: 'TANYA REKOMENDASI', l1: '"Tempat bagus', l2: 'buat lihat senja?"', sub: 'Sopir jadi pemandu dadakan', vo: 'Pak, tempat bagus buat lihat senja di mana ya?' },
    { at: 'sundakelapa', jam: 18, cuaca: 'cerah', lab: 'SUNDA KELAPA', l1: 'Kapal pinisi', l2: 'dan langit jingga', sub: 'Dekat, cuma beberapa menit', vo: 'Diantar ke Pelabuhan Sunda Kelapa. Kapal pinisi dan langit jingga.' },
    { at: 'sundakelapa', jam: 18, cuaca: 'cerah', lab: 'KENANGAN', l1: '"Foto pertama kami', l2: 'di Jakarta"', sub: 'Sopir taksi = duta kota', vo: 'Katanya, ini foto pertama kami di Jakarta. Sopir taksi memang duta kotanya.' }
  ], tanya: 'Spot senja favoritmu di Jakarta?' },
  { judul: 'Dompet ketinggalan', s: [
    { at: 'pim', jam: 20, cuaca: 'cerah', lab: 'KISAH PENUMPANG', l1: 'Ada dompet', l2: 'di jok belakang', sub: 'Cerita fiksi', vo: 'Selesai antar penumpang dari Pondok Indah Mall, sopir menemukan dompet di jok belakang.' },
    { at: 'pooljoglo', jam: 21, cuaca: 'cerah', lab: 'JANGAN DIBUKA', l1: 'Langsung lapor', l2: 'ke pool', sub: 'Barang tertinggal diserahkan lewat jalur resmi', vo: 'Dia nggak buka isinya. Langsung lapor dan serahkan ke pool.' },
    { at: 'pooljoglo', jam: 22, cuaca: 'cerah', lab: 'KEMBALI', l1: 'Pemiliknya', l2: 'lega banget', sub: 'Kejujuran itu servis terbaik', vo: 'Malam itu juga pemiliknya datang. Lega banget.' },
    { at: 'residence', jam: 23, cuaca: 'cerah', lab: 'PELAJARAN', l1: 'Cek jok', l2: 'tiap selesai order', sub: 'Kebiasaan kecil, dampak besar', vo: 'Kebiasaan kecil: cek jok setiap selesai order.' }
  ], tanya: 'Pernah ketinggalan barang di taksi?' }
];

// Cerita horor ringan (fiksi). Selalu malam.
export const HOROR = [
  { judul: 'Penumpang Kota Tua', s: [
    { at: 'kotatua', jam: 0, cuaca: 'berawan', lab: 'CERITA HOROR · FIKSI', l1: 'Order jam', l2: '00.13', sub: 'Jemput: Kota Tua', vo: 'Jam dua belas lewat tiga belas. Order masuk, jemput di Kota Tua.' },
    { at: 'kotatua', jam: 0, cuaca: 'berawan', lab: '', l1: 'Penumpangnya', l2: 'diam saja', sub: 'Tujuan: Pelabuhan Sunda Kelapa', vo: 'Penumpangnya diam saja. Tujuannya Pelabuhan Sunda Kelapa. Padahal dekat sekali.' },
    { at: 'sundakelapa', jam: 1, cuaca: 'hujan', lab: '', l1: 'Sampai.', l2: 'Jok belakang kosong.', sub: 'Pintu tidak pernah terbuka', vo: 'Sampai di pelabuhan, sopir menoleh. Jok belakang kosong. Pintunya tidak pernah terbuka.' },
    { at: 'sundakelapa', jam: 1, cuaca: 'hujan', lab: '', l1: 'Di aplikasi:', l2: 'jarak 0 km', sub: '…dan rating bintang lima', vo: 'Di aplikasi tercatat, jarak nol kilometer. Dan rating bintang lima.' }
  ], tanya: 'Kamu berani ambil order jam segini?' },
  { judul: 'Taksi tanpa sopir', s: [
    { at: 'antre', jam: 2, cuaca: 'berawan', lab: 'CERITA HOROR · FIKSI', l1: 'Antre SPKLU', l2: 'jam 2 pagi', sub: 'Gratis, tapi sepi', vo: 'Jam dua pagi, antre di SPKLU. Gratis, tapi sepi sekali.' },
    { at: 'antre', jam: 2, cuaca: 'berawan', lab: '', l1: 'Taksi di depan', l2: 'maju sendiri', sub: 'Kursi sopirnya kosong', vo: 'Taksi di depannya maju pelan. Waktu disalip, kursi sopirnya kosong.' },
    { at: 'spklu', jam: 3, cuaca: 'hujan', lab: '', l1: 'Nomor lambungnya', l2: 'tidak terdaftar', sub: 'Petugas bilang: unit itu sudah lama pensiun', vo: 'Kata petugas, nomor lambung itu sudah lama tidak terdaftar.' },
    { at: 'spklu', jam: 3, cuaca: 'hujan', lab: '', l1: 'Tapi baterainya', l2: 'terisi penuh…', sub: 'Siapa yang mencolokkan?', vo: 'Tapi besok paginya, catatan SPKLU menunjukkan unit itu terisi penuh.' }
  ], tanya: 'Siapa yang mencolokkan? Tulis teorimu 👇' },
  { judul: 'Wangi melati di Situ Gintung', s: [
    { at: 'situgintung', jam: 1, cuaca: 'hujan', lab: 'CERITA HOROR · FIKSI', l1: 'Hujan, jam 1', l2: 'jemput di tepi situ', sub: 'Situ Gintung', vo: 'Hujan rintik, jam satu. Jemput di tepi Situ Gintung.' },
    { at: 'situgintung', jam: 1, cuaca: 'hujan', lab: '', l1: 'Bajunya kering,', l2: 'padahal hujan', sub: 'Tujuan: Pamulang', vo: 'Penumpangnya naik. Bajunya kering, padahal di luar hujan deras.' },
    { at: 'pamulang', jam: 2, cuaca: 'hujan', lab: '', l1: 'Wangi melati', l2: 'memenuhi kabin', sub: 'Pengharum sopir aroma kopi', vo: 'Kabin tiba-tiba wangi melati. Padahal pengharumnya aroma kopi.' },
    { at: 'pamulang', jam: 2, cuaca: 'hujan', lab: '', l1: '"Sudah sampai, Bu."', l2: 'Tak ada jawaban.', sub: 'Hanya sehelai melati di jok', vo: 'Sudah sampai, Bu. Tidak ada jawaban. Hanya sehelai melati di jok belakang.' }
  ], tanya: 'Kamu pernah cium wangi aneh di jalan malam?' },
  { judul: 'Lampu di spion', s: [
    { at: 'pondokaren', jam: 0, cuaca: 'hujan', lab: 'CERITA HOROR · FIKSI', l1: 'Tol JORR', l2: 'tengah malam', sub: 'Hujan, jalan kosong', vo: 'Tol JORR tengah malam. Hujan, jalanan kosong.' },
    { at: 'pondokaren', jam: 0, cuaca: 'hujan', lab: '', l1: 'Sepasang lampu', l2: 'terus membuntuti', sub: 'Jarak selalu sama', vo: 'Sepasang lampu di belakang terus membuntuti. Jaraknya selalu sama.' },
    { at: 'pondokaren', jam: 1, cuaca: 'badai', lab: '', l1: 'Menoleh ke belakang:', l2: 'tidak ada mobil', sub: 'Di spion, lampunya masih ada', vo: 'Dia menoleh langsung. Tidak ada mobil. Tapi di spion, lampunya masih ada.' },
    { at: 'residence', jam: 2, cuaca: 'hujan', lab: '', l1: 'Sampai rumah,', l2: 'lampunya padam', sub: 'Tepat saat mesin dimatikan', vo: 'Sampai rumah, lampu itu padam. Tepat saat mesin dimatikan.' }
  ], tanya: 'Lanjut part 2 atau cukup? 👀' },
  { judul: 'Salam dari Terminal 3', s: [
    { at: 't3', jam: 3, cuaca: 'berawan', lab: 'CERITA HOROR · FIKSI', l1: 'Terminal 3,', l2: 'jam 3 pagi', sub: 'Penerbangan terakhir sudah lama mendarat', vo: 'Terminal tiga, jam tiga pagi. Penerbangan terakhir sudah lama mendarat.' },
    { at: 't3', jam: 3, cuaca: 'berawan', lab: '', l1: '"Titip salam', l2: 'buat ibu saya"', sub: 'Alamat di Cibubur', vo: 'Seorang bapak menitipkan amplop. Titip salam buat ibu saya, di Cibubur.' },
    { at: 'kotawisata', jam: 5, cuaca: 'berawan', lab: '', l1: 'Rumahnya', l2: 'sudah lama kosong', sub: 'Kata tetangga: pindah 10 tahun lalu', vo: 'Rumahnya sudah lama kosong. Kata tetangga, keluarganya pindah sepuluh tahun lalu.' },
    { at: 'kotawisata', jam: 6, cuaca: 'cerah', lab: '', l1: 'Amplopnya', l2: 'tanpa nama', sub: 'Isinya foto taksi… nomor lambungnya sendiri', vo: 'Amplopnya dibuka. Isinya foto taksi, dengan nomor lambungnya sendiri.' }
  ], tanya: 'Kamu bakal buka amplopnya atau nggak?' }
];

// Pengenalan fitur game.
export const FITUR = [
  { judul: 'Riwayat perjalanan', s: [
    { at: 'residence', jam: 20, cuaca: 'cerah', lab: 'FITUR BARU', l1: 'Riwayat', l2: 'perjalanan', sub: 'Menu akun → Riwayat', vo: 'Fitur baru di Kota Langit: riwayat perjalanan.' },
    { at: 'soetta', jam: 10, cuaca: 'cerah', lab: 'SEMUA ORDER TERCATAT', l1: 'Jemput, tujuan,', l2: 'jarak & tarif', sub: 'Lengkap sampai 30 hari', vo: 'Setiap order tercatat: titik jemput, tujuan, jarak, dan tarifnya.' },
    { at: 'scbd', jam: 15, cuaca: 'cerah', lab: 'PENDAPATAN', l1: 'Lihat hari mana', l2: 'paling cuan', sub: 'Atur strategi narik besok', vo: 'Lihat hari mana yang paling ramai, lalu atur strategi narik besok.' }
  ], tanya: 'Rute mana yang paling sering kamu ambil?' },
  { judul: 'Riwayat Koin Awan', s: [
    { at: 'residence', jam: 11, cuaca: 'cerah', lab: 'FITUR', l1: 'Riwayat', l2: 'Koin Awan', sub: 'Menu akun → Riwayat → Koin', vo: 'Koinmu ke mana saja? Cek di riwayat Koin Awan.' },
    { at: 'spklu', jam: 14, cuaca: 'cerah', lab: 'KOIN KELUAR', l1: 'Isi daya,', l2: 'tol & servis', sub: 'Semua tercatat dengan waktunya', vo: 'Koin keluar untuk isi daya, tol, dan servis. Semua tercatat.' },
    { at: 'stockyard', jam: 9, cuaca: 'cerah', lab: 'KOIN MASUK', l1: 'Bonus driver baru,', l2: 'ajak teman, misi', sub: 'Hemat = naik pangkat lebih cepat', vo: 'Koin masuk dari bonus driver baru, ajak teman, dan misi harian.' }
  ], tanya: 'Koinmu sekarang berapa?' },
  { judul: 'SPKLU hemat', s: [
    { at: 'spklu', jam: 12, cuaca: 'cerah', lab: 'SPKLU TAKSI LANGIT', l1: 'Diskon 50%', l2: 'jam 06.00–23.00', sub: 'Di Langit Residence', vo: 'SPKLU Taksi Langit diskon lima puluh persen dari jam enam pagi sampai jam sebelas malam.' },
    { at: 'antre', jam: 0, cuaca: 'cerah', lab: 'MALAM HARI', l1: 'GRATIS', l2: 'jam 23.00–06.00', sub: 'Tapi antreannya panjang', vo: 'Jam sebelas malam sampai enam pagi gratis. Tapi siap-siap antre panjang.' },
    { at: 'spkluap', jam: 16, cuaca: 'cerah', lab: 'SPKLU UMUM', l1: 'Lebih cepat,', l2: 'lebih mahal', sub: 'Soetta, Blok M, Bekasi', vo: 'Buru-buru? SPKLU umum di bandara, Blok M, dan Bekasi lebih cepat, tapi lebih mahal.' }
  ], tanya: 'Tim gratis tengah malam atau tim bayar biar cepat?' },
  { judul: 'POI Taksi', s: [
    { at: 'livingworld', jam: 13, cuaca: 'cerah', lab: 'FITUR', l1: 'POI Taksi', l2: '22 titik mangkal', sub: 'Order datang lebih cepat', vo: 'Sepi order? Pergi ke POI Taksi. Ada dua puluh dua titik mangkal.' },
    { at: 'kcic', jam: 15, cuaca: 'cerah', lab: 'OTOMATIS', l1: 'Satu ketuk,', l2: 'taksi jalan sendiri', sub: 'Pilih POI terdekat', vo: 'Satu ketuk, taksimu jalan sendiri ke POI terdekat.' },
    { at: 'pikave', jam: 17, cuaca: 'cerah', lab: 'DARI PIK SAMPAI SENTUL', l1: 'Mall, stasiun,', l2: 'sampai event MRT', sub: 'Tersebar di seluruh Jabodetabek', vo: 'Dari PIK sampai Sentul, dari mall sampai stasiun.' }
  ], tanya: 'POI mana yang paling dekat rumahmu?' },
  { judul: 'Misi & pangkat', s: [
    { at: 'residence', jam: 9, cuaca: 'cerah', lab: 'FITUR', l1: 'Misi harian', l2: '& pangkat', sub: 'Setiap hari misi baru', vo: 'Setiap hari ada misi baru di Kota Langit.' },
    { at: 'soetta', jam: 12, cuaca: 'cerah', lab: 'NAIK PANGKAT', l1: 'Dari Driver Baru', l2: 'sampai Legenda Langit 👑', sub: 'Kumpulkan perjalanan & rating', vo: 'Kumpulkan perjalanan dan rating, naik pangkat sampai Legenda Langit.' },
    { at: 'gbk', jam: 16, cuaca: 'cerah', lab: 'LENCANA', l1: 'Koleksi', l2: 'lencana unik', sub: 'Pionir, Perintis, dan lainnya', vo: 'Koleksi lencana unik, dari Pionir sampai Perintis.' }
  ], tanya: 'Pangkatmu sekarang apa?' },
  { judul: 'Ajak teman', s: [
    { at: 'residence', jam: 10, cuaca: 'cerah', lab: 'FITUR', l1: 'Ajak teman', l2: 'narik bareng', sub: 'Menu akun → 🤝 Ajak teman', vo: 'Narik bareng teman lebih seru. Kirim link undangan dari menu akun.' },
    { at: 'jis', jam: 15, cuaca: 'cerah', lab: 'BONUS', l1: '+25 Koin Awan', l2: 'untuk kalian berdua', sub: 'Setelah temanmu selesai 1 perjalanan', vo: 'Begitu temanmu selesai satu perjalanan, kalian berdua dapat dua puluh lima Koin Awan.' },
    { at: 'ancol', jam: 17, cuaca: 'cerah', lab: 'LENCANA', l1: 'Jadi Perintis', l2: 'Kota Langit 🤝', sub: 'Tag teman yang cocok jadi driver', vo: 'Dan kamu dapat lencana Perintis Kota.' }
  ], tanya: 'Tag teman yang cocok jadi driver 👇' }
];

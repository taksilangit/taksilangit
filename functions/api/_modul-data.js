// Materi & bank soal pembekalan calon mitra. HANYA dipakai di server (functions/api/mitra.js), tidak disajikan sebagai file publik.
// Sumber: Modul Pembekalan Calon Mitra Green SM (PDF) dan kuis dari Mas Mega, 5 Des 2026.

export const SECTIONS = [
 {
  "id": "pemanasan",
  "title": "Tes Pemanasan",
  "wajib": true,
  "html": "<p>Sebelum membaca materi, coba jawab 5 pertanyaan ini dengan jujur. Jawabannya ada di modul di bawah.</p>\n    <ol>\n      <li>Apa salam pembuka resmi Green SM saat menyambut penumpang masuk ke mobil?</li>\n      <li>Jika baterai mobil listrik masih 80% tetapi aki kecil (12V) tekor, apakah mobil tetap bisa dinyalakan?</li>\n      <li>Apakah mobil listrik berpelat lis biru boleh melintas di jalur busway (Transjakarta)?</li>\n      <li>Jika di stasiun pengisian daya hanya ada 1 mesin (1 sedang mengisi, 2 mengantre), apakah Anda boleh ikut antre di belakangnya?</li>\n      <li>Jika mobil listrik mogok dan harus diderek, jenis truk derek apa yang wajib digunakan?</li>\n    </ol>"
 },
 {
  "id": "modul-1",
  "title": "Modul 1 · Ekosistem, Standar Layanan & Komunikasi",
  "wajib": true,
  "html": "<p><b>Green SM</b> adalah layanan transportasi 100% listrik bagian dari ekosistem <b>VinGroup</b> yang menggunakan armada kendaraan listrik <b>VinFast</b>. Sebagai mitra pengemudi, Anda adalah wajah utama perusahaan di hadapan masyarakat.</p>\n\n    <h3>1.1 Lima Janji Hijau (5 Green Promises)</h3>\n    <ol>\n      <li><b>Green Means Excellent Experience:</b> perjalanan senyap, bersih, bebas bau bensin, dan nyaman.</li>\n      <li><b>Green Means Professional Drivers:</b> pengemudi terlatih, berseragam rapi, ramah, dan disiplin.</li>\n      <li><b>Green Means High-Quality Vehicles:</b> armada listrik modern yang selalu terawat dan aman.</li>\n      <li><b>Green Means Affordable Pricing:</b> tarif transparan sesuai aplikasi tanpa pungutan liar.</li>\n      <li><b>Green Means Environmental Care:</b> nol asap knalpot demi udara kota yang lebih bersih.</li>\n    </ol>\n\n    <h3>1.2 Tujuh Perilaku Layanan Profesional (hafalan: P–K–S–M–N–K–U)</h3>\n    <ol>\n      <li><b>Persiapan penampilan &amp; kendaraan:</b> seragam rapi, tubuh segar, kabin bersih dari sampah, dan beraroma nyaman.</li>\n      <li><b>Konfirmasi perjalanan:</b> hubungi atau kirim pesan singkat untuk memastikan nama penumpang dan titik jemput akurat.</li>\n      <li><b>Sambut penumpang &amp; mulai perjalanan:</b> tersenyum, ucapkan <b>\"Green SM Xin chào\"</b>, bantu bukakan pintu atau angkat koper, lalu mulai perjalanan.</li>\n      <li><b>Mengemudi dengan aman:</b> kecepatan stabil, injak gas dan rem secara halus, hindari klakson berlebihan.</li>\n      <li><b>Ngobrol yang menyenangkan:</b> nada bicara sopan. Tanyakan kenyamanan suhu AC atau musik, dan jelaskan ringan soal mobil listrik jika penumpang bertanya.</li>\n      <li><b>Konfirmasi pembayaran:</b> sebutkan total tarif secara terbuka sesuai aplikasi, bantu pembayaran QRIS/non-tunai bila perlu, lalu ucapkan terima kasih.</li>\n      <li><b>Ucapkan selamat tinggal:</b> ingatkan barang bawaan agar tidak tertinggal, ucapkan <b>\"Green SM Cảm Ơn\"</b> sambil tersenyum, dan doakan harinya menyenangkan.</li>\n    </ol>\n\n    <h3>1.3 Skrip dialog siap pakai</h3>\n    <div class=\"tbl\"><table>\n      <thead><tr><th>Situasi</th><th>Bahasa Indonesia</th><th>Bahasa Inggris sederhana</th></tr></thead>\n      <tbody>\n        <tr><td>Menyambut penumpang</td><td class=\"say\">\"Green SM Xin chào, selamat pagi Bapak/Ibu. Atas nama [Nama] tujuan ke [Tujuan], ya? Silakan masuk.\"</td><td class=\"say\">\"Green SM Xin chào, good morning Sir/Madam. Going to [Destination]? Please have a seat.\"</td></tr>\n        <tr><td>Cek kenyamanan</td><td class=\"say\">\"Apakah suhu AC sudah cukup nyaman, Pak/Bu? Jika ingin lewat tol, silakan info ya.\"</td><td class=\"say\">\"Is the AC comfortable for you? Would you prefer to take the toll road?\"</td></tr>\n        <tr><td>Menolak berhenti di zona larangan</td><td class=\"say\">\"Mohon maaf Pak/Bu, di depan ada rambu dilarang berhenti. Demi keamanan bersama, saya turunkan sedikit maju di tempat yang aman, ya.\"</td><td class=\"say\">\"I am sorry, stopping is not allowed here. For your safety, I will drop you just ahead in a safe spot.\"</td></tr>\n        <tr><td>Menolak bayar di luar aplikasi</td><td class=\"say\">\"Mohon maaf Pak/Bu, sesuai aturan Green SM semua pembayaran wajib tercatat di aplikasi agar perjalanan Bapak/Ibu terlindungi.\"</td><td class=\"say\">\"Sorry, all payments must follow the app system for your safety and receipt.\"</td></tr>\n        <tr><td>Mengucapkan perpisahan</td><td class=\"say\">\"Mohon periksa kembali HP dan barang bawaannya. Green SM Cảm Ơn, terima kasih dan semoga harinya menyenangkan.\"</td><td class=\"say\">\"Please check your belongings. Green SM Cảm Ơn, thank you and have a nice day.\"</td></tr>\n      </tbody>\n    </table></div>"
 },
 {
  "id": "modul-2",
  "title": "Modul 2 · 5 Armada VinFast & Mekanika Dasar EV",
  "wajib": true,
  "html": "<p>Setiap model mobil listrik VinFast punya ukuran dan karakter tenaga yang berbeda. Kenali unit yang Anda kemudikan agar penumpang selalu nyaman.</p>\n\n    <h3>2.1 Perbandingan 5 model armada</h3>\n    <div class=\"tbl\"><table>\n      <thead><tr><th>Model</th><th>Kapasitas</th><th>Karakteristik utama</th><th>Tips di lapangan</th></tr></thead>\n      <tbody>\n        <tr><td>VinFast VF 5 (Herio Green)</td><td>Compact SUV, 5 penumpang</td><td>Bodi ringkas, radius putar kecil, lincah di jalan sempit dan macet.</td><td>Atur susunan koper besar dengan rapi; manfaatkan kelincahan untuk rute dalam kota.</td></tr>\n        <tr><td>VinFast VF e34 (Nerio Green)</td><td>Compact-midsize SUV, 5 penumpang</td><td>Kabin belakang lega, suspensi empuk, layar tengah vertikal; cocok untuk layanan reguler &amp; bandara.</td><td>Gunakan mode Eco di dalam kota; pantau kamera 360 dan sensor parkir di area padat.</td></tr>\n        <tr><td>VinFast Limo Green</td><td>MPV listrik, 7 penumpang (3 baris)</td><td>Kabin ekstra luas untuk rombongan keluarga dan bagasi besar.</td><td>Perhitungkan beban penuh saat mengerem; pastikan hembusan AC sampai ke baris ketiga.</td></tr>\n        <tr><td>VinFast VF 6 (Eco)</td><td>B-SUV modern, 5 penumpang</td><td>Layar utama condong ke pengemudi (tanpa speedometer jarum).</td><td>Biasakan melirik indikator kecepatan dan baterai di layar utama tanpa melepas fokus jalan.</td></tr>\n        <tr><td>VinFast VF 6 Plus</td><td>B-SUV premium, 5 penumpang</td><td>Tenaga motor lebih besar, fitur bantuan berkendara (ADAS), kenyamanan kelas premium.</td><td>Torsi sangat responsif; injak pedal gas lebih lembut agar penumpang tidak tersentak.</td></tr>\n      </tbody>\n    </table></div>\n\n    <h3>2.2 Prinsip mengemudi &amp; mekanika dasar mobil listrik</h3>\n    <ul>\n      <li><b>Torsi instan &amp; mesin senyap:</b> tenaga keluar seketika tanpa suara mesin. Injak gas perlahan agar penumpang tidak mual, dan ekstra waspada terhadap pejalan kaki atau pemotor yang tidak mendengar mobil mendekat.</li>\n      <li><b>Pengereman regeneratif:</b> saat pedal gas dilepas, mobil melambat otomatis sambil mengisi ulang sedikit daya ke baterai dan menghemat kampas rem.</li>\n      <li><b>Aki 12V vs baterai utama:</b> mobil listrik tetap memakai aki 12V untuk menyalakan komputer dan layar. Jika aki 12V tekor, mobil mati total meski baterai utama masih 80%. Jangan menyalakan lampu atau audio terlalu lama saat mobil mati.</li>\n      <li><b>Pengecekan tekanan ban:</b> mobil listrik lebih berat karena baterai. Ban kurang angin sedikit saja membuat baterai cepat habis dan ban cepat botak. Cek tekanan angin setiap hari.</li>\n    </ul>\n    <p class=\"warn\"><b>Bahaya kabel oranye:</b> semua kabel berwarna oranye adalah jalur listrik tegangan tinggi dan <b>dilarang disentuh</b>, terutama saat kecelakaan. Jika muncul asap tebal atau api dari kolong baterai (<i>thermal runaway</i>), jangan coba padamkan dengan APAR kabin: segera evakuasi penumpang menjauh dan hubungi darurat.</p>\n    <p class=\"warn\"><b>Derek wajib flatbed:</b> jika mobil listrik mogok, wajib diangkut truk gendong (<i>flatbed</i>). Menarik mobil dengan roda penggerak menempel aspal dapat merusak motor listrik secara permanen.</p>\n\n    <h3>2.3 Indikator dashboard &amp; penanganan cepat</h3>\n    <div class=\"tbl\"><table>\n      <thead><tr><th>Indikator</th><th>Arti / penyebab umum</th><th>Langkah cepat</th></tr></thead>\n      <tbody>\n        <tr><td>Ikon kura-kura (Turtle Mode)</td><td>Baterai sangat kritis atau suhu sistem terlalu panas; tenaga mobil dibatasi otomatis.</td><td>Kurangi kecepatan, matikan AC sementara, segera menuju stasiun pengisian terdekat atau menepi aman.</td></tr>\n        <tr><td>Ikon TPMS (ban kempes)</td><td>Tekanan angin salah satu ban di bawah standar aman.</td><td>Menepi, periksa fisik ban, segera tambah angin di lokasi terdekat.</td></tr>\n        <tr><td>Gagal masuk gigi D</td><td>Pintu belum tertutup rapat, tutup port charging terbuka, atau pedal rem belum diinjak penuh.</td><td>Periksa semua pintu dan tutup port, injak rem penuh, lalu pindahkan gigi ke D.</td></tr>\n        <tr><td>Layar utama macet</td><td>Gangguan sementara pada sistem hiburan/komputer.</td><td>Menepi aman, matikan kendaraan, tunggu 2–3 menit, lalu nyalakan kembali (<i>soft reset</i>).</td></tr>\n        <tr><td>Konektor charger tersangkut</td><td>Sesi pengisian belum berhenti sempurna atau kunci port belum terbuka.</td><td>Pastikan tombol Stop sudah ditekan; kunci-buka pintu lewat remot. Jika tetap macet, hubungi Hotline (jangan ditarik paksa).</td></tr>\n      </tbody>\n    </table></div>"
 },
 {
  "id": "modul-3",
  "title": "Modul 3 · Aplikasi VinFast (Charging) & Aplikasi Driver",
  "wajib": true,
  "html": "<h3>3.1 Prosedur pengisian daya aman</h3>\n    <ol>\n      <li><b>Cari stasiun:</b> buka aplikasi VinFast / V-Green, pilih peta stasiun pengisian, cek ketersediaan colokan (AC normal atau DC fast charging).</li>\n      <li><b>Posisi aman:</b> parkir rapi, pindahkan gigi ke <b>P (Park)</b>, aktifkan rem parkir, matikan kendaraan.</li>\n      <li><b>Colok &amp; scan QR:</b> pastikan port kering dan bersih. Masukkan <i>nozzle</i> hingga berbunyi \"klik\", pindai QR di layar mesin lewat aplikasi (atau tempel kartu RFID pool), lalu tekan <b>Start Charging</b>.</li>\n      <li><b>Kurva baterai 20%–80%:</b> isi sebelum baterai turun di bawah 20%, dan hentikan di <b>80%</b> saat jam sibuk. Mengisi 80%→100% di DC fast charging melambat drastis dan membuang waktu produktif.</li>\n      <li><b>Berhenti dengan benar:</b> tekan <b>Stop</b> di aplikasi atau layar mesin dulu hingga pengunci terbuka otomatis. <b>Jangan menarik paksa kabel saat arus masih aktif.</b> Rapikan kabel dan tutup port.</li>\n    </ol>\n\n    <h3>3.2 Etika antrean di charging station</h3>\n    <ul>\n      <li><b>Batas antrean:</b> jika hanya ada <b>1 mesin</b>, sedang ada <b>1 mobil mengisi</b>, dan sudah ada <b>2 mobil mengantre</b>, Anda <b>dilarang ikut antre</b> di urutan ke-3.</li>\n      <li><b>Tindakan wajib:</b> buka peta di aplikasi VinFast/V-Green dan pindah ke stasiun terdekat lain agar tidak menghalangi jalur parkir dan tidak membuang waktu kerja.</li>\n    </ul>\n\n    <h3>3.3 Fitur Aplikasi Driver Green SM</h3>\n    <ul>\n      <li><b>Dompet mitra &amp; top up:</b> saldo dompet dipakai untuk pemotongan komisi order tunai. Isi saldo: menu <b>Dompet</b> → <b>Isi Saldo</b> → masukkan nominal → pilih transfer (virtual account bank / e-wallet resmi) → selesaikan pembayaran dan simpan bukti.</li>\n      <li><b>Pencairan (withdraw):</b> pendapatan non-tunai dan insentif bisa ditarik ke rekening terdaftar lewat menu penarikan.</li>\n      <li><b>Alur orderan:</b> pasang HP di <i>holder</i>, aktifkan GPS, geser tombol <b>Online</b>. Saat order masuk: terima → konfirmasi lewat chat/telepon → geser <b>Tiba di Titik Jemput</b> → geser <b>Mulai Perjalanan</b> saat penumpang masuk → geser <b>Selesaikan Perjalanan</b> saat tiba.</li>\n      <li><b>Biaya tambahan (tol/parkir):</b> masukkan nominal <b>tepat sesuai struk resmi</b> di kolom biaya tambahan sebelum menutup trip.</li>\n      <li><b>Heatmap &amp; loyalitas:</b> pantau area berwarna pekat di peta permintaan untuk mencari zona ramai, serta poin dan tantangan di menu Driver Loyalty Program.</li>\n      <li><b>Skor performa (KPI):</b> jaga <i>acceptance rate</i> dan <i>completion rate</i> tetap tinggi, tekan <i>cancellation rate</i> serendah mungkin, dan pertahankan rating bintang 5 agar prioritas order dan insentif tetap maksimal.</li>\n    </ul>"
 },
 {
  "id": "modul-4",
  "title": "Modul 4 · SOP Harian, Lalu Lintas & Keselamatan",
  "wajib": true,
  "html": "<h3>4.1 Pemeriksaan pra-operasi (5 menit sebelum keluar pool)</h3>\n    <ul>\n      <li><b>Dokumen wajib:</b> SIM aktif (sesuai ketentuan), STNK, KIR, dan kartu identitas mitra.</li>\n      <li><b>Fisik &amp; ban:</b> cek tekanan angin, lampu, wiper, serta <b>foto dan laporkan ke petugas pool</b> bila ada baret/penyok lama sebelum membawa unit keluar.</li>\n      <li><b>Kabin &amp; darurat:</b> kabin bersih dan wangi, semua sabuk pengaman berfungsi, tersedia segitiga pengaman, P3K, dan APAR.</li>\n    </ul>\n\n    <h3>4.2 Aturan lalu lintas (UU No. 22/2009) &amp; batas keistimewaan EV</h3>\n    <ul>\n      <li><b>Pelat lis biru bukan kebal hukum:</b> mobil listrik bebas aturan ganjil-genap di Jakarta, tetapi <b>tetap dilarang</b> masuk jalur busway, melaju di bahu jalan tol, atau berhenti di rambu larangan S dan P.</li>\n      <li><b>Jarak aman 3–5 detik &amp; shoulder check:</b> minimal 3 detik di jalan kering, <b>4–5 detik</b> saat hujan atau malam. Cek spion dan menoleh sekilas sebelum pindah lajur.</li>\n      <li><b>Hujan &amp; banjir:</b> kurangi kecepatan saat hujan agar ban tidak selip (<i>aquaplaning</i>). <b>Dilarang menerjang banjir</b> yang tingginya melebihi setengah roda; cari rute aman atau menepi.</li>\n      <li><b>Saat terjadi kecelakaan:</b> wajib berhenti dan menolong korban (jangan kabur). Foto posisi kendaraan atau simpan rekaman <i>dashcam</i> sebelum dipindah (kecuali menghalangi jalan berbahaya), lalu hubungi Hotline Pengemudi <b>021 50878768</b> dan kepolisian.</li>\n    </ul>"
 },
 {
  "id": "modul-5",
  "title": "Modul 5 · Area Khusus, Kelelahan & Situasi Sulit",
  "wajib": true,
  "html": "<h3>5.1 Area khusus &amp; kelelahan</h3>\n    <ul>\n      <li><b>Bandara, stasiun, mal:</b> patuhi jalur antrean khusus (<i>pick-up</i> vs <i>drop-off</i>) dan arahan petugas. Pastikan baterai minimal <b>30%</b> sebelum masuk antrean panjang di bandara.</li>\n      <li><b>Anti-microsleep:</b> setiap <b>4 jam mengemudi</b>, wajib berhenti 15–20 menit untuk peregangan, minum air, atau tidur singkat saat mengisi daya.</li>\n    </ul>\n\n    <h3>5.2 Menangani komplain penumpang (L-A-S-T)</h3>\n    <ol>\n      <li><b>L, Listen (dengarkan):</b> dengarkan keluhan dengan tenang tanpa memotong.</li>\n      <li><b>A, Apologize (minta maaf):</b> minta maaf atas ketidaknyamanan, meski penyebabnya kemacetan.</li>\n      <li><b>S, Solve (beri solusi):</b> jelaskan fakta dengan sopan (misalnya rute atau rincian tarif di aplikasi) dan tawarkan solusi sesuai SOP.</li>\n      <li><b>T, Thank (terima kasih):</b> ucapkan terima kasih atas masukannya agar suasana kembali cair.</li>\n    </ol>\n\n    <h3>5.3 Kasus \"area abu-abu\" &amp; kode etik</h3>\n    <ul>\n      <li><b>Penumpang tertidur pulas di tujuan:</b> jangan menyentuh fisik sembarangan. Panggil dengan suara lembut, nyalakan lampu kabin, ketuk bagian dalam pintu pelan. Jika tetap tidak merespons, berhenti di tempat terang/ramai dan hubungi Hotline Pengemudi.</li>\n      <li><b>Penumpang memaksa turun di jalan tol:</b> tolak dengan sopan demi keselamatan; jelaskan bahwa berhenti di tol melanggar hukum dan berbahaya, lalu arahkan turun di gerbang tol atau <i>rest area</i> terdekat.</li>\n      <li><b>Barang tertinggal:</b> amankan barang penumpang dan segera laporkan ke Hotline Pengemudi agar tercatat resmi dan kembali ke pemiliknya.</li>\n    </ul>\n    <p class=\"warn\"><b>4 pelanggaran fatal (Green SM Is Listening):</b> (1) tidak berseragam atau berkomunikasi kasar; (2) pungutan liar, melebihkan biaya tol, atau meminta bayar di luar aplikasi; (3) alkohol, narkoba, pelecehan, atau ancaman; (4) merekam atau memfoto penumpang tanpa izin lalu menyebarkannya.</p>"
 },
 {
  "id": "saku",
  "title": "Lembar Saku Darurat",
  "wajib": false,
  "html": "<div class=\"tbl\"><table>\n      <thead><tr><th>Situasi</th><th>Tindakan cepat wajib</th></tr></thead>\n      <tbody>\n        <tr><td>Nomor darurat</td><td><b>Hotline Pengemudi Green SM: 021 50878768</b> · Hotline Konsumen: 14068 · Polisi: 110 · Ambulans: 118/119</td></tr>\n        <tr><td>Salam wajib</td><td>Masuk: <b>\"Green SM Xin chào\"</b> · Turun: <b>\"Green SM Cảm Ơn\"</b> + ingatkan barang bawaan</td></tr>\n        <tr><td>Charging &amp; antrean</td><td>Gigi P + rem parkir → Stop di aplikasi dulu baru cabut. Ideal 20%–80%. 1 mesin (1 mengisi + 2 antre) → pindah lokasi.</td></tr>\n        <tr><td>Indikator kritis &amp; derek</td><td>Turtle Mode = daya kritis, segera menepi/mengisi daya. Kabel oranye = jangan disentuh. Mogok = wajib derek flatbed.</td></tr>\n        <tr><td>Komplain penumpang</td><td>L-A-S-T: Listen → Apologize → Solve → Thank.</td></tr>\n        <tr><td>Banjir &amp; kecelakaan</td><td>Banjir lebih dari setengah roda = dilarang terjang. Kecelakaan = wajib berhenti &amp; menolong, foto TKP, hubungi Hotline.</td></tr>\n      </tbody>\n    </table></div>"
 }
];

export const QUIZ = [
 {
  "id": 1,
  "module": 1,
  "time": 35,
  "kasus": false,
  "q": "Apa ucapan salam pembuka resmi yang wajib disampaikan pengemudi Green SM saat menyambut penumpang masuk ke kendaraan?",
  "options": [
   "\"Green SM Xin chào.\"",
   "\"Selamat datang di taksi listrik.\"",
   "\"Green SM Cảm Ơn.\"",
   "\"Halo, tujuan ke mana?\""
  ],
  "benar": "\"Green SM Xin chào.\"",
  "exp": "\"Green SM Xin chào\" adalah salam pembuka resmi pada perilaku layanan ke-3 (Sambut penumpang & mulai perjalanan)."
 },
 {
  "id": 2,
  "module": 1,
  "time": 35,
  "kasus": false,
  "q": "Saat penumpang turun di tujuan, ucapan perpisahan resmi yang sesuai dengan 7 Perilaku Layanan Profesional adalah...",
  "options": [
   "\"Green SM Cảm Ơn\" disertai senyum dan doa agar harinya menyenangkan.",
   "\"Green SM Xin chào\" sambil menutup pintu.",
   "\"Hati-hati di jalan, terima kasih.\"",
   "Cukup membunyikan klakson pelan sebagai tanda perpisahan."
  ],
  "benar": "\"Green SM Cảm Ơn\" disertai senyum dan doa agar harinya menyenangkan.",
  "exp": "\"Green SM Cảm Ơn\" berarti terima kasih dan wajib diucapkan pada perilaku ke-7 sambil mengingatkan barang bawaan."
 },
 {
  "id": 3,
  "module": 1,
  "time": 35,
  "kasus": false,
  "q": "Manakah urutan yang paling tepat dari alur 7 Perilaku Layanan Profesional Green SM (P-K-S-M-N-K-U)?",
  "options": [
   "Persiapan → Konfirmasi Perjalanan → Sambut Penumpang → Mengemudi Aman → Ngobrol Menyenangkan → Konfirmasi Pembayaran → Ucapkan Selamat Tinggal.",
   "Sambut Penumpang → Persiapan → Mengemudi Aman → Konfirmasi Pembayaran → Ucapkan Selamat Tinggal.",
   "Konfirmasi Pembayaran → Persiapan → Sambut Penumpang → Mengemudi Aman → Ngobrol Menyenangkan.",
   "Persiapan → Mengemudi Aman → Konfirmasi Perjalanan → Ngobrol Menyenangkan → Ucapkan Selamat Tinggal."
  ],
  "benar": "Persiapan → Konfirmasi Perjalanan → Sambut Penumpang → Mengemudi Aman → Ngobrol Menyenangkan → Konfirmasi Pembayaran → Ucapkan Selamat Tinggal.",
  "exp": "Urutan P-K-S-M-N-K-U memastikan pelayanan lengkap mulai dari sebelum berangkat hingga penumpang turun."
 },
 {
  "id": 4,
  "module": 1,
  "time": 35,
  "kasus": false,
  "q": "Berikut ini yang BUKAN termasuk dalam 5 Janji Hijau (5 Green Promises) Green SM adalah...",
  "options": [
   "Green Means Fastest Speed",
   "Green Means Excellent Experience",
   "Green Means Professional Drivers",
   "Green Means Environmental Care"
  ],
  "benar": "Green Means Fastest Speed",
  "exp": "Green SM mengutamakan keselamatan, kenyamanan, dan kepedulian lingkungan, bukan kecepatan tertinggi."
 },
 {
  "id": 5,
  "module": 1,
  "time": 35,
  "kasus": false,
  "q": "Saat penumpang meminta berhenti tepat di zona larangan rambu S (dilarang berhenti) agar cepat turun, respon profesional sesuai skrip adalah...",
  "options": [
   "Menolak dengan sopan, menjelaskan alasan keselamatan dan aturan lalu lintas, lalu menawarkan titik turun aman terdekat.",
   "Langsung berhenti mendadak dengan menyalakan lampu hazard agar penumpang senang.",
   "Menegur penumpang dengan nada tinggi karena tidak paham aturan jalan.",
   "Meminta uang tambahan jika harus berhenti di zona larangan."
  ],
  "benar": "Menolak dengan sopan, menjelaskan alasan keselamatan dan aturan lalu lintas, lalu menawarkan titik turun aman terdekat.",
  "exp": "Keselamatan dan kepatuhan rambu lalu lintas tetap diutamakan dengan penyampaian yang ramah dan solutif."
 },
 {
  "id": 6,
  "module": 2,
  "time": 35,
  "kasus": false,
  "q": "Model armada VinFast berkapasitas 7 penumpang (MPV 3 baris) yang dirancang khusus untuk rombongan keluarga dan muatan koper besar adalah...",
  "options": [
   "VinFast Limo Green",
   "VinFast VF 5",
   "VinFast VF e34",
   "VinFast VF 6 Plus"
  ],
  "benar": "VinFast Limo Green",
  "exp": "VinFast Limo Green adalah MPV listrik 3 baris (7 penumpang) untuk kebutuhan kapasitas ekstra."
 },
 {
  "id": 7,
  "module": 2,
  "time": 35,
  "kasus": false,
  "q": "Mengapa pengemudi unit VinFast VF 6 Plus perlu memberikan perhatian ekstra halus saat menginjak pedal gas?",
  "options": [
   "Karena torsi dan tenaga motor listriknya lebih responsif sehingga injakan kasar membuat penumpang tersentak.",
   "Karena pedal gas VF 6 Plus lebih keras dibandingkan mobil bensin.",
   "Karena VF 6 Plus tidak dilengkapi fitur pengereman regeneratif.",
   "Karena mobil tidak bisa melaju pelan saat menghadapi kemacetan."
  ],
  "benar": "Karena torsi dan tenaga motor listriknya lebih responsif sehingga injakan kasar membuat penumpang tersentak.",
  "exp": "Torsi instan yang besar pada VF 6 Plus menuntut injakan pedal gas progresif demi kenyamanan kelas premium."
 },
 {
  "id": 8,
  "module": 2,
  "time": 35,
  "kasus": false,
  "q": "Fitur pada mobil listrik VinFast yang mengubah energi gerak saat melepas pedal gas menjadi daya listrik kembali ke baterai disebut...",
  "options": [
   "Regenerative Braking",
   "Auto Hold",
   "Cruise Control",
   "Traction Control"
  ],
  "benar": "Regenerative Braking",
  "exp": "Regenerative Braking memulihkan energi ke baterai sekaligus menghemat keausan kampas rem."
 },
 {
  "id": 9,
  "module": 2,
  "time": 35,
  "kasus": false,
  "q": "Agar kesehatan sel baterai tetap awet dan menghindari munculnya indikator kritis (Turtle Mode), berapa rentang kapasitas baterai harian yang paling ideal?",
  "options": [
   "20% – 80%",
   "5% – 50%",
   "0% – 100%",
   "50% – 95%"
  ],
  "benar": "20% – 80%",
  "exp": "Menjaga baterai di rentang 20%–80% meminimalkan degradasi sel baterai dan mencegah pembatasan daya (Turtle Mode)."
 },
 {
  "id": 10,
  "module": 2,
  "time": 35,
  "kasus": false,
  "q": "Jika baterai utama masih 80% tetapi mobil mati total (layar tidak menyala), komponen apa yang kemungkinan bermasalah dan bagaimana prosedur derek mobil listrik yang benar?",
  "options": [
   "Aki 12V (baterai tambahan) tekor; prosedur derek wajib menggunakan truk gendong (flatbed) agar roda penggerak tidak menempel aspal.",
   "Motor listrik rusak; boleh ditarik menggunakan tali derek biasa dengan gigi N.",
   "Kabel oranye longgar; pengemudi harus menyentuh dan mengencangkannya sendiri.",
   "Ban kurang angin; cukup didorong mobil lain ke bengkel terdekat."
  ],
  "benar": "Aki 12V (baterai tambahan) tekor; prosedur derek wajib menggunakan truk gendong (flatbed) agar roda penggerak tidak menempel aspal.",
  "exp": "Sistem komputer EV memakai aki 12V, kabel oranye adalah jalur tegangan tinggi yang haram disentuh, dan derek wajib memakai truk flatbed."
 },
 {
  "id": 11,
  "module": 3,
  "time": 35,
  "kasus": false,
  "q": "Sebelum mencolokkan konektor pengisian daya di stasiun SPKLU / V-Green, posisi transmisi kendaraan wajib berada di...",
  "options": [
   "P (Park) dengan rem parkir aktif",
   "N (Neutral) tanpa rem parkir",
   "D (Drive) dengan rem kaki diinjak",
   "R (Reverse)"
  ],
  "benar": "P (Park) dengan rem parkir aktif",
  "exp": "Posisi P (Park) dan rem parkir aktif adalah syarat mutlak keamanan sebelum pengisian daya."
 },
 {
  "id": 12,
  "module": 3,
  "time": 35,
  "kasus": false,
  "q": "Bagaimana prosedur yang benar saat hendak mengakhiri sesi pengisian daya menggunakan aplikasi VinFast?",
  "options": [
   "Tekan tombol Stop di aplikasi/mesin terlebih dahulu, lalu cabut konektor setelah kunci port terbuka otomatis.",
   "Langsung menarik kabel charger dengan kuat agar sesi berhenti.",
   "Memindahkan gigi ke D agar konektor terlepas sendiri.",
   "Mematikan saklar listrik utama stasiun pengisian."
  ],
  "benar": "Tekan tombol Stop di aplikasi/mesin terlebih dahulu, lalu cabut konektor setelah kunci port terbuka otomatis.",
  "exp": "Mencabut paksa kabel saat arus masih aktif dapat merusak pengunci port dan membahayakan kelistrikan."
 },
 {
  "id": 13,
  "module": 3,
  "time": 45,
  "kasus": true,
  "q": "Studi Kasus: Anda tiba di sebuah charging station yang hanya memiliki 1 mesin charger. Saat itu 1 mobil sedang mengisi daya dan sudah ada 2 mobil lain mengantre. Apa tindakan paling tepat?",
  "options": [
   "Meninggalkan lokasi dan segera mencari charging station terdekat lain melalui aplikasi agar tidak mengganggu ketertiban area.",
   "Tetap ikut mengantre di urutan ke-3 sambil menyalakan lampu hazard.",
   "Meminta mobil pertama agar segera menyudahi pengisian dayanya.",
   "Memarkirkan mobil di jalur keluar-masuk area parkir sambil menunggu."
  ],
  "benar": "Meninggalkan lokasi dan segera mencari charging station terdekat lain melalui aplikasi agar tidak mengganggu ketertiban area.",
  "exp": "Memaksakan antrean di luar kapasitas area mengganggu ketertiban umum, mencoreng citra Green SM, dan membuang waktu produktif."
 },
 {
  "id": 14,
  "module": 3,
  "time": 35,
  "kasus": false,
  "q": "Apa fungsi utama melakukan Top Up saldo pada menu Dompet (Wallet) di Aplikasi Driver Green SM?",
  "options": [
   "Memastikan kecukupan saldo untuk pemotongan komisi order tunai dan kelancaran penerimaan order.",
   "Untuk membeli pulsa pribadi dan paket data.",
   "Untuk menghapus riwayat perjalanan harian.",
   "Untuk membayar denda tilang secara otomatis."
  ],
  "benar": "Memastikan kecukupan saldo untuk pemotongan komisi order tunai dan kelancaran penerimaan order.",
  "exp": "Saldo dompet mitra digunakan untuk penyelesaian komisi order tunai dan menjaga akun tetap aktif menerima order."
 },
 {
  "id": 15,
  "module": 3,
  "time": 35,
  "kasus": false,
  "q": "Saat penumpang sepakat melewati jalan tol berbayar, bagaimana prosedur pencatatan biaya tol pada Aplikasi Driver Green SM?",
  "options": [
   "Menginput nominal biaya tol tepat sesuai struk/tarif resmi pada kolom biaya tambahan di aplikasi sebelum menyelesaikan trip.",
   "Meminta uang tunai lebih sebagai uang lelah di luar aplikasi.",
   "Tidak perlu memasukkan ke aplikasi dan menagih perkiraan saja.",
   "Menolak melewati jalan tol dalam kondisi apa pun."
  ],
  "benar": "Menginput nominal biaya tol tepat sesuai struk/tarif resmi pada kolom biaya tambahan di aplikasi sebelum menyelesaikan trip.",
  "exp": "Transparansi pencatatan biaya sesuai struk resmi mencegah pelanggaran kategori kesalahan tarif."
 },
 {
  "id": 16,
  "module": 4,
  "time": 35,
  "kasus": false,
  "q": "Jika saat Pre-Trip Inspection sebelum keluar pool Anda menemukan baret baru pada bumper mobil, langkah yang benar adalah...",
  "options": [
   "Memfoto kerusakan tersebut dan melaporkannya ke petugas pool sebelum membawa unit beroperasi.",
   "Mengabaikannya karena hanya baret kecil.",
   "Menutup baret tersebut dengan lakban agar tidak terlihat.",
   "Baru melaporkannya di akhir minggu."
  ],
  "benar": "Memfoto kerusakan tersebut dan melaporkannya ke petugas pool sebelum membawa unit beroperasi.",
  "exp": "Dokumentasi awal melindungi mitra dari beban tanggung jawab kerusakan yang terjadi pada shift sebelumnya."
 },
 {
  "id": 17,
  "module": 4,
  "time": 35,
  "kasus": false,
  "q": "Saat hujan deras dan permukaan jalan licin, berapakah jarak aman ideal dengan kendaraan di depan Anda?",
  "options": [
   "4 hingga 5 detik",
   "1 detik",
   "2 detik",
   "Sedekat mungkin agar pandangan lampu depan jelas"
  ],
  "benar": "4 hingga 5 detik",
  "exp": "Jalan basah memperpanjang jarak pengereman dan memicu risiko selip (aquaplaning), sehingga jarak aman wajib 4–5 detik."
 },
 {
  "id": 18,
  "module": 4,
  "time": 35,
  "kasus": false,
  "q": "Apa tindakan paling tepat jika jalur yang Anda lewati tergenang banjir melebihi setengah tinggi roda kendaraan?",
  "options": [
   "Menghindari genangan, mencari rute alternatif yang aman, atau menepi sambil menginformasikan penumpang.",
   "Menerjang genangan dengan kecepatan tinggi agar cepat lewat.",
   "Menyalakan lampu hazard lalu melaju pelan di tengah genangan.",
   "Mematikan lampu utama lalu menerobos genangan."
  ],
  "benar": "Menghindari genangan, mencari rute alternatif yang aman, atau menepi sambil menginformasikan penumpang.",
  "exp": "Menerjang banjir tinggi membahayakan keselamatan dan berisiko merusak komponen kelistrikan mobil listrik."
 },
 {
  "id": 19,
  "module": 4,
  "time": 35,
  "kasus": false,
  "q": "Bagaimana batas keistimewaan armada listrik berpelat lis biru di Jakarta menurut aturan lalu lintas (UU LLAJ)?",
  "options": [
   "Bebas aturan Ganjil-Genap, tetapi TETAP dilarang melintas di jalur busway (Transjakarta), bahu jalan tol, atau berhenti di zona larangan.",
   "Bebas melintas di jalur busway saat jalanan macet parah.",
   "Bebas berhenti di rambu larangan S dan P selama menyalakan hazard.",
   "Bebas dari batas kecepatan maksimum di jalan tol."
  ],
  "benar": "Bebas aturan Ganjil-Genap, tetapi TETAP dilarang melintas di jalur busway (Transjakarta), bahu jalan tol, atau berhenti di zona larangan.",
  "exp": "Pelat lis biru hanya memberikan pengecualian Ganjil-Genap, bukan kebal terhadap rambu dan marka jalan."
 },
 {
  "id": 20,
  "module": 4,
  "time": 35,
  "kasus": false,
  "q": "Mengapa mengisi baterai dari 80% ke 100% di DC Fast Charging umum tidak disarankan saat jam operasional sibuk?",
  "options": [
   "Karena kurva pengisian melambat drastis demi melindungi sel baterai sehingga membuang waktu produktif dan memicu antrean.",
   "Karena mobil listrik tidak bisa diisi sampai 100%.",
   "Karena biaya listrik di atas 80% menjadi sepuluh kali lipat.",
   "Karena AC mobil akan mati otomatis jika baterai penuh."
  ],
  "benar": "Karena kurva pengisian melambat drastis demi melindungi sel baterai sehingga membuang waktu produktif dan memicu antrean.",
  "exp": "Pengisian cepat (DC) melambat signifikan setelah 80%; berhenti di 80% jauh lebih efisien untuk operasional dan antrean."
 },
 {
  "id": 21,
  "module": 5,
  "time": 35,
  "kasus": false,
  "q": "Dalam metode penanganan komplain L-A-S-T, huruf \"L\" (Listen) berarti pengemudi harus...",
  "options": [
   "Mendengarkan keluhan penumpang dengan tenang dan penuh empati tanpa memotong pembicaraan.",
   "Langsung membela diri sebelum penumpang selesai berbicara.",
   "Langsung menurunkan penumpang di pinggir jalan.",
   "Lapor ke media sosial terlebih dahulu."
  ],
  "benar": "Mendengarkan keluhan penumpang dengan tenang dan penuh empati tanpa memotong pembicaraan.",
  "exp": "Mendengarkan dengan tenang menurunkan tensi emosi penumpang sebelum Anda menyampaikan solusi."
 },
 {
  "id": 22,
  "module": 5,
  "time": 35,
  "kasus": false,
  "q": "Manakah tindakan berikut yang termasuk pelanggaran privasi berat dalam program Green SM Is Listening?",
  "options": [
   "Merekam atau memfoto penumpang tanpa izin lalu menyebarkannya ke media sosial.",
   "Mengingatkan penumpang memeriksa barang bawaan sebelum turun.",
   "Menanyakan apakah suhu AC di kabin sudah nyaman.",
   "Membantu mengangkat koper penumpang ke dalam bagasi."
  ],
  "benar": "Merekam atau memfoto penumpang tanpa izin lalu menyebarkannya ke media sosial.",
  "exp": "Perekaman tanpa izin dan penyebaran konten penumpang adalah pelanggaran privasi berat dalam Kode Etik."
 },
 {
  "id": 23,
  "module": 5,
  "time": 35,
  "kasus": false,
  "q": "Jika Anda menemukan dompet atau ponsel penumpang tertinggal di kursi belakang setelah trip selesai, tindakan sesuai SOP adalah...",
  "options": [
   "Mengamankan barang tersebut dan segera melapor ke tim operasional / Hotline Pengemudi (prosedur Lost & Found).",
   "Membawanya pulang ke rumah dan menunggu penumpang menelepon.",
   "Mematikan ponsel penumpang agar tidak berdering saat menyetir.",
   "Menyerahkannya kepada orang yang berada di sekitar titik turun."
  ],
  "benar": "Mengamankan barang tersebut dan segera melapor ke tim operasional / Hotline Pengemudi (prosedur Lost & Found).",
  "exp": "Pelaporan cepat ke tim operasional memastikan barang tercatat resmi dan aman kembali ke pemiliknya."
 },
 {
  "id": 24,
  "module": 5,
  "time": 35,
  "kasus": false,
  "q": "Berapakah nomor Hotline khusus Mitra Pengemudi Green SM Indonesia untuk keperluan darurat dan bantuan operasional?",
  "options": [
   "021 50878768",
   "14068",
   "110",
   "14045"
  ],
  "benar": "021 50878768",
  "exp": "021 50878768 adalah Hotline khusus Mitra Pengemudi, sedangkan 14068 adalah Hotline Konsumen."
 },
 {
  "id": 25,
  "module": 5,
  "time": 45,
  "kasus": true,
  "q": "Studi Kasus: Di tengah perjalanan, seorang penumpang bersikap agresif atau mabuk berat dan mulai mengancam keselamatan Anda. Apa tindakan paling aman?",
  "options": [
   "Tetap tenang, tidak terpancing emosi, menepi di tempat umum yang terang/ramai (SPBU/pos polisi/lobi gedung), dan segera hubungi Hotline Pengemudi 021 50878768.",
   "Membalas bentakan penumpang agar ia diam.",
   "Tetap melaju kencang di jalan sepi agar cepat sampai tujuan.",
   "Menghentikan mobil secara mendadak di tengah jalan tol."
  ],
  "benar": "Tetap tenang, tidak terpancing emosi, menepi di tempat umum yang terang/ramai (SPBU/pos polisi/lobi gedung), dan segera hubungi Hotline Pengemudi 021 50878768.",
  "exp": "Menepi di area publik yang terang dan ramai serta menghubungi Hotline adalah langkah teraman melindungi diri."
 }
];

export const MODULE_NAMES = {1:"Layanan & 5 Janji",2:"Armada & Mekanika EV",3:"Aplikasi & Charging",4:"SOP & Keselamatan",5:"Kode Etik & L-A-S-T"};
export const PASS_PCT = 80;

// Taksi Langit — Modular Content & Reference Datasets (v26)
/* ---------- Pustaka Referensi Mitra Pengemudi Green SM Bandara ---------- */
export const MITRA_SUBTABS = [
  { id: 'baterai', ico: '🔋', lbl: 'Baterai EV' },
  { id: 'ritme', ico: '✈️', lbl: 'Ritme Terminal' },
  { id: 'antrean', ico: '⏱️', lbl: 'Antrean Bandara' },
  { id: 'perbantuan', ico: '🛬', lbl: 'Perbantuan Bandara' },
  { id: 'inggris', ico: '🗣️', lbl: 'Inggris Bandara' },
  { id: 'target', ico: '🎯', lbl: 'Target & Shift' },
  { id: 'rawat', ico: '🔧', lbl: 'Rawat VF e34' },
  { id: 'gabung', ico: '🤝', lbl: 'Gabung Mitra' }
];

export const AIRPORT_WAVES = [
  {
    time: '04.00 – 07.30 WIB',
    level: 'high',
    levelLbl: 'Ramai Keberangkatan',
    title: 'Gelombang Penerbangan Pertama & Dini Hari',
    desc: 'Dominasi pengantaran penumpang menuju Terminal 1, 2, dan 3 dari area pemukiman/hotel Jakarta & Tangerang, disusul kedatangan awal penerbangan internasional di Terminal 3.',
    tip: 'Strategi: Pastikan baterai ≥75% sejak awal shift. Setelah menurunkan penumpang di area keberangkatan, langsung masuk antrean penjemputan kedatangan Terminal 3 atau 2.'
  },
  {
    time: '08.00 – 13.30 WIB',
    level: 'med',
    levelLbl: 'Stabil & Bisnis',
    title: 'Gelombang Kedatangan Domestik & Perjalanan Bisnis',
    desc: 'Kedatangan pesawat domestik merata di Terminal 1, 2D/2E, dan Terminal 3. Banyak penumpang pebisnis menuju Sudirman, Thamrin, SCBD, Kuningan, serta kawasan industri Tangerang/Bekasi.',
    tip: 'Strategi: Waktu terbaik memaksimalkan efisiensi jarak. Jika mengantar ke Jakarta Pusat/Selatan, cek potensi order searah kembali ke arah barat/bandara.'
  },
  {
    time: '15.00 – 21.30 WIB',
    level: 'high',
    levelLbl: 'Puncak Kedatangan',
    title: 'Gelombang Puncak Sore hingga Malam',
    desc: 'Jam tersibuk di Terminal 3 (Domestik & Internasional) serta Terminal 2. Lalu lintas Tol Prof. Dr. Ir. Soedijatmo arah kota cenderung padat—perlu cadangan baterai dan kesabaran ekstra.',
    tip: 'Strategi: Lakukan pengisian daya (charging) dan istirahat singkat pukul 13.30–14.30 WIB sebelum puncak sore agar tidak kehilangan momentum saat antrean ramai.'
  },
  {
    time: '22.00 – 02.00 WIB',
    level: 'med',
    levelLbl: 'Penerbangan Malam',
    title: 'Kedatangan Internasional & Penerbangan Terakhir',
    desc: 'Arus lalu lintas tol jauh lebih lancar sehingga waktu tempuh cepat dan konsumsi baterai sangat efisien. Penumpang umumnya lelah dan sangat menghargai kabin senyap serta laju halus.',
    tip: 'Strategi: Fokus penuh mencegah microsleep. Gunakan jarak aman 4 detik, lampu dekat anti-silau, dan pastikan koper penumpang aman saat turun di hotel/rumah.'
  }
];

export const PHRASE_CATS = [
  { id: 'pickup', lbl: '👋 Penjemputan & Koper' },
  { id: 'route', lbl: '🛣️ Konfirmasi Rute & Tol' },
  { id: 'cabin', lbl: '❄️ Kenyamanan Kabin EV' },
  { id: 'dropoff', lbl: '🏨 Tiba & Cek Barang' }
];

export const AIRPORT_PHRASES = [
  { cat: 'pickup', en: 'Good morning / Good evening, welcome to Green SM Electric Taxi. Let me help you with your luggage.', id: 'Selamat pagi / malam, selamat datang di Taksi Listrik Green SM. Mari saya bantu koper Anda.', pron: 'Gud morning / Gud ivning, welkam tu Grin ES-EM ilektrik teksi. Let mi help yu wit yor lagij.' },
  { cat: 'pickup', en: 'May I confirm your name and destination, please?', id: 'Boleh saya konfirmasi nama dan tujuan Anda?', pron: 'Mei ai kenferm yor neim en destineisyen, plis?' },
  { cat: 'pickup', en: 'Please fasten your seatbelt for your safety.', id: 'Mohon kenakan sabuk pengaman demi keselamatan Anda.', pron: 'Plis fasen yor sitbelt for yor seifti.' },
  { cat: 'pickup', en: 'I am waiting at Terminal 3 Arrival, Gate 3. My car is a turquoise Green SM electric taxi.', id: 'Saya menunggu di Kedatangan Terminal 3, Gate 3. Mobil saya taksi listrik Green SM warna toska.', pron: 'Ai em weiting et Terminal Tri Eraivel, Geit Tri. Mai kar is e terkois Grin ES-EM ilektrik teksi.' },

  { cat: 'route', en: 'We are heading to your hotel via the Airport Toll Road. Is that okay with you?', id: 'Kita menuju hotel Anda melalui Jalan Tol Bandara. Apakah Anda setuju?', pron: 'Wi ar heding tu yor hotel via de Erport Tol Roud. Is det okei wit yu?' },
  { cat: 'route', en: 'The estimated travel time is about 45 minutes depending on traffic.', id: 'Perkiraan waktu tempuh sekitar 45 menit tergantung kondisi lalu lintas.', pron: 'De estimeited trevel taim is ebaut forti-faiv minits dipending on trefik.' },
  { cat: 'route', en: 'Please note that the toll fee is added according to the official receipt or app.', id: 'Sebagai informasi, biaya tol ditambahkan sesuai struk resmi atau aplikasi.', pron: 'Plis nout det de tol fi is edid ekording tu de ofisyel risit or ep.' },
  { cat: 'route', en: 'Traffic ahead is a bit heavy. Would you like me to take an alternative route?', id: 'Lalu lintas di depan agak padat. Apakah Anda ingin saya ambil rute alternatif?', pron: 'Trefik ehed is e bit hevi. Wud yu laik mi tu teik en olternetif rut?' },

  { cat: 'cabin', en: 'Is the air conditioning temperature comfortable for you?', id: 'Apakah suhu AC-nya sudah nyaman untuk Anda?', pron: 'Is de er kendisyening temprecer kamfetebel for yu?' },
  { cat: 'cabin', en: 'This is a 100% electric vehicle — quiet cabin and zero tailpipe emissions.', id: 'Ini adalah kendaraan 100% listrik — kabin senyap dan nol emisi knalpot.', pron: 'Dis is e wan handred persen ilektrik vi-ikel — kwaiet kebin en ziro teilpaip emisyens.' },
  { cat: 'cabin', en: 'Feel free to let me know if you need a short rest stop or phone charging.', id: 'Silakan beri tahu saya jika Anda perlu berhenti sejenak atau mengisi daya ponsel.', pron: 'Fil fri tu let mi nou if yu nid e syort rest stop or foun carjing.' },
  { cat: 'cabin', en: 'I will drive smoothly so you can relax after your flight.', id: 'Saya akan mengemudi dengan halus agar Anda bisa beristirahat setelah penerbangan.', pron: 'Ai wil draiv smudli sou yu ken rileks after yor flait.' },

  { cat: 'dropoff', en: 'We have arrived at your destination. Let me help unload your luggage.', id: 'Kita sudah tiba di tujuan Anda. Mari saya bantu menurunkan koper Anda.', pron: 'Wi hev eraivd et yor destineisyen. Let mi help anloud yor lagij.' },
  { cat: 'dropoff', en: 'Please double-check your phone, passport, wallet, and personal belongings.', id: 'Mohon periksa kembali ponsel, paspor, dompet, dan barang pribadi Anda.', pron: 'Plis dabel-cek yor foun, pasport, wolet, en persenel bilongings.' },
  { cat: 'dropoff', en: 'Please exit from the left side for your safety. Watch out for motorbikes.', id: 'Mohon turun dari sisi kiri demi keselamatan Anda. Hati-hati terhadap sepeda motor.', pron: 'Plis eksit from de left said for yor seifti. Woc aut for motorbaiks.' },
  { cat: 'dropoff', en: 'Thank you for riding with Green SM. Have a wonderful stay in Jakarta!', id: 'Terima kasih telah berkendara bersama Green SM. Selamat menikmati waktu Anda di Jakarta!', pron: 'Tengkyu for raiding wit Grin ES-EM. Hev e wanderful stei in Jakarta!' }
];

export const VFE34_TROUBLESHOOT = [
  {
    q: 'Konektor pengisian daya (charging gun) terkunci dan tidak mau dilepas?',
    a: 'Jangan ditarik paksa. Pastikan sesi pengisian daya sudah dihentikan di mesin SPKLU/aplikasi, lalu tekan tombol Unlock pada kunci mobil (atau tombol buka kunci pintu di sisi pengemudi) sebanyak 1–2 kali untuk melepas kunci pengaman port.'
  },
  {
    q: 'Layar infotainment atau aplikasi pengemudi tiba-tiba macet/lambat?',
    a: 'Menepi terlebih dahulu di tempat aman. Untuk aplikasi di HP, lakukan tutup paksa (force close) lalu buka kembali serta pastikan GPS berstatus Akurasi Tinggi. Jangan pernah mengutak-atik layar saat kendaraan melaju.'
  },
  {
    q: 'Muncul indikator peringatan tekanan ban (TPMS) di dasbor?',
    a: 'Periksa kondisi fisik keempat ban di area aman terdekat. Karena bobot baterai mobil listrik lebih berat dibanding sedan biasa, pastikan tekanan angin ban selalu sesuai rekomendasi (umumnya 33–36 PSI) agar jarak tempuh tidak boros dan pengereman tetap pakem.'
  },
  {
    q: 'Kaca depan berembun tebal saat hujan deras di tol bandara?',
    a: 'Aktifkan tombol Front Defogger, nyalakan AC pada suhu sejuk, dan pastikan mode sirkulasi udara mengarah ke kaca depan. Hindari mengelap kaca dengan tangan karena meninggalkan bekas minyak yang memantulkan silau lampu.'
  },
  {
    q: 'Baterai menipis di bawah 15% saat terjebak macet tak terduga?',
    a: 'Aktifkan mode berkendara Eco, kurangi kecepatan AC secukupnya, gunakan pengereman regeneratif secara halus tanpa akselerasi mendadak, dan segera arahkan ke SPKLU/depot Green SM terdekat sesuai peta aplikasi.'
  }
];

/* ---------- Pustaka Artikel Keselamatan Berlalu Lintas & Profesionalisme ---------- */
export const SAFETY_CATEGORIES = [
  { id: 'all', label: 'Semua Topik (10)' },
  { id: 'defensive', label: '🛡️ Defensive Driving' },
  { id: 'bijak', label: '🤝 Bijak di Jalan' },
  { id: 'ev', label: '⚡ Keselamatan EV' },
  { id: 'pro', label: '⭐ Profesionalisme Green SM' }
];

export const SAFETY_ARTICLES = [
  {
    id: 'defensive-driving-3detik',
    cat: 'defensive',
    catLabel: 'Defensive Driving',
    readTime: '4 mnt baca',
    title: 'Teknik Defensive Driving: Aturan 3 Detik, Pemindaian 12 Detik & Antisipasi Bahaya',
    summary: 'Mengemudi defensif bukan sekadar patuh rambu, melainkan kemampuan membaca potensi bahaya lebih awal agar keputusan selalu tenang tanpa pengereman mendadak.',
    intro: 'Sebagian besar insiden di jalan tol maupun arteri perkotaan terjadi karena jarak terlalu rapat dan reaksi yang terlambat. Prinsip Defensive Driving menempatkan pengemudi selangkah lebih depan dari kesalahan pengguna jalan lain.',
    points: [
      { h: 'Aturan Jarak Aman 3 Detik', t: 'Pilih satu patokan statis di tepi jalan (tiang lampu atau rambu). Saat buritan kendaraan di depan melewatinya, hitung perlahan "seribu satu, seribu dua, seribu tiga". Bagian depan mobil Anda baru boleh melewati patokan tersebut setelah hitungan ketiga. Tambahkan menjadi 4–5 detik saat hujan atau malam hari.' },
      { h: 'Pemindaian Pandangan 12–15 Detik ke Depan', t: 'Jangan hanya menatap bumper mobil tepat di depan Anda. Arahkan pandangan jauh ke depan untuk mendeteksi lampu rem berantai, penyempitan lajur, kendaraan melambat di bahu jalan, atau penyeberang lebih awal.' },
      { h: 'Pola Cek Spion Setiap 5–8 Detik', t: 'Biasakan memindai spion tengah, kanan, dan kiri secara berkala agar Anda selalu punya peta 360° posisi kendaraan di sekitar tanpa terkejut saat harus berpindah lajur.' },
      { h: 'Siapkan Jalur Keluar (Escape Route)', t: 'Hindari terjebak sejajar lama di antara dua kendaraan besar (truk/bus). Selalu sisakan ruang gerak di salah satu sisi apabila kendaraan depan mengerem mendadak.' }
    ],
    tip: 'Inti Praktik: Semakin halus pengereman dan akselerasi, semakin tinggi tingkat keselamatan sekaligus semakin nyaman perjalanan penumpang bandara.'
  },
  {
    id: 'blind-spot-tol-soetta',
    cat: 'defensive',
    catLabel: 'Defensive Driving',
    readTime: '4 mnt baca',
    title: 'Menguasai Blind Spot, Pindah Lajur Aman & Disiplin Tol Bandara Soekarno-Hatta',
    summary: 'Panduan praktis meminimalkan titik buta saat berpindah lajur, menghadapi kendaraan berat, serta menjaga ritme aman di akses tol bandara.',
    intro: 'Ruas Tol Prof. Dr. Ir. Soedijatmo dan akses keluar-masuk Terminal 1–3 memiliki karakter lalu lintas yang dinamis: pertemuan arus cepat, bus bandara, hingga kendaraan logistik. Disiplin lajur dan manajemen blind spot adalah kunci utama.',
    points: [
      { h: 'Urutan Wajib MSSM (Mirror – Signal – Shoulder – Maneuver)', t: 'Sebelum pindah lajur: cek spion tengah & samping, nyalakan lampu sein minimal 3 detik sebelumnya, lakukan lirikan cepat ke bahu (shoulder check) untuk memastikan blind spot kosong, lalu berpindah dengan halus.' },
      { h: 'Kenali Titik Buta Truk & Bus Besar', t: 'Jika Anda tidak dapat melihat wajah pengemudi truk di kaca spion sampingnya, artinya ia juga tidak dapat melihat mobil Anda. Jangan bertahan di samping kiri/kanan truk—lewati dengan tegas atau jaga jarak di belakang.' },
      { h: 'Disiplin Lajur Kanan & Bahu Jalan', t: 'Gunakan lajur kanan khusus untuk mendahului, lalu kembali ke lajur tengah/kiri. Bahu jalan tol hanya untuk keadaan darurat, bukan jalur menyalip.' },
      { h: 'Waspada Zona Merging & Gerbang Tol', t: 'Kurangi kecepatan bertahap sebelum gerbang tol atau percabangan terminal. Beri ruang bagi kendaraan yang masuk dari ramp secara bergantian (prinsip zipper merge).' }
    ],
    tip: 'Inti Praktik: Lampu sein adalah tanda komunikasi niat, bukan izin memotong mendadak. Pastikan kendaraan di lajur tujuan sudah memberi ruang sebelum bergerak.'
  },
  {
    id: 'hujan-deras-aquaplaning',
    cat: 'defensive',
    catLabel: 'Defensive Driving',
    readTime: '4 mnt baca',
    title: 'Berkendara Aman Saat Hujan Deras, Aquaplaning & Jarak Pandang Terbatas',
    summary: 'Cara mencegah ban mengambang di atas air (aquaplaning), aturan benar penggunaan lampu saat hujan, serta batas aman melewati genangan.',
    intro: 'Cuaca Jabodetabek sering berubah cepat dari cerah ke hujan lebat. Pada kondisi jalan basah, jarak pengereman bisa meningkat hingga dua kali lipat dibanding aspal kering.',
    points: [
      { h: 'Pahami & Cegah Aquaplaning', t: 'Aquaplaning terjadi saat lapisan air memisahkan tapak ban dari aspal pada kecepatan tinggi (biasanya mulai >60–70 km/jam di genangan). Kurangi kecepatan bertahap saat hujan turun dan hindari melewati kubangan di lajur paling kiri atau paling kanan.' },
      { h: 'Langkah Tepat Jika Mobil Terasa Mengambang', t: 'Jangan panik, jangan injak rem mendadak, dan jangan banting setir. Cukup angkat kaki perlahan dari pedal akselerator, pegang setir lurus dengan tenang, dan tunggu hingga tapak ban kembali mencengkeram aspal.' },
      { h: 'Jangan Menyalakan Lampu Hazard Saat Melaju Lurus', t: 'Menyalakan lampu hazard di tengah hujan justru membingungkan pengemudi di belakang karena lampu sein tidak berfungsi saat Anda hendak berpindah lajur. Nyalakan lampu utama (low beam) dan lampu kabut belakang bila jarak pandang sangat rendah.' },
      { h: 'Pastikan Wiper, Defogger & Alur Ban Prima', t: 'Karet wiper yang baik, AC/defogger anti-embun, serta kedalaman alur ban yang memadai (tidak botak) adalah pertahanan pertama saat badai hujan.' }
    ],
    tip: 'Inti Praktik: Lampu hazard hanya untuk kendaraan yang berhenti darurat atau memberi peringatan mendadak adanya hambatan berhenti tepat di depan.'
  },
  {
    id: 'bijak-di-jalan-emosi',
    cat: 'bijak',
    catLabel: 'Bijak di Jalan',
    readTime: '3 mnt baca',
    title: 'Bijak di Jalan: Manajemen Emosi, Anti-Road Rage & Etika Berbagi Jalan',
    summary: 'Jalan raya adalah ruang bersama. Pengemudi profesional diukur dari ketenangan saat menghadapi kemacetan, klakson, dan perilaku pengendara lain.',
    intro: 'Kemacetan jam sibuk Jakarta dan dinamika pengguna jalan yang beragam mudah memicu emosi. Namun, terpancing amarah di balik kemudi (road rage) dalam hitungan detik dapat membahayakan nyawa, penumpang, dan reputasi karier.',
    points: [
      { h: 'Aturan Jeda 4 Detik Saat Diprovokasi', t: 'Ketika ada kendaraan memotong jalur atau membunyikan klakson berlebihan, tarik napas 4 detik, kendurkan genggaman setir, dan biarkan ia lewat. Mengalah 3 detik jauh lebih bernilai dibanding risiko kecelakaan atau pertengkaran.' },
      { h: 'Prioritaskan Pengguna Jalan Rentan', t: 'Selalu dahulukan pejalan kaki di zebra cross dan selasar terminal bandara, serta beri jarak menyamping minimal 1–1,5 meter saat melewati pesepeda atau pengendara motor.' },
      { h: 'Gunakan Klakson Secara Santun & Terukur', t: 'Klakson berfungsi sebagai peringatan keselamatan (tekan singkat bila benar-benar diperlukan), bukan pelampiasan kekesalan.' },
      { h: 'Berempati pada Penumpang di Kabin', t: 'Penumpang yang baru mendarat sering dalam kondisi lelah atau mengejar jadwal penting. Ketenangan pengemudi menciptakan rasa aman yang langsung terasa di seluruh kabin.' }
    ],
    tip: 'Inti Praktik: Di jalan raya tidak ada "pemenang balapan"—pemenang sejati adalah pengemudi yang tiba di tujuan dengan selamat dan hati tetap tenang.'
  },
  {
    id: 'manajemen-kelelahan-microsleep',
    cat: 'bijak',
    catLabel: 'Bijak di Jalan',
    readTime: '4 mnt baca',
    title: 'Manajemen Kelelahan & Pencegahan Microsleep untuk Pengemudi Bandara',
    summary: 'Mengenali tanda bahaya microsleep sejak dini dan menyelaraskan jadwal istirahat dengan siklus pengisian daya kendaraan listrik.',
    intro: 'Microsleep adalah kondisi tertidur singkat selama 1–10 detik tanpa disadari, meski mata tampak terbuka. Pada kecepatan 80 km/jam, tertidur 3 detik berarti mobil melaju sejauh ±66 meter tanpa kendali penuh.',
    points: [
      { h: 'Kenali 5 Sinyal Awal Kelelahan', t: 'Sering menguap, kelopak mata terasa berat, pandangan kabur/fokus lambat, tidak ingat beberapa ratus meter terakhir yang baru dilewati, atau posisi mobil mulai sedikit keluar garis lajur.' },
      { h: 'Manfaatkan Sesi Charging EV Sebagai Waktu Pemulihan', t: 'Keunggulan mengemudi taksi listrik Green SM adalah adanya jeda pengisian daya. Gunakan waktu charging untuk peregangan ringan, memejamkan mata 15–20 menit (power nap), dan minum air putih—bukan menatap layar ponsel terus-menerus.' },
      { h: 'Jangan Andalkan Kafein Berlebih atau Membuka Jendela', t: 'Kopi, musik keras, atau angin jendela hanya menunda rasa kantuk sesaat. Satu-satunya obat efektif untuk kantuk berat adalah berhenti di tempat aman dan tidur singkat.' },
      { h: 'Jaga Pola Tidur & Hidrasi Sebelum Shift', t: 'Pastikan istirahat cukup sebelum berangkat dinas, hindari makan terlalu berat tepat sebelum menyetir jarak jauh, dan atur suhu kabin tetap sejuk.' }
    ],
    tip: 'Inti Praktik: Lebih baik menunda 15 menit untuk istirahat sejenak daripada memaksakan melaju dalam kondisi mengantuk.'
  },
  {
    id: 'keselamatan-ev-vfe34',
    cat: 'ev',
    catLabel: 'Keselamatan EV',
    readTime: '4 mnt baca',
    title: 'Keselamatan Khusus Mobil Listrik (VinFast VF e34): Torsi, Regen Braking & Genangan',
    summary: 'Karakter mobil listrik berbeda dari mobil bensin. Memahami torsi instan, kesenyapan kabin, dan perawatan baterai membuat berkendara jauh lebih aman.',
    intro: 'VinFast VF e34 menghadirkan tenaga responsif dan kabin super senyap. Agar keunggulan teknologi EV ini menjadi nilai tambah keselamatan, pengemudi perlu menyesuaikan teknik berkendaranya.',
    points: [
      { h: 'Kontrol Torsi Instan dengan Akselerasi Progresif', t: 'Motor listrik menyalurkan torsi penuh sejak putaran awal. Injak pedal akselerator secara halus dan bertahap—terutama di permukaan basah atau tikungan—agar ban tidak selip dan penumpang merasa meluncur mulus tanpa tersentak.' },
      { h: 'Optimalkan Pengereman Regeneratif (Regenerative Braking)', t: 'Manfaatkan deselerasi motor listrik saat melepas pedal gas untuk memperlambat laju secara halus menuju lampu merah atau antrean tol. Cara ini menjaga kampas rem tetap awet sekaligus mengembalikan energi ke baterai.' },
      { h: 'Ekstra Waspada di Area Pejalan Kaki Karena Mesin Senyap', t: 'Di area penjemputan terminal, parkiran, atau jalan perumahan, pejalan kaki sering tidak mendengar suara mobil listrik mendekat. Jaga kecepatan rendah (<20 km/jam) dan beri ruang ekstra.' },
      { h: 'Cek Tekanan Ban & Batas Aman Genangan Air', t: 'Bobot baterai EV menuntut tekanan angin ban selalu sesuai rekomendasi pabrikan agar pengereman optimal. Meski baterai VF e34 berstandar proteksi air tinggi, tetap hindari menerobos banjir dalam (di atas setengah roda) dan jangan paksakan melaju jika indikator peringatan baterai menyala.' }
    ],
    tip: 'Inti Praktik: Rencanakan pengisian daya sebelum baterai turun di bawah 20% agar Anda selalu punya cadangan jarak tempuh aman saat menghadapi kemacetan tak terduga.'
  },
  {
    id: 'profesionalisme-mitra-greensm',
    cat: 'pro',
    catLabel: 'Profesionalisme Green SM',
    readTime: '4 mnt baca',
    title: 'Standar Profesionalisme Mitra Driver Green SM: Dari Terminal Hingga Tujuan',
    summary: 'Keselamatan berjalan beriringan dengan etika pelayanan. Inilah standar kerja yang menjaga kepercayaan penumpang dan rating konsisten 5,0 ★.',
    intro: 'Sebagai mitra driver Green SM di gerbang utama Indonesia—Bandara Soekarno-Hatta—Anda adalah wajah pertama yang ditemui banyak wisatawan dan pelaku bisnis. Profesionalisme tercermin dari detail kecil sebelum hingga sesudah perjalanan.',
    points: [
      { h: 'Kesiapan Diri & Kebersihan Armada', t: 'Kenakan seragam toska Green SM dengan rapi, pastikan kabin selalu wangi netral, bebas sampah, karpet bersih, sabuk pengaman berfungsi di semua kursi, dan suhu AC nyaman.' },
      { h: 'Komunikasi 3S & Konfirmasi Rute Transparan', t: 'Sambut penumpang dengan Senyum, Sapa, Salam; bantu menata koper ke bagasi dengan hati-hati; lalu konfirmasi titik tujuan serta pilihan rute (tol/non-tol) sejak awal agar tidak ada kesalahpahaman.' },
      { h: 'Fokus Penuh: Ponsel di Holder & Nol Distraksi', t: 'Ponsel hanya dipasang pada holder dasbor untuk navigasi dan aplikasi. Jangan mengetik pesan, menonton video, atau memegang ponsel saat kendaraan bergerak.' },
      { h: 'Jaga Privasi & Periksa Barang Tertinggal', t: 'Hormati ruang pribadi penumpang (tidak bertanya hal pribadi yang sensitif), jaga kerahasiaan alamat/identitas, dan biasakan melirik kursi belakang serta bagasi sebelum penumpang beranjak pergi agar tidak ada ponsel, paspor, atau tas yang tertinggal.' }
    ],
    tip: 'Inti Praktik: Rating 5,0 ★ lahir dari gabungan mengemudi yang halus, kabin yang terawat, kejujuran, dan sikap hormat kepada setiap penumpang.'
  },
  {
    id: 'tanggap-darurat-jalan-raya',
    cat: 'pro',
    catLabel: 'Profesionalisme Green SM',
    readTime: '3 mnt baca',
    title: 'Prosedur Tanggap Darurat di Jalan Raya & Penanganan Insiden',
    summary: 'Langkah terstruktur apabila menghadapi ban kempis, kendala teknis, cuaca ekstrem, atau insiden lalu lintas di jalan tol maupun arteri.',
    intro: 'Kesiapan menghadapi situasi darurat membedakan pengemudi yang panik dengan pengemudi yang sigap melindungi keselamatan penumpangnya.',
    points: [
      { h: '1. Amankan Posisi Kendaraan & Nyalakan Hazard', t: 'Jika terjadi kendala teknis di jalan tol, nyalakan lampu sein kiri lalu lampu hazard, arahkan kendaraan pelan ke bahu jalan paling kiri dengan roda lurus menjauhi jalur lalu lintas.' },
      { h: '2. Prioritaskan Keselamatan Penumpang', t: 'Pastikan seluruh penumpang keluar dari pintu sisi kiri (sisi aman, bukan sisi jalan raya) dan berdiri di balik pagar pembatas (guardrail) bila berhenti di jalan tol.' },
      { h: '3. Pasang Segitiga Pengaman pada Jarak Aman', t: 'Letakkan segitiga pengaman sekitar 30–50 meter di belakang kendaraan (lebih jauh di jalan tol atau tikungan) agar pengemudi lain memiliki waktu cukup untuk menghindar.' },
      { h: '4. Hubungi Layanan Resmi & Dokumentasikan Dengan Tenang', t: 'Segera hubungi Call Center Green SM (14068), operator tol (Jasa Marga 14080), atau layanan darurat (110 / 118) sesuai kebutuhan, dan bantu penumpang mendapatkan unit pengganti bila diperlukan.' }
    ],
    tip: 'Inti Praktik: Selalu pastikan segitiga pengaman, senter kecil, kotak P3K dasar, dan kabel/kartu tol aktif tersedia rapi di dalam kendaraan sebelum beroperasi.'
  },
  {
    id: 'berkendara-malam-tol-bandara',
    cat: 'defensive',
    catLabel: 'Defensive Driving',
    readTime: '4 mnt baca',
    title: 'Panduan Berkendara Malam & Dini Hari di Tol Bandara Soekarno-Hatta',
    summary: 'Strategi menghadapi jam rawan 01.00–04.00 WIB, manajemen lampu anti-silau, dan membaca lalu lintas kargo saat penerbangan dini hari.',
    intro: 'Operasional bandara berlangsung 24 jam penuh. Penerbangan pertama pagi hari menuntut perjalanan sejak dini hari, di mana jarak pandang menyempit dan risiko pengemudi lain mengantuk meningkat tajam.',
    points: [
      { h: 'Gunakan Lampu Jauh (High Beam) Secara Bijak', t: 'Nyalakan lampu dekat (low beam) saat ada kendaraan di depan atau dari arah berlawanan agar tidak menyilaukan. Jaga kebersihan kaca depan bagian dalam dan luar supaya pantulan lampu tidak memecah pandangan.' },
      { h: 'Waspada Kendaraan Lambat & Truk Logistik', t: 'Pada pukul 00.00–05.00 WIB, banyak truk logistik melaju pelan di lajur kiri–tengah dengan lampu belakang redup. Amati pantulan reflektor (mata kucing) dari jauh dan kurangi kecepatan sebelum mendekat.' },
      { h: 'Turunkan Kecepatan Jelang Akses Terminal', t: 'Jangan terbuai jalan tol yang lengang. Tetap patuhi batas kecepatan tol bandara (60–80 km/jam) agar selalu siap menghadapi antrean mendadak di gerbang tol atau simpang terminal.' },
      { h: 'Redupkan Layar Dasbor & Hindari Menatap Lampu Lawan', t: 'Atur kecerahan layar infotainment/navigasi ke mode malam agar pupil mata tetap adaptif terhadap gelap. Bila berpapasan dengan lampu silau, arahkan pandangan sesaat ke marka tepi kiri jalan.' }
    ],
    tip: 'Inti Praktik: Di malam hari, jangkauan sorot lampu adalah batas kecepatan Anda—jangan pernah melaju lebih cepat dari jarak yang dapat Anda hentikan dengan aman di dalam sorot lampu.'
  },
  {
    id: 'etika-muatan-sabuk-penumpang',
    cat: 'pro',
    catLabel: 'Profesionalisme Green SM',
    readTime: '3 mnt baca',
    title: 'Keselamatan Penumpang, Sabuk Pengaman Belakang & Penataan Bagasi Bandara',
    summary: 'Mengapa sabuk pengaman kursi belakang sama pentingnya dengan kursi depan, serta cara menata koper agar stabilitas mobil listrik tetap optimal.',
    intro: 'Tanggung jawab keselamatan tidak berhenti pada pengemudi. Edukasi sopan kepada penumpang dan penataan bagasi yang rapi menjaga keamanan seluruh isi kabin selama melaju di jalan tol.',
    points: [
      { h: 'Ingatkan Sabuk Pengaman Kursi Depan & Belakang Secara Santun', t: 'Saat pengereman mendadak di kecepatan 60–80 km/jam, penumpang tanpa sabuk pengaman berisiko terlempar ke depan. Sampaikan pengingat ramah sebelum mobil mulai melaju.' },
      { h: 'Tata Koper Berat di Bagian Bawah & Dekat Sandaran', t: 'Letakkan koper paling berat di dasar bagasi dan merapat ke sandaran kursi belakang agar pusat gravitasi VinFast VF e34 tetap seimbang saat bermanuver atau melintasi sambungan jembatan tol.' },
      { h: 'Hindari Benda Lepas Berat di Kabin', t: 'Pastikan barang bawaan kecil yang keras (seperti tumbler logam atau tas besar) tidak diletakkan bebas di atas dasbor atau rak belakang agar tidak terpental saat rem mendadak.' },
      { h: 'Buka Pintu Hanya Setelah Berhenti Sempurna di Zona Aman', t: 'Pastikan mobil sudah berhenti penuh, tuas di posisi P (Park), dan cek spion terhadap sepeda motor sebelum mempersilakan penumpang membuka pintu sisi kiri.' }
    ],
    tip: 'Inti Praktik: Kebiasaan kecil seperti mengingatkan sabuk pengaman dan membantu menurunkan koper di sisi trotoar meninggalkan kesan profesional yang selalu diingat penumpang.'
  }
];

export const SAFETY_QUIZ = [
  {
    q: 'Saat hujan deras di Tol Bandara dengan jarak pandang berkurang, lampu apa yang paling tepat dinyalakan saat Anda tetap melaju lurus?',
    opts: [
      'Lampu hazard (sein berkedip bersamaan) agar mudah terlihat',
      'Lampu utama (low beam) dan lampu kabut belakang bila diperlukan, tanpa hazard',
      'Lampu jauh (high beam) terus-menerus agar jalan sangat terang'
    ],
    ans: 1,
    exp: 'Lampu hazard saat melaju lurus membingungkan pengemudi belakang dan mematikan fungsi sein. Gunakan lampu utama (low beam) agar mobil terlihat jelas tanpa mengganggu sinyal pindah lajur.'
  },
  {
    q: 'Jika mobil tiba-tiba terasa mengambang karena aquaplaning saat melewati genangan air, tindakan pertama yang benar adalah...',
    opts: [
      'Menginjak rem sekuat mungkin dan membanting setir ke kiri',
      'Melepas pedal akselerator perlahan, tahan setir lurus dengan tenang hingga ban kembali mencengkeram',
      'Menambah gas agar cepat melewati genangan air'
    ],
    ans: 1,
    exp: 'Pengereman mendadak atau membanting setir saat aquaplaning membuat mobil mudah melintir. Lepas gas perlahan dan pertahankan arah setir hingga traksi ban pulih.'
  },
  {
    q: 'Berapa jarak aman minimal yang dianjurkan saat berkendara di kondisi aspal kering normal menurut prinsip Defensive Driving?',
    opts: [
      '1 detik di belakang kendaraan depan',
      'Minimal 3 detik (dan 4–5 detik saat hujan atau malam hari)',
      'Cukup setengah panjang mobil agar tidak dipotong kendaraan lain'
    ],
    ans: 1,
    exp: 'Aturan 3 detik memberi ruang waktu reaksi manusia (±1 detik) ditambah jarak pengereman aman ketika kendaraan di depan berhenti mendadak.'
  },
  {
    q: 'Mengapa pengemudi mobil listrik VinFast VF e34 perlu ekstra waspada saat melaju pelan di area penjemputan terminal atau parkiran?',
    opts: [
      'Karena suara motor listrik sangat senyap sehingga pejalan kaki sering tidak menyadari mobil mendekat',
      'Karena mobil listrik tidak memiliki rem parkir',
      'Karena lampu sein tidak bekerja di kecepatan rendah'
    ],
    ans: 0,
    exp: 'Kesenyapan motor listrik adalah keunggulan kenyamanan kabin, namun di area pejalan kaki pengemudi harus melaju ekstra pelan dan selalu siap berhenti.'
  },
  {
    q: 'Apabila kendaraan mengalami kendala teknis di jalan tol dan harus berhenti di bahu jalan, posisi paling aman bagi penumpang adalah...',
    opts: [
      'Tetap duduk di dalam mobil sambil menunggu derek',
      'Berdiri tepat di belakang mobil untuk memberi isyarat kepada kendaraan lain',
      'Keluar dari pintu sisi kiri (menjauhi lalu lintas) dan menunggu di balik pagar pembatas (guardrail) setelah segitiga pengaman dipasang'
    ],
    ans: 2,
    exp: 'Bahu jalan tol berisiko tinggi tertabrak kendaraan mengantuk. Evakuasi penumpang lewat pintu kiri ke balik guardrail adalah prosedur keselamatan standar.'
  }
];



export const ECO_POSTER_STYLES = [
  {
    id: 'malam-hud',
    name: 'Malam Neon HUD',
    swatch: 'linear-gradient(135deg,#041c24,#16a34a,#2DCCD3)',
    isDark: true,
    bgStops: ['#03131b', '#062c36', '#073c33', '#052728', '#021217'],
    gridCol: 'rgba(45, 204, 211, 0.045)',
    pillStops: ['#16a34a', '#2DCCD3'],
    pillText: '#ffffff',
    titleCol: '#ffffff',
    subCol: '#7eeef2',
    oneBg: ['rgba(255, 206, 0, 0.22)', 'rgba(22, 163, 74, 0.20)', 'rgba(45, 204, 211, 0.18)'],
    oneStroke: 'rgba(255, 206, 0, 0.78)',
    oneTitle: '#FFCE00',
    oneSub: '#e8fbfc',
    heroBg: ['rgba(22, 163, 74, 0.28)', 'rgba(13, 148, 136, 0.22)', 'rgba(45, 204, 211, 0.24)'],
    heroStroke: 'rgba(74, 222, 128, 0.65)',
    bracketCol: 'rgba(126, 238, 242, 0.65)',
    heroKicker: '#bdf7cf',
    heroNumStops: ['#86efac', '#4ade80', '#2DCCD3'],
    heroSubBg: 'rgba(3, 25, 29, 0.48)',
    heroSubCol: '#e0f7fa',
    cardBg: 'rgba(255, 255, 255, 0.065)',
    cardStroke: 'rgba(255, 255, 255, 0.16)',
    cardLabel: '#9fd3d8',
    cardSub: '#d3eef0',
    accents: ['#4ade80', '#2DCCD3', '#FFCE00', '#7eeef2'],
    secHead: '#FFCE00',
    pillarBg: 'rgba(45, 204, 211, 0.10)',
    pillarStroke: 'rgba(45, 204, 211, 0.34)',
    pillarTitle: '#ffffff',
    pillarDesc: '#cdeff2',
    quoteCol: '#e8fbfc',
    footBg: 'rgba(3, 22, 27, 0.76)',
    footStroke: 'rgba(255, 206, 0, 0.55)',
    footTitle: '#FFCE00',
    footSub: '#9feef2',
    sceneNight: true
  },
  {
    id: 'langit-siang',
    name: 'Langit Biru Siang',
    swatch: 'linear-gradient(135deg,#0284c7,#38bdf8,#e0f7fa)',
    isDark: false,
    bgStops: ['#bae6fd', '#dff6ff', '#ecfeff', '#d1fae5', '#bae6fd'],
    gridCol: 'rgba(14, 116, 144, 0.055)',
    pillStops: ['#0284c7', '#16a34a'],
    pillText: '#ffffff',
    titleCol: '#06282b',
    subCol: '#0b6e75',
    oneBg: ['rgba(255, 255, 255, 0.82)', 'rgba(254, 249, 195, 0.85)', 'rgba(220, 252, 231, 0.82)'],
    oneStroke: '#0d9488',
    oneTitle: '#065f46',
    oneSub: '#134e4a',
    heroBg: ['rgba(255, 255, 255, 0.88)', 'rgba(236, 253, 245, 0.90)', 'rgba(207, 250, 254, 0.88)'],
    heroStroke: '#16a34a',
    bracketCol: 'rgba(13, 148, 136, 0.55)',
    heroKicker: '#047857',
    heroNumStops: ['#15803d', '#0d9488', '#0284c7'],
    heroSubBg: 'rgba(6, 78, 59, 0.10)',
    heroSubCol: '#064e3b',
    cardBg: 'rgba(255, 255, 255, 0.82)',
    cardStroke: 'rgba(14, 116, 144, 0.22)',
    cardLabel: '#0f766e',
    cardSub: '#334155',
    accents: ['#15803d', '#0284c7', '#b45309', '#0e7490'],
    secHead: '#065f46',
    pillarBg: 'rgba(255, 255, 255, 0.82)',
    pillarStroke: 'rgba(14, 116, 144, 0.24)',
    pillarTitle: '#06282b',
    pillarDesc: '#334155',
    quoteCol: '#06282b',
    footBg: 'rgba(6, 40, 43, 0.88)',
    footStroke: '#2DCCD3',
    footTitle: '#FFCE00',
    footSub: '#cffafe',
    sceneNight: false
  },
  {
    id: 'emas-juara',
    name: 'Emas Juara VIP',
    swatch: 'linear-gradient(135deg,#0f172a,#ca8a04,#FFCE00)',
    isDark: true,
    bgStops: ['#090d1a', '#131b2e', '#172336', '#0e1d26', '#070b14'],
    gridCol: 'rgba(255, 206, 0, 0.045)',
    pillStops: ['#d97706', '#FFCE00'],
    pillText: '#090d1a',
    titleCol: '#ffffff',
    subCol: '#fde047',
    oneBg: ['rgba(255, 206, 0, 0.24)', 'rgba(217, 119, 6, 0.18)', 'rgba(45, 204, 211, 0.14)'],
    oneStroke: '#FFCE00',
    oneTitle: '#FFCE00',
    oneSub: '#f8fafc',
    heroBg: ['rgba(255, 206, 0, 0.18)', 'rgba(15, 23, 42, 0.72)', 'rgba(45, 204, 211, 0.18)'],
    heroStroke: 'rgba(255, 206, 0, 0.72)',
    bracketCol: 'rgba(255, 206, 0, 0.75)',
    heroKicker: '#fef08a',
    heroNumStops: ['#fef08a', '#FFCE00', '#2DCCD3'],
    heroSubBg: 'rgba(15, 23, 42, 0.65)',
    heroSubCol: '#e2e8f0',
    cardBg: 'rgba(255, 255, 255, 0.055)',
    cardStroke: 'rgba(255, 206, 0, 0.24)',
    cardLabel: '#cbd5e1',
    cardSub: '#94a3b8',
    accents: ['#FFCE00', '#2DCCD3', '#4ade80', '#38bdf8'],
    secHead: '#FFCE00',
    pillarBg: 'rgba(255, 255, 255, 0.06)',
    pillarStroke: 'rgba(255, 206, 0, 0.30)',
    pillarTitle: '#ffffff',
    pillarDesc: '#cbd5e1',
    quoteCol: '#f1f5f9',
    footBg: 'rgba(9, 13, 26, 0.86)',
    footStroke: '#FFCE00',
    footTitle: '#FFCE00',
    footSub: '#7eeef2',
    sceneNight: true
  },
  {
    id: 'minimalis-bersih',
    name: 'Minimalis Bersih',
    swatch: 'linear-gradient(135deg,#f8fafc,#10b981,#0f172a)',
    isDark: false,
    bgStops: ['#f8fafc', '#f0fdfa', '#ffffff', '#ecfdf5', '#e0f2fe'],
    gridCol: 'rgba(15, 23, 42, 0.035)',
    pillStops: ['#0f172a', '#0d9488'],
    pillText: '#ffffff',
    titleCol: '#0f172a',
    subCol: '#0f766e',
    oneBg: ['#ffffff', '#fefce8', '#f0fdf4'],
    oneStroke: '#16a34a',
    oneTitle: '#15803d',
    oneSub: '#334155',
    heroBg: ['#ffffff', '#f0fdf4', '#ecfeff'],
    heroStroke: '#0d9488',
    bracketCol: 'rgba(22, 163, 74, 0.45)',
    heroKicker: '#0f766e',
    heroNumStops: ['#0f172a', '#15803d', '#0d9488'],
    heroSubBg: 'rgba(15, 23, 42, 0.06)',
    heroSubCol: '#1e293b',
    cardBg: '#ffffff',
    cardStroke: 'rgba(15, 23, 42, 0.12)',
    cardLabel: '#475569',
    cardSub: '#64748b',
    accents: ['#15803d', '#0d9488', '#ca8a04', '#0369a1'],
    secHead: '#0f172a',
    pillarBg: '#ffffff',
    pillarStroke: 'rgba(15, 23, 42, 0.12)',
    pillarTitle: '#0f172a',
    pillarDesc: '#475569',
    quoteCol: '#0f172a',
    footBg: 'rgba(15, 23, 42, 0.90)',
    footStroke: '#2DCCD3',
    footTitle: '#FFCE00',
    footSub: '#e2e8f0',
    sceneNight: false
  }
];



// Analisa antrean bandara: PENGENDAPAN (Parsel) + TERMINAL (T1, T2, T3), dihitung dari laporan koordinasi mitra, 16 Jun - 23 Nov 2026.
// Waktu tunggu total = sejak tiba di pengendapan sampai keluar dari antrean terminal (dapat tamu).
// Perkiraan, bukan data resmi. Tidak memuat nomor lambung maupun nama siapa pun.
export const ANTREAN_DATA = {
  periode: '16 Jun – 23 Nov 2026',
  sampel: 56444,
  semua: { tot: 107, p25: 74, p75: 151, p90: 198, peng: 66, transit: 17, term: 20, dalam2jam: 59, dalam3jam: 86 },
  terbaru: { n: 19142, tot: 89, p25: 66, p75: 120, p90: 161, peng: 43, transit: 22, term: 19, dalam2jam: 75 },
  sebaran: [
    { lbl: '<1 jam', pct: 15 },
    { lbl: '1–1,5', pct: 22 },
    { lbl: '1,5–2', pct: 21 },
    { lbl: '2–3', pct: 27 },
    { lbl: '3–4', pct: 10 },
    { lbl: '4+ jam', pct: 5 }
  ],
  jam: {
    labels: ["04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23"],
    peng: [112, 145, 134, 119, 99, 83, 77, 79, 69, 54, 50, 60, 57, 52, 49, 36, 38, 42, 66, 54],
    sisa: [35, 50, 49, 53, 51, 47, 46, 45, 44, 40, 46, 41, 39, 41, 32, 31, 38, 39, 37, 45]
  },
  hari: { labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], median: [113, 123, 115, 112, 97, 105, 87] },
  bulan: { labels: ['Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov'], tot: [146, 129, 100, 120, 93, 83], peng: [117, 93, 65, 78, 48, 36] },
  minggu: { labels: ["15/6", "22/6", "6/7", "13/7", "20/7", "27/7", "3/8", "10/8", "17/8", "24/8", "31/8", "7/9", "14/9", "21/9", "28/9", "5/10", "12/10", "19/10", "26/10", "2/11", "9/11", "16/11"], tot: [137, 149, 133, 131, 126, 122, 124, 127, 83, 86, 98, 134, 114, 119, 114, 94, 84, 97, 98, 76, 86, 84] },
  // Dikirim ke terminal mana (semua menjemput di lobby kedatangan; T1 dan T2 antre dulu di hub taksi).
  terminal: [
    { id: 'T1', lbl: 'Terminal 1', share: 27, tot: 89, peng: 40, transit: 22, term: 20, le2: 74, pagi: 125, siang: 84, malam: 67 },
    { id: 'T2', lbl: 'Terminal 2', share: 24, tot: 92, peng: 42, transit: 22, term: 21, le2: 76, pagi: 116, siang: 87, malam: 65 },
    { id: 'T3', lbl: 'Terminal 3', share: 50, tot: 88, peng: 43, transit: 22, term: 18, le2: 75, pagi: 122, siang: 80, malam: 76 }
  ],
  // Tiba di pengendapan jam H: jam tamu (median), peluang dapat tamu sebelum 06.00 / 07.00 / 08.00 (%).
  pagi: [
    { h: '22.00', med: '00.17', p06: 96, p07: 100, p08: 100 },
    { h: '23.00', med: '01.06', p06: 98, p07: 98, p08: 99 },
    { h: '00.00', med: '01.40', p06: 90, p07: 95, p08: 95 },
    { h: '01.00', med: '06.18', p06: 40, p07: 65, p08: 82 },
    { h: '02.00', med: '06.12', p06: 7, p07: 81, p08: 92 },
    { h: '03.00', med: '06.11', p06: 24, p07: 79, p08: 91 },
    { h: '04.00', med: '06.14', p06: 9, p07: 81, p08: 92 },
    { h: '05.00', med: '06.23', p06: 14, p07: 78, p08: 91 },
    { h: '06.00', med: '09.19', p06: 0, p07: 0, p08: 5 }
  ],
  // Kalkulator: per jam tiba (0-23, nilai di tengah jam): total menit p10, p25, p50, p75, p90, lalu median menit di pengendapan.
  calc: [[56, 66, 75, 99, 326, 42], [245, 252, 352, 410, 441, 293], [184, 204, 259, 370, 411, 213], [132, 135, 154, 166, 211, 59], [67, 86, 95, 112, 230, 57], [27, 51, 134, 216, 251, 75], [99, 130, 159, 191, 223, 102], [83, 111, 151, 184, 210, 91], [84, 107, 135, 160, 183, 82], [74, 97, 119, 139, 156, 67], [62, 80, 102, 123, 147, 50], [68, 84, 102, 126, 144, 56], [61, 75, 94, 114, 132, 49], [52, 63, 80, 98, 119, 37], [47, 61, 83, 101, 121, 34], [58, 71, 84, 102, 120, 38], [53, 62, 78, 95, 113, 34], [52, 64, 78, 94, 109, 35], [49, 57, 69, 81, 95, 31], [41, 49, 60, 72, 94, 20], [43, 51, 64, 80, 103, 18], [47, 58, 80, 108, 151, 33], [56, 75, 110, 160, 198, 61], [53, 72, 103, 131, 161, 49]],
  // Tiba pukul 01-06: jam tamu (menit sejak 00.00 hari tiba, jadi lewat 24 jam = besok pagi): p25, median, p75, p90.
  pagiQ: {"1": [357, 378, 463, 503], "2": [366, 372, 406, 456], "3": [365, 371, 402, 470], "4": [366, 374, 404, 466], "5": [365, 383, 416, 476], "6": [527, 559, 588, 622]},
  // Baris Perdana = unit yang memutuskan istirahat/tidur di pengendapan (aktif sekitar 19.00-08.00). Jam masuk Perdana -> tamu pertama.
  perdana: {
    masuk: [
      { j: '02.30', n: 91, tamu: '06.07', tunggu: 3.4 },
      { j: '03.00', n: 129, tamu: '06.07', tunggu: 3.0 },
      { j: '03.30', n: 211, tamu: '06.20', tunggu: 2.6 },
      { j: '04.00', n: 352, tamu: '06.13', tunggu: 2.0 },
      { j: '04.30', n: 541, tamu: '06.15', tunggu: 1.5 },
      { j: '05.00', n: 575, tamu: '06.24', tunggu: 1.2 },
      { j: '05.30', n: 270, tamu: '06.11', tunggu: 0.7 },
      { j: '06.00', n: 120, tamu: '07.40', tunggu: 1.6 },
      { j: '06.30', n: 65, tamu: '08.25', tunggu: 1.7 }
    ],
    biasa: { tamu: '09.15', tunggu: 4.7, p07: 2 },
    strategi: [
      { k: 'A', lbl: 'Tidur di pengendapan sejak malam (masuk Perdana 19.00–01.59, belum narik)', trip: 1.19, jam: 5.8, jpt: 4.8, n: 159 },
      { k: 'B', lbl: 'Narik malam, lalu masuk Perdana pukul 02.00–05.59', trip: 2.14, jam: 2.7, jpt: 1.2, n: 1051 },
      { k: 'C', lbl: 'Langsung masuk Perdana dini hari (tanpa narik malam)', trip: 1.05, jam: 1.4, jpt: 1.3, n: 1103 },
      { k: 'D', lbl: 'Narik malam saja, tidak ikut Perdana', trip: 1.20, jam: 1.3, jpt: 1.1, n: 14302 }
    ]
  },
  pengali: [0.96, 1.04, 1.09, 1.06, 0.96, 0.98, 0.88]
};

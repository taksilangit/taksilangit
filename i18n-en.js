// Taksi Langit — Comprehensive English Localization Engine (v28)
// Provides full English translations across all 8 public tabs, articles, quiz, calculators, SPKLU directory, modals & SVG labels.

const EXACT_MAP = new Map([
  // Hero & Header
  ['Perjalanan Taksi Langit', 'Taksi Langit Journey'],
  ['Taksi Listrik Green SM · Bandara Soekarno-Hatta', 'Green SM Electric Taxi · Soekarno-Hatta Airport'],
  ['Armada EV VinFast VF e34 · Rating 5,0 ★', 'VinFast VF e34 EV Fleet · 5.0 ★ Rating'],
  ['100% Penerimaan', '100% Acceptance'],
  ['Penjaga Langit Biru', 'Blue Sky Guardian'],
  ['🌿 Penjaga Langit Biru', '🌿 Blue Sky Guardian'],
  ['Buka Misi Hijau EV →', 'Open Green EV Mission →'],
  ['Bagikan Energi Bersih', 'Share Clean Energy'],
  ['🌿 Bagikan Energi Bersih', '🌿 Share Clean Energy'],
  ['↑ Kembali ke Atas', '↑ Back to Top'],
  ['✕ Tutup', '✕ Close'],
  ['Tutup', 'Close'],
  ['Aktif Beroperasi', 'Active on Duty'],
  ['Sedang Istirahat', 'Resting / Offline'],

  // Scene SVG & Time Phases
  ['🌅 Pagi', '🌅 Morning'],
  ['☀️ Siang', '☀️ Midday'],
  ['🌇 Sore', '🌇 Afternoon'],
  ['🌙 Malam', '🌙 Evening'],
  ['🌌 Tengah Malam', '🌌 Midnight'],
  ['🌄 Dini Hari', '🌄 Early Morning'],
  ['Jemput Terminal 1 Soetta', 'Pickup at Terminal 1 Soetta'],
  ['Jemput Terminal 2 Soetta', 'Pickup at Terminal 2 Soetta'],
  ['LAUT JAWA', 'JAVA SEA'],

  // Tab: Misi Hijau EV
  ['Emisi CO₂ Dihemat', 'CO₂ Emissions Saved'],
  ['Setara Penanaman Pohon', 'Equivalent Mature Trees'],
  ['Estimasi BBM Dihemat', 'Estimated Fuel Saved'],
  ['Daya serap pohon dewasa per tahun', 'Annual mature tree absorption'],
  ['Dibanding taksi konvensional bensin', 'Compared to petrol taxis'],
  ['Jalur Level Misi Hijau', 'Green Mission Tier Track'],
  ['Level Tertinggi Tercapai!', 'Highest Tier Reached!'],
  ['★ Aktif', '★ Active'],
  ['✓ Tercapai', '✓ Achieved'],
  ['Target', 'Goal'],
  ['Penggerak Hijau', 'Green Mover'],
  ['Pahlawan Udara Bersih', 'Clean Air Hero'],
  ['Penjaga Langit Biru', 'Blue Sky Guardian'],
  ['Duta Nol Emisi', 'Zero-Emission Ambassador'],
  ['Lihat Ringkasan Perjalanan →', 'View Trip Overview →'],
  ['Lihat Prestasi & Lencana', 'View Awards & Badges'],
  ['Simulasi Hemat Emisi Rute Bandara', 'Airport Route Emission Savings Simulator'],
  ['Pilih tujuan populer dari Bandara Soekarno-Hatta untuk melihat estimasi waktu tempuh dan kontribusi hijau dalam 1× perjalanan.', 'Select a popular destination from Soekarno-Hatta Airport to see estimated travel time and green impact per trip.'],
  ['0g Emisi Knalpot', '0g Tailpipe Emissions'],
  ['💨 0g Emisi Knalpot', '💨 0g Tailpipe Emissions'],
  ['Jejak Penghematan Emisi 12 Bulan', '12-Month Emission Savings Track'],
  ['Jejak Penghematan Emisi Bulanan', 'Monthly Emission Savings Track'],
  ['Wawasan & Efisiensi Operasional', 'Operational Efficiency Insights'],
  ['Estimasi kg CO₂ yang berhasil dihemat setiap bulan (12/2025 – 11/2026). Ketuk batang untuk detail bulan.', 'Estimated kg of CO₂ saved each month (12/2025 – 11/2026). Tap any bar for monthly details.'],
  ['Kenali Armada: VinFast VF e34', 'Meet the Fleet: VinFast VF e34'],
  ['Spesifikasi utama kendaraan listrik yang melayani penumpang dari Bandara Soekarno-Hatta.', 'Key specifications of the 100% electric vehicle serving passengers from Soekarno-Hatta Airport.'],
  ['100% Baterai · Hotline 14068', '100% Electric · Hotline 14068'],
  ['Penggerak', 'Powertrain'],
  ['100% Listrik Murni', '100% Pure Electric'],
  ['Tanpa bahan bakar fosil, 0g emisi knalpot, dan dilengkapi pengereman regeneratif.', 'Zero fossil fuel, 0g tailpipe emissions, and equipped with regenerative braking.'],
  ['Kabin & Bagasi', 'Cabin & Trunk'],
  ['4 Penumpang + Koper', '4 Passengers + Luggage'],
  ['SUV listrik kompak dengan ruang kaki lega dan bagasi belakang luas untuk koper bandara.', 'Compact electric SUV with generous legroom and a spacious trunk for airport suitcases.'],
  ['Kenyamanan', 'Comfort'],
  ['Senyap & Bebas Bau', 'Quiet & Odor-Free'],
  ['Tanpa getaran mesin pembakaran, AC dingin cepat, ideal setelah penerbangan panjang.', 'No engine vibration, fast-cooling AC, ideal for relaxing after a long flight.'],
  ['Identitas Resmi', 'Official Identity'],
  ['Green SM · EV Plate', 'Green SM · EV Plate'],
  ['Bodi warna toska khas Green SM dengan pelat kuning berlis biru khusus kendaraan listrik.', 'Signature Green SM turquoise body with yellow commercial plate and blue EV strip.'],
  ['Tanya Jawab Seputar Taksi Langit & Misi Hijau EV', 'FAQ: Taksi Langit & Green EV Mission'],
  ['Informasi singkat mengenai cara pemesanan di bandara, metodologi hitung emisi, dan privasi data.', 'Quick answers on airport booking, emission calculation methodology, and passenger privacy.'],
  ['FAQ Penumpang', 'Passenger FAQ'],
  ['Bagaimana cara memesan taksi listrik Green SM di Bandara Soekarno-Hatta?', 'How do I book a Green SM electric taxi at Soekarno-Hatta Airport?'],
  ['Mengapa hanya dari 1 unit kendaraan saja bisa menghemat hampir 10 ton CO₂?', 'How can just 1 single taxi unit save nearly 10 tons of CO₂?'],
  ['Bagaimana dasar perhitungan penghematan CO₂, pohon, dan BBM di website ini?', 'How are CO₂, tree, and fuel savings calculated on this website?'],
  ['Apakah koper besar muat di bagasi VinFast VF e34?', 'Can large suitcases fit in the VinFast VF e34 trunk?'],
  ['Ya. VinFast VF e34 dirancang berformat SUV kompak dengan ruang bagasi belakang yang mampu menampung koper ukuran kabin maupun bagasi besar untuk kebutuhan perjalanan udara.', 'Yes. The VinFast VF e34 is a compact SUV with a spacious rear trunk that comfortably fits both cabin bags and large check-in suitcases.'],
  ['Apakah alamat pribadi penumpang aman pada riwayat perjalanan publik?', 'Are passenger residential addresses kept private in public trip logs?'],
  ['Aman. Seluruh alamat rumah atau titik pribadi penumpang disamarkan secara otomatis menjadi nama wilayah umum (kecamatan/area), sementara lokasi publik seperti terminal bandara, hotel, atau pusat bisnis tetap ditampilkan sebagai informasi rute.', 'Yes. All private home addresses are automatically anonymized into general district/area names, while public landmarks such as airport terminals, hotels, and business districts remain visible for route context.'],

  // Tab: Ringkasan
  ['Ringkasan Perjalanan', 'Trip Overview'],
  ['Data Terkini', 'Live Data'],
  ['Mingguan', 'Weekly'],
  ['Bulanan', 'Monthly'],
  ['Semua', 'All Time'],
  ['Minggu ini', 'This Week'],
  ['Bulan ini', 'This Month'],
  ['Semua waktu', 'All Time'],
  ['Akumulasi 12 Bulan', '12-Month Total'],
  ['Bulan Puncak', 'Peak Month'],
  ['Performa Layanan', 'Service Performance'],
  ['5,0 ★ · 100% Terima', '5.0 ★ · 100% Acceptance'],
  ['Armada EV Bandara Soetta (12/2025 – 11/2026)', 'Soetta Airport EV Fleet (12/2025 – 11/2026)'],
  ['Total Perjalanan', 'Total Trips'],
  ['Total Kilometer', 'Total Distance'],
  ['Pendapatan Bersih', 'Net Earnings'],
  ['Periode Tercatat', 'Recorded Months'],
  ['Hari Aktif', 'Active Days'],
  ['8 minggu terakhir', 'Last 8 Weeks'],
  ['6 bulan terakhir', 'Last 6 Months'],
  ['12 bulan terakhir', 'Last 12 Months'],
  ['Perjalanan', 'Trips'],
  ['Pendapatan', 'Earnings'],
  ['🌿 Penjaga Langit Biru · Misi Hijau EV', '🌿 Blue Sky Guardian · Green EV Mission'],
  ['Profil Karier & Misi Aktif', 'Career Profile & Active Quests'],
  ['Kapten Bandara · Rank S', 'Airport Captain · Rank S'],
  ['Navigator EV · Rank A', 'EV Navigator · Rank A'],
  ['Mitra Andalan · Rank B', 'Reliable Partner · Rank B'],
  ['Target Berikutnya', 'Next Milestone'],
  ['Terkunci', 'Locked'],
  ['Terbuka', 'Unlocked'],
  ['Lencana Perintis', 'Pioneer Badge'],
  ['Klub Seribu Trip', '1,000-Trip Club'],
  ['Elit Bandara Soetta', 'Soetta Airport Elite'],
  ['Legenda Taksi Langit', 'Taksi Langit Legend'],
  ['Misi Aktif Saat Ini', 'Active Quests'],
  ['Target Kilometer Bulanan', 'Monthly Distance Goal'],
  ['Rangkaian Hari Aman', 'Safe Driving Streak'],
  ['Pencapaian & Reputasi', 'Achievements & Reputation'],
  ['Sorotan Karier & Reputasi', 'Career & Reputation Highlights'],
  ['🏆 Lihat Prestasi →', '🏆 View Awards →'],
  ['🛡️ Pusat Keselamatan →', '🛡️ Road Safety Hub →'],
  ['Level & Peringkat', 'Level & Rank'],
  ['GMV Bandara Soetta', 'Soetta Airport GMV'],
  ['Keselamatan Berkendara', 'Driving Safety'],
  ['Hari Aman Beruntun · 0 Pelanggaran', 'Consecutive Safe Days · 0 Violations'],
  ['0 Kecelakaan · 0 Pelanggaran Lalu Lintas', '0 Accidents · 0 Traffic Violations'],
  ['~ Rekonstruksi Rute', '~ Route Reconstruction'],
  ['~ Rekonstruksi', '~ Reconstructed'],
  ['✓ Aktual', '✓ Actual'],
  ['★ Luar Kota', '★ Out-of-Town'],
  ['Luar Kota', 'Out-of-Town'],
  ['Reguler / Non-Bandara:', 'Regular / Non-Airport:'],
  ['★ Rekor Tertinggi', '★ Top Records'],
  ['Capaian Tertinggi per Kategori', 'Highest Record per Category'],
  ['🛣️ Pengantaran Terjauh', '🛣️ Longest Trip'],
  ['💰 Pendapatan Bulanan Tertinggi', '💰 Highest Monthly Income'],
  ['⚡ Pendapatan Harian Tertinggi', '⚡ Highest Daily Income'],
  ['🚕 Bulan Tersibuk', '🚕 Busiest Month'],
  ['✨ Coba Interaktif', '✨ Try Interactive'],
  ['🎯 Coba Kuis', '🎯 Take Quiz'],
  ['⚡ Coba Kalkulator', '⚡ Try Calculator'],
  ['🧮 Coba Kalkulator', '🧮 Try Calculator'],
  ['🏆 Prestasi Utama', '🏆 Featured Awards'],
  ['📝 Daftar Sekarang', '📝 Apply Now'],
  ['Formulir Minat Bergabung Mitra Green SM', 'Green SM Partner Driver Application Form'],
  ['Kirim Pendaftaran Mitra →', 'Submit Partner Application →'],
  ['Gabung Jadi Mitra Driver', 'Join as Partner Driver'],
  ['🏆 GMV Bandara', '🏆 Airport GMV'],
  ['🛡️ Keselamatan', '🛡️ Road Safety'],
  ['Buka Lemari Trofi →', 'Open Trophy Room →'],
  ['Top Driver GMV Bandara', 'Top Airport GMV Driver'],
  ['Tantangan Keselamatan', 'Safety Challenge'],
  ['Hari kerja aman beruntun', 'Consecutive safe workdays'],
  ['Hari kerja aman beruntun (0 pelanggaran)', 'Consecutive safe workdays (0 violations)'],
  ['Target Kilometer Bulan Ini', 'Monthly Distance Target'],
  ['Mulai', 'Start'],
  ['Pesanan pertama', 'First trip'],
  ['Konsisten', 'Consistent'],
  ['7 hari aktif', '7 active days'],
  ['Tuntas', 'Complete'],
  ['Semua tier km tercapai', 'All km tiers reached'],
  ['Tercapai', 'Reached'],
  ['Berjalan', 'In Progress'],
  ['Layanan Bandara Soekarno-Hatta', 'Soekarno-Hatta Airport Service'],
  ['Armada EV Green SM', 'Green SM EV Fleet'],
  ['Siap mengantar perjalanan Anda dari Bandara Soekarno-Hatta ke seluruh Jabodetabek dengan kabin 100% mobil listrik yang senyap dan nyaman.', 'Ready to take you from Soekarno-Hatta Airport across Greater Jakarta in a quiet, comfortable 100% electric cabin.'],
  ['Terminal 3 Domestik & Internasional', 'Terminal 3 Domestic & International'],
  ['⚡ 100% Mobil Listrik', '⚡ 100% Electric Vehicle'],
  ['Menggunakan armada VinFast VF e34 yang senyap, lega, bebas asap knalpot, dan dingin sepanjang perjalanan.', 'Powered by VinFast VF e34 — quiet, spacious, zero exhaust fumes, and cool AC throughout the ride.'],
  ['🛡️ Driver Berpengalaman', '🛡️ Experienced Driver'],
  ['Standar layanan ramah bandara dengan rating 5,0 ★ dan kepatuhan keselamatan berkendara.', 'Airport-standard hospitality with a 5.0 ★ rating and strict road safety compliance.'],
  ['📍 Rute Jabodetabek', '📍 Greater Jakarta Routes'],
  ['Melayani tujuan Jakarta, Tangerang/BSD, Bekasi, Depok, hingga Bogor dengan tarif transparan sesuai aplikasi.', 'Serving Jakarta, Tangerang/BSD, Bekasi, Depok, and Bogor with transparent metered/app fares.'],

  // Tab: Keselamatan (Road Safety)
  ['🛡️ Pusat Keselamatan Jalan Raya', '🛡️ Road Safety Hub'],
  ['Keselamatan Berlalu Lintas & Profesionalisme Mitra Driver', 'Road Traffic Safety & Driver Professionalism'],
  ['Pilar 1 · Pengemudi', 'Pillar 1 · Driver'],
  ['Fokus & Bugar', 'Focused & Rested'],
  ['Bebas distraksi ponsel, kelola emosi, dan disiplin istirahat anti-microsleep.', 'Phone-free focus, calm emotional control, and disciplined anti-microsleep rest breaks.'],
  ['Pilar 2 · Armada EV', 'Pillar 2 · EV Fleet'],
  ['Inspeksi Rutin', 'Routine Inspection'],
  ['Cek baterai, tekanan ban, rem regeneratif, lampu, dan wiper sebelum bertugas.', 'Check battery, tire pressure, regenerative brakes, lights, and wipers before every shift.'],
  ['Pilar 3 · Jalan Raya', 'Pillar 3 · Roadcraft'],
  ['Jarak & Antisipasi', 'Space & Anticipation'],
  ['Aturan 3 detik, kuasai blind spot, dan adaptif saat hujan atau tol padat.', '3-second gap rule, blind spot mastery, and smooth adaptation in heavy rain or traffic.'],
  ['Pilar 4 · Penumpang', 'Pillar 4 · Passengers'],
  ['Nyaman & Aman', 'Safe & Comfortable'],
  ['Sabuk pengaman aktif, laju halus, privasi terjaga, dan siap tanggap darurat.', 'Active seatbelts, smooth driving, protected privacy, and emergency readiness.'],
  ['Pustaka Artikel Keselamatan & Etika Mengemudi', 'Road Safety & Driving Ethics Library'],
  ['Pilih topik di bawah atau ketuk ', 'Choose a topic below or tap '],
  ['Semua Topik (10)', 'All Topics (10)'],
  ['🤝 Bijak di Jalan', '🤝 Road Etiquette'],
  ['⚡ Keselamatan EV', '⚡ EV Safety'],
  ['⭐ Profesionalisme Green SM', '⭐ Green SM Professionalism'],
  ['Bijak di Jalan', 'Road Etiquette'],
  ['Keselamatan EV', 'EV Safety'],
  ['Profesionalisme Green SM', 'Green SM Professionalism'],
  ['📖 Baca Artikel Lengkap', '📖 Read Full Article'],
  ['▲ Tutup Artikel', '▲ Close Article'],
  ['Simulasi Jarak Henti & Jarak Aman Kendaraan', 'Stopping Distance & Safe Gap Simulator'],
  ['Lihat seberapa jauh mobil masih melaju sebelum berhenti total berdasarkan kecepatan dan kondisi aspal.', 'See how far a vehicle travels before a complete stop based on speed and road surface condition.'],
  ['Edukasi Interaktif', 'Interactive Tool'],
  ['Kecepatan Laju:', 'Driving Speed:'],
  ['Kondisi Jalan:', 'Road Surface:'],
  ['☀️ Aspal Kering', '☀️ Dry Asphalt'],
  ['🌧️ Hujan / Basah', '🌧️ Rain / Wet Road'],
  ['Jarak Reaksi (~1 dtk)', 'Reaction Distance (~1s)'],
  ['Saat mata melihat bahaya s.d. menginjak rem', 'From spotting hazard to pressing brake'],
  ['Jarak Pengereman', 'Braking Distance'],
  ['Cengkeraman ban normal di aspal kering', 'Normal tire grip on dry asphalt'],
  ['Aspal basah butuh jarak jauh lebih panjang', 'Wet asphalt requires much longer braking'],
  ['Total Jarak Henti', 'Total Stopping Distance'],
  ['Rekomendasi jarak minimal dari mobil depan', 'Minimum safe following distance'],
  ['Kuis Singkat: Uji Wawasan Keselamatan Jalan', 'Quick Quiz: Test Your Road Safety Knowledge'],
  ['Jawab 5 skenario nyata di jalan raya untuk menguji pemahaman keselamatan berkendara Anda.', 'Answer 5 real-world road scenarios to test your defensive driving awareness.'],
  ['↻ Mulai Ulang', '↻ Restart'],
  ['↻ Ulangi Kuis Keselamatan', '↻ Retake Safety Quiz'],
  ['Pilih salah satu jawaban di atas', 'Select one of the answers above'],
  ['Pertanyaan Berikutnya →', 'Next Question →'],
  ['Lihat Hasil Akhir →', 'View Final Score →'],
  ['✓ Jawaban Tepat!', '✓ Correct Answer!'],
  ['✕ Kurang Tepat.', '✕ Not Quite Right.'],
  ['🏆 Duta Keselamatan Jalan Raya', '🏆 Road Safety Ambassador'],
  ['🛡️ Pengemudi Bijak & Andal', '🛡️ Wise & Reliable Driver'],
  ['📘 Perlu Penyegaran Keselamatan', '📘 Safety Refresher Recommended'],
  ['Luar biasa! Seluruh skenario keselamatan dijawab dengan tepat. Terus pertahankan budaya Safety First di jalan.', 'Excellent! You answered every road safety scenario correctly. Keep up the Safety First culture!'],
  ['Bagus! Anda dapat meninjau kembali pustaka artikel di atas untuk memperkuat teknik Defensive Driving.', 'Good effort! Review the safety articles above to sharpen your defensive driving skills.'],
  ['Checklist Wajib Sebelum Beroperasi', 'Mandatory Pre-Shift Safety Checklist'],
  ['Lima standar pemeriksaan harian sebelum menjemput penumpang di Bandara Soekarno-Hatta (ketuk item untuk simulasi cek).', 'Five daily safety checks completed before picking up passengers at Soekarno-Hatta Airport (tap items to simulate).'],
  ['Kendaraan listrik VF e34 sudah dicek (baterai, ban, rem, lampu)', 'VF e34 electric vehicle inspected (battery, tires, brakes, lights)'],
  ['Sabuk pengaman dipakai pengemudi & penumpang', 'Seatbelts worn by both driver and passengers'],
  ['Istirahat cukup sebelum mengemudi', 'Adequate rest taken before driving'],
  ['Ponsel terpasang di holder & tidak dipegang saat mengemudi', 'Phone mounted in holder & never handheld while driving'],
  ['Patuh batas kecepatan & aturan area Bandara Soekarno-Hatta', 'Strict compliance with speed limits & Soekarno-Hatta Airport rules'],
  ['Rekam Jejak Tantangan Keselamatan', 'Safety Challenge Record'],
  ['Nomor Darurat & Bantuan Jalan Raya', 'Emergency & Roadside Assistance Numbers'],
  ['Simpan dan ingat nomor resmi berikut untuk respons cepat saat menghadapi keadaan darurat.', 'Save these official numbers for rapid assistance during any roadside emergency.'],
  ['Siaga 24 Jam', '24/7 Ready'],
  ['Call Center Resmi Green SM', 'Official Green SM Call Center'],
  ['Layanan pelanggan, bantuan armada & barang tertinggal.', 'Customer service, fleet support & lost-and-found.'],
  ['Call Center Tol Jasa Marga', 'Jasa Marga Toll Call Center'],
  ['Derek tol resmi, patroli & info lalu lintas tol Jabodetabek.', 'Official toll towing, patrol & Greater Jakarta toll traffic info.'],
  ['Kepolisian (Darurat)', 'Police (Emergency)'],
  ['Laporan kecelakaan lalu lintas & gangguan keamanan jalan.', 'Traffic accident reports & road safety emergencies.'],
  ['Ambulans / Medis Darurat', 'Ambulance / Medical Emergency'],
  ['Pertolongan medis gawat darurat 24 jam.', '24-hour emergency medical response.'],
  ['Pemadam Kebakaran', 'Fire & Rescue'],
  ['Penanganan kebakaran kendaraan & penyelamatan darurat.', 'Vehicle fire response & emergency rescue.'],
  ['Contact Center Bandara Soetta', 'Soetta Airport Contact Center'],
  ['Informasi terminal & layanan resmi bandara (InJourney).', 'Terminal info & official airport services (InJourney).'],

  // Tab: Panduan Mitra (Driver Guide)
  ['🚕 Referensi Mitra Bandara Soetta', '🚕 Soetta Airport Driver Reference'],
  ['Pusat Panduan & Alat Bantu Mitra Pengemudi', 'Driver Reference Hub & Field Tools'],
  ['Baterai EV', 'EV Battery'],
  ['Ritme Terminal', 'Terminal Waves'],
  ['Inggris Bandara', 'Airport English'],
  ['Target & Shift', 'Shift Planner'],
  ['Rawat VF e34', 'VF e34 Care'],
  ['Gabung Mitra', 'Join Green SM'],
  ['Kalkulator Jarak Aman Baterai VinFast VF e34', 'VinFast VF e34 Battery Range Safety Calculator'],
  ['Simulasikan kecukupan baterai sebelum menerima rute jarak menengah–jauh dari Bandara Soekarno-Hatta.', 'Check battery sufficiency before accepting medium-to-long trips from Soekarno-Hatta Airport.'],
  ['Batas Aman ≥20%', 'Safe Floor ≥20%'],
  ['Baterai Saat Ini:', 'Current Battery:'],
  ['Kondisi Lalu Lintas & AC:', 'Traffic & AC Load:'],
  ['⚡ Normal (~260 km/100%)', '⚡ Normal (~260 km/100%)'],
  ['🚦 Macet / AC Maks (~220 km/100%)', '🚦 Heavy Traffic / Max AC (~220 km/100%)'],
  ['Tujuan dari Bandara:', 'Destination from Airport:'],
  ['Jarak Tersisa Kini', 'Current Est. Range'],
  ['Kebutuhan 1× Jalan', 'One-Way Usage'],
  ['Sisa Saat Tiba', 'Arrival Battery'],
  ['Di lokasi tujuan penumpang', 'At passenger drop-off'],
  ['Estimasi Sisa PP', 'Round-Trip Left'],
  ['Jika langsung kembali ke Soetta', 'If returning directly to Soetta'],
  ['✅ Aman Pulang-Pergi ke Bandara Soetta', '✅ Safe for Round-Trip to Soetta Airport'],
  ['⚠️ Aman Sekali Jalan · Rencanakan Charging Setelah Tiba', '⚠️ Safe One-Way · Plan Charging After Drop-Off'],
  ['⛔ Wajib Isi Daya Dahulu Sebelum Berangkat', '⛔ Charge First Before Departing'],
  ['Strategi Charging Cerdas & Hemat Daya EV', 'Smart EV Charging & Energy-Saving Playbook'],
  ['Kebiasaan pengisian daya yang menjaga performa baterai tetap sehat sekaligus memaksimalkan jam produktif.', 'Charging habits that protect battery health while maximizing productive shift hours.'],
  ['Aturan 20% – 85%', '20% – 85% Rule'],
  ['Zona Pengisian Tercepat', 'Fastest Charging Window'],
  ['Pengisian DC fast charging paling cepat di rentang 20%–80%. Di atas 85% arus melambat demi melindungi sel baterai.', 'DC fast charging peaks between 20%–80%. Above 85%, current tapers to protect battery cells.'],
  ['Jam Emas Charging', 'Golden Charging Slot'],
  ['Isi daya dan istirahat singkat sebelum gelombang puncak sore Terminal 3 dimulai pukul 15.00 WIB.', 'Charge and take a short rest before the Terminal 3 afternoon arrival peak begins at 15:00 WIB.'],
  ['Teknik Hemat Daya', 'Range Efficiency'],
  ['Regen & Gas Halus', 'Regen & Smooth Pedal'],
  ['Akselerasi bertahap dan lepas pedal lebih awal sebelum lampu merah agar pengereman regeneratif mengisi balik energi.', 'Accelerate smoothly and lift off early before stops so regenerative braking recaptures energy.'],
  ['Efisiensi AC Kabin', 'Cabin AC Efficiency'],
  ['Suhu 22°–24°C', 'Set 22°–24°C'],
  ['Parkir di area teduh saat antre dan jaga suhu AC ideal agar penumpang sejuk tanpa menguras baterai berlebihan.', 'Park in shaded waiting zones and keep AC at an ideal comfort level without excess drain.'],
  ['Direktori Titik SPKLU Fast Charging Strategis', 'Strategic SPKLU Fast-Charging Directory'],
  ['Semua Zona (10)', 'All Zones (10)'],
  ['✈️ Bandara & Tangerang', '✈️ Airport & Tangerang'],
  ['🛣️ BSD & Tangsel', '🛣️ BSD & South Tangerang'],
  ['Navigasi Google Maps', 'Google Maps Navigation'],
  ['📍 Buka di Maps ↗', '📍 Open in Maps ↗'],
  ['Peta Gelombang Kedatangan Bandara Soekarno-Hatta', 'Soekarno-Hatta Airport Arrival Wave Map'],
  ['Memahami pola jam ramai Terminal 1, Terminal 2, dan Terminal 3 membantu menentukan waktu operasional dan istirahat.', 'Understanding peak windows at Terminals 1, 2, and 3 helps plan shifts and charging breaks effectively.'],
  ['Strategi Efisiensi Jarak (Km Berpenumpang vs ODO)', 'Distance Efficiency Strategy (Paid Km vs ODO)'],
  ['Cara menekan kilometer kosong agar baterai lebih awet dan rasio pendapatan per kilometer lebih tinggi.', 'Practical ways to minimize empty mileage for better battery life and higher earnings per km.'],
  ['Buku Saku Bahasa Inggris Praktis Bandara', 'Airport Practical English Phrasebook'],
  ['16 Kalimat Praktis', '16 Practical Phrases'],
  ['👋 Penjemputan & Koper', '👋 Pickup & Luggage'],
  ['🛣️ Konfirmasi Rute & Tol', '🛣️ Route & Toll'],
  ['❄️ Kenyamanan Kabin EV', '❄️ EV Cabin Comfort'],
  ['🏨 Tiba & Cek Barang', '🏨 Drop-Off & Check'],
  ['Siap kirim via chat aplikasi', 'Ready to send in app chat'],
  ['📋 Salin Teks', '📋 Copy Text'],
  ['Kalkulator Target & Perencanaan Shift Mitra', 'Driver Target & Shift Planner'],
  ['Rencanakan target pendapatan bulanan yang sehat dan terukur tanpa mengorbankan waktu istirahat dan keselamatan.', 'Plan realistic monthly earnings targets without compromising rest or road safety.'],
  ['Simulasi Kerja Sehat', 'Healthy Shift Planner'],
  ['Target Bersih / Bulan:', 'Monthly Net Target:'],
  ['Hari Kerja / Bulan:', 'Workdays / Month:'],
  ['Target Bersih / Hari', 'Daily Net Target'],
  ['Rata-rata per hari aktif', 'Average per active day'],
  ['Target / Minggu', 'Weekly Target'],
  ['Acuan evaluasi mingguan', 'Weekly checkpoint'],
  ['Estimasi Trip / Hari', 'Est. Trips / Day'],
  ['Asumsi rute bandara Jabodetabek', 'Based on Greater Jakarta airport trips'],
  ['Perkiraan Jarak / Hari', 'Est. Distance / Day'],
  ['Saran Alokasi Arus Kas Harian (Formula 50 / 30 / 20)', 'Suggested Daily Cashflow Split (50 / 30 / 20 Rule)'],
  ['50% Keluarga & Kebutuhan', '50% Family & Essentials'],
  ['Kebutuhan pokok bulanan & tanggungan rumah tangga.', 'Monthly household necessities and family commitments.'],
  ['30% Tabungan & Darurat', '30% Savings & Emergency'],
  ['Simpanan rutin, dana cadangan hari libur, atau tujuan jangka panjang.', 'Routine savings, leave-day buffer, and long-term goals.'],
  ['20% Operasional Harian', '20% Daily Operations'],
  ['Cadangan isi ulang e-toll, makan minum, serta keperluan kerja harian.', 'e-Toll top-ups, meals, and daily shift expenses.'],
  ['Perawatan Harian Armada VinFast VF e34', 'VinFast VF e34 Daily Fleet Care'],
  ['Empat kebiasaan sederhana agar unit selalu prima, nyaman bagi penumpang, dan minim kendala di jalan.', 'Four simple habits to keep the EV reliable, comfortable, and trouble-free on the road.'],
  ['Rawat Harian', 'Daily Care'],
  ['Panduan Troubleshooting Ringan di Lapangan', 'Quick Field Troubleshooting Guide'],
  ['Langkah cepat dan aman menghadapi kendala teknis yang paling sering ditemui saat bertugas.', 'Safe, practical steps for the most common field situations during shifts.'],
  ['Pojok Calon Mitra: Panduan Bergabung Green SM', 'Prospective Driver Corner: Joining Green SM'],
  ['Gambaran umum syarat, alur pendaftaran, dan tips adaptasi minggu pertama bagi rekan yang berminat menjadi mitra taksi listrik Green SM.', 'Overview of general requirements, onboarding steps, and first-week airport tips for future Green SM drivers.'],
  ['Info Calon Mitra', 'Onboarding Info'],
  ['Alur Umum Bergabung Hingga Mulai Beroperasi', 'General Onboarding Flow'],

  // Tab: Pendapatan, Rute & Peta, Statistik 12 Bln, Prestasi
  ['Ringkasan Pendapatan', 'Earnings Summary'],
  ['Ringkasan Total Pendapatan', 'Total Earnings Summary'],
  ['Semua Periode', 'All Periods'],
  ['Total Komisi + Pajak', 'Total Commission + Tax'],
  ['Total Bersih Murni', 'Total Pure Net'],
  ['~ Estimasi Tarif', '~ Tariff Estimate'],
  ['~ Estimasi', '~ Estimate'],
  ['Bersih Murni = Pendapatan × 41,79%', 'Pure Net = Earnings × 41.79%'],
  ['. Seluruh pendapatan di luar bonus skema pendapatan maupun program bonus dari Green SM.', '. All earnings shown exclude income-scheme bonuses and Green SM bonus programs.'],
  [' (di luar penggantian tol, parkir, biaya tambahan, serta di luar bonus skema pendapatan & program bonus Green SM).', ' (excluding toll/parking reimbursements, income-scheme bonuses, and Green SM bonus programs).'],
  ['Akumulasi bagi hasil', 'Cumulative commission & tax'],
  ['Rincian Bulanan', 'Monthly Breakdown'],
  ['← Paling lama · Geser · Paling baru →', '← Oldest · Swipe · Newest →'],
  ['Riwayat Perjalanan (22 Bulan)', 'Trip History (22 Months)'],
  ['Riwayat Perjalanan', 'Trip History'],
  ['✓ Aktual', '✓ Actual'],
  ['~ Rekonstruksi', '~ Reconstructed'],
  ['🏨 Terminal/Hotel', '🏨 Terminal/Hotel'],
  ['🛣️ Luar Kota', '🛣️ Out of Town'],
  ['🏙️ Reguler JKT', '🏙️ Jakarta City'],
  ['Demi privasi penumpang, alamat rumah disamarkan menjadi nama area; lokasi umum tetap ditampilkan.', 'For passenger privacy, residential addresses are anonymized to general areas; public landmarks remain visible.'],
  ['Semua Rute', 'All Routes'],
  ['Bandara Soetta', 'Soetta Airport'],
  ['Non-Bandara', 'Non-Airport'],
  ['Peta Sebaran Area', 'Service Area Map'],
  ['Penguasaan Wilayah Operasional', 'Operational Territory Mastery'],
  ['Tingkat pengalaman di tiap terminal Bandara Soekarno-Hatta dan zona Jabodetabek (Pemula → Andal → Ahli → Master).', 'Experience tier across Soekarno-Hatta terminals and Greater Jakarta zones (Novice → Reliable → Expert → Master).'],
  ['Layanan 24 Jam · 14068', '24/7 Service · 14068'],
  ['Domestik', 'Domestic'],
  ['Domestik & Int\'l', 'Domestic & Int\'l'],
  ['Hub Utama', 'Main Hub'],
  ['Keluar menuju selasar kedatangan, ikuti penunjuk area antrean taksi resmi. Armada Green SM berwarna toska mudah dikenali dengan tanda atap TAKSI.', 'Exit to the arrival concourse and follow signs to the official taxi queue. Green SM turquoise EVs are easy to spot with the cyan TAKSI roof sign.'],
  ['Menuju jalur penjemputan lantai kedatangan sesuai gerbang keluar. Anda dapat memesan lewat aplikasi Green SM atau melalui petugas koordinator terminal.', 'Head to the arrival pickup lane at your exit gate. Book via the Green SM app or approach our terminal coordinator on duty.'],
  ['Ikuti jalur menuju Pick-up Zone Taksi di lantai kedatangan (Gate 1–5). Tersedia petugas bandara yang membantu mengarahkan ke armada listrik terdekat.', 'Follow signs to the Arrival Taxi Pick-up Zone (Gates 1–5). Airport staff and coordinators are available to guide you to the nearest EV.'],
  ['Statistik Bulanan (12/2025 – 11/2026)', 'Monthly Statistics (12/2025 – 11/2026)'],
  ['Rekam jejak bulanan selama 1 tahun terakhir: total trip selesai, penilaian bintang 5, efektivitas jarak berpenumpang (Eksekusi/ODO), dan peringkat GMV Bandara.', '12-month operational track record: completed trips, 5-star ratings, paid-distance efficiency (Paid/ODO), and Airport GMV rankings.'],
  ['Wawasan & Efisiensi Operasional 12 Bulan', '12-Month Operational Efficiency Insights'],
  ['Ringkasan analitik otomatis dari performa 12 bulan terakhir (12/2025 – 11/2026).', 'Automated analytics summary from the past 12 months (12/2025 – 11/2026).'],
  ['Analisis Otomatis', 'Auto Analytics'],
  ['Rata-rata / Bulan', 'Monthly Average'],
  ['Konsistensi melayani penumpang bandara tiap bulan.', 'Consistent airport passenger service every month.'],
  ['Rata-rata / Trip', 'Avg. Distance / Trip'],
  ['Karakter rute bandara jarak menengah–jauh.', 'Typical medium-to-long airport transfer profile.'],
  ['Efektivitas Jarak', 'Distance Efficiency'],
  ['Rasio km berpenumpang dibanding total ODO.', 'Ratio of paid passenger km to total odometer km.'],
  ['Ulasan Bintang 5', '5-Star Reviews'],
  ['Papan Rekor Pribadi', 'Personal Hall of Fame'],
  ['Catatan capaian tertinggi sepanjang operasional Taksi Langit.', 'Highest operational records achieved by Taksi Langit.'],
  ['Pencapaian GMV Bandara', 'Airport GMV Achievements'],
  ['Daftar prestasi bulanan, koleksi lencana interaktif, serta rekam jejak keselamatan berkendara.', 'Monthly awards, interactive badges, and road safety track record.'],
  ['🏆 Lemari Trofi · GMV Bandara Soekarno-Hatta', '🏆 Trophy Room · Soekarno-Hatta Airport GMV'],
  ['Ketuk salah satu lencana untuk melihat detail syarat dan pencapaiannya.', 'Tap any badge to view its requirements and achievement details.'],

  // Modals (Poster & QR)
  ['Pilih Gaya Poster:', 'Choose Poster Style:'],
  ['Malam Neon HUD', 'Night Neon HUD'],
  ['Langit Biru Siang', 'Blue Sky Day'],
  ['Emas Juara VIP', 'Champion Gold VIP'],
  ['Minimalis Bersih', 'Clean Minimal'],
  ['📤 Bagikan Energi Bersih (Gambar 9:16)', '📤 Share Clean Energy (9:16 Image)'],
  ['⬇️ Unduh PNG', '⬇️ Download PNG'],
  ['📋 Salin Teks & Link', '📋 Copy Caption & Link'],
  ['📱 Kartu QR Digital Kabin', '📱 Digital Cabin QR Card'],
  ['Pilih Gaya Kartu QR:', 'Choose QR Card Style:'],
  ['Cerah Cetak A5/A6', 'Bright Print A5/A6'],
  ['Neon Malam Kabin', 'Night Cabin Neon'],
  ['📤 Bagikan Kartu QR', '📤 Share QR Card'],
  ['⬇️ Unduh PNG (Siap Cetak)', '⬇️ Download Print PNG'],
  ['🖨️ Cetak Kartu', '🖨️ Print Card']
]);

// Regex-based dynamic sentence/phrase translators (compiled safely via RegExp)
const REGEX_RULES = [
  [
    "Hanya dari 1 unit taksi listrik Green SM:\\s*±([\\d,]+)\\s*ton CO₂ dihemat\\s*·\\s*([\\d.]+)\\s*pohon setara",
    "From just 1 Green SM EV taxi: ±$1 tons CO₂ saved · $2 trees eq."
  ],
  [
    "Terakhir diperbarui:\\s*(.+?)\\s*·\\s*Taksi Langit Bandara Soekarno-Hatta(?:\\s*·\\s*Versi\\s*(\\S+))?",
    "Last updated: $1 · Taksi Langit · Soekarno-Hatta Airport · Version $2"
  ],
  [
    "Sedang Libur Cuti \\(s\\.d\\.\\s*([^)]+)\\)",
    "On Scheduled Leave (until $1)"
  ],
  [
    "±([\\d.]+)\\s*kg CO₂ tidak dilepas",
    "±$1 kg CO₂ avoided"
  ],
  [
    "Setara\\s+([\\d.]+)\\s+tangki penuh",
    "Equal to $1 full fuel tanks"
  ],
  [
    "bensin mobil konvensional yang tidak terbakar\\.",
    "of petrol never burned."
  ],
  [
    "Setara\\s+([\\d.]+)×\\s+pulang-pergi Jakarta–Surabaya",
    "Equal to $1× Jakarta–Surabaya round trips"
  ],
  [
    "nol emisi knalpot\\.",
    "with zero tailpipe emissions."
  ],
  [
    "Menuju\\s+(.+?)\\s*\\((\\d+)\\s*ton CO₂\\)",
    "Toward $1 ($2 tons CO₂)"
  ],
  [
    "Tier Aktif:\\s*(.+)",
    "Active Tier: $1"
  ],
  [
    "Estimasi normal",
    "Normal est."
  ],
  [
    "Hemat ±([\\d,.]+)\\s*kg CO₂",
    "Saves ±$1 kg CO₂"
  ],
  [
    "Hemat ±([\\d,.]+)\\s*liter BBM",
    "Saves ±$1 L fuel"
  ],
  [
    "Efek Kolektif:\\s*Jika 100 penumpang memilih rute ini dengan EV, total hemat",
    "Collective Impact: If 100 riders take this EV route, total savings reach"
  ],
  [
    "\\(setara\\s+([\\d.]+)\\s+pohon\\)",
    "(equal to $1 trees)"
  ],
  [
    "Puncak:\\s*([\\d.]+)\\s*kg CO₂",
    "Peak: $1 kg CO₂"
  ],
  [
    "Total\\s+([\\d.]+)\\s*XP\\s*·\\s*([\\d.]+)\\s*XP lagi ke Lv\\.(\\d+)",
    "Total $1 XP · $2 XP to Lv.$3"
  ],
  [
    "(\\d+)\\s*Pencapaian GMV Bandara",
    "$1 Airport GMV Awards"
  ],
  [
    "(\\d+)×\\s*Juara 1",
    "$1× 1st Place"
  ],
  [
    "Juara\\s+1",
    "1st Place"
  ],
  [
    "Juara\\s+2",
    "2nd Place"
  ],
  [
    "Juara\\s+3",
    "3rd Place"
  ],
  [
    "Peringkat\\s+4",
    "4th Place"
  ],
  [
    "(\\d+)%\\s*Tercapai",
    "$1% Reached"
  ],
  [
    "(\\d+)\\s*Artikel",
    "$1 Articles"
  ],
  [
    "(\\d+)\\s*mnt baca",
    "$1 min read"
  ],
  [
    "Skor:\\s*(\\d+)/(\\d+)",
    "Score: $1/$2"
  ],
  [
    "Pertanyaan\\s+(\\d+)\\s+dari\\s+(\\d+)",
    "Question $1 of $2"
  ],
  [
    "Terjawab:\\s*(\\d+)/(\\d+)",
    "Answered: $1/$2"
  ],
  [
    "(\\d+)\\s*/\\s*(\\d+)\\s*Benar",
    "$1 / $2 Correct"
  ],
  [
    "(\\d+)/(\\d+)\\s*Siap Jalan",
    "$1/$2 Ready to Drive"
  ],
  [
    "Jarak Aman\\s*\\((\\d+)\\s*dtk\\)",
    "Safe Gap ($1s)"
  ],
  [
    "Setara ±([\\d,]+)× panjang mobil VF e34",
    "Equal to ±$1× VF e34 car lengths"
  ],
  [
    "🟡 Jarak Reaksi:",
    "🟡 Reaction Distance:"
  ],
  [
    "🔴 Jarak Pengereman:",
    "🔴 Braking Distance:"
  ],
  [
    "Estimasi aktual di (\\d+)%",
    "Estimated range at $1%"
  ],
  [
    "Untuk jarak ~(\\d+) km",
    "For ~$1 km distance"
  ],
  [
    "(\\d+)\\s*hari\\s*\\(Libur\\s*(\\d+)\\s*hari\\)",
    "$1 days ($2 days off)"
  ],
  [
    "(\\d+)\\s*bulan",
    "$1 months"
  ],
  [
    "(\\d+)\\s*hari",
    "$1 days"
  ],
  [
    "(\\d+)\\s*pohon",
    "$1 trees"
  ],
  [
    "(\\d+)\\s*liter",
    "$1 liters"
  ],
  [
    "km berpenumpang",
    "paid km"
  ],
  [
    "(\\d+)\\s*dari\\s*([\\d.]+)\\s*trip memberi ulasan 5★\\.",
    "$1 of $2 trips rated 5★."
  ],
  [
    "Bulan\\s+([^\\s·]+)",
    "Month $1"
  ],
  [
    "Periode:\\s*",
    "Period: "
  ],
  [
    "Bandara Soekarno-Hatta",
    "Soekarno-Hatta Airport"
  ],
  [
    "24 Jam",
    "24 Hours"
  ],
  [
    "Cara baca:",
    "Pronunciation:"
  ],
  [
    "Inti Praktik:",
    "Key Takeaway:"
  ],
  [
    "Tips Cepat:",
    "Quick Tip:"
  ],
  [
    "Catatan:",
    "Note:"
  ],
  [
    "Strategi:",
    "Strategy:"
  ],
  [
    "Semua \\((\\d+)\\)",
    "All ($1)"
  ],
  [
    "Bulanan \\((\\d+)\\)",
    "Monthly ($1)"
  ],
  [
    "Program Khusus \\((\\d+)\\)",
    "Special Programs ($1)"
  ],
  [
    "Program Khusus:",
    "Special Program:"
  ],
  [
    "Bukan bagian dari peringkat Top Driver GMV Bandara bulanan\\.",
    "Separate from monthly Airport GMV Top Driver rankings."
  ],
  [
    "Tidak ada pencapaian tercantum",
    "No award listed"
  ],
  [
    "Mulai periode timeline",
    "Timeline start"
  ],
  [
    "Tampilkan Lebih Banyak",
    "Show More"
  ],
  [
    "Tampilkan Lebih Sedikit",
    "Show Less"
  ],
  [
    "(\\d+)\\s*aktivitas",
    "$1 activities"
  ],
  [
    "(\\d+)\\s*hari aktif",
    "$1 active days"
  ],
  [
    "Pemula",
    "Novice"
  ],
  [
    "Waspada",
    "Alert"
  ],
  [
    "Andal",
    "Reliable"
  ],
  [
    "Ahli",
    "Expert"
  ],
  [
    "Tangguh",
    "Resilient"
  ],
  [
    "Bintang Keselamatan",
    "Safety Star"
  ]
].map(([p, r]) => [new RegExp(p, 'gi'), r]);

// Full English translations for long narrative datasets (Articles, Quiz, Waves, Troubleshoot)
export const EN_ARTICLE_MAP = {
  'defensive-driving-3detik': {
    title: 'Defensive Driving: The 3-Second Rule, 12-Second Scan & Hazard Anticipation',
    summary: 'Defensive driving goes beyond obeying signs—it means reading hazards early so every maneuver stays calm without sudden braking.',
    intro: 'Most highway and city incidents stem from tailgating and delayed reactions. Defensive driving keeps you one step ahead of other road users.',
    points: [
      { h: '3-Second Following Distance', t: 'Pick a fixed roadside landmark. After the vehicle ahead passes it, count slowly "one-thousand-one, one-thousand-two, one-thousand-three" before your bumper crosses it. Increase to 4–5 seconds in rain or at night.' },
      { h: '12–15 Second Forward Scan', t: 'Look far ahead rather than staring at the bumper directly in front of you to spot brake-light chains, lane merges, or slow vehicles early.' },
      { h: 'Mirror Check Every 5–8 Seconds', t: 'Regularly scan rear and side mirrors to maintain a 360° mental map of surrounding traffic before any lane change.' },
      { h: 'Maintain an Escape Route', t: 'Avoid lingering boxed-in between large trucks or buses. Always keep space to maneuver if traffic stops abruptly.' }
    ],
    tip: 'Key Takeaway: Smoother braking and acceleration deliver both higher safety and a far more comfortable airport ride.'
  },
  'blind-spot-tol-soetta': {
    title: 'Mastering Blind Spots, Safe Lane Changes & Soetta Airport Toll Discipline',
    summary: 'Practical techniques to eliminate blind spots, share lanes safely with heavy trucks, and keep smooth discipline on airport toll roads.',
    intro: 'The Prof. Dr. Ir. Soedijatmo Airport Toll Road and Terminal 1–3 ramps feature fast-merging traffic, airport buses, and logistics trucks.',
    points: [
      { h: 'Follow MSSM (Mirror – Signal – Shoulder – Maneuver)', t: 'Check mirrors, signal at least 3 seconds early, perform a quick shoulder check to clear your blind spot, then glide smoothly into the lane.' },
      { h: 'Respect Truck & Bus Blind Spots', t: 'If you cannot see the truck driver in their side mirror, they cannot see you. Never linger beside heavy vehicles.' },
      { h: 'Right-Lane & Shoulder Discipline', t: 'Use the right lane strictly for overtaking, then return to the middle/left lane. Keep the emergency shoulder clear at all times.' },
      { h: 'Smooth Toll & Terminal Merging', t: 'Slow down progressively before toll gates and terminal forks, using courteous zipper merging.' }
    ],
    tip: 'Key Takeaway: A turn signal communicates intent—always ensure space is clear before moving over.'
  },
  'hujan-deras-aquaplaning': {
    title: 'Safe Driving in Heavy Rain, Aquaplaning & Low Visibility',
    summary: 'How to prevent tires from hydroplaning, proper headlight rules in rain, and safe water-depth limits.',
    intro: 'Greater Jakarta tropical downpours can double braking distances within minutes. Calm speed reduction is your strongest defense.',
    points: [
      { h: 'Prevent Aquaplaning', t: 'Standing water can lift tires off the asphalt above 60–70 km/h. Reduce speed smoothly and avoid deep puddles along lane edges.' },
      { h: 'If Tires Lose Grip on Water', t: 'Stay calm: do not slam the brakes or jerk the steering wheel. Ease off the accelerator gently and hold the wheel straight until traction returns.' },
      { h: 'Never Drive with Hazard Lights On in Rain', t: 'Hazard lights disable turn signals and confuse drivers behind you. Use low-beam headlights and rear fog lights when visibility drops.' },
      { h: 'Check Wipers, Defogger & Tire Tread', t: 'Healthy wiper blades, anti-fog AC settings, and deep tire grooves are essential during storms.' }
    ],
    tip: 'Key Takeaway: Hazard lights are only for stationary emergencies or sudden stopped traffic ahead.'
  },
  'bijak-di-jalan-emosi': {
    title: 'Road Etiquette: Emotional Control, Anti-Road Rage & Sharing the Road',
    summary: 'Roads are shared spaces. True driver professionalism is measured by calmness in heavy traffic.',
    intro: 'Jakarta rush-hour congestion can test anyone\'s patience, but anger behind the wheel risks lives, passengers, and your career.',
    points: [
      { h: 'The 4-Second Pause Rule', t: 'If cut off or honked at aggressively, take a 4-second breath, relax your grip, and let them pass. Yielding 3 seconds beats any collision.' },
      { h: 'Protect Vulnerable Road Users', t: 'Always yield to pedestrians at terminal walkways and zebra crossings, and give cyclists and motorbikes generous side clearance.' },
      { h: 'Courteous Horn Use', t: 'Use brief horn taps strictly as a safety warning, never out of frustration.' },
      { h: 'Empathy for Airport Passengers', t: 'Arriving travelers are often jet-lagged or on tight schedules; your calm driving creates immediate trust.' }
    ],
    tip: 'Key Takeaway: There are no race winners on public roads—the real victory is arriving safely and calmly.'
  },
  'manajemen-kelelahan-microsleep': {
    title: 'Fatigue Management & Preventing Microsleep for Airport Drivers',
    summary: 'Spotting early microsleep warning signs and aligning rest breaks with EV charging sessions.',
    intro: 'Microsleep lasts 1–10 seconds without awareness. At 80 km/h, a 3-second lapse carries your car 66 meters uncontrolled.',
    points: [
      { h: 'Spot the 5 Early Fatigue Signals', t: 'Frequent yawning, heavy eyelids, blurred focus, forgetting the last few hundred meters, or drifting toward lane lines.' },
      { h: 'Turn EV Charging into Recovery Time', t: 'Use DC charging stops to stretch, hydrate, and take a 15–20 minute power nap instead of staring at a phone screen.' },
      { h: 'Never Rely Only on Coffee or Open Windows', t: 'Caffeine and loud music only mask fatigue briefly. A safe parked rest is the only real cure.' },
      { h: 'Pre-Shift Sleep & Hydration', t: 'Prioritize quality sleep before shifts, avoid heavy meals right before long highway drives, and keep the cabin cool.' }
    ],
    tip: 'Key Takeaway: Pausing 15 minutes to rest is always better than pushing through drowsiness.'
  },
  'keselamatan-ev-vfe34': {
    title: 'EV-Specific Safety (VinFast VF e34): Instant Torque, Regen Braking & Water',
    summary: 'Electric vehicles behave differently from petrol cars. Mastering instant torque, silent motion, and battery care elevates safety.',
    intro: 'The VinFast VF e34 delivers instant torque and whisper-quiet operation. Adapting your driving technique maximizes both safety and range.',
    points: [
      { h: 'Smooth Progressive Acceleration', t: 'EV motors deliver full torque immediately. Feather the pedal smoothly—especially on wet roads—to prevent wheelspin and keep passengers comfortable.' },
      { h: 'Use Regenerative Braking Wisely', t: 'Lift off the pedal early before toll gates or lights so regen braking slows the car smoothly while returning energy to the battery.' },
      { h: 'Extra Care Around Pedestrians', t: 'Because EVs are nearly silent at low speeds, pedestrians in terminal pickup zones may not hear you approaching. Drive under 20 km/h and stay alert.' },
      { h: 'Tire Pressure & Flood Limits', t: 'Maintain recommended tire pressure (33–36 PSI) for EV weight, and avoid deep floodwater above half-wheel height.' }
    ],
    tip: 'Key Takeaway: Plan charging before battery drops below 20% so unexpected traffic never creates range stress.'
  },
  'profesionalisme-mitra-greensm': {
    title: 'Green SM Driver Professionalism: From Airport Terminal to Drop-Off',
    summary: 'Safety and hospitality go hand in hand—the daily standards behind a consistent 5.0 ★ rating.',
    intro: 'Operating at Soekarno-Hatta Airport makes you the first impression of Jakarta for many travelers. Excellence lives in the details.',
    points: [
      { h: 'Sharp Appearance & Spotless Cabin', t: 'Wear the turquoise Green SM uniform neatly, keep the cabin fresh and odor-free, check all seatbelts, and maintain comfortable AC.' },
      { h: '3S Greeting & Transparent Route Confirmation', t: 'Greet warmly, assist with luggage carefully, and confirm destination and toll route preferences upfront.' },
      { h: 'Zero Distraction Driving', t: 'Keep your phone securely mounted for navigation only—never text or handle your phone while moving.' },
      { h: 'Privacy & Belongings Check', t: 'Respect passenger privacy and always check the back seat and trunk at drop-off so no phone, passport, or bag is left behind.' }
    ],
    tip: 'Key Takeaway: A 5.0 ★ rating is earned through smooth driving, a clean cabin, honesty, and genuine respect.'
  },
  'tanggap-darurat-jalan-raya': {
    title: 'Roadside Emergency Response & Incident Protocol',
    summary: 'Structured steps when facing a flat tire, technical issue, severe weather, or highway incident.',
    intro: 'Preparedness turns panic into calm, protective action for both you and your passengers.',
    points: [
      { h: '1. Pull Over Safely & Activate Hazard Lights', t: 'Signal left, switch on hazard lights, and guide the car smoothly to the far-left shoulder away from active lanes.' },
      { h: '2. Evacuate Passengers to Safety', t: 'Have passengers exit from the left side (away from traffic) and wait behind the guardrail on toll roads.' },
      { h: '3. Place the Warning Triangle', t: 'Set the reflective triangle 30–50 meters behind the vehicle so oncoming traffic has ample time to react.' },
      { h: '4. Contact Official Support Calmly', t: 'Call Green SM (14068), Jasa Marga Toll (14080), or emergency services (110 / 118) and assist passengers with a replacement unit if needed.' }
    ],
    tip: 'Key Takeaway: Always verify your warning triangle, flashlight, basic first-aid kit, and active e-Toll card before every shift.'
  },
  'berkendara-malam-tol-bandara': {
    title: 'Night & Early-Morning Driving Guide on Soekarno-Hatta Airport Toll Roads',
    summary: 'Strategies for the 01:00–04:00 WIB window, glare management, and spotting slow cargo trucks.',
    intro: 'Airport transfers run 24/7. Early-morning departures require sharper focus as visibility narrows and drowsy drivers increase.',
    points: [
      { h: 'Use High & Low Beams Responsibly', t: 'Switch to low beams whenever following or approaching another car, and keep the windshield clean inside and out.' },
      { h: 'Watch for Slow Logistics Trucks', t: 'Between midnight and 05:00 WIB, watch for slow trucks in left/middle lanes with dim tail lights by scanning far ahead for reflectors.' },
      { h: 'Moderate Speed Approaching Terminals', t: 'Even on open roads, respect the 60–80 km/h airport toll limits to stay ready for toll queues or terminal merges.' },
      { h: 'Dim Dashboard Screens Against Glare', t: 'Use night mode on navigation displays and glance toward the left lane edge if blinded by oncoming headlights.' }
    ],
    tip: 'Key Takeaway: At night, never drive faster than the distance you can safely stop within your headlight reach.'
  },
  'etika-muatan-sabuk-penumpang': {
    title: 'Passenger Safety, Rear Seatbelts & Airport Luggage Loading',
    summary: 'Why rear seatbelts matter just as much as front ones, and how balanced luggage keeps an EV stable.',
    intro: 'Safety extends to every seat in the cabin and every suitcase in the trunk.',
    points: [
      { h: 'Polite Seatbelt Reminder for All Seats', t: 'At 60–80 km/h, unbuckled rear passengers face serious injury during sudden stops. Give a courteous reminder before moving.' },
      { h: 'Load Heavy Suitcases Low & Forward', t: 'Place heaviest bags at the bottom of the trunk against the rear seatback to preserve balanced EV handling.' },
      { h: 'Secure Loose Cabin Items', t: 'Keep heavy metal bottles or hard objects off the dashboard or parcel shelf.' },
      { h: 'Safe Curbside Exit Only', t: 'Come to a full stop in Park (P) and check mirrors for motorbikes before passengers open the left-side door.' }
    ],
    tip: 'Key Takeaway: Small habits like seatbelt reminders and curbside luggage help leave a lasting 5-star impression.'
  }
};

export const EN_QUIZ = [
  {
    q: 'During heavy rain on the Airport Toll Road with reduced visibility, which lights should you use while driving straight?',
    opts: [
      'Hazard lights flashing continuously to stay visible',
      'Low-beam headlights (and rear fog light if needed), without hazard lights',
      'High-beam headlights continuously for maximum brightness'
    ],
    exp: 'Driving with hazard lights on confuses drivers behind you and disables turn signals. Use low-beam headlights instead.'
  },
  {
    q: 'If your tires suddenly begin aquaplaning over standing water, what is the safest immediate response?',
    opts: [
      'Slam the brakes hard and steer sharply to the left',
      'Ease off the accelerator smoothly and hold the steering wheel straight until grip returns',
      'Accelerate harder to cross the puddle faster'
    ],
    exp: 'Hard braking or sudden steering during aquaplaning can cause a spin. Lift off gently and keep the wheel steady.'
  },
  {
    q: 'What is the minimum safe following distance on dry asphalt according to Defensive Driving principles?',
    opts: [
      '1 second behind the car ahead',
      'At least 3 seconds (and 4–5 seconds in rain or at night)',
      'Half a car length so others cannot cut in'
    ],
    exp: 'The 3-second rule gives enough buffer for human reaction time (~1s) plus safe braking distance.'
  },
  {
    q: 'Why must VinFast VF e34 electric taxi drivers stay extra alert at low speeds in terminal pickup zones?',
    opts: [
      'The electric motor is nearly silent, so pedestrians may not hear the car approaching',
      'Electric vehicles do not have parking brakes',
      'Turn signals do not work at low speeds'
    ],
    exp: 'EV silence enhances cabin comfort, but requires extra caution and slow speeds around pedestrians.'
  },
  {
    q: 'If a vehicle breaks down on a toll road shoulder, where should passengers wait safely?',
    opts: [
      'Stay seated inside the car waiting for a tow truck',
      'Stand directly behind the car to wave at oncoming traffic',
      'Exit from the left side (away from traffic) and wait behind the guardrail after placing the warning triangle'
    ],
    exp: 'Toll shoulders carry high rear-end risk. Evacuating via the left door behind the guardrail is standard safety protocol.'
  }
];

function translateTextValue(str) {
  if (!str || !str.trim()) return str;
  const trimmed = str.trim();
  const lead = str.slice(0, str.indexOf(trimmed));
  const trail = str.slice(str.indexOf(trimmed) + trimmed.length);

  if (EXACT_MAP.has(trimmed)) {
    return lead + EXACT_MAP.get(trimmed) + trail;
  }

  let out = trimmed;
  for (const [rx, rep] of REGEX_RULES) {
    out = out.replace(rx, rep);
  }
  return lead + out + trail;
}

export function applyEnglishDomTranslation(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let n;
  while ((n = walker.nextNode())) {
    const p = n.parentElement;
    if (!p) continue;
    const tag = p.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE') continue;
    // Do not alter English phrases inside the Airport English Phrasebook
    if (p.classList && (p.classList.contains('phrase-en') || p.classList.contains('phrase-pron'))) continue;
    nodes.push(n);
  }

  nodes.forEach((node) => {
    const next = translateTextValue(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
  });

  // Translate common attributes (placeholder, title)
  root.querySelectorAll('[placeholder]').forEach((el) => {
    const ph = el.getAttribute('placeholder') || '';
    if (ph.includes('Cari')) {
      el.setAttribute('placeholder', ph.replace(/Cari.*/i, 'Search routes, terminals, or notes...'));
    }
  });
}

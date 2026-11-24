# Pedoman Video Taksi Langit

Semua video animasi Taksi Langit dibuat dari kit ini supaya tampilannya selalu sama.
**Aturan utama: jangan menggambar ulang, jangan mengetik ulang angka.** Pakai token, aset, adegan, dan data yang sudah ada.

## Isi kit

| File | Isi | Siapa yang mengubah |
|---|---|---|
| `tokens.js` | Warna, huruf, ukuran teks, zona aman, gerak, cahaya per lokasi, seragam driver | Hanya jika merek berubah |
| `core.js` | Easing, teks keterangan, label kuning, pemeriksa zona aman | Jarang |
| `assets.js` | VF e34, driver, penumpang, pesawat, Terminal 3, Kalayang, menara ATC, papan antrean, rambu, SPKLU, logo | Saat menambah atau memperbaiki gambar |
| `scenes.js` | Pustaka adegan (`mendarat`, `pengendapan`, `keTerminal`, `kedatangan`, `tol`, `rekamJejak`, `spklu`) dan daftar kartu angka | Saat menambah adegan |
| `data.js` | Angka nyata dari situs. **Dibuat otomatis**, jangan diedit | `tools/sync-video-data.cjs` |
| `videos/*.json` | Naskah tiap video: urutan adegan + teks | Setiap video baru |
| `player.html` | Pemutar, editor teks, dan perekam untuk semua video | Jarang |

## Membuat video baru

1. Salin `videos/sehari-driver.json` menjadi `videos/<nama-video>.json` dan ubah `id`.
2. Susun `adegan` dari pustaka. Isi teksnya. Angka **selalu** lewat placeholder, misalnya `{queueMin}`, `{trips}`, `{co2Ton}`.
3. Buka `/video-kit/player.html?v=<nama-video>` untuk melihat hasilnya.
4. Perbarui data dan render:
   ```
   node tools/sync-video-data.cjs
   node tools/render-video.cjs <nama-video>
   ```
   Hasil: `video-kit/contoh/<nama-video>.mp4` dan `<nama-video>-cuplikan.jpg`. Lihat cuplikannya sebelum mengunggah.
5. Commit naskah JSON (dan MP4 jika ingin disimpan).

Alat render **gagal** jika data usang, jenis adegan tidak dikenal, durasi adegan di bawah minimum, atau ada teks keterangan di luar zona aman. Alat itu juga **memperingatkan** jika naskah berisi angka yang diketik manual.

## Merek

| Peran | Nilai |
|---|---|
| Cyan utama (bodi mobil, aksen) | `#2DCCD3` |
| Kuning (label, tombol, logo) | `#FFCE00` |
| Teks di atas cyan | `#06323A` |
| Teks di atas kuning | `#1B1500` |
| Latar logo | `#0B1F29` |

Warna lain hanya boleh dari `tokens.js`. Jangan menulis kode warna langsung di naskah atau adegan baru.

Situs (`icon.svg`, `og-banner`, `styles.css`, halaman statis, admin) memakai dua warna merek yang sama sejak v78.

## Format

- 1080×1920 (9:16), 30 fps, 15–30 detik.
- **Zona aman teks keterangan:** atas 140 px, bawah 320 px, kiri 60 px, kanan 120 px. Area bawah dan kanan tertutup tombol dan caption TikTok/Reels/Shorts. Teks keterangan otomatis dipusatkan di tengah zona aman (x = 510), bukan di tengah kanvas.
- Tulisan yang menjadi bagian gambar (rambu, papan antrean, bodi mobil) boleh di mana saja.

## Struktur

1. **Pembuka ≤ 3,6 detik**: label kuning + judul dua baris (putih, lalu cyan).
2. **Cerita**: lokasi nyata, urut sesuai alur kerja.
3. **Angka nyata**: adegan `rekamJejak`, maksimal 4 kartu.
4. **Penutup**: adegan `spklu` (logo, TAKSI LANGIT, ajakan, alamat situs, keterangan bukan akun resmi).

## Tipografi

| Elemen | Ukuran | Warna |
|---|---|---|
| Label | 34 px, kotak kuning | `#1B1500` |
| Judul | 80–96 px | putih; baris kedua cyan terang |
| Subjudul | 52 px | cyan terang |
| Catatan | 36 px | `#CFE6EC` |
| Angka kartu | 100 px | putih |

Maksimal sekitar 5 kata per baris. Teks yang terlalu panjang otomatis dikecilkan agar muat dalam 840 px. Jika teks jadi terlalu kecil, pendekkan kalimatnya.

## Gerak

- Teks muncul naik 50 px dalam 0,5 detik (ease-out).
- Perpindahan adegan: memudar 0,35 detik, adegan bertumpuk 0,2 detik.
- Kamera membesar perlahan, maksimal 5% per adegan.
- Efek film (butiran + vinyet) selalu aktif.

## Kota Taksi Langit (lokasi tetap)

Semua cerita terjadi di **satu dunia**. Setiap tempat punya kode, satu gambar baku, dan cahaya tetap di `kota.js`. Peta & lembar referensi: `kota.html` → `kota/peta-kota.png`, `kota/lembar-referensi-lokasi.jpg` (render ulang: `node tools/snap-kota.cjs`).

| Kode | Lokasi | Cahaya | Dipakai adegan |
|---|---|---|---|
| LOK-01 | Landasan & Menara ATC Soekarno-Hatta | subuh | `mendarat` |
| LOK-02 | Pengendapan Taksi Bandara | subuh | `pengendapan` |
| LOK-03 | Jalan Akses Terminal 3 (Kalayang, atap T3) | pagi | `keTerminal` |
| LOK-04 | Kurb Kedatangan Terminal 3 | pagi | `kedatangan` |
| LOK-05 | Tol Bandara menuju Jakarta | siang | `tol` |
| LOK-06 | Cakrawala Jakarta saat senja | senja | `rekamJejak` |
| LOK-07 | SPKLU | malam | `spklu` |
| LOK-08 | Kurb Kedatangan Terminal 1 & 2 (paviliun joglo) | pagi | `kedatangan` (lokasi: LOK-08) |
| LOK-09 | Pusat Kota Jakarta (Monas dari dekat, Medan Merdeka) | siang | belum dipakai adegan |
| LOK-10 | Fasilitas Pengendapan: kantin, musala, kamar mandi, cuci mobil (panorama 2160 px) | siang | `istirahat` |
| LOK-11 | Rumah Driver | malam | `pulang` |
| LOK-12 | Perkantoran Sudirman–SCBD (lobi drop-off) | siang | `antarKota` |
| PETA | Peta Hidup (tampak atas, semua lokasi) | berganti sesuai jam | `petaHidup` |

Aturan:
- **Adegan tidak boleh menggambar latar sendiri.** Panggil `TLV.kota.gambar(kode, t, { x })`, lalu tambahkan tokoh, kendaraan, dan teks. Properti `lokasi` di setiap adegan wajib diisi.
- **Kamera hanya menggeser panggung** (`x`). Lapisan dekat bergerak penuh, lapisan jauh lebih lambat (paralaks). Kecepatan baku: jalan akses 600 px/detik, tol 900 px/detik.
- **Posisi benda tetap** ada di `titik` tiap lokasi (papan antrean, rambu, gantry, pengisi daya, tempat parkir, tempat driver berdiri). Pakai titik itu, jangan angka baru.
- **Hanya ada satu Jakarta**: `kota.jakarta()` dengan Monas (putih marmer, api emas) sebagai penanda kota. Jangan membuat cakrawala acak lain.
- **Menara ATC** selalu bentuk yang sama: besar di LOK-01, kecil di kanan jauh LOK-02.
- **Terminal 1 & 2 berbeda dari Terminal 3**: T1/T2 = paviliun beratap joglo genteng terakota dan tiang kayu (LOK-08); T3 = atap gelombang dan dinding kaca (LOK-03, LOK-04). Jangan tertukar.
- **Monas** muncul kecil di cakrawala (LOK-03, 05, 06, 07) dan besar di LOK-09. Di LOK-09 cakrawala digambar tanpa Monas agar tidak dobel.
- **Lokasi baru**: tambahkan ke `kota.lokasi` dengan kode berikutnya, titiknya di peta (`kota.peta.tempat`), lalu render ulang peta & lembar referensi (`node tools/snap-kota.cjs`). Lokasi yang masih di `kota.rencana` tidak boleh dipakai sebelum digambar.

## Peta Hidup (banyak driver)

`petahidup.js` mensimulasikan **36 driver** sepanjang 24 jam di peta yang **sama dengan peta zona situs** (koordinat 640×425). Peta Kota (`kota/peta-kota.png`) juga digambar dari sini, jadi hanya ada satu peta.

- **Siklus driver:** rumah → pengendapan (antre) → dipanggil ke T1/T2/T3 → jemput → antar → kembali antre; atau mampir SPKLU bila baterai < 35%; atau pulang ke rumah setelah shift (shift pagi pulang malam, shift malam pulang pagi).
- **Selama antre:** kantin (jam makan), musala (waktu salat Jakarta), kamar mandi, cuci mobil. Fasilitasnya ada di peta dan di LOK-10, dengan urutan yang sama.
- **Data nyata:**
  - tujuan antar diberi bobot dari `TLV.tujuan` (hari dengan perjalanan bandara → area, dari situs);
  - laju panggilan disetel agar **median antre ≈ 89 menit** (simulasi: 92 menit, p25 65, p75 137).
- **Hasil selalu sama** karena acaknya ber-seed. Yang direkam adalah hari ke-2 simulasi, saat keadaan sudah stabil.
- **Driver:** setiap driver punya ciri tetap (kulit, rambut, kacamata, tinggi) dan kode unit fiktif. **Driver 0 = tokoh utama** (Pak Langit, CG 10350). Gambar driver tampak samping dengan `TLV.ph.kru(nomor, …)` supaya orang yang sama selalu terlihat sama.
- **Kamera Peta Hidup** di naskah: `jam: ["05.00","10.00"]`, `kamera: { dari: {cx,cy,skala}, ke: {…} }`. Skala 2,1 = seluruh kota; 14–30 = pengendapan dari dekat.
- **Penghitung** (Antre, Istirahat, Ke terminal, Antar, Kembali, Isi daya, Pulang) dihitung langsung dari simulasi, bukan diketik.

## Gaya ilustrasi (gambar AI + lapisan gerak)

Untuk cerita bergaya kartun/webtoon, gambar dibuat oleh pembuat gambar AI (Gemini) dan **semua teks ditambahkan oleh Video Kit**.

- **Naskah** punya bagian `ilustrasi`: `gaya`, `karakter`, `lokasi` (mengacu ke lokasi Kota Taksi Langit), dan `gambar` (nomor → lokasi + isi adegan). `node tools/ilustrasi.cjs <video>` membuat `posting/<video>-prompt-gemini.md` (lembar karakter dulu, lalu satu prompt per gambar) dan melaporkan gambar mana yang sudah ada.
- **Gambar** disimpan di `video-kit/aset/<video>/<nomor>.png|jpg|webp`. Gambar yang belum ada tampil sebagai kotak keterangan, sehingga pratinjau bisa dirender kapan saja.
- **Adegan `ilustrasi`:**
  - `gambar` satu nomor, atau `[kiri, kanan]` untuk layar terbelah;
  - `kb` untuk Ken Burns;
  - `label` (stiker nama, otomatis dijepit ke zona aman);
  - `centang` (`frasa: [n…]` = frasa situs nomor n, atau `teks: […]`);
  - `kartu` (atas / = / pita merah besar, latar diburamkan);
  - `sorot` (kata-kata yang dibuat kuning).
- **Teks per kata** diambil dari VO: `voiceover.cjs` mentranskripsi ulang tiap klip (Scribe) untuk waktu per kata (cache `.kata.json`), sehingga kata muncul tepat saat diucapkan, maksimal 3 kata per baris.
- **Tokoh tetap:** Pak Langit (tokoh utama) dan **Mas Bimo** (driver rival fiktif, seragam sama). Turis dan tokoh lain fiktif. Tidak ada logo merek di gambar.

## Karakter & unit

- **Mobil:** VinFast VF e34 tampak samping, cyan `#2DCCD3`, lis bawah hitam, lampu atap **TAKSI** cyan dengan lampu putar oranye. Tulisan pintu, hotline, dan kode unit dari `unit` di naskah (bawaan: GREEN SM · 14068 · CG 10350).
- **Driver:** seragam cyan dengan kerah putih, celana gelap, tanda nama putih.
- **Ukuran:** tinggi orang ≈ 1,07 × tinggi mobil pada skala yang sama.
- Orang yang berdiri di trotoar digambar **sebelum** mobil, supaya tampak di belakangnya.

## Larangan

- Tidak memakai logo resmi Green SM, VinFast, atau bandara. Nama boleh sebagai teks biasa.
- Tidak memakai angka karangan. Semua angka dari `data.js`.
- Notifikasi ponsel adalah tampilan generik, bukan tiruan aplikasi resmi.
- Keterangan "bukan akun resmi Green SM" wajib ada di setiap video.

## Voice over

Satu suara untuk semua video: **tiruan suara pemilik akun** (ElevenLabs Instant Voice Clone, minimal paket Starter agar boleh dipakai komersial).

- **Suara & setelan** ada di `suara.json`: `voiceId`, model `eleven_multilingual_v2`, stability 0,4, similarity 0,8, style 0,35 (hangat dan santai). Jangan diubah per video. `eleven_v3` lebih ekspresif tapi salah ucap istilah bandara saat diuji.
- **Contoh VO saja:** `node tools/voiceover.cjs <video> --ekspor` → `video-kit/contoh/<video>-vo.mp3` (waktunya sama persis dengan video).
- **API key** tersimpan di pengaturan lingkungan (Network secrets untuk `api.elevenlabs.io`, header `xi-api-key`, tanpa awalan). Tidak pernah ditulis di repo atau di chat.
- **Naskah VO** ditulis di field `vo` tiap adegan. Aturan menulis untuk didengar:
  - **bahasa Indonesia akrab**: sudut pandang "aku" (driver), seperti ngobrol dengan teman (udah, nggak, bantuin, ngecas, "ya", "sih", "nah"), tetap sopan; kalimat pendek;
  - sekitar 2,5 kata per detik; satu gagasan per adegan;
  - angka **selalu** lewat placeholder dan otomatis diucapkan sebagai kata. Untuk VO, pakai **angka gaya ngobrol** (dibulatkan ke bawah, jadi tetap benar):
    - `{trips|lebih}` → "tiga ribu empat ratus lebih" (subtitle: "3.400 lebih")
    - `{safeDays|bulat}` → "lima ratus", dipakai dengan "lebih dari"
    - `{queueMin|jam}` → "sejam setengah"
    - `{trips}` → angka persis, untuk kartu angka di layar
  - susun seperti cerita yang mengalir: kata sambung sehari-hari (terus, nah, akhirnya, namanya juga), istilah yang memang dipakai orang (landing, ngantre, gas, ngecas);
  - jeda bisa diatur dengan "..." (setelah dirapikan, maksimal 0,4 detik);
  - VO menegaskan teks di layar, tidak membacakannya kata per kata.
- **Teknik produksi** (otomatis di `voiceover.cjs`):
  - setiap klip dikirim bersama kalimat sebelum dan sesudahnya (`previous_text`/`next_text`) agar intonasi menyambung seperti satu cerita;
  - seed tetap (`suara.json` → `seed`) agar hasil bisa diulang;
  - *editing* dialog: hening awal/akhir dipangkas, jeda di dalam kalimat maksimal 0,4 detik (`.rapi.mp3`, tanpa memakai kredit lagi);
  - rantai olah studio (`tokens.audio.voChain`), lalu −14 LUFS.
- **Waktu:** VO masuk 0,3 detik setelah adegan mulai dan harus selesai 0,35 detik sebelum adegan berganti. `--fit` memanjangkan durasi adegan otomatis.
- **Volume akhir:** −14 LUFS, true peak −1,5 dBTP. File `.srt` (angka tetap angka) dibuat untuk diunggah sebagai subtitle.
- **Keterbukaan:** suara tiruan AI. Aktifkan label "AI-generated" saat mengunggah di TikTok/Instagram.

### Alur

```
node tools/sync-video-data.cjs                 # angka terbaru dari situs
node tools/voiceover.cjs <video> --fit         # buat VO (cache di video-kit/.audio, tidak di-commit)
node tools/render-video.cjs <video>            # video + VO + .srt, diperiksa
```

`node tools/voiceover.cjs <video> --dummy` menguji jalur audio dengan suara robot tanpa memakai kredit ElevenLabs. Hasilnya diberi nama `-UJI-suara-robot` dan tidak untuk diunggah.

### Suara yang dipakai sekarang & lisensi

- **Saat ini:** suara bawaan ElevenLabs **Chris** (model multibahasa, mengucapkan bahasa Indonesia; aksennya bisa terdengar sedikit asing). Dipilih setelah uji transkripsi ulang 5 suara: semua terbaca sempurna, tempo Chris paling pas.
- **Akun ElevenLabs masih paket gratis:** tidak berlisensi untuk konten yang dimonetisasi, dan **wajib mencantumkan ElevenLabs** (misalnya "Suara: ElevenLabs" di keterangan unggahan).
- **Rencana:** setelah naik ke paket Starter, ganti `voiceId` di `suara.json` menjadi `X8n8hOy3e8VLQnHTUcc5` (**Bram**, suara Indonesia asli dari Voice Library, sudah ditambahkan ke akun), lalu jalankan ulang `voiceover.cjs --fit` dan `render-video.cjs`.

## Efek suara & sound logo

- Semua efek suara **dibuat sendiri** dengan sintesis ffmpeg (`node tools/make-sfx.cjs` → `video-kit/sfx/`). Tidak ada lisensi pihak lain, dan hasilnya selalu sama.
- Isi pustaka: `pesawat`, `ambien`, `notif`, `ev_lewat`, `jalan`, `kerumunan`, `klik`, `gedebuk`, `whoosh`, `pop`, `isi_daya`, `sound_logo`. Puncak setiap file dinormalkan ke −3 dBFS.
- **Peta per adegan** ada di `sfx.json`: `[nama, detik sejak adegan mulai, dB, "adegan"?]`. Nilai `"adegan"` berarti diputar sampai adegan selesai lalu memudar. Adegan baru wajib punya entri di sini.
- `_transisi` (whoosh) berbunyi di setiap pergantian adegan. `_penutup` adalah **sound logo Taksi Langit**: tiga nada naik C–E–G di adegan terakhir **setiap** video. Jangan diganti per video.
- Efek suara dan musik otomatis mengecil saat VO bicara (sidechain). Hindari hening total lebih dari 0,5 detik; isi dengan suasana tipis.

## Musik

**Arahan musik latar (dipilih saat mengunggah, dari pustaka TikTok/Instagram/YouTube):**
- **Instrumental saja**, tanpa vokal (vokal bertabrakan dengan VO).
- Suasana hangat, optimis, santai. Tempo sekitar 90–105 BPM, cocok dengan ritme VO sehari-hari.
- Kata kunci pencarian: *lo-fi chill*, *acoustic morning*, *uplifting acoustic*, *city pop instrumental*, *chill travel*.
- Volume musik 10–15% di aplikasi (VO dan efek suara sudah −14 LUFS di dalam video).
- Hindari musik dengan hentakan keras di 3 detik pertama dan di bagian akhir, supaya pembuka VO dan sound logo tetap jelas.


`suara.json` → `musik`: path file musik berlisensi (opsional). Jika diisi, musik diputar berulang di −20 dB dan otomatis mengecil saat VO berbicara. Jika kosong (bawaan), tambahkan lagu dari pustaka musik TikTok/Instagram saat mengunggah. Jangan memasukkan lagu trending ke dalam file.

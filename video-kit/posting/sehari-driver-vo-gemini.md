# Naskah Voice Over untuk Gemini: "Sehari Jadi Driver Bandara"

Tujuan: suara **pria Indonesia asli**, logat sehari-hari, untuk video 9:16 sekitar 30 detik.
Angka di naskah sudah ditulis sebagai kata dan berasal dari data situs (23 Nov 2026).

## Di mana

**Google AI Studio** → https://aistudio.google.com → menu **Generate speech** (atau *Speech generation*).
Pilih mode **single speaker**. Aplikasi Gemini biasa umumnya tidak bisa mengunduh audio, jadi pakai AI Studio.

## Pilihan suara (coba 2–3, pilih yang paling cocok)

Suara pria yang santai/ramah di AI Studio, misalnya: **Achird** (friendly), **Umbriel** (easy-going), **Zubenelgenubi** (casual), **Puck** (upbeat).
Nama dan daftar suara bisa berubah; pilih yang terdengar seperti **orang Jakarta umur 30–40-an yang ramah**, bukan penyiar.

## Arahan gaya (tempel di kolom *Style instructions* / di awal teks)

```
Bacakan dalam bahasa Indonesia dengan logat Jakarta yang santai dan natural.
Suara pria usia 30-40-an, hangat dan ramah, seperti driver taksi yang cerita ke teman soal harinya.
Jangan seperti penyiar atau iklan. Tempo sedang agak cepat, intonasi naik-turun wajar.
Kata "Soetta" dibaca "so-ét-ta". "Landing" dibaca seperti bahasa Inggris. "Ngecas" dibaca "nge-cas".
Beri jeda kira-kira 1 detik di antara setiap baris bernomor, jangan bacakan nomornya.
```

## Teks yang dibacakan

Paling mudah: **satu kali generate untuk semua baris** (jeda 1 detik antarbaris). Saya yang memotongnya per adegan.
Kalau hasilnya kurang pas di satu baris, boleh generate ulang baris itu saja.

Target durasi tiap baris ada di tanda kurung (jangan ikut dibacakan); boleh selisih ±0,5 detik.

```
1. Jam lima subuh, aku udah di Soetta. Pesawat pertama baru aja landing.            (±3,5 dtk)
2. Terus ngantre dulu di pengendapan. Biasanya sih... sejam setengah.               (±4 dtk)
3. Nah, akhirnya dipanggil! Langsung gas ke Terminal tiga.                          (±3 dtk)
4. Jemput tamu, bantuin angkat kopernya.                                            (±2,5 dtk)
5. Lewat tol... Namanya juga mobil listrik: adem, senyap, nggak ada asap.           (±4,5 dtk)
6. Sejauh ini udah tiga ribu empat ratus lebih trip... dan lebih dari lima ratus hari tanpa pelanggaran.   (±5 dtk)
7. Malamnya ngecas dulu, besok ngantre lagi. Salam dari Taksi Langit!               (±4 dtk)
```

Teks bersih tanpa nomor dan durasi (kalau AI Studio membacakan nomornya):

```
Jam lima subuh, aku udah di Soetta. Pesawat pertama baru aja landing.

Terus ngantre dulu di pengendapan. Biasanya sih... sejam setengah.

Nah, akhirnya dipanggil! Langsung gas ke Terminal tiga.

Jemput tamu, bantuin angkat kopernya.

Lewat tol... Namanya juga mobil listrik: adem, senyap, nggak ada asap.

Sejauh ini udah tiga ribu empat ratus lebih trip... dan lebih dari lima ratus hari tanpa pelanggaran.

Malamnya ngecas dulu, besok ngantre lagi. Salam dari Taksi Langit!
```

## Kirim balik ke saya

- **Unduh** hasilnya (WAV atau MP3) dan kirim di chat ini.
- Bisa **satu file** berisi 7 baris (dengan jeda), atau **7 file** bernama `1`–`7`.
- Tidak perlu diedit: saya yang memotong, membersihkan, mengolah ala studio, menyetarakan ke −14 LUFS, dan memasang tepat di setiap adegan, lalu mengecek dengan transkripsi ulang.

## Catatan

- Saat mengunggah video, tetap nyalakan label **konten AI**.
- Atribusi "suara: ElevenLabs" di caption diganti menjadi "suara: AI (Google Gemini)".

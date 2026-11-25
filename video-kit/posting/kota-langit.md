# Promosi: Kota Langit (daftar tunggu)

Tujuan: mengajak orang jadi warga di `taksilangit.my.id/kota-langit/` (cukup username Instagram) dan main untuk masuk Leaderboard GMV. Follower jadi warga tetap; selain itu warga sementara 3 hari, jadi ajakan follow adalah kuncinya.

Gambar siap pakai:
- Feed 4:5 (1080×1350): `video-kit/contoh/kota-langit-feed.jpg`
- Story 9:16 (1080×1920, teks di dalam zona aman Reels): `video-kit/contoh/kota-langit-story.jpg`
- Pratinjau tautan (1200×630): `kota-langit/og.jpg`, muncul otomatis saat tautan dibagikan di WhatsApp/Instagram/X

Aturan untuk semua unggahan:
- Baris pertama = kait (hook).
- Kota Langit adalah **permainan virtual**. Jangan menulis seolah-olah ini layanan taksi sungguhan.
- Selalu cantumkan "Bukan akun resmi Green SM" (akun ini juga memuat konten driver Green SM sungguhan).
- **Jangan menulis jumlah pendaftar** sebelum angkanya nyata dan cukup besar (di atas 100).
- GMV dan Koin Awan adalah nilai virtual permainan. Jangan menyebutnya hadiah uang.
- Kalau memakai voice over ElevenLabs: tulis "suara: ElevenLabs" dan nyalakan label konten AI.
- Tautan selalu memakai `utm_source` supaya ringkasan kunjungan di admin menunjukkan asal pengunjung.

## Bio Instagram · @taksi.langit

Tambahkan satu baris ini (maksimal 150 karakter untuk seluruh bio):

```
☁️ Kota Langit sudah buka: Jabodetabek di atas awan, narik taksi listrik & kejar Leaderboard GMV ⚡ Daftar ↓
```

Tautan di bio:

```
https://taksilangit.my.id/kota-langit/?utm_source=ig_bio
```

Kalau tautan di bio dipakai bersama halaman lain, jadikan Kota Langit tautan **pertama** selama masa promosi.

## Instagram feed (gambar `kota-langit-feed.jpg`)

```
Kalau ada kota di atas awan, kamu mau diantar atau jadi yang mengantar? ☁️🚕

Kenalan dengan Kota Langit, kota virtual untuk follower @taksi.langit:

🧑‍✈️ Semua warga bisa coba jadi Mitra Driver taksi listrik toska, tanpa komitmen
🗺️ 22 tempat Jabodetabek: Monas, Bandara Soekarno-Hatta, GBK, Ancol, sampai Kebun Raya Bogor, dihubungkan jalan layang di atas awan
⚡ Taksi listrik, isi daya di SPKLU Langit (ada yang gratis tenaga surya)
🌱 Kota 100% bebas polusi, tanpa asap knalpot
🗳️ Warga ikut memilih pulau dan SPKLU berikutnya

Kotanya sudah buka! Daftar pakai username Instagram 👉 link di bio. Semua warga bisa masuk Leaderboard GMV 🏆 Follow @taksi.langit supaya jadi warga tetap dan GMV-mu tidak hilang

Mau mulai jadi penumpang atau langsung coba narik? Tulis di komentar 👇

Kota Langit adalah permainan virtual dari Taksi Langit. Bukan layanan transportasi sungguhan, bukan akun resmi Green SM.

#KotaLangit #TaksiLangit #TaksiListrik #MobilListrik #EVIndonesia #GameIndonesia #KotaVirtual #BebasPolusi #SPKLU
```

**Komentar yang disematkan** (tulis sendiri setelah unggah, lalu sematkan):

```
Jadi warga: taksilangit.my.id/kota-langit 🚖 Cukup username Instagram, 10 detik selesai. Follow dulu supaya jadi warga tetap!
```

## Instagram Story (gambar `kota-langit-story.jpg`)

Urutan 3 slide:

1. **Gambar `kota-langit-story.jpg`** + stiker **Tautan** ke
   `https://taksilangit.my.id/kota-langit/?utm_source=ig_story` dengan teks stiker `Jadi warga`.
   Letakkan stiker di area kosong di bawah tulisan kuning (sekitar 1/5 bawah layar).
2. **Stiker Polling** di latar polos biru gelap:
   pertanyaan `Di Kota Langit kamu mau…` · pilihan `Diantar 🧳` / `Mengantar 🧑‍✈️`.
3. **Stiker Kuis** atau **Pertanyaan**:
   `Kasih nama untuk pulau pertama di Kota Langit ☁️` (jawaban terbaik bisa dipakai sebagai nama pulau sungguhan).

Simpan ketiganya ke Sorotan (Highlight) bernama **Kota Langit**.

## Reel (rekam layar, tanpa adegan baru)

Video Kit belum punya adegan kota awan, jadi Reel pertama dibuat dengan **merekam layar ponsel** di halaman `/kota-langit/`. Ini cukup untuk menguji minat. Kalau minatnya bagus, adegan isometrik khusus bisa ditambahkan ke `scenes.js` nanti.

Durasi target 20–25 detik, 9:16. Rekam dengan mode gelap aktif supaya warnanya sama dengan gambar promosi.

| Detik | Di layar (rekam) | Teks tambahan (editor Reels) | VO / ucapan |
|---|---|---|---|
| 0–3 | Bagian atas halaman, taksi toska berkeliling | `Jabodetabek di atas awan ☁️` | "Bayangkan Jabodetabek di atas awan." |
| 3–7 | Gulir pelan ke **Semua bisa jadi Mitra Driver** | `Semua bisa jadi driver` | "Di sini semua orang bisa jadi driver taksi listrik, dari Monas sampai Soekarno-Hatta." |
| 7–14 | Bagian **Coba Narik**: tekan *Ambil order* 2–3 kali sampai baterai merah | `Baterai habis? Ke SPKLU ⚡` | "Ambil order, antar penumpang, jaga baterai." |
| 14–17 | Tekan *Fast Charging*, baterai penuh lagi | `0 g asap knalpot` | "Isi daya di SPKLU. Kotanya bebas polusi." |
| 17–22 | Gulir ke **Leaderboard GMV**, lalu formulir **Daftar** | `Masuk leaderboard · link di bio` | "Follow, daftar, dan kejar Leaderboard GMV. Link di bio." |

Catatan:
- Kalau VO direkam dengan suara sendiri, tidak perlu label AI. Kalau memakai ElevenLabs, ikuti aturan di `VIDEO.md`.
- Tambahkan musik dari pustaka Instagram dengan volume rendah.
- Sampul Reel: pakai `kota-langit-feed.jpg` (dipotong otomatis ke 4:5 di profil).

Caption Reel:

```
Narik taksi listrik keliling Jabodetabek di atas awan 🚕⚡ Baterai habis? Mampir SPKLU. Asap knalpot? 0 gram.

Kota Langit sudah buka. Semua bisa jadi driver. Kejar Leaderboard GMV 🏆 Follow @taksi.langit supaya GMV-mu permanen Daftar: link di bio ☁️

Permainan virtual, bukan layanan transportasi sungguhan. Bukan akun resmi Green SM.

#KotaLangit #TaksiLangit #TaksiListrik #EVIndonesia #GameIndonesia #SPKLU
```

## TikTok (video Reel yang sama, unggah manual)

```
Jabodetabek di atas awan, semua bisa jadi driver taksi listrik ⚡☁️ Kejar Leaderboard GMV 🏆 Daftar: taksilangit.my.id/kota-langit

Game virtual · bukan akun resmi Green SM

#kotalangit #taksilistrik #evindonesia #gameindonesia #fyp
```

TikTok tidak membuat tautan di caption bisa diklik. Tulis alamatnya di caption dan di teks layar terakhir. Pasang tautan bio TikTok ke `https://taksilangit.my.id/kota-langit/?utm_source=tiktok`.

## WhatsApp / grup

```
Lagi bikin Kota Langit ☁️🚕 kota virtual di atas awan. Jabodetabek di atas awan: semua bisa coba jadi driver taksi listrik, antar penumpang dari Monas sampai Puncak, isi daya di SPKLU, kotanya 100% bebas polusi.

Sudah buka! Jadi warga pakai username IG, follow @taksi.langit supaya jadi warga tetap:
https://taksilangit.my.id/kota-langit/?utm_source=whatsapp
```

Tautan ini otomatis menampilkan gambar `og.jpg` sebagai pratinjau.

## Cara membaca hasil (setelah 1–2 minggu)

- **Admin → filter "Daftar tunggu Kota Langit"**: jumlah pendaftar dan pembagian *Penumpang dulu* vs *Langsung coba jadi driver*.
- **Admin → ringkasan kunjungan**: kunjungan `/kota-langit/` per sumber (`ig_bio`, `ig_story`, `tiktok`, `whatsapp`).
- Bandingkan pendaftar dengan kunjungan. Kalau banyak yang berkunjung tapi sedikit yang mendaftar, yang perlu diperbaiki adalah halamannya, bukan promosinya.

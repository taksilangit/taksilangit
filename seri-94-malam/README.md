# Seri 94 Malam (Taksi Langit 2 Tahun)

- `SKRIP.md`: rencana lengkap 94 malam (bab, template, aturan konsistensi). Salinan dari dokumen Claude Docs "Taksi Langit 2 Tahun: Seri 94 Malam".
- `animasi/malam01/`: prototipe Malam 1 (kanvas HTML 1080x1920, 30 fps, 55 dtk). `anim.html` memuat objek `P` (data malam itu + teks subtitle); malam lain cukup mengganti `P`.
- `animasi/build.sh`: urutan render.
- Suara narasi belum ada (tidak ada TTS bahasa Indonesia di sandbox). Rekam sendiri atau pakai ElevenLabs; `malam01.srt` jadi patokan waktu.
- Data hanya dari riwayat lama (rekonstruksi). Jangan masukkan nama penumpang/lokasi sensitif.

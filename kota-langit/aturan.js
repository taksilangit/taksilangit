// Kota Langit · aturan pengemudi & keselamatan. Dipakai bersama oleh game (browser) dan server (functions/api/main.js).
// Mengacu UU 22/2009 tentang Lalu Lintas dan Angkutan Jalan, Pasal 90: waktu kerja pengemudi paling lama 8 jam sehari,
// dan setelah mengemudi 4 jam berturut-turut wajib istirahat paling singkat 30 menit. Semua waktu dalam menit Kota Langit.
import { GAME_RATE } from './peta.js';

export const KERJA_MAX = 8 * 60; // menit kerja per hari Kota Langit
export const STREAK_MAX = 4 * 60; // menit mengemudi berturut-turut sebelum wajib istirahat
export const ISTIRAHAT = 30; // menit istirahat minimum
export const SEHAT_STREAK = 3 * 60; // tes kesehatan saat mengemudi 3 jam tanpa jeda
export const SEHAT_HARI = 6 * 60; // ... atau saat kerja hari ini menembus 6 jam
export const SEHAT_CEPAT = 12; // ... atau 12+ perjalanan dalam 10 menit nyata (mencurigakan)
export const gameMinMs = (m) => (m * 1000 * 60) / (GAME_RATE * 60); // menit Kota Langit -> ms nyata
export const msToGameMin = (ms) => (ms / 1000) * GAME_RATE;
export const LULUS_MIN = 5; // jawaban benar minimum dari 6 soal

// Jam kerja = waktu BERTUGAS (online mencari penumpang, mangkal di POI, narik), berjalan sesuai jam Kota Langit.
// Isi daya, servis, dan offline = istirahat. Server menyimpan titik hitung terakhir (dutyAt); di antara dua detak
// (±25 dtk) waktu dihitung langsung. Lebih dari DUTY_CAP tanpa detak dianggap tab tertutup (tidak dihitung).
export const DUTY_CAP = 60000;
// w: { kerjaDay, kerjaMin, streakMin, dutyAt, lastDone } -> { day, kerja, streak } (menit Kota Langit) pada waktu `now`
export function hitungKerja(w, now, gameClock) {
  const g = gameClock(now);
  let kerja = Number(w.kerjaDay) === g.day ? Number(w.kerjaMin || 0) : 0, streak = Number(w.streakMin || 0);
  const duty = Number(w.dutyAt || 0);
  if (duty > 0 && now > duty) {
    const gm = msToGameMin(Math.min(now - duty, DUTY_CAP));
    kerja += Number(w.kerjaDay) === g.day ? gm : Math.min(gm, g.minutes); // lewat tengah malam: hitung dari 00.00
    streak += gm;
  } else if (duty <= 0 && now - Number(w.lastDone || 0) >= gameMinMs(ISTIRAHAT)) streak = 0; // sudah cukup istirahat
  return { day: g.day, kerja, streak };
}

// Pelatihan keselamatan (materi mengacu aturan lalu lintas Indonesia). Jawaban benar = indeks `a`.
export const SOAL = [
  { q: 'Berapa batas kecepatan di jalan tol?', o: ['Minimal 60, maksimal 100 km/jam', 'Bebas, asal jalan kosong', 'Maksimal 60 km/jam', 'Minimal 100 km/jam'], a: 0 },
  { q: 'Lajur kanan di jalan tol dipakai untuk…', o: ['Berjalan santai', 'Mendahului kendaraan lain', 'Berhenti sebentar', 'Menurunkan penumpang'], a: 1 },
  { q: 'Setelah mengemudi 4 jam berturut-turut, pengemudi wajib…', o: ['Langsung lanjut', 'Minum kopi lalu lanjut', 'Istirahat paling singkat 30 menit', 'Ganti penumpang'], a: 2 },
  { q: 'Waktu kerja pengemudi paling lama dalam sehari adalah…', o: ['12 jam', '8 jam', '16 jam', 'Tidak dibatasi'], a: 1 },
  { q: 'Saat mengemudi, ponsel boleh dipakai untuk…', o: ['Membalas chat', 'Menelepon sambil memegang', 'Tidak dipakai; menepi dulu bila perlu', 'Menonton video'], a: 2 },
  { q: 'Sabuk keselamatan wajib dipakai oleh…', o: ['Pengemudi saja', 'Pengemudi dan penumpang', 'Penumpang depan saja', 'Hanya di jalan tol'], a: 1 },
  { q: 'Jarak aman dengan kendaraan di depan pada kecepatan normal…', o: ['Sedekat mungkin', 'Minimal 3 detik', 'Setengah detik', 'Tidak perlu dijaga'], a: 1 },
  { q: 'Lampu lalu lintas kuning menyala. Yang benar adalah…', o: ['Tancap gas', 'Bersiap berhenti', 'Klakson panjang', 'Pindah lajur'], a: 1 },
  { q: 'Pengemudi merasa mengantuk. Tindakan yang benar…', o: ['Buka jendela dan lanjut', 'Menepi di tempat aman dan istirahat', 'Menyetel musik keras', 'Mengebut agar cepat sampai'], a: 1 },
  { q: 'Di gerbang tol, kendaraan harus…', o: ['Berhenti dan menempelkan kartu', 'Menerobos palang', 'Mundur bila antre', 'Berhenti di bahu jalan'], a: 0 }
];
// Enam soal untuk satu ujian, dipilih tetap per hari supaya server dan browser sepakat.
export function soalHariIni(seed) {
  const idx = SOAL.map((_, i) => i);
  let x = (seed | 0) + 7;
  for (let i = idx.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) & 0x7fffffff; const j = x % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, 6);
}
// Rute test drive: Langit Residence -> Bundaran HI -> Langit Residence (lewat jalan biasa, didampingi instruktur).
export const TD_RUTE = ['residence', 'hi', 'residence'];
export const TIPS = [
  '🛡️ Pakai sabuk keselamatan, ajak penumpang juga.',
  '📵 Jangan memakai ponsel saat mengemudi. Menepi dulu bila perlu.',
  '🛣️ Di tol: 60–100 km/jam, lajur kanan hanya untuk mendahului.',
  '😴 Mengantuk? Menepi dan istirahat. Keselamatan lebih penting dari order.',
  '↔️ Jaga jarak aman minimal 3 detik dari kendaraan di depan.',
  '🚦 Lampu kuning berarti bersiap berhenti, bukan tancap gas.',
  '⏱️ Maksimal 8 jam kerja sehari; istirahat 30 menit tiap 4 jam.'
];

// Rotasi tema Reel @kota.taksilangit: 3 slot per hari. Dipakai oleh buat-reel.mjs dan kalender admin
// (functions/api/admin-ig.js), jadi rencana di kalender selalu sama dengan video yang benar-benar dibuat.
import { ISL, POI, DEPOTS } from '../../kota-langit/peta.js';
import { SEHARI, PENUMPANG, HOROR, FITUR } from './cerita.mjs';

export const SLOTS = [
  { slot: 'pagi', jam: '07.52', seri: 'Kawasan / Kabar Kota' },
  { slot: 'siang', jam: '12.52', seri: 'Tempat & Fitur' },
  { slot: 'malam', jam: '18.52', seri: 'Cerita' }
];
export const slotDariJam = (h) => (h < 10 ? 'pagi' : h < 16 ? 'siang' : 'malam');

export const KAWASAN = Object.values(ISL).filter((i) => i.k !== 'LR').map((i) => i.k);
export const POI_KEYS = Object.keys(POI);
export const DEPOT_KEYS = Object.keys(DEPOTS);
const KABAR = ['laporan', 'timelapse', 'tur', 'cuaca', 'awan'];
const SIANG = ['poi', 'fitur', 'pool'];
const MALAM = ['sehari', 'penumpang', 'horor'];
export const NAMA_TEMA = {
  kawasan: 'Kenali Kawasan', laporan: 'Laporan Kota', timelapse: 'Satu Hari di Kota Langit', tur: 'Tur Kota', cuaca: 'Prakiraan Cuaca', awan: 'Awan Terima Kasih',
  poi: 'Kenali POI Taksi', fitur: 'Fitur Game', pool: 'Kenali Pool Depot', sehari: 'Sehari di Kota Langit', penumpang: 'Kisah Penumpang', horor: 'Cerita Horor',
  perkenalan: 'Perkenalan', pembukaan: 'Pekan Pembukaan', ajak: 'Ajak Teman'
};

// hari ke-n sejak 26 Nov 2026 (hari pertama akun)
export const hariKe = (tgl) => Math.floor((Date.parse(tgl) - Date.UTC(2026, 10, 26)) / 86400000);
const mod = (n, m) => ((n % m) + m) % m;

// -> { tema, idx, judul }   idx = urutan isi di dalam tema (kawasan ke-, episode ke-, dst.)
export function rencana(tgl, slot) {
  const d = hariKe(tgl);
  if (slot === 'pagi') {
    if (mod(d, 2) === 1) { const idx = mod(Math.floor(d / 2), KAWASAN.length); return { tema: 'kawasan', idx, judul: 'Kenali Kawasan: ' + ISL[KAWASAN[idx]].n }; }
    const tema = KABAR[mod(Math.floor(d / 2), KABAR.length)];
    return { tema, idx: 0, judul: NAMA_TEMA[tema] };
  }
  if (slot === 'siang') {
    const tema = SIANG[mod(d, 3)], n = Math.floor((d - 1) / 3); // dihitung mulai 27 Nov
    if (tema === 'poi') { const idx = mod(n * 3, POI_KEYS.length); return { tema, idx, judul: 'POI Taksi: ' + [0, 1, 2].map((k) => POI[POI_KEYS[mod(idx + k, POI_KEYS.length)]]).join(', ') }; }
    if (tema === 'pool') { const idx = mod(n * 2, DEPOT_KEYS.length); return { tema, idx, judul: 'Pool Depot: ' + [0, 1].map((k) => DEPOTS[DEPOT_KEYS[mod(idx + k, DEPOT_KEYS.length)]].n).join(' & ') }; }
    const idx = mod(n, FITUR.length); return { tema, idx, judul: 'Fitur: ' + FITUR[idx].judul };
  }
  if (d <= 0) return { tema: 'horor', idx: 0, judul: NAMA_TEMA.horor + ': ' + HOROR[0].judul }; // malam pertama format baru
  const tema = MALAM[mod(d, 3)], bank = { sehari: SEHARI, penumpang: PENUMPANG, horor: HOROR }[tema];
  // episode 1 tayang pertama; horor bergeser 1 karena cerita pertama sudah tayang di malam pembuka
  const idx = mod(Math.floor((d - 1) / 3) + (tema === 'horor' ? 1 : 0), bank.length);
  return { tema, idx, judul: NAMA_TEMA[tema] + ': ' + bank[idx].judul + (tema === 'sehari' ? ` (ep ${idx + 1})` : '') };
}

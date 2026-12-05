// Validasi data pendaftaran calon mitra. Aturan yang sama dipakai di formulir (app.js)
// supaya pesan di browser dan penolakan di server konsisten.

const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const JUNK_NAMES = /^(test|tes|testing|coba|cobain|asdf+|admin|nama|anonim|anonymous|abc+|xxx+|zzz+|aaa+|bbb+|user|mitra|driver|budi budi)$/;
export const SIM_TYPES = ['SIM A', 'SIM A Umum', 'SIM BI Umum'];

function hasKeyboardMash(letters) {
  const s = letters.toLowerCase();
  for (const row of KEYBOARD_ROWS) {
    for (let i = 0; i + 4 <= row.length; i++) {
      const seq = row.slice(i, i + 4);
      if (s.includes(seq) || s.includes([...seq].reverse().join(''))) return true;
    }
  }
  return false;
}

function hasSequentialDigits(d, run = 6) {
  const asc = '01234567890123456789';
  const desc = '98765432109876543210';
  for (let i = 0; i + run <= d.length; i++) {
    const part = d.slice(i, i + run);
    if (asc.includes(part) || desc.includes(part)) return true;
  }
  return false;
}

function looksFakeDigits(d) {
  if (/^(\d)\1+$/.test(d)) return true; // semua digit sama
  if (/(\d)\1{5,}/.test(d)) return true; // 6 digit sama berturut-turut
  if (hasSequentialDigits(d)) return true; // 123456 / 654321
  return false;
}

export function cleanText(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function normalizePhoneId(raw) {
  let s = String(raw || '').replace(/[^0-9+]/g, '');
  if (s.startsWith('+62')) s = '0' + s.slice(3);
  else if (s.startsWith('62')) s = '0' + s.slice(2);
  return s.replace(/\+/g, '');
}

export function checkName(raw) {
  const name = cleanText(raw, 80);
  if (name.length < 3) return { error: 'Nama lengkap minimal 3 huruf.' };
  if (name.length > 60) return { error: 'Nama lengkap terlalu panjang (maksimal 60 karakter).' };
  if (!/^\p{L}[\p{L} .'\-]*$/u.test(name)) return { error: 'Nama hanya boleh berisi huruf, spasi, titik, apostrof, dan tanda hubung.' };
  const letters = name.replace(/[^\p{L}]/gu, '');
  if (letters.length < 3) return { error: 'Nama lengkap minimal 3 huruf.' };
  if (!/[aeiouAEIOU]/.test(letters)) return { error: 'Nama tidak terlihat seperti nama orang. Mohon tulis nama sesuai KTP.' };
  if (/(.)\1{3,}/i.test(letters)) return { error: 'Nama tidak valid (ada huruf yang berulang berlebihan).' };
  if (hasKeyboardMash(letters)) return { error: 'Nama tidak valid. Mohon tulis nama asli sesuai KTP.' };
  if (JUNK_NAMES.test(name.toLowerCase())) return { error: 'Mohon tulis nama asli sesuai KTP.' };
  if (name.split(' ').some((w) => w.length > 25)) return { error: 'Nama tidak valid. Mohon tulis nama asli sesuai KTP.' };
  return { value: name };
}

export function checkPhone(raw) {
  const phone = normalizePhoneId(raw);
  if (!/^08[1-9][0-9]{7,10}$/.test(phone)) {
    return { error: 'Nomor HP/WhatsApp tidak valid. Gunakan nomor seluler Indonesia, contoh 0812xxxxxxxx (10–13 digit).' };
  }
  if (looksFakeDigits(phone.slice(3))) return { error: 'Nomor HP tampak tidak asli (angka berulang/berurutan). Mohon isi nomor aktif Anda.' };
  return { value: phone };
}

export function checkSimNumber(raw) {
  const digits = String(raw || '').replace(/[\s.\-]/g, '');
  if (!/^\d+$/.test(digits)) return { error: 'Nomor SIM hanya boleh berisi angka.' };
  if (digits.length !== 16) return { error: 'Nomor SIM harus 16 digit (sama dengan NIK di KTP).' };
  if (looksFakeDigits(digits)) return { error: 'Nomor SIM tampak tidak asli (angka berulang/berurutan). Mohon periksa kembali kartu SIM Anda.' };
  return { value: digits };
}

export function checkSimType(raw) {
  const t = cleanText(raw, 20);
  if (!SIM_TYPES.includes(t)) return { error: 'Jenis SIM tidak dikenali.' };
  return { value: t };
}

// Mengembalikan { errors: [...], clean: {...} } untuk pendaftaran calon mitra penuh.
// Urutan & nama sama dengan Google Form referral (Wilayah yang Dapat Bekerja), 5 Des 2026: 17 depot.
export const DEPOTS = ['Kapuk', 'Cinere', 'Joglo', 'Makassar', 'Bekasi', 'Kemayoran', 'Ciater', 'VIVO Neglasari', 'Surabaya', 'Bali', 'Lampung', 'Palembang', 'Padang', 'Banjarbaru', 'Banjarmasin', 'Pekanbaru', 'Batam'];
export const DEPOT_UNKNOWN = 'Belum tahu';

export function checkDepot(v) {
  const x = cleanText(v, 30);
  if (!x) return { error: 'Pilih lokasi pool/depot yang Anda inginkan.' };
  if (x !== DEPOT_UNKNOWN && !DEPOTS.includes(x)) return { error: 'Lokasi pool/depot tidak valid.' };
  return { value: x };
}

// Isian tambahan Google Form referral: jenis kelamin (3), pengalaman layanan serupa (6), lama aktif (7).
export const GENDERS = ['Laki-Laki', 'Perempuan'];
export const EXP_DURATIONS = ['1 - 3 bulan', '4 - 6 bulan', '6 - 12 bulan', 'Lebih dari 1 Tahun'];

export function checkGender(v) {
  const x = cleanText(v, 20);
  if (!GENDERS.includes(x)) return { error: 'Pilih jenis kelamin.' };
  return { value: x };
}

export function checkExperience(v) {
  const x = cleanText(v, 10);
  if (x !== 'Ya' && x !== 'Tidak') return { error: 'Jawab apakah pernah punya pengalaman di layanan serupa (Grab, Gojek, Blue Bird, dll.).' };
  return { value: x };
}

export function checkExpDuration(exp, v) {
  const x = cleanText(v, 30);
  if (exp !== 'Ya') return { value: '' };
  if (!EXP_DURATIONS.includes(x)) return { error: 'Pilih berapa lama aktif di layanan tersebut.' };
  return { value: x };
}

// Nomor WA dalam format Google Form: diawali 62, tanpa spasi (contoh 62812xxxxxxx).
export function toWa62(phone08) {
  const p = String(phone08 || '');
  return p.startsWith('0') ? '62' + p.slice(1) : p;
}

export function validateMitraJoin(data) {
  const errors = [];
  const clean = {};
  const n = checkName(data.name);
  if (n.error) errors.push(n.error); else clean.name = n.value;
  const p = checkPhone(data.contact || data.phone);
  if (p.error) errors.push(p.error); else clean.contact = p.value;
  const s = checkSimNumber(data.simNumber);
  if (s.error) errors.push(s.error); else clean.simNumber = s.value;
  const t = checkSimType(data.simType);
  if (t.error) errors.push(t.error); else clean.simType = t.value;
  const d = checkDepot(data.depot);
  if (d.error) errors.push(d.error); else clean.depot = d.value;
  const g = checkGender(data.gender);
  if (g.error) errors.push(g.error); else clean.gender = g.value;
  const e = checkExperience(data.experience);
  if (e.error) errors.push(e.error); else clean.experience = e.value;
  const ed = checkExpDuration(clean.experience, data.expDuration);
  if (ed.error) errors.push(ed.error); else clean.expDuration = ed.value;

  const reqs = Array.isArray(data.requirementsChecked) ? data.requirementsChecked.map((r) => cleanText(r, 120)).filter(Boolean) : [];
  if (reqs.length < 4) errors.push('Seluruh 4 persyaratan calon mitra harus dicentang.');
  else clean.requirementsChecked = reqs.slice(0, 8);
  return { errors, clean };
}

// Kontak opsional: nomor HP Indonesia atau email. Kosong diperbolehkan.
function checkOptionalContact(rawIn) {
  const raw = cleanText(rawIn, 100);
  if (!raw) return { value: '' };
  if (/@/.test(raw)) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw)) return { error: 'Alamat email tidak valid.' };
    return { value: raw.toLowerCase() };
  }
  return checkPhone(raw);
}

// Formulir minat kampanye: nama wajib valid; kontak boleh nomor HP atau email.
export function validateInterest(data) {
  const errors = [];
  const clean = {};
  const n = checkName(data.name);
  if (n.error) errors.push(n.error); else clean.name = n.value;
  const c = checkOptionalContact(data.contact);
  if (c.error) errors.push(c.error); else clean.contact = c.value;
  return { errors, clean };
}

// Username Instagram: huruf kecil, angka, titik, garis bawah; maksimal 30; tanpa titik di awal/akhir atau berurutan.
export function checkInstagram(raw) {
  const u = cleanText(raw, 60).replace(/^@+/, '').replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '').toLowerCase();
  if (!u) return { error: 'Isi username Instagram kamu.' };
  if (!/^[a-z0-9._]{1,30}$/.test(u)) return { error: 'Username Instagram hanya boleh huruf, angka, titik, dan garis bawah (maksimal 30).' };
  if (/^\.|\.$|\.\./.test(u)) return { error: 'Username Instagram tidak valid (periksa posisi titik).' };
  return { value: u };
}

// Username login Kota Langit (Instagram atau TikTok). Boleh ditempel sebagai @nama atau tautan profil.
// Huruf kecil, angka, titik, garis bawah; 2-30 karakter; tanpa titik di awal/akhir atau berurutan.
export const PLATFORMS = ['ig', 'tt'];
export function checkUsername(raw, platform) {
  if (!PLATFORMS.includes(platform)) return { error: 'Pilih Instagram atau TikTok.' };
  const u = cleanText(raw, 80)
    .replace(/^(https?:\/\/)?(www\.|m\.)?(instagram\.com|tiktok\.com)\//i, '')
    .replace(/^@+/, '')
    .replace(/[/?#].*$/, '')
    .toLowerCase();
  if (!u) return { error: 'Isi username ' + (platform === 'tt' ? 'TikTok' : 'Instagram') + ' kamu.' };
  if (!/^[a-z0-9._]{2,30}$/.test(u)) return { error: 'Username hanya boleh huruf, angka, titik, dan garis bawah (2-30 karakter).' };
  if (/^\.|\.$|\.\./.test(u)) return { error: 'Username tidak valid (periksa posisi titik).' };
  return { value: u };
}
export function checkPin(raw) {
  const p = String(raw == null ? '' : raw).replace(/\s/g, '');
  if (!/^\d{6}$/.test(p)) return { error: 'PIN harus 6 angka.' };
  if (/^(\d)\1{5}$/.test(p) || '0123456789'.includes(p) || '9876543210'.includes(p)) return { error: 'PIN terlalu mudah ditebak. Hindari angka berulang atau berurutan.' };
  return { value: p };
}

export const WAITLIST_PATHS = ['Penumpang dulu', 'Langsung coba jadi driver'];

// Daftar tunggu Kota Langit: username Instagram wajib, jalur awal wajib, kontak opsional.
export function validateWaitlist(data) {
  const errors = [];
  const clean = {};
  const ig = checkInstagram(data.instagram);
  if (ig.error) errors.push(ig.error); else clean.instagram = ig.value;
  const path = cleanText(data.path, 40);
  if (!WAITLIST_PATHS.includes(path)) errors.push('Pilih mau mulai sebagai penumpang atau langsung coba jadi driver.');
  else clean.path = path;
  const c = checkOptionalContact(data.contact);
  if (c.error) errors.push(c.error); else clean.contact = c.value;
  return { errors, clean };
}

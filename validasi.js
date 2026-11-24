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
  if (digits.length < 12 || digits.length > 14) return { error: 'Nomor SIM harus 12–14 digit sesuai yang tertera di kartu SIM.' };
  if (looksFakeDigits(digits)) return { error: 'Nomor SIM tampak tidak asli (angka berulang/berurutan). Mohon periksa kembali kartu SIM Anda.' };
  return { value: digits };
}

export function checkSimType(raw) {
  const t = cleanText(raw, 20);
  if (!SIM_TYPES.includes(t)) return { error: 'Jenis SIM tidak dikenali.' };
  return { value: t };
}

// Mengembalikan { errors: [...], clean: {...} } untuk pendaftaran calon mitra penuh.
export const DEPOTS = ['Kemayoran', 'Cinere', 'Kapuk', 'Joglo', 'Bekasi', 'Angkasa', 'Surabaya', 'Bali', 'Makassar', 'Banjarbaru', 'Balikpapan', 'Padang', 'Manado', 'Banjarmasin', 'Pekanbaru', 'Palembang'];
export const DEPOT_UNKNOWN = 'Belum tahu';

export function checkDepot(v) {
  const x = cleanText(v, 30);
  if (!x) return { error: 'Pilih lokasi pool/depot yang Anda inginkan.' };
  if (x !== DEPOT_UNKNOWN && !DEPOTS.includes(x)) return { error: 'Lokasi pool/depot tidak valid.' };
  return { value: x };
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

  const reqs = Array.isArray(data.requirementsChecked) ? data.requirementsChecked.map((r) => cleanText(r, 120)).filter(Boolean) : [];
  if (reqs.length < 4) errors.push('Seluruh 4 persyaratan calon mitra harus dicentang.');
  else clean.requirementsChecked = reqs.slice(0, 8);
  return { errors, clean };
}

// Formulir minat kampanye: nama wajib valid; kontak boleh nomor HP atau email.
export function validateInterest(data) {
  const errors = [];
  const clean = {};
  const n = checkName(data.name);
  if (n.error) errors.push(n.error); else clean.name = n.value;
  const raw = cleanText(data.contact, 100);
  clean.contact = '';
  if (!raw) {
    // kontak opsional di formulir minat
  } else if (/@/.test(raw)) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw)) errors.push('Alamat email tidak valid.');
    else clean.contact = raw.toLowerCase();
  } else {
    const p = checkPhone(raw);
    if (p.error) errors.push(p.error); else clean.contact = p.value;
  }
  return { errors, clean };
}

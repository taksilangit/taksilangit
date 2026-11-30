// Penyaring nama tidak pantas untuk Leaderboard GMV Kota Langit.
// Username boleh apa saja untuk login, tetapi nama yang mengandung kata tidak pantas
// disamarkan menjadi "Warga #000123" di leaderboard.
//
// Dua jenis daftar:
// - SUBSTR: kata panjang/khas yang hampir tidak pernah muncul di nama wajar -> dicek sebagai potongan.
// - TOKEN : kata pendek yang sering jadi bagian kata wajar (mis. "tai" di "pantai") -> hanya jika berdiri sendiri
//           sebagai bagian nama yang dipisah titik/garis bawah/angka.
// Penulisan akal-akalan dinormalkan dulu: angka mirip huruf (0->o, 1->i, 3->e, 4->a, 5->s, 7->t, 8->b, @->a, $->s)
// dan huruf berulang dirapatkan (koooontol -> kontol).

const SUBSTR = [
  // Indonesia & daerah
  'kontol', 'kntl', 'memek', 'ngentot', 'ngentod', 'entot', 'ngewe', 'jembut', 'pepek', 'pukimak', 'pukima', 'kimak',
  'bangsat', 'bajingan', 'keparat', 'kampret', 'goblok', 'goblog', 'tolol', 'jancok', 'jancuk', 'dancok',
  'lonte', 'pelacur', 'jablay', 'sundal', 'ngaceng', 'colmek', 'bokep', 'tempik',
  'toket', 'tetek', 'anjing', 'anjg', 'bangke', 'perkosa', 'pemerkosa', 'pedofil', 'teroris',
  // Inggris
  'fuck', 'fck', 'shit', 'bitch', 'pussy', 'asshole', 'bastard', 'whore', 'slut', 'nigger', 'nigga', 'faggot',
  'cunt', 'rapist', 'porn', 'dildo', 'vagina', 'hitler'
];
const TOKEN = ['tai', 'taik', 'tahi', 'asu', 'babi', 'cok', 'cuk', 'jnck', 'anj', 'bego', 'idiot', 'setan', 'iblis', 'dick', 'cock', 'sex', 'seks', 'rape', 'puki', 'mmk', 'kafir',
  'coli', 'itil', 'perek', 'kimak', 'sange', 'penis', 'nazi'];
// Kata wajar yang memuat potongan di atas (dikecualikan dari pengecekan potongan).
const ALLOW = ['scunthorpe', 'cucuk', 'cukup', 'kucuk', 'pecuk', 'cukur', 'kecuk', 'tetekbengek', 'peperek', 'coklat', 'kolibri', 'kerupuk', 'acukup'];

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i' };
const norm = (s) => String(s || '').toLowerCase().replace(/[013457@$!8]/g, (c) => LEET[c] || c).replace(/(.)\1+/g, '$1');

export function isClean(username) {
  const raw = String(username || '').toLowerCase();
  // potongan: nama utuh tanpa pemisah
  let whole = norm(raw.replace(/[._\-\s]/g, ''));
  for (const a of ALLOW) whole = whole.split(norm(a)).join('#');
  for (const w of SUBSTR) if (whole.includes(norm(w))) return false;
  // token: bagian nama yang dipisah titik, garis bawah, atau angka murni
  const tokens = raw.split(/[._\-\s]+|(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])/).map(norm).filter(Boolean);
  for (const t of tokens) if (TOKEN.includes(t)) return false;
  return true;
}

// Nama tampilan di leaderboard.
export function displayName(w) {
  return isClean(w.username) ? '@' + w.username : 'Warga #' + String(w.id).padStart(6, '0');
}

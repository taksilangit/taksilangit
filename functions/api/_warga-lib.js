// Kota Langit · logika bersama warga (dipakai /api/warga, /api/main, /api/admin-warga).
//
// Jenis warga:
// - tetap      : username ada di daftar follower (atau diverifikasi DM). Permanen.
// - sementara  : siapa pun yang mengisi username tapi belum ada di daftar follower. Hilang setelah 3 hari
//                (beserta data permainannya, termasuk dari leaderboard). Naik jadi tetap otomatis bila
//                muncul di unggahan follower berikutnya sebelum kedaluwarsa.
// Keduanya tampil di Leaderboard GMV selama masih aktif (sementara diberi tanda ⏳).
//
// Privasi:
// - Follower yang belum mendaftar hanya disimpan sebagai hash SHA-256 (username + WARGA_PEPPER).
// - Pengecekan publik hanya menjawab ya/tidak untuk username yang diketik persis, dengan batas laju per IP (IP di-hash).
// - Token sesi permainan hanya disimpan sebagai hash.
import { pangkatOf, eventAktif } from '../../kota-langit/progres.js';
import { sha256Hex } from './_utils.js';

export const WAITLIST_SOURCE = 'kota-langit-waitlist';
export const SLOTS_WIB = [6, 12, 18]; // jadwal penerbangan kedatangan (jam WIB)
export const TEMP_MS = 3 * 86400000; // umur warga sementara
export const TEMP_EVENT_MS = 14 * 86400000; // selama Pekan Pembukaan
export const AKUN_IG = ['taksi.langit', 'kota.taksilangit']; // follower salah satu akun ini = warga tetap
export const tempMs = (t) => (eventAktif(t) ? TEMP_EVENT_MS : TEMP_MS);
const WIB_MS = 7 * 3600 * 1000;
const SCHEMA = '13';

const DDL = [
  // v11: daftar follower per akun Instagram (@taksi.langit dan @kota.taksilangit)
  `CREATE TABLE IF NOT EXISTS calon_warga (
    h TEXT NOT NULL,
    akun TEXT NOT NULL DEFAULT 'taksi.langit',
    followed_at TEXT NOT NULL DEFAULT '',
    imported_at TEXT NOT NULL,
    PRIMARY KEY (h, akun)
  )`,
  `CREATE TABLE IF NOT EXISTS warga (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    peran TEXT NOT NULL,
    kontak TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'terdaftar',
    kode TEXT NOT NULL,
    followed_at TEXT NOT NULL DEFAULT '',
    registered_at TEXT NOT NULL,
    arrival_at TEXT NOT NULL,
    verified_at TEXT NOT NULL DEFAULT '',
    sumber TEXT NOT NULL DEFAULT 'formulir'
  )`,
  `CREATE TABLE IF NOT EXISTS warga_meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS warga_cek (k TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS kl_order (
    id TEXT PRIMARY KEY,
    warga_id INTEGER NOT NULL,
    pickup TEXT NOT NULL,
    dest TEXT NOT NULL,
    pay INTEGER NOT NULL,
    km INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    min_ms INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'buka'
  )`,
  `CREATE INDEX IF NOT EXISTS kl_order_w ON kl_order(warga_id, status)`,
  `CREATE TABLE IF NOT EXISTS kl_trip (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warga_id INTEGER NOT NULL,
    pay INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    done_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS kl_trip_done ON kl_trip(done_at)`,
  // v12: buku koin (riwayat saldo Koin Awan), disimpan 30 hari
  `CREATE TABLE IF NOT EXISTS kl_koin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warga_id INTEGER NOT NULL,
    at INTEGER NOT NULL,
    delta INTEGER NOT NULL,
    jenis TEXT NOT NULL,
    ket TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS kl_koin_w ON kl_koin(warga_id, at)`,
  `CREATE INDEX IF NOT EXISTS kl_trip_w ON kl_trip(warga_id, done_at)`,
  // v8: misi harian & lencana
  `CREATE TABLE IF NOT EXISTS kl_misi (warga_id INTEGER NOT NULL, day TEXT NOT NULL, k TEXT NOT NULL, prog INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (warga_id, day, k))`,
  `CREATE TABLE IF NOT EXISTS kl_lencana (warga_id INTEGER NOT NULL, k TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (warga_id, k))`
];
// Kolom versi 2 untuk tabel warga (permainan + warga sementara).
const WARGA_V2 = [
  ['tipe', "TEXT NOT NULL DEFAULT 'tetap'"],
  ['expires_at', 'INTEGER NOT NULL DEFAULT 0'],
  ['token_hash', "TEXT NOT NULL DEFAULT ''"],
  ['gmv', 'INTEGER NOT NULL DEFAULT 0'],
  ['trips', 'INTEGER NOT NULL DEFAULT 0'],
  ['spent', 'INTEGER NOT NULL DEFAULT 0'],
  ['rating_sum', 'INTEGER NOT NULL DEFAULT 0'],
  ['pos', "TEXT NOT NULL DEFAULT 'akademi'"],
  // v4: login Instagram/TikTok + PIN, jeda order
  ['platform', "TEXT NOT NULL DEFAULT 'ig'"],
  ['pin_hash', "TEXT NOT NULL DEFAULT ''"],
  ['next_order_at', 'INTEGER NOT NULL DEFAULT 0'],
  // v5: kondisi taksi (bengkel), kehadiran realtime
  ['kondisi', 'INTEGER NOT NULL DEFAULT 100'],
  ['last_seen', 'INTEGER NOT NULL DEFAULT 0'],
  ['state', "TEXT NOT NULL DEFAULT ''"],
  // v6: pelatihan keselamatan, test drive, SIM, batas jam kerja, tes kesehatan
  ['latih_at', 'INTEGER NOT NULL DEFAULT 0'],
  ['td_start', 'INTEGER NOT NULL DEFAULT 0'],
  ['td_at', 'INTEGER NOT NULL DEFAULT 0'],
  ['sim_no', "TEXT NOT NULL DEFAULT ''"],
  ['sim_at', 'INTEGER NOT NULL DEFAULT 0'],
  ['kerja_day', 'INTEGER NOT NULL DEFAULT 0'],
  ['kerja_min', 'INTEGER NOT NULL DEFAULT 0'],
  ['streak_min', 'INTEGER NOT NULL DEFAULT 0'],
  ['last_done', 'INTEGER NOT NULL DEFAULT 0'],
  ['rest_until', 'INTEGER NOT NULL DEFAULT 0'],
  ['sehat_due', 'INTEGER NOT NULL DEFAULT 0'],
  ['sehat_token', "TEXT NOT NULL DEFAULT ''"],
  ['sehat_t', 'INTEGER NOT NULL DEFAULT 0'],
  // v7: pool depot & nomor lambung
  ['depot', "TEXT NOT NULL DEFAULT ''"],
  ['lambung', "TEXT NOT NULL DEFAULT ''"],
  // v10: ajak teman & asal pemain (utm)
  ['ajak_oleh', 'INTEGER NOT NULL DEFAULT 0'],
  ['ajak_ok', 'INTEGER NOT NULL DEFAULT 0'],
  ['ajak_n', 'INTEGER NOT NULL DEFAULT 0'],
  ['asal', "TEXT NOT NULL DEFAULT ''"],
  // v13: jam kerja berjalan langsung (titik hitung terakhir saat bertugas; 0 = istirahat/offline)
  ['duty_at', 'INTEGER NOT NULL DEFAULT 0']
];
// v5: order mencatat asal, pilihan tol, dan tarif tol
const ORDER_V5 = [
  ['jenis', "TEXT NOT NULL DEFAULT ''"], // v8: bonus order (bandara, sibuk, hujan, badai)
  ['src', "TEXT NOT NULL DEFAULT ''"],
  ['tol', 'INTEGER NOT NULL DEFAULT 0'],
  ['fee', 'INTEGER NOT NULL DEFAULT 0']
];
// v12: riwayat order lengkap (asal, tujuan, km, tarif tol)
const TRIP_V12 = [
  ['pickup', "TEXT NOT NULL DEFAULT ''"],
  ['dest', "TEXT NOT NULL DEFAULT ''"],
  ['km', 'INTEGER NOT NULL DEFAULT 0'],
  ['fee', 'INTEGER NOT NULL DEFAULT 0'],
  ['jenis', "TEXT NOT NULL DEFAULT ''"]
];
const IDX_V2 = [
  'CREATE INDEX IF NOT EXISTS warga_lb ON warga(tipe, gmv)',
  'CREATE INDEX IF NOT EXISTS warga_exp ON warga(expires_at)',
  'CREATE INDEX IF NOT EXISTS warga_tok ON warga(token_hash)',
  'CREATE INDEX IF NOT EXISTS warga_gmv ON warga(gmv)', // v3: leaderboard semua warga aktif
  'CREATE INDEX IF NOT EXISTS warga_seen ON warga(last_seen)' // v5: kehadiran realtime
];

let ready = false;
// Tabel dibuat/dimigrasi otomatis saat pertama dipakai (lihat juga migrations/0004 dan 0005).
export async function ensureTables(db) {
  if (ready) return;
  await db.batch(DDL.map((s) => db.prepare(s)));
  const v = await db.prepare("SELECT v FROM warga_meta WHERE k = 'schema'").first();
  if (!v || v.v !== SCHEMA) {
    const cols = await db.prepare('PRAGMA table_info(warga)').all();
    const have = new Set((cols.results || []).map((c) => c.name));
    for (const [name, def] of WARGA_V2) {
      if (!have.has(name)) {
        try { await db.prepare(`ALTER TABLE warga ADD COLUMN ${name} ${def}`).run(); } catch (e) { /* sudah ada (isolat lain) */ }
      }
    }
    const ocols = await db.prepare('PRAGMA table_info(kl_order)').all();
    const ohave = new Set((ocols.results || []).map((c) => c.name));
    for (const [name, def] of ORDER_V5) {
      if (!ohave.has(name)) {
        try { await db.prepare(`ALTER TABLE kl_order ADD COLUMN ${name} ${def}`).run(); } catch (e) { /* sudah ada */ }
      }
    }
    const tcols = await db.prepare('PRAGMA table_info(kl_trip)').all();
    const thave = new Set((tcols.results || []).map((c) => c.name));
    for (const [name, def] of TRIP_V12) {
      if (!thave.has(name)) {
        try { await db.prepare(`ALTER TABLE kl_trip ADD COLUMN ${name} ${def}`).run(); } catch (e) { /* sudah ada */ }
      }
    }
    await db.batch(IDX_V2.map((s) => db.prepare(s)));
    // v11: calon_warga per akun (tabel lama tanpa kolom akun dibangun ulang; isinya follower @taksi.langit)
    const ccols = await db.prepare('PRAGMA table_info(calon_warga)').all();
    if (!(ccols.results || []).some((c) => c.name === 'akun')) {
      try {
        await db.batch([
          db.prepare("CREATE TABLE calon_warga_v11 (h TEXT NOT NULL, akun TEXT NOT NULL DEFAULT 'taksi.langit', followed_at TEXT NOT NULL DEFAULT '', imported_at TEXT NOT NULL, PRIMARY KEY (h, akun))"),
          db.prepare("INSERT OR IGNORE INTO calon_warga_v11 (h, akun, followed_at, imported_at) SELECT h, 'taksi.langit', followed_at, imported_at FROM calon_warga"),
          db.prepare('DROP TABLE calon_warga'),
          db.prepare('ALTER TABLE calon_warga_v11 RENAME TO calon_warga')
        ]);
      } catch (e) { /* isolat lain sudah memigrasi */ }
    }
    // v11: Pekan Pembukaan, warga sementara yang masih ada diperpanjang jadi 14 hari sejak dibuat
    if (v && Number(v.v) < 11 && eventAktif(Date.now())) {
      await db.prepare("UPDATE warga SET expires_at = expires_at + ? WHERE tipe = 'sementara' AND expires_at > ?").bind(TEMP_EVENT_MS - TEMP_MS, Date.now()).run();
    }
    // v9: depot bandara pindah ke kode CG (Cengkareng); Angkasa (CA) kini depot sementara di Jl. Angkasa, Kemayoran.
    if (v && Number(v.v) < 9) {
      await db.batch([
        db.prepare("UPDATE warga SET depot = 'cengkareng' WHERE depot = 'angkasa'"),
        db.prepare("UPDATE warga SET pos = 'poolcengkareng' WHERE pos = 'poolangkasa'")
      ]);
    }
    await db.prepare("INSERT INTO warga_meta (k, v) VALUES ('schema', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(SCHEMA).run();
  }
  ready = true;
}

export function pepper(env) {
  return String((env && env.WARGA_PEPPER) || 'kota-langit-v1');
}
export function normUser(u) {
  return String(u || '').trim().replace(/^@+/, '').toLowerCase();
}
export async function userHash(env, u) {
  return sha256Hex(pepper(env) + ':' + normUser(u));
}
export async function isFollower(env, db, u) {
  return db.prepare('SELECT followed_at FROM calon_warga WHERE h = ? ORDER BY followed_at DESC LIMIT 1').bind(await userHash(env, u)).first();
}

// Penerbangan berikutnya setelah waktu t (ms). Mengembalikan { at: ISO UTC, flight: 'TL-1800' }.
export function nextFlight(t = Date.now()) {
  const wib = new Date(t + WIB_MS);
  const day = Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate());
  const minutes = wib.getUTCHours() * 60 + wib.getUTCMinutes();
  let hour = SLOTS_WIB.find((h) => h * 60 > minutes);
  let base = day;
  if (hour === undefined) { hour = SLOTS_WIB[0]; base = day + 86400000; }
  const at = new Date(base + hour * 3600000 - WIB_MS).toISOString();
  return { at, flight: 'TL-' + String(hour).padStart(2, '0') + '00' };
}
export function flightOf(iso) {
  const h = new Date(new Date(iso).getTime() + WIB_MS).getUTCHours();
  return 'TL-' + String(h).padStart(2, '0') + '00';
}

function randHex(bytes) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function newKode() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return 'TL-' + String(1000 + (a[0] % 9000));
}
export const newToken = () => randHex(24);
export const tokenHash = (t) => sha256Hex('tok:' + String(t || ''));
// PIN 6 angka disimpan sebagai hash (dengan pepper + id warga), tidak pernah teks aslinya.
export const pinHash = (env, id, pin) => sha256Hex(pepper(env) + '|pin|' + id + '|' + String(pin));

export async function getMeta(db, k) {
  const r = await db.prepare('SELECT v FROM warga_meta WHERE k = ?').bind(k).first();
  return r ? r.v : '';
}
export function setMeta(db, k, v) {
  return db.prepare('INSERT INTO warga_meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, String(v));
}

// Batas laju per IP (IP tidak disimpan; hanya hash berumur pendek). Mengembalikan true jika masih boleh.
export async function allow(context, bucket, max, windowMin) {
  const db = context.env.DB;
  const ip = context.request.headers.get('CF-Connecting-IP') || 'x';
  const w = Math.floor(Date.now() / (windowMin * 60000));
  const k = bucket + ':' + (await sha256Hex(pepper(context.env) + '|ip|' + ip)).slice(0, 20) + ':' + w;
  const r = await db
    .prepare('INSERT INTO warga_cek (k, n, t) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n')
    .bind(k, Date.now())
    .first();
  if (Math.random() < 0.05) await db.prepare('DELETE FROM warga_cek WHERE t < ?').bind(Date.now() - 2 * 3600000).run();
  return !r || Number(r.n) <= max;
}

// ---------- kedaluwarsa warga sementara ----------
const alive = (w, now = Date.now()) => w && (!Number(w.expires_at) || Number(w.expires_at) > now);
export async function deleteWarga(db, ids) {
  if (!ids.length) return 0;
  const stmts = [];
  for (const id of ids) {
    stmts.push(db.prepare('DELETE FROM kl_trip WHERE warga_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM kl_order WHERE warga_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM kl_misi WHERE warga_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM kl_lencana WHERE warga_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM kl_koin WHERE warga_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM warga WHERE id = ?').bind(id));
  }
  await db.batch(stmts);
  return ids.length;
}
// Menghapus warga sementara yang sudah lewat 3 hari (bertahap, maksimal 200 per panggilan).
export async function purgeExpired(db, now = Date.now()) {
  const r = await db.prepare("SELECT id FROM warga WHERE tipe = 'sementara' AND expires_at > 0 AND expires_at <= ? LIMIT 200").bind(now).all();
  const n = await deleteWarga(db, (r.results || []).map((x) => x.id));
  // Riwayat perjalanan & buku koin disimpan 30 hari (riwayat driver); total sepanjang masa tersimpan di warga.gmv.
  await db.batch([
    db.prepare('DELETE FROM kl_trip WHERE id IN (SELECT id FROM kl_trip WHERE done_at < ? LIMIT 5000)').bind(now - 30 * 86400000),
    db.prepare('DELETE FROM kl_koin WHERE id IN (SELECT id FROM kl_koin WHERE at < ? LIMIT 5000)').bind(now - 30 * 86400000),
    db.prepare("DELETE FROM kl_order WHERE id IN (SELECT id FROM kl_order WHERE created_at < ? LIMIT 5000)").bind(now - 86400000),
    db.prepare('DELETE FROM kl_misi WHERE day < ?').bind(new Date(now - 8 * 86400000 + 7 * 3600000).toISOString().slice(0, 10))
  ]);
  return n;
}
export function maybePurge(db, p = 0.05) {
  return Math.random() < p ? purgeExpired(db).catch(() => 0) : Promise.resolve(0);
}
// Warga berdasarkan username; yang kedaluwarsa langsung dihapus dan dianggap tidak ada.
export async function getWarga(db, username) {
  const w = await db.prepare('SELECT * FROM warga WHERE username = ?').bind(normUser(username)).first();
  if (w && !alive(w)) { await deleteWarga(db, [w.id]); return null; }
  return w;
}
export async function getByToken(db, token) {
  if (!/^[0-9a-f]{48}$/.test(String(token || ''))) return null;
  const w = await db.prepare('SELECT * FROM warga WHERE token_hash = ?').bind(await tokenHash(token)).first();
  if (w && !alive(w)) { await deleteWarga(db, [w.id]); return null; }
  return w;
}
// Warga sementara yang ternyata follower dinaikkan jadi tetap.
export async function upgradeIfFollower(env, db, w) {
  // hanya akun Instagram yang dicocokkan dengan daftar follower Instagram
  if (!w || w.tipe !== 'sementara' || (w.platform || 'ig') !== 'ig') return w;
  const c = await isFollower(env, db, w.username);
  if (!c) return w;
  await db.prepare("UPDATE warga SET tipe = 'tetap', expires_at = 0, followed_at = ? WHERE id = ?").bind(c.followed_at || '', w.id).run();
  return { ...w, tipe: 'tetap', expires_at: 0, followed_at: c.followed_at || '' };
}

export async function rankOf(db, w) {
  if (!w) return null;
  const r = await db
    .prepare('SELECT COUNT(*) AS n FROM warga WHERE (expires_at = 0 OR expires_at > ?) AND (gmv > ? OR (gmv = ? AND trips > ?))')
    .bind(Date.now(), w.gmv, w.gmv, w.trips)
    .first();
  return Number(r.n) + 1;
}

export function publicWarga(w, withKode) {
  const o = {
    nomor: w.id,
    username: w.username,
    peran: w.peran,
    status: w.status,
    tipe: w.tipe || 'tetap',
    expiresAt: Number(w.expires_at) ? new Date(Number(w.expires_at)).toISOString() : '',
    arrivalAt: w.arrival_at,
    flight: flightOf(w.arrival_at),
    followedAt: w.followed_at || '',
    gmv: Number(w.gmv || 0),
    trips: Number(w.trips || 0),
    koin: Number(w.gmv || 0) - Number(w.spent || 0),
    pos: w.pos || 'akademi',
    platform: w.platform || 'ig',
    kondisi: w.kondisi == null ? 100 : Number(w.kondisi),
    latih: Number(w.latih_at || 0) > 0,
    testDrive: Number(w.td_at || 0) > 0,
    sim: w.sim_no || '',
    simAt: Number(w.sim_at || 0) ? new Date(Number(w.sim_at)).toISOString() : '',
    kerjaDay: Number(w.kerja_day || 0),
    kerjaMin: Number(w.kerja_min || 0),
    streakMin: Number(w.streak_min || 0),
    lastDone: Number(w.last_done || 0),
    restUntil: Number(w.rest_until || 0),
    dutyAt: Number(w.duty_at || 0),
    sehatDue: Number(w.sehat_due || 0) > 0,
    depot: w.depot || '',
    lambung: w.lambung || '',
    ajakN: Number(w.ajak_n || 0),
    rating: Number(w.trips) > 0 ? Math.round((10 * Number(w.rating_sum || 0)) / Number(w.trips)) / 10 : 0
  };
  const pk = pangkatOf(o.trips, o.rating);
  o.pangkat = { k: pk.k, n: pk.n, ico: pk.ico, next: pk.next ? { n: pk.next.n, trips: pk.next.trips, rating: pk.next.rating } : null, prog: pk.prog };
  if (withKode) o.kode = w.kode;
  return o;
}

export async function insertWarga(db, { username, peran, kontak, followedAt, sumber, tipe, token, now, platform }) {
  const t = now || Date.now();
  const f = nextFlight(t);
  const kode = newKode();
  const temp = tipe === 'sementara';
  await db
    .prepare(
      `INSERT INTO warga (username, peran, kontak, status, kode, followed_at, registered_at, arrival_at, sumber, tipe, expires_at, token_hash, platform)
       VALUES (?, ?, ?, 'terdaftar', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      normUser(username), peran, kontak || '', kode, followedAt || '', new Date(t).toISOString(), f.at, sumber || 'formulir',
      temp ? 'sementara' : 'tetap', temp ? t + tempMs(t) : 0, token ? await tokenHash(token) : '', platform === 'tt' ? 'tt' : 'ig'
    )
    .run();
  return db.prepare('SELECT * FROM warga WHERE username = ?').bind(normUser(username)).first();
}

// Setelah impor: pendaftar daftar tunggu yang ternyata ada di daftar follower dipindahkan jadi warga tetap.
export async function promoteWaitlist(env, db) {
  const rows = await db
    .prepare("SELECT id, name, contact, interest_level FROM pendaftaran_mitra WHERE source = ? AND status = 'waitlist' ORDER BY id")
    .bind(WAITLIST_SOURCE)
    .all()
    .catch(() => ({ results: [] }));
  let moved = 0;
  for (const r of rows.results || []) {
    const u = normUser(r.name);
    if (!/^[a-z0-9._]{1,30}$/.test(u)) continue;
    const c = await isFollower(env, db, u);
    if (!c) continue;
    const exists = await getWarga(db, u);
    if (!exists) {
      const peran = r.interest_level === 'Langsung coba jadi driver' ? 'Langsung coba jadi driver' : 'Penumpang dulu';
      await insertWarga(db, { username: u, peran, kontak: r.contact, followedAt: c.followed_at, sumber: 'daftar tunggu', tipe: 'tetap' });
      moved++;
    }
    await db.prepare("UPDATE pendaftaran_mitra SET status = 'dipindah' WHERE id = ?").bind(r.id).run();
  }
  return moved;
}
// Setelah impor: warga sementara yang ternyata follower dinaikkan jadi tetap.
// Dicek per 100 (satu query IN per kelompok) supaya tetap cepat walau warga sementara sangat banyak.
export async function upgradeTemps(env, db) {
  const rows = await db.prepare("SELECT id, username FROM warga WHERE tipe = 'sementara' AND platform = 'ig' AND expires_at > ?").bind(Date.now()).all();
  const list = rows.results || [];
  let n = 0;
  for (let i = 0; i < list.length; i += 100) {
    const part = list.slice(i, i + 100);
    const hs = await Promise.all(part.map((w) => userHash(env, w.username)));
    const found = await db.prepare(`SELECT h, followed_at FROM calon_warga WHERE h IN (${hs.map(() => '?').join(',')})`).bind(...hs).all();
    const map = new Map((found.results || []).map((r) => [r.h, r.followed_at || '']));
    const stmts = [];
    part.forEach((w, k) => {
      if (map.has(hs[k])) stmts.push(db.prepare("UPDATE warga SET tipe = 'tetap', expires_at = 0, followed_at = ? WHERE id = ?").bind(map.get(hs[k]), w.id));
    });
    if (stmts.length) await db.batch(stmts);
    n += stmts.length;
  }
  return n;
}

export async function counts(db) {
  const now = Date.now();
  const r = await db
    .prepare(
      `SELECT (SELECT COUNT(DISTINCT h) FROM calon_warga) AS calon,
              (SELECT COUNT(*) FROM warga WHERE tipe = 'tetap') AS tetap,
              (SELECT COUNT(*) FROM warga WHERE tipe = 'sementara' AND expires_at > ?) AS sementara,
              (SELECT COUNT(*) FROM warga WHERE status = 'asli') AS asli`
    )
    .bind(now)
    .first();
  const tetap = Number(r.tetap), sementara = Number(r.sementara);
  return { calon: Number(r.calon), tetap, sementara, warga: tetap + sementara, asli: Number(r.asli) };
}

// Kota Langit · logika bersama warga (dipakai /api/warga dan /api/admin-warga).
//
// Privasi:
// - Follower yang belum mendaftar hanya disimpan sebagai hash SHA-256 (username + WARGA_PEPPER), tanpa teks aslinya.
// - Username baru tersimpan apa adanya setelah pemiliknya sendiri mendaftar lewat formulir.
// - Pengecekan publik hanya menjawab ya/tidak untuk username yang diketik persis, dengan batas laju per IP (IP di-hash).
import { sha256Hex } from './_utils.js';

export const WAITLIST_SOURCE = 'kota-langit-waitlist';
export const SLOTS_WIB = [6, 12, 18]; // jadwal penerbangan kedatangan (jam WIB)
const WIB_MS = 7 * 3600 * 1000;

const DDL = [
  `CREATE TABLE IF NOT EXISTS calon_warga (
    h TEXT PRIMARY KEY,
    followed_at TEXT NOT NULL DEFAULT '',
    imported_at TEXT NOT NULL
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
  `CREATE TABLE IF NOT EXISTS warga_cek (k TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL)`
];

let ready = false;
// Tabel dibuat otomatis saat pertama dipakai (sama dengan migrations/0004_warga.sql), jadi fitur langsung jalan setelah deploy.
export async function ensureTables(db) {
  if (ready) return;
  await db.batch(DDL.map((s) => db.prepare(s)));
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

export function newKode() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return 'TL-' + String(1000 + (a[0] % 9000));
}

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

export function publicWarga(w, withKode) {
  const o = {
    nomor: w.id,
    username: w.username,
    peran: w.peran,
    status: w.status,
    arrivalAt: w.arrival_at,
    flight: flightOf(w.arrival_at),
    followedAt: w.followed_at || ''
  };
  if (withKode) o.kode = w.kode;
  return o;
}

export async function insertWarga(db, { username, peran, kontak, followedAt, sumber, now }) {
  const t = now || Date.now();
  const f = nextFlight(t);
  const kode = newKode();
  await db
    .prepare(
      `INSERT INTO warga (username, peran, kontak, status, kode, followed_at, registered_at, arrival_at, sumber)
       VALUES (?, ?, ?, 'terdaftar', ?, ?, ?, ?, ?)`
    )
    .bind(normUser(username), peran, kontak || '', kode, followedAt || '', new Date(t).toISOString(), f.at, sumber || 'formulir')
    .run();
  return db.prepare('SELECT * FROM warga WHERE username = ?').bind(normUser(username)).first();
}

// Setelah impor: pendaftar daftar tunggu yang ternyata ada di daftar follower dipindahkan jadi warga.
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
    const c = await db.prepare('SELECT followed_at FROM calon_warga WHERE h = ?').bind(await userHash(env, u)).first();
    if (!c) continue;
    const exists = await db.prepare('SELECT id FROM warga WHERE username = ?').bind(u).first();
    if (!exists) {
      const peran = r.interest_level === 'Langsung coba jadi driver' ? 'Langsung coba jadi driver' : 'Penumpang dulu';
      await insertWarga(db, { username: u, peran, kontak: r.contact, followedAt: c.followed_at, sumber: 'daftar tunggu' });
      moved++;
    }
    await db.prepare("UPDATE pendaftaran_mitra SET status = 'dipindah' WHERE id = ?").bind(r.id).run();
  }
  return moved;
}

export async function counts(db) {
  const r = await db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM calon_warga) AS calon,
              (SELECT COUNT(*) FROM warga) AS warga,
              (SELECT COUNT(*) FROM warga WHERE status = 'asli') AS asli`
    )
    .first();
  return { calon: Number(r.calon), warga: Number(r.warga), asli: Number(r.asli) };
}

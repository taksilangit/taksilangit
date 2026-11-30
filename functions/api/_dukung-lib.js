// Dukungan (donasi) Taksi Langit: riwayat, awan nama di Kota Langit, dan tampilan koin.
// Nama pendukung hanya tampil di awan bila tidak anonim dan lolos saringan kata tidak pantas.
// Nominal tidak pernah tampil dalam rupiah: diringkas menjadi koin (1 koin = 1 Kopi Awan = Rp15.000).
import { isClean } from './_saring.js';
import { GAME_RATE } from '../../kota-langit/peta.js';

export const RP_PER_KOIN = 15000; // 1 Kopi Awan di Trakteer
export const HARI_PER_KOIN = 2; // lama tayang awan: 2 hari Kota Langit per koin (Rp15.000)
export const MAX_HARI = 365; // ±6 hari nyata
export const AWAN_MAX = 40; // nama aktif yang dikirim ke game (bergantian 5 sekaligus)
// 1 hari Kota Langit = 1440 menit game; GAME_RATE menit game per detik nyata (0,5 -> 48 menit nyata)
export const GAME_DAY_MS = (1440 * 1000) / GAME_RATE;

let ready = false;
export async function ensureDukung(db) {
  if (ready) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS kl_dukung (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      src TEXT NOT NULL DEFAULT 'manual',
      trx TEXT UNIQUE,
      nama TEXT NOT NULL DEFAULT '',
      anon INTEGER NOT NULL DEFAULT 0,
      rp INTEGER NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT '',
      qty INTEGER NOT NULL DEFAULT 0,
      pesan TEXT NOT NULL DEFAULT '',
      at INTEGER NOT NULL,
      tayang_until INTEGER NOT NULL DEFAULT 0,
      hidden INTEGER NOT NULL DEFAULT 0
    )`
  ).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS kl_dukung_at ON kl_dukung (at)').run();
  ready = true;
}

const ANON = /^(seseorang|anonim|anonymous|someone|hamba allah|nn|n\/a|-|\.)$/i;
export function cleanNama(s) {
  return String(s || '').replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
}
export const isAnon = (nama) => !nama || ANON.test(nama) || !isClean(nama);

// "Rp 5.000" / 5000 / "5000" -> 5000
export function parseRp(v) {
  if (typeof v === 'number') return Math.max(0, Math.round(v));
  const d = String(v || '').replace(/[^0-9]/g, '');
  return d ? Math.min(1e10, parseInt(d, 10)) : 0;
}

export const koinOf = (rp) => Math.max(1, Math.round(Number(rp || 0) / RP_PER_KOIN));
export function fmtKoin(k) {
  k = Number(k || 0);
  const f = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
  if (k >= 1e6) return f(k / 1e6) + 'jt';
  if (k >= 1e3) return f(k / 1e3) + 'rb';
  return String(k);
}
export const hariOf = (rp) => Math.max(1, Math.min(MAX_HARI, Math.floor((Number(rp || 0) * HARI_PER_KOIN) / RP_PER_KOIN)));

// Simpan satu dukungan. Lama tayang ditambahkan ke sisa tayang nama yang sama (nama sama = diperpanjang).
// Mengembalikan { ok, dup, id }.
export async function addDukung(db, d) {
  await ensureDukung(db);
  const now = Date.now();
  const nama = cleanNama(d.nama);
  const anon = d.anon || isAnon(nama) ? 1 : 0;
  const rp = parseRp(d.rp);
  let until = 0;
  if (!anon) {
    const prev = await db
      .prepare('SELECT MAX(tayang_until) AS u FROM kl_dukung WHERE anon = 0 AND hidden = 0 AND lower(nama) = lower(?)')
      .bind(nama)
      .first();
    until = Math.max(now, Number((prev && prev.u) || 0)) + hariOf(rp) * GAME_DAY_MS;
  }
  const trx = d.trx ? String(d.trx).slice(0, 80) : null;
  if (trx) {
    const ex = await db.prepare('SELECT id FROM kl_dukung WHERE trx = ?').bind(trx).first();
    if (ex) return { ok: true, dup: true, id: ex.id };
  }
  const r = await db
    .prepare('INSERT INTO kl_dukung (src, trx, nama, anon, rp, unit, qty, pesan, at, tayang_until) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(d.src || 'manual', trx, nama, anon, rp, String(d.unit || '').slice(0, 30), Math.max(0, parseInt(d.qty, 10) || 0), String(d.pesan || '').slice(0, 500), Number(d.at) || now, until)
    .run();
  return { ok: true, dup: false, id: r.meta.last_row_id };
}

// Data publik: awan aktif (nama saja) + riwayat ringkas dalam koin.
export async function publicDukung(db) {
  await ensureDukung(db);
  const now = Date.now();
  const [aw, rw, tot] = await Promise.all([
    db.prepare(
      `SELECT nama, MAX(tayang_until) AS u FROM kl_dukung WHERE anon = 0 AND hidden = 0 AND tayang_until > ?
       GROUP BY lower(nama) ORDER BY u DESC LIMIT ?`
    ).bind(now, AWAN_MAX).all(),
    db.prepare('SELECT nama, anon, rp, at, tayang_until FROM kl_dukung WHERE hidden = 0 ORDER BY at DESC LIMIT 30').all(),
    db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(rp), 0) AS rp FROM kl_dukung WHERE hidden = 0').first()
  ]);
  const awan = (aw.results || []).map((r) => ({ n: r.nama, sampai: Number(r.u) }));
  const riwayat = (rw.results || []).map((r) => {
    const k = koinOf(r.rp);
    return { n: r.anon ? '' : r.nama, k, kt: fmtKoin(k), t: Number(r.at), awan: !r.anon && Number(r.tayang_until) > now };
  });
  const totalKoin = Number(tot && tot.rp) ? koinOf(tot.rp) : 0;
  return { awan, riwayat, total: { n: Number((tot && tot.n) || 0), k: totalKoin, kt: fmtKoin(totalKoin) } };
}

// Payload webhook Trakteer: datar ({ supporter_name, quantity, price, ... }) atau dibungkus { data: {...} }.
export function fromTrakteer(body) {
  const p = body && typeof body === 'object' && body.data && typeof body.data === 'object' ? body.data : body || {};
  const rp = parseRp(p.price) || parseRp(p.net_amount) || (parseInt(p.quantity, 10) || 0) * 5000;
  const at = Date.parse(p.created_at || '');
  return {
    src: 'trakteer',
    // tanpa transaction_id: kunci dari waktu + nama + nominal supaya kiriman ulang tidak tercatat dua kali
    trx: p.transaction_id || p.id || (p.created_at ? 'k:' + [p.created_at, p.supporter_name, p.price, p.quantity].join('|') : null),
    nama: p.supporter_name,
    rp,
    unit: p.unit,
    qty: p.quantity,
    pesan: p.supporter_message,
    at: Number.isFinite(at) ? at : Date.now()
  };
}

export function safeEq(a, b) {
  a = String(a || ''); b = String(b || '');
  if (!a || !b || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

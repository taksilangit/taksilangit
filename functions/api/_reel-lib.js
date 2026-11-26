// Penyimpanan Reel otomatis Kota Langit (@kota.taksilangit) di D1.
// Instagram butuh URL video publik saat memposting, jadi video harian disimpan sementara di sini
// (dipotong 1,5 MB per baris karena batas ukuran baris D1) dan disajikan di /reel/<nama>.
// Hanya beberapa file terbaru yang disimpan.
import { safeEq } from './_dukung-lib.js';

export const CHUNK = 1500000;
export const KEEP = 4; // file terbaru yang disimpan (video + sampul)
export const MAX_BYTES = 60 * 1024 * 1024;
const TYPES = { mp4: 'video/mp4', jpg: 'image/jpeg' };

let ready = false;
export async function ensureReel(db) {
  if (ready) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS kl_reel_file (
      nama TEXT NOT NULL, part INTEGER NOT NULL, data BLOB NOT NULL,
      PRIMARY KEY (nama, part))`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS kl_reel_meta (
      nama TEXT PRIMARY KEY, type TEXT NOT NULL, size INTEGER NOT NULL, parts INTEGER NOT NULL, at INTEGER NOT NULL)`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS kl_reel_log (
      id TEXT PRIMARY KEY, tema TEXT NOT NULL DEFAULT '', media_id TEXT NOT NULL DEFAULT '',
      caption TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL)`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS kl_ig_balas (
      comment_id TEXT PRIMARY KEY, aksi TEXT NOT NULL DEFAULT 'balas', at INTEGER NOT NULL)`
  ).run();
  // kalender rencana Instagram (antrean @taksi.langit & slot manual) dan status agen untuk Kantor Visual admin
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS kl_ig_rencana (
      id TEXT PRIMARY KEY, akun TEXT NOT NULL, waktu INTEGER NOT NULL, judul TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'rencana', link TEXT NOT NULL DEFAULT '', sumber TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL)`
  ).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS kl_ig_rencana_waktu ON kl_ig_rencana (waktu)').run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS kl_agen (
      id TEXT PRIMARY KEY, status TEXT NOT NULL, catatan TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL)`
  ).run();
  ready = true;
}

export const AKUN_IG_KAL = ['kota.taksilangit', 'taksi.langit'];
const STATUS_RENCANA = ['rencana', 'menunggu', 'perlu cek', 'terposting', 'gagal', 'batal'];
// satu baris rencana dari agen/admin -> nilai bersih (atau null)
export function cleanRencana(x, sumber) {
  const akun = String(x.akun || '').replace(/^@/, '');
  const waktu = typeof x.waktu === 'number' ? x.waktu : Date.parse(String(x.waktu || ''));
  if (!AKUN_IG_KAL.includes(akun) || !Number.isFinite(waktu)) return null;
  const id = String(x.id || `${akun}-${waktu}`).replace(/[^\w.:-]/g, '').slice(0, 80);
  const st = String(x.status || 'rencana').toLowerCase();
  const link = /^https:\/\/(www\.)?instagram\.com\//.test(String(x.link || '')) ? String(x.link).slice(0, 200) : '';
  return { id, akun, waktu, judul: String(x.judul || '').replace(/[<>]/g, '').slice(0, 160), status: STATUS_RENCANA.includes(st) ? st : 'rencana', link, sumber: String(sumber || '').slice(0, 20) };
}
export async function upsertRencana(db, rows) {
  if (!rows.length) return 0;
  const now = Date.now();
  await db.batch(rows.map((r) => db.prepare('INSERT INTO kl_ig_rencana (id, akun, waktu, judul, status, link, sumber, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET akun = excluded.akun, waktu = excluded.waktu, judul = excluded.judul, status = excluded.status, link = excluded.link, sumber = excluded.sumber, at = excluded.at')
    .bind(r.id, r.akun, r.waktu, r.judul, r.status, r.link, r.sumber, now)));
  return rows.length;
}

// nama file: huruf kecil, angka, tanda hubung; berakhiran .mp4 atau .jpg
export function cleanNama(n) {
  const m = /^([a-z0-9][a-z0-9-]{0,60})\.(mp4|jpg)$/.exec(String(n || ''));
  return m ? { nama: m[0], type: TYPES[m[2]] } : null;
}

export function authed(request, env) {
  const secret = String(env.REEL_TOKEN || '').trim();
  if (!secret) return false;
  const h = String(request.headers.get('Authorization') || '');
  const tok = h.startsWith('Bearer ') ? h.slice(7).trim() : String(request.headers.get('X-Reel-Token') || '').trim();
  return safeEq(tok, secret);
}

// Unggah bertahap: satu potongan per permintaan (hemat CPU/memori Worker). Potongan terakhir menulis metadata.
export async function putPart(db, nama, type, part, parts, size, buf) {
  if (part === 0) {
    await db.prepare('DELETE FROM kl_reel_meta WHERE nama = ?').bind(nama).run();
    await db.prepare('DELETE FROM kl_reel_file WHERE nama = ?').bind(nama).run();
  }
  await db.prepare('INSERT OR REPLACE INTO kl_reel_file (nama, part, data) VALUES (?, ?, ?)').bind(nama, part, new Uint8Array(buf)).run();
  if (part !== parts - 1) return { nama, part, parts, done: false };
  const n = await db.prepare('SELECT COUNT(*) AS n FROM kl_reel_file WHERE nama = ?').bind(nama).first();
  if (Number(n.n) !== parts) return { nama, part, parts, done: false, error: 'potongan belum lengkap' };
  await db.prepare('INSERT INTO kl_reel_meta (nama, type, size, parts, at) VALUES (?, ?, ?, ?, ?)').bind(nama, type, size, parts, Date.now()).run();
  await prune(db);
  return { nama, size, parts, done: true };
}
async function prune(db) {
  const old = await db.prepare('SELECT nama FROM kl_reel_meta ORDER BY at DESC LIMIT -1 OFFSET ?').bind(KEEP).all();
  for (const r of old.results || []) {
    await db.prepare('DELETE FROM kl_reel_file WHERE nama = ?').bind(r.nama).run();
    await db.prepare('DELETE FROM kl_reel_meta WHERE nama = ?').bind(r.nama).run();
  }
}

export async function putFile(db, nama, type, buf) {
  const bytes = new Uint8Array(buf);
  const parts = Math.max(1, Math.ceil(bytes.length / CHUNK));
  // satu potongan per permintaan D1 (batas ukuran permintaan); metadata ditulis terakhir supaya file setengah jadi tidak tersaji
  await db.prepare('DELETE FROM kl_reel_meta WHERE nama = ?').bind(nama).run();
  await db.prepare('DELETE FROM kl_reel_file WHERE nama = ?').bind(nama).run();
  for (let i = 0; i < parts; i++) {
    await db.prepare('INSERT INTO kl_reel_file (nama, part, data) VALUES (?, ?, ?)').bind(nama, i, bytes.subarray(i * CHUNK, (i + 1) * CHUNK)).run();
  }
  await db.prepare('INSERT INTO kl_reel_meta (nama, type, size, parts, at) VALUES (?, ?, ?, ?, ?)').bind(nama, type, bytes.length, parts, Date.now()).run();
  // buang file lama
  const old = await db.prepare('SELECT nama FROM kl_reel_meta ORDER BY at DESC LIMIT -1 OFFSET ?').bind(KEEP).all();
  for (const r of old.results || []) {
    await db.batch([
      db.prepare('DELETE FROM kl_reel_file WHERE nama = ?').bind(r.nama),
      db.prepare('DELETE FROM kl_reel_meta WHERE nama = ?').bind(r.nama)
    ]);
  }
  return { nama, size: bytes.length, parts };
}

const toU8 = (d) => (d instanceof Uint8Array ? d : d instanceof ArrayBuffer ? new Uint8Array(d) : Array.isArray(d) ? Uint8Array.from(d) : new Uint8Array(d));

// Membaca file utuh atau sebagian (Range). Mengembalikan Response.
export async function serveFile(db, request, nama) {
  const meta = await db.prepare('SELECT * FROM kl_reel_meta WHERE nama = ?').bind(nama).first();
  if (!meta) return new Response('Tidak ditemukan', { status: 404 });
  const size = Number(meta.size);
  let start = 0, end = size - 1, status = 200;
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (range && (range[1] || range[2])) {
    if (range[1]) { start = +range[1]; if (range[2]) end = Math.min(size - 1, +range[2]); }
    else { start = Math.max(0, size - +range[2]); }
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    status = 206;
  }
  const p0 = Math.floor(start / CHUNK), p1 = Math.floor(end / CHUNK);
  const h = { 'Content-Type': meta.type, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=86400' };
  if (status === 206) h['Content-Range'] = `bytes ${start}-${end}/${size}`;
  if (request.method === 'HEAD') return new Response(null, { status, headers: h });
  // dialirkan per potongan: satu baca D1 per 1,5 MB supaya hemat memori dan tidak melewati batas hasil query
  let part = p0;
  const body = new ReadableStream({
    async pull(ctrl) {
      if (part > p1) { ctrl.close(); return; }
      const r = await db.prepare('SELECT data FROM kl_reel_file WHERE nama = ? AND part = ?').bind(nama, part).first();
      if (!r) { ctrl.error(new Error('potongan hilang')); return; }
      const d = toU8(r.data), base = part * CHUNK;
      const s = Math.max(start, base) - base, e = Math.min(end + 1, base + d.length) - base;
      if (e > s) ctrl.enqueue(s === 0 && e === d.length ? d : d.subarray(s, e));
      part++;
    }
  });
  // FixedLengthStream (Workers) menjaga Content-Length tetap terkirim walau isi dialirkan
  if (typeof FixedLengthStream !== 'undefined') {
    const fl = new FixedLengthStream(end - start + 1);
    body.pipeTo(fl.writable).catch(() => {});
    return new Response(fl.readable, { status, headers: h });
  }
  return new Response(body, { status, headers: h });
}

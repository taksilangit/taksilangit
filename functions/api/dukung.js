import { jsonRes, verifyAdminHeader } from './_utils.js';
import { ensureDukung, addDukung, publicDukung, fromTrakteer, safeEq, cleanNama, koinOf, fmtKoin } from './_dukung-lib.js';

// /api/dukung
// GET              : publik, awan nama aktif + riwayat ringkas (koin), di-cache 60 detik.
// GET  ?admin=1    : admin (X-Admin-Pin), riwayat lengkap termasuk nominal & pesan.
// POST + X-Webhook-Token : webhook Trakteer (token disimpan di env TRAKTEER_TOKEN).
// POST + X-Admin-Pin     : admin: tambah (manual/QRIS), sembunyi, tampil, hapus.
const CACHE_KEY = (origin) => new Request(origin + '/api/dukung?pub=1');
const cacheOf = () => (typeof caches !== 'undefined' ? caches.default : null);
async function purge(url) {
  const c = cacheOf();
  if (c) try { await c.delete(CACHE_KEY(new URL(url).origin)); } catch (e) {}
}

export async function onRequestGet(context) {
  const db = context.env.DB;
  const url = new URL(context.request.url);
  try {
    if (url.searchParams.get('admin')) {
      if (!verifyAdminHeader(context.request, context.env)) return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
      await ensureDukung(db);
      const r = await db.prepare('SELECT * FROM kl_dukung ORDER BY at DESC LIMIT 300').all();
      const list = (r.results || []).map((x) => ({ ...x, koin: koinOf(x.rp), kt: fmtKoin(koinOf(x.rp)) }));
      return jsonRes({ ok: true, list, webhook: !!String(context.env.TRAKTEER_TOKEN || '').trim() });
    }
    const cache = cacheOf(), key = CACHE_KEY(url.origin);
    if (cache) { const hit = await cache.match(key); if (hit) return hit; }
    const data = await publicDukung(db);
    const res = new Response(JSON.stringify({ ok: true, ...data }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' }
    });
    if (cache && context.waitUntil) context.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memuat data dukungan.' }, 500);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.DB;
  const raw = await request.text();
  if (raw.length > 16000) return jsonRes({ ok: false, error: 'Terlalu besar.' }, 413);
  let body = {};
  try { body = raw ? JSON.parse(raw) : {}; } catch (e) { return jsonRes({ ok: false, error: 'JSON tidak valid.' }, 400); }

  // ---------- webhook Trakteer ----------
  const tok = request.headers.get('X-Webhook-Token');
  if (tok !== null) {
    const secret = String(env.TRAKTEER_TOKEN || '').trim();
    if (!secret) return jsonRes({ ok: false, error: 'Webhook belum diaktifkan.' }, 503);
    if (!safeEq(tok.trim(), secret)) return jsonRes({ ok: false, error: 'Token tidak valid.' }, 401);
    try {
      const r = await addDukung(db, fromTrakteer(body));
      await purge(request.url);
      return jsonRes({ ok: true, dup: r.dup });
    } catch (e) {
      return jsonRes({ ok: false, error: 'Gagal menyimpan.' }, 500);
    }
  }

  // ---------- admin ----------
  if (!verifyAdminHeader(request, env)) return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  try {
    await ensureDukung(db);
    const action = String(body.action || '');
    const id = Number(body.id || 0);
    if (action === 'tambah') {
      const nama = cleanNama(body.nama);
      const rp = Math.round(Number(body.rp || 0));
      if (!(rp >= 1000 && rp <= 100000000)) return jsonRes({ ok: false, error: 'Nominal minimal Rp1.000.' }, 400);
      if (!nama && !body.anon) return jsonRes({ ok: false, error: 'Isi nama, atau centang anonim.' }, 400);
      const r = await addDukung(db, { src: body.src === 'trakteer' ? 'trakteer' : 'qris', nama, anon: !!body.anon, rp, pesan: body.pesan });
      await purge(request.url);
      return jsonRes({ ok: true, id: r.id });
    }
    if (!Number.isInteger(id) || id <= 0) return jsonRes({ ok: false, error: 'ID tidak valid.' }, 400);
    if (action === 'sembunyi' || action === 'tampil') {
      await db.prepare('UPDATE kl_dukung SET hidden = ? WHERE id = ?').bind(action === 'sembunyi' ? 1 : 0, id).run();
    } else if (action === 'hapus') {
      await db.prepare('DELETE FROM kl_dukung WHERE id = ?').bind(id).run();
    } else return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
    await purge(request.url);
    return jsonRes({ ok: true });
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memproses.' }, 500);
  }
}

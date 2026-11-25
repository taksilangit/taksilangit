import { jsonRes } from './_utils.js';
import { ensureTables } from './_warga-lib.js';
import { displayName } from './_saring.js';
import { padKey, lambungOf } from '../../kota-langit/peta.js';
import { pangkatOf } from '../../kota-langit/progres.js';

// GET /api/kota -> kehidupan Kota Langit secara realtime: taksi warga yang sedang aktif (detak 90 detik terakhir)
// beserta order yang sedang dijalankan. Hanya nama tampilan yang sudah disaring; username asli & token tidak pernah dikirim.
// Di-cache 3 detik di tepi supaya ramai pengunjung tetap ringan.
const ACTIVE_MS = 90000;
const MAX_CARS = 60;

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const key = new Request(url.origin + '/api/kota');
    if (cache) {
      const hit = await cache.match(key);
      if (hit) return hit;
    }
    const db = context.env.DB;
    await ensureTables(db);
    const now = Date.now();
    const r = await db
      .prepare(
        `SELECT w.id, w.username, w.state, w.pos, w.kondisi, w.depot, w.lambung, w.trips, w.rating_sum,
                o.src, o.pickup, o.dest, o.created_at, o.min_ms, o.tol
         FROM warga w
         LEFT JOIN kl_order o ON o.warga_id = w.id AND o.status = 'buka' AND o.created_at > ?
         WHERE w.last_seen > ? AND w.state != '' AND (w.expires_at = 0 OR w.expires_at > ?)
         ORDER BY w.last_seen DESC LIMIT ?`
      )
      .bind(now - 15 * 60000, now - ACTIVE_MS, now, MAX_CARS)
      .all();
    const cars = (r.results || []).map((w) => {
      const c = { id: w.id, nama: displayName(w), lambung: lambungOf(w.depot, w.lambung), pangkat: pangkatOf(Number(w.trips || 0), Number(w.trips) ? Number(w.rating_sum) / Number(w.trips) : 0).ico, state: w.state, pos: padKey(w.pos) };
      if (w.created_at) c.order = { src: padKey(w.src || w.pos), pickup: w.pickup, dest: w.dest, age: now - Number(w.created_at), tol: !!w.tol };
      return c;
    });
    const res = new Response(JSON.stringify({ ok: true, now, cars }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3' }
    });
    if (cache && context.waitUntil) context.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memuat kota.' }, 500);
  }
}

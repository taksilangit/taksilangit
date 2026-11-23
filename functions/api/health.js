import { jsonRes } from './_utils.js';

// Cek kesehatan situs untuk pemantauan. Publik, tanpa data pribadi.
export const VERSION = 'v62';

export async function onRequestGet(context) {
  const out = { ok: true, version: VERSION, time: new Date().toISOString(), db: false, snapshot: null };
  try {
    const t0 = Date.now();
    await context.env.DB.prepare('SELECT 1').first();
    out.db = true;
    out.dbMs = Date.now() - t0;
    const row = await context.env.DB
      .prepare("SELECT updated_at FROM owner_items WHERE collection = 'DriverPublic' AND json_extract(data, '$.snapKey') = 'latest' ORDER BY updated_at DESC LIMIT 1")
      .first();
    out.snapshot = row ? { exists: true, updatedAt: row.updated_at } : { exists: false };
  } catch (e) {
    out.ok = false;
    out.error = 'Database tidak dapat diakses.';
  }
  return jsonRes(out, out.ok ? 200 : 503);
}

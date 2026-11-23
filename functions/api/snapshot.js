import { jsonRes } from './_utils.js';

// Snapshot halaman publik (hasil "Terbitkan" dari panel pemilik). Publik, hanya baca.
// exists=false  -> belum ada baris sama sekali (frontend memakai cache/seed).
// exists=true, snapshot=null -> publikasi sudah ditarik.
export async function onRequestGet(context) {
  try {
    const row = await context.env.DB
      .prepare(
        "SELECT id, data FROM owner_items WHERE collection = 'DriverPublic' AND json_extract(data, '$.snapKey') = 'latest' ORDER BY updated_at DESC, rowid DESC LIMIT 1"
      )
      .first();
    if (!row) return jsonRes({ ok: true, exists: false, id: null, snapshot: null, publishedAt: '' });
    let data = {};
    try {
      data = JSON.parse(row.data);
    } catch (e) {
      data = {};
    }
    // Privasi: jam perjalanan penumpang tidak ikut ke publik.
    const snap = data.snapshot || null;
    if (snap && Array.isArray(snap.recentTrips)) {
      for (const t of snap.recentTrips) if (t && typeof t === 'object') delete t.time;
    }
    return jsonRes({
      ok: true,
      exists: true,
      id: row.id,
      snapshot: snap,
      publishedAt: data.publishedAt || ''
    });
  } catch (err) {
    return jsonRes({ ok: false, error: 'Gagal memuat snapshot publik.' }, 500);
  }
}

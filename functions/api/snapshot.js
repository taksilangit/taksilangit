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
    return jsonRes({
      ok: true,
      exists: true,
      id: row.id,
      snapshot: data.snapshot || null,
      publishedAt: data.publishedAt || ''
    });
  } catch (err) {
    return jsonRes({ ok: false, error: 'Gagal memuat snapshot publik.' }, 500);
  }
}

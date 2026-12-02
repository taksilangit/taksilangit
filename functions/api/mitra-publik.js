import { jsonRes } from './_utils.js';

// Daftar mitra untuk halaman depan (tab Daftar Driver), langsung dari database.
// PRIVASI: yang keluar dari sini hanya nama samaran (huruf depan tiap kata + ***), depot, dan status.
// Nama asli, nomor WA, nomor SIM, dan catatan tidak pernah dikirim. Yang batal (rejected) dan baris
// non-rekrutmen tidak ikut. Status: 'ok' = Sudah Bergabung, 'pr' = Dalam Proses (Baru/Potensial/Proses/Verifikasi DE/Menunggu Unit).

const DEPOT_NONE = 'Depot menyusul';

export function maskName(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + '***')
    .join(' ');
}

export async function onRequestGet(context) {
  try {
    const r = await context.env.DB
      .prepare(
        `SELECT name, depot, status, updated_at, submitted_at FROM pendaftaran_mitra
         WHERE source NOT IN ('kota-langit-waitlist', 'campaign-interest-modal') AND status != 'rejected'
         ORDER BY id`
      )
      .all();
    const rows = r.results || [];
    let last = '';
    const list = rows.map((x) => {
      const t = String(x.updated_at || x.submitted_at || '');
      if (t > last) last = t;
      const d = String(x.depot || '').trim();
      return [maskName(x.name), d && d !== 'Belum tahu' ? d : DEPOT_NONE, x.status === 'bergabung' ? 'ok' : 'pr'];
    });
    return new Response(JSON.stringify({ ok: true, list, updatedAt: last }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=120' }
    });
  } catch (e) {
    return jsonRes({ ok: false, error: 'Daftar mitra belum bisa dimuat.' }, 500);
  }
}

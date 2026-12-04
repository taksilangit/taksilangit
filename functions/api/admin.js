import { jsonRes, verifyAdminHeader } from './_utils.js';

// Admin pendaftaran calon mitra Green SM (PIN lewat header X-Admin-Pin).
// Hanya rekrutmen sungguhan. Akun permainan Kota Langit ada di tabel warga (bagian Kota Langit di admin),
// jadi baris lama daftar tunggu Kota Langit dan minat kampanye tidak ikut ditampilkan di sini.
// Status: pending = Baru, approved = Proses, undangan = Tunggu Undangan, depot = Interview di Depot, training = Training,
// unit = Menunggu Unit, bergabung = Sudah Bergabung, rejected = Batal. Ubah status lengkap ada di /kelola/.

export async function onRequestGet(context) {
  if (!verifyAdminHeader(context.request, context.env)) {
    return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  }
  try {
    const apps = await context.env.DB
      .prepare("SELECT * FROM pendaftaran_mitra WHERE source NOT IN ('kota-langit-waitlist', 'campaign-interest-modal') ORDER BY id DESC LIMIT 300")
      .all();
    let visits = null;
    try {
      const since = new Date(Date.now() + 7 * 3600 * 1000 - 29 * 86400000).toISOString().slice(0, 10);
      const [daily, pages, srcs] = await Promise.all([
        context.env.DB.prepare('SELECT day, SUM(views) AS views, SUM(visitors) AS visitors FROM kunjungan WHERE day >= ? GROUP BY day ORDER BY day DESC').bind(since).all(),
        context.env.DB.prepare("SELECT path, SUM(views) AS views FROM kunjungan WHERE day >= ? GROUP BY path ORDER BY views DESC LIMIT 12").bind(since).all(),
        context.env.DB.prepare("SELECT src, SUM(views) AS views FROM kunjungan WHERE day >= ? AND src != '' GROUP BY src ORDER BY views DESC LIMIT 12").bind(since).all()
      ]);
      visits = { daily: daily.results || [], pages: pages.results || [], srcs: srcs.results || [] };
    } catch (e) { /* tabel belum dibuat */ }
    return jsonRes({ ok: true, applications: apps.results || [], visits });
  } catch (err) {
    return jsonRes({ ok: false, error: 'Gagal memuat data pendaftar.' }, 500);
  }
}

export async function onRequestPost(context) {
  if (!verifyAdminHeader(context.request, context.env)) {
    return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  }
  try {
    const db = context.env.DB;
    const body = await context.request.json();
    const action = String(body.action || '');
    const id = Number(body.id || 0);
    if (!Number.isInteger(id) || id <= 0) return jsonRes({ ok: false, error: 'ID pendaftar tidak valid.' }, 400);

    if (action === 'approve') {
      await db.prepare("UPDATE pendaftaran_mitra SET status = 'approved' WHERE id = ?").bind(id).run();
      return jsonRes({ ok: true });
    }
    if (action === 'join') {
      await db.prepare("UPDATE pendaftaran_mitra SET status = 'bergabung' WHERE id = ?").bind(id).run();
      return jsonRes({ ok: true });
    }
    if (action === 'reject') {
      await db.prepare("UPDATE pendaftaran_mitra SET status = 'rejected' WHERE id = ?").bind(id).run();
      return jsonRes({ ok: true });
    }
    if (action === 'delete_app') {
      await db.prepare('DELETE FROM pendaftaran_mitra WHERE id = ?').bind(id).run();
      return jsonRes({ ok: true });
    }
    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (err) {
    return jsonRes({ ok: false, error: 'Gagal memproses permintaan admin.' }, 500);
  }
}

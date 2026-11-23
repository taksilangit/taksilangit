import { jsonRes, verifyAdminHeader } from './_utils.js';

// Admin pendaftaran calon mitra (PIN lewat header X-Admin-Pin). Portal akun mitra sudah dihapus,
// jadi di sini hanya meninjau pendaftar: setujui, tolak, atau hapus.

export async function onRequestGet(context) {
  if (!verifyAdminHeader(context.request, context.env)) {
    return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  }
  try {
    const apps = await context.env.DB
      .prepare('SELECT * FROM pendaftaran_mitra ORDER BY id DESC LIMIT 300')
      .all();
    return jsonRes({ ok: true, applications: apps.results || [] });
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

import { jsonRes, verifyAdminHeader } from './_utils.js';
import { ensureTables, userHash, getMeta, setMeta, counts, promoteWaitlist, flightOf } from './_warga-lib.js';

// Admin Kota Langit (PIN lewat header X-Admin-Pin): impor daftar follower, tinjau dan verifikasi warga.
const MAX_ITEMS = 500; // per permintaan; panel admin mengirim bertahap

export async function onRequestGet(context) {
  if (!verifyAdminHeader(context.request, context.env)) return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  try {
    const db = context.env.DB;
    await ensureTables(db);
    const rows = await db.prepare('SELECT * FROM warga ORDER BY id DESC LIMIT 500').all();
    const list = (rows.results || []).map((w) => ({ ...w, flight: flightOf(w.arrival_at) }));
    return jsonRes({ ok: true, stats: { ...(await counts(db)), lastImport: await getMeta(db, 'last_import') }, warga: list });
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memuat data warga.' }, 500);
  }
}

export async function onRequestPost(context) {
  if (!verifyAdminHeader(context.request, context.env)) return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  try {
    const db = context.env.DB;
    await ensureTables(db);
    const body = await context.request.json();
    const action = String(body.action || '');

    if (action === 'impor') {
      // items: [{u, t}] dengan t = detik Unix saat mulai follow (dari ekspor Instagram). importId sama untuk semua bagian satu impor.
      const importId = String(body.importId || '').slice(0, 40);
      if (!/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(importId)) return jsonRes({ ok: false, error: 'importId tidak valid.' }, 400);
      const items = Array.isArray(body.items) ? body.items.slice(0, MAX_ITEMS) : [];
      const stmts = [];
      for (const it of items) {
        const u = String((it && it.u) || '').toLowerCase();
        if (!/^[a-z0-9._]{1,30}$/.test(u)) continue;
        const t = Number(it.t);
        const followed = Number.isFinite(t) && t > 1e9 && t < 4e9 ? new Date(t * 1000).toISOString() : '';
        stmts.push(
          db
            .prepare(
              `INSERT INTO calon_warga (h, followed_at, imported_at) VALUES (?, ?, ?)
               ON CONFLICT(h) DO UPDATE SET imported_at = excluded.imported_at,
                 followed_at = CASE WHEN calon_warga.followed_at = '' THEN excluded.followed_at ELSE calon_warga.followed_at END`
            )
            .bind(await userHash(context.env, u), followed, importId)
        );
      }
      if (stmts.length) await db.batch(stmts);
      if (!body.final) return jsonRes({ ok: true, diterima: stmts.length });

      // bagian terakhir: mode "ganti" menghapus yang tidak ada di ekspor ini (berhenti follow)
      let dihapus = 0;
      if (body.mode === 'ganti') {
        const r = await db.prepare('DELETE FROM calon_warga WHERE imported_at != ?').bind(importId).run();
        dihapus = (r.meta && r.meta.changes) || 0;
      }
      await setMeta(db, 'last_import', new Date().toISOString()).run();
      const dipindah = await promoteWaitlist(context.env, db);
      return jsonRes({ ok: true, diterima: stmts.length, dihapus, dipindah, stats: await counts(db) });
    }

    const id = Number(body.id || 0);
    if (!Number.isInteger(id) || id <= 0) return jsonRes({ ok: false, error: 'ID warga tidak valid.' }, 400);
    if (action === 'verifikasi') {
      await db.prepare("UPDATE warga SET status = 'asli', verified_at = ? WHERE id = ?").bind(new Date().toISOString(), id).run();
      return jsonRes({ ok: true });
    }
    if (action === 'batal_verifikasi') {
      await db.prepare("UPDATE warga SET status = 'terdaftar', verified_at = '' WHERE id = ?").bind(id).run();
      return jsonRes({ ok: true });
    }
    if (action === 'hapus') {
      await db.prepare('DELETE FROM warga WHERE id = ?').bind(id).run();
      return jsonRes({ ok: true });
    }
    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memproses permintaan admin.' }, 500);
  }
}

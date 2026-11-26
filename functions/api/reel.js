import { jsonRes } from './_utils.js';
import { ensureReel, cleanNama, authed, putFile, putPart, MAX_BYTES, CHUNK, cleanRencana, upsertRencana } from './_reel-lib.js';

// /api/reel (semua butuh Authorization: Bearer <REEL_TOKEN>)
// POST ?nama=2026-11-26-laporan.mp4  body: isi file mentah (kecil) -> disimpan, tersaji di /reel/<nama>
// POST ?nama=...&part=i&parts=n&size=bytes  body: potongan ke-i (≤ 1,5 MB); potongan terakhir menyelesaikan file
// POST {act:'log', id, tema, media_id, caption}  -> catat Reel yang sudah diposting
// POST {act:'balas', ids:[comment_id...], aksi}  -> tandai komentar sudah ditangani
// POST {act:'agen', id, status: bekerja|selesai|gagal, catatan}  -> status agen untuk Kantor Visual admin
// POST {act:'rencana', items:[{id, akun, waktu, judul, status, link}]}  -> sinkron kalender Instagram (mis. antrean @taksi.langit)
// GET  ?act=log                                  -> 30 posting terakhir
// GET  ?act=statistik                            -> ringkasan pertumbuhan pemain
// GET  ?act=balas&ids=a,b,c                      -> komentar mana yang sudah ditangani
// GET                                            -> daftar file tersimpan
export async function onRequestGet(context) {
  const { request, env } = context;
  if (!authed(request, env)) return jsonRes({ ok: false, error: 'Token tidak valid.' }, 401);
  const db = env.DB;
  await ensureReel(db);
  const url = new URL(request.url);
  const act = url.searchParams.get('act') || '';
  if (act === 'log') {
    const r = await db.prepare('SELECT * FROM kl_reel_log ORDER BY at DESC LIMIT 30').all();
    return jsonRes({ ok: true, log: r.results || [] });
  }
  if (act === 'statistik') {
    // ringkasan pertumbuhan untuk laporan harian (tanpa data pribadi)
    const now = Date.now(), d1 = now - 86400000, d7 = now - 7 * 86400000;
    const q = (sql, ...a) => db.prepare(sql).bind(...a).first().catch(() => null);
    const qa = (sql, ...a) => db.prepare(sql).bind(...a).all().then((r) => r.results || []).catch(() => []);
    const [tot, baru, aktif, aktif7, trip, asal, ajak] = await Promise.all([
      q('SELECT COUNT(*) AS n FROM warga WHERE expires_at = 0 OR expires_at > ?', now),
      q('SELECT COUNT(*) AS n FROM warga WHERE registered_at > ?', new Date(d1).toISOString()),
      q('SELECT COUNT(*) AS n FROM warga WHERE last_seen > ?', d1),
      q('SELECT COUNT(*) AS n FROM warga WHERE last_seen > ?', d7),
      q('SELECT COUNT(*) AS n, COUNT(DISTINCT warga_id) AS drivers FROM kl_trip WHERE done_at > ?', d1),
      qa("SELECT CASE WHEN asal = '' THEN '(langsung)' ELSE asal END AS asal, COUNT(*) AS n FROM warga WHERE registered_at > ? GROUP BY 1 ORDER BY n DESC LIMIT 10", new Date(d7).toISOString()),
      q('SELECT COUNT(*) AS diajak, SUM(ajak_ok) AS berhasil FROM warga WHERE ajak_oleh > 0')
    ]);
    return jsonRes({ ok: true, pemain_total: tot && tot.n, pemain_baru_24j: baru && baru.n, aktif_24j: aktif && aktif.n, aktif_7h: aktif7 && aktif7.n, perjalanan_24j: trip && trip.n, driver_narik_24j: trip && trip.drivers, asal_7h: asal, undangan: ajak });
  }
  if (act === 'balas') {
    const ids = String(url.searchParams.get('ids') || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 200);
    if (!ids.length) return jsonRes({ ok: true, done: [] });
    const r = await db.prepare(`SELECT comment_id, aksi FROM kl_ig_balas WHERE comment_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all();
    return jsonRes({ ok: true, done: r.results || [] });
  }
  const r = await db.prepare('SELECT nama, type, size, at FROM kl_reel_meta ORDER BY at DESC').all();
  return jsonRes({ ok: true, files: r.results || [] });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!authed(request, env)) return jsonRes({ ok: false, error: 'Token tidak valid.' }, 401);
  const db = env.DB;
  await ensureReel(db);
  const url = new URL(request.url);
  const nm = url.searchParams.get('nama');
  try {
    if (nm) {
      const f = cleanNama(nm);
      if (!f) return jsonRes({ ok: false, error: 'Nama file tidak valid (a-z, 0-9, -, .mp4/.jpg).' }, 400);
      const buf = await request.arrayBuffer();
      if (url.searchParams.has('part')) {
        const part = Number(url.searchParams.get('part')), parts = Number(url.searchParams.get('parts')), size = Number(url.searchParams.get('size'));
        if (!(Number.isInteger(part) && Number.isInteger(parts) && parts > 0 && part >= 0 && part < parts && size > 0 && size <= MAX_BYTES) || buf.byteLength > CHUNK || !buf.byteLength) return jsonRes({ ok: false, error: 'Potongan tidak valid.' }, 400);
        const r = await putPart(db, f.nama, f.type, part, parts, size, buf);
        if (r.error) return jsonRes({ ok: false, ...r }, 409);
        return jsonRes({ ok: true, ...r, url: url.origin + '/reel/' + f.nama });
      }
      if (!buf.byteLength || buf.byteLength > MAX_BYTES) return jsonRes({ ok: false, error: 'Ukuran file tidak valid.' }, 413);
      const r = await putFile(db, f.nama, f.type, buf);
      return jsonRes({ ok: true, ...r, url: url.origin + '/reel/' + f.nama });
    }
    const body = await request.json().catch(() => ({}));
    if (body.act === 'log') {
      const id = String(body.id || '').slice(0, 80);
      if (!id) return jsonRes({ ok: false, error: 'id wajib.' }, 400);
      await db.prepare('INSERT INTO kl_reel_log (id, tema, media_id, caption, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET tema = excluded.tema, media_id = excluded.media_id, caption = excluded.caption, at = excluded.at')
        .bind(id, String(body.tema || '').slice(0, 40), String(body.media_id || '').slice(0, 80), String(body.caption || '').slice(0, 2200), Date.now()).run();
      return jsonRes({ ok: true });
    }
    if (body.act === 'agen') {
      const id = String(body.id || '').replace(/[^\w-]/g, '').slice(0, 40);
      const st = ['bekerja', 'selesai', 'gagal'].includes(body.status) ? body.status : '';
      if (!id || !st) return jsonRes({ ok: false, error: 'id dan status (bekerja/selesai/gagal) wajib.' }, 400);
      await db.prepare('INSERT INTO kl_agen (id, status, catatan, at) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET status = excluded.status, catatan = excluded.catatan, at = excluded.at')
        .bind(id, st, String(body.catatan || '').replace(/[<>]/g, '').slice(0, 200), Date.now()).run();
      return jsonRes({ ok: true });
    }
    if (body.act === 'rencana') {
      const rows = (Array.isArray(body.items) ? body.items : []).slice(0, 200).map((x) => cleanRencana(x, 'agen')).filter(Boolean);
      return jsonRes({ ok: true, n: await upsertRencana(db, rows) });
    }
    if (body.act === 'balas') {
      const ids = (Array.isArray(body.ids) ? body.ids : []).map((s) => String(s).slice(0, 80)).filter(Boolean).slice(0, 200);
      const aksi = ['balas', 'sembunyi', 'lewati', 'eskalasi'].includes(body.aksi) ? body.aksi : 'balas';
      if (ids.length) await db.batch(ids.map((id) => db.prepare('INSERT INTO kl_ig_balas (comment_id, aksi, at) VALUES (?, ?, ?) ON CONFLICT(comment_id) DO UPDATE SET aksi = excluded.aksi').bind(id, aksi, Date.now())));
      return jsonRes({ ok: true, n: ids.length });
    }
    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memproses.' }, 500);
  }
}

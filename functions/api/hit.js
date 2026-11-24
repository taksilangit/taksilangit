import { jsonRes } from './_utils.js';

// Penghitung kunjungan agregat harian (tanpa IP, tanpa cookie). Hari memakai WIB.
export async function onRequestPost(context) {
  try {
    const d = await context.request.json().catch(() => null);
    if (!d || typeof d !== 'object') return jsonRes({ ok: false }, 400);
    let path = String(d.p || '/').split(/[?#]/)[0].slice(0, 60);
    if (!/^\/[a-z0-9\-\/]*$/i.test(path)) path = '/';
    const src = String(d.s || '').toLowerCase().replace(/[^a-z0-9_\-.]/g, '').slice(0, 30);
    const isNew = d.u ? 1 : 0;
    const day = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
    await context.env.DB
      .prepare(
        `INSERT INTO kunjungan (day, path, src, views, visitors) VALUES (?, ?, ?, 1, ?)
         ON CONFLICT(day, path, src) DO UPDATE SET views = views + 1, visitors = visitors + excluded.visitors`
      )
      .bind(day, path, src, isNew)
      .run();
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return new Response(null, { status: 204 });
  }
}

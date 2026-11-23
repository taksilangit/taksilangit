import { jsonRes } from './_utils.js';

// Daftar usulan netizen yang sudah dipilih/dibangun (publik, hanya baca).
// Data diisi lewat Claude ke owner_items (collection = 'NetizenBuilds').
const STATUS = ['diusulkan', 'dikerjakan', 'dibangun'];

export async function onRequestGet(context) {
  try {
    const res = await context.env.DB
      .prepare("SELECT id, data FROM owner_items WHERE collection = 'NetizenBuilds' ORDER BY json_extract(data, '$.date') DESC, rowid DESC LIMIT 60")
      .all();
    const items = (res.results || []).map((r) => {
      let d = {};
      try { d = JSON.parse(r.data); } catch (e) { d = {}; }
      const clip = (v, n) => String(v == null ? '' : v).slice(0, n);
      return {
        id: r.id,
        title: clip(d.title, 120),
        by: clip(d.by, 40),
        platform: clip(d.platform, 20),
        date: clip(d.date, 10),
        note: clip(d.note, 300),
        icon: clip(d.icon, 4),
        likes: Math.max(0, Math.min(Number(d.likes) || 0, 10000000)),
        status: STATUS.includes(d.status) ? d.status : 'diusulkan'
      };
    }).filter((i) => i.title);
    return jsonRes({ ok: true, items });
  } catch (err) {
    return jsonRes({ ok: false, items: [] }, 500);
  }
}

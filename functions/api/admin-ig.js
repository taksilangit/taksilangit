import { jsonRes, verifyAdminHeader } from './_utils.js';
import { ensureReel, cleanRencana, upsertRencana } from './_reel-lib.js';
import { SLOTS, rencana, NAMA_TEMA } from '../../tools/reel/rotasi.mjs';

// Admin (PIN lewat header X-Admin-Pin): Kalender Instagram & Kantor Visual agen.
// GET  ?dari=YYYY-MM-DD&hari=7   -> { kalender: [...], agen: [...] }
// POST {action:'tambah', akun, waktu, judul} | {action:'hapus', id} | {action:'status', id, status, link}
//      {action:'impor', akun, items:[{no, slot_wib, title|judul, status, ig_link}]}  (tempel JSON antrean)

const WIB = 7 * 3600000;
const tglWib = (ms) => new Date(ms + WIB).toISOString().slice(0, 10);
// "2026-11-27 06:00" / "2026-11-27T06:00" tanpa zona = WIB
const parseWib = (v) => {
  if (typeof v === 'number') return v;
  const s = String(v || '').trim();
  if (!s) return NaN;
  if (/[zZ]|[+-]\d\d:?\d\d$/.test(s)) return Date.parse(s);
  return Date.parse(s.replace(' ', 'T') + (s.length <= 10 ? 'T00:00' : '') + '+07:00');
};

// Daftar agen (tugas terjadwal). jam = waktu kerja WIB; hari = 0..6 (Minggu = 0) bila tidak setiap hari.
export const AGEN = [
  { id: 'reel-kota', nama: 'Sutradara Reel', ikon: '🎬', akun: '@kota.taksilangit', tugas: 'Membuat & memposting 3 Reel Kota Langit per hari (kawasan, tempat & fitur, cerita).', jam: ['07:52', '12:52', '18:52'] },
  { id: 'posting-taksi', nama: 'Petugas Posting', ikon: '📤', akun: '@taksi.langit', tugas: 'Memposting antrean Reels (video ulang dari YouTube) sesuai jadwal antrean.', jam: ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '18:00', '19:00', '20:00', '21:00', '22:00'] },
  { id: 'agen-1', nama: 'Agen 1 · Peneliti', ikon: '🔎', akun: 'Tim Konten', tugas: 'Riset tren & kampanye GEN Green untuk konten besok (Google Drive).', jam: ['18:47'] },
  { id: 'agen-2', nama: 'Agen 2 · Penulis Naskah', ikon: '✍️', akun: 'Tim Konten', tugas: 'Naskah Seri 94 Malam + konten kampanye.', jam: ['19:21'] },
  { id: 'agen-3', nama: 'Agen 3 · Caption & Paket', ikon: '📦', akun: 'Tim Konten', tugas: 'Caption per platform, tagar, paket final dikirim ke Mega.', jam: ['20:13'] },
  { id: 'agen-4', nama: 'Agen 4 · Manajer Kampanye', ikon: '📊', akun: 'Tim Konten', tugas: 'Evaluasi performa mingguan & rencana minggu depan.', jam: ['16:53'], hari: [0] },
  { id: 'pengingat', nama: 'Asisten Pengingat', ikon: '⏰', akun: 'Mega', tugas: 'Pengingat konten harian, jadwal unggah, dan cek mingguan (Senin).', jam: ['09:47'] },
  { id: 'balas-komentar', nama: 'Penjaga Komentar', ikon: '💬', akun: '@kota.taksilangit', tugas: 'Balas komentar otomatis (dinonaktifkan: dibalas sendiri oleh Mega).', jam: [], nonaktif: true }
];

export async function onRequestGet(context) {
  if (!verifyAdminHeader(context.request, context.env)) return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  try {
    const db = context.env.DB;
    await ensureReel(db);
    const url = new URL(context.request.url);
    const now = Date.now();
    const hari = Math.min(14, Math.max(1, Number(url.searchParams.get('hari')) || 7));
    const dari = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('dari') || '') ? url.searchParams.get('dari') : tglWib(now);
    const t0 = Date.parse(dari + 'T00:00:00+07:00'), t1 = t0 + hari * 86400000;
    const [log, rows, agen] = await Promise.all([
      db.prepare('SELECT id, tema, media_id, at FROM kl_reel_log WHERE at > ? ORDER BY at DESC').bind(t0 - 86400000).all().then((r) => r.results || []),
      db.prepare('SELECT * FROM kl_ig_rencana WHERE waktu >= ? AND waktu < ? ORDER BY waktu').bind(t0, t1).all().then((r) => r.results || []),
      db.prepare('SELECT * FROM kl_agen').all().then((r) => r.results || [])
    ]);
    const byId = Object.fromEntries(log.map((l) => [l.id, l]));
    const kal = [];
    for (let d = 0; d < hari; d++) {
      const tgl = tglWib(t0 + d * 86400000 + 3600000);
      for (const s of SLOTS) {
        if (tgl < '2026-11-26' || (tgl === '2026-11-26' && s.slot === 'siang')) continue; // format 3 slot mulai malam 26 Nov
        const rc = rencana(tgl, s.slot), waktu = Date.parse(`${tgl}T${s.jam.replace('.', ':')}:00+07:00`), l = byId[`${tgl}-${s.slot}`];
        kal.push({ id: `kota-${tgl}-${s.slot}`, akun: 'kota.taksilangit', waktu, judul: rc.judul, seri: NAMA_TEMA[rc.tema] || rc.tema, status: l && l.media_id ? 'terposting' : now > waktu + 45 * 60000 ? 'terlewat' : 'rencana', media_id: l ? l.media_id : '', sumber: 'rotasi' });
      }
    }
    for (const r of rows) kal.push({ ...r, seri: r.akun === 'taksi.langit' ? 'Antrean Reels' : 'Manual' });
    kal.sort((a, b) => a.waktu - b.waktu);
    const terakhir = log.find((l) => l.media_id);
    const hb = Object.fromEntries(agen.map((a) => [a.id, a]));
    return jsonRes({ ok: true, dari, hari, now, kalender: kal, agen: AGEN.map((a) => ({ ...a, hb: hb[a.id] || null, hasil: a.id === 'reel-kota' && terakhir ? `Reel terakhir: ${NAMA_TEMA[terakhir.tema] || terakhir.tema}` : '' })) });
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memuat kalender.' }, 500);
  }
}

export async function onRequestPost(context) {
  if (!verifyAdminHeader(context.request, context.env)) return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  try {
    const db = context.env.DB;
    await ensureReel(db);
    const b = await context.request.json().catch(() => ({}));
    if (b.action === 'tambah') {
      const r = cleanRencana({ akun: b.akun, waktu: parseWib(b.waktu), judul: b.judul, status: 'rencana', id: `m-${Date.now().toString(36)}` }, 'admin');
      if (!r || !r.judul) return jsonRes({ ok: false, error: 'Akun, waktu, dan judul wajib diisi.' }, 400);
      await upsertRencana(db, [r]);
      return jsonRes({ ok: true });
    }
    if (b.action === 'hapus') {
      await db.prepare('DELETE FROM kl_ig_rencana WHERE id = ?').bind(String(b.id || '')).run();
      return jsonRes({ ok: true });
    }
    if (b.action === 'status') {
      const st = ['rencana', 'menunggu', 'terposting', 'gagal', 'batal'].includes(b.status) ? b.status : null;
      if (!st) return jsonRes({ ok: false, error: 'Status tidak dikenali.' }, 400);
      await db.prepare('UPDATE kl_ig_rencana SET status = ?, at = ? WHERE id = ?').bind(st, Date.now(), String(b.id || '')).run();
      return jsonRes({ ok: true });
    }
    if (b.action === 'impor') {
      const akun = String(b.akun || 'taksi.langit').replace(/^@/, '');
      const items = (Array.isArray(b.items) ? b.items : []).slice(0, 200);
      const rows = items.map((x, i) => cleanRencana({ id: `${akun === 'taksi.langit' ? 'tl' : 'kl'}-${x.no != null ? x.no : x.id != null ? x.id : i}`, akun, waktu: parseWib(x.slot_wib || x.waktu), judul: x.title || x.judul || String(x.caption || '').split('\n')[0], status: x.status, link: x.ig_link || x.link }, 'impor')).filter(Boolean);
      return jsonRes({ ok: true, n: await upsertRencana(db, rows), lewat: items.length - rows.length });
    }
    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal menyimpan.' }, 500);
  }
}

import { jsonRes } from './_utils.js';

// Daftar kolom Google Form referral DE (Green SM) beserta kode entry-nya, dibaca langsung dari form publik.
// Dipakai halaman /kelola/ untuk membuat link form yang sudah terisi (prefill). Tidak ada data pribadi di sini:
// isinya hanya judul pertanyaan, kode entry, dan pilihan jawaban yang memang terlihat publik di form.

export const FORM_ID = '1FAIpQLSemETWtCvdTU_G_NZowsfcFLReAPKFbLZvgcBrcKmPsz3E-qA';
export const FORM_URL = 'https://docs.google.com/forms/d/e/' + FORM_ID + '/viewform';

export function parseForm(html) {
  const m = String(html).match(/FB_PUBLIC_LOAD_DATA_\s*=\s*([\s\S]*?);\s*<\/script>/);
  if (!m) throw new Error('Data form tidak ditemukan');
  const data = JSON.parse(m[1]);
  const items = (data && data[1] && data[1][1]) || [];
  const fields = [];
  for (const it of items) {
    const parts = Array.isArray(it) && Array.isArray(it[4]) ? it[4] : null;
    if (!parts || !parts.length || !Array.isArray(parts[0])) continue;
    const entry = parts[0][0];
    if (typeof entry !== 'number') continue;
    const options = Array.isArray(parts[0][1]) ? parts[0][1].map((o) => (Array.isArray(o) ? String(o[0]) : '')).filter(Boolean) : [];
    fields.push({ title: String(it[1] || '').trim(), entry, type: it[3], options });
  }
  if (!fields.length) throw new Error('Kolom form tidak ditemukan');
  return fields;
}

export async function onRequestGet(context) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request('https://taksilangit.my.id/api/form-de?f=' + FORM_ID);
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return hit;
  }
  try {
    const r = await fetch(FORM_URL, { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) Chrome/124 Mobile', 'Accept-Language': 'id,en;q=0.8' } });
    if (!r.ok) throw new Error('Form tidak bisa dibuka (' + r.status + ')');
    const fields = parseForm(await r.text());
    const res = new Response(JSON.stringify({ ok: true, url: FORM_URL, fields }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=21600' }
    });
    if (cache) context.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return jsonRes({ ok: false, url: FORM_URL, error: String((e && e.message) || e) }, 502);
  }
}

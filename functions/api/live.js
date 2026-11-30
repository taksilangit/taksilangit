import { jsonRes } from './_utils.js';
import { allow } from './_warga-lib.js';

// Kota Langit Live: membuat token sementara (JWT) EulerStream untuk layar siaran di ponsel host.
// Kunci API EulerStream hanya ada di server (Cloudflare: EULER_API_KEY, EULER_ACCOUNT_ID); ponsel hanya menerima JWT.
// Akses dijaga PIN siaran (LIVE_PIN). Username TikTok siaran: LIVE_TIKTOK (bawaan taksi.langit).
export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    if (!(await allow(context, 'live', 12, 10))) return jsonRes({ ok: false, error: 'Terlalu banyak percobaan. Tunggu 10 menit.' }, 429);
    const want = String(env.LIVE_PIN || '').trim();
    if (!env.EULER_API_KEY || !env.EULER_ACCOUNT_ID || !want) {
      return jsonRes({ ok: false, code: 'belum', error: 'Pengaturan siaran belum lengkap di Cloudflare (EULER_API_KEY, EULER_ACCOUNT_ID, LIVE_PIN).' }, 503);
    }
    const pin = String(request.headers.get('X-Live-Pin') || '').trim();
    if (pin !== want) return jsonRes({ ok: false, code: 'pin', error: 'PIN siaran salah.' }, 401);
    const uniqueId = String(env.LIVE_TIKTOK || 'taksi.langit').replace(/^@/, '');
    const r = await fetch(`https://tiktok.eulerstream.com/accounts/${encodeURIComponent(String(env.EULER_ACCOUNT_ID).trim())}/jwt/create`, {
      method: 'POST',
      headers: { 'x-api-key': String(env.EULER_API_KEY).trim(), 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ expireAfter: 3600, name: 'kota-langit-live', websockets: { allowedCreators: [uniqueId], maxWebSockets: 2 } })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.token) return jsonRes({ ok: false, error: 'EulerStream menolak membuat token: ' + String(d.message || r.status).slice(0, 120) }, 502);
    return jsonRes({ ok: true, token: d.token, uniqueId });
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal menyiapkan siaran.' }, 500);
  }
}

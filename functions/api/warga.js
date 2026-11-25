import { jsonRes } from './_utils.js';
import { cleanText, validateWaitlist, checkInstagram } from '../../validasi.js';
import {
  ensureTables, isFollower, nextFlight, getMeta, allow, publicWarga, insertWarga, counts, flightOf,
  getWarga, upgradeIfFollower, newToken, tokenHash, maybePurge
} from './_warga-lib.js';

// Publik: papan kedatangan (GET), cek status username dan daftar jadi warga (POST).
// Siapa pun bisa jadi warga dengan username Instagram: follower -> warga tetap; lainnya -> warga sementara (3 hari).
const CEK_MAX = 30; // pengecekan per 10 menit per IP
const DAFTAR_MAX = 8; // pendaftaran per 10 menit per IP
const MIN_FILL_MS = 2000;

// Papan publik di-cache 60 detik (hitungan tabel besar tidak dijalankan di setiap kunjungan).
export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const key = new Request(url.origin + '/api/warga?papan=1');
    if (cache) {
      const hit = await cache.match(key);
      if (hit) return hit;
    }
    const db = context.env.DB;
    await ensureTables(db);
    const lastImport = await getMeta(db, 'last_import');
    const c = await counts(db);
    const nf = nextFlight();
    const r = await db.prepare('SELECT COUNT(*) AS n FROM warga WHERE arrival_at = ?').bind(nf.at).first();
    const res = new Response(JSON.stringify({ ok: true, dibuka: true, lastImport, ...c, next: { ...nf, penumpang: Number(r.n) } }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' }
    });
    if (cache && context.waitUntil) context.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memuat papan kedatangan.' }, 500);
  }
}

export async function onRequestPost(context) {
  try {
    const db = context.env.DB;
    await ensureTables(db);
    let data;
    try { data = await context.request.json(); } catch (e) { return jsonRes({ ok: false, error: 'Format data tidak valid.' }, 400); }
    if (!data || typeof data !== 'object') return jsonRes({ ok: false, error: 'Format data tidak valid.' }, 400);
    const act = cleanText(data.act, 10);

    if (act === 'cek') {
      const ig = checkInstagram(data.instagram);
      if (ig.error) return jsonRes({ ok: false, error: ig.error }, 400);
      if (!(await allow(context, 'cek', CEK_MAX, 10))) return jsonRes({ ok: false, error: 'Terlalu banyak pengecekan. Coba lagi beberapa menit lagi.' }, 429);
      const lastImport = await getMeta(db, 'last_import');
      let w = await getWarga(db, ig.value);
      if (w) {
        w = await upgradeIfFollower(context.env, db, w);
        // kode bukan rahasia: bukti verifikasi adalah pengirim DM-nya, bukan pengetahuan kode
        return jsonRes({ ok: true, status: 'warga', warga: publicWarga(w, w.status !== 'asli') });
      }
      const c = await isFollower(context.env, db, ig.value);
      if (c) return jsonRes({ ok: true, status: 'calon', followedAt: c.followed_at || '' });
      return jsonRes({ ok: true, status: 'tidak', lastImport });
    }

    if (act === 'daftar') {
      if (cleanText(data.hp, 40)) return jsonRes({ ok: true, warga: null }); // jebakan bot
      const fillMs = Number(data.fillMs);
      if (!Number.isFinite(fillMs) || fillMs < MIN_FILL_MS) return jsonRes({ ok: false, error: 'Formulir terkirim terlalu cepat. Coba kirim ulang.' }, 400);
      const { errors, clean } = validateWaitlist(data);
      if (errors.length) return jsonRes({ ok: false, error: errors.join(' '), errors }, 400);
      if (!(await allow(context, 'daftar', DAFTAR_MAX, 10))) return jsonRes({ ok: false, error: 'Terlalu banyak pendaftaran. Coba lagi beberapa menit lagi.' }, 429);
      context.waitUntil && context.waitUntil(maybePurge(db, 0.2));

      let existing = await getWarga(db, clean.instagram);
      if (existing) {
        existing = await upgradeIfFollower(context.env, db, existing);
        // Token permainan hanya diberikan sekali (warga lama dari versi sebelumnya boleh mengklaim sekali).
        let token = '';
        if (!existing.token_hash) {
          token = newToken();
          await db.prepare("UPDATE warga SET token_hash = ? WHERE id = ? AND token_hash = ''").bind(await tokenHash(token), existing.id).run();
        }
        return jsonRes({ ok: true, already: true, token, warga: publicWarga(existing, existing.status !== 'asli') });
      }
      const c = await isFollower(context.env, db, clean.instagram);
      const tipe = c ? 'tetap' : 'sementara';
      const token = newToken();
      let w;
      try {
        w = await insertWarga(db, { username: clean.instagram, peran: clean.path, kontak: clean.contact, followedAt: c ? c.followed_at : '', tipe, token });
      } catch (e) {
        // dua kiriman bersamaan untuk username yang sama: ambil yang sudah tersimpan
        w = await getWarga(db, clean.instagram);
        if (!w) throw e;
        return jsonRes({ ok: true, already: true, token: '', warga: publicWarga(w, w.status !== 'asli') });
      }
      const env = context.env || {};
      if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
        const send = fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: '☁️ Warga ' + tipe + ' Kota Langit\n@' + w.username + '\n' + w.peran + '\nKode: ' + w.kode + '\nPenerbangan ' + flightOf(w.arrival_at) })
        }).catch(() => {});
        if (typeof context.waitUntil === 'function') context.waitUntil(send);
      }
      return jsonRes({ ok: true, token, warga: publicWarga(w, true) });
    }

    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memproses. Coba lagi sebentar lagi.' }, 500);
  }
}

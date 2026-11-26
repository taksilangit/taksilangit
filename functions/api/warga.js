import { jsonRes } from './_utils.js';
import { cleanText, checkInstagram, checkUsername, checkPin, PLATFORMS } from '../../validasi.js';
import {
  ensureTables, isFollower, nextFlight, getMeta, allow, publicWarga, insertWarga, counts, flightOf,
  getWarga, upgradeIfFollower, newToken, tokenHash, pinHash, maybePurge, getByToken, rankOf, normUser
} from './_warga-lib.js';
import { sha256Hex } from './_utils.js';

// Publik: papan kedatangan (GET), cek status username, login, dan logout (POST).
// Semua pemain wajib login dengan username Instagram atau TikTok + PIN 6 angka (dibuat saat login pertama).
// Satu username = satu akun di semua platform, sehingga tidak ada nama kembar di leaderboard.
// Follower Instagram @taksi.langit atau @kota.taksilangit -> warga tetap; lainnya -> warga sementara (3 hari; 14 hari selama Pekan Pembukaan).
const CEK_MAX = 30; // pengecekan per 10 menit per IP
const DAFTAR_MAX = 8; // pendaftaran per 10 menit per IP
const MIN_FILL_MS = 1500;
const PIN_FAIL_MAX = 5; // salah PIN per 15 menit per username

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

    if (act === 'login') {
      if (cleanText(data.hp, 40)) return jsonRes({ ok: false, error: 'Gagal masuk.' }, 400); // jebakan bot
      const fillMs = Number(data.fillMs);
      if (!Number.isFinite(fillMs) || fillMs < MIN_FILL_MS) return jsonRes({ ok: false, error: 'Terlalu cepat. Coba lagi.' }, 400);
      const platform = PLATFORMS.includes(data.platform) ? data.platform : '';
      const u = checkUsername(data.username, platform);
      if (u.error) return jsonRes({ ok: false, error: u.error }, 400);
      const pin = checkPin(data.pin);
      if (pin.error) return jsonRes({ ok: false, field: 'pin', error: pin.error }, 400);
      if (!(await allow(context, 'login', 20, 10))) return jsonRes({ ok: false, error: 'Terlalu banyak percobaan masuk. Coba lagi beberapa menit lagi.' }, 429);
      context.waitUntil && context.waitUntil(maybePurge(db, 0.1));

      let w = await getWarga(db, u.value);
      if (w) {
        // batas salah PIN per username (tidak bergantung IP), mencegah tebak PIN
        const fk = 'pinfail:' + (await sha256Hex(u.value)).slice(0, 20) + ':' + Math.floor(Date.now() / 900000);
        const f = await db.prepare('SELECT n FROM warga_cek WHERE k = ?').bind(fk).first();
        if (f && Number(f.n) >= PIN_FAIL_MAX) return jsonRes({ ok: false, field: 'pin', error: 'PIN salah terlalu sering. Tunggu 15 menit.' }, 429);
        if (!w.pin_hash) {
          // akun dari versi sebelumnya (belum ber-PIN): login pertama menetapkan PIN
          await db.prepare("UPDATE warga SET pin_hash = ? WHERE id = ? AND pin_hash = ''").bind(await pinHash(context.env, w.id, pin.value), w.id).run();
        } else if (w.pin_hash !== (await pinHash(context.env, w.id, pin.value))) {
          await db.prepare('INSERT INTO warga_cek (k, n, t) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1').bind(fk, Date.now()).run();
          return jsonRes({ ok: false, field: 'pin', error: '@' + u.value + ' sudah terdaftar dan PIN-nya tidak cocok. Kalau ini bukan akunmu, pakai username lain.' }, 401);
        }
        // pemilik akun (PIN benar) boleh berganti platform login; platform terakhir yang dipakai
        if ((w.platform || 'ig') !== platform) { await db.prepare('UPDATE warga SET platform = ? WHERE id = ?').bind(platform, w.id).run(); w = { ...w, platform }; }
        w = await upgradeIfFollower(context.env, db, w);
        const token = newToken();
        await db.prepare('UPDATE warga SET token_hash = ? WHERE id = ?').bind(await tokenHash(token), w.id).run();
        return jsonRes({ ok: true, baru: false, token, warga: publicWarga(w, w.status !== 'asli'), rank: await rankOf(db, w) });
      }

      // akun baru
      if (!(await allow(context, 'daftar', DAFTAR_MAX, 10))) return jsonRes({ ok: false, error: 'Terlalu banyak akun baru dari jaringan ini. Coba lagi beberapa menit lagi.' }, 429);
      const c = platform === 'ig' ? await isFollower(context.env, db, u.value) : null;
      const tipe = c ? 'tetap' : 'sementara';
      const token = newToken();
      try {
        w = await insertWarga(db, { username: u.value, peran: 'Langsung coba jadi driver', followedAt: c ? c.followed_at : '', tipe, token, platform, sumber: platform === 'tt' ? 'login tiktok' : 'login instagram' });
      } catch (e) {
        return jsonRes({ ok: false, error: 'Username ini baru saja dipakai. Coba masuk lagi.' }, 409);
      }
      await db.prepare('UPDATE warga SET pin_hash = ? WHERE id = ?').bind(await pinHash(context.env, w.id, pin.value), w.id).run();
      // ajak teman & asal (utm): hanya dicatat saat akun dibuat
      const asal = String(data.asal || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 30);
      const ajak = normUser(String(data.ajak || '')).replace(/[^a-z0-9._]/g, '').slice(0, 30);
      let ajakId = 0;
      if (ajak && ajak !== w.username) { const p = await getWarga(db, ajak); if (p && p.id !== w.id) ajakId = p.id; }
      if (asal || ajakId) await db.prepare('UPDATE warga SET asal = ?, ajak_oleh = ? WHERE id = ?').bind(asal, ajakId, w.id).run();
      const env = context.env || {};
      if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
        const send = fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: '☁️ Warga ' + tipe + ' Kota Langit (' + (platform === 'tt' ? 'TikTok' : 'Instagram') + ')\n@' + w.username + '\nKode: ' + w.kode })
        }).catch(() => {});
        if (typeof context.waitUntil === 'function') context.waitUntil(send);
      }
      return jsonRes({ ok: true, baru: true, token, warga: publicWarga(w, true), rank: await rankOf(db, w) });
    }

    if (act === 'logout') {
      const w = await getByToken(db, data.token);
      if (w) await db.prepare("UPDATE warga SET token_hash = '' WHERE id = ?").bind(w.id).run();
      return jsonRes({ ok: true });
    }

    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memproses. Coba lagi sebentar lagi.' }, 500);
  }
}

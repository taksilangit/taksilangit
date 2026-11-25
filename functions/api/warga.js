import { jsonRes } from './_utils.js';
import { cleanText, validateWaitlist, checkInstagram } from '../../validasi.js';
import { ensureTables, userHash, nextFlight, getMeta, allow, publicWarga, insertWarga, counts, flightOf } from './_warga-lib.js';

// Publik: papan kedatangan (GET), cek status username dan daftar jadi warga (POST).
const CEK_MAX = 30; // pengecekan per 10 menit per IP
const DAFTAR_MAX = 8; // pendaftaran per 10 menit per IP
const MIN_FILL_MS = 2000;

export async function onRequestGet(context) {
  try {
    const db = context.env.DB;
    await ensureTables(db);
    const lastImport = await getMeta(db, 'last_import');
    const c = await counts(db);
    const nf = nextFlight();
    const r = await db.prepare('SELECT COUNT(*) AS n FROM warga WHERE arrival_at = ?').bind(nf.at).first();
    return jsonRes({ ok: true, dibuka: !!lastImport, lastImport, ...c, next: { ...nf, penumpang: Number(r.n) } });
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
      if (!lastImport) return jsonRes({ ok: true, status: 'belum_dibuka' });
      const w = await db.prepare('SELECT * FROM warga WHERE username = ?').bind(ig.value).first();
      // kode bukan rahasia: bukti verifikasi adalah pengirim DM-nya, bukan pengetahuan kode
      if (w) return jsonRes({ ok: true, status: 'warga', warga: publicWarga(w, w.status !== 'asli') });
      const c = await db.prepare('SELECT followed_at FROM calon_warga WHERE h = ?').bind(await userHash(context.env, ig.value)).first();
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
      const existing = await db.prepare('SELECT * FROM warga WHERE username = ?').bind(clean.instagram).first();
      if (existing) return jsonRes({ ok: true, already: true, warga: publicWarga(existing, true) });
      const c = await db.prepare('SELECT followed_at FROM calon_warga WHERE h = ?').bind(await userHash(context.env, clean.instagram)).first();
      if (!c) return jsonRes({ ok: false, status: 'tidak', error: 'Username ini belum ada di daftar calon warga. Pastikan sudah follow @taksi.langit.' }, 403);
      let w;
      try {
        w = await insertWarga(db, { username: clean.instagram, peran: clean.path, kontak: clean.contact, followedAt: c.followed_at });
      } catch (e) {
        // dua kiriman bersamaan untuk username yang sama: ambil yang sudah tersimpan
        w = await db.prepare('SELECT * FROM warga WHERE username = ?').bind(clean.instagram).first();
        if (!w) throw e;
        return jsonRes({ ok: true, already: true, warga: publicWarga(w, true) });
      }
      const env = context.env || {};
      if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
        const send = fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: '☁️ Warga baru Kota Langit\n@' + w.username + '\n' + w.peran + '\nKode: ' + w.kode + '\nPenerbangan ' + flightOf(w.arrival_at) })
        }).catch(() => {});
        if (typeof context.waitUntil === 'function') context.waitUntil(send);
      }
      return jsonRes({ ok: true, warga: publicWarga(w, true) });
    }

    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memproses. Coba lagi sebentar lagi.' }, 500);
  }
}

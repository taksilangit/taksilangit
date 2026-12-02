import { jsonRes } from './_utils.js';
import { cleanText, validateMitraJoin, validateInterest, validateWaitlist, toWa62 } from '../../validasi.js';

const MAX_PER_10_MIN = 30; // batas global untuk meredam banjir pendaftaran palsu
const MIN_FILL_MS = 4000; // formulir yang terisi lebih cepat dari ini hampir pasti bot
const WAITLIST_SOURCE = 'kota-langit-waitlist'; // daftar tunggu Kota Langit (bukan pendaftaran mitra Green SM)
const WAITLIST_MIN_FILL_MS = 2000; // formulirnya pendek

export async function onRequestPost(context) {
  try {
    let data;
    try {
      data = await context.request.json();
    } catch (e) {
      return jsonRes({ ok: false, error: 'Format data tidak valid.' }, 400);
    }
    if (!data || typeof data !== 'object') return jsonRes({ ok: false, error: 'Format data tidak valid.' }, 400);

    const source = cleanText(data.source || 'mitra-join-form', 40);
    const isInterest = source === 'campaign-interest-modal';
    // Pendaftaran permainan Kota Langit tidak lewat sini lagi (akun game ada di /api/warga, tabel warga).
    if (source === WAITLIST_SOURCE) {
      return jsonRes({ ok: false, error: 'Pendaftaran Kota Langit (game) lewat halaman /kota-langit/. Formulir ini khusus rekrutmen mitra Green SM.' }, 400);
    }
    const isWaitlist = false;

    // Jebakan bot: kolom tersembunyi terisi => pura-pura sukses, tidak disimpan.
    if (cleanText(data.hp, 40)) return jsonRes({ ok: true, id: null });

    if (!isInterest && !isWaitlist) {
      const fillMs = Number(data.fillMs);
      if (!Number.isFinite(fillMs) || fillMs < MIN_FILL_MS) {
        return jsonRes({ ok: false, error: 'Formulir terkirim terlalu cepat. Periksa isian Anda lalu kirim ulang.' }, 400);
      }
    }

    if (isWaitlist) {
      const fillMs = Number(data.fillMs);
      if (!Number.isFinite(fillMs) || fillMs < WAITLIST_MIN_FILL_MS) {
        return jsonRes({ ok: false, error: 'Formulir terkirim terlalu cepat. Coba kirim ulang.' }, 400);
      }
    }

    const { errors, clean } = isWaitlist ? validateWaitlist(data) : isInterest ? validateInterest(data) : validateMitraJoin(data);
    if (errors.length) return jsonRes({ ok: false, error: errors.join(' '), errors }, 400);

    const db = context.env.DB;


    // Batas laju global: terlalu banyak kiriman dalam 10 menit terakhir.
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const recent = await db.prepare('SELECT COUNT(*) AS n FROM pendaftaran_mitra WHERE submitted_at > ?').bind(since).first();
    if (recent && Number(recent.n) >= MAX_PER_10_MIN) {
      return jsonRes({ ok: false, error: 'Terlalu banyak pendaftaran sekaligus. Silakan coba lagi beberapa menit lagi.' }, 429);
    }

    if (isWaitlist) return saveWaitlist(context, db, clean, data);

    // Cegah pendaftaran ganda (nomor HP atau nomor SIM yang sama).
    if (!isInterest) {
      const dup = await db
        .prepare(
          `SELECT id FROM pendaftaran_mitra
           WHERE source NOT IN ('campaign-interest-modal', 'kota-langit-waitlist') AND (contact = ? OR (sim_number != '' AND sim_number = ?))
           LIMIT 1`
        )
        .bind(clean.contact, clean.simNumber)
        .first();
      if (dup) {
        return jsonRes({ ok: false, error: 'Nomor HP atau nomor SIM ini sudah terdaftar. Tim kami akan menghubungi Anda.' }, 409);
      }
    }

    const reqChecked = (clean.requirementsChecked || []).join(' | ');
    const simType = clean.simType || '';
    const message = isInterest
      ? cleanText(data.note || data.message, 300)
      : 'SIM: ' + simType + ' (' + clean.simNumber + ') | Depot: ' + (clean.depot || '-') +
        ' | WA: ' + toWa62(clean.contact) + ' | Kelamin: ' + clean.gender +
        ' | Pengalaman: ' + clean.experience + (clean.expDuration ? ' (' + clean.expDuration + ')' : '') +
        ' | Syarat: ' + clean.requirementsChecked.length + ' terpenuhi';

    const result = await db
      .prepare(
        `INSERT INTO pendaftaran_mitra
          (name, contact, sim_number, sim_type, role, interest_level, message, requirements_checked, source, lang, status, submitted_at,
           depot, gender, experience, exp_duration, channel, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, 'Website', ?)`
      )
      .bind(
        clean.name,
        clean.contact,
        clean.simNumber || '',
        simType,
        cleanText(data.role || 'Calon Mitra Driver Green SM', 80),
        cleanText(data.interestLevel || data.interested || 'Pendaftaran Calon Mitra', 80),
        message,
        reqChecked,
        source,
        data.lang === 'en' ? 'en' : 'id',
        new Date().toISOString(),
        isInterest ? '' : clean.depot || '',
        isInterest ? '' : clean.gender || '',
        isInterest ? '' : clean.experience || '',
        isInterest ? '' : clean.expDuration || '',
        new Date().toISOString()
      )
      .run();

    // Pemberitahuan ke Telegram (opsional; aktif jika TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID diisi).
    const env = context.env || {};
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
      // Kelola di https://taksilangit.my.id/kelola/
      // Urutan sama dengan Google Form referral, supaya bisa langsung disalin ke formulirnya.
      const text = isInterest
        ? '🌿 Minat kampanye baru\n' + clean.name + (clean.contact ? '\n' + clean.contact : '')
        : '🚕 Pendaftar mitra baru' +
          '\n1. ' + clean.name +
          '\n2. ' + toWa62(clean.contact) +
          '\n3. ' + clean.gender +
          '\n4. ' + clean.depot +
          '\n5. ' + clean.simNumber + ' (' + simType + ')' +
          '\n6. ' + clean.experience +
          (clean.expDuration ? '\n7. ' + clean.expDuration : '') +
          '\n\nKelola: https://taksilangit.my.id/kelola/';
      const send = fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text })
      }).catch(() => {});
      if (typeof context.waitUntil === 'function') context.waitUntil(send);
    }

    return jsonRes({ ok: true, id: (result.meta && result.meta.last_row_id) || null });
  } catch (err) {
    return jsonRes({ ok: false, error: 'Gagal menyimpan pendaftaran. Silakan coba lagi.' }, 500);
  }
}

// Daftar tunggu Kota Langit: satu baris per username Instagram, status 'waitlist'
// supaya tidak tercampur dengan antrean calon mitra Green SM di halaman admin.
async function saveWaitlist(context, db, clean, data) {
  const name = '@' + clean.instagram;
  const dup = await db
    .prepare('SELECT id FROM pendaftaran_mitra WHERE source = ? AND name = ? LIMIT 1')
    .bind(WAITLIST_SOURCE, name)
    .first();
  if (dup) return jsonRes({ ok: true, id: dup.id, already: true });

  const result = await db
    .prepare(
      `INSERT INTO pendaftaran_mitra
        (name, contact, sim_number, sim_type, role, interest_level, message, requirements_checked, source, lang, status, submitted_at)
       VALUES (?, ?, '', '', ?, ?, ?, '', ?, 'id', 'waitlist', ?)`
    )
    .bind(
      name,
      clean.contact,
      'Warga Kota Langit',
      clean.path,
      'Kota Langit · mulai sebagai: ' + clean.path,
      WAITLIST_SOURCE,
      new Date().toISOString()
    )
    .run();

  const env = context.env || {};
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    const send = fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: '☁️ Daftar tunggu Kota Langit\n' + name + '\n' + clean.path })
    }).catch(() => {});
    if (typeof context.waitUntil === 'function') context.waitUntil(send);
  }
  return jsonRes({ ok: true, id: (result.meta && result.meta.last_row_id) || null });
}

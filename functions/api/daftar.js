import { jsonRes } from './_utils.js';
import { cleanText, validateMitraJoin, validateInterest } from '../../validasi.js';

const MIN_FILL_MS = 4000; // formulir yang terisi lebih cepat dari ini hampir pasti bot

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

    // Jebakan bot: kolom tersembunyi terisi => pura-pura sukses, tidak disimpan.
    if (cleanText(data.hp, 40)) return jsonRes({ ok: true, id: null });

    if (!isInterest) {
      const fillMs = Number(data.fillMs);
      if (!Number.isFinite(fillMs) || fillMs < MIN_FILL_MS) {
        return jsonRes({ ok: false, error: 'Formulir terkirim terlalu cepat. Periksa isian Anda lalu kirim ulang.' }, 400);
      }
    }

    const { errors, clean } = isInterest ? validateInterest(data) : validateMitraJoin(data);
    if (errors.length) return jsonRes({ ok: false, error: errors.join(' '), errors }, 400);

    const db = context.env.DB;


    // Cegah pendaftaran ganda (nomor HP atau nomor SIM yang sama).
    if (!isInterest) {
      const dup = await db
        .prepare(
          `SELECT id FROM pendaftaran_mitra
           WHERE source != 'campaign-interest-modal' AND (contact = ? OR (sim_number != '' AND sim_number = ?))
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
      : 'SIM: ' + simType + ' (' + clean.simNumber + ') | Syarat: ' + clean.requirementsChecked.length + ' terpenuhi';

    const result = await db
      .prepare(
        `INSERT INTO pendaftaran_mitra
          (name, contact, sim_number, sim_type, role, interest_level, message, requirements_checked, source, lang, status, submitted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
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
        new Date().toISOString()
      )
      .run();

    return jsonRes({ ok: true, id: (result.meta && result.meta.last_row_id) || null });
  } catch (err) {
    return jsonRes({ ok: false, error: 'Gagal menyimpan pendaftaran. Silakan coba lagi.' }, 500);
  }
}

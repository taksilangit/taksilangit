import { jsonRes, normalizePhone } from './_utils.js';

export async function onRequestPost(context) {
  try {
    const data = await context.request.json();
    const name = String(data.name || '').trim();
    const contact = normalizePhone(data.contact || data.phone || '');

    if (!name || !contact) {
      return jsonRes({ ok: false, error: 'Nama lengkap dan Nomor HP/WhatsApp wajib diisi.' }, 400);
    }

    const reqChecked = Array.isArray(data.requirementsChecked)
      ? data.requirementsChecked.join(' | ')
      : String(data.requirementsChecked || '');

    const result = await context.env.DB.prepare(
      `INSERT INTO pendaftaran_mitra
        (name, contact, sim_number, sim_type, role, interest_level, message, requirements_checked, source, lang, status, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
    )
      .bind(
        name,
        contact,
        String(data.simNumber || '').trim(),
        String(data.simType || '').trim(),
        String(data.role || 'Calon Mitra Driver Green SM').trim(),
        String(data.interestLevel || 'Pendaftaran Calon Mitra').trim(),
        String(data.message || '').trim(),
        reqChecked,
        String(data.source || 'mitra-join-form').trim(),
        String(data.lang || 'id').trim(),
        String(data.submittedAt || new Date().toISOString())
      )
      .run();

    return jsonRes({ ok: true, id: result.meta?.last_row_id || null });
  } catch (err) {
    return jsonRes({ ok: false, error: err.message || 'Gagal menyimpan data ke Cloudflare D1.' }, 500);
  }
}

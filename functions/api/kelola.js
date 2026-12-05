import { jsonRes, verifyAdminHeader } from './_utils.js';
import { cleanText, normalizePhoneId, DEPOTS, GENDERS, EXP_DURATIONS } from '../../validasi.js';

// Halaman Kelola Mitra (/kelola/): baca, tambah, ubah, ganti status, hapus calon mitra Green SM.
// Dilindungi PIN admin (header X-Admin-Pin). Hanya data rekrutmen; akun game Kota Langit tidak ada di sini.
// Status (alur 4 Des 2026, revisi): pending = Baru, approved = Proses (Interview · Training · Test Drive),
// bergabung = Sudah Bergabung. Pilihan samping: undangan = Menunggu Undangan, rejected = Batal.

export const STATUSES = ['pending', 'approved', 'bergabung', 'undangan', 'rejected'];
const NOT_RECRUIT = "('kota-langit-waitlist', 'campaign-interest-modal')";
const SIM_TYPES = ['', 'SIM A', 'SIM A Umum', 'SIM BI Umum', 'SIM B', 'SIM B1'];
const COLS = 'id, name, contact, sim_number, sim_type, depot, gender, experience, exp_duration, notes, channel, status, source, message, submitted_at, updated_at, proses_at, modul_akses, modul_progress, kuis_json';

// Tanggal masuk Proses: diisi saat status berubah ke Proses, tetap sama selama masih Proses (diedit tidak menggeser batas).
// Parameter: (status baru, waktu sekarang). Ekspresi SQL memakai nilai status LAMA di baris itu.
const PROSES_AT = `CASE WHEN ? = 'approved' THEN (CASE WHEN status = 'approved' AND proses_at IS NOT NULL THEN proses_at ELSE ? END) ELSE proses_at END`;

function pick(v, list) { return list.includes(v) ? v : ''; }

function readFields(b) {
  const name = cleanText(b.name, 60);
  const contact = normalizePhoneId(b.contact);
  const errors = [];
  if (name.length < 2) errors.push('Nama wajib diisi.');
  if (!/^0\d{8,13}$/.test(contact)) errors.push('Nomor WA tidak valid (contoh 62812xxxxxxxx).');
  const sim = String(b.sim_number || '').replace(/\D/g, '').slice(0, 20);
  const exp = b.experience === 'Ya' || b.experience === 'Tidak' ? b.experience : '';
  const depot = cleanText(b.depot, 30);
  return {
    errors,
    f: {
      name,
      contact,
      sim_number: sim,
      sim_type: pick(cleanText(b.sim_type, 20), SIM_TYPES),
      depot: depot && (DEPOTS.includes(depot) || depot === 'Belum tahu') ? depot : cleanText(depot, 30),
      gender: pick(cleanText(b.gender, 20), GENDERS),
      experience: exp,
      exp_duration: exp === 'Ya' ? pick(cleanText(b.exp_duration, 30), EXP_DURATIONS) : '',
      notes: cleanText(b.notes, 500),
      channel: cleanText(b.channel, 40),
      status: pick(String(b.status || 'approved'), STATUSES) || 'approved'
    }
  };
}

// Data perujuk (halaman 2 form DE). Hanya dikirim ke pemegang PIN, tidak ada di file publik.
const REFERRER = { name: 'Mega Udianto', sap: '7000004252', wa: '62895395110000', depot: 'Bandara (CG)', role: 'Mitra pengemudi', source: 'Pengemudi' };

export async function onRequestGet(context) {
  if (!verifyAdminHeader(context.request, context.env)) return jsonRes({ ok: false, error: 'PIN salah atau belum diisi.' }, 401);
  try {
    const r = await context.env.DB
      .prepare(`SELECT ${COLS} FROM pendaftaran_mitra WHERE source NOT IN ${NOT_RECRUIT} ORDER BY id DESC LIMIT 1000`)
      .all();
    return jsonRes({ ok: true, items: r.results || [], depots: DEPOTS, referrer: REFERRER });
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memuat data calon mitra.' }, 500);
  }
}

export async function onRequestPost(context) {
  if (!verifyAdminHeader(context.request, context.env)) return jsonRes({ ok: false, error: 'PIN salah atau belum diisi.' }, 401);
  const db = context.env.DB;
  let b;
  try { b = await context.request.json(); } catch (e) { return jsonRes({ ok: false, error: 'Format data tidak valid.' }, 400); }
  const action = String(b.action || '');
  const id = Number(b.id || 0);
  const now = new Date().toISOString();
  try {
    if (action === 'status') {
      const st = pick(String(b.status || ''), STATUSES);
      if (!id || !st) return jsonRes({ ok: false, error: 'Status tidak valid.' }, 400);
      await db.prepare(`UPDATE pendaftaran_mitra SET status = ?, updated_at = ?, proses_at = ${PROSES_AT} WHERE id = ? AND source NOT IN ${NOT_RECRUIT}`).bind(st, now, st, now, id).run();
      return jsonRes({ ok: true });
    }
    if (action === 'save') {
      const { errors, f } = readFields(b);
      if (errors.length) return jsonRes({ ok: false, error: errors.join(' ') }, 400);
      const dup = await db
        .prepare(`SELECT id, name FROM pendaftaran_mitra WHERE contact = ? AND id != ? AND source NOT IN ${NOT_RECRUIT} LIMIT 1`)
        .bind(f.contact, id || 0)
        .first();
      if (dup && !b.force) return jsonRes({ ok: false, duplicate: dup, error: 'Nomor WA ini sudah dipakai ' + dup.name + '.' }, 409);
      if (id) {
        await db
          .prepare(`UPDATE pendaftaran_mitra SET name = ?, contact = ?, sim_number = ?, sim_type = ?, depot = ?, gender = ?, experience = ?, exp_duration = ?, notes = ?, channel = ?, status = ?, updated_at = ?, proses_at = ${PROSES_AT} WHERE id = ? AND source NOT IN ${NOT_RECRUIT}`)
          .bind(f.name, f.contact, f.sim_number, f.sim_type, f.depot, f.gender, f.experience, f.exp_duration, f.notes, f.channel, f.status, now, f.status, now, id)
          .run();
        return jsonRes({ ok: true, id });
      }
      const r = await db
        .prepare(`INSERT INTO pendaftaran_mitra (name, contact, sim_number, sim_type, depot, gender, experience, exp_duration, notes, channel, status, source, message, submitted_at, updated_at, proses_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'kelola', 'Ditambahkan dari halaman Kelola Mitra', ?, ?, ?)`)
        .bind(f.name, f.contact, f.sim_number, f.sim_type, f.depot, f.gender, f.experience, f.exp_duration, f.notes, f.channel, f.status, now, now, f.status === 'approved' ? now : null)
        .run();
      return jsonRes({ ok: true, id: (r.meta && r.meta.last_row_id) || null });
    }
    if (action === 'modul') {
      // Beri / cabut akses modul pembekalan. Hanya pengelola yang bisa; calon mitra tidak bisa meminta sendiri.
      if (!Number.isInteger(id) || id <= 0) {
        return jsonRes({ ok: false, error: 'ID calon mitra tidak valid.' }, 400);
      }
      if (typeof b.on !== 'boolean' && b.on !== 0 && b.on !== 1) {
        return jsonRes({ ok: false, error: 'Nilai akses modul tidak valid.' }, 400);
      }
      const on = b.on === true || b.on === 1 ? 1 : 0;
      const row = await db
        .prepare(`SELECT id, status FROM pendaftaran_mitra WHERE id = ? AND source NOT IN ${NOT_RECRUIT}`)
        .bind(id)
        .first();
      if (!row) {
        return jsonRes({ ok: false, error: 'Calon mitra tidak ditemukan.' }, 404);
      }
      if (on === 1 && row.status !== 'approved') {
        return jsonRes({ ok: false, error: 'Akses modul hanya dapat diaktifkan untuk calon mitra dengan status Proses.' }, 400);
      }
      const res = await db
        .prepare(`UPDATE pendaftaran_mitra SET modul_akses = ?, modul_akses_at = CASE WHEN ? = 1 THEN ? ELSE modul_akses_at END, updated_at = ? WHERE id = ? AND source NOT IN ${NOT_RECRUIT}${on === 1 ? " AND status = 'approved'" : ''}`)
        .bind(on, on, now, now, id)
        .run();
      const changes = Number((res && res.meta && res.meta.changes) || 0);
      if (changes < 1) {
        return jsonRes({ ok: false, error: 'Gagal memperbarui akses modul. Periksa status calon mitra.' }, 409);
      }
      return jsonRes({ ok: true, id, modul_akses: on });
    }

    if (action === 'delete') {
      if (!id) return jsonRes({ ok: false, error: 'ID tidak valid.' }, 400);
      await db.prepare(`DELETE FROM pendaftaran_mitra WHERE id = ? AND source NOT IN ${NOT_RECRUIT}`).bind(id).run();
      return jsonRes({ ok: true });
    }
    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal menyimpan perubahan.' }, 500);
  }
}
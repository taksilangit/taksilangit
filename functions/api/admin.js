import {
  jsonRes,
  verifyAdminHeader,
  normalizePhone,
  slugifyUsername,
  sha256Hex,
  generateRandomPin
} from './_utils.js';

export async function onRequestGet(context) {
  if (!verifyAdminHeader(context.request, context.env)) {
    return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  }
  try {
    const db = context.env.DB;
    const apps = await db
      .prepare('SELECT * FROM pendaftaran_mitra ORDER BY id DESC LIMIT 200')
      .all();

    const users = await db
      .prepare(
        `SELECT u.id, u.username, u.name, u.phone, u.sim_number, u.sim_type, u.fleet_code, u.plate_number, u.status, u.created_at,
                COALESCE(SUM(d.orders_count), 0) AS total_trips,
                COALESCE(SUM(d.km_exec), 0) AS total_km,
                COALESCE(SUM(d.pure_net), 0) AS total_pure_net
         FROM users u
         LEFT JOIN daily_logs d ON d.user_id = u.id
         GROUP BY u.id
         ORDER BY u.id DESC
         LIMIT 200`
      )
      .all();

    const comm = await db
      .prepare(
        `SELECT COUNT(DISTINCT id) AS total_users FROM users WHERE status = 'active'`
      )
      .first();

    const totals = await db
      .prepare(
        `SELECT COALESCE(SUM(orders_count), 0) AS total_trips,
                COALESCE(SUM(km_exec), 0) AS total_km,
                COALESCE(SUM(pure_net), 0) AS total_pure_net
         FROM daily_logs`
      )
      .first();

    const totalKm = Number(totals?.total_km || 0);
    return jsonRes({
      ok: true,
      applications: apps.results || [],
      users: users.results || [],
      community: {
        activeUsers: Number(comm?.total_users || 0),
        totalTrips: Number(totals?.total_trips || 0),
        totalKm: Math.round(totalKm * 10) / 10,
        totalPureNet: Number(totals?.total_pure_net || 0),
        co2SavedKg: Math.round(totalKm * 0.125),
        treesEq: Math.max(0, Math.round((totalKm * 0.125) / 21))
      }
    });
  } catch (err) {
    return jsonRes({ ok: false, error: err.message || 'Gagal memuat data admin.' }, 500);
  }
}

export async function onRequestPost(context) {
  if (!verifyAdminHeader(context.request, context.env)) {
    return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  }
  try {
    const db = context.env.DB;
    const body = await context.request.json();
    const action = String(body.action || '');

    if (action === 'approve') {
      const appId = Number(body.id || 0);
      const appRow = await db
        .prepare('SELECT * FROM pendaftaran_mitra WHERE id = ?')
        .bind(appId)
        .first();
      if (!appRow) return jsonRes({ ok: false, error: 'Data pendaftar tidak ditemukan.' }, 404);

      const phone = normalizePhone(appRow.contact);
      const existing = await db.prepare('SELECT id, username, name, phone FROM users WHERE phone = ?').bind(phone).first();
      if (existing) {
        await db
          .prepare("UPDATE pendaftaran_mitra SET status = 'approved', approved_user_id = ? WHERE id = ?")
          .bind(existing.id, appId)
          .run();
        return jsonRes({
          ok: true,
          alreadyExists: true,
          user: existing,
          message: 'Nomor HP ini sudah punya akun mitra. Status pendaftaran ditandai Disetujui.'
        });
      }

      const rawPin = String(body.pin || '').trim() || generateRandomPin();
      const pinHash = await sha256Hex(rawPin);
      let username = slugifyUsername(appRow.name);
      const checkU = await db.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
      if (checkU) {
        username = slugifyUsername(appRow.name, String(Math.floor(10 + Math.random() * 89)));
      }

      const ins = await db
        .prepare(
          `INSERT INTO users (username, name, phone, pin_hash, sim_number, sim_type, fleet_code, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`
        )
        .bind(
          username,
          appRow.name,
          phone,
          pinHash,
          appRow.sim_number || '',
          appRow.sim_type || 'SIM A',
          String(body.fleetCode || '').trim()
        )
        .run();

      const newUserId = ins.meta?.last_row_id || null;
      await db
        .prepare("UPDATE pendaftaran_mitra SET status = 'approved', approved_user_id = ? WHERE id = ?")
        .bind(newUserId, appId)
        .run();

      return jsonRes({
        ok: true,
        user: { id: newUserId, username, name: appRow.name, phone },
        generatedPin: rawPin
      });
    }

    if (action === 'reject') {
      await db
        .prepare("UPDATE pendaftaran_mitra SET status = 'rejected' WHERE id = ?")
        .bind(Number(body.id || 0))
        .run();
      return jsonRes({ ok: true });
    }

    if (action === 'delete_app') {
      await db
        .prepare('DELETE FROM pendaftaran_mitra WHERE id = ?')
        .bind(Number(body.id || 0))
        .run();
      return jsonRes({ ok: true });
    }

    if (action === 'create_user') {
      const name = String(body.name || '').trim();
      const phone = normalizePhone(body.phone || '');
      const rawPin = String(body.pin || '').trim() || generateRandomPin();
      if (!name || !phone) return jsonRes({ ok: false, error: 'Nama dan No HP wajib diisi.' }, 400);
      const pinHash = await sha256Hex(rawPin);
      let username = slugifyUsername(body.username || name);
      const checkU = await db.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
      if (checkU) username = slugifyUsername(name, String(Math.floor(10 + Math.random() * 89)));

      const ins = await db
        .prepare(
          `INSERT INTO users (username, name, phone, pin_hash, fleet_code, plate_number, status)
           VALUES (?, ?, ?, ?, ?, ?, 'active')`
        )
        .bind(
          username,
          name,
          phone,
          pinHash,
          String(body.fleetCode || '').trim(),
          String(body.plateNumber || '').trim()
        )
        .run();

      return jsonRes({
        ok: true,
        user: { id: ins.meta?.last_row_id, username, name, phone },
        generatedPin: rawPin
      });
    }

    if (action === 'reset_pin') {
      const userId = Number(body.userId || 0);
      const newPin = String(body.pin || '').trim() || generateRandomPin();
      const pinHash = await sha256Hex(newPin);
      await db.prepare('UPDATE users SET pin_hash = ? WHERE id = ?').bind(pinHash, userId).run();
      return jsonRes({ ok: true, generatedPin: newPin });
    }

    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (err) {
    return jsonRes({ ok: false, error: err.message || 'Gagal memproses permintaan admin.' }, 500);
  }
}

import { jsonRes, normalizePhone, sha256Hex, createSessionToken, verifySessionToken } from './_utils.js';

export async function onRequestPost(context) {
  try {
    const db = context.env.DB;
    const body = await context.request.json();
    const action = String(body.action || 'login');

    if (action === 'change_pin') {
      const session = await verifySessionToken(context.request, context.env);
      if (!session || !session.uid) return jsonRes({ ok: false, error: 'Sesi habis. Silakan login ulang.' }, 401);
      const newPin = String(body.newPin || '').trim();
      if (!/^\d{6}$/.test(newPin)) {
        return jsonRes({ ok: false, error: 'PIN baru harus 6 digit angka.' }, 400);
      }
      const pinHash = await sha256Hex(newPin);
      await db.prepare('UPDATE users SET pin_hash = ? WHERE id = ?').bind(pinHash, session.uid).run();
      return jsonRes({ ok: true });
    }

    // Default: login dengan Nomor HP + PIN
    const phone = normalizePhone(body.phone || '');
    const pin = String(body.pin || '').trim();
    if (!phone || !pin) {
      return jsonRes({ ok: false, error: 'Masukkan Nomor HP dan PIN 6 digit Anda.' }, 400);
    }

    const user = await db
      .prepare('SELECT id, username, name, phone, pin_hash, fleet_code, plate_number, home_terminal, role, status FROM users WHERE phone = ?')
      .bind(phone)
      .first();

    if (!user) {
      return jsonRes({ ok: false, error: 'Nomor HP belum terdaftar sebagai Mitra aktif.' }, 401);
    }
    if (user.status !== 'active') {
      return jsonRes({ ok: false, error: 'Akun mitra sedang nonaktif. Hubungi admin.' }, 403);
    }

    const pinHash = await sha256Hex(pin);
    if (pinHash !== user.pin_hash) {
      return jsonRes({ ok: false, error: 'PIN salah. Cek kembali PIN 6 digit Anda.' }, 401);
    }

    const token = await createSessionToken({ uid: user.id, username: user.username, role: user.role }, context.env);
    return jsonRes({
      ok: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        phone: user.phone,
        fleetCode: user.fleet_code,
        plateNumber: user.plate_number,
        homeTerminal: user.home_terminal
      }
    });
  } catch (err) {
    return jsonRes({ ok: false, error: err.message || 'Gagal login.' }, 500);
  }
}

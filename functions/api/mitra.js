import { jsonRes, verifySessionToken, slugifyUsername } from './_utils.js';

export async function onRequestGet(context) {
  const session = await verifySessionToken(context.request, context.env);
  if (!session || !session.uid) {
    return jsonRes({ ok: false, error: 'Sesi tidak valid. Silakan login kembali.' }, 401);
  }
  try {
    const db = context.env.DB;
    const uid = session.uid;

    const user = await db
      .prepare('SELECT id, username, name, phone, sim_type, fleet_code, plate_number, home_terminal, created_at FROM users WHERE id = ?')
      .bind(uid)
      .first();
    if (!user) return jsonRes({ ok: false, error: 'Akun tidak ditemukan.' }, 404);

    const logsRes = await db
      .prepare('SELECT * FROM daily_logs WHERE user_id = ? ORDER BY day_date DESC LIMIT 120')
      .bind(uid)
      .all();

    const tripsRes = await db
      .prepare('SELECT * FROM trips WHERE user_id = ? ORDER BY trip_date DESC, trip_time DESC, id DESC LIMIT 100')
      .bind(uid)
      .all();

    const agg = await db
      .prepare(
        `SELECT COUNT(*) AS total_days,
                SUM(CASE WHEN is_leave = 0 THEN 1 ELSE 0 END) AS active_days,
                COALESCE(SUM(orders_count), 0) AS total_trips,
                COALESCE(SUM(fare_amount), 0) AS total_fare,
                COALESCE(SUM(gross_total), 0) AS total_gross,
                COALESCE(SUM(pure_net), 0) AS total_pure_net,
                COALESCE(SUM(km_exec), 0) AS total_km,
                COALESCE(SUM(online_minutes), 0) AS total_minutes
         FROM daily_logs WHERE user_id = ?`
      )
      .bind(uid)
      .first();

    const totalKm = Number(agg?.total_km || 0);
    const co2Kg = Math.round(totalKm * 0.125);
    return jsonRes({
      ok: true,
      user,
      summary: {
        activeDays: Number(agg?.active_days || 0),
        totalTrips: Number(agg?.total_trips || 0),
        totalFare: Number(agg?.total_fare || 0),
        totalGross: Number(agg?.total_gross || 0),
        totalPureNet: Number(agg?.total_pure_net || 0),
        totalKm: Math.round(totalKm * 10) / 10,
        totalMinutes: Number(agg?.total_minutes || 0),
        co2SavedKg: co2Kg,
        treesEq: Math.max(0, Math.round(co2Kg / 21)),
        fuelSavedLiters: Math.round(totalKm / 11.5)
      },
      dailyLogs: logsRes.results || [],
      trips: tripsRes.results || []
    });
  } catch (err) {
    return jsonRes({ ok: false, error: err.message || 'Gagal memuat data mitra.' }, 500);
  }
}

export async function onRequestPost(context) {
  const session = await verifySessionToken(context.request, context.env);
  if (!session || !session.uid) {
    return jsonRes({ ok: false, error: 'Sesi tidak valid. Silakan login kembali.' }, 401);
  }
  try {
    const db = context.env.DB;
    const uid = session.uid;
    const body = await context.request.json();
    const action = String(body.action || '');

    if (action === 'save_daily') {
      const dayDate = String(body.dayDate || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dayDate)) {
        return jsonRes({ ok: false, error: 'Format tanggal tidak valid.' }, 400);
      }
      const isLeave = body.isLeave ? 1 : 0;
      const ordersCount = isLeave ? 0 : Math.max(0, Math.round(Number(body.ordersCount || 0)));
      const fareAmount = isLeave ? 0 : Math.max(0, Math.round(Number(body.fareAmount || 0)));
      const grossTotal = isLeave ? 0 : Math.max(fareAmount, Math.round(Number(body.grossTotal || fareAmount)));
      const pureNet = isLeave ? 0 : Math.round(fareAmount * 0.4179);
      const kmExec = isLeave ? 0 : Math.max(0, Math.round(Number(body.kmExec || 0) * 10) / 10);
      const onlineMinutes = isLeave ? 0 : Math.max(0, Math.round(Number(body.onlineMinutes || 0)));
      const note = String(body.note || '').trim().slice(0, 200);

      await db
        .prepare(
          `INSERT INTO daily_logs (user_id, day_date, orders_count, fare_amount, gross_total, pure_net, km_exec, online_minutes, is_leave, note)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(user_id, day_date) DO UPDATE SET
             orders_count = excluded.orders_count,
             fare_amount = excluded.fare_amount,
             gross_total = excluded.gross_total,
             pure_net = excluded.pure_net,
             km_exec = excluded.km_exec,
             online_minutes = excluded.online_minutes,
             is_leave = excluded.is_leave,
             note = excluded.note`
        )
        .bind(uid, dayDate, ordersCount, fareAmount, grossTotal, pureNet, kmExec, onlineMinutes, isLeave, note)
        .run();

      return jsonRes({ ok: true, pureNet });
    }

    if (action === 'delete_daily') {
      await db
        .prepare('DELETE FROM daily_logs WHERE id = ? AND user_id = ?')
        .bind(Number(body.id || 0), uid)
        .run();
      return jsonRes({ ok: true });
    }

    if (action === 'add_trip') {
      const tripDate = String(body.tripDate || '').slice(0, 10);
      const tripTime = String(body.tripTime || '08:00').slice(0, 5);
      const origin = String(body.origin || '').trim().slice(0, 120);
      const destination = String(body.destination || '').trim().slice(0, 120);
      if (!tripDate || !origin || !destination) {
        return jsonRes({ ok: false, error: 'Tanggal, titik jemput, dan tujuan wajib diisi.' }, 400);
      }
      const km = Math.max(0, Math.round(Number(body.km || 0) * 10) / 10);
      const fare = Math.max(0, Math.round(Number(body.fareAmount || 0)));
      const isAirport = body.isAirport === false ? 0 : 1;
      const note = String(body.note || '').trim().slice(0, 150);

      await db
        .prepare(
          `INSERT INTO trips (user_id, trip_date, trip_time, origin, destination, km, fare_amount, is_airport, note)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(uid, tripDate, tripTime, origin, destination, km, fare, isAirport, note)
        .run();

      return jsonRes({ ok: true });
    }

    if (action === 'delete_trip') {
      await db
        .prepare('DELETE FROM trips WHERE id = ? AND user_id = ?')
        .bind(Number(body.id || 0), uid)
        .run();
      return jsonRes({ ok: true });
    }

    if (action === 'update_profile') {
      const name = String(body.name || '').trim().slice(0, 80);
      const fleetCode = String(body.fleetCode || '').trim().slice(0, 30);
      const plateNumber = String(body.plateNumber || '').trim().slice(0, 20);
      const homeTerminal = String(body.homeTerminal || 'Bandara Soetta').trim().slice(0, 50);
      const username = slugifyUsername(body.username || name);

      if (!name) return jsonRes({ ok: false, error: 'Nama tidak boleh kosong.' }, 400);
      const dup = await db
        .prepare('SELECT id FROM users WHERE username = ? AND id != ?')
        .bind(username, uid)
        .first();
      if (dup) return jsonRes({ ok: false, error: 'Username sudah dipakai mitra lain.' }, 409);

      await db
        .prepare('UPDATE users SET name = ?, username = ?, fleet_code = ?, plate_number = ?, home_terminal = ? WHERE id = ?')
        .bind(name, username, fleetCode, plateNumber, homeTerminal, uid)
        .run();

      return jsonRes({ ok: true, username });
    }

    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (err) {
    return jsonRes({ ok: false, error: err.message || 'Gagal menyimpan data.' }, 500);
  }
}

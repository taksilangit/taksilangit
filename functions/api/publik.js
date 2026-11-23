import { jsonRes } from './_utils.js';

export async function onRequestGet(context) {
  try {
    const db = context.env.DB;
    const url = new URL(context.request.url);
    const username = String(url.searchParams.get('u') || '').trim().toLowerCase();

    if (username) {
      const user = await db
        .prepare("SELECT id, username, name, fleet_code, plate_number, home_terminal, created_at FROM users WHERE username = ? AND status = 'active'")
        .bind(username)
        .first();
      if (!user) return jsonRes({ ok: false, error: 'Profil mitra tidak ditemukan.' }, 404);

      const agg = await db
        .prepare(
          `SELECT SUM(CASE WHEN is_leave = 0 THEN 1 ELSE 0 END) AS active_days,
                  COALESCE(SUM(orders_count), 0) AS total_trips,
                  COALESCE(SUM(km_exec), 0) AS total_km
           FROM daily_logs WHERE user_id = ?`
        )
        .bind(user.id)
        .first();

      const recentTrips = await db
        .prepare('SELECT trip_date, trip_time, origin, destination, km, is_airport FROM trips WHERE user_id = ? ORDER BY trip_date DESC, id DESC LIMIT 10')
        .bind(user.id)
        .all();

      const totalKm = Number(agg?.total_km || 0);
      const co2Kg = Math.round(totalKm * 0.125);
      return jsonRes({
        ok: true,
        profile: {
          username: user.username,
          name: user.name,
          fleetCode: user.fleet_code,
          plateNumber: user.plate_number,
          homeTerminal: user.home_terminal,
          activeDays: Number(agg?.active_days || 0),
          totalTrips: Number(agg?.total_trips || 0),
          totalKm: Math.round(totalKm * 10) / 10,
          co2SavedKg: co2Kg,
          treesEq: Math.max(0, Math.round(co2Kg / 21)),
          fuelSavedLiters: Math.round(totalKm / 11.5),
          recentTrips: recentTrips.results || []
        }
      });
    }

    // Default: Ringkasan Dampak Kolektif Komunitas Taksi Langit
    const commUsers = await db.prepare("SELECT COUNT(*) AS cnt FROM users WHERE status = 'active'").first();
    const commLogs = await db
      .prepare('SELECT COALESCE(SUM(orders_count), 0) AS trips, COALESCE(SUM(km_exec), 0) AS km FROM daily_logs')
      .first();
    const km = Number(commLogs?.km || 0);
    const co2Kg = Math.round(km * 0.125);
    return jsonRes({
      ok: true,
      community: {
        activeDrivers: Number(commUsers?.cnt || 0),
        totalTrips: Number(commLogs?.trips || 0),
        totalKm: Math.round(km * 10) / 10,
        co2SavedKg: co2Kg,
        treesEq: Math.max(0, Math.round(co2Kg / 21))
      }
    });
  } catch (err) {
    return jsonRes({ ok: false, error: err.message || 'Gagal memuat profil publik.' }, 500);
  }
}

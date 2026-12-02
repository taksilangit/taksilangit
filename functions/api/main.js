import { jsonRes } from './_utils.js';
import { cleanText } from '../../validasi.js';
import { ensureTables, getByToken, publicWarga, rankOf, allow, maybePurge } from './_warga-lib.js';
import { displayName } from './_saring.js';
import { makePads, STOPS, manhattan, padRoute, padKey, KM, payFor, minTripMs, CHARGE, SKIP_COST, DEREK_COST, SERVIS_COST, gameClock, weatherAt, PLACES, DEPOTS, DEPOT_DEFAULT, LAMBUNG_DIGITS, lambungOf, POI, POI_WAIT, SPKLU_UMUM, STOCKYARD, tarifIsi, BONUS_DAFTAR, isSpkluUmum, bagianDriver, r1, BENGKEL_BUKA, CUCI_COST, KOPI_COST, KOPI_MIN, shiftMalam } from '../../kota-langit/peta.js';
import { BANDARA, isBandara, jamSibuk, isMalam, BONUS, misiHari, MISI, hariWIB, lencanaBaru, LENCANA, AJAK_KOIN, AJAK_MAX, EVENT, eventAktif } from '../../kota-langit/progres.js';
import { KERJA_MAX, STREAK_MAX, ISTIRAHAT, SEHAT_STREAK, SEHAT_HARI, SEHAT_CEPAT, gameMinMs, msToGameMin, SOAL, soalHariIni, LULUS_MIN, TD_RUTE, hitungKerja } from '../../kota-langit/aturan.js';

// Permainan Kota Langit untuk warga (token sesi dari pendaftaran).
// Server yang menentukan order, bayaran, dan kapan perjalanan boleh selesai, sehingga GMV tidak bisa dipalsukan dari browser.
// GET ?lb=7|all -> Leaderboard GMV Taksi Langit (warga tetap dan sementara yang masih aktif), di-cache 60 detik.
const PADS = makePads();
const ORDER_TTL = 15 * 60000; // order kedaluwarsa setelah 15 menit
const MIN_ORDER_GAP = 3000; // jeda minimum antar order baru per warga
const MAX_TRIPS_HOUR = 90; // batas perjalanan per jam per warga
const LB_SIZE = 20;
const STATES = ['online', 'isi', 'servis', 'jelajah', 'narik'];
const MIN_KONDISI = 10; // di bawah ini taksi wajib servis di Bengkel Langit sebelum menerima order
// Order tidak selalu langsung ada: jeda acak (ms) sebelum order berikutnya. Bisa diatur lewat env KL_ORDER_WAIT="min-max".
function orderWait(env) {
  const m = /^(\d+)-(\d+)$/.exec(String((env && env.KL_ORDER_WAIT) || ''));
  const [lo, hi] = m ? [Number(m[1]), Number(m[2])] : [3000, 20000];
  return lo + randInt(Math.max(1, hi - lo + 1));
}

function randInt(n) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
}
const pick = (arr) => arr[randInt(arr.length)];
// Buku koin: setiap perubahan saldo Koin Awan dicatat (riwayat saldo driver, 30 hari).
const koin = (db, wid, delta, jenis, ket, now) => db.prepare('INSERT INTO kl_koin (warga_id, at, delta, jenis, ket) VALUES (?, ?, ?, ?, ?)').bind(wid, now, delta, jenis, String(ket || '').slice(0, 80));
// Misi harian: tambah progres, kembalikan pernyataan SQL, misi yang baru selesai, dan total hadiah.
async function majuMisi(db, wid, now, ctx) {
  const day = hariWIB(now), list = misiHari(day);
  const rows = await db.prepare('SELECT k, prog, done FROM kl_misi WHERE warga_id = ? AND day = ?').bind(wid, day).all();
  const cur = Object.fromEntries((rows.results || []).map((r) => [r.k, r]));
  const stmts = [], selesai = [];
  let reward = 0, doneCount = 0;
  for (const m of list) {
    const c = cur[m.k] || { prog: 0, done: 0 };
    if (c.done) { doneCount++; continue; }
    const inc = Math.max(0, Math.round(m.inc(ctx) || 0));
    if (!inc) continue;
    const prog = Math.min(m.t, Number(c.prog) + inc), done = prog >= m.t ? 1 : 0;
    if (done) { selesai.push({ k: m.k, n: m.n, ico: m.ico, r: m.r }); reward += m.r; doneCount++; }
    stmts.push(db.prepare('INSERT INTO kl_misi (warga_id, day, k, prog, done) VALUES (?, ?, ?, ?, ?) ON CONFLICT(warga_id, day, k) DO UPDATE SET prog = excluded.prog, done = excluded.done').bind(wid, day, m.k, prog, done));
  }
  if (reward) stmts.push(db.prepare('UPDATE warga SET spent = spent - ? WHERE id = ?').bind(reward, wid), koin(db, wid, reward, 'misi', selesai.map((x) => x.n).join(', '), now));
  return { stmts, selesai, reward, semua: selesai.length > 0 && doneCount === list.length };
}
// Lencana: simpan yang belum dimiliki, kembalikan yang baru.
async function beriLencana(db, wid, keys, now) {
  if (!keys.length) return { stmts: [], baru: [] };
  const have = new Set(((await db.prepare('SELECT k FROM kl_lencana WHERE warga_id = ?').bind(wid).all()).results || []).map((r) => r.k));
  const baru = [...new Set(keys)].filter((k) => LENCANA[k] && !have.has(k));
  return { stmts: baru.map((k) => db.prepare('INSERT OR IGNORE INTO kl_lencana (warga_id, k, at) VALUES (?, ?, ?)').bind(wid, k, now)), baru };
}
const orderId = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map((b) => b.toString(16).padStart(2, '0')).join(''); };

// Leaderboard per pool depot (7 hari): total GMV, perjalanan, dan jumlah driver aktif.
async function leaderboardDepot(db) {
  const now = Date.now();
  const r = await db
    .prepare(
      `SELECT w.depot AS depot, SUM(t.pay) AS gmv, COUNT(*) AS trips, COUNT(DISTINCT t.warga_id) AS drivers
       FROM kl_trip t JOIN warga w ON w.id = t.warga_id
       WHERE t.done_at > ? AND w.depot != '' AND (w.expires_at = 0 OR w.expires_at > ?)
       GROUP BY w.depot`
    )
    .bind(now - 7 * 86400000, now)
    .all();
  const by = Object.fromEntries((r.results || []).map((x) => [x.depot, x]));
  return Object.entries(DEPOTS)
    .map(([k, d]) => ({ depot: k, n: d.n, kode: d.kode, gmv: Number((by[k] || {}).gmv || 0), trips: Number((by[k] || {}).trips || 0), drivers: Number((by[k] || {}).drivers || 0) }))
    .sort((a, b) => b.gmv - a.gmv || b.trips - a.trips);
}
async function leaderboard(db, period) {
  const now = Date.now();
  if (period === 'event') {
    // Pekan Pembukaan: GMV dari perjalanan selama event. Setelah event selesai, 10 besar mendapat lencana (sekali).
    const r = await db
      .prepare(
        `SELECT w.id, w.username, w.status, w.tipe, w.depot, w.lambung, SUM(t.pay) AS gmv, COUNT(*) AS trips, ROUND(AVG(t.rating), 2) AS rating
         FROM kl_trip t JOIN warga w ON w.id = t.warga_id
         WHERE t.done_at >= ? AND t.done_at < ? AND (w.expires_at = 0 OR w.expires_at > ?)
         GROUP BY t.warga_id ORDER BY gmv DESC, trips DESC LIMIT ?`
      )
      .bind(EVENT.mulai, EVENT.selesai, now, LB_SIZE)
      .all();
    const rows = r.results || [];
    if (now >= EVENT.selesai && rows.length) {
      const done = await db.prepare("SELECT v FROM warga_meta WHERE k = 'event_juara'").first();
      if (!done) {
        await db.batch([
          ...rows.slice(0, EVENT.top).map((x) => db.prepare("INSERT OR IGNORE INTO kl_lencana (warga_id, k, at) VALUES (?, 'juarabuka', ?)").bind(x.id, now)),
          db.prepare("INSERT INTO warga_meta (k, v) VALUES ('event_juara', ?) ON CONFLICT(k) DO NOTHING").bind(String(now))
        ]);
      }
    }
    return rows;
  }
  if (period === '7') {
    const r = await db
      .prepare(
        `SELECT w.id, w.username, w.status, w.tipe, w.depot, w.lambung, SUM(t.pay) AS gmv, COUNT(*) AS trips, ROUND(AVG(t.rating), 2) AS rating
         FROM kl_trip t JOIN warga w ON w.id = t.warga_id
         WHERE t.done_at > ? AND (w.expires_at = 0 OR w.expires_at > ?)
         GROUP BY t.warga_id ORDER BY gmv DESC, trips DESC LIMIT ?`
      )
      .bind(now - 7 * 86400000, now, LB_SIZE)
      .all();
    return r.results || [];
  }
  const r = await db
    .prepare(
      `SELECT id, username, status, tipe, depot, lambung, gmv, trips, CASE WHEN trips > 0 THEN ROUND(1.0 * rating_sum / trips, 2) ELSE 0 END AS rating
       FROM warga WHERE gmv > 0 AND (expires_at = 0 OR expires_at > ?) ORDER BY gmv DESC, trips DESC LIMIT ?`
    )
    .bind(now, LB_SIZE)
    .all();
  return r.results || [];
}

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const lb = url.searchParams.get('lb');
    const period = lb === '7' ? '7' : lb === 'depot' ? 'depot' : lb === 'event' ? 'event' : 'all';
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const key = new Request(url.origin + '/api/main?lb=' + period);
    if (cache) {
      const hit = await cache.match(key);
      if (hit) return hit;
    }
    const db = context.env.DB;
    await ensureTables(db);
    const body = period === 'depot'
      ? { ok: true, period, at: new Date().toISOString(), depots: await leaderboardDepot(db) }
      : { ok: true, period, at: new Date().toISOString(), ...(period === 'event' ? { event: { n: EVENT.n, mulai: EVENT.mulai, selesai: EVENT.selesai, top: EVENT.top } } : {}), rows: (await leaderboard(db, period)).map((r) => ({ nama: displayName(r), id: r.id, asli: r.status === 'asli', sementara: r.tipe === 'sementara', gmv: Number(r.gmv), trips: Number(r.trips), rating: Number(r.rating), lambung: lambungOf(r.depot, r.lambung) })) };
    const res = new Response(JSON.stringify(body), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' }
    });
    if (cache && context.waitUntil) context.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memuat leaderboard.' }, 500);
  }
}

export async function onRequestPost(context) {
  try {
    const db = context.env.DB;
    await ensureTables(db);
    let data;
    try { data = await context.request.json(); } catch (e) { return jsonRes({ ok: false, error: 'Format data tidak valid.' }, 400); }
    const act = cleanText(data && data.act, 20);
    if (!(await allow(context, 'main', 240, 10))) return jsonRes({ ok: false, error: 'Terlalu banyak permintaan. Istirahat sebentar.' }, 429);
    const w = await getByToken(db, data.token);
    if (!w) return jsonRes({ ok: false, code: 'sesi', error: 'Sesi warga tidak ditemukan atau sudah kedaluwarsa. Daftar lagi untuk bermain.' }, 401);
    const now = Date.now();
    const out = async (extra, ww) => {
      const cur = ww || (await db.prepare('SELECT * FROM warga WHERE id = ?').bind(w.id).first());
      return jsonRes({ ok: true, now: Date.now(), warga: publicWarga(cur, false), rank: await rankOf(db, cur), ...extra });
    };
    const seen = (state) => db.prepare('UPDATE warga SET last_seen = ?, state = ? WHERE id = ?').bind(now, state, w.id).run();
    // jam kerja berjalan: tambahkan waktu bertugas sejak titik hitung terakhir; on = tetap bertugas setelah ini
    const tick = async (on) => {
      const k = hitungKerja({ kerjaDay: w.kerja_day, kerjaMin: w.kerja_min, streakMin: w.streak_min, dutyAt: w.duty_at, lastDone: w.last_done }, now, gameClock);
      const k0 = Number(w.kerja_day) === k.day ? Number(w.kerja_min) : 0, s0 = Number(w.streak_min);
      const sehat = (s0 < SEHAT_STREAK && k.streak >= SEHAT_STREAK) || (k0 < SEHAT_HARI && k.kerja >= SEHAT_HARI) ? 1 : 0;
      const lastDone = Number(w.duty_at) > 0 || on ? now : Number(w.last_done);
      const kerja = Math.round(k.kerja * 10) / 10, streak = Math.round(k.streak * 10) / 10;
      await db.prepare('UPDATE warga SET kerja_day = ?, kerja_min = ?, streak_min = ?, duty_at = ?, last_done = ?, sehat_due = MAX(sehat_due, ?) WHERE id = ?').bind(k.day, kerja, streak, on ? now : 0, lastDone, sehat, w.id).run();
      Object.assign(w, { kerja_day: k.day, kerja_min: kerja, streak_min: streak, duty_at: on ? now : 0, last_done: lastDone, sehat_due: Math.max(Number(w.sehat_due) || 0, sehat) });
    };
    const kerjaOut = () => ({ kerjaDay: Number(w.kerja_day), kerjaMin: Number(w.kerja_min), streakMin: Number(w.streak_min), dutyAt: Number(w.duty_at), lastDone: Number(w.last_done), sehatDue: Number(w.sehat_due) > 0 });

    if (act === 'sesi') {
      if (context.waitUntil) context.waitUntil(maybePurge(db));
      await seen('jelajah');
      await tick(false); // baru membuka game: belum bertugas
      return out({}, w);
    }

    // detak kehadiran: dipakai peta realtime (pengunjung melihat taksi warga lain)
    if (act === 'detak') {
      const st = String(data.state || '');
      await seen(STATES.includes(st) ? st : 'jelajah');
      await tick(['online', 'narik', 'poi'].includes(st));
      return jsonRes({ ok: true, now, kerja: kerjaOut() });
    }
    if (act === 'offline') {
      await db.prepare("UPDATE warga SET last_seen = 0, state = '' WHERE id = ?").bind(w.id).run();
      await tick(false);
      return jsonRes({ ok: true });
    }

    // ---------- pelatihan keselamatan, test drive, SIM ----------
    if (act === 'soal') {
      const day = Math.floor(now / 86400000);
      return jsonRes({ ok: true, seed: day, soal: soalHariIni(day).map((i) => ({ q: SOAL[i].q, o: SOAL[i].o })) });
    }
    if (act === 'ujian') {
      if (!(await allow(context, 'ujian', 6, 10))) return jsonRes({ ok: false, error: 'Terlalu sering mencoba. Pelajari lagi materinya, coba beberapa menit lagi.' }, 429);
      const day = Math.floor(now / 86400000);
      const ids = soalHariIni(Number.isInteger(data.seed) && Math.abs(data.seed - day) <= 1 ? data.seed : day);
      const ans = Array.isArray(data.answers) ? data.answers : [];
      const benar = ids.map((i, k) => Number(ans[k]) === SOAL[i].a);
      const skor = benar.filter(Boolean).length, lulus = skor >= LULUS_MIN;
      if (lulus) await db.prepare('UPDATE warga SET latih_at = ? WHERE id = ?').bind(now, w.id).run();
      return out({ skor, total: ids.length, lulus, benar });
    }
    if (act === 'td_mulai') {
      if (!Number(w.latih_at)) return jsonRes({ ok: false, code: 'latih', error: 'Selesaikan pelatihan keselamatan dulu.' }, 409);
      const ra = padRoute(TD_RUTE[0], TD_RUTE[1], false), rb = padRoute(TD_RUTE[1], TD_RUTE[2], false);
      await db.prepare("UPDATE warga SET td_start = ?, pos = 'residence' WHERE id = ?").bind(now, w.id).run();
      return jsonRes({ ok: true, rute: TD_RUTE, minMs: minTripMs(ra, rb) });
    }
    if (act === 'td_selesai') {
      const st = Number(w.td_start || 0);
      if (!st || !Number(w.latih_at)) return jsonRes({ ok: false, error: 'Test drive belum dimulai.' }, 409);
      const ra = padRoute(TD_RUTE[0], TD_RUTE[1], false), rb = padRoute(TD_RUTE[1], TD_RUTE[2], false), need = minTripMs(ra, rb);
      if (now - st < need) return jsonRes({ ok: false, code: 'cepat', retryMs: need - (now - st), error: 'Test drive belum selesai.' }, 425);
      const simNo = w.sim_no || 'SL-' + String(100000 + randInt(900000)) + '-' + String(w.id).padStart(4, '0');
      // pendaftaran selesai (SIM pertama): bonus koin dan unit taksi diambil di Stockyard Gunung Sindur
      const baru = !w.sim_no;
      await db.prepare("UPDATE warga SET td_at = ?, td_start = 0, sim_no = ?, sim_at = CASE WHEN sim_at = 0 THEN ? ELSE sim_at END, pos = ?, spent = spent - ? WHERE id = ?").bind(now, simNo, now, baru ? STOCKYARD : 'residence', baru ? BONUS_DAFTAR : 0, w.id).run();
      const le = await beriLencana(db, w.id, ['sim'], now);
      await db.batch([...le.stmts, ...(baru ? [koin(db, w.id, BONUS_DAFTAR, 'bonus', 'Bonus driver baru Kota Langit', now)] : [])]);
      return out({ sim: simNo, lencanaBaru: le.baru, bonusDaftar: baru ? BONUS_DAFTAR : 0, stockyard: baru });
    }

    // ---------- misi harian, pangkat, lencana ----------
    if (act === 'misi') {
      const day = hariWIB(now), list = misiHari(day);
      const rows = await db.prepare('SELECT k, prog, done FROM kl_misi WHERE warga_id = ? AND day = ?').bind(w.id, day).all();
      const cur = Object.fromEntries((rows.results || []).map((r) => [r.k, r]));
      const lenc = await db.prepare('SELECT k, at FROM kl_lencana WHERE warga_id = ? ORDER BY at').bind(w.id).all();
      return out({ day, misi: list.map((m) => ({ k: m.k, n: m.n, ico: m.ico, t: m.t, r: m.r, prog: Number((cur[m.k] || {}).prog || 0), done: !!(cur[m.k] || {}).done })), lencana: (lenc.results || []).map((r) => r.k) });
    }

    // ---------- pool depot & nomor lambung ----------
    if (act === 'profil') {
      const depot = String(data.depot || '');
      if (!DEPOTS[depot]) return jsonRes({ ok: false, error: 'Pool depot tidak dikenal.' }, 400);
      let no = String(data.lambung == null ? '' : data.lambung).replace(/\D/g, '');
      if (no.length > LAMBUNG_DIGITS) return jsonRes({ ok: false, error: 'Nomor lambung maksimal 5 angka.' }, 400);
      const taken = async (n) => !!(await db.prepare('SELECT id FROM warga WHERE depot = ? AND lambung = ? AND id != ?').bind(depot, n, w.id).first());
      if (no) {
        no = no.padStart(LAMBUNG_DIGITS, '0');
        if (/^0+$/.test(no)) return jsonRes({ ok: false, error: 'Nomor lambung 00000 tidak dipakai.' }, 400);
        if (await taken(no)) return jsonRes({ ok: false, code: 'lambung', error: 'Nomor lambung itu sudah dipakai driver lain di depot ini.' }, 409);
      } else {
        for (let i = 0; i < 20 && !no; i++) { const c = String(1 + randInt(99999)).padStart(LAMBUNG_DIGITS, '0'); if (!(await taken(c))) no = c; }
        if (!no) return jsonRes({ ok: false, error: 'Gagal memberi nomor lambung. Coba lagi.' }, 500);
      }
      const pindah = depot !== (w.depot || '');
      await db.prepare('UPDATE warga SET depot = ?, lambung = ?, pos = CASE WHEN ? THEN ? ELSE pos END WHERE id = ?').bind(depot, no, pindah ? 1 : 0, DEPOTS[depot].pad, w.id).run();
      return out({ pindah });
    }

    // ---------- tes kesehatan (reaksi + pertanyaan kantuk) ----------
    if (act === 'sehat_mulai') {
      const tok = orderId(), delay = 1500 + randInt(2500);
      await db.prepare('UPDATE warga SET sehat_token = ?, sehat_t = ? WHERE id = ?').bind(tok, now + delay, w.id).run();
      return jsonRes({ ok: true, tes: tok, delayMs: delay });
    }
    if (act === 'sehat_jawab') {
      if (!w.sehat_token || String(data.tes || '') !== w.sehat_token) return jsonRes({ ok: false, error: 'Tes tidak dikenali. Ulangi tes.' }, 409);
      const rt = now - Number(w.sehat_t);
      const clear = "UPDATE warga SET sehat_token = '', sehat_due = 0";
      if (data.ngantuk) {
        await db.prepare(clear + ', streak_min = 0, duty_at = 0, rest_until = ? WHERE id = ?').bind(now + gameMinMs(ISTIRAHAT), w.id).run();
        return out({ hasil: 'istirahat', rt });
      }
      if (rt < 120) { await db.prepare("UPDATE warga SET sehat_token = '' WHERE id = ?").bind(w.id).run(); return out({ hasil: 'cepat', rt }); }
      if (rt > 2500) {
        await db.prepare(clear + ', streak_min = 0, duty_at = 0, rest_until = ? WHERE id = ?').bind(now + gameMinMs(ISTIRAHAT), w.id).run();
        return out({ hasil: 'lambat', rt });
      }
      await db.prepare(clear + ' WHERE id = ?').bind(w.id).run();
      const le = await beriLencana(db, w.id, ['sehat'], now); if (le.stmts.length) await db.batch(le.stmts);
      return out({ hasil: 'lulus', rt, lencanaBaru: le.baru });
    }

    if (act === 'order') {
      if (!w.sim_no) return jsonRes({ ok: false, code: 'sim', error: 'Kamu belum punya SIM Langit. Ikuti pelatihan dan test drive dulu.' }, 409);
      if (Number(w.sehat_due)) return jsonRes({ ok: false, code: 'sehat', error: 'Tes kesehatan dulu sebelum lanjut mengemudi.' }, 409);
      await tick(true); // online mencari penumpang = bertugas
      if (Number(w.sehat_due)) return jsonRes({ ok: false, code: 'sehat', error: 'Tes kesehatan dulu sebelum lanjut mengemudi.' }, 409);
      {
        const g = gameClock(now);
        const kerja = Number(w.kerja_day) === g.day ? Number(w.kerja_min) : 0;
        // lewat 8 jam boleh lanjut dengan kopi; shift malam (21.00–05.00) wajib kopi. Satu kopi berlaku 4 jam Kota Langit.
        if (kerja >= KERJA_MAX || shiftMalam(g.h)) {
          const kp = await db.prepare("SELECT MAX(at) AS t FROM kl_koin WHERE warga_id = ? AND jenis = 'kopi'").bind(w.id).first();
          if (!kp || !kp.t || now - Number(kp.t) > gameMinMs(KOPI_MIN)) return jsonRes({ ok: false, code: 'kopi', malam: shiftMalam(g.h), error: shiftMalam(g.h) ? 'Shift malam wajib beli kopi dulu (2 koin).' : 'Sudah lewat 8 jam kerja. Beli kopi (2 koin) untuk lanjut.' }, 409);
        }
        if (Number(w.rest_until) > now) return jsonRes({ ok: false, code: 'istirahat', retryMs: Number(w.rest_until) - now, error: 'Masih waktu istirahat.' }, 409);
        const rested = now - Number(w.last_done) >= gameMinMs(ISTIRAHAT);
        if (!rested && Number(w.streak_min) >= STREAK_MAX) return jsonRes({ ok: false, code: 'istirahat', retryMs: gameMinMs(ISTIRAHAT) - (now - Number(w.last_done)), error: 'Sudah 4 jam mengemudi. Istirahat 30 menit dulu.' }, 409);
      }
      if (Number(w.kondisi == null ? 100 : w.kondisi) < MIN_KONDISI) return jsonRes({ ok: false, code: 'servis', error: 'Taksi perlu servis di Bengkel Langit dulu.' }, 409);
      const last = await db.prepare('SELECT created_at FROM kl_order WHERE warga_id = ? ORDER BY created_at DESC LIMIT 1').bind(w.id).first();
      if (last && now - Number(last.created_at) < MIN_ORDER_GAP) return jsonRes({ ok: false, error: 'Tunggu sebentar sebelum mengambil order baru.' }, 429);
      // mencari penumpang: order baru muncul setelah jeda acak yang ditentukan server
      const due = Number(w.next_order_at || 0);
      if (!due || now - due > 120000) {
        const wt = Math.round(orderWait(context.env) * (jamSibuk(gameClock(now).h) ? 0.5 : 1) * (POI[padKey(w.pos)] ? POI_WAIT : 1)); // jam sibuk & mangkal di POI: penumpang lebih cepat datang
        await db.prepare("UPDATE warga SET next_order_at = ?, last_seen = ?, state = 'online' WHERE id = ?").bind(now + wt, now, w.id).run();
        return jsonRes({ ok: false, code: 'tunggu', retryMs: wt });
      }
      if (now < due) return jsonRes({ ok: false, code: 'tunggu', retryMs: due - now });
      const from = PADS[padKey(w.pos)]; // posisi dari versi lama dianggap di Langit Residence
      // penumpang menunggu tidak jauh dari taksi; tujuan bisa lebih jauh (sesekali lintas kota)
      const near = (k0, n) => STOPS.filter((k) => k !== k0).sort((x, y) => manhattan(k0, x) - manhattan(k0, y)).slice(0, n);
      // Unit CG (depot Bandara): jemput di terminal hanya setelah masuk Pengendapan Taksi; di luar bandara hanya order searah kembali ke bandara.
      const cg = w.depot === 'cengkareng';
      if (cg && isBandara(from.k) && from.k !== 'endap') return jsonRes({ ok: false, code: 'endap', error: 'Unit CG wajib masuk Pengendapan Taksi dulu sebelum menjemput di terminal.' }, 409);
      const terminal = ['t1', 't2', 't3'].filter((k) => STOPS.includes(k));
      const dekatBandara = near('soetta', 8).concat(BANDARA.filter((k) => STOPS.includes(k)));
      let pickup, dest;
      if (cg && from.k === 'endap') { pickup = pick(terminal); dest = pick(STOPS.filter((k) => !isBandara(k))); }
      else if (cg) { pickup = pick(near(from.k, 24).filter((k) => !isBandara(k))); dest = pick(dekatBandara.filter((k) => k !== pickup)); }
      else {
        pickup = pick(near(from.k, 24));
        const bandaraStops = BANDARA.filter((k) => STOPS.includes(k) && k !== pickup);
        const r10 = randInt(10);
        dest = pick(!isBandara(pickup) && r10 < 2 ? bandaraStops : r10 < 4 ? STOPS.filter((k) => k !== pickup) : near(pickup, 60)); // sebagian order ke bandara
      }
      const tol = data.tol ? 1 : 0;
      // bayaran dari jarak jalan biasa (adil, tidak tergantung pilihan tol); waktu minimum dan tarif dari rute yang dipilih
      const ra = padRoute(from.k, pickup, !!tol), rb = padRoute(pickup, dest, !!tol);
      const d2 = padRoute(pickup, dest, false).len;
      const gc = gameClock(now), cu = weatherAt(now).k;
      const bonus = [isBandara(pickup) || isBandara(dest) ? 'bandara' : '', jamSibuk(gc.h) ? 'sibuk' : '', cu === 'hujan' || cu === 'badai' ? cu : ''].filter(Boolean);
      const payB = payFor(d2); // tarif kotor (GMV); pengemudi menerima 42%
      const o = { id: orderId(), pickup, dest, pay: payB, bonus: [], km: Math.round((ra.len + rb.len) / KM), minMs: minTripMs(ra, rb), tol, fee: ra.fee + rb.fee, tolls: [...new Set([...ra.tolls, ...rb.tolls])] };
      await db.batch([
        db.prepare("UPDATE warga SET next_order_at = 0, last_seen = ?, state = 'narik' WHERE id = ?").bind(now, w.id),
        db.prepare("UPDATE kl_order SET status = 'batal' WHERE warga_id = ? AND status = 'buka'").bind(w.id),
        db.prepare('INSERT INTO kl_order (id, warga_id, pickup, dest, pay, km, created_at, min_ms, src, tol, fee, jenis) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(o.id, w.id, pickup, dest, o.pay, o.km, now, o.minMs, from.k, tol, o.fee, bonus.join(','))
      ]);
      return jsonRes({ ok: true, order: { ...o, from: from.k, fare: payB, pay: bagianDriver(payB) } });
    }

    if (act === 'batal') {
      await db.prepare("UPDATE kl_order SET status = 'batal' WHERE id = ? AND warga_id = ? AND status = 'buka'").bind(String(data.orderId || ''), w.id).run();
      return jsonRes({ ok: true });
    }

    if (act === 'selesai') {
      const o = await db.prepare('SELECT * FROM kl_order WHERE id = ? AND warga_id = ?').bind(String(data.orderId || ''), w.id).first();
      if (!o || o.status !== 'buka') return jsonRes({ ok: false, error: 'Order tidak ditemukan atau sudah selesai.' }, 409);
      const age = now - Number(o.created_at);
      if (age > ORDER_TTL) return jsonRes({ ok: false, error: 'Order sudah kedaluwarsa.' }, 410);
      if (age < Number(o.min_ms)) return jsonRes({ ok: false, code: 'cepat', retryMs: Number(o.min_ms) - age, error: 'Perjalanan belum selesai.' }, 425);
      const hour = await db.prepare('SELECT COUNT(*) AS n FROM kl_trip WHERE warga_id = ? AND done_at > ?').bind(w.id, now - 3600000).first();
      if (Number(hour.n) >= MAX_TRIPS_HOUR) return jsonRes({ ok: false, error: 'Batas perjalanan per jam tercapai. Istirahat dulu, Kapten.' }, 429);
      // rating dari keselamatan: taksi kurang terawat atau driver kelelahan menurunkan rating
      const lelah = Number(w.streak_min) >= 180, kusam = Number(w.kondisi) < 30, kotor = !!data.kotor; // mobil kotor/butuh servis: rating turun maks. 1 bintang
      const rating = lelah || kusam || kotor ? (randInt(10) < 3 ? 5 : 4) : randInt(10) < 9 ? 5 : 4;
      const fare = Number(o.pay), share = bagianDriver(fare), komisi = r1(fare - share);
      const tip = rating === 5 && randInt(10) < 3 ? 1 + randInt(2) : 0; // tips 100% untuk pengemudi
      // tarif tol dipotong dari Koin Awan (tidak pernah membuat saldo minus); GMV tetap penuh
      const fee = 0; // tol & parkir dibayar pelanggan, diteruskan apa adanya (tidak memotong koin pengemudi)
      const wear = r1(Number(o.km || 0) * 0.1); // kondisi turun 0,1% per km -> servis tiap 1.000 km
      // jam kerja (menit Kota Langit) & pemicu tes kesehatan
      const g = gameClock(now);
      const worked = Math.min(180, Math.round(msToGameMin(age)));
      await tick(true); // jam kerja sudah berjalan sejak online; di sini hanya dimutakhirkan
      const cepat = await db.prepare('SELECT COUNT(*) AS n FROM kl_trip WHERE warga_id = ? AND done_at > ?').bind(w.id, now - 600000).first();
      const sehat = Number(cepat.n) + 1 >= SEHAT_CEPAT ? 1 : 0;
      const res = await db.batch([
        db.prepare("UPDATE kl_order SET status = 'selesai' WHERE id = ? AND status = 'buka'").bind(o.id),
        db.prepare('INSERT INTO kl_trip (warga_id, pay, rating, done_at, pickup, dest, km, fee, jenis) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(w.id, o.pay, rating, now, o.pickup, o.dest, Number(o.km || 0), fee, String(o.jenis || '')),
        koin(db, w.id, fare, 'order', o.pickup + '>' + o.dest, now),
        koin(db, w.id, -komisi, 'komisi', 'Bagi hasil perusahaan 58%', now),
        ...(tip ? [koin(db, w.id, tip, 'tips', 'Tips penumpang', now)] : []),
        db.prepare("UPDATE warga SET gmv = gmv + ?, trips = trips + 1, rating_sum = rating_sum + ?, spent = spent + ?, kondisi = MAX(0, kondisi - ?), pos = ?, last_seen = ?, state = 'online', sehat_due = MAX(sehat_due, ?) WHERE id = ?").bind(fare, rating, r1(komisi - tip), wear, o.dest, now, sehat, w.id)
      ]);
      // kiriman ganda bersamaan: hanya satu yang boleh mengubah status order
      if (!res[0] || !res[0].meta || res[0].meta.changes !== 1) return jsonRes({ ok: false, error: 'Order sudah selesai.' }, 409);
      // misi harian & lencana (nama rA/rB: jangan pakai r1, itu fungsi pembulatan dari peta.js)
      const jenis = String(o.jenis || '').split(',');
      const rA = padRoute(o.src || o.pickup, o.pickup, !!o.tol), rB = padRoute(o.pickup, o.dest, !!o.tol);
      const tolls = [...(rA ? rA.tolls : []), ...(rB ? rB.tolls : [])];
      const ctx = { pay: Number(o.pay), tol: tolls.length > 0, tolls, bandara: jenis.includes('bandara'), malam: isMalam(g.h), cuaca: weatherAt(now).k, sibuk: jenis.includes('sibuk'), destIsl: PLACES[o.dest] ? PLACES[o.dest].isl : '' };
      const mi = await majuMisi(db, w.id, now, ctx);
      const le = await beriLencana(db, w.id, [...lencanaBaru({ ...ctx, trips: Number(w.trips) + 1 }), ...(mi.semua ? ['misi'] : []), ...(eventAktif(now) ? ['pionir'] : [])], now);
      // ajak teman: perjalanan pertama teman yang diundang -> bonus Koin Awan untuk keduanya + lencana Perintis untuk pengundang
      const ajak = [];
      let bonusAjak = 0;
      if (Number(w.trips) === 0 && Number(w.ajak_oleh) > 0 && !Number(w.ajak_ok)) {
        bonusAjak = AJAK_KOIN;
        ajak.push(
          db.prepare('UPDATE warga SET ajak_ok = 1, spent = spent - ? WHERE id = ? AND ajak_ok = 0').bind(AJAK_KOIN, w.id),
          db.prepare('UPDATE warga SET spent = spent - CASE WHEN ajak_n < ? THEN ? ELSE 0 END, ajak_n = ajak_n + 1 WHERE id = ?').bind(AJAK_MAX, AJAK_KOIN, Number(w.ajak_oleh)),
          db.prepare("INSERT OR IGNORE INTO kl_lencana (warga_id, k, at) VALUES (?, 'perintis', ?)").bind(Number(w.ajak_oleh), now),
          koin(db, w.id, AJAK_KOIN, 'ajak', 'Bonus diajak teman', now),
          koin(db, Number(w.ajak_oleh), AJAK_KOIN, 'ajak', 'Bonus mengajak @' + w.username, now)
        );
      }
      if (mi.stmts.length + le.stmts.length + ajak.length) await db.batch([...mi.stmts, ...le.stmts, ...ajak]);
      return out({ rating, pay: r1(share + tip), fare, komisi, tip, fee, wear, worked, misiSelesai: mi.selesai, hadiah: mi.reward, lencanaBaru: le.baru, bonusAjak });
    }

    if (act === 'isi' || act === 'derek') {
      await tick(false); // isi daya / servis = istirahat
      const bal = Number(w.gmv) - Number(w.spent);
      let cost, ket;
      const umum = isSpkluUmum(String(data.spklu || '')), lokasi = umum ? String(data.spklu) : 'spklu';
      if (act === 'derek') { cost = Math.min(DEREK_COST, Math.max(0, bal)); ket = 'Derek Awan'; }
      else if (data.skip) { cost = SKIP_COST; ket = 'Lewati waktu isi daya'; }
      else {
        // tarif mengikuti jam Kota Langit: SPKLU Taksi Langit diskon 50% (06–23) / gratis (23–06); SPKLU umum ×2
        cost = tarifIsi(String(data.type || ''), gameClock(now).h, umum, Math.max(0, Math.min(100, Number(data.pct == null ? 100 : data.pct))));
        if (cost == null) return jsonRes({ ok: false, error: 'Jenis pengisian tidak tersedia di SPKLU ini.' }, 400);
        ket = (umum ? PLACES[lokasi].n : 'SPKLU Taksi Langit') + ' · ' + String(data.type);
      }
      if (cost > bal) return jsonRes({ ok: false, error: 'Koin Awan tidak cukup.' }, 400);
      await db.batch([
        db.prepare("UPDATE warga SET spent = spent + ?, pos = ?, last_seen = ?, state = 'isi' WHERE id = ?").bind(cost, lokasi, now, w.id),
        ...(cost ? [koin(db, w.id, -cost, act === 'derek' ? 'derek' : 'isi', ket, now)] : [])
      ]);
      let misiSelesai = [];
      if (act === 'isi' && data.type === 'sun' && !data.skip) { const mi = await majuMisi(db, w.id, now, { surya: true }); if (mi.stmts.length) await db.batch(mi.stmts); misiSelesai = mi.selesai; }
      return out({ cost, misiSelesai, spklu: lokasi });
    }

    // servis di Bengkel Langit: kondisi kembali 100%. Kalau koin kurang, servis darurat gratis (taksi tidak pernah terkunci).
    // cuci mobil di tempat cuci dekat SPKLU
    if (act === 'cuci' || act === 'kopi') {
      const cost = act === 'cuci' ? CUCI_COST : KOPI_COST;
      if (Number(w.gmv) - Number(w.spent) < cost) return jsonRes({ ok: false, error: 'Koin Awan tidak cukup.' }, 400);
      await db.batch([
        db.prepare('UPDATE warga SET spent = spent + ?, last_seen = ? WHERE id = ?').bind(cost, now, w.id),
        koin(db, w.id, -cost, act, act === 'cuci' ? 'Cuci mobil' : 'Kopi', now)
      ]);
      return out({ cost });
    }

    // selesai kerja: wajib offline dulu, lalu kembali ke pool depot masing-masing
    if (act === 'pulang') {
      await tick(false);
      if (w.state === 'narik') return jsonRes({ ok: false, error: 'Selesaikan order dulu.' }, 409);
      const pad = (DEPOTS[w.depot] || DEPOTS[DEPOT_DEFAULT]).pad;
      await db.prepare("UPDATE warga SET pos = ?, last_seen = ?, state = 'offline' WHERE id = ?").bind(pad, now, w.id).run();
      return out({ pos: pad });
    }

    if (act === 'servis') {
      await tick(false); // isi daya / servis = istirahat
      if (!BENGKEL_BUKA(gameClock(now).h)) return jsonRes({ ok: false, code: 'tutup', error: 'Bengkel Langit buka pukul 08.00–15.00 Kota Langit.' }, 409);
      const bal = Number(w.gmv) - Number(w.spent);
      const cost = bal >= SERVIS_COST ? SERVIS_COST : 0;
      if (!cost && Number(w.kondisi) >= MIN_KONDISI * 3) return jsonRes({ ok: false, error: 'Koin Awan tidak cukup untuk servis.' }, 400);
      await db.batch([
        db.prepare("UPDATE warga SET spent = spent + ?, kondisi = 100, pos = 'bengkel', last_seen = ?, state = 'servis' WHERE id = ?").bind(cost, now, w.id),
        ...(cost ? [koin(db, w.id, -cost, 'servis', 'Servis Bengkel Langit', now)] : [])
      ]);
      return out({ cost });
    }

    // mangkal di POI Taksi saat belum ada penumpang
    if (act === 'poi') {
      await tick(true);
      const k = String(data.pad || '');
      if (!POI[k] && !(k === 'endap' && w.depot === 'cengkareng')) return jsonRes({ ok: false, error: 'POI tidak dikenal.' }, 400);
      const open = await db.prepare("SELECT id FROM kl_order WHERE warga_id = ? AND status = 'buka' AND created_at > ?").bind(w.id, now - ORDER_TTL).first();
      if (open) return jsonRes({ ok: false, error: 'Selesaikan order dulu.' }, 409);
      await db.prepare("UPDATE warga SET pos = ?, last_seen = ?, state = 'online' WHERE id = ?").bind(k, now, w.id).run();
      return jsonRes({ ok: true, pos: k });
    }

    // riwayat driver: order, pendapatan harian, saldo koin (30 hari)
    if (act === 'riwayat') {
      const tab = String(data.tab || 'order');
      const since = now - 30 * 86400000;
      if (tab === 'order') {
        const r = await db.prepare('SELECT pickup, dest, km, pay, fee, rating, jenis, done_at FROM kl_trip WHERE warga_id = ? AND done_at > ? ORDER BY done_at DESC LIMIT 60').bind(w.id, since).all();
        return jsonRes({ ok: true, tab, rows: r.results || [] });
      }
      if (tab === 'pendapatan') {
        const day = "strftime('%Y-%m-%d', (at + 25200000) / 1000, 'unixepoch')";
        const r = await db.prepare(
          `SELECT ${day} AS hari, SUM(CASE WHEN delta > 0 AND jenis = 'order' THEN delta ELSE 0 END) AS gmv,
                  SUM(CASE WHEN jenis = 'order' THEN 1 ELSE 0 END) AS trips,
                  SUM(CASE WHEN delta > 0 AND jenis != 'order' THEN delta ELSE 0 END) AS bonus,
                  SUM(CASE WHEN delta < 0 THEN -delta ELSE 0 END) AS biaya, SUM(delta) AS bersih
           FROM kl_koin WHERE warga_id = ? AND at > ? GROUP BY hari ORDER BY hari DESC`
        ).bind(w.id, since).all();
        return jsonRes({ ok: true, tab, rows: r.results || [] });
      }
      const r = await db.prepare('SELECT at, delta, jenis, ket FROM kl_koin WHERE warga_id = ? AND at > ? ORDER BY at DESC, id DESC LIMIT 80').bind(w.id, since).all();
      return jsonRes({ ok: true, tab: 'koin', saldo: Number(w.gmv) - Number(w.spent), rows: r.results || [] });
    }

    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memproses. Coba lagi sebentar lagi.' }, 500);
  }
}

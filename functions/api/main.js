import { jsonRes } from './_utils.js';
import { cleanText } from '../../validasi.js';
import { ensureTables, getByToken, publicWarga, rankOf, allow, maybePurge } from './_warga-lib.js';
import { displayName } from './_saring.js';
import { makePads, STOPS, manhattan, padRoute, padKey, KM, payFor, minTripMs, CHARGE, SKIP_COST, DEREK_COST, SERVIS_COST } from '../../kota-langit/peta.js';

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
const orderId = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map((b) => b.toString(16).padStart(2, '0')).join(''); };

async function leaderboard(db, period) {
  const now = Date.now();
  if (period === '7') {
    const r = await db
      .prepare(
        `SELECT w.id, w.username, w.status, w.tipe, SUM(t.pay) AS gmv, COUNT(*) AS trips, ROUND(AVG(t.rating), 2) AS rating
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
      `SELECT id, username, status, tipe, gmv, trips, CASE WHEN trips > 0 THEN ROUND(1.0 * rating_sum / trips, 2) ELSE 0 END AS rating
       FROM warga WHERE gmv > 0 AND (expires_at = 0 OR expires_at > ?) ORDER BY gmv DESC, trips DESC LIMIT ?`
    )
    .bind(now, LB_SIZE)
    .all();
  return r.results || [];
}

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const period = url.searchParams.get('lb') === '7' ? '7' : 'all';
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const key = new Request(url.origin + '/api/main?lb=' + period);
    if (cache) {
      const hit = await cache.match(key);
      if (hit) return hit;
    }
    const db = context.env.DB;
    await ensureTables(db);
    const rows = await leaderboard(db, period);
    const res = new Response(JSON.stringify({ ok: true, period, at: new Date().toISOString(), rows: rows.map((r) => ({ nama: displayName(r), id: r.id, asli: r.status === 'asli', sementara: r.tipe === 'sementara', gmv: Number(r.gmv), trips: Number(r.trips), rating: Number(r.rating) })) }), {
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
    const act = cleanText(data && data.act, 10);
    if (!(await allow(context, 'main', 240, 10))) return jsonRes({ ok: false, error: 'Terlalu banyak permintaan. Istirahat sebentar.' }, 429);
    const w = await getByToken(db, data.token);
    if (!w) return jsonRes({ ok: false, code: 'sesi', error: 'Sesi warga tidak ditemukan atau sudah kedaluwarsa. Daftar lagi untuk bermain.' }, 401);
    const now = Date.now();
    const out = async (extra, ww) => {
      const cur = ww || (await db.prepare('SELECT * FROM warga WHERE id = ?').bind(w.id).first());
      return jsonRes({ ok: true, now: Date.now(), warga: publicWarga(cur, false), rank: await rankOf(db, cur), ...extra });
    };
    const seen = (state) => db.prepare('UPDATE warga SET last_seen = ?, state = ? WHERE id = ?').bind(now, state, w.id).run();

    if (act === 'sesi') {
      if (context.waitUntil) context.waitUntil(maybePurge(db));
      await seen('jelajah');
      return out({}, w);
    }

    // detak kehadiran: dipakai peta realtime (pengunjung melihat taksi warga lain)
    if (act === 'detak') {
      const st = String(data.state || '');
      await seen(STATES.includes(st) ? st : 'jelajah');
      return jsonRes({ ok: true, now });
    }
    if (act === 'offline') {
      await db.prepare("UPDATE warga SET last_seen = 0, state = '' WHERE id = ?").bind(w.id).run();
      return jsonRes({ ok: true });
    }

    if (act === 'order') {
      if (Number(w.kondisi == null ? 100 : w.kondisi) < MIN_KONDISI) return jsonRes({ ok: false, code: 'servis', error: 'Taksi perlu servis di Bengkel Langit dulu.' }, 409);
      const last = await db.prepare('SELECT created_at FROM kl_order WHERE warga_id = ? ORDER BY created_at DESC LIMIT 1').bind(w.id).first();
      if (last && now - Number(last.created_at) < MIN_ORDER_GAP) return jsonRes({ ok: false, error: 'Tunggu sebentar sebelum mengambil order baru.' }, 429);
      // mencari penumpang: order baru muncul setelah jeda acak yang ditentukan server
      const due = Number(w.next_order_at || 0);
      if (!due || now - due > 120000) {
        const wt = orderWait(context.env);
        await db.prepare("UPDATE warga SET next_order_at = ?, last_seen = ?, state = 'online' WHERE id = ?").bind(now + wt, now, w.id).run();
        return jsonRes({ ok: false, code: 'tunggu', retryMs: wt });
      }
      if (now < due) return jsonRes({ ok: false, code: 'tunggu', retryMs: due - now });
      const from = PADS[padKey(w.pos)]; // posisi dari versi lama dianggap di Langit Residence
      // penumpang menunggu tidak jauh dari taksi; tujuan bisa lebih jauh (sesekali lintas kota)
      const near = (k0, n) => STOPS.filter((k) => k !== k0).sort((x, y) => manhattan(k0, x) - manhattan(k0, y)).slice(0, n);
      const pickup = pick(near(from.k, 24));
      const dest = pick(randInt(10) < 2 ? STOPS.filter((k) => k !== pickup) : near(pickup, 60));
      const tol = data.tol ? 1 : 0;
      // bayaran dari jarak jalan biasa (adil, tidak tergantung pilihan tol); waktu minimum dan tarif dari rute yang dipilih
      const r1 = padRoute(from.k, pickup, !!tol), r2 = padRoute(pickup, dest, !!tol);
      const d2 = padRoute(pickup, dest, false).len;
      const o = { id: orderId(), pickup, dest, pay: payFor(d2), km: Math.round((r1.len + r2.len) / KM), minMs: minTripMs(r1, r2), tol, fee: r1.fee + r2.fee, tolls: [...new Set([...r1.tolls, ...r2.tolls])] };
      await db.batch([
        db.prepare("UPDATE warga SET next_order_at = 0, last_seen = ?, state = 'narik' WHERE id = ?").bind(now, w.id),
        db.prepare("UPDATE kl_order SET status = 'batal' WHERE warga_id = ? AND status = 'buka'").bind(w.id),
        db.prepare('INSERT INTO kl_order (id, warga_id, pickup, dest, pay, km, created_at, min_ms, src, tol, fee) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(o.id, w.id, pickup, dest, o.pay, o.km, now, o.minMs, from.k, tol, o.fee)
      ]);
      return jsonRes({ ok: true, order: { ...o, from: from.k } });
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
      const rating = randInt(10) < 8 ? 5 : 4;
      // tarif tol dipotong dari Koin Awan (tidak pernah membuat saldo minus); GMV tetap penuh
      const bal = Number(w.gmv) - Number(w.spent) + Number(o.pay);
      const fee = Math.min(Number(o.fee || 0), Math.max(0, bal));
      const wear = 2 + randInt(3); // keausan per perjalanan: 2-4%
      const res = await db.batch([
        db.prepare("UPDATE kl_order SET status = 'selesai' WHERE id = ? AND status = 'buka'").bind(o.id),
        db.prepare('INSERT INTO kl_trip (warga_id, pay, rating, done_at) VALUES (?, ?, ?, ?)').bind(w.id, o.pay, rating, now),
        db.prepare("UPDATE warga SET gmv = gmv + ?, trips = trips + 1, rating_sum = rating_sum + ?, spent = spent + ?, kondisi = MAX(0, kondisi - ?), pos = ?, last_seen = ?, state = 'online' WHERE id = ?").bind(o.pay, rating, fee, wear, o.dest, now, w.id)
      ]);
      // kiriman ganda bersamaan: hanya satu yang boleh mengubah status order
      if (!res[0] || !res[0].meta || res[0].meta.changes !== 1) return jsonRes({ ok: false, error: 'Order sudah selesai.' }, 409);
      return out({ rating, pay: o.pay, fee, wear });
    }

    if (act === 'isi' || act === 'derek') {
      const bal = Number(w.gmv) - Number(w.spent);
      let cost;
      if (act === 'derek') cost = Math.min(DEREK_COST, Math.max(0, bal));
      else if (data.skip) cost = SKIP_COST;
      else { const c = CHARGE[String(data.type || '')]; if (!c) return jsonRes({ ok: false, error: 'Jenis pengisian tidak dikenal.' }, 400); cost = c.cost; }
      if (cost > bal) return jsonRes({ ok: false, error: 'Koin Awan tidak cukup.' }, 400);
      await db.prepare("UPDATE warga SET spent = spent + ?, pos = 'spklu', last_seen = ?, state = 'isi' WHERE id = ?").bind(cost, now, w.id).run();
      return out({ cost });
    }

    // servis di Bengkel Langit: kondisi kembali 100%. Kalau koin kurang, servis darurat gratis (taksi tidak pernah terkunci).
    if (act === 'servis') {
      const bal = Number(w.gmv) - Number(w.spent);
      const cost = bal >= SERVIS_COST ? SERVIS_COST : 0;
      if (!cost && Number(w.kondisi) >= MIN_KONDISI * 3) return jsonRes({ ok: false, error: 'Koin Awan tidak cukup untuk servis.' }, 400);
      await db.prepare("UPDATE warga SET spent = spent + ?, kondisi = 100, pos = 'bengkel', last_seen = ?, state = 'servis' WHERE id = ?").bind(cost, now, w.id).run();
      return out({ cost });
    }

    return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: 'Gagal memproses. Coba lagi sebentar lagi.' }, 500);
  }
}

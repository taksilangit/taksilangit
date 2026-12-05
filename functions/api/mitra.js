import { jsonRes, normalizePhone, createSessionToken, verifySessionToken } from './_utils.js';
import { SECTIONS, QUIZ, MODULE_NAMES, PASS_PCT } from './_modul-data.js';

// Profil calon mitra: login (username = nomor HP, password = nomor SIM lengkap), status, modul pembekalan, dan kuis.
// Login profil dipisah dari otorisasi modul. Materi & kuis hanya dapat diakses bila status === 'approved' (Proses)
// dan pengelola mengaktifkan modul_akses = 1 di /kelola/. Materi & kunci jawaban tetap di server.

const NOT_RECRUIT = "('kota-langit-waitlist','campaign-interest-modal')";
const MIN_READ_SEC = { pemanasan: 30, saku: 0 }; // bagian lain: 90 detik
const STATUS_LABEL = { pending: 'Baru', approved: 'Proses', undangan: 'Menunggu undangan', bergabung: 'Sudah bergabung', rejected: 'Batal' };
const MODUL_ACTIONS = ['buka', 'selesai', 'kuis_mulai', 'kuis_kirim'];

function digits(v) { return String(v || '').replace(/\D/g, ''); }
function parseJson(v, d) { try { const x = JSON.parse(v || ''); return x && typeof x === 'object' ? x : d; } catch (e) { return d; } }
function progressOf(r) { const p = parseJson(r.modul_progress, {}); return { open: p.open || {}, done: Array.isArray(p.done) ? p.done : [] }; }
function wajibIds() { return SECTIONS.filter((s) => s.wajib).map((s) => s.id); }
function shuffle(a) { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; }
function hasModulAccess(r) { return Boolean(r) && r.status === 'approved' && Number(r.modul_akses) === 1; }

async function tooMany(request, bucket, max) {
  try {
    const ip = request.headers.get('CF-Connecting-IP') || 'x';
    const key = new Request('https://rl.taksilangit.local/' + bucket + '/' + ip);
    const hit = await caches.default.match(key);
    const n = hit ? Number(await hit.text()) || 0 : 0;
    if (n >= max) return true;
    await caches.default.put(key, new Response(String(n + 1), { headers: { 'Cache-Control': 'max-age=900' } }));
  } catch (e) { /* tanpa cache: lanjut */ }
  return false;
}

async function rowById(db, id) {
  return db.prepare(`SELECT id, name, contact, sim_number, depot, status, modul_akses, modul_progress, kuis_json FROM pendaftaran_mitra WHERE id = ? AND source NOT IN ${NOT_RECRUIT}`).bind(id).first();
}

async function authed(request, env) {
  const tok = await verifySessionToken(request, env);
  if (!tok || tok.kind !== 'mitra' || !tok.id) return null;
  const r = await rowById(env.DB, tok.id);
  if (!r) return null;
  // Token lama tidak berlaku lagi bila nomor HP/SIM diubah pengelola.
  if (tok.h !== digits(r.contact).slice(-4) + digits(r.sim_number).slice(-4)) return null;
  return r;
}

function profile(r) {
  const modulAkses = hasModulAccess(r);
  const base = {
    nama: String(r.name || '').trim(),
    depot: r.depot || '',
    statusKode: r.status || 'pending',
    status: STATUS_LABEL[r.status] || 'Baru',
    tanda: String(r.name || '').trim() + ' · ' + digits(r.contact).replace(/^0/, '62').replace(/(\d{4})\d+(\d{3})$/, '$1••••$2'),
    modulAkses
  };
  if (!modulAkses) return base;

  const p = progressOf(r), k = parseJson(r.kuis_json, {});
  const wajib = wajibIds();
  const selesai = wajib.every((id) => p.done.includes(id));
  return {
    ...base,
    sections: SECTIONS.map((s) => ({ id: s.id, title: s.title, wajib: s.wajib, done: p.done.includes(s.id) })),
    belajarSelesai: selesai,
    kuis: k.last ? { percobaan: k.attempts || 0, terbaik: k.best || 0, terakhir: k.last } : null,
    passPct: PASS_PCT
  };
}

async function saveProgress(db, id, p) {
  await db.prepare('UPDATE pendaftaran_mitra SET modul_progress = ? WHERE id = ?').bind(JSON.stringify(p), id).run();
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.DB;
  let body = {};
  try { body = await request.json(); } catch (e) { return jsonRes({ ok: false, error: 'Data tidak terbaca.' }, 400); }
  const action = String(body.action || '');

  if (action === 'login') {
    const phone = normalizePhone(body.wa);
    const sim = digits(body.sim);
    if (!/^08\d{7,12}$/.test(phone) || sim.length < 8) return jsonRes({ ok: false, error: 'Isi nomor HP dan nomor SIM lengkap.' }, 400);
    if (await tooMany(request, 'mitra-login', 10)) return jsonRes({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' }, 429);
    const rows = (await db.prepare(`SELECT id, contact, sim_number, status, modul_akses FROM pendaftaran_mitra WHERE contact = ? AND source NOT IN ${NOT_RECRUIT} ORDER BY id DESC`).bind(phone).all()).results || [];
    const r = rows.find((x) => digits(x.sim_number) === sim);
    if (!r) return jsonRes({ ok: false, error: 'Nomor HP atau nomor SIM salah.' }, 401);
    const token = await createSessionToken({ kind: 'mitra', id: r.id, h: digits(r.contact).slice(-4) + sim.slice(-4) }, env);
    const full = await rowById(db, r.id);
    return jsonRes({ ok: true, token, profil: profile(full) });
  }

  const r = await authed(request, env);
  if (!r) return jsonRes({ ok: false, auth: false, error: 'Sesi berakhir. Silakan masuk lagi.' }, 401);

  if (action === 'profil') return jsonRes({ ok: true, profil: profile(r) });

  if (MODUL_ACTIONS.includes(action) && !hasModulAccess(r)) {
    return jsonRes({
      ok: false,
      modulAkses: false,
      profil: profile(r),
      error: 'Akses modul pembekalan belum tersedia atau telah dicabut.'
    }, 403);
  }

  const p = progressOf(r);

  if (action === 'buka') {
    const s = SECTIONS.find((x) => x.id === body.id);
    if (!s) return jsonRes({ ok: false, error: 'Bagian tidak ditemukan.' }, 404);
    // Bagian harus dibuka berurutan: bagian wajib sebelumnya harus selesai.
    const idx = wajibIds().indexOf(s.id);
    if (idx > 0 && !p.done.includes(wajibIds()[idx - 1])) return jsonRes({ ok: false, error: 'Selesaikan bagian sebelumnya terlebih dahulu.' }, 403);
    if (s.id === 'saku' && !wajibIds().every((id) => p.done.includes(id))) return jsonRes({ ok: false, error: 'Lembar saku terbuka setelah semua modul selesai.' }, 403);
    if (!p.open[s.id]) { p.open[s.id] = Date.now(); await saveProgress(db, r.id, p); }
    const min = MIN_READ_SEC[s.id] ?? 90;
    return jsonRes({ ok: true, id: s.id, title: s.title, html: s.html, done: p.done.includes(s.id), sisaDetik: Math.max(0, Math.ceil((p.open[s.id] + min * 1000 - Date.now()) / 1000)) });
  }

  if (action === 'selesai') {
    const s = SECTIONS.find((x) => x.id === body.id && x.wajib);
    if (!s) return jsonRes({ ok: false, error: 'Bagian tidak ditemukan.' }, 404);
    if (!p.open[s.id]) return jsonRes({ ok: false, error: 'Buka dan pelajari bagian ini terlebih dahulu.' }, 400);
    const min = MIN_READ_SEC[s.id] ?? 90;
    const sisa = Math.ceil((p.open[s.id] + min * 1000 - Date.now()) / 1000);
    if (sisa > 0) return jsonRes({ ok: false, error: 'Pelajari materinya dulu. Tombol aktif dalam ' + sisa + ' detik.', sisaDetik: sisa }, 400);
    if (!p.done.includes(s.id)) { p.done.push(s.id); await saveProgress(db, r.id, p); }
    r.modul_progress = JSON.stringify(p);
    return jsonRes({ ok: true, profil: profile(r) });
  }

  if (action === 'kuis_mulai') {
    if (!wajibIds().every((id) => p.done.includes(id))) return jsonRes({ ok: false, error: 'Selesaikan semua modul pembelajaran sebelum mengerjakan kuis.' }, 403);
    const order = shuffle(QUIZ.map((q) => q.id));
    const attempt = await createSessionToken({ kind: 'kuis', id: r.id, qs: order, t: Date.now() }, env);
    const soal = order.map((qid) => { const q = QUIZ.find((x) => x.id === qid); return { id: q.id, modul: MODULE_NAMES[q.module], waktu: q.time, kasus: q.kasus, q: q.q, options: shuffle(q.options) }; });
    return jsonRes({ ok: true, attempt, soal });
  }

  if (action === 'kuis_kirim') {
    const fake = new Request('https://x/', { headers: { Authorization: 'Bearer ' + String(body.attempt || '') } });
    const at = await verifySessionToken(fake, env);
    if (!at || at.kind !== 'kuis' || at.id !== r.id || !Array.isArray(at.qs)) return jsonRes({ ok: false, error: 'Sesi kuis tidak valid. Mulai ulang kuis.' }, 400);
    const maxMs = QUIZ.reduce((n, q) => n + q.time, 0) * 1000 + 5 * 60 * 1000;
    if (Date.now() - at.t > maxMs) return jsonRes({ ok: false, error: 'Waktu kuis sudah habis. Mulai ulang kuis.' }, 400);
    const ans = body.jawaban && typeof body.jawaban === 'object' ? body.jawaban : {};
    const pelanggaran = Math.max(0, Math.min(9, Number(body.pelanggaran) || 0));
    const mod = {};
    let benar = 0;
    const ulasan = at.qs.map((qid) => {
      const q = QUIZ.find((x) => x.id === qid);
      const pilih = typeof ans[qid] === 'string' ? ans[qid] : '';
      const ok = pilih === q.benar;
      if (ok) benar++;
      const m = MODULE_NAMES[q.module];
      mod[m] = mod[m] || { benar: 0, total: 0 }; mod[m].total++; if (ok) mod[m].benar++;
      return { q: q.q, modul: m, pilih, benar: q.benar, ok, exp: q.exp };
    });
    const total = at.qs.length, pct = Math.round((benar / total) * 100);
    const dihentikan = pelanggaran >= 3;
    const lulus = pct >= PASS_PCT && !dihentikan;
    const k = parseJson(r.kuis_json, {});
    const last = { pct, benar, total, lulus, pelanggaran, dihentikan, at: new Date().toISOString(), modul: mod };
    const next = { attempts: (k.attempts || 0) + 1, best: Math.max(k.best || 0, dihentikan ? 0 : pct), lulusPernah: !!(k.lulusPernah || lulus), last };
    await db.prepare('UPDATE pendaftaran_mitra SET kuis_json = ? WHERE id = ?').bind(JSON.stringify(next), r.id).run();
    return jsonRes({ ok: true, hasil: last, ulasan, percobaan: next.attempts, terbaik: next.best });
  }

  return jsonRes({ ok: false, error: 'Aksi tidak dikenal.' }, 400);
}
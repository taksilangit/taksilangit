import { jsonRes, normalizePhone } from './_utils.js';

// Cek status pendaftaran calon mitra (publik). Verifikasi: nomor WA + 4 digit terakhir No. SIM.
// Yang dikembalikan hanya nama depan, depot, tahap, dan langkah berikutnya. Tidak ada nomor WA/SIM.

const NOT_RECRUIT = "('kota-langit-waitlist','campaign-interest-modal')";
const PIN = {
  Kapuk: 'https://maps.app.goo.gl/ZR1LdFRLaCWkYDfE8',
  Cinere: 'https://maps.app.goo.gl/aMMKjTditZWBiyLs7',
  Kemayoran: 'https://maps.app.goo.gl/mCJfKRedz5SCPExMA',
  Joglo: 'https://maps.app.goo.gl/h9UuN2NHd2v6DRPY7',
  Ciater: 'https://maps.app.goo.gl/5jUXaDsZz7fzjSwdA',
  Bekasi: 'https://maps.app.goo.gl/GyJsjEN3VrsgYu996',
  Surabaya: 'https://maps.app.goo.gl/3efy1jawVYHK2BiW8',
  Makassar: 'https://maps.app.goo.gl/qaKQXbSY4g17Sj2RA',
  Lampung: 'https://maps.app.goo.gl/2n6z87X2HSssYLUw9',
  Palembang: 'https://maps.app.goo.gl/LcCJSShxiz9yaCpQ6'
};
// Alur (4 Des 2026, revisi): Baru → Proses (Interview · Training · Test Drive) → Bergabung.
// Pilihan samping: Menunggu Undangan (sebelum Proses) dan Batal.
const LABEL = {
  pending: 'Pendaftaran diterima',
  undangan: 'Menunggu undangan tim rekrutmen',
  approved: 'Proses: Interview · Training · Test Drive',
  bergabung: 'Resmi bergabung',
  rejected: 'Pendaftaran tidak dilanjutkan'
};
const PROSES_SUB = ['Interview', 'Training', 'Test Drive'];
const FLOW = ['pending', 'approved', 'bergabung'];
const FLOW_WAIT = ['pending', 'undangan', 'approved', 'bergabung'];
const DOKUMEN = ['SIM A/B aktif', 'e-KTP asli (boleh IKD)', 'Fotokopi KK', 'SKCK (boleh menyusul)', 'Surat keterangan sehat (boleh menyusul)'];

function firstName(n) {
  const ws = String(n || '').trim().split(/\s+/).filter(Boolean);
  // "Muhammad Rizky" lebih dikenali daripada "Muhammad" saja.
  const take = ws.length > 1 && /^(m|m\.|muh|muhammad|muhamad|mohammad|mohamad|moh|mochammad|ahmad|abdul)$/i.test(ws[0]) ? 2 : 1;
  return ws.slice(0, take).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

function nextStep(r) {
  const depot = r.depot || '';
  const missing = [];
  if (!r.depot) missing.push('depot tujuan');
  if (!String(r.sim_number || '').trim()) missing.push('No. SIM');
  if (!r.gender) missing.push('jenis kelamin');
  if (!r.experience) missing.push('pengalaman');
  switch (r.status) {
    case 'pending':
      return missing.length
        ? { title: 'Lengkapi data Anda', text: 'Data yang belum ada: ' + missing.join(', ') + '. Kirim lewat WhatsApp supaya bisa segera kami daftarkan ke Green SM.', wa: true }
        : { title: 'Tunggu konfirmasi WhatsApp', text: 'Data Anda sudah kami terima. Kami akan menghubungi lewat WhatsApp untuk konfirmasi data, lalu mendaftarkan Anda ke Green SM.' };
    case 'undangan':
      return { title: 'Menunggu undangan tim rekrutmen', text: 'Pendaftaran Anda sudah diteruskan ke tim rekrutmen Green SM. Untuk Depot ' + depot + ', jadwal interview ditentukan lewat undangan resmi, jadi mohon belum datang ke depot. Begitu undangan keluar, kami kabari lewat WhatsApp. Sambil menunggu, siapkan dokumennya.', docs: DOKUMEN };
    case 'approved':
      return {
        title: 'Proses di Depot Green SM ' + depot,
        text: 'Tahapannya: (1) Interview dan verifikasi dokumen, (2) Training maksimal 3 hari, (3) Test drive unit mobil listrik. Datang pada hari kerja Senin–Jumat, jam kerja, dengan pakaian rapi (kemeja berkerah, celana panjang, sepatu tertutup), dan sampaikan ke petugas bahwa Anda datang untuk interview calon mitra pengemudi.',
        pin: PIN[depot] || '',
        docs: DOKUMEN
      };
    case 'bergabung':
      return { title: 'Selamat bergabung! 🎉', text: 'Anda sudah resmi menjadi mitra pengemudi Green SM. Selamat narik dan tetap utamakan keselamatan.' };
    default:
      return { title: 'Pendaftaran tidak dilanjutkan', text: 'Terima kasih atas minat Anda. Kalau suatu saat ingin melanjutkan lagi, atau punya teman/kerabat yang berminat menjadi mitra pengemudi, hubungi kami lewat WhatsApp.', wa: true };
  }
}

async function tooMany(request) {
  try {
    const ip = request.headers.get('CF-Connecting-IP') || 'x';
    const cache = caches.default;
    const key = new Request('https://rl.taksilangit.local/cek-status/' + ip);
    const hit = await cache.match(key);
    const n = hit ? Number(await hit.text()) || 0 : 0;
    if (n >= 12) return true;
    await cache.put(key, new Response(String(n + 1), { headers: { 'Cache-Control': 'max-age=900' } }));
  } catch (e) { /* cache tidak tersedia: lanjut */ }
  return false;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let body = {};
  try { body = await request.json(); } catch (e) { return jsonRes({ ok: false, error: 'Data tidak terbaca.' }, 400); }
  const phone = normalizePhone(body.wa);
  const sim4 = String(body.sim4 || '').replace(/\D/g, '');
  if (!/^08\d{7,12}$/.test(phone)) return jsonRes({ ok: false, error: 'Nomor WhatsApp tidak valid. Contoh: 0812xxxx atau 62812xxxx.' }, 400);
  if (sim4.length !== 4) return jsonRes({ ok: false, error: 'Isi 4 digit terakhir No. SIM Anda.' }, 400);
  if (await tooMany(request)) return jsonRes({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' }, 429);

  const rows = (await env.DB.prepare(
    `SELECT name, depot, status, sim_number, gender, experience, updated_at, submitted_at FROM pendaftaran_mitra
     WHERE contact = ? AND source NOT IN ${NOT_RECRUIT} ORDER BY (status = 'rejected'), id DESC`
  ).bind(phone).all()).results || [];
  const r = rows.find((x) => String(x.sim_number || '').replace(/\D/g, '').slice(-4) === sim4);
  if (!r) {
    const noSim = rows.length && rows.every((x) => !String(x.sim_number || '').replace(/\D/g, ''));
    return jsonRes({ ok: false, notFound: true, error: noSim
      ? 'No. SIM Anda belum tercatat. Kirim No. SIM lewat WhatsApp supaya status bisa dicek.'
      : 'Data tidak ditemukan. Periksa lagi nomor WhatsApp dan 4 digit terakhir No. SIM yang Anda daftarkan.' }, 404);
  }
  // Timeline: Baru → Proses → Bergabung (Menunggu Undangan disisipkan bila statusnya itu).
  const wait = r.status === 'undangan';
  const flow = wait ? FLOW_WAIT : FLOW;
  const steps = flow.map((k) => LABEL[k]);
  let step = flow.indexOf(r.status) + 1;
  if (step === 0) step = 1;
  if (r.status === 'rejected') step = 0;
  return jsonRes({
    ok: true,
    steps,
    nama: firstName(r.name),
    depot: r.depot || '',
    status: r.status,
    label: r.status === 'approved' ? 'Proses' : (LABEL[r.status] || 'Pendaftaran diterima'),
    sub: PROSES_SUB,
    step,
    updated: r.updated_at || r.submitted_at || '',
    next: nextStep(r)
  });
}

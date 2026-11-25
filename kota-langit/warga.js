// Kota Langit · cek username → daftar jadi warga → boarding pass, dan Leaderboard GMV Taksi Langit.
// Follower @taksi.langit jadi warga tetap; selain itu warga sementara (3 hari). Keduanya tampil di leaderboard.
import { checkInstagram, WAITLIST_PATHS } from '/validasi.js?v=80';

const $ = (id) => document.getElementById(id);
const cekForm = $('cekForm'), cekIg = $('cekIg'), cekBtn = $('cekBtn'), cekErr = $('cekErr'), res = $('cekRes');
const dfForm = $('dfForm'), dfBtn = $('dfBtn'), dfErr = $('dfErr'), dfNote = $('dfNote'), pass = $('pass');
const wlForm = $('wlForm');
const SHOW_COUNT_MIN = 100; // jumlah warga baru ditampilkan setelah cukup banyak
const SESS_KEY = 'kl_sesi_v1';
const DM = 'https://ig.me/m/taksi.langit';
const FOLLOW = 'https://instagram.com/taksi.langit';
let current = '', t0 = 0;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TZ = { timeZone: 'Asia/Jakarta' };
const fmtJam = (iso) => new Date(iso).toLocaleString('id-ID', { ...TZ, hour: '2-digit', minute: '2-digit' }).replace(':', '.');
const fmtHari = (iso) => new Date(iso).toLocaleDateString('id-ID', { ...TZ, weekday: 'long', day: 'numeric', month: 'short' });
const fmtTgl = (iso) => new Date(iso).toLocaleDateString('id-ID', { ...TZ, day: 'numeric', month: 'short', year: 'numeric' });
const num = (n) => Number(n).toLocaleString('id-ID');
const readSesi = () => { try { return JSON.parse(localStorage.getItem(SESS_KEY) || 'null'); } catch (e) { return null; } };

async function api(method, body, url = '/api/warga') {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok && !d.status) throw new Error(d.error || 'Gagal terhubung. Coba lagi sebentar lagi.');
  return d;
}

function hideAll() { res.innerHTML = ''; res.className = 'cek-res'; dfForm.hidden = true; pass.hidden = true; pass.innerHTML = ''; }

function saveSesi(token, w) {
  if (!token) return false;
  try { localStorage.setItem(SESS_KEY, JSON.stringify({ token, username: w.username })); } catch (e) { return false; }
  window.dispatchEvent(new CustomEvent('kl-sesi'));
  return true;
}

function boardingPass(w, fresh, canPlay) {
  const landed = Date.parse(w.arrivalAt) <= Date.now();
  const asli = w.status === 'asli', temp = w.tipe === 'sementara';
  const mine = (readSesi() || {}).username === w.username;
  const statusTxt = asli ? '✅ Warga asli' : temp ? '⏳ Warga sementara' : 'Warga tetap';
  pass.innerHTML = `<div class="bp${temp ? ' temp' : ''}" role="group" aria-label="Boarding pass Kota Langit">
    <div class="bp-top"><span>BOARDING PASS · KOTA LANGIT</span><span>${esc(w.flight)}</span></div>
    <div class="bp-main">
      <p class="bp-user">@${esc(w.username)}</p>
      <div class="bp-grid">
        <div><span>Warga no.</span><b>#${String(w.nomor).padStart(6, '0')}</b></div>
        <div><span>Status</span><b>${statusTxt}</b></div>
        <div><span>${landed ? 'Mendarat' : 'Tiba'}</span><b>${fmtJam(w.arrivalAt)} WIB · ${fmtHari(w.arrivalAt)}</b></div>
        <div><span>Mulai sebagai</span><b>${w.peran === 'Penumpang dulu' ? '🧳 Penumpang' : '🧑‍✈️ Coba driver'}</b></div>
        ${temp ? `<div><span>Berlaku sampai</span><b>${fmtJam(w.expiresAt)} WIB · ${fmtHari(w.expiresAt)}</b></div>` : ''}
        ${w.followedAt ? `<div><span>Follow sejak</span><b>${fmtTgl(w.followedAt)}</b></div>` : ''}
        <div><span>GMV</span><b>${num(w.gmv || 0)} Koin Awan</b></div>
      </div>
    </div>
    <div class="bp-cut"></div>
    <div class="bp-foot">
      ${temp ? `<p class="bp-warn">Warga sementara hilang setelah 3 hari, beserta GMV dan tempatnya di Leaderboard GMV. <b>Follow @taksi.langit</b> supaya kamu dinaikkan jadi warga tetap saat daftar follower diperbarui, dengan GMV tetap utuh.</p>` : ''}
      ${asli
        ? '<p class="bp-ok" style="margin:0">Terverifikasi lewat DM. Selamat datang, warga asli Kota Langit!</p>'
        : `<p style="margin:0">${fresh ? 'Kamu resmi jadi warga! ' : ''}Mau jadi <b>warga asli</b>${temp ? ' (langsung tetap)' : ''}? Kirim kode <span class="bp-code">${esc(w.kode || '')}</span> lewat DM ke @taksi.langit dari akun ini.</p>`}
      <div class="btns">
        ${canPlay || mine ? `<a class="btn btn-gold" href="#coba" id="playBtn">🎮 Main sebagai @${esc(w.username)}</a>` : ''}
        ${temp ? `<a class="btn btn-ghost" href="${FOLLOW}" target="_blank" rel="noopener">Follow @taksi.langit</a>` : ''}
        ${asli ? '' : `<a class="btn btn-ghost" href="${DM}" target="_blank" rel="noopener">Kirim DM</a><button type="button" class="btn btn-ghost" id="copyKode">Salin kode</button>`}
      </div>
      ${!(canPlay || mine) ? '<p class="bp-note">Main sebagai warga hanya dari perangkat tempat kamu mendaftar. Di perangkat ini kamu tetap bisa main mode percobaan.</p>' : ''}
    </div></div>`;
  pass.hidden = false;
  const cp = $('copyKode');
  if (cp) cp.addEventListener('click', () => {
    (navigator.clipboard ? navigator.clipboard.writeText(w.kode) : Promise.reject()).then(() => { cp.textContent = 'Tersalin ✓'; }, () => { cp.textContent = w.kode; });
  });
}

function showDaftar(isFollower) {
  dfNote.innerHTML = isFollower
    ? '✅ Kamu follower, jadi kamu <b>warga tetap</b>. Namamu tampil di Leaderboard GMV setelah menyelesaikan perjalanan.'
    : '⏳ Kamu akan jadi <b>warga sementara</b>: bisa main dan masuk Leaderboard GMV, tapi <b>hilang setelah 3 hari</b> beserta GMV-nya. Follow @taksi.langit untuk naik jadi warga tetap.';
  dfBtn.textContent = isFollower ? 'Daftar jadi warga' : 'Daftar jadi warga sementara';
  dfForm.hidden = false; t0 = Date.now();
}

cekForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  cekErr.textContent = '';
  hideAll();
  const ig = checkInstagram(cekIg.value);
  if (ig.error) { cekErr.textContent = ig.error; cekIg.focus(); return; }
  cekBtn.disabled = true; cekBtn.textContent = '…';
  try {
    const d = await api('POST', { act: 'cek', instagram: ig.value });
    current = ig.value;
    if (!d.ok) throw new Error(d.error);
    if (d.status === 'calon') {
      res.className = 'cek-res ok';
      res.innerHTML = `<p>✓ <b>@${esc(ig.value)}</b> ada di daftar follower${d.followedAt ? ` (follow sejak ${fmtTgl(d.followedAt)})` : ''}.</p>`;
      showDaftar(true);
    } else if (d.status === 'warga') {
      res.className = 'cek-res ok';
      res.innerHTML = `<p>✓ <b>@${esc(ig.value)}</b> sudah jadi warga Kota Langit.</p>`;
      boardingPass(d.warga, false, false);
    } else {
      res.innerHTML = `<p><b>@${esc(ig.value)}</b> belum ada di daftar follower kami${d.lastImport ? ` (diperbarui ${fmtTgl(d.lastImport)})` : ''}.</p>
        <p>Kamu tetap bisa jadi warga sekarang sebagai <b>warga sementara</b>. Kalau sudah follow, kamu dinaikkan jadi warga tetap saat daftar diperbarui.</p>
        <div class="btns"><a class="btn btn-ghost" href="${FOLLOW}" target="_blank" rel="noopener">Follow @taksi.langit</a></div>`;
      showDaftar(false);
    }
  } catch (x) {
    cekErr.textContent = x.message;
  } finally {
    cekBtn.disabled = false; cekBtn.textContent = 'Cek';
  }
});

dfForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  dfErr.textContent = '';
  const path = (dfForm.querySelector('input[name=path]:checked') || {}).value;
  if (!WAITLIST_PATHS.includes(path)) { dfErr.textContent = 'Pilih mau mulai sebagai apa.'; return; }
  const label = dfBtn.textContent;
  dfBtn.disabled = true; dfBtn.textContent = 'Mendaftarkan…';
  try {
    const d = await api('POST', { act: 'daftar', instagram: current, path, contact: dfForm.contact.value, hp: dfForm.hp.value, fillMs: Date.now() - t0 });
    if (!d.ok) throw new Error(d.error);
    dfForm.hidden = true;
    const can = saveSesi(d.token, d.warga || {});
    res.className = 'cek-res ok';
    res.innerHTML = d.already ? `<p>✓ <b>@${esc(current)}</b> sudah terdaftar sebelumnya. Ini boarding pass-mu.</p>` : `<p>🎉 Selamat datang di Kota Langit, <b>@${esc(current)}</b>!</p>`;
    if (d.warga) boardingPass(d.warga, !d.already, can);
  } catch (x) {
    dfErr.textContent = x.message;
  } finally {
    dfBtn.disabled = false; dfBtn.textContent = label;
  }
});

// ---------- Leaderboard GMV Taksi Langit ----------
const lbBody = $('lbBody'), lbNote = $('lbNote');
let lbPeriod = '7';
async function loadLb() {
  if (!lbBody) return;
  try {
    const d = await api('GET', null, '/api/main?lb=' + lbPeriod);
    if (!d.ok) throw new Error(d.error);
    const me = (readSesi() || {}).username;
    lbBody.innerHTML = d.rows.length
      ? d.rows.map((r, i) => `<tr${r.username === me ? ' class="me"' : ''}><td class="rk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td class="nm">@${esc(r.username)}${r.asli ? ' <span class="ok" title="Warga asli terverifikasi">✓</span>' : ''}${r.sementara ? ' <span class="tmp" title="Warga sementara: hilang setelah 3 hari">⏳</span>' : ''}</td><td class="lbn">${num(r.gmv)}</td><td class="lbn">${num(r.trips)}</td><td class="lbn">${r.rating ? r.rating.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' ★' : '-'}</td></tr>`).join('')
      : `<tr><td colspan="5" class="empty">Belum ada warga tetap yang menyelesaikan perjalanan${lbPeriod === '7' ? ' minggu ini' : ''}. Jadilah yang pertama!</td></tr>`;
    lbNote.textContent = 'Diperbarui ' + fmtJam(d.at) + ' WIB (maks. 1 menit sekali). ⏳ = warga sementara (hilang setelah 3 hari), ✓ = warga asli. GMV dalam Koin Awan virtual, bukan uang.';
  } catch (e) {
    lbBody.innerHTML = '<tr><td colspan="5" class="empty">Leaderboard belum bisa dimuat.</td></tr>';
  }
}
document.querySelectorAll('[data-lb]').forEach((b) => b.addEventListener('click', () => {
  lbPeriod = b.dataset.lb;
  document.querySelectorAll('[data-lb]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  loadLb();
}));
let lbT = 0;
window.addEventListener('kl-trip', () => { clearTimeout(lbT); lbT = setTimeout(loadLb, 61000); }); // tunggu cache 1 menit
loadLb();

// ---------- papan kedatangan ----------
(async () => {
  try {
    const d = await api('GET');
    if (!d.ok) return; // API belum tersedia: daftar tunggu lama tetap tampil
    wlForm.hidden = true;
    cekForm.hidden = false;
    let t = `Penerbangan berikutnya <b>${esc(d.next.flight)}</b> · ${fmtJam(d.next.at)} WIB`;
    if (d.warga >= SHOW_COUNT_MIN) t += ` · <b>${num(d.warga)}</b> warga`;
    $('papanTxt').innerHTML = t;
    $('papan').hidden = false;
    const s = readSesi();
    if (s && s.username) { $('sesiNote').innerHTML = `Kamu main sebagai <b>@${esc(s.username)}</b> di perangkat ini. <a href="#coba">Lanjut main</a>`; $('sesiNote').hidden = false; }
  } catch (e) { /* tetap pakai daftar tunggu */ }
})();

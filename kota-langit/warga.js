// Kota Langit · login (Instagram/TikTok + PIN), menu akun & keluar, dan Leaderboard GMV Taksi Langit.
// Sesi disimpan di perangkat (localStorage kl_sesi_v1); permainan (coba-narik.js) mendengarkan event kl-sesi / kl-logout.
import { checkUsername, checkPin } from '/validasi.js?v=86';

const $ = (id) => document.getElementById(id);
const SESS_KEY = 'kl_sesi_v1';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (n) => Number(n).toLocaleString('id-ID');
const readSesi = () => { try { return JSON.parse(localStorage.getItem(SESS_KEY) || 'null'); } catch (e) { return null; } };
const fmtWaktu = (iso) => new Date(iso).toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

async function post(body) {
  const r = await fetch('/api/warga', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  return { status: r.status, ...d };
}

// ---------- modal login ----------
const modal = $('loginModal'), form = $('loginForm'), userIn = $('lgUser'), pinIn = $('lgPin'), errEl = $('lgErr'), lgBtn = $('lgBtn');
let opened = 0, lastFocus = null;
function openLogin() {
  if (readSesi()) return;
  lastFocus = document.activeElement;
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('show'));
  opened = Date.now();
  setTimeout(() => userIn.focus(), 60);
}
function closeLogin() {
  modal.classList.remove('show');
  setTimeout(() => { modal.hidden = true; }, 200);
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
window.addEventListener('kl-login-open', openLogin);
$('loginClose').addEventListener('click', closeLogin);
modal.addEventListener('click', (e) => { if (e.target === modal) closeLogin(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!modal.hidden) closeLogin();
  if (!$('lbDrawer').hidden) closeLb();
  if (!$('accMenu').hidden) $('accMenu').hidden = true;
});
form.addEventListener('change', (e) => {
  if (e.target.name === 'platform') userIn.placeholder = e.target.value === 'tt' ? '@username TikTok' : '@username Instagram';
});
pinIn.addEventListener('input', () => { pinIn.value = pinIn.value.replace(/\D/g, '').slice(0, 6); });
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errEl.textContent = '';
  form.classList.remove('bad-pin');
  const platform = (form.querySelector('input[name=platform]:checked') || {}).value;
  const u = checkUsername(userIn.value, platform);
  if (u.error) { errEl.textContent = u.error; userIn.focus(); return; }
  const p = checkPin(pinIn.value);
  if (p.error) { errEl.textContent = p.error; form.classList.add('bad-pin'); pinIn.focus(); return; }
  lgBtn.disabled = true; lgBtn.textContent = 'Masuk…';
  try {
    const d = await post({ act: 'login', platform, username: u.value, pin: p.value, hp: form.hp.value, fillMs: Date.now() - opened });
    if (!d.ok) {
      errEl.textContent = d.error || 'Gagal masuk. Coba lagi.';
      if (d.field === 'pin') { form.classList.add('bad-pin'); pinIn.select(); }
      return;
    }
    localStorage.setItem(SESS_KEY, JSON.stringify({ token: d.token, username: d.warga.username, platform }));
    pinIn.value = '';
    closeLogin();
    setAcc();
    window.dispatchEvent(new CustomEvent('kl-sesi', { detail: { baru: d.baru, warga: d.warga } }));
  } catch (x) {
    errEl.textContent = 'Gagal terhubung. Periksa koneksi lalu coba lagi.';
  } finally {
    lgBtn.disabled = false; lgBtn.textContent = 'Masuk & main';
  }
});
// tautan "#masuk" di halaman membuka login
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href="#masuk"]');
  if (!a) return;
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (readSesi()) return;
  openLogin();
});

// ---------- akun & keluar ----------
const accBtn = $('accBtn'), accMenu = $('accMenu'), accInfo = $('accInfo');
let wargaInfo = null;
function setAcc() {
  const s = readSesi();
  accBtn.textContent = s ? '@' + s.username : 'Masuk';
  accBtn.dataset.ini = s ? s.username.replace(/[^a-z0-9]/gi, '').charAt(0).toUpperCase() || '@' : '';
  accBtn.setAttribute('aria-label', s ? 'Akun @' + s.username : 'Masuk');
  accBtn.classList.toggle('in', !!s);
  accBtn.setAttribute('aria-expanded', 'false');
  if (!s) accMenu.hidden = true;
}
window.addEventListener('kl-warga', (e) => { wargaInfo = e.detail; setAcc(); });
accBtn.addEventListener('click', () => {
  const s = readSesi();
  if (!s) return openLogin();
  const w = wargaInfo && wargaInfo.warga;
  accInfo.innerHTML = `<b>@${esc(s.username)}</b><span>${s.platform === 'tt' ? 'TikTok' : 'Instagram'}${w ? ' · warga ' + (w.status === 'asli' ? 'asli ✓' : w.tipe) : ''}</span>`
    + (w ? `<span>GMV ${num(w.gmv)} · ${num(w.trips)} order${wargaInfo.rank ? ' · peringkat #' + wargaInfo.rank : ''}</span>` : '')
    + (w && w.tipe === 'sementara' && w.expiresAt ? `<span class="warn">⏳ Hilang ${esc(fmtWaktu(w.expiresAt))}. Follow @taksi.langit supaya jadi warga tetap.</span>` : '');
  accMenu.hidden = !accMenu.hidden;
  accBtn.setAttribute('aria-expanded', String(!accMenu.hidden));
});
document.addEventListener('click', (e) => { if (!accMenu.hidden && !e.target.closest('#accMenu, #accBtn')) accMenu.hidden = true; });
$('logoutBtn').addEventListener('click', async () => {
  const s = readSesi();
  accMenu.hidden = true;
  if (s) post({ act: 'logout', token: s.token }).catch(() => {});
  localStorage.removeItem(SESS_KEY);
  wargaInfo = null;
  setAcc();
  window.dispatchEvent(new CustomEvent('kl-logout'));
});
setAcc();

// ---------- Leaderboard GMV ----------
const drawer = $('lbDrawer'), lbBody = $('lbBody'), lbNote = $('lbNote');
let lbPeriod = '7';
function openLb() { drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('show')); loadLb(); }
function closeLb() { drawer.classList.remove('show'); setTimeout(() => { drawer.hidden = true; }, 220); }
$('lbBtn').addEventListener('click', openLb);
$('lbClose').addEventListener('click', closeLb);
drawer.addEventListener('click', (e) => { if (e.target === drawer) closeLb(); });
async function loadLb() {
  try {
    const r = await fetch('/api/main?lb=' + lbPeriod);
    const d = await r.json();
    if (!d.ok) throw new Error(d.error);
    const me = wargaInfo && wargaInfo.warga ? wargaInfo.warga.nomor : null;
    const head = document.querySelector('#lb thead');
    if (d.depots) {
      const myDepot = wargaInfo && wargaInfo.warga ? wargaInfo.warga.depot : '';
      head.innerHTML = '<tr><th>#</th><th>Pool depot</th><th class="lbn">GMV</th><th class="lbn">Trip</th><th class="lbn">Driver</th></tr>';
      lbBody.innerHTML = d.depots.map((x, i) => `<tr${x.depot === myDepot ? ' class="me"' : ''}><td class="rk">${x.gmv ? (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) : '–'}</td><td class="nm">🚖 ${esc(x.n.split(" (")[0])} <span class="tmp">${esc(x.kode)}</span></td><td class="lbn">${num(x.gmv)}</td><td class="lbn">${num(x.trips)}</td><td class="lbn">${num(x.drivers)}</td></tr>`).join('');
      lbNote.textContent = 'Total 7 hari terakhir per pool depot. Pilih depotmu lewat tombol 🚖 Pool. Diperbarui ' + new Date(d.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + '. GMV dalam Koin Awan virtual, bukan uang.';
      return;
    }
    head.innerHTML = '<tr><th>#</th><th>Warga</th><th class="lbn">GMV</th><th class="lbn">Trip</th><th class="lbn">Rating</th></tr>';
    lbBody.innerHTML = d.rows.length
      ? d.rows.map((x, i) => `<tr${x.id === me ? ' class="me"' : ''}><td class="rk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td class="nm">${esc(x.nama)}${x.lambung ? ` <span class="tmp">${esc(x.lambung)}</span>` : ''}${x.asli ? ' <span class="ok" title="Warga asli terverifikasi">✓</span>' : ''}${x.sementara ? ' <span class="tmp" title="Warga sementara: hilang setelah 3 hari">⏳</span>' : ''}</td><td class="lbn">${num(x.gmv)}</td><td class="lbn">${num(x.trips)}</td><td class="lbn">${x.rating ? x.rating.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' ★' : '-'}</td></tr>`).join('')
      : `<tr><td colspan="5" class="empty">Belum ada perjalanan${lbPeriod === '7' ? ' minggu ini' : ''}. Jadilah yang pertama!</td></tr>`;
    lbNote.textContent = 'Diperbarui ' + new Date(d.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' (maks. 1 menit sekali). ⏳ = warga sementara, ✓ = warga asli. Nama tidak pantas disamarkan. GMV dalam Koin Awan virtual, bukan uang.';
  } catch (e) {
    lbBody.innerHTML = '<tr><td colspan="5" class="empty">Leaderboard belum bisa dimuat.</td></tr>';
  }
}
document.querySelectorAll('[data-lb]').forEach((b) => b.addEventListener('click', () => {
  lbPeriod = b.dataset.lb;
  document.querySelectorAll('[data-lb]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  loadLb();
}));

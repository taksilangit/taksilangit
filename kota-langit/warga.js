// Kota Langit · login (Instagram/TikTok + PIN), menu akun & keluar, dan Leaderboard GMV Taksi Langit.
// Sesi disimpan di perangkat (localStorage kl_sesi_v1); permainan (coba-narik.js) mendengarkan event kl-sesi / kl-logout.
import { checkUsername, checkPin } from '/validasi.js?v=86';

const $ = (id) => document.getElementById(id);
const SESS_KEY = 'kl_sesi_v1';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (n) => Number(n).toLocaleString('id-ID');
const readSesi = () => { try { return JSON.parse(localStorage.getItem(SESS_KEY) || 'null'); } catch (e) { return null; } };
// ajak teman & asal kunjungan (utm): disimpan sampai akun dibuat
const qp = new URLSearchParams(location.search);
const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const ajakQ = String(qp.get('ajak') || '').toLowerCase().replace(/^@/, '').replace(/[^a-z0-9._]/g, '').slice(0, 30);
if (ajakQ) lsSet('kl_ajak', ajakQ);
const asalQ = String(qp.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 30);
if (asalQ && !lsGet('kl_asal')) lsSet('kl_asal', asalQ);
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
  const aj = lsGet('kl_ajak'), ajEl = $('lgAjak');
  if (ajEl) { ajEl.hidden = !aj; if (aj) ajEl.innerHTML = `🤝 Kamu diajak <b>@${esc(aj)}</b>. Selesaikan 1 perjalanan, kalian berdua dapat <b>+25 Koin Awan</b>.`; }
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
    const d = await post({ act: 'login', platform, username: u.value, pin: p.value, hp: form.hp.value, fillMs: Date.now() - opened, ajak: lsGet('kl_ajak'), asal: lsGet('kl_asal') });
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
    + (w ? `<span>🤝 ${num(w.ajakN || 0)} teman berhasil diajak</span>` : '')
    + (w && w.tipe === 'sementara' && w.expiresAt ? `<span class="warn">⏳ Hilang ${esc(fmtWaktu(w.expiresAt))}. Follow @kota.taksilangit atau @taksi.langit supaya jadi warga tetap.</span>` : '');
  accMenu.hidden = !accMenu.hidden;
  accBtn.setAttribute('aria-expanded', String(!accMenu.hidden));
});
document.addEventListener('click', (e) => { if (!accMenu.hidden && !e.target.closest('#accMenu, #accBtn')) accMenu.hidden = true; });
// ajak teman: tautan undangan pribadi
$('ajakBtn').addEventListener('click', async () => {
  const s = readSesi(); if (!s) return openLogin();
  const url = 'https://taksilangit.my.id/kota-langit/?ajak=' + encodeURIComponent(s.username) + '&utm_source=undangan';
  const text = 'Ayo jadi driver taksi listrik di Kota Langit, Jabodetabek di atas awan! Gratis. Selesaikan 1 perjalanan, kita berdua dapat +25 Koin Awan 🚖☁️';
  accMenu.hidden = true;
  try { if (navigator.share) { await navigator.share({ title: 'Kota Langit', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); alert('Tautan undangan disalin. Tempel di WhatsApp, Instagram, atau TikTok.'); }
  catch (e) { prompt('Salin tautan undangan ini:', url); }
});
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
// selama Pekan Pembukaan (s.d. 3 Des 00.00 WIB) tab event dibuka lebih dulu
let lbPeriod = Date.now() < Date.UTC(2026, 11, 2, 17) ? 'event' : '7';
if (lbPeriod === '7') document.querySelectorAll('[data-lb]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.lb === '7')));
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
      ? d.rows.map((x, i) => `<tr${x.id === me ? ' class="me"' : ''}><td class="rk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td class="nm">${esc(x.nama)}${x.lambung ? ` <span class="tmp">${esc(x.lambung)}</span>` : ''}${x.asli ? ' <span class="ok" title="Warga asli terverifikasi">✓</span>' : ''}${x.sementara ? ' <span class="tmp" title="Warga sementara: hilang saat masa berlakunya habis">⏳</span>' : ''}</td><td class="lbn">${num(x.gmv)}</td><td class="lbn">${num(x.trips)}</td><td class="lbn">${x.rating ? x.rating.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' ★' : '-'}</td></tr>`).join('')
      : `<tr><td colspan="5" class="empty">Belum ada perjalanan${lbPeriod === '7' ? ' minggu ini' : lbPeriod === 'event' ? ' di Pekan Pembukaan' : ''}. Jadilah yang pertama!</td></tr>`;
    lbNote.textContent = (d.event ? `🎉 ${d.event.n}: ${new Date(d.event.mulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' })} – ${new Date(d.event.selesai - 1).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' })}. Semua yang narik dapat lencana Pionir 🎉, ${d.event.top} besar dapat lencana 🏅. Hadiahnya lencana, bukan uang. ` : '') + 'Diperbarui ' + new Date(d.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' (maks. 1 menit sekali). ⏳ = warga sementara, ✓ = warga asli. Nama tidak pantas disamarkan. GMV dalam Koin Awan virtual, bukan uang.';
  } catch (e) {
    lbBody.innerHTML = '<tr><td colspan="5" class="empty">Leaderboard belum bisa dimuat.</td></tr>';
  }
}
document.querySelectorAll('[data-lb]').forEach((b) => b.addEventListener('click', () => {
  lbPeriod = b.dataset.lb;
  document.querySelectorAll('[data-lb]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  loadLb();
}));

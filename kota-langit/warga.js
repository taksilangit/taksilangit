// Kota Langit · cek status warga → daftar jadi warga → boarding pass.
// Sebelum daftar follower pertama diunggah (atau jika API gagal), formulir daftar tunggu lama tetap dipakai.
import { checkInstagram, WAITLIST_PATHS } from '/validasi.js?v=80';

const $ = (id) => document.getElementById(id);
const cekForm = $('cekForm'), cekIg = $('cekIg'), cekBtn = $('cekBtn'), cekErr = $('cekErr'), res = $('cekRes');
const dfForm = $('dfForm'), dfBtn = $('dfBtn'), dfErr = $('dfErr'), pass = $('pass');
const wlForm = $('wlForm'), wlIg = $('wlIg'), wlOk = $('wlOk');
const SHOW_COUNT_MIN = 100; // angka warga baru ditampilkan setelah cukup banyak
const DM = 'https://ig.me/m/taksi.langit';
const FOLLOW = 'https://instagram.com/taksi.langit';
let current = '', t0 = 0;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmtJam = (iso) => new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).replace(':', '.');
const fmtHari = (iso) => new Date(iso).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'short' });
const fmtTgl = (iso) => new Date(iso).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric' });
const num = (n) => Number(n).toLocaleString('id-ID');

async function api(method, body) {
  const r = await fetch('/api/warga', { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok && !d.status) throw new Error(d.error || 'Gagal terhubung. Coba lagi sebentar lagi.');
  return d;
}

function hideAll() { res.innerHTML = ''; res.className = 'cek-res'; dfForm.hidden = true; pass.hidden = true; pass.innerHTML = ''; }

function boardingPass(w, fresh) {
  const landed = Date.parse(w.arrivalAt) <= Date.now();
  const asli = w.status === 'asli';
  pass.innerHTML = `<div class="bp" role="group" aria-label="Boarding pass Kota Langit">
    <div class="bp-top"><span>BOARDING PASS · KOTA LANGIT</span><span>${esc(w.flight)}</span></div>
    <div class="bp-main">
      <p class="bp-user">@${esc(w.username)}</p>
      <div class="bp-grid">
        <div><span>Warga no.</span><b>#${String(w.nomor).padStart(6, '0')}</b></div>
        <div><span>Penerbangan</span><b>${esc(w.flight)}</b></div>
        <div><span>${landed ? 'Mendarat' : 'Tiba'}</span><b>${fmtJam(w.arrivalAt)} WIB · ${fmtHari(w.arrivalAt)}</b></div>
        <div><span>Mulai sebagai</span><b>${w.peran === 'Penumpang dulu' ? '🧳 Penumpang' : '🧑‍✈️ Coba driver'}</b></div>
        <div><span>Status</span><b>${asli ? '✅ Warga asli' : 'Warga terdaftar'}</b></div>
        ${w.followedAt ? `<div><span>Follow sejak</span><b>${fmtTgl(w.followedAt)}</b></div>` : ''}
      </div>
    </div>
    <div class="bp-cut"></div>
    <div class="bp-foot">${asli
      ? '<p class="bp-ok" style="margin:0">Terverifikasi lewat DM. Selamat datang, warga asli Kota Langit!</p>'
      : `<p style="margin:0">${fresh ? 'Kamu resmi terdaftar! ' : ''}Mau jadi <b>warga asli</b>? Kirim kode <span class="bp-code">${esc(w.kode || '')}</span> lewat DM ke @taksi.langit dari akun ini.</p>
         <div class="btns"><a class="btn btn-gold" href="${DM}" target="_blank" rel="noopener">Kirim DM</a><button type="button" class="btn btn-ghost" id="copyKode">Salin kode</button></div>`}
    </div></div>`;
  pass.hidden = false;
  const cp = $('copyKode');
  if (cp) cp.addEventListener('click', () => {
    (navigator.clipboard ? navigator.clipboard.writeText(w.kode) : Promise.reject()).then(() => { cp.textContent = 'Tersalin ✓'; }, () => { cp.textContent = w.kode; });
  });
}

function showWaitlist(prefill) {
  wlForm.hidden = false;
  wlForm.style.display = '';
  if (prefill) wlIg.value = '@' + prefill;
  wlForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

cekForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  cekErr.textContent = '';
  hideAll();
  wlForm.hidden = true;
  const ig = checkInstagram(cekIg.value);
  if (ig.error) { cekErr.textContent = ig.error; cekIg.focus(); return; }
  cekBtn.disabled = true; cekBtn.textContent = '…';
  try {
    const d = await api('POST', { act: 'cek', instagram: ig.value });
    current = ig.value;
    if (!d.ok) throw new Error(d.error);
    if (d.status === 'belum_dibuka') {
      res.innerHTML = '<p>Pendaftaran warga belum dibuka. Masuk daftar jemput dulu, nanti kami pindahkan otomatis.</p>';
      showWaitlist(ig.value);
    } else if (d.status === 'calon') {
      res.className = 'cek-res ok';
      res.innerHTML = `<p>✓ <b>@${esc(ig.value)}</b> ada di daftar follower${d.followedAt ? ` (follow sejak ${fmtTgl(d.followedAt)})` : ''}. Kamu bisa jadi warga Kota Langit!</p>`;
      dfForm.hidden = false; t0 = Date.now();
      dfForm.querySelector('input[name=path]').focus();
    } else if (d.status === 'warga') {
      res.className = 'cek-res ok';
      res.innerHTML = `<p>✓ <b>@${esc(ig.value)}</b> sudah jadi warga Kota Langit.</p>`;
      boardingPass(d.warga, false);
    } else {
      res.innerHTML = `<p><b>@${esc(ig.value)}</b> belum ada di daftar follower kami.</p>
        <p>Sudah follow tapi baru-baru ini? Daftar follower diperbarui berkala${d.lastImport ? ` (terakhir ${fmtTgl(d.lastImport)})` : ''}. Masuk daftar tunggu, nanti kamu dipindahkan otomatis jadi warga.</p>
        <div class="btns"><a class="btn btn-gold" href="${FOLLOW}" target="_blank" rel="noopener">Follow @taksi.langit</a><button type="button" class="btn btn-ghost" id="toWl">Masuk daftar tunggu</button></div>`;
      $('toWl').addEventListener('click', () => showWaitlist(ig.value));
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
  dfBtn.disabled = true; dfBtn.textContent = 'Mendaftarkan…';
  try {
    const d = await api('POST', { act: 'daftar', instagram: current, path, contact: dfForm.contact.value, hp: dfForm.hp.value, fillMs: Date.now() - t0 });
    if (!d.ok) throw new Error(d.error);
    dfForm.hidden = true;
    res.className = 'cek-res ok';
    res.innerHTML = d.already ? `<p>✓ <b>@${esc(current)}</b> sudah terdaftar sebelumnya. Ini boarding pass-mu.</p>` : `<p>🎉 Selamat datang di Kota Langit, <b>@${esc(current)}</b>!</p>`;
    if (d.warga) boardingPass(d.warga, !d.already);
  } catch (x) {
    dfErr.textContent = x.message;
  } finally {
    dfBtn.disabled = false; dfBtn.textContent = 'Daftar jadi warga';
  }
});

// Papan kedatangan: menentukan apakah alur cek/daftar sudah dibuka.
(async () => {
  try {
    const d = await api('GET');
    if (!d.ok || !d.dibuka) return; // tetap pakai daftar tunggu
    wlForm.hidden = true;
    if (!wlOk.classList.contains('show')) cekForm.hidden = false;
    let t = `Penerbangan berikutnya <b>${esc(d.next.flight)}</b> · ${fmtJam(d.next.at)} WIB`;
    if (d.warga >= SHOW_COUNT_MIN) t += ` · <b>${num(d.warga)}</b> warga terdaftar`;
    $('papanTxt').innerHTML = t;
    $('papan').hidden = false;
  } catch (e) { /* API belum tersedia: daftar tunggu tetap tampil */ }
})();

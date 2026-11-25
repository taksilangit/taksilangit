// Kota Langit · bagikan pencapaian: kartu gambar 1080x1350 (feed Instagram) + tombol bagikan.
// Memakai Web Share API (dengan file gambar) bila tersedia; selain itu unduh gambar, WhatsApp, X, atau salin tautan.
const URL_MAIN = 'https://taksilangit.my.id/kota-langit/';
const shareUrl = (src) => URL_MAIN + '?utm_source=' + src + '&utm_medium=pencapaian';
const nf = (n) => Number(n || 0).toLocaleString('id-ID');

function loadImg(src) {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fit(c, text, max, font) { let s = parseInt(font.match(/(\d+)px/)[1], 10); do { c.font = font.replace(/\d+px/, s + 'px'); s -= 2; } while (c.measureText(text).width > max && s > 20); }

// d: { username, lambung, depot, sim, gmv, trips, rating, rank, tipe }
export async function makeCard(d) {
  const W = 1080, H = 1350, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  try { await document.fonts.load('800 60px Sora'); await document.fonts.load('600 30px Inter'); } catch (e) {}
  const g = c.createRadialGradient(W / 2, 360, 80, W / 2, 500, 1100);
  g.addColorStop(0, '#12405a'); g.addColorStop(0.6, '#0b1f29'); g.addColorStop(1, '#07151d');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // awan & jalan tol stilasi
  c.fillStyle = 'rgba(255,255,255,.06)';
  [[180, 1120, 220, 60], [900, 1060, 200, 54], [820, 180, 180, 46]].forEach(([x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); });
  c.strokeStyle = 'rgba(45,204,211,.18)'; c.lineWidth = 46; c.beginPath(); c.moveTo(-40, 1250); c.lineTo(1120, 920); c.stroke();
  c.strokeStyle = 'rgba(255,206,0,.45)'; c.lineWidth = 3; c.setLineDash([26, 22]); c.beginPath(); c.moveTo(-40, 1250); c.lineTo(1120, 920); c.stroke(); c.setLineDash([]);
  // logo + label
  const logo = await loadImg('/icon.svg');
  if (logo) { c.save(); rr(c, 90, 90, 120, 120, 28); c.clip(); c.drawImage(logo, 90, 90, 120, 120); c.restore(); }
  c.fillStyle = '#FFCE00'; rr(c, 236, 104, 250, 46, 10); c.fill();
  c.fillStyle = '#1B1500'; c.font = '700 26px Inter, sans-serif'; c.textBaseline = 'middle'; c.fillText('KOTA LANGIT', 256, 128);
  c.fillStyle = '#CFE6EC'; c.font = '600 28px Inter, sans-serif'; c.fillText('by Taksi Langit', 238, 182);
  // judul
  c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = '800 76px Sora, sans-serif'; c.fillText('Pencapaian', 90, 340);
  c.fillStyle = '#7FF0F5'; c.fillText('Driver Kota Langit', 90, 426);
  // identitas
  if (d.pangkat) { c.fillStyle = '#FFCE00'; c.font = '700 30px Inter, sans-serif'; c.fillText(d.pangkat + (d.lencana ? '  ·  ' + d.lencana + ' lencana' : ''), 90, 478); }
  const who = '@' + d.username;
  c.fillStyle = '#fff'; fit(c, who, 900, '800 64px Sora, sans-serif'); c.fillText(who, 90, 540);
  c.fillStyle = '#9cc0cc'; c.font = '600 32px Inter, sans-serif';
  const id2 = [d.lambung ? '🚖 ' + d.lambung : '', d.depot ? 'Pool ' + d.depot : '', d.sim ? 'SIM ' + d.sim : ''].filter(Boolean).join('  ·  ');
  fit(c, id2, 900, '600 32px Inter, sans-serif'); c.fillText(id2, 90, 596);
  // kartu angka
  const cards = [['GMV', nf(d.gmv), 'Koin Awan'], ['Perjalanan', nf(d.trips), 'order selesai'], ['Rating', d.rating ? d.rating.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' ★' : '–', 'dari penumpang'], ['Peringkat', d.rank ? '#' + d.rank : '-', 'Leaderboard GMV']];
  cards.forEach(([k, v, s], i) => {
    const x = 90 + (i % 2) * 460, y = 650 + Math.floor(i / 2) * 230;
    c.fillStyle = 'rgba(255,255,255,.07)'; rr(c, x, y, 440, 206, 26); c.fill();
    c.strokeStyle = 'rgba(45,204,211,.35)'; c.lineWidth = 2; rr(c, x, y, 440, 206, 26); c.stroke();
    c.fillStyle = '#9cc0cc'; c.font = '700 26px Inter, sans-serif'; c.fillText(k.toUpperCase(), x + 30, y + 52);
    c.fillStyle = i === 0 ? '#FFCE00' : '#fff'; fit(c, v, 380, '800 72px Sora, sans-serif'); c.fillText(v, x + 30, y + 132);
    c.fillStyle = '#CFE6EC'; c.font = '500 24px Inter, sans-serif'; c.fillText(s, x + 30, y + 176);
  });
  // ajakan
  c.fillStyle = '#FFCE00'; rr(c, 90, 1150, 900, 76, 38); c.fill();
  c.fillStyle = '#0b1f29'; c.font = '800 34px Sora, sans-serif'; c.textAlign = 'center'; c.fillText('Main gratis: taksilangit.my.id/kota-langit', 540, 1200);
  c.fillStyle = '#9cc0cc'; c.font = '500 22px Inter, sans-serif'; c.fillText('Permainan virtual · GMV & Koin Awan bukan uang · Bukan akun resmi Green SM', 540, 1278);
  c.textAlign = 'left';
  return new Promise((res) => cv.toBlob((b) => res(b), 'image/png'));
}

export function shareText(d) {
  return `Aku driver @${d.username}${d.lambung ? ' (' + d.lambung + ')' : ''} di Kota Langit ☁️🚖 GMV ${nf(d.gmv)} Koin Awan, ${nf(d.trips)} perjalanan${d.rank ? ', peringkat #' + d.rank : ''}. Main gratis, cukup username Instagram atau TikTok:`;
}

let modal = null;
export async function openShare(d) {
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal share-modal'; modal.hidden = true;
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Bagikan pencapaian');
    modal.innerHTML = `<div class="modal-card"><button type="button" class="x" data-s="tutup" aria-label="Tutup">✕</button>
      <h2>📤 Bagikan pencapaian</h2><p class="mut">Kartu ini dibuat dari data permainanmu.</p>
      <img class="share-img" alt="Kartu pencapaian driver Kota Langit">
      <div class="share-acts">
        <button type="button" class="btn btn-gold" data-s="native">📤 Bagikan</button>
        <button type="button" class="btn btn-ghost" data-s="unduh">⬇️ Unduh gambar</button>
        <a class="btn btn-ghost" data-s="wa" target="_blank" rel="noopener">💬 WhatsApp</a>
        <a class="btn btn-ghost" data-s="x" target="_blank" rel="noopener">𝕏 Posting di X</a>
        <button type="button" class="btn btn-ghost" data-s="salin">🔗 Salin tautan</button>
      </div><p class="fine share-st" aria-live="polite"></p></div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-s="tutup"]')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
  }
  const close = () => { modal.classList.remove('show'); setTimeout(() => { modal.hidden = true; }, 200); };
  const $ = (s) => modal.querySelector(`[data-s="${s}"]`), st = modal.querySelector('.share-st'), img = modal.querySelector('.share-img');
  st.textContent = 'Membuat kartu…';
  modal.hidden = false; requestAnimationFrame(() => modal.classList.add('show'));
  const blob = await makeCard(d);
  const file = new File([blob], `kota-langit-${d.username}.png`, { type: 'image/png' });
  if (img.src) URL.revokeObjectURL(img.src);
  img.src = URL.createObjectURL(blob);
  st.textContent = '';
  const text = shareText(d);
  $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + shareUrl('wa'));
  $('x').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(shareUrl('x'));
  const canFile = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  $('native').hidden = !(canFile || navigator.share);
  $('native').onclick = async () => {
    try {
      if (canFile) await navigator.share({ files: [file], text: text + ' ' + shareUrl('share') });
      else await navigator.share({ text, url: shareUrl('share') });
    } catch (e) { /* dibatalkan */ }
  };
  $('unduh').onclick = () => { const a = document.createElement('a'); a.href = img.src; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); st.textContent = 'Gambar diunduh. Unggah ke Instagram Story atau feed, tag @taksi.langit ya!'; };
  $('salin').onclick = async () => { try { await navigator.clipboard.writeText(text + ' ' + shareUrl('salin')); st.textContent = 'Tautan disalin.'; } catch (e) { st.textContent = shareUrl('salin'); } };
}

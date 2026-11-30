// Pop-up Dukung (traktir kopi): link ke /dukung/ dibuka sebagai modal di halaman yang sama.
(function () {
  var TRK = 'https://trakteer.id/taksilangit';
  if (/^\/dukung\/?/.test(location.pathname)) return;
  var css = '.dkm-bg{position:fixed;inset:0;background:rgba(6,24,33,.66);display:grid;place-items:center;padding:16px;z-index:9999}'
    + '.dkm{background:#fff;color:#0f172a;border-radius:16px;max-width:400px;width:100%;padding:20px;display:grid;gap:12px;box-shadow:0 16px 40px rgba(0,0,0,.3);font:15px/1.55 Inter,system-ui,sans-serif;position:relative}'
    + ':root[data-theme="dark"] .dkm{background:#0e2530;color:#eaf7fb}'
    + '.dkm h2{margin:0;font:700 1.2rem Sora,Inter,sans-serif}.dkm p{margin:0}.dkm small{color:#64748b}'
    + '.dkm-x{position:absolute;top:8px;right:8px;border:0;background:none;font-size:1.4rem;cursor:pointer;color:inherit;padding:4px 10px}'
    + '.dkm-btn{display:block;text-align:center;padding:12px;border-radius:12px;background:#be1e2d;color:#fff;font-weight:700;text-decoration:none}'
    + '.dkm-more{text-align:center;font-size:.88rem;color:#0e7490}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function close() { var b = document.querySelector('.dkm-bg'); if (b) b.remove(); document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function open(src) {
    close();
    var bg = document.createElement('div'); bg.className = 'dkm-bg';
    bg.innerHTML = '<div class="dkm" role="dialog" aria-modal="true" aria-labelledby="dkmT">'
      + '<button type="button" class="dkm-x" aria-label="Tutup">×</button>'
      + '<h2 id="dkmT">☕ Dukung Taksi Langit</h2>'
      + '<p>Taksi Langit dan Kota Langit dirawat sendiri oleh seorang driver taksi listrik Bandara Soekarno-Hatta. Kalau terbantu atau terhibur, traktir kopi awan. Namamu akan melayang di awan Kota Langit.</p>'
      + '<a class="dkm-btn" href="' + TRK + '?utm_source=' + encodeURIComponent(src || 'popup') + '" target="_blank" rel="noopener">☕ Traktir di Trakteer</a>'
      + '<small>Bisa bayar QRIS, GoPay, OVO, DANA, ShopeePay. Dukungan diterima pemilik Taksi Langit, bukan perusahaan Green SM.</small>'
      + '<a class="dkm-more" href="/dukung/">Lihat daftar pendukung &amp; aturan awan →</a></div>';
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('.dkm-x')) close(); });
    document.body.appendChild(bg);
    document.addEventListener('keydown', onKey);
    var x = bg.querySelector('.dkm-btn'); if (x) x.focus();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/dukung/"]');
    if (!a || a.classList.contains('dkm-more') || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    var m = /utm_source=([^&]+)/.exec(a.getAttribute('href')); open(m ? m[1] : 'popup');
  }, true);
  window.bukaDukung = open;
})();

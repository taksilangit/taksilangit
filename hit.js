// Penghitung kunjungan ramah privasi: tanpa cookie, tanpa IP. Mengirim satu ping agregat per tampilan.
(function () {
  try {
    if (/^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname) || navigator.doNotTrack === '1') return;
    var q = new URLSearchParams(location.search);
    var src = (q.get('utm_source') || '').toLowerCase();
    if (!src && document.referrer) {
      try {
        var h = new URL(document.referrer).hostname.replace(/^www\./, '');
        if (h && h !== location.hostname.replace(/^www\./, '')) src = h;
      } catch (e) {}
    }
    var today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), isNew = 1;
    try {
      isNew = localStorage.getItem('tl_seen') === today ? 0 : 1;
      localStorage.setItem('tl_seen', today);
    } catch (e) {}
    function send(p, u) {
      var body = JSON.stringify({ p: p, s: src, u: u });
      if (navigator.sendBeacon) navigator.sendBeacon('/api/hit', new Blob([body], { type: 'application/json' }));
      else fetch('/api/hit', { method: 'POST', body: body, keepalive: true }).catch(function () {});
    }
    function pageOf() {
      var m = /^#\/([a-z0-9\-\/]+)/i.exec(location.hash);
      return m && location.pathname === '/' ? '/t/' + m[1] : location.pathname;
    }
    var last = pageOf();
    send(last, isNew);
    window.addEventListener('hashchange', function () {
      var p = pageOf();
      if (p !== last) { last = p; send(p, 0); }
    });
  } catch (e) {}
})();

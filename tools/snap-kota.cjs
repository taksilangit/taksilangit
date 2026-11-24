/* Render peta & lembar referensi Kota Taksi Langit ke video-kit/kota/. Pakai: node tools/snap-kota.cjs */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../video-kit/kota.html')); await p.waitForFunction(() => window.KOTA_READY, null, { timeout: 15000 }).catch(() => {});
  for (const [id, f, q] of [['peta', 'peta.png', null], ['lembar', 'lembar.jpg', .9]]) {
    const u = await p.evaluate(([id, q]) => document.getElementById(id).toDataURL(q ? 'image/jpeg' : 'image/png', q || undefined), [id, q]);
    fs.writeFileSync(require('path').resolve(__dirname, '../video-kit/kota', f === 'peta.png' ? 'peta-kota.png' : 'lembar-referensi-lokasi.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  console.log('errors:', errs); await b.close(); })();

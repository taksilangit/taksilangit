#!/usr/bin/env node
/* Render + periksa satu video dari video-kit.
   Pakai:  node tools/render-video.cjs sehari-driver [--out video-kit/contoh] [--check-only] [--crf 24] [--bisu]
   Audio:  jika VO sudah dibuat (tools/voiceover.cjs) dan masih cocok dengan naskah, VO + musik (opsional) dicampur,
           disetarakan ke -14 LUFS, dan file .srt dibuat. --bisu = tanpa audio.
   Hasil:  <out>/<id>.mp4 dan <out>/<id>-cuplikan.jpg
   Pemeriksaan (gagal = keluar kode 1):
     1. data.js sesuai data situs        2. jenis & durasi adegan valid
     3. teks keterangan di dalam zona aman   4. angka di naskah tidak diketik manual (pakai {placeholder})
   Butuh: Playwright (sudah terpasang di lingkungan ini) dan ffmpeg. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), id = (args.find(a => !a.startsWith('--')) || 'sehari-driver').replace(/[^a-z0-9-]/gi, '');
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const OUT = path.resolve(ROOT, opt('out', 'video-kit/contoh')), CHECK_ONLY = args.includes('--check-only'), CRF = opt('crf', '24'), BISU = args.includes('--bisu');
const errors = [], warns = [];

/* 1. data segar? */
const { collect } = require('./sync-video-data.cjs');
const fresh = collect().data;
const dataSrc = fs.readFileSync(path.join(ROOT, 'video-kit/data.js'), 'utf8');
for (const k in fresh) if (!dataSrc.includes(`"${k}": ${JSON.stringify(fresh[k])}`)) errors.push(`data.js usang untuk "${k}" (situs: ${fresh[k]}). Jalankan: node tools/sync-video-data.cjs`);

/* 4. angka manual di naskah */
const naskah = JSON.parse(fs.readFileSync(path.join(ROOT, `video-kit/videos/${id}.json`), 'utf8'));
const walk = (o, p = '') => Object.entries(o).forEach(([k, v]) => {
  if (v && typeof v === 'object') return walk(v, p + k + '.');
  if (typeof v !== 'string' || ['kode', 'hotline', 'jamMulai', 'situs'].includes(k)) return;
  const s = v.replace(/\{\w+\}/g, '').replace(/\b\d{1,2}[.:]\d{2}\s*WIB\b/g, '');
  const nums = s.match(/\d[\d.,]*\d|\d{2,}/g);
  if (nums) warns.push(`naskah ${p}${k}: "${v}" berisi angka ${nums.join(', ')} yang diketik manual. Jika itu data, pakai {placeholder}.`);
});
walk(naskah);

/* server statis kecil (fetch naskah butuh http, bukan file://) */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port, browser = await chromium.launch(), page = await browser.newPage();
  page.on('pageerror', e => errors.push('JS: ' + e.message));
  await page.goto(`http://127.0.0.1:${port}/video-kit/player.html?v=${id}&static=1&debug=1`);
  await page.waitForFunction(() => window.TLV_READY === true, null, { timeout: 15000 });
  const info = await page.evaluate(() => ({ dur: window.TL_DURATION, warn: window.TLV_WARN, fps: TLV.tokens.canvas.fps, safe: TLV.tokens.safe, audio: TLV.tokens.audio, starts: (() => { let s = 0; return window.TLV_NASKAH().adegan.map(a => { const r = [s, a.durasi]; s += a.durasi - TLV.tokens.motion.overlap; return r; }); })() }));
  info.warn.forEach(w => errors.push(w));

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tlv-')), n = Math.round(info.dur * info.fps), bad = new Map();
  const step = CHECK_ONLY ? 3 : 1;
  for (let i = 0; i < n; i += step) {
    const t = i / info.fps;
    const r = await page.evaluate(([t, img]) => { const log = window.renderFrame(t); return { log, url: img ? document.getElementById('cv').toDataURL('image/jpeg', .92) : null }; }, [t, !CHECK_ONLY]);
    for (const b of r.log) {
      const W = 1080, H = 1920, s = info.safe;
      if (!(b.x0 >= s.left && b.x1 <= W - s.right && b.y0 >= s.top && b.y1 <= H - s.bottom) && !bad.has(b.str)) bad.set(b.str, `t=${t.toFixed(1)}s x ${b.x0}–${b.x1}, y ${b.y0}–${b.y1}`);
    }
    if (r.url) fs.writeFileSync(path.join(tmp, `f${String(i).padStart(5, '0')}.jpg`), Buffer.from(r.url.split(',')[1], 'base64'));
  }
  for (const [s, where] of bad) errors.push(`Teks di luar zona aman: "${s}" (${where})`);

  if (!CHECK_ONLY) {
    fs.mkdirSync(OUT, { recursive: true });
    const mp4 = path.join(OUT, `${id}.mp4`), sheet = path.join(OUT, `${id}-cuplikan.jpg`);
    const silent = path.join(tmp, 'bisu.mp4');
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(info.fps), '-i', path.join(tmp, 'f%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', CRF, '-preset', 'slow', '-movflags', '+faststart', silent]);
    let final = mp4;
    const vo = BISU ? { ok: false, why: 'dimatikan (--bisu)' } : require('./voiceover.cjs').checkManifest(id);
    if (vo.ok) {
      const m = vo.manifest, A = info.audio, clips = m.items.filter(Boolean);
      if (m.dummy) { final = path.join(OUT, `${id}-UJI-suara-robot.mp4`); warns.push('VO mode uji (suara robot). Jangan diunggah.'); }
      for (const it of clips) { const [st, d] = info.starts[it.adegan]; if (A.voDelay + it.dur + A.voTail > d) (m.dummy ? warns : errors).push(`VO adegan ${it.adegan + 1} (${it.dur.toFixed(2)}s) tidak muat di ${d}s. Jalankan: node tools/voiceover.cjs ${id} --fit`); }
      const suara = JSON.parse(fs.readFileSync(path.join(ROOT, 'video-kit/suara.json'), 'utf8'));
      const ins = ['-i', silent], f = [];
      clips.forEach((it, k) => { ins.push('-i', path.join(ROOT, it.file)); f.push(`[${k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,${A.voChain},adelay=${Math.round((info.starts[it.adegan][0] + A.voDelay) * 1000)}:all=1[v${k}]`); });
      f.push(`${clips.map((_, k) => `[v${k}]`).join('')}amix=inputs=${clips.length}:normalize=0:dropout_transition=0[vo]`);
      let mix = '[vo]';
      if (suara.musik) {
        ins.push('-stream_loop', '-1', '-i', path.join(ROOT, suara.musik)); const mi = clips.length + 1, d = A.duck;
        f.push(`[${mi}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${A.musicDb}dB[mu]`, '[vo]asplit[vo1][vo2]', `[mu][vo2]sidechaincompress=threshold=${d.threshold}:ratio=${d.ratio}:attack=${d.attack}:release=${d.release}[mud]`, '[vo1][mud]amix=inputs=2:normalize=0[mx]');
        mix = '[mx]';
      }
      f.push(`${mix}apad=whole_dur=${info.dur},atrim=0:${info.dur},loudnorm=I=${A.loudness}:TP=${A.truePeak}:LRA=11,aresample=48000[out]`);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...ins, '-filter_complex', f.join(';'), '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final]);
      const ts = x => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), mi = Math.floor(ms / 60000) % 60, se = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${String(se).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
      const naskah = JSON.parse(fs.readFileSync(path.join(ROOT, `video-kit/videos/${id}.json`), 'utf8'));
      const { tulisan } = require('./voiceover.cjs');
      const srt = clips.map((it, k) => { const s0 = info.starts[it.adegan][0] + A.voDelay; return `${k + 1}\n${ts(s0)} --> ${ts(s0 + it.dur)}\n${tulisan(naskah, naskah.adegan[it.adegan])}\n`; }).join('\n');
      fs.writeFileSync(final.replace(/\.mp4$/, '.srt'), srt);
      const meas = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', final, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString();
      const I = (meas.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop(), P = (meas.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).pop();
      console.log(`✓ audio: ${clips.length} klip VO${suara.musik ? ' + musik' : ''} · terukur ${I || '?'} · true peak ${P || '?'} · subtitle ${path.relative(ROOT, final.replace(/\.mp4$/, '.srt'))}`);
    } else {
      fs.copyFileSync(silent, mp4);
      if (!BISU) warns.push(`Video tanpa suara: VO ${vo.why}. Jalankan: node tools/voiceover.cjs ${id}`);
    }
    const shots = path.join(tmp, 'shots'); fs.mkdirSync(shots);
    for (const [k, [s, d]] of info.starts.entries()) {
      const t = s + d * .7; await page.evaluate(t => window.renderFrame(t), t);
      const u = await page.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9)); fs.writeFileSync(path.join(shots, `s${k}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
    }
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(shots, 's%d.jpg'), '-vf', `scale=360:-1,tile=${info.starts.length}x1:padding=8:color=white`, '-frames:v', '1', sheet]);
    console.log(`✓ ${path.relative(ROOT, final)} (${(fs.statSync(final).size / 1e6).toFixed(1)} MB, ${info.dur.toFixed(1)} s)`);
    console.log(`✓ ${path.relative(ROOT, sheet)}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  await browser.close(); server.close();
  warns.forEach(w => console.log('⚠ ' + w));
  errors.forEach(e => console.log('✗ ' + e));
  if (errors.length) process.exit(1);
  console.log(`✓ Pemeriksaan lolos: ${id}`);
})().catch(e => { console.error(e); server.close(); process.exit(1); });

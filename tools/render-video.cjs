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
  if (typeof v !== 'string' || /^ilustrasi\./.test(p) || /\.(jam|kamera|gambar)\./.test(p + '.') || ['kode', 'hotline', 'jamMulai', 'situs', 'jam', 'lokasi', 'gambar'].includes(k)) return;
  const s = v.replace(/\{\w+(\|\w+)?\}/g, '').replace(/\b\d{1,2}[.:]\d{2}\s*WIB\b/g, '');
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
    /* ---------- audio: VO + efek suara (+ musik opsional) ---------- */
    const A = info.audio, suara = JSON.parse(fs.readFileSync(path.join(ROOT, 'video-kit/suara.json'), 'utf8'));
    const naskahA = JSON.parse(fs.readFileSync(path.join(ROOT, `video-kit/videos/${id}.json`), 'utf8'));
    const vo = BISU ? { ok: false, why: 'dimatikan (--bisu)' } : require('./voiceover.cjs').checkManifest(id);
    const clips = vo.ok ? vo.manifest.items.filter(Boolean) : [];
    /* jadwal efek suara dari sfx.json */
    const SFXMAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'video-kit/sfx.json'), 'utf8')), sfx = [];
    if (!BISU) naskahA.adegan.forEach((a, i) => {
      const [st, d] = info.starts[i], last = i === naskahA.adegan.length - 1;
      const evs = [...(SFXMAP[a.jenis] || [])];
      if (i > 0 && SFXMAP._transisi) evs.push(SFXMAP._transisi);
      if (last && SFXMAP._penutup) evs.push(SFXMAP._penutup);
      for (const [name, at, db, mode] of evs) {
        const f = path.join(ROOT, 'video-kit/sfx', name + '.mp3');
        if (!fs.existsSync(f)) { errors.push(`efek suara "${name}" tidak ada. Jalankan: node tools/make-sfx.cjs`); continue; }
        const t0 = Math.max(0, st + at); sfx.push({ f, t: t0, db, len: mode === 'adegan' ? Math.max(0.3, st + d - t0) : null });
      }
    });
    if (clips.length || sfx.length) {
      const m = vo.ok ? vo.manifest : {};
      if (m.dummy) { final = path.join(OUT, `${id}-UJI-suara-robot.mp4`); warns.push('VO mode uji (suara robot). Jangan diunggah.'); }
      for (const it of clips) { const d = info.starts[it.adegan][1]; if (A.voDelay + it.dur + A.voTail > d) (m.dummy ? warns : errors).push(`VO adegan ${it.adegan + 1} (${it.dur.toFixed(2)}s) tidak muat di ${d}s. Jalankan: node tools/voiceover.cjs ${id} --fit`); }
      const ins = ['-i', silent], f = []; let n = 1;
      const fmt = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
      clips.forEach((it, k) => { ins.push('-i', path.join(ROOT, it.file)); f.push(`[${n++}:a]${fmt},${A.voChain},adelay=${Math.round((info.starts[it.adegan][0] + A.voDelay) * 1000)}:all=1[v${k}]`); });
      sfx.forEach((e, k) => {
        if (e.len) ins.push('-stream_loop', '-1');
        ins.push('-i', e.f);
        const trim = e.len ? `,atrim=0:${e.len.toFixed(3)},afade=t=out:st=${Math.max(0, e.len - 0.4).toFixed(3)}:d=0.4` : '';
        f.push(`[${n++}:a]${fmt}${trim},volume=${e.db}dB,adelay=${Math.round(e.t * 1000)}:all=1[s${k}]`);
      });
      const bus = (pfx, cnt, out) => cnt === 1 ? f.push(`[${pfx}0]anull[${out}]`) : f.push(`${Array.from({ length: cnt }, (_, k) => `[${pfx}${k}]`).join('')}amix=inputs=${cnt}:normalize=0:dropout_transition=0[${out}]`);
      if (clips.length) bus('v', clips.length, 'vo');
      if (sfx.length) bus('s', sfx.length, 'fx');
      if (suara.musik) { ins.push('-stream_loop', '-1', '-i', path.join(ROOT, suara.musik)); f.push(`[${n++}:a]${fmt},volume=${A.musicDb}dB[mu]`); }
      /* latar (efek + musik) mengecil otomatis saat VO bicara */
      const beds = [sfx.length && '[fx]', suara.musik && '[mu]'].filter(Boolean);
      let mix;
      if (beds.length) { if (beds.length > 1) f.push(`${beds.join('')}amix=inputs=2:normalize=0[bed]`); else f.push(`${beds[0]}anull[bed]`); }
      if (clips.length && beds.length) {
        const d = A.duck; f.push('[vo]asplit[vo1][vo2]', `[bed][vo2]sidechaincompress=threshold=${d.threshold}:ratio=${d.ratio}:attack=${d.attack}:release=${d.release}[bd]`, '[vo1][bd]amix=inputs=2:normalize=0[mx]'); mix = '[mx]';
      } else mix = clips.length ? '[vo]' : '[bed]';
      f.push(`${mix}apad=whole_dur=${info.dur},atrim=0:${info.dur},loudnorm=I=${A.loudness}:TP=${A.truePeak}:LRA=11,aresample=48000[out]`);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...ins, '-filter_complex', f.join(';'), '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final]);
      if (clips.length) {
        const ts = x => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), mi = Math.floor(ms / 60000) % 60, se = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${String(se).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
        const { tulisan } = require('./voiceover.cjs');
        fs.writeFileSync(final.replace(/\.mp4$/, '.srt'), clips.map((it, k) => { const s0 = info.starts[it.adegan][0] + A.voDelay; return `${k + 1}\n${ts(s0)} --> ${ts(s0 + it.dur)}\n${tulisan(naskahA, naskahA.adegan[it.adegan])}\n`; }).join('\n'));
      }
      const meas = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', final, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString();
      const I = ((meas.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop() || '').replace(/\s+/g, ' '), P = ((meas.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).pop() || '').replace(/\s+/g, ' ');
      console.log(`✓ audio: ${clips.length} klip VO · ${sfx.length} efek suara${suara.musik ? ' · musik' : ''} · terukur ${I} · true ${P}`);
      if (!clips.length && !BISU) warns.push(`Tanpa voice over: VO ${vo.why}. Jalankan: node tools/voiceover.cjs ${id}`);
    } else {
      fs.copyFileSync(silent, mp4);
      if (!BISU) warns.push(`Video tanpa suara: VO ${vo.why}.`);
    }
    console.log(`✓ ${path.relative(ROOT, final)} (${(fs.statSync(final).size / 1e6).toFixed(1)} MB, ${info.dur.toFixed(1)} s)`);
    const shots = path.join(tmp, 'shots'); fs.mkdirSync(shots);
    for (const [k, [s, d]] of info.starts.entries()) {
      const t = s + d * .7; await page.evaluate(t => window.renderFrame(t), t);
      const u = await page.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9)); fs.writeFileSync(path.join(shots, `s${k}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
    }
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(shots, 's%d.jpg'), '-vf', `scale=360:-1,tile=${info.starts.length}x1:padding=8:color=white`, '-frames:v', '1', sheet]);
    console.log(`✓ ${path.relative(ROOT, sheet)}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  await browser.close(); server.close();
  warns.forEach(w => console.log('⚠ ' + w));
  errors.forEach(e => console.log('✗ ' + e));
  if (errors.length) process.exit(1);
  console.log(`✓ Pemeriksaan lolos: ${id}`);
})().catch(e => { console.error(e); server.close(); process.exit(1); });

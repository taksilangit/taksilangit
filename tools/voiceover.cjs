#!/usr/bin/env node
/* Buat voice over per adegan dengan ElevenLabs (tiruan suara pemilik akun), lalu cocokkan durasi adegan.
   Pakai:  node tools/voiceover.cjs sehari-driver            buat/ambil VO, cek durasi
           node tools/voiceover.cjs sehari-driver --fit      sekaligus panjangkan durasi adegan di naskah bila VO lebih panjang
           node tools/voiceover.cjs sehari-driver --dummy    uji jalur audio tanpa ElevenLabs (suara robot, BUKAN untuk diunggah)
           node tools/voiceover.cjs sehari-driver --ekspor   + simpan trek VO saja (tanpa video/efek) ke video-kit/contoh/<id>-vo.mp3
   Butuh:  voiceId di video-kit/suara.json; API key ElevenLabs tersimpan di pengaturan lingkungan
           (proxy yang menyisipkannya; skrip ini tidak pernah membaca nilai kunci).
   Hasil:  video-kit/.audio/<hash>.mp3 (cache, tidak di-commit) + video-kit/.audio/<id>.json (manifest untuk render). */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), KIT = path.join(ROOT, 'video-kit'), CACHE = path.join(KIT, '.audio');

/* muat token, inti, dan data tanpa browser */
global.window = global.window || {};
require(path.join(KIT, 'tokens.js')); require(path.join(KIT, 'core.js'));
new Function('window', fs.readFileSync(path.join(KIT, 'data.js'), 'utf8'))(global.window);
const TLV = global.window.TLV, K = TLV.core, T = TLV.tokens, D = TLV.data;
const DEC = { rating: 1, co2Ton: 2 };
const readSuara = () => JSON.parse(fs.readFileSync(path.join(KIT, 'suara.json'), 'utf8'));
const naskahPath = id => path.join(KIT, 'videos', id + '.json');

/* teks yang diucapkan: placeholder data -> kata, angka tertulis -> kata */
function ucapan(naskah, a) {
  const v = { ...naskah.driver, ...naskah.unit, ...a };
  for (const k in D) v[k] = typeof D[k] === 'number' ? K.terbilang(D[k], DEC[k] || 0) : K.ucapAngka(D[k]);
  const out = K.ucapAngka(K.fill(a.vo, v)).replace(/\s+/g, ' ').trim();
  return out.replace(/(^|[.!?]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase());
}
/* teks tertulis (untuk subtitle .srt): angka tetap angka */
function tulisan(naskah, a) {
  const v = { ...naskah.driver, ...naskah.unit, ...a };
  for (const k in D) v[k] = typeof D[k] === 'number' ? K.fmt(D[k], DEC[k] || 0) : D[k];
  return K.fill(a.vo, v);
}
const probe = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
const clipHash = (suara, dummy, text) => crypto.createHash('sha1').update(JSON.stringify([dummy ? 'dummy' : suara.voiceId, suara.model, suara.setelan, text])).digest('hex').slice(0, 16);

function tts(suara, dummy, text, out) {
  if (dummy) {
    const wav = out.replace(/\.mp3$/, '.wav');
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `flite=text='${text.replace(/[':\\,.]/g, ' ')}':voice=slt`, '-af', 'atempo=1.2', wav]);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', wav, '-b:a', '128k', out]); fs.unlinkSync(wav); return;
  }
  const body = JSON.stringify({ text, model_id: suara.model, language_code: suara.bahasa, voice_settings: suara.setelan });
  const tmp = out + '.part';
  const code = execFileSync('curl', ['-s', '-o', tmp, '-w', '%{http_code}', '-X', 'POST',
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(suara.voiceId)}?output_format=mp3_44100_128`,
    '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json', '-H', 'Accept: audio/mpeg', '--data-binary', '@-'], { input: body }).toString();
  if (code !== '200') { const msg = fs.readFileSync(tmp, 'utf8').slice(0, 300); fs.unlinkSync(tmp); throw new Error(`ElevenLabs HTTP ${code}: ${msg}`); }
  fs.renameSync(tmp, out);
}

/* Dipakai render-video: apakah manifest VO masih cocok dengan naskah sekarang? */
function checkManifest(id) {
  const mf = path.join(CACHE, id + '.json'); if (!fs.existsSync(mf)) return { ok: false, why: 'belum ada' };
  const m = JSON.parse(fs.readFileSync(mf, 'utf8')), naskah = JSON.parse(fs.readFileSync(naskahPath(id), 'utf8'));
  for (const [i, a] of naskah.adegan.entries()) {
    const it = m.items[i];
    if (!a.vo) { if (it) return { ok: false, why: `adegan ${i + 1} tidak lagi punya VO` }; continue; }
    if (!it || it.text !== ucapan(naskah, a) || !fs.existsSync(path.join(ROOT, it.file))) return { ok: false, why: `VO adegan ${i + 1} usang` };
  }
  return { ok: true, manifest: m };
}

function main() {
  const args = process.argv.slice(2), id = (args.find(a => !a.startsWith('--')) || 'sehari-driver').replace(/[^a-z0-9-]/gi, '');
  const FIT = args.includes('--fit'), DUMMY = args.includes('--dummy'), suara = readSuara();
  const naskah = JSON.parse(fs.readFileSync(naskahPath(id), 'utf8'));
  if (!DUMMY && !suara.voiceId) { console.error('✗ voiceId kosong di video-kit/suara.json. Buat tiruan suara dulu (VIDEO.md bagian "Voice over").'); process.exit(1); }
  fs.mkdirSync(CACHE, { recursive: true });
  const items = []; let changed = false, chars = 0;
  for (const [i, a] of naskah.adegan.entries()) {
    if (!a.vo) { items.push(null); continue; }
    const text = ucapan(naskah, a), file = path.join(CACHE, clipHash(suara, DUMMY, text) + '.mp3');
    if (!fs.existsSync(file)) { tts(suara, DUMMY, text, file); chars += text.length; console.log(`  ♪ ${i + 1}. ${a.jenis}: "${text}"`); }
    const dur = probe(file), need = Math.ceil((T.audio.voDelay + dur + T.audio.voTail) * 10) / 10;
    if (need > a.durasi) {
      if (FIT) { console.log(`  ↔ ${i + 1}. ${a.jenis}: durasi ${a.durasi}s → ${need}s (VO ${dur.toFixed(2)}s)`); a.durasi = need; changed = true; }
      else console.log(`  ⚠ ${i + 1}. ${a.jenis}: VO ${dur.toFixed(2)}s tidak muat di ${a.durasi}s (butuh ${need}s). Pendekkan kalimat atau pakai --fit.`);
    }
    items.push({ adegan: i, jenis: a.jenis, text, file: path.relative(ROOT, file), dur });
  }
  if (changed) { fs.writeFileSync(naskahPath(id), JSON.stringify(naskah, null, 2) + '\n'); console.log('✓ durasi adegan diperbarui di video-kit/videos/' + id + '.json'); }
  fs.writeFileSync(path.join(CACHE, id + '.json'), JSON.stringify({ id, dummy: DUMMY, voiceId: DUMMY ? null : suara.voiceId, model: suara.model, items }, null, 2));
  if (process.argv.includes('--ekspor')) {
    /* trek VO saja: waktu sama persis dengan video (adegan bertumpuk T.motion.overlap), olah studio, -14 LUFS */
    let st = 0; const starts = naskah.adegan.map(a => { const s0 = st; st += a.durasi - T.motion.overlap; return s0; });
    const total = st + T.motion.overlap, clips = items.filter(Boolean), ins = [], f = [];
    clips.forEach((it, k) => { ins.push('-i', path.join(ROOT, it.file)); f.push(`[${k}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,${T.audio.voChain},adelay=${Math.round((starts[it.adegan] + T.audio.voDelay) * 1000)}:all=1[v${k}]`); });
    f.push(`${clips.map((_, k) => `[v${k}]`).join('')}amix=inputs=${clips.length}:normalize=0,apad=whole_dur=${total},atrim=0:${total},loudnorm=I=${T.audio.loudness}:TP=${T.audio.truePeak}:LRA=11,aresample=48000[o]`);
    const out = path.join(KIT, 'contoh', `${id}-vo${DUMMY ? '-UJI' : ''}.mp3`);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...ins, '-filter_complex', f.join(';'), '-map', '[o]', '-c:a', 'libmp3lame', '-b:a', '192k', out]);
    console.log(`✓ trek VO: ${path.relative(ROOT, out)} (${total.toFixed(1)} s)`);
  }
  console.log(`✓ VO siap: ${items.filter(Boolean).length} klip${chars ? `, ${chars} karakter dikirim` : ' (dari cache)'}${DUMMY ? ' · MODE UJI suara robot' : ''}`);
}
if (require.main === module) main();
module.exports = { checkManifest, ucapan, tulisan };

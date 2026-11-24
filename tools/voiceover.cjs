#!/usr/bin/env node
/* Buat voice over per adegan dengan ElevenLabs (tiruan suara pemilik akun), lalu cocokkan durasi adegan.
   Pakai:  node tools/voiceover.cjs sehari-driver            buat/ambil VO, cek durasi
           node tools/voiceover.cjs sehari-driver --fit      sekaligus panjangkan durasi adegan di naskah bila VO lebih panjang
           node tools/voiceover.cjs sehari-driver --dummy    uji jalur audio tanpa ElevenLabs (suara robot, BUKAN untuk diunggah)
           node tools/voiceover.cjs sehari-driver --impor <file|folder> --fit
                pakai rekaman/hasil TTS dari luar (mis. Google AI Studio/Gemini, atau suara sendiri):
                satu file dipotong otomatis di jeda-jeda terpanjang, atau folder berisi satu file per baris (urut nama)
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

/* Angka gaya ngobrol (dibulatkan ke bawah, jadi tetap benar). {key|bulat}: 524 -> "lima ratus" (pakai dengan 'lebih dari'); {key|lebih}: 3422 -> "tiga ribu empat ratus lebih"; {key|jam}: 89 menit -> "sejam setengah" */
function lisan(n, mode, ucap) {
  n = Number(n);
  if (mode === 'bulat') { const step = n >= 100 ? 100 : 10, r = Math.floor(n / step) * step; return ucap ? K.terbilang(r) : K.fmt(r); }
  if (mode === 'lebih') { const step = n >= 100 ? 100 : 10, r = Math.floor(n / step) * step; return (ucap ? K.terbilang(r) : K.fmt(r)) + (r < n ? ' lebih' : ''); }
  if (mode === 'jam') {
    if (n < 45) return (ucap ? K.terbilang(n) : n) + ' menit';
    const h = Math.round(n / 30) / 2, whole = Math.floor(h), half = h - whole >= .5;
    const jam = whole === 1 ? 'sejam' : (ucap ? K.terbilang(whole) : whole) + ' jam';
    return half ? jam + ' setengah' : jam;
  }
  return null;
}
function filters(str, ucap) {
  return String(str).replace(/\{(\w+)\|(\w+)\}/g, (m, k, f) => (k in D ? (lisan(D[k], f, ucap) ?? m) : m));
}
/* teks yang diucapkan: placeholder data -> kata, angka tertulis -> kata */
function ucapan(naskah, a) {
  const v = { ...naskah.driver, ...naskah.unit, ...a };
  for (const k in D) v[k] = typeof D[k] === 'number' ? K.terbilang(D[k], DEC[k] || 0) : K.ucapAngka(D[k]);
  (TLV.tujuan || []).slice(0, 3).forEach((t, i) => { v['tujuan' + (i + 1)] = t.singkat.replace(/&/g, 'dan'); });
  const out = K.ucapAngka(K.fill(filters(a.vo, true), v)).replace(/\s+/g, ' ').trim();
  return out.replace(/(^|(?<!\.)[.!?]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase());
}
/* teks tertulis (untuk subtitle .srt): angka tetap angka */
function tulisan(naskah, a) {
  const v = { ...naskah.driver, ...naskah.unit, ...a };
  for (const k in D) v[k] = typeof D[k] === 'number' ? K.fmt(D[k], DEC[k] || 0) : D[k];
  (TLV.tujuan || []).slice(0, 3).forEach((t, i) => { v['tujuan' + (i + 1)] = t.singkat; });
  return K.fill(filters(a.vo, false), v);
}
/* Editing dialog (tanpa memanggil API lagi): pangkas hening awal/akhir, jeda di dalam kalimat maks 0,4 s.
   Hasil disimpan berdampingan: <hash>.rapi.mp3 */
const RAPI = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,' +
  'silenceremove=stop_periods=-1:stop_duration=0.4:stop_threshold=-45dB:stop_silence=0.4,' +
  'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse';
function rapikan(raw) {
  const out = raw.replace(/\.mp3$/, '.rapi.mp3');
  if (!fs.existsSync(out)) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-af', RAPI, '-c:a', 'libmp3lame', '-b:a', '192k', out]);
  return out;
}
const probe = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
const clipHash = (suara, dummy, text) => crypto.createHash('sha1').update(JSON.stringify([dummy ? 'dummy' : (suara.penyedia === 'google' ? suara.google : suara.voiceId), suara.model, suara.setelan, text])).digest('hex').slice(0, 16);

function tts(suara, dummy, text, out, ctx = {}) {
  if (dummy) {
    const wav = out.replace(/\.mp3$/, '.wav');
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `flite=text='${text.replace(/[':\\,.]/g, ' ')}':voice=slt`, '-af', 'atempo=1.2', wav]);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', wav, '-b:a', '128k', out]); fs.unlinkSync(wav); return;
  }
  if (suara.penyedia === 'google') return ttsGoogle(suara, text, out);
  const body = JSON.stringify({ text, model_id: suara.model, language_code: suara.bahasa, voice_settings: suara.setelan, seed: suara.seed ?? undefined, previous_text: ctx.prev || undefined, next_text: ctx.next || undefined });
  const tmp = out + '.part';
  const code = execFileSync('curl', ['-s', '-o', tmp, '-w', '%{http_code}', '-X', 'POST',
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(suara.voiceId)}?output_format=mp3_44100_128`,
    '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json', '-H', 'Accept: audio/mpeg', '--data-binary', '@-'], { input: body }).toString();
  if (code !== '200') { const msg = fs.readFileSync(tmp, 'utf8').slice(0, 300); fs.unlinkSync(tmp); throw new Error(`ElevenLabs HTTP ${code}: ${msg}`); }
  fs.renameSync(tmp, out);
}

/* Google Cloud Text-to-Speech (suara asli id-ID, mis. Chirp 3 HD). Kunci API disisipkan proxy
   (Network secret untuk texttospeech.googleapis.com, header X-Goog-Api-Key). */
function ttsGoogle(suara, text, out) {
  const g = suara.google || {};
  const audioConfig = { audioEncoding: 'MP3', sampleRateHertz: 48000, ...(g.speakingRate ? { speakingRate: g.speakingRate } : {}) };
  const call = cfg => {
    const tmp = out + '.json';
    const code = execFileSync('curl', ['-s', '-o', tmp, '-w', '%{http_code}', '-X', 'POST', 'https://texttospeech.googleapis.com/v1/text:synthesize',
      '-H', 'X-Goog-Api-Key: proxy-injected', '-H', 'Content-Type: application/json', '--data-binary', '@-'],
      { input: JSON.stringify({ input: { text }, voice: { languageCode: g.languageCode || 'id-ID', name: g.voiceName }, audioConfig: cfg }) }).toString();
    const body = fs.readFileSync(tmp, 'utf8'); fs.unlinkSync(tmp); return { code, body };
  };
  let r = call(audioConfig);
  if (r.code === '400' && audioConfig.speakingRate) { const { speakingRate, ...rest } = audioConfig; r = call(rest); } // sebagian suara tidak mendukung speakingRate
  if (r.code !== '200') throw new Error(`Google TTS HTTP ${r.code}: ${r.body.slice(0, 300)}`);
  fs.writeFileSync(out, Buffer.from(JSON.parse(r.body).audioContent, 'base64'));
}

/* Waktu tiap kata (untuk teks per kata): transkripsi ulang klip yang sudah dirapikan dengan ElevenLabs Scribe,
   lalu dipetakan ke kata-kata naskah (yang ditampilkan). Cache: <klip>.kata.json. */
function waktuKata(clean, tampil) {
  const cache = clean.replace(/\.mp3$/, '.kata.json');
  let stt;
  if (fs.existsSync(cache)) stt = JSON.parse(fs.readFileSync(cache, 'utf8'));
  else {
    const out = execFileSync('curl', ['-s', '-X', 'POST', 'https://api.elevenlabs.io/v1/speech-to-text', '-H', 'xi-api-key: proxy-injected',
      '-F', 'model_id=scribe_v1', '-F', 'language_code=id', '-F', 'file=@' + clean]).toString();
    const j = JSON.parse(out); if (!j.words) throw new Error('Scribe gagal: ' + out.slice(0, 200));
    stt = j.words.filter(w => w.type === 'word').map(w => ({ w: w.text, s: w.start, e: w.end }));
    fs.writeFileSync(cache, JSON.stringify(stt));
  }
  const kata = tampil.split(/\s+/).filter(Boolean);
  if (!stt.length) return null;
  if (stt.length === kata.length) return kata.map((w, i) => ({ w, s: stt[i].s, e: stt[i].e }));
  /* jumlah kata beda (mis. angka): bagi rentang bicara menurut panjang huruf */
  const a = stt[0].s, b = stt[stt.length - 1].e, tot = kata.reduce((x, w) => x + w.length + 1, 0); let c = 0;
  return kata.map(w => { const s0 = a + (b - a) * c / tot; c += w.length + 1; return { w, s: s0, e: a + (b - a) * c / tot }; });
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

/* Impor VO dari luar: kembalikan daftar file mentah, satu per baris VO */
function imporKlip(src, n, id) {
  const AUD = /\.(wav|mp3|m4a|aac|ogg|opus|flac|webm)$/i;
  const dir = path.join(CACHE, 'impor-' + id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  if (fs.statSync(src).isDirectory()) {
    const files = fs.readdirSync(src).filter(f => AUD.test(f)).sort((a, b) => a.localeCompare(b, 'id', { numeric: true }));
    if (files.length !== n) throw new Error(`folder berisi ${files.length} file audio, naskah punya ${n} baris VO`);
    return files.map((f, i) => { const o = path.join(dir, `${i + 1}.mp3`); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(src, f), '-ac', '1', '-ar', '48000', '-b:a', '192k', o]); return o; });
  }
  /* satu file: cari jeda, potong di (n-1) jeda terpanjang */
  const total = probe(src);
  const sd = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-i', src, '-af', 'silencedetect=n=-40dB:d=0.35', '-f', 'null', '-']).stderr.toString();
  const st = [...sd.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]), en = [...sd.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
  const gaps = st.map((a, i) => ({ a, b: en[i] ?? total })).filter(g => g.a > 0.2 && g.b < total - 0.2);
  if (gaps.length < n - 1) throw new Error(`hanya ketemu ${gaps.length} jeda; butuh ${n - 1}. Minta jeda ±1 detik antarbaris, atau kirim ${n} file terpisah.`);
  const cuts = gaps.sort((x, y) => (y.b - y.a) - (x.b - x.a)).slice(0, n - 1).sort((x, y) => x.a - y.a).map(g => (g.a + g.b) / 2);
  const edges = [0, ...cuts, total];
  return edges.slice(0, -1).map((a, i) => { const o = path.join(dir, `${i + 1}.mp3`); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-ss', a.toFixed(3), '-to', edges[i + 1].toFixed(3), '-ac', '1', '-ar', '48000', '-b:a', '192k', o]); return o; });
}

function main() {
  const args = process.argv.slice(2), id = (args.find(a => !a.startsWith('--')) || 'sehari-driver').replace(/[^a-z0-9-]/gi, '');
  const FIT = args.includes('--fit'), DUMMY = args.includes('--dummy'), suara = readSuara();
  const naskah = JSON.parse(fs.readFileSync(naskahPath(id), 'utf8'));
  if (!DUMMY && suara.penyedia !== 'google' && !suara.voiceId) { console.error('✗ voiceId kosong di video-kit/suara.json. Buat tiruan suara dulu (VIDEO.md bagian "Voice over").'); process.exit(1); }
  fs.mkdirSync(CACHE, { recursive: true });
  const items = []; let changed = false, chars = 0;
  const lines = naskah.adegan.map(a => (a.vo ? ucapan(naskah, a) : ''));
  const iImp = process.argv.indexOf('--impor'), imported = iImp > 0 ? imporKlip(path.resolve(process.argv[iImp + 1]), lines.filter(Boolean).length, id) : null;
  let impIdx = 0;
  for (const [i, a] of naskah.adegan.entries()) {
    if (!a.vo) { items.push(null); continue; }
    /* konteks: kalimat sebelum & sesudah, supaya intonasi menyambung seperti satu cerita */
    const text = lines[i], ctx = { prev: lines.slice(0, i).filter(Boolean).slice(-2).join(' '), next: lines.slice(i + 1).find(Boolean) || '' };
    let file = path.join(CACHE, clipHash(suara, DUMMY, text + '|' + ctx.prev + '|' + ctx.next) + '.mp3');
    if (imported) { const src = imported[impIdx++]; file = path.join(CACHE, 'impor-' + crypto.createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0, 16) + '.mp3'); if (!fs.existsSync(file)) fs.copyFileSync(src, file); }
    else if (!fs.existsSync(file)) { tts(suara, DUMMY, text, file, ctx); chars += text.length; console.log(`  ♪ ${i + 1}. ${a.jenis}: "${text}"`); }
    const clean = rapikan(file), dur = probe(clean), need = Math.ceil((T.audio.voDelay + dur + T.audio.voTail) * 10) / 10;
    if (need > a.durasi) {
      if (FIT) { console.log(`  ↔ ${i + 1}. ${a.jenis}: durasi ${a.durasi}s → ${need}s (VO ${dur.toFixed(2)}s)`); a.durasi = need; changed = true; }
      else console.log(`  ⚠ ${i + 1}. ${a.jenis}: VO ${dur.toFixed(2)}s tidak muat di ${a.durasi}s (butuh ${need}s). Pendekkan kalimat atau pakai --fit.`);
    }
    const tampil = tulisan(naskah, a), kata = !DUMMY && (a.jenis === 'ilustrasi' || a.teksBerjalan) ? waktuKata(clean, tampil) : null;
    items.push({ adegan: i, jenis: a.jenis, text, tulisan: tampil, kata, file: path.relative(ROOT, clean), dur });
  }
  if (changed) { fs.writeFileSync(naskahPath(id), JSON.stringify(naskah, null, 2) + '\n'); console.log('✓ durasi adegan diperbarui di video-kit/videos/' + id + '.json'); }
  fs.writeFileSync(path.join(CACHE, id + '.json'), JSON.stringify({ id, dummy: DUMMY, sumber: imported ? 'impor' : (suara.penyedia || 'elevenlabs'), voiceId: DUMMY || imported ? null : suara.voiceId, model: suara.model, items }, null, 2));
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

// Unggah Reel hasil buat-reel.mjs ke taksilangit.my.id supaya punya URL publik untuk Instagram.
//   node tools/reel/unggah.mjs [--dir tools/reel/out/<tanggal>] [--base URL]
//   node tools/reel/unggah.mjs --log <media_id> [--dir ...]   (catat setelah terposting)
// Otorisasi: header Authorization: Bearer <REEL_TOKEN> disuntikkan proxy lingkungan untuk host taksilangit.my.id.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('base', 'https://taksilangit.my.id');
const TGL = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const DIR = path.resolve(arg('dir', path.join(ROOT, 'tools/reel/out', TGL)));
const meta = JSON.parse(fs.readFileSync(path.join(DIR, 'meta.json'), 'utf8'));
const curl = (args) => JSON.parse(execFileSync('curl', ['-sS', '--max-time', '180', ...args], { maxBuffer: 16 << 20 }).toString());

const mediaId = arg('log');
if (mediaId) {
  const r = curl(['-X', 'POST', `${BASE}/api/reel`, '-H', 'Content-Type: application/json', '--data-binary', JSON.stringify({ act: 'log', id: meta.id, tema: meta.tema, media_id: mediaId, caption: meta.caption })]);
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
}
// dikirim per potongan 1,5 MB (batas sumber daya Worker per permintaan)
const CHUNK = 1500000, file = fs.readFileSync(path.join(DIR, 'reel.mp4')), parts = Math.ceil(file.length / CHUNK);
const tmp = path.join(DIR, 'potongan.bin');
let r = null;
for (let i = 0; i < parts; i++) {
  fs.writeFileSync(tmp, file.subarray(i * CHUNK, (i + 1) * CHUNK));
  for (let coba = 1; coba <= 3; coba++) {
    try { r = curl(['-X', 'POST', `${BASE}/api/reel?nama=${encodeURIComponent(meta.nama_file)}&part=${i}&parts=${parts}&size=${file.length}`, '-H', 'Content-Type: application/octet-stream', '--data-binary', '@' + tmp]); } catch (e) { r = { ok: false, error: String(e.message || e).slice(0, 200) }; }
    if (r.ok) break;
  }
  if (!r.ok) { console.error('GAGAL unggah potongan', i, JSON.stringify(r)); process.exit(1); }
}
fs.rmSync(tmp, { force: true });
if (!r.done) { console.error('GAGAL: file belum lengkap', JSON.stringify(r)); process.exit(1); }
// pastikan URL publik bisa dibaca utuh sebelum diberikan ke Instagram
const chk = execFileSync('curl', ['-sS', '--max-time', '180', '-o', '/dev/null', '-w', '%{http_code} %{size_download} %{content_type}', r.url + '?cek=' + Date.now()]).toString().trim().split(' ');
if (chk[0] !== '200' || Number(chk[1]) !== meta.bytes || chk[2] !== 'video/mp4') { console.error('GAGAL verifikasi URL', chk.join(' '), meta.bytes); process.exit(1); }
meta.video_url = r.url + '?v=' + Date.now(); // URL unik: Instagram selalu mengambil versi terbaru, bukan salinan cache lama
fs.writeFileSync(path.join(DIR, 'meta.json'), JSON.stringify(meta, null, 2));
console.log(JSON.stringify({ ok: true, video_url: meta.video_url, bytes: meta.bytes, tema: meta.tema }));

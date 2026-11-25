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
const r = curl(['-X', 'POST', `${BASE}/api/reel?nama=${encodeURIComponent(meta.nama_file)}`, '-H', 'Content-Type: application/octet-stream', '--data-binary', '@' + path.join(DIR, 'reel.mp4')]);
if (!r.ok) { console.error('GAGAL unggah', JSON.stringify(r)); process.exit(1); }
// pastikan URL publik bisa dibaca utuh sebelum diberikan ke Instagram
const head = execFileSync('curl', ['-sS', '--max-time', '60', '-D', '-', '-o', '/dev/null', '-H', 'Range: bytes=0-0', r.url]).toString();
const len = Number((/content-range:\s*bytes \d+-\d+\/(\d+)/i.exec(head) || [])[1] || 0);
const status = (head.match(/^HTTP\/[\d.]+ (\d+)/gm) || []).pop() || ''; // abaikan baris 'Connection Established' dari proxy
if (!/ 206$/.test(status) || len !== meta.bytes) { console.error('GAGAL verifikasi URL', status, len, meta.bytes); process.exit(1); }
meta.video_url = r.url;
fs.writeFileSync(path.join(DIR, 'meta.json'), JSON.stringify(meta, null, 2));
console.log(JSON.stringify({ ok: true, video_url: r.url, bytes: len, tema: meta.tema }));

#!/usr/bin/env node
/* Kontrol dokumen Taksi Langit: buat paket ZIP berisi semua file final, dinamai sesuai kode,
   plus Daftar Induk Dokumen (MD + CSV) dengan ukuran & SHA-256.
   Pakai: node tools/paket-dokumen.cjs [--out <folder>]
   Format nama file: <KODE> - <Judul> - <vNN> - <YYYY-MM-DD>.<ext>
   contoh: TL-VID-001 - Video Sehari Jadi Driver Taksi Bandara (VO Sehari-hari) - v02 - 2026-11-24.mp4 */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), oi = args.indexOf('--out');
const OUTBASE = path.resolve(oi >= 0 ? args[oi + 1] : path.join(require('os').tmpdir(), 'tl-paket'));
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'dokumen-kontrol/daftar.json'), 'utf8'));
const tgl = s => s.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'), aman = s => s.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
const P = D.paket, pkgName = `${P.kode} - ${aman(P.judul)} - ${tgl(P.tanggal)}`, OUT = path.join(OUTBASE, pkgName);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });

const JENIS = { VID: 'Video', AUD: 'Audio', SFX: 'Efek suara', SUB: 'Subtitle', TXT: 'Naskah/caption', PDM: 'Pedoman', IMG: 'Gambar', BRD: 'Aset merek', REG: 'Daftar induk', PKG: 'Paket' };
const read = src => { const m = src.match(/^git:([0-9a-f]+):(.+)$/); if (!m) throw new Error('sumber tidak dikenal: ' + src); return execFileSync('git', ['-C', ROOT, 'show', `${m[1]}:${m[2]}`], { maxBuffer: 1 << 30 }); };
const rows = [], seen = new Set();
for (const d of D.dokumen) {
  if (!/^TL-[A-Z]{3}-\d{3}$/.test(d.kode) || !/^v\d{2}$/.test(d.versi) || !/^\d{8}$/.test(d.tanggal) || !D.status[d.status]) throw new Error('format salah: ' + JSON.stringify(d));
  if (!d.judul) throw new Error('judul kosong: ' + d.kode + ' ' + d.versi);
  const ext = path.extname(d.sumber.split(':').pop()), file = `${d.kode} - ${aman(d.judul)} - ${d.versi} - ${tgl(d.tanggal)}${ext}`;
  if (seen.has(file)) throw new Error('nama ganda: ' + file); seen.add(file);
  const buf = read(d.sumber), dir = path.join(OUT, d.folder); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, file), buf);
  rows.push({ ...d, file, jenis: JENIS[d.kode.split('-')[1]] || '', ukuran: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') });
}
const kb = n => n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
const VD = P.versiDaftar || 'v01', regFile = `TL-REG-001 - Daftar Induk Dokumen Taksi Langit - ${VD} - ${tgl(P.tanggal)}`;
const md = [
  `# Daftar Induk Dokumen Taksi Langit`, '',
  `**Kode:** TL-REG-001 · **Versi:** ${VD} · **Tanggal:** ${tgl(P.tanggal)} · **Paket:** ${pkgName}.zip`, '',
  '## Aturan penamaan', '',
  '`<KODE> - <Judul> - <vNN> - <YYYY-MM-DD>.<ext>`', '',
  'Contoh: `TL-VID-001 - Video Sehari Jadi Driver Taksi Bandara (VO Sehari-hari) - v02 - 2026-11-24.mp4`', '',
  '- **KODE** = `TL-<JENIS>-<NNN>`, tetap seumur hidup dokumen. Jenis: ' + Object.entries(JENIS).map(([k, v]) => `\`${k}\` ${v}`).join(', ') + '.',
  '- **vNN** naik setiap isi berubah (v01, v02, …). Versi lama tidak dihapus, statusnya saja yang berubah.',
  '- **Judul** = nama dokumen yang mudah dibaca (boleh berspasi, tanpa karakter \\ / : * ? " < > |).',
  '- **YYYY-MM-DD** = tanggal versi itu disahkan.',
  '- **Status:** ' + Object.entries(D.status).map(([k, v]) => `**${k}**: ${v}`).join('; ') + '.', '',
  '## Daftar dokumen', '',
  '| No | Kode | Judul | Versi | Status | Jenis | Nama file | Folder | Ukuran | Keterangan |', '|---|---|---|---|---|---|---|---|---|---|',
  ...rows.map((r, i) => `| ${i + 1} | ${r.kode} | ${r.judul} | ${r.versi} | ${r.status} | ${r.jenis} | ${r.file} | ${r.folder} | ${kb(r.ukuran)} | ${r.ket} |`), '',
  '## Sidik file (SHA-256)', '',
  'Untuk memastikan file tidak berubah/rusak setelah diunduh atau dipindahkan.', '',
  '| Nama file | SHA-256 |', '|---|---|', ...rows.map(r => `| ${r.file} | \`${r.sha256}\` |`), '',
  '## Mengunggah ke Google Drive', '',
  `1. Ekstrak \`${pkgName}.zip\`.`,
  `2. Di Google Drive, buka folder **Taksi Langit · Video** (atau buat folder baru), lalu **+ → Upload folder** dan pilih folder \`${pkgName}\`.`,
  '3. Struktur subfolder (00_…07_) ikut terunggah apa adanya. Jangan ganti nama file; kodenya dipakai untuk menelusuri versi.', '',
  '_Dibuat otomatis oleh `tools/paket-dokumen.cjs` dari `dokumen-kontrol/daftar.json`. Sumber setiap file dikunci ke commit git._', ''
].join('\n');
const csvCell = v => `"${String(v).replace(/"/g, '""')}"`;
const csv = '﻿' + [['No', 'Kode', 'Judul', 'Versi', 'Tanggal', 'Status', 'Jenis', 'Nama file', 'Folder', 'Ukuran (byte)', 'SHA-256', 'Sumber', 'Keterangan'].map(csvCell).join(','),
  ...rows.map((r, i) => [i + 1, r.kode, r.judul, r.versi, tgl(r.tanggal), r.status, r.jenis, r.file, r.folder, r.ukuran, r.sha256, r.sumber, r.ket].map(csvCell).join(','))].join('\r\n') + '\r\n';
fs.mkdirSync(path.join(OUT, '00_Daftar-Induk'), { recursive: true });
fs.writeFileSync(path.join(OUT, '00_Daftar-Induk', regFile + '.md'), md);
fs.writeFileSync(path.join(OUT, '00_Daftar-Induk', regFile + '.csv'), csv);
fs.writeFileSync(path.join(ROOT, 'dokumen-kontrol', 'DAFTAR-INDUK.md'), md);
const zip = path.join(OUTBASE, pkgName + '.zip'); fs.rmSync(zip, { force: true });
execFileSync('zip', ['-q', '-r', '-X', zip, pkgName], { cwd: OUTBASE });
console.log(`✓ ${rows.length} dokumen + daftar induk → ${zip} (${kb(fs.statSync(zip).size)})`);

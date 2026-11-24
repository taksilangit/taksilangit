#!/usr/bin/env node
/* Buat paket prompt pembuat gambar (Gemini / Google AI Studio) dari bagian "ilustrasi" sebuah naskah,
   dan laporkan gambar mana yang sudah ada / masih kurang di video-kit/<folder>/.
   Pakai: node tools/ilustrasi.cjs tamu-bule      -> video-kit/posting/<id>-prompt-gemini.md
   Gambar hasil disimpan sebagai video-kit/<folder>/<nomor>.png|jpg|webp (mis. aset/tamu-bule/02.png). */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), KIT = path.join(ROOT, 'video-kit');
const id = (process.argv[2] || 'tamu-bule').replace(/[^a-z0-9-]/gi, '');
const naskah = JSON.parse(fs.readFileSync(path.join(KIT, 'videos', id + '.json'), 'utf8'));
const il = naskah.ilustrasi; if (!il) { console.error('✗ naskah tidak punya bagian "ilustrasi"'); process.exit(1); }
const ada = gid => ['png', 'jpg', 'jpeg', 'webp'].find(e => fs.existsSync(path.join(KIT, il.folder, `${gid}.${e}`)));
const bersih = s => String(s).replace(/\s*\(sama dengan LOK-[^)]*\)/g, '');
const tokoh = isi => Object.keys(il.karakter).filter(n => isi.includes(n) || (n === 'Taksi' && /taksi/i.test(isi)));

const L = [];
L.push(`# Prompt Gemini: ${naskah.judul}`, '');
L.push(`Dibuat otomatis dari \`video-kit/videos/${id}.json\` oleh \`tools/ilustrasi.cjs\`. Jangan diedit di sini; ubah naskahnya lalu jalankan ulang.`, '');
L.push('## Cara pakai', '',
  '1. Buka **Google AI Studio** (aistudio.google.com) atau aplikasi **Gemini**, pilih model pembuat gambar (mis. *Gemini Image / Nano Banana*).',
  '2. **Buat lembar karakter dulu** (prompt di bawah). Simpan hasil terbaiknya: gambar ini jadi **acuan** untuk semua gambar berikutnya supaya wajah & seragam tetap sama.',
  '3. Untuk setiap gambar: **lampirkan lembar karakter**, tempel promptnya, pilih ukuran **9:16**. Ulangi sampai ekspresinya pas.',
  `4. Unduh dan beri nama sesuai nomor (mis. \`02.png\`), lalu kirim semua ke chat ini. Saya taruh di \`video-kit/${il.folder}/\` dan render ulang.`,
  '5. Gambar yang belum ada tetap tampil sebagai kotak keterangan di video pratinjau, jadi boleh dikirim bertahap.', '');
L.push('## Gaya (berlaku untuk semua gambar)', '', '```', il.gaya, '```', '');
L.push('## Langkah 1: Lembar karakter', '', '```',
  `${il.gaya.replace(/Format vertikal 9:16[^.]*\.\s*/, '')} Buat LEMBAR KARAKTER berlatar putih polos berisi empat gambar berjajar dari kiri ke kanan, masing-masing seluruh badan menghadap depan:`,
  ...Object.entries(il.karakter).map(([n, d], i) => `${i + 1}. ${n}: ${d}`),
  'Format horizontal 16:9. Tanpa teks atau nama di gambar.', '```', '');
L.push('## Langkah 2: Gambar per adegan', '');
const pakai = {}; naskah.adegan.forEach((a, i) => [].concat(a.gambar || []).forEach(g => (pakai[g] = pakai[g] || []).push(i + 1)));
for (const [gid, g] of Object.entries(il.gambar)) {
  const status = ada(gid) ? `✅ sudah ada (${gid}.${ada(gid)})` : '⬜ belum ada';
  const t = tokoh(g.isi);
  L.push(`### ${gid}  ·  ${status}`, '', `Dipakai di adegan ${(pakai[gid] || []).join(', ') || '-'} · Lokasi: ${g.lokasi}`, '', '```',
    `Gunakan karakter dari gambar acuan (lembar karakter) dengan wajah, tubuh, dan pakaian yang PERSIS sama.`,
    `${il.gaya}`,
    `Lokasi: ${bersih(il.lokasi[g.lokasi] || g.lokasi)}`,
    ...(t.length ? [`Tokoh: ${t.map(n => `${n} (${il.karakter[n].split('.')[0]})`).join('; ')}.`] : []),
    `Adegan: ${g.isi}`, '```', '');
}
L.push('## Catatan', '', '- Semua teks (nama, centang, kata-kata besar, kartu) ditambahkan oleh Video Kit, **bukan** di gambar.',
  '- Jangan pakai logo merek asli di gambar. Tokoh & cerita fiktif; tandai unggahan sebagai konten AI.', '');
const out = path.join(KIT, 'posting', `${id}-prompt-gemini.md`);
fs.writeFileSync(out, L.join('\n'));
const total = Object.keys(il.gambar).length, sudah = Object.keys(il.gambar).filter(ada).length;
console.log(`✓ ${path.relative(ROOT, out)} · gambar ${sudah}/${total} sudah ada di video-kit/${il.folder}/`);

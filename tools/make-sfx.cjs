#!/usr/bin/env node
/* Buat pustaka efek suara Taksi Langit dari nol (sintesis ffmpeg: gelombang + derau).
   Milik sendiri: tanpa lisensi pihak lain, hasil selalu sama (derau ber-seed).
   Pakai: node tools/make-sfx.cjs   ->  video-kit/sfx/*.mp3
   Kapan dipakai di adegan mana: video-kit/sfx.json */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.resolve(__dirname, '..', 'video-kit', 'sfx');
fs.mkdirSync(OUT, { recursive: true });
const ev = (expr, d) => ['-f', 'lavfi', '-i', `aevalsrc=exprs='${expr}':d=${d}:s=48000`];
const noise = (color, d, amp, seed) => ['-f', 'lavfi', '-i', `anoisesrc=d=${d}:c=${color}:a=${amp}:r=48000:s=${seed}`];

/* nama: [input..., filter_complex] — setiap filter berakhir di [o] */
const SFX = {
  /* pesawat mendarat: gemuruh mesin jet + desing turbin, membesar lalu menjauh */
  pesawat: [[...noise('brown', 4, 0.7, 7), ...ev('0.05*sin(2*PI*(1700+180*t)*t)', 4)],
    '[0]lowpass=f=650,highpass=f=35[a];[1]lowpass=f=4000[b];[a][b]amix=inputs=2:normalize=0,afade=t=in:d=1.3,afade=t=out:st=2.6:d=1.4,volume=1.8[o]'],
  /* suasana subuh di pengendapan: dengung jauh yang tenang */
  ambien: [[...noise('pink', 7, 0.18, 11)], '[0]lowpass=f=700,highpass=f=120,afade=t=in:d=0.6,afade=t=out:st=6.2:d=0.8[o]'],
  /* notifikasi ponsel: dua nada naik */
  notif: [[...ev('0.45*sin(2*PI*1046.5*t)*exp(-14*t)+0.45*sin(2*PI*1568*(t-0.12))*exp(-10*(t-0.12))*gt(t\\,0.12)', 0.8)], '[0]afade=t=out:st=0.6:d=0.2[o]'],
  /* mobil listrik lewat: desing motor naik + gesekan ban */
  ev_lewat: [[...ev('0.13*sin(2*PI*(330*t+110*t*t))', 2.4), ...noise('pink', 2.4, 0.35, 13)],
    '[1]lowpass=f=500[b];[0][b]amix=inputs=2:normalize=0,afade=t=in:d=0.4,afade=t=out:st=1.5:d=0.9[o]'],
  /* di jalan tol: deru ban + angin + desing motor stabil */
  jalan: [[...noise('pink', 7, 0.4, 17), ...noise('white', 7, 0.05, 19), ...ev('0.035*sin(2*PI*640*t)', 7)],
    '[0]lowpass=f=450[a];[1]highpass=f=2500,lowpass=f=6000[w];[a][w][2]amix=inputs=3:normalize=0,afade=t=in:d=0.5,afade=t=out:st=6.2:d=0.8[o]'],
  /* suasana kurb kedatangan: gumam keramaian */
  kerumunan: [[...noise('pink', 7, 0.3, 23)], '[0]bandpass=f=900:width_type=h:w=1400,tremolo=f=2.3:d=0.35,afade=t=in:d=0.6,afade=t=out:st=6.2:d=0.8[o]'],
  /* klik (pintu bagasi / colokan) */
  klik: [[...noise('white', 0.06, 0.8, 29), ...ev('0.4*sin(2*PI*1800*t)*exp(-90*t)', 0.06)], '[0]highpass=f=1800[a];[a][1]amix=inputs=2:normalize=0,afade=t=out:st=0.02:d=0.04[o]'],
  /* koper masuk bagasi */
  gedebuk: [[...ev('0.9*sin(2*PI*68*t)*exp(-16*t)', 0.45), ...noise('brown', 0.45, 0.4, 31)], '[1]lowpass=f=300,afade=t=out:st=0.05:d=0.15[b];[0][b]amix=inputs=2:normalize=0[o]'],
  /* transisi antar adegan */
  whoosh: [[...noise('white', 0.7, 0.5, 37)], '[0]highpass=f=350,lowpass=f=3500,afade=t=in:d=0.4:curve=exp,afade=t=out:st=0.4:d=0.3[o]'],
  /* kartu angka muncul */
  pop: [[...ev('0.5*sin(2*PI*(500+500*t)*t)*exp(-28*t)', 0.25)], '[0]anull[o]'],
  /* dengung pengisian daya */
  isi_daya: [[...ev('0.05*sin(2*PI*100*t)+0.03*sin(2*PI*200*t)+0.015*sin(2*PI*(900+60*t)*t)', 4)], '[0]afade=t=in:d=0.5,afade=t=out:st=3.2:d=0.8[o]'],
  /* SOUND LOGO Taksi Langit: tiga nada naik C-E-G + akor lembut. Dipakai di penutup SEMUA video. */
  sound_logo: [[...ev('0.32*sin(2*PI*523.25*t)*exp(-3*t)+0.32*sin(2*PI*659.25*(t-0.14))*exp(-3*(t-0.14))*gt(t\\,0.14)+0.34*sin(2*PI*783.99*(t-0.28))*exp(-2.2*(t-0.28))*gt(t\\,0.28)+0.1*sin(2*PI*1046.5*(t-0.28))*exp(-2.5*(t-0.28))*gt(t\\,0.28)', 1.8)],
    '[0]aecho=0.6:0.5:60:0.25,afade=t=out:st=1.3:d=0.5[o]']
};
for (const [name, [inputs, graph]] of Object.entries(SFX)) {
  const out = path.join(OUT, name + '.mp3');
  const raw = out.replace(/\.mp3$/, '.wav');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', graph, '-map', '[o]', '-ac', '1', '-ar', '48000', raw]);
  /* normalisasi: puncak setiap file -3 dBFS, supaya penguatan di sfx.json bermakna sama untuk semua efek */
  const vd = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString();
  const peak = Number((vd.match(/max_volume: (-?[\d.]+) dB/) || [, 0])[1]);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-af', `volume=${(-3 - peak).toFixed(2)}dB`, '-c:a', 'libmp3lame', '-b:a', '128k', out]);
  fs.unlinkSync(raw);
  const d = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim();
  console.log(`✓ ${name}.mp3  ${Number(d).toFixed(2)} s`);
}

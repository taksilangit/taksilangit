#!/bin/sh
# Render video malam (butuh node+playwright, ffmpeg). Jalankan di folder malamNN.
# 4 proses paralel -> part0..3.mp4, lalu gabung dan tambah audio (sfx.wav: musik latar dan efek suara, dibuat terpisah).
for i in 0 1 2 3; do node render.js $i & done; wait
printf "file part0.mp4\nfile part1.mp4\nfile part2.mp4\nfile part3.mp4\n" > l.txt
ffmpeg -y -f concat -i l.txt -c copy v.tmp.mp4
ffmpeg -y -i v.tmp.mp4 -i sfx.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest malam.mp4

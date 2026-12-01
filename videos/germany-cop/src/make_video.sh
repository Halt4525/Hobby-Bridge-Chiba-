#!/bin/bash
# 映像を3つの区間に分けて並列に書き出し、連結して音声を重ねる
#   ./make_video.sh 出力.mp4 [--nosubs]
set -e
cd "$(dirname "$0")"
OUT=$(realpath -m "$1"); shift || true
EXTRA="$@"
mkdir -p build
DUR=$(node -e "global.window={};eval(require('fs').readFileSync('timeline.js','utf8'));console.log(window.TL.dur)")
A=$(python3 -c "print(round($DUR/3*30)/30)"); B=$(python3 -c "print(round($DUR*2/3*30)/30)")
node render.js build/part1.mp4 --from 0 --to $A $EXTRA &
node render.js build/part2.mp4 --from $A --to $B $EXTRA &
node render.js build/part3.mp4 --from $B --to $DUR $EXTRA &
wait
printf "file 'part1.mp4'\nfile 'part2.mp4'\nfile 'part3.mp4'\n" > build/parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i build/parts.txt -i build/audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"

#!/bin/bash
# 映像を4つの区間に分けて並列に書き出し、連結する（音声なし）
#   ./make_video.sh 出力.mp4 [--nosubs]
set -e
cd "$(dirname "$0")"
OUT=$(realpath -m "$1"); shift || true
EXTRA="$@"
mkdir -p build
node build_timeline.mjs > /dev/null
DUR=$(node -e "global.window={};eval(require('fs').readFileSync('timeline.js','utf8'));console.log(window.TL.dur)")
N=4
CUTS=$(python3 -c "d=$DUR; print(' '.join(str(round(d*i/$N*30)/30) for i in range($N+1)))")
read -a C <<< "$CUTS"
: > build/parts.txt
for i in $(seq 0 $((N-1))); do
  node render.js build/part$i.mp4 --from ${C[$i]} --to ${C[$((i+1))]} $EXTRA &
  echo "file 'part$i.mp4'" >> build/parts.txt
done
wait
ffmpeg -y -loglevel error -f concat -safe 0 -i build/parts.txt -c:v copy -an -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"

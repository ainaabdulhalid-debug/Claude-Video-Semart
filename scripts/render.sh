#!/bin/bash
# Usage: scripts/render.sh [composition] [output name]
# Renders the video, then a second version without the music bed (for adding a trending sound in-app).
set -e; cd "$(dirname "$0")/.."; mkdir -p out
ID=${1:-Reel}; N=${2:-besemart-cohort2-onboarding}; T=out/tmp-$ID
npx remotion bundle --out-dir=$T/bundle
npx remotion render $T/bundle $ID $T/raw.mp4 --crf=18 --concurrency=4
npx remotion render $T/bundle $ID $T/nomusic.wav --codec=wav --props='{"music":false,"showSafeZone":false}'
LN="acompressor=threshold=-20dB:ratio=3:attack=8:release=150:makeup=2,alimiter=limit=0.7:level=false,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=192000,alimiter=limit=0.8:level=false"
ffmpeg -v error -y -i $T/raw.mp4 -c:v copy -af "$LN" -ar 48000 -c:a aac -b:a 256k -movflags +faststart out/$N.mp4
ffmpeg -v error -y -i $T/raw.mp4 -i $T/nomusic.wav -map 0:v -map 1:a -c:v copy -af "$LN" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart out/$N-tanpa-muzik.mp4
rm -r $T; echo RENDER_OK

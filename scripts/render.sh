#!/bin/bash
# Renders the reel, then a second version without the music bed (for adding a trending sound in-app).
set -e; cd "$(dirname "$0")/.."; mkdir -p out
N=besemart-cohort2-onboarding
npx remotion bundle --out-dir=out/bundle
npx remotion render out/bundle Reel out/raw.mp4 --crf=18 --concurrency=4 &
npx remotion render out/bundle Reel out/nomusic.wav --codec=wav --props='{"music":false,"showSafeZone":false}'
wait
LN="acompressor=threshold=-20dB:ratio=3:attack=8:release=150:makeup=2,alimiter=limit=0.7:level=false,loudnorm=I=-14:TP=-1.5:LRA=11"
ffmpeg -v error -y -i out/raw.mp4 -c:v copy -af "$LN" -ar 48000 -c:a aac -b:a 256k -movflags +faststart out/$N.mp4
ffmpeg -v error -y -i out/raw.mp4 -i out/nomusic.wav -map 0:v -map 1:a -c:v copy -af "$LN" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart out/$N-tanpa-muzik.mp4
rm -r out/bundle out/raw.mp4 out/nomusic.wav; echo RENDER_OK

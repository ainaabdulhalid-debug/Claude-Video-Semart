#!/bin/bash
# Usage: scripts/cut_clips.sh <folder with IMG_xxxx.MOV>
# name src start dur zoom cx cy  (crop is taken from the 4K original)
RAW="$1"; cd "$(dirname "$0")/.."; mkdir -p public/clips
cat <<L | xargs -P4 -L1 bash -c '
W=$(python3 -c "print(int(2160/$5)//2*2)"); H=$(python3 -c "print(int(3840/$5)//2*2)")
X=$(python3 -c "print(int(min(max($6*2160-$W/2,0),2160-$W)))"); Y=$(python3 -c "print(int(min(max($7*3840-$H/2,0),3840-$H)))")
ffmpeg -v error -y -ss $3 -t $4 -i "$0/IMG_$2.MOV" -map 0:v:0 -map 0:a:0 -vf "crop=$W:$H:$X:$Y,scale=1080:1920:flags=lanczos,fps=30,eq=contrast=1.06:saturation=1.12:brightness=0.01" -c:v libx264 -preset fast -threads 2 -crf 16 -g 15 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 "public/clips/$1.mp4"' "$RAW"
hook 9699 1.0 6.0 1.15 .43 .50
cheer 9700 3.0 2.8 1.35 .60 .52
title 9698 0.3 2.4 1.15 .50 .52
s1a 9683 0.0 1.4 1.0 .5 .5
s1b 9684 1.5 2.2 1.1 .5 .55
s2a 9685 2.6 1.8 1.8 .60 .47
s2b 9696 5.6 1.8 1.25 .5 .55
s3a 9688 1.0 1.8 1.15 .5 .5
s3b 9687 4.2 1.8 1.15 .5 .55
s4a 9695 4.6 1.8 1.05 .5 .5
s4b 9683 5.05 1.8 1.12 .55 .47
m1 9697 0.0 1.3 1.2 .55 .55
m2 9689 6.8 1.3 1.15 .5 .5
m3 9693 10.6 1.3 1.15 .45 .4
m4 9686 1.6 1.3 1.15 .5 .5
done 9699 5.2 3.8 1.3 .62 .52
end 9700 4.6 3.9 1.3 .60 .52
L

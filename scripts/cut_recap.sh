#!/bin/bash
# Usage: scripts/cut_recap.sh <folder with the recap clips and photos>
# Clips: name file start dur zoom cx cy speed. Crops also keep sponsor banners out of frame.
RAW="$(cd "$1" && pwd)"; cd "$(dirname "$0")/.."; mkdir -p public/clips
set -e
cat <<L | xargs -P2 -L1 bash -c '
F="$0/$2"; IFS=, read W H _ < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$F"); if [ $W -gt $H ]; then T=$W; W=$H; H=$T; fi
CW=$(python3 -c "print(int($W/$5)//2*2)"); CH=$(python3 -c "print(int($H/$5)//2*2)")
X=$(python3 -c "print(int(min(max($6*$W-$CW/2,0),$W-$CW)))"); Y=$(python3 -c "print(int(min(max($7*$H-$CH/2,0),$H-$CH)))")
ffmpeg -v error -y -ss $3 -t $4 -i "$F" -map 0:v:0 -map 0:a:0? -vf "crop=$CW:$CH:$X:$Y,setpts=PTS/$8,scale=1080:1920:flags=lanczos,fps=30,eq=contrast=1.06:saturation=1.12:brightness=0.02" -af "atempo=$8" -c:v libx264 -preset fast -threads 2 -crf 16 -g 15 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 "public/clips/$1.mp4"' "$RAW"
r_apr1 IMG_2403.MOV 0 3.0 1.5 .333 .52 1
r_apr2 IMG_2459.MOV 0.4 1.3 1.05 .5 .5 1
r_mei1 IMG_3878.MOV 0.8 1.3 1.1 .55 .5 1
r_mei2 IMG_3956.MOV 0 1.8 1.1 .55 .55 1
r_wsa ECA32AF1-500C-4481-944C-B495F906BDB1.mov 1.05 2.84 1.1 .45 .45 0.7
r_sep IMG_7877.MOV 0.5 1.8 1.25 .45 .6 1
r_seed IMG_9410.MOV 0 1.05 1.35 .42 .5 0.5
L
python3 - "$RAW" <<'P'
import sys,glob
from PIL import Image,ImageOps,ImageEnhance
# name: (file, centre x, top y, width fraction, aspect, brightness)
A=960/860
for n,(f,cx,y,w,a,b) in {
 'feb1':('DSC05691',.57,0,.744,A,1.08),'feb2':('DSC05695',.628,0,.744,A,1.08),'feb3':('IMG_1062',.56,.13,.80,1000/560,1.1),
 'apr':('DSC06313',.5,0,.744,A,1.2),'sep1':('IMG_8697',.45,0,.837,A,1.08),'sep2':('IMG_8739',.4,.30,.80,A,1.05),
 'okt1':('DSC08116',.5,0,.744,A,1.1),'okt2':('DSC08132',.42,0,.744,A,1.12),'okt3':('DSC08148',.628,0,.744,A,1.15),
 'c2a':('DSC08204',.55,0,.678,A,1.1),'c2b':('DSC08225',.6,0,.78,A,1.12),'c2c':('*photo_0023',.5,.38,1,A,1.03),
 'm1':('DSC08276',.5,.08,1,A,1.1),'m2':('DSC06384',.4,0,.744,A,1.2),'m3':('DSC08218',.6,0,.79,A,1.08),
 'm4':('DSC06500',.55,0,.744,A,1.35),'m5':('DSC08342',.66,0,.678,A,1.12),'group':('DSC08232',.57,.2,.82,800/470,1.2)}.items():
    im=ImageOps.exif_transpose(Image.open(glob.glob(f'{sys.argv[1]}/{f}*.*')[0])).convert('RGB');W,H=im.size
    cw=w*W;ch=cw/a
    if ch>H: ch=H;cw=ch*a
    x=min(max(cx*W-cw/2,0),W-cw);t=min(max(y*H,0),H-ch)
    im=im.crop((int(x),int(t),int(x+cw),int(t+ch))).resize((1300,round(1300/a)),Image.LANCZOS)
    ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(b)).enhance(1.1).save(f'public/clips/p_{n}.jpg',quality=92)
P
python3 scripts/hide_whiteboard.py public/clips/r_apr1.mp4
echo CUT_OK

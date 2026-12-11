#!/usr/bin/env bash
# Edit of the raw studio screen recording → public/assets/video/walkthrough.{mp4,webm,jpg}
# Usage: scripts/cut-footage.sh [raw.mp4]    (default: assets-source/crown-studio-walkthrough.mp4)
# Raw: 590×1280 portrait (stored rotated; ffmpeg autorotates), 75.5 s, with audio. The whole recording is used, start to end.
# Only the dead black status/gesture bars are cropped (picture area 590×1206); no content is cropped.
# Edit decision list (raw seconds → speed → cut seconds). Keep `walkthroughCaptions` in src/config.ts in step with the CUT times.
#   0.0 –  6.0   1.0x   profile + social links            → cut  0.00 –  6.00
#   6.0 – 10.5   3.0x   About text (skimmed)              → cut  6.00 –  7.50
#  10.5 – 21.0   2.0x   selected work cards               → cut  7.50 – 12.75
#  21.0 – 40.0   2.5x   photography gallery scroll        → cut 12.75 – 20.35
#  40.0 – 51.8   1.25x  services, contact, location map   → cut 20.35 – 29.79
#  51.8 – 61.0   4.0x   transition + scroll back to contact → cut 29.79 – 32.09
#  61.0 – 75.5   1.4x   Save Contact, "File downloaded", Import contacts → cut 32.09 – 42.45
set -euo pipefail
RAW="${1:-$(dirname "$0")/../assets-source/crown-studio-walkthrough.mp4}"
V="$(cd "$(dirname "$0")/.." && pwd)/public/assets/video"; mkdir -p "$V"
FC="[0:v]crop=590:1206:0:38,split=7[a][b][c][d][e][f][g];
[a]trim=0:6,setpts=PTS-STARTPTS[s1];
[b]trim=6:10.5,setpts=(PTS-STARTPTS)/3[s2];
[c]trim=10.5:21,setpts=(PTS-STARTPTS)/2[s3];
[d]trim=21:40,setpts=(PTS-STARTPTS)/2.5[s4];
[e]trim=40:51.8,setpts=(PTS-STARTPTS)/1.25[s5];
[f]trim=51.8:61,setpts=(PTS-STARTPTS)/4[s6];
[g]trim=61,setpts=(PTS-STARTPTS)/1.4[s7];
[s1][s2][s3][s4][s5][s6][s7]concat=n=7:v=1:a=0,fps=30[v]"
ffmpeg -y -v error -i "$RAW" -filter_complex "$FC" -map "[v]" -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -movflags +faststart "$V/walkthrough.mp4"
ffmpeg -y -v error -i "$RAW" -filter_complex "$FC" -map "[v]" -c:v libvpx-vp9 -crf 33 -b:v 0 -row-mt 1 "$V/walkthrough.webm"
ffmpeg -y -v error -ss 0.4 -i "$RAW" -frames:v 1 -vf "crop=590:1206:0:38" -q:v 3 "$V/walkthrough.jpg"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$V/walkthrough.mp4" | xargs -I{} echo "walkthrough cut length: {} s"

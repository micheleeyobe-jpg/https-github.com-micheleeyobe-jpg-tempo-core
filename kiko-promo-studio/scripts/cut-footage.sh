#!/usr/bin/env bash
# Edit of the raw studio screen recording → public/assets/video/walkthrough.{mp4,webm,jpg}
# Usage: scripts/cut-footage.sh [raw.mp4]    (default: assets-source/crown-studio-walkthrough.mp4)
# The raw file is 590×1280 portrait (picture area 590×1206: black status/gesture bars cropped) (stored rotated, autorotated by ffmpeg), 75 s, with audio.
# Edit decision list (raw seconds → speed). Keep `captions` in src/config.ts in step with the CUT times below.
#   0.0 –  6.0   1.0x   profile + social links          → cut  0.00 –  6.00
#   6.0 – 10.5   3.0x   About text (skimmed)            → cut  6.00 –  7.50
#  10.5 – 21.0   1.25x  selected work cards             → cut  7.50 – 15.90
#  21.0 – 40.0   1.5x   photography gallery scroll      → cut 15.90 – 28.57
#  40.0 – 50.8   1.0x   services, contact, location map → cut 28.57 – 39.37
# Dropped: everything after 50.8 s (Android "Import contacts" dialogs).
set -euo pipefail
RAW="${1:-$(dirname "$0")/../assets-source/crown-studio-walkthrough.mp4}"
V="$(cd "$(dirname "$0")/.." && pwd)/public/assets/video"; mkdir -p "$V"
FC="[0:v]crop=590:1206:0:38,split=5[a][b][c][d][e];
[a]trim=0:6,setpts=PTS-STARTPTS[s1];
[b]trim=6:10.5,setpts=(PTS-STARTPTS)/3[s2];
[c]trim=10.5:21,setpts=(PTS-STARTPTS)/1.25[s3];
[d]trim=21:40,setpts=(PTS-STARTPTS)/1.5[s4];
[e]trim=40:50.8,setpts=PTS-STARTPTS[s5];
[s1][s2][s3][s4][s5]concat=n=5:v=1:a=0,fps=30[v]"
ffmpeg -y -v error -i "$RAW" -filter_complex "$FC" -map "[v]" -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -movflags +faststart "$V/walkthrough.mp4"
ffmpeg -y -v error -i "$RAW" -filter_complex "$FC" -map "[v]" -c:v libvpx-vp9 -crf 33 -b:v 0 -row-mt 1 "$V/walkthrough.webm"
ffmpeg -y -v error -ss 0.4 -i "$RAW" -frames:v 1 -vf "crop=590:1206:0:38" -q:v 3 "$V/walkthrough.jpg"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$V/walkthrough.mp4" | xargs -I{} echo "walkthrough cut length: {} s"

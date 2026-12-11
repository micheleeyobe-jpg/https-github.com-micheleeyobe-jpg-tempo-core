#!/usr/bin/env bash
# Editorial cut of the raw studio screen recording into the assets used by the promo.
# Usage: scripts/cut-footage.sh [raw.mp4]      (default: assets-source/crown-studio-recording.mp4)
# The raw file is 720×1560 portrait (stored rotated). Status bar and floating nav are cropped away; nothing is drawn or simulated.
# Edit the CUTS below when the footage changes (timestamps in seconds of the raw file, crop = w:h:x:y in source pixels).
set -euo pipefail
RAW="${1:-$(dirname "$0")/../assets-source/crown-studio-recording.mp4}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; V="$ROOT/public/assets/video"; S="$ROOT/public/assets/shots"
mkdir -p "$V" "$S"

still() { # name time crop
  ffmpeg -y -v error -ss "$2" -i "$RAW" -frames:v 1 -vf "crop=$3" -q:v 2 "$S/$1.jpg"; echo "still  $1  @${2}s"
}
still profile   1.0   720:894:0:66     # banner, logo, name, role, Save Contact / Share
still work     29.0   676:600:22:100   # "Selected work" card: photo + title
still services 90.8   676:350:22:190   # "What I do" chips
still contact  93.5   676:710:22:90    # contact rows + Save Contact / Share
still location 98.5   672:700:24:70    # map with the studio pin

# Photography gallery scroll (the strongest moving footage): 14 s, muted, nav + status bar cropped.
ffmpeg -y -v error -ss 74.5 -t 14 -i "$RAW" -an -vf "crop=720:1250:0:120,fps=30" -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart "$V/gallery.mp4"
ffmpeg -y -v error -ss 74.5 -t 14 -i "$RAW" -an -vf "crop=720:1250:0:120,fps=30" -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 "$V/gallery.webm"
ffmpeg -y -v error -ss 74.5 -i "$RAW" -frames:v 1 -vf "crop=720:1250:0:120" -q:v 3 "$V/gallery.jpg"
echo "video  gallery  74.5s→88.5s"

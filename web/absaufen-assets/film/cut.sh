#!/bin/bash
# Joins the recorded scenes (see record.mjs) into the film. The order and lengths must match SCENES in client/ui/Film.tsx.
set -e
in="$1"; out="$(cd "$(dirname "$0")/../.." && pwd)/public/absaufen/film"; mkdir -p "$out"; list="$in/list.txt"; : > "$list"
for s in sea office boat hall table water job bell shop end; do for f in "$in/$s"/*.jpg; do echo "file '$f'" >> "$list"; echo "duration 0.0416667" >> "$list"; done; done
ffmpeg -loglevel error -y -r 24 -f concat -safe 0 -i "$list" -vf "fps=24,hqdn3d=2:2:4:4,scale=1280:720:out_range=tv,format=yuv420p" -frames:v 1380 -c:v libx264 -preset slow -crf 31 -g 48 -force_key_frames "0,6,12.5,18,22,28,34,39.5,44.5,50.5" -profile:v high -movflags +faststart -an "$out/story.mp4"
ffmpeg -loglevel error -y -i "$in/sea/0080.jpg" -q:v 5 "$out/poster.jpg"

#!/bin/bash
# Joins the recorded scenes (see record.mjs) into the film. The order and lengths must match SCENES in client/ui/Film.tsx.
set -e
in="$1"; out="$(cd "$(dirname "$0")/../.." && pwd)/public/absaufen/film"; mkdir -p "$out"; list="$in/list.txt"; : > "$list"
for s in sea office boat hall table water job bell shop end; do for f in "$in/$s"/*.jpg; do echo "file '$f'" >> "$list"; echo "duration 0.0166667" >> "$list"; done; done
ffmpeg -loglevel error -y -r 60 -f concat -safe 0 -i "$list" -vf "fps=60,hqdn3d=2:2:4:4,scale=1280:720:out_range=tv,format=yuv420p" -frames:v 3780 -c:v libx264 -preset slow -crf 30 -g 120 -force_key_frames "0,6.5,13,18.5,24,30,36.5,42,48.5,55" -profile:v high -movflags +faststart -an "$out/story.mp4"
ffmpeg -loglevel error -y -i "$in/sea/0200.jpg" -q:v 5 "$out/poster.jpg"

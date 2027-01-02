#!/usr/bin/env bash
# Rebuilds every model: Blender scripts → GLB → quantised GLB in absaufen-assets/models → packed files in public/absaufen/models.
# ONLY="rooms" rebuilds a single group. Optional argument: a folder for contact-sheet renders (three angles per model).
set -euo pipefail
cd "$(dirname "$0")/blender"
OUT="$(cd .. && pwd)/models"
node ../park-data.mjs  # the rides stand where the game moves them
for f in ${ONLY:-character clothes props tables rooms tables2 harbour items ship park inside sport wood lands arcade}; do
  blender -b -noaudio -P "$f.py" -- ${1:+"$1"} 2>&1 | grep -E "EXPORT|OVER|Error|Traceback" || true
  npx --yes @gltf-transform/cli@4.5.1 weld "$OUT/$f.glb" "$OUT/$f.glb" >/dev/null
  npx --yes @gltf-transform/cli@4.5.1 quantize "$OUT/$f.glb" "$OUT/$f.glb" --quantize-color 8 --quantize-normal 8 --quantize-position 14 >/dev/null
done
node ../pack.mjs

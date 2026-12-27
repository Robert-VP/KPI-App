#!/usr/bin/env bash
# bash scripts/weihnachtskarte_tga.sh [formate …] — Weihnachtskarten-Reel (templates/weihnachtskarte-tga), 60 fps, 19 s.
#   Standard: 1080x1920 (Instagram/Facebook) und 1080x1350 (LinkedIn) → out/weihnachtskarte_tga_<instagram|linkedin>_<format>.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
FORMATE="${*:-1080x1920 1080x1350}"; T=templates/weihnachtskarte-tga
DUR=$(node --input-type=module -e "import { DUR } from './$T/timeline.mjs'; console.log(DUR)")
node scripts/music_weihnachtskarte.mjs --timeline $T/timeline.mjs --out out/music_weihnachtskarte.wav
for f in $FORMATE; do W=${f%x*}; H=${f#*x}; KAN=instagram; [ "$H" = 1350 ] && KAN=linkedin
  ( node render.mjs --fps 60 --sub 4 --dur $DUR --w $W --h $H --page $T/index.html --out out/weihnachtskarte_tga_${f}_silent.mp4 | grep -E "done|error" || true
    bash scripts/mix.sh out/weihnachtskarte_tga_${f}_silent.mp4 out/music_weihnachtskarte.wav out/weihnachtskarte_tga_${KAN}_$f.mp4 ) &
done
wait

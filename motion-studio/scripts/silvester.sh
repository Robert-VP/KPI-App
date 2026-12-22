#!/usr/bin/env bash
# bash scripts/silvester.sh [formate …] — Silvester-Reel „Drei Raketen für 2027“ (templates/silvester), 60 fps, 34 s.
#   Standard: 1080x1920 (Instagram) und 1080x1350 (LinkedIn) → out/silvester_raketen_<instagram|linkedin>_<format>.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
FORMATE="${*:-1080x1920 1080x1350}"; T=templates/silvester
DUR=$(node --input-type=module -e "import { DUR } from './$T/timeline.mjs'; console.log(DUR)")
node scripts/music_silvester.mjs --timeline $T/timeline.mjs --out out/music_silvester.wav
for f in $FORMATE; do W=${f%x*}; H=${f#*x}; KAN=instagram; [ "$H" = 1350 ] && KAN=linkedin
  ( node render.mjs --fps 60 --sub 4 --dur $DUR --w $W --h $H --page $T/index.html --out out/silvester_${f}_silent.mp4 | grep -E "done|error" || true
    bash scripts/mix.sh out/silvester_${f}_silent.mp4 out/music_silvester.wav out/silvester_raketen_${KAN}_$f.mp4 ) &
done
wait

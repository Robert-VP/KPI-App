#!/usr/bin/env bash
# bash scripts/next_big_thing.sh [formate …] — „The Next Big Thing“-Trailer (templates/next-big-thing), 60 fps, 29,5 s.
#   Standard: 1080x1920 (Instagram/Facebook) und 1080x1350 (LinkedIn) → out/next_big_thing_<instagram|linkedin>_<format>.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
FORMATE="${*:-1080x1920 1080x1350}"; T=templates/next-big-thing
DUR=$(node --input-type=module -e "import { DUR } from './$T/timeline.mjs'; console.log(DUR)")
node scripts/music_nbt.mjs --timeline $T/timeline.mjs --out out/music_nbt.wav
for f in $FORMATE; do W=${f%x*}; H=${f#*x}; KAN=instagram; [ "$H" = 1350 ] && KAN=linkedin
  ( node render.mjs --fps 60 --sub 4 --dur $DUR --w $W --h $H --page $T/index.html --out out/next_big_thing_${f}_silent.mp4 | grep -E "done|error" || true
    MIX_PRE=anull bash scripts/mix.sh out/next_big_thing_${f}_silent.mp4 out/music_nbt.wav out/next_big_thing_${KAN}_$f.mp4 ) &
done
wait

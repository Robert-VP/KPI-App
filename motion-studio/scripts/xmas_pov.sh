#!/usr/bin/env bash
# bash scripts/xmas_pov.sh [teil 1|2] [formate …] — POV-Reel „Du bist der Weihnachtsmann und Voß & Partner ruft an“ (templates/xmas-pov), 60 fps.
#   Teil 1: 24 s · Teil 2: 28 s mit Osterhasen-Schluss. Formate z. B. 1080x1920 (Instagram) 1080x1350 (LinkedIn), Standard 1080x1920.
#   → out/weihnachten_pov[_teil2]_<instagram|linkedin>_<format>.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
TEIL="${1:-1}"; shift || true; FORMATE="${*:-1080x1920}"
T=templates/xmas-pov; TL=$T/timeline.mjs; SUF=""; [ "$TEIL" = 2 ] && { TL=$T/timeline2.mjs; SUF="_teil2"; }
DUR=$(node --input-type=module -e "import { DUR } from './$TL'; console.log(DUR)")
node scripts/music_xmas_trap.mjs --timeline $TL --out out/music_xmas_pov$SUF.wav
for f in $FORMATE; do W=${f%x*}; H=${f#*x}; KAN=instagram; [ "$H" = 1350 ] && KAN=linkedin
  ( node render.mjs --fps 60 --sub 4 --dur $DUR --w $W --h $H --page $T/index.html --query "?teil=$TEIL" --out out/xmas_pov${SUF}_${f}_silent.mp4 | grep -E "done|error" || true
    bash scripts/mix.sh out/xmas_pov${SUF}_${f}_silent.mp4 out/music_xmas_pov$SUF.wav out/weihnachten_pov${SUF}_${KAN}_$f.mp4 ) &
done
wait

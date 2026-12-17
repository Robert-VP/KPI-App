#!/usr/bin/env bash
# bash scripts/direktansprache.sh — Kundenvideo „Echte Direktansprache“ (templates/direktansprache), 16:9 und 4:5, 60 fps,
# Melodic Techno wie im Imagefilm (scripts/music_imagefilm.mjs --style techno) → out/direktansprache_kunden_16x9.mp4, _4x5_linkedin.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
T=templates/direktansprache
read DUR SEC < <(node --input-type=module -e "import * as m from './$T/timeline.mjs'; import { writeFileSync } from 'node:fs'; writeFileSync('$T/cues.json', JSON.stringify(m.CUES, null, 1)); console.log(m.DUR, m.SECTIONS);")
node scripts/music_imagefilm.mjs --style techno --dur $DUR --sections "$SEC" --cues $T/cues.json --out out/music_direktansprache.wav
for p in "1920x1080:16x9" "1080x1350:4x5_linkedin"; do f=${p%%:*}; n=${p#*:}; W=${f%x*}; H=${f#*x}
  ( node render.mjs --fps 60 --sub 4 --dur $DUR --w $W --h $H --page $T/index.html --out out/direktansprache_${f}_silent.mp4 | grep -E "done|error" || true
    bash scripts/mix.sh out/direktansprache_${f}_silent.mp4 out/music_direktansprache.wav out/direktansprache_kunden_$n.mp4 ) &
done
wait
echo "fertig: out/direktansprache_kunden_16x9.mp4, out/direktansprache_kunden_4x5_linkedin.mp4"

#!/usr/bin/env bash
# bash scripts/weihnachten.sh — Weihnachtsvideo im Stellenanzeigen-Look: „Weihnachtsmann (m/w/d)“ → BESETZT → Dreiecke werden zum Baum → Gruß.
# Musik: Jingle Bells (gemeinfrei) neu arrangiert. → out/weihnachten_voss_partner_1080x1920.mp4 und _1080x1350.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
T=templates/weihnachten
node scripts/music_jinglebells.mjs --out out/music_weihnachten.wav
for f in 1080x1920 1080x1350; do W=${f%x*}; H=${f#*x}
  ( node render.mjs --fps 60 --sub 4 --dur 27 --w $W --h $H --page $T/index.html --out out/weihnachten_${f}_silent.mp4 | grep -E "done|error" || true
    bash scripts/mix.sh out/weihnachten_${f}_silent.mp4 out/music_weihnachten.wav out/weihnachten_voss_partner_$f.mp4 ) &
done
wait
echo "fertig: out/weihnachten_voss_partner_1080x1920.mp4, out/weihnachten_voss_partner_1080x1350.mp4"

#!/usr/bin/env bash
# bash scripts/xmas_pov.sh — Instagram-Reel „POV: Du bist der Weihnachtsmann und Voß & Partner ruft an“ (templates/xmas-pov), 9:16, 60 fps,
# Musik: Klingelton + Jingle-Bells-Trap-Remix (scripts/music_xmas_trap.mjs) → out/weihnachten_pov_instagram_1080x1920.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
T=templates/xmas-pov
node scripts/music_xmas_trap.mjs --timeline $T/timeline.mjs --out out/music_xmas_pov.wav
node render.mjs --fps 60 --sub 4 --dur 24 --w 1080 --h 1920 --page $T/index.html --out out/xmas_pov_silent.mp4 | grep -E "done|error" || true
bash scripts/mix.sh out/xmas_pov_silent.mp4 out/music_xmas_pov.wav out/weihnachten_pov_instagram_1080x1920.mp4
echo "fertig: out/weihnachten_pov_instagram_1080x1920.mp4"

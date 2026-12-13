#!/usr/bin/env bash
# Render a 15 s teaser from its cut list data/teaser-<name>.json to out/teaser-<name>.raw.mp4 (resumable: frames already
# in out/teaser-<name>/ are kept). Then: EDIT=teaser-<name> studio/studio.sh finish <slug> for the -14 LUFS masters.
# usage: tools/teaser.sh <name> [workers]          tools/teaser.sh <name> stills 1 6.5 13   (teaser seconds; look first)
set -euo pipefail
V="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; N="$1"; shift
PY="$V/../../.tools/venv/bin/python"; [ -x "$PY" ] || PY=python3
if [ "${1:-}" = stills ]; then shift; node "$V/tools/teaser.js" "$N" stills "$@"; exit; fi
K="${1:-4}"; D="$V/out/teaser-$N"; mkdir -p "$D"
for k in $(seq 0 $((K - 1))); do node "$V/tools/teaser.js" "$N" frames "$k" "$K" > "$D/log$k.txt" 2>&1 & done
wait
grep -h "\[err\]" "$D"/log*.txt && exit 1 || true
read -r XF NS < <("$PY" -c "import json,sys; c=json.load(open(sys.argv[1])); print(c['xf'], len(c['shots']))" "$V/data/teaser-$N.json")
ins=(); for i in $(seq 0 $((NS - 1))); do
  ffmpeg -loglevel error -y -framerate 30 -i "$D/s$i/f%04d.jpg" -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p "$D/s$i.mp4"
  ins+=(-i "$D/s$i.mp4")
done
# dissolve chain: join k starts xf before the end of everything so far
f=""; prev="0:v"; off=0
for i in $(seq 1 $((NS - 1))); do
  len="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/s$((i - 1)).mp4")"
  off="$("$PY" -c "print(round($off + $len - $XF, 4))")"
  f+="[$prev][$i:v]xfade=transition=fade:duration=$XF:offset=$off[v$i];"; prev="v$i"
  off="$("$PY" -c "print(round($off, 4))")"
done
(cd "$V" && "$PY" tools/teaser_audio.py "$N")
if [ "$NS" -gt 1 ]; then
  ffmpeg -loglevel error -y "${ins[@]}" -i "$D/sound.wav" -filter_complex "${f%;}" -map "[$prev]" -map "$NS:a" \
    -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p -c:a aac -b:a 320k -shortest "$V/out/teaser-$N.raw.mp4"
else
  ffmpeg -loglevel error -y "${ins[@]}" -i "$D/sound.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest "$V/out/teaser-$N.raw.mp4"
fi
ffprobe -v error -show_entries format=duration -of csv=p=0 "$V/out/teaser-$N.raw.mp4"
echo "video: $V/out/teaser-$N.raw.mp4"

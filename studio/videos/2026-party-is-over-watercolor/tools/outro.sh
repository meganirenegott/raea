#!/usr/bin/env bash
# Render the 15 s outro (render/outro.js, kept clear for YouTube's end screen) and append it to the finished masters:
# out/<Title>-HQ.mp4 gains the outro (stream copy: the song is not re-encoded), then the share copy is remade from it.
# The outro's sound is a quiet sea under the last ring of the song, far below the song's loudness, so the master stays
# at -14 LUFS. Run after studio.sh finish. Resumable: frames already in out/outro/ are kept.
# usage: tools/outro.sh [workers]
set -euo pipefail
V="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; K="${1:-4}"; D="$V/out/outro"; mkdir -p "$D"
HQ="$(ls "$V"/out/*-HQ.mp4 | grep -v -- '-Teaser-' | head -1)"; SHARE="${HQ%-HQ.mp4}.mp4"
for k in $(seq 0 $((K - 1))); do node "$V/tools/outro.js" frames "$k" "$K" > "$D/log$k.txt" 2>&1 & done
wait
grep -h "\[err\]" "$D"/log*.txt && exit 1 || true
# the same encoder settings as studio.sh finish, so the two parts join without re-encoding the song
ffmpeg -loglevel error -y -framerate 30 -i "$D/f%04d.jpg" \
  -f lavfi -i "anoisesrc=color=brown:amplitude=0.6:seed=7:sample_rate=48000,lowpass=f=420,highpass=f=40,volume=-30dB,afade=t=in:d=3,afade=t=out:st=12:d=3,pan=stereo|c0=c0|c1=c0" \
  -t 15 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -ar 48000 -c:a aac -b:a 256k "$D/outro.mp4"
if [ ! -f "$HQ.no-outro.mp4" ]; then mv "$HQ" "$HQ.no-outro.mp4"; fi
printf "file '%s'\nfile '%s'\n" "$HQ.no-outro.mp4" "$D/outro.mp4" > "$D/join.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$D/join.txt" -c copy -movflags +faststart "$HQ"
ffmpeg -loglevel error -y -i "$HQ" -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -c:a copy -movflags +faststart "$SHARE"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$HQ"
ffmpeg -nostats -i "$HQ" -vn -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
echo "master: $HQ (the version without the outro is kept beside it as .no-outro.mp4 until you delete it)"

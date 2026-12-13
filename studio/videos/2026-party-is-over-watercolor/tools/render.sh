#!/usr/bin/env bash
# Render this video to out/raw.mp4: 4 headless-Chromium workers render 300-frame chunks (resumable: finished
# chunks in out/chunks are skipped), then the chunks are joined and the song is muxed in.
# usage: videos/2026-party-is-over-watercolor/tools/render.sh [workers]
set -euo pipefail
V="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; K="${1:-4}"
mkdir -p "$V/out/chunks"
for k in $(seq 0 $((K - 1))); do node "$V/tools/render.js" "$k" "$K" > "$V/out/log$k.txt" 2>&1 & done
wait
for f in "$V"/out/chunks/c[0-9][0-9][0-9].mp4; do echo "file '$f'"; done > "$V/out/chunks.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$V/out/chunks.txt" -i "$V/media/song.mp3" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest "$V/out/raw.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$V/out/raw.mp4"

#!/usr/bin/env bash
# Assemble rendered frames + the original recording into the delivery files.
#   ./assemble.sh [frames_dir] [basename]
set -euo pipefail
cd "$(dirname "$0")"
FR="${1:-out/frames}"; NAME="${2:-The-World-Beyond-the-Table}"; SONG="audio/The_Ball_at_Rest.m4a"; OUT=out/release; mkdir -p "$OUT"
n=$(ls "$FR"/f*.png | wc -l); [ "$n" -eq 3581 ] || { echo "expected 3581 frames, found $n"; exit 1; }
COLOR=(-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv)
VF="scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p"
# YouTube upload: H.264 High, 4:2:0, Rec.709, fast start, AAC-LC 48 kHz stereo
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$FR/f%05d.png" -i "$SONG" -map 0:v -map 1:a:0 -vf "$VF" \
  -c:v libx264 -profile:v high -preset slow -crf 14 -bf 2 -g 12 -pix_fmt yuv420p "${COLOR[@]}" \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart -t 149.208333 "$OUT/$NAME.mp4"
# archival master: near-lossless H.264 4:4:4 10-bit would not play everywhere; use visually lossless 4:2:0 CRF 6 + PCM audio in MOV
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$FR/f%05d.png" -i "$SONG" -map 0:v -map 1:a:0 -vf "$VF" \
  -c:v libx264 -profile:v high -preset slow -crf 6 -pix_fmt yuv420p "${COLOR[@]}" -c:a pcm_s24le -ar 48000 -ac 2 -t 149.208333 "$OUT/$NAME-master.mov"
# small review copy
ffmpeg -hide_banner -loglevel error -y -i "$OUT/$NAME.mp4" -vf scale=960:540 -c:v libx264 -preset medium -crf 23 -c:a aac -b:a 160k -movflags +faststart "$OUT/$NAME-preview-540p.mp4"
# music-free check copy is not needed (no added sound design: the mix IS the supplied recording)
for f in "$OUT/$NAME.mp4" "$OUT/$NAME-master.mov" "$OUT/$NAME-preview-540p.mp4"; do ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels,nb_frames -of compact "$f"; done

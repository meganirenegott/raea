#!/bin/bash
# Optional single-file private screening copy sized for the Drive connector.
set -euo pipefail
prefix=out/The-World-Beyond-the-Table-ChatGPT
ffmpeg -v error -xerror -nostdin -y -threads 3 -filter_threads 1 -i "$prefix-Master.mp4" -map 0:v:0 -map 0:a:0 -map_metadata -1 -c:v libx264 -preset veryfast -threads 6 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -g 48 -b:v 4620k -maxrate 4840k -bufsize 7800k -c:a copy -movflags +faststart "$prefix-Screening.mp4"
test "$(stat -c %s "$prefix-Screening.mp4")" -lt 104857600
OPENBLAS_NUM_THREADS=1 python verify.py "$prefix-Screening.mp4"

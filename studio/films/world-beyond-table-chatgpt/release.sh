#!/bin/bash
# Assemble once, stream-copy score for derivatives, then check the actual exports.
set -euo pipefail
prefix=out/The-World-Beyond-the-Table-ChatGPT
python assemble.py native
common=(-v error -xerror -y -nostdin -threads 3 -filter_threads 1 -i "$prefix-Master.mp4" -map 0:v:0 -map 0:a:0 -map_metadata -1 -c:v libx264 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -g 48 -c:a copy -movflags +faststart)
ffmpeg "${common[@]}" -vf 'scale=960:540:flags=lanczos' -crf 21 -preset veryfast -threads 2 "$prefix-Preview.mp4" &
preview=$!
ffmpeg "${common[@]}" -crf 16 -preset fast -threads 6 "$prefix.mp4" &
primary=$!
python verify.py "$prefix-Master.mp4" >work/test-master.txt &
mastertest=$!
wait "$preview"
python verify.py --preview "$prefix-Preview.mp4" >work/test-preview.txt &
previewtest=$!
wait "$primary"
python verify.py "$prefix.mp4" >work/test-upload.txt
wait "$previewtest"
wait "$mastertest"
cat work/test-{master,preview,upload}.txt

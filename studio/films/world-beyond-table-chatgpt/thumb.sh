#!/bin/bash
set -eu
dest=out/The-World-Beyond-the-Table-ChatGPT-V3-Thumbnail.png
ffmpeg -threads 1 -filter_threads 1 -v error -nostdin -y -i work/v3-native/0000-0120.mp4 -vf "select=eq(n\,4),scale=1440:810:flags=lanczos" -frames:v 1 -compression_level 9 "$dest"
ffprobe -v error -show_entries stream=width,height -of csv=p=0 "$dest"

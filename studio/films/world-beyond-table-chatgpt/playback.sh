set -eu
f=out/The-World-Beyond-the-Table-ChatGPT-V3.mp4
export SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy
for pos in 0 12.5 31 59.66 69 81 94 116 127 144.7; do
 ffplay -autoexit -v error -ss "$pos" -t 4.45 -sync audio -noborder -x 768 -y 432 "$f"
 echo "played from $pos"
done

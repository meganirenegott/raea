#!/usr/bin/env bash
# studio.sh: one command for every step of making a pixel-art music video with raea.
# Run from anywhere: studio/studio.sh <command> [video-slug] [args]. `studio.sh help` lists the steps.
set -euo pipefail

STUDIO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLS_DIR="$STUDIO/.tools"
RAEA_VERSION="${RAEA_VERSION:-0.1.17}"
RAEA_URL="https://github.com/shinyobjectz/raea/releases/download/v$RAEA_VERSION/raea-$RAEA_VERSION-linux-x86_64.tar.gz"
export STUDIO_MODELS="${STUDIO_MODELS:-$TOOLS_DIR/models}"
DRIVE_ROOT="${DRIVE_ROOT:-AI Music Videos}"
PY="$TOOLS_DIR/venv/bin/python"
[ -d "$TOOLS_DIR/raea/bin" ] && export PATH="$TOOLS_DIR/raea/bin:$PATH"

say() { printf '\033[1;35m== %s\033[0m\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }
vdir() { [ -n "${1:-}" ] || die "name a video: studio.sh $CMD <slug> (see studio.sh list)"; local d="$STUDIO/videos/$1"; [ -d "$d" ] || die "no video $1 in $STUDIO/videos"; echo "$d"; }
meta() { "$PY" -c "import json,sys; print(json.load(open(sys.argv[1]+'/video.json')).get(sys.argv[2]) or '')" "$1" "$2"; }
fname() { echo "$1" | sed -E 's/[^A-Za-z0-9]+/-/g; s/^-|-$//g'; }
# which edit (composition) of a video: edit.tsx by default; EDIT=teaser picks teaser.tsx, with its own raw file and outputs
ED="${EDIT:-edit}"; [ "$ED" = edit ] && RAW=raw.mp4 LOG=render.log SUF="" || RAW="$ED.raw.mp4" LOG="$ED.render.log" SUF="-$(fname "${ED^}")"

CMD="${1:-help}"; shift || true
case "$CMD" in

setup)  # everything a fresh Linux machine or cloud session needs; safe to re-run
  say "system packages (Vulkan on the CPU through Mesa, ffmpeg, fonts)"
  if command -v apt-get >/dev/null; then
    SUDO=""; [ "$(id -u)" = 0 ] || SUDO=sudo
    pk="mesa-vulkan-drivers libvulkan1 libfontconfig1 ffmpeg zip"  # ALSA is libasound2t64 from Ubuntu 24.04 and Debian 13, libasound2 before
    alsa() { apt-cache show libasound2t64 >/dev/null 2>&1 && echo libasound2t64 || echo libasound2; }
    $SUDO apt-get install -y -qq $pk "$(alsa)" >/dev/null 2>&1 ||
      { $SUDO apt-get update -qq >/dev/null && $SUDO apt-get install -y -qq $pk "$(alsa)" >/dev/null; }
  fi
  mkdir -p "$TOOLS_DIR"
  if ! "$TOOLS_DIR/raea/bin/raea" --version 2>/dev/null | grep -q "$RAEA_VERSION"; then
    say "raea $RAEA_VERSION"
    rm -rf "$TOOLS_DIR/raea" && mkdir -p "$TOOLS_DIR/raea-dl"
    curl -fsSL "$RAEA_URL" -o "$TOOLS_DIR/raea-dl/raea.tgz"
    tar -xzf "$TOOLS_DIR/raea-dl/raea.tgz" -C "$TOOLS_DIR/raea-dl"
    bin="$(find "$TOOLS_DIR/raea-dl" -path '*/bin/raea' -type f | head -1)"; [ -n "$bin" ] || die "no raea binary in the release"
    mv "$(dirname "$(dirname "$bin")")" "$TOOLS_DIR/raea"
    rm -rf "$TOOLS_DIR/raea-dl"
  fi
  say "python tools"
  [ -x "$PY" ] || python3 -m venv "$TOOLS_DIR/venv"
  "$PY" -c "import PIL, numpy, soundfile, sherpa_onnx" 2>/dev/null || "$TOOLS_DIR/venv/bin/pip" install -q --upgrade pip pillow numpy soundfile sherpa-onnx
  if [ "${1:-}" = "--asr" ]; then
    say "speech models for local lyric timing (~360 MB)"
    mkdir -p "$STUDIO_MODELS"
    for u in source-separation-models/sherpa-onnx-spleeter-2stems-fp16 asr-models/sherpa-onnx-zipformer-en-2023-06-26; do
      n="$(basename "$u")"; [ -d "$STUDIO_MODELS/$n" ] && continue
      curl -fsSL "https://github.com/k2-fsa/sherpa-onnx/releases/download/${u%%/*}/$n.tar.bz2" | tar -xj -C "$STUDIO_MODELS"
    done
  fi
  "$TOOLS_DIR/raea/bin/raea" --version | tail -1
  say "ready. Next: studio.sh new <slug> \"Title\""
  ;;

list)   # every video and where it stands
  for d in "$STUDIO"/videos/*/; do
    s="$(basename "$d")"
    printf '%-32s %-10s %s\n' "$s" "$(meta "$d" status)" "$(meta "$d" title)"
  done
  ;;

new)    # start a video from the template: studio.sh new 2027-my-song "My Song"
  [ -n "${1:-}" ] || die "usage: studio.sh new <slug> \"Title\""
  d="$STUDIO/videos/$1"; [ -e "$d" ] && die "$1 already exists"
  cp -r "$STUDIO/templates/pixel-mv" "$d"
  "$PY" - "$d" "$1" "${2:-$1}" <<'EOF'
import json, sys
d, slug, title = sys.argv[1:4]
v = json.load(open(d + "/video.json")); v.update(slug=slug, title=title, status="draft")
json.dump(v, open(d + "/video.json", "w"), indent=2)
EOF
  say "made videos/$1. Put the song at videos/$1/media/song.mp3 and the lyrics in videos/$1/data/lyrics.txt, then: studio.sh prep $1"
  ;;

beats)  # the song's beats, bars, sections and energy (media/song.song.json)
  d="$(vdir "${1:-}")"; mkdir -p "$d/work"
  raea song "$d/media/song.mp3" -o "$d/media/song.song.json" --srt none --plot "$d/work/song-map.png"
  ;;

lyrics) # word-timed lyrics (data/lyrics.json). --el uses ElevenLabs forced alignment instead of the local models
  d="$(vdir "${1:-}")"; mkdir -p "$d/work"
  if [ "${2:-}" = "--el" ]; then
    "$PY" "$STUDIO/tools/el_align.py" "$d/media/song.mp3" "$d/data/lyrics.txt" "$d/work/words.json"
  else
    [ -d "$STUDIO_MODELS/sherpa-onnx-zipformer-en-2023-06-26" ] || die "run studio.sh setup --asr first (or use --el)"
    ffmpeg -loglevel error -y -i "$d/media/song.mp3" -ar 44100 -ac 2 "$d/work/song44.wav"
    "$PY" "$STUDIO/tools/separate.py" "$d/work/song44.wav" "$d/work/vocals.wav"
    "$PY" "$STUDIO/tools/asr_words.py" "$d/work/vocals.wav" "$d/work/words.json" 12 6 >/dev/null
  fi
  ov=(); [ -f "$d/data/overrides.json" ] && ov=("$d/data/overrides.json")
  "$PY" "$STUDIO/tools/align_lyrics.py" "$d/data/lyrics.txt" "$d/work/words.json" "$d/media/song.song.json" "$d/data/lyrics.json" "${ov[@]}"
  echo "Listen against the times above; fix any off line in data/overrides.json (\"CH1.0\": 33.3) and re-run."
  ;;

prep)   # beats + lyrics + art in one go
  studio_sh="$STUDIO/studio.sh"; "$studio_sh" beats "$1"; "$studio_sh" lyrics "$1" "${2:-}"; "$studio_sh" art "$1"
  ;;

art)    # regenerate the pixel art (media/px) from the video's generator
  d="$(vdir "${1:-}")"; gen="$(meta "$d" art)"; mkdir -p "$d/media/px"
  (cd "$d" && "$PY" -I "$gen" media/px) | tail -2
  echo "$(ls "$d/media/px" | wc -l) sprites in media/px"
  ;;

stills) # frames at the given seconds, plus a contact sheet: studio.sh stills <slug> 12 33.3 95
  d="$(vdir "${1:-}")"; shift; [ $# -gt 0 ] || die "give the seconds to look at"
  frames="$(for t in "$@"; do "$PY" -c "print(round($t*30))"; done | paste -sd,)"
  out="$d/stills/$(date +%H%M%S)"; mkdir -p "$out"
  (cd "$d" && raea render "$ED.tsx" -o "$out" --at "$frames" 2>&1 | grep -aiE "^(warn|error) |raea render:")
  "$PY" "$STUDIO/tools/sheet.py" "$out" "$out.png" "$(IFS=,; echo "$*")"
  echo "sheet: $out.png"
  ;;

render) # the whole video (about 12 minutes for 4.5 minutes on a CPU); EDIT=teaser renders teaser.tsx instead (also for stills, strip, finish)
  d="$(vdir "${1:-}")"; mkdir -p "$d/out"
  rm -f "$d/out/$RAW"
  (cd "$d" && raea render "$ED.tsx" -o "out/$RAW" --quality high > "out/$LOG" 2>&1) || true
  # raea runs its quality check ("floor") after the render; it can exit 1 with the video written fine
  grep -aq "raea render:" "$d/out/$LOG" && [ -s "$d/out/$RAW" ] || { tail -20 "$d/out/$LOG"; die "render failed"; }
  grep -aE "^(warn|error) |raea render:" "$d/out/$LOG"
  if grep -aqE "FAILED|^ERROR" "$d/out/$LOG"; then
    echo "raea's quality check (floor) flagged things; the video is written. Review them (see the skill's reference.md):"
    grep -aE "^(ERROR|WARN|FAILED)|reading time|too small" "$d/out/$LOG" | cut -c1-200 | head -12
  fi
  echo "video: $d/out/$RAW"
  ;;

strip)  # a motion filmstrip of 2.4 s from the rendered video: studio.sh strip <slug> 33.3 (look before finish)
  d="$(vdir "${1:-}")"; [ -n "${2:-}" ] || die "give a second to start at"; mkdir -p "$d/work"
  [ -f "$d/out/$RAW" ] || die "render first: studio.sh render $1"
  ffmpeg -loglevel error -y -ss "$2" -t 2.4 -i "$d/out/$RAW" -vf "fps=7.5,scale=270:-1,tile=6x3" -frames:v 1 "$d/work/strip$SUF-$2.png"
  echo "strip: $d/work/strip$SUF-$2.png"
  ;;

sprites) # a contact sheet of the generated art: studio.sh sprites <slug> [name prefix, e.g. bg_ or hero_walk]
  d="$(vdir "${1:-}")"; mkdir -p "$d/work"
  "$PY" "$STUDIO/tools/sprite_sheet.py" "$d/media/px" "${2:-}" "$d/work/sprites-${2:-all}.png"
  ;;

finish) # loudness to -14 LUFS (YouTube's level), an HQ master, a lighter share copy, the project zip
  d="$(vdir "${1:-}")"; n="$(fname "$(meta "$d" title)")$SUF"
  [ -f "$d/out/$RAW" ] || die "render first: studio.sh render $1"
  say "measuring loudness"
  m="$(ffmpeg -nostats -i "$d/out/$RAW" -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')"
  ln="$("$PY" -c "import json,sys; j=json.loads(sys.argv[1]); print('loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true' % (j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']))" "$m")"
  say "HQ master (CRF 18)"
  ffmpeg -loglevel error -y -i "$d/out/$RAW" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
    -af "$ln" -ar 48000 -c:a aac -b:a 256k -movflags +faststart "$d/out/$n-HQ.mp4"
  say "share copy (CRF 23)"
  ffmpeg -loglevel error -y -i "$d/out/$n-HQ.mp4" -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -c:a copy -movflags +faststart "$d/out/$n.mp4"
  ffmpeg -nostats -i "$d/out/$n-HQ.mp4" -vn -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
  if [ "$ED" = edit ] && [ -f "$d/media/song.song.json" ]; then  # the end-screen outro (video.json "outro", 15 s by default)
    "$PY" - "$d" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$d/out/$n-HQ.mp4")" <<'EOF2'
import json, sys
d, dur = sys.argv[1], float(sys.argv[2])
song = json.load(open(d + "/media/song.song.json"))["duration"]; outro = json.load(open(d + "/video.json")).get("outro", 15)
if dur < song + outro - 1:
    print(f"warning: the master is {dur:.1f} s, the song {song:.1f} s: no {outro} s outro for YouTube's end screen. "
          "Add one before uploading (EndPlate in the template's lib.tsx); a new file later means a new YouTube video.")
EOF2
  fi
  (cd "$d" && shopt -s nullglob && src=(*.tsx video.json NOTES.md art data render tools media/fonts media/song.song.json) && zip -qr "out/$n-project.zip" $(ls -d "${src[@]}" 2>/dev/null) -x '*/__pycache__/*')
  if [ "${2:-}" != "--keep-raw" ]; then rm -f "$d/out/$RAW"; echo "out/$RAW removed to save space (studio.sh finish <slug> --keep-raw keeps it)"; fi
  ls -lh "$d/out" | grep -v '\.log$'
  ;;

drive)  # archive finals (and the song) to Google Drive / AI Music Videos / <drive_name in video.json, else slug>
  d="$(vdir "${1:-}")"; s="$(meta "$d" drive_name)"; [ -n "$s" ] || s="$(basename "$d")"
  files=("$d"/out/*.mp4 "$d"/out/*.zip); [ -f "$d/media/song.mp3" ] && files+=("$d/media/song.mp3")
  "$PY" "$STUDIO/tools/drive.py" upload "$DRIVE_ROOT/$s" "${files[@]}" | tee "$d/out/drive.jsonl"
  "$PY" - "$d" <<'EOF'
import json, sys
d = sys.argv[1]; v = json.load(open(d + "/video.json")); rows = [json.loads(l) for l in open(d + "/out/drive.jsonl")]
v["drive"] = {"folder": rows[0]["link"], "files": {r["name"]: r.get("webViewLink") for r in rows[1:]}}
json.dump(v, open(d + "/video.json", "w"), indent=2)
print("video.json updated with the Drive links: commit it")
EOF
  ;;

youtube) # chapters for the description and lyric captions (.srt) in out/
  d="$(vdir "${1:-}")"; "$PY" "$STUDIO/tools/youtube.py" "$d"; ls "$d"/out/*.srt
  ;;

publish) # a PRIVATE YouTube draft to look at and approve: studio.sh publish <slug> [--dry-run]; publish whoami; publish watermark <png>; publish kit <slug> (files for an upload by hand)
  if [ "${1:-}" = whoami ] || [ "${1:-}" = watermark ]; then "$PY" "$STUDIO/tools/youtube_publish.py" "$@"; exit; fi
  if [ "${1:-}" = kit ]; then d="$(vdir "${2:-}")"; "$PY" "$STUDIO/tools/youtube.py" "$d" >/dev/null; "$PY" "$STUDIO/tools/youtube_publish.py" kit "$d"; exit; fi  # upload by hand: out/youtube-manual/
  d="$(vdir "${1:-}")"
  if [ -n "${SHORT:-}" ]; then "$PY" "$STUDIO/tools/youtube_publish.py" short "$d" "$SHORT" "${@:2}"; exit; fi  # SHORT=<teaser>: a teaser as a Short
  "$PY" "$STUDIO/tools/youtube.py" "$d" >/dev/null
  "$PY" "$STUDIO/tools/youtube_publish.py" draft "$d" "${@:2}"
  ;;

fetch)  # get a video's song and finals back from Drive (fresh machine): studio.sh fetch <slug>
  d="$(vdir "${1:-}")"; s="$(meta "$d" drive_name)"; [ -n "$s" ] || s="$(basename "$d")"
  "$PY" "$STUDIO/tools/drive.py" ls "$DRIVE_ROOT/$s"
  echo "Download what you need from the folder link in video.json; put the song at media/song.mp3."
  ;;

help|*)
  sed -n '1,3p' "$0"; echo
  grep -E '^[a-z|]+\)\s+#' "$0" | sed -E 's/^([a-z|]+)\)\s+# ?/  \1\t/' | expand -t 12
  ;;
esac

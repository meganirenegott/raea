# AI Music Video Studio

A workspace for making pixel-art music videos with [raea](https://github.com/shinyobjectz/raea)
(this repository is a fork of it; everything added lives in `studio/`).
Code, art generators and lyrics live in git. Songs and finished videos are too big for git:
they live in Google Drive under **My Drive / AI Music Videos / <drive_name>/** (e.g. `circus`, `the school version`).

## Start (any Linux machine or a Claude cloud session)

```bash
git clone https://github.com/meganirenegott/raea.git && cd raea/studio
./studio.sh setup          # raea, ffmpeg, Vulkan-on-CPU, Python tools (add --asr for local lyric timing)
./studio.sh list           # the videos made so far
```

## Make a new video

```bash
./studio.sh new 2027-my-song "My Song"      # copies templates/pixel-mv
#  put the song at videos/2027-my-song/media/song.mp3, lyrics in data/lyrics.txt
./studio.sh prep 2027-my-song               # beats, word-timed lyrics, pixel art
./studio.sh stills 2027-my-song 5 33 90     # look at frames; edit edit.tsx; repeat
./studio.sh render 2027-my-song             # the whole video (~12 min on a CPU)
./studio.sh finish 2027-my-song             # -14 LUFS, HQ master, share copy, project zip
./studio.sh drive 2027-my-song              # archive to Google Drive, links into video.json
git add -A && git commit -m "My Song: final" && git push
```

The whole loop, with what to look for at each step, is in [docs/WORKFLOW.md](docs/WORKFLOW.md).
Publishing to YouTube is in [docs/YOUTUBE.md](docs/YOUTUBE.md); running it in a Claude cloud session in [docs/CLOUD-SESSION.md](docs/CLOUD-SESSION.md).

## With Claude

In a Claude Code session on this repo, the **music-video** skill (`.claude/skills/music-video/`) carries the whole
workflow and the lessons from the first videos. Ask for a new video and it follows these steps.

## What's here

| Path | What it is |
|---|---|
| `studio.sh` | The one command: setup, new, prep, stills, render, finish, drive, youtube, list |
| `templates/pixel-mv/` | The starting point for a new video: toolkit (`lib.tsx`), art generator, fonts, a starter `edit.tsx` |
| `videos/<slug>/` | One folder per video: `edit.tsx` (the timeline), `lib.tsx`, `art/` (the generator), `data/lyrics.json`, `video.json`, `NOTES.md` |
| `tools/` | Lyric timing (`separate.py`, `asr_words.py`, `el_align.py`, `align_lyrics.py`), contact sheets, the Drive uploader |
| `docs/` | Workflow, YouTube, and how to set up a Claude cloud session for this |

## Videos

| Video | Style | Drive |
|---|---|---|
| `2026-nine-am-v1` | Nine AM at Acting School, first version: playful pixel theatre school | see `video.json` |
| `2026-greatest-show-at-9am` | The Greatest Show at 9 AM: the same song as a wild pixel circus | see `video.json` |
| `2026-nine-am-full` | Nine AM at Acting School, full version: indiecraft × cozy liminalism | see `video.json` |

Fonts are SIL OFL (licences beside them). raea's own licence is in the repository root.

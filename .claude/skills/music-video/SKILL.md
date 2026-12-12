---
name: music-video
description: Make a 9:16 pixel-art music video for a song with this repo's studio (raea): song and lyrics in, beats and word-timed lyrics, generated pixel art, a scene-by-scene edit, rounds of stills, full render, loudness-finished masters, Google Drive archive, YouTube chapters and captions, commit and push. Use when the user asks for a new music video, lyric video, or visualizer, a remake or restyle of one in studio/videos, or to render, finish, archive or publish one.
---

# Making a music video with the studio

Everything runs through `studio/studio.sh` (run `studio/studio.sh help`). Each video is a folder in
`studio/videos/<slug>/`: `edit.tsx` (the timeline), `lib.tsx` (the toolkit), `art/` (the sprite
generator), `data/lyrics.txt` and `lyrics.json`, `video.json`, `NOTES.md`. Read `studio/docs/WORKFLOW.md`
once. The three finished videos are the worked examples; open the closest one's `NOTES.md` and `edit.tsx`
before designing. The patterns, look and pitfalls learned on them are in [reference.md](reference.md).

## 0. Set up the machine (once per session)

```bash
cd studio && ./studio.sh setup --asr     # raea, ffmpeg, Mesa Vulkan on CPU, Python tools, speech models (~2 min)
```
Skip it if `studio/.tools/raea/bin/raea` already runs.

## 1. Brief and inputs
- Get from the user: the song file, the full lyrics with sections, the style or mood, the characters.
  If the user says "take full creative control", decide those yourself and say what you chose.
- Pick a slug `YYYY-short-name`, then `./studio.sh new <slug> "Title"`.
- Song to `videos/<slug>/media/song.mp3`. Lyrics to `data/lyrics.txt`: one sung line per row,
  `[V1] [PRE] [CH1] [V2] [BR] [SPOKEN]` headers (choruses start with `CH`).
- Write `NOTES.md` first: what the song is really about in one sentence, the arc, the look, and the
  **running state** (costumes, counters, props that change line by line and carry the story).

## 2. Prep: `./studio.sh prep <slug>`
- Beats: `media/song.song.json`. Look at `work/song-map.png` for builds, drops, instrumentals, silences.
- Lyrics: the table it prints is the plan for every cut. Lines after a long gap often land early.
  Check the outliers by ear or by the beat map, fix them in `data/overrides.json`
  (`{"V5.0": 205.6}`: section, 0-based line within it, true start), re-run `./studio.sh lyrics <slug>`.
  `--el` uses ElevenLabs forced alignment instead, if that key is set up.
- Art: edit `art/gen2.py` (palette, people, outfits, props, backgrounds), then `./studio.sh art <slug>`.
  Make a contact sheet of new sprites and backgrounds and look at it before using them.

## 3. Write the edit
- One scene component per section, every beat of the story timed to a lyric: `S(i)` line start,
  `E(i)` end, `WT(i,k)` word time, `wordT(i, /word/)`. Choruses cut on every line.
- Energy on the music: `hop` and squash on beats, `pulse` for light and zoom punches, tilt on `DOWNBEATS`,
  bursts, confetti, Collage words, stamps and sticky notes. Quiet moments get stillness on purpose.
- Use `cam(zoom, x)` so feet land above the lyric card; minimum zoom 1.38.

## 4. Iterate on stills: at least three rounds
`./studio.sh stills <slug> 2 24 33.3 50 ...` (seconds) renders frames plus a contact sheet. Look at the
sheet with the Read tool. Every round, cover every section, list what is wrong, fix it, look again.
Check for: feet or props hidden by the lyric card, anything behind the HUD tags (top 220 px), text in the
right 140 px or bottom 420 px, lyric ideas not shown, scenes that read as static. The render must print
`0 errors, 0 warns`; fix every warning (they name the frame and the text).

## 5. Render, check motion, finish
- `./studio.sh render <slug>` takes about 12 minutes for 4.5 minutes of video. Run it in the background
  and wait for `out/render.log` to contain `raea render:`; never start a second render at once.
- Check motion on the real video with filmstrips at the high-energy points and anything that looked
  static in stills:
  `ffmpeg -ss 33 -t 2.4 -i out/raw.mp4 -vf "fps=7.5,scale=270:-1,tile=6x3" -frames:v 1 strip.png`.
  Fix and re-render if needed.
- `./studio.sh finish <slug>` makes the −14 LUFS `<Title>-HQ.mp4` (CRF 18, for YouTube), `<Title>.mp4`
  (CRF 23, to share) and the project zip. Confirm loudness about −14 to −13 LUFS and the full duration.
- `./studio.sh youtube <slug>` writes `out/chapters.txt` and the `.srt` captions.

## 6. Deliver, archive, publish
- Send the user the share `.mp4` and `NOTES.md` (SendUserFile), with what you made and why.
- `./studio.sh drive <slug>` uploads to Google Drive / AI Music Videos / <drive_name> (set a short friendly
  name in `video.json` first, e.g. "circus"; ask the user what to call it) and records links in
  `video.json`. It needs a Drive token as a network secret for `www.googleapis.com`; if uploads get 401,
  ask for a fresh one with request_credential (the user makes it at developers.google.com/oauthplayground,
  scope `https://www.googleapis.com/auth/drive.file`). Never ask for secrets in chat.
- Set `status` to `final` in `video.json`, then commit code, `video.json` and `NOTES.md`, and push to
  `origin` (the user's fork). Large files are git-ignored by design: never force-add them.
- YouTube upload is the user's step; point them at `studio/docs/YOUTUBE.md` and the chapters file.

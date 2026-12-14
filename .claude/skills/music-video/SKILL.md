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
Always run it: when everything is already installed it takes seconds. Without `--asr` the local lyric
timing has no models (`lyrics` stops and says so); `STUDIO_MODELS` points elsewhere if models already exist.

## 1. Brief and inputs
- Get from the user: the song file, the full lyrics with sections, the style or mood, the characters.
  If the user says "take full creative control", decide those yourself and say what you chose.
- Pick a slug `YYYY-short-name`, then `./studio.sh new <slug> "Title"`. Ask what the Drive folder should be
  called (a short friendly name like "circus") and put it in `video.json` as `drive_name`.
- Song to `videos/<slug>/media/song.mp3`. Lyrics to `data/lyrics.txt`: one sung line per row,
  `[V1] [PRE] [CH1] [V2] [BR] [SPOKEN]` headers (choruses start with `CH`).
- Ask up front who made what, and with which tools (music, voice, lyrics, visuals), and the artist name as it
  should appear: put `artist` in `video.json` and `youtube.credits` / `ai_tools` (the `youtube` skill's disclosure
  rule). The title on YouTube, the end plate and the credits all come from these, so later steps never ask again.
- 9:16 is right for these videos, also as a regular (long) YouTube upload; only the thumbnail is 16:9.
- Write `NOTES.md` first: what the song is really about in one sentence, the arc, the look, and the
  **running state** (costumes, counters, props that change line by line and carry the story).

## 2. Prep: `./studio.sh prep <slug>`
- Beats: `media/song.song.json`. Look at `work/song-map.png` for builds, drops, instrumentals, silences.
- Lyrics: the table it prints is the plan for every cut. Lines after a long gap often land early.
  The first line and lines after an instrumental are the usual suspects. Check the outliers against the beat
  map and the words around them, fix them in `data/overrides.json` (`{"V5.0": 205.6}`: section, 0-based line
  within it, true start), re-run `./studio.sh lyrics <slug>`. The tool moves the whole line when it still fits
  before the next one, otherwise it pins only the first word; it warns when a line runs into the next.
  `--el` uses ElevenLabs forced alignment instead, if that key is set up.
- Art: edit `art/gen2.py` (palette, people, outfits, props, backgrounds), then `./studio.sh art <slug>`.
  Look before using them: `./studio.sh sprites <slug> bg_` (or `hero_`, a prop name, nothing for all)
  writes `work/sprites-*.png`.

## 3. Write the edit
- One scene component per section, every beat of the story timed to a lyric: `S(i)` line start,
  `E(i)` end, `WT(i,k)` word time, `wordT(i, /word/)`. Choruses cut on every line.
- Energy on the music: `hop` and squash on beats, `pulse` for light and zoom punches, tilt on `DOWNBEATS`,
  bursts, confetti, Collage words, stamps and sticky notes. Quiet moments get stillness on purpose.
- Use `cam(zoom, x)` so feet land above the lyric card; minimum zoom 1.38.
- The template's `lib.tsx` is written for the Nine AM song: rewrite the `Hud` labels (tuition, dignity,
  layers) for this song's running state, and the `SPEAKER` labels on the lyric card for its sections.
- **The outro is built in.** The video runs `video.json` `"outro"` seconds (15) past the song: `EndPlate` shows the
  last place as a postcard across the top with the title and `artist`, and keeps `END_ZONE` (y 700–1700) plain for
  YouTube's end screen (Subscribe and a video). Choose its `bg` and who stands in it (the story's last state: the
  hero home, the stage empty), keep the song's own ending inside the song, and never put text or subjects in
  `END_ZONE`. Videos with their own renderer (the watercolor ones) copy `render/outro.js` + `tools/outro.sh`.

## 4. Iterate on stills: at least three rounds
`./studio.sh stills <slug> 2 24 33.3 50 ...` (seconds) renders frames plus a contact sheet. Look at the
sheet with the Read tool. Every round, cover every section, list what is wrong, fix it, look again.
Check for: feet or props hidden by the lyric card, anything behind the HUD tags (top 220 px), text in the
right 140 px or bottom 420 px, lyric ideas not shown, scenes that read as static. Include two outro seconds
(song end + 3 and + 10): the title and artist readable, the postcard's subject whole, `END_ZONE` plain. Stills must print
`0 errors, 0 warns`; fix every warning (they name the frame and the text).

## 5. Render, check motion, finish
- `./studio.sh render <slug>` takes about 12 minutes for 4.5 minutes of video (~125 ms a frame). Run it in
  the background and wait for the command to exit, not for a log line; never start a second render at once.
  After rendering, raea runs its own quality check ("floor"), which may print `FAILED`: the video is still
  written, and `studio.sh render` lists the findings. Fix the real ones (text under 40 px on screen, lines
  on screen too briefly to read); see reference.md for the ones that are false alarms.
- Check motion on the real video at the high-energy points and anything that looked static in stills:
  `./studio.sh strip <slug> 33.3` writes `work/strip-33.3.png` (2.4 s as 18 frames). Fix and re-render if needed.
  Do this before `finish`, which deletes `out/raw.mp4` (`--keep-raw` keeps it).
- `./studio.sh finish <slug>` makes the −14 LUFS `<Title>-HQ.mp4` (CRF 18, for YouTube), `<Title>.mp4`
  (CRF 23, to share) and the project zip, with two-pass loudness. Confirm −14 LUFS (±0.5) and the full duration:
  song plus outro. `finish` warns when the outro is missing; fix that before any upload.
- `./studio.sh youtube <slug>` writes `out/chapters.txt` and the `.srt` captions.

## 6. Deliver, archive, publish
- Send the user the share `.mp4` and `NOTES.md` (SendUserFile), with what you made and why.
- `./studio.sh drive <slug>` uploads to Google Drive / AI Music Videos / <drive_name> (set a short friendly
  name in `video.json` first, e.g. "circus"; ask the user what to call it) and records links in
  `video.json`. Login is a one-hour access token, by the user's choice: right before uploading, check it with
  `studio/.tools/venv/bin/python studio/tools/drive.py whoami`; on a 401, ask for a fresh one with
  request_credential for `www.googleapis.com`. Tell the user how to make it: at developers.google.com/oauthplayground,
  scope `https://www.googleapis.com/auth/drive.file`, Authorize APIs, Exchange authorization code for tokens, then
  copy the whole Access token (starts `ya29.`, without "Bearer"). Never ask for secrets in chat.
  (`studio/docs/DRIVE.md` describes an optional refresh-token setup the user chose not to use for now.)
- Set `status` to `final` in `video.json`, then commit code, `video.json` and `NOTES.md`, and push to
  `origin` (the user's fork). Large files are git-ignored by design: never force-add them.
- YouTube: the `youtube` skill (a private draft with credits, AI disclosure, chapters, captions, thumbnail,
  playlist, then the user's review). Making it public is always the user's step.

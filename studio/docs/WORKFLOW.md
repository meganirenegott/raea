# The workflow, step by step

Each step names the command and what "good" looks like. The three finished videos in `videos/`
are worked examples: read their `NOTES.md` and `edit.tsx` when starting something similar.

## 1. Song and lyrics in
- `media/song.mp3`: the final mix. The video is exactly as long as the song.
- `data/lyrics.txt`: one sung line per row, sections in brackets (`[V1]`, `[PRE]`, `[CH1]`, `[BR]`, `[SPOKEN]`).
  Section names matter: the edit picks scenes by them, and choruses start with `CH`.
- `video.json`: title, style, song. `NOTES.md`: the idea, before any code.

## 2. Prep: `studio.sh prep <slug>`
- **Beats** (`raea song`): `media/song.song.json` has beats, downbeats, bars, sections and energy.
  `work/song-map.png` is the energy map: builds, drops, the instrumental, the silences.
- **Lyrics**: the vocals are separated and transcribed locally, then matched to the lyric sheet.
  Expect most lines within a quarter second. Lines after a long gap (an instrumental, a pause)
  can land early. Check the printed table against the song, and put fixes in `data/overrides.json`:
  `{"V1.8": 18.2, "V5.0": 205.6}` (section, 0-based line within it, the true start). Then run
  `studio.sh lyrics <slug>` again. `--el` uses ElevenLabs forced alignment instead (needs the key, below).
- **Art**: `art/gen2.py` draws every sprite and background into `media/px` (seconds). Change the
  palette, outfits, props and places there, then run `studio.sh art <slug>`; look at them with
  `studio.sh sprites <slug> bg_` (any name prefix) before building scenes.

## 3. Build the edit (`edit.tsx`)
- One scene component per section, timed with `S(i)` (line i's start) and `WT(i, k)` (word k's time).
- Energy on the beat: `hop`, `pulse`, `beatIndex`, `DOWNBEATS`; cut on every chorus line.
- A running state (costumes, counters, props) carries the story across scenes.
- Keep text in the safe zone: 220 px clear at the top, 140 at the right, 420 at the bottom
  (the lyric card sits at y 1150, and characters' feet land around y 1095 with `cam()`).
- The video ends with the outro: `video.json` `"outro"` seconds (15) after the song, drawn by `EndPlate` (the last
  place as a postcard at the top, the title and `artist`, y 700–1700 kept plain for YouTube's end screen).

## 4. Look, fix, repeat: `studio.sh stills <slug> 2 34 60 ...`
- Renders those seconds and a contact sheet (`stills/HHMMSS.png`). Aim for 2–3 passes over every section.
- Check: feet above the lyric card, nothing behind the HUD tags, words readable, every lyric idea shown.
- The render prints `warn`/`error` lines for text in unsafe zones; fix them all.

## 5. Render and finish
- `studio.sh render <slug>` (about 12–17 minutes for 4.5 minutes of video on a CPU; `out/render.log`).
  raea then runs its quality check; `FAILED` there still leaves a good video, and the findings are listed
  (text too small, lines too brief to read; some are false alarms, see the skill's reference.md).
- Watch motion with filmstrips: `studio.sh strip <slug> 33.3` (before `finish`, which deletes `out/raw.mp4`).
- `studio.sh finish <slug>`: loudness to −14 LUFS / −1.5 dBTP (YouTube's level), `<Title>-HQ.mp4`
  (CRF 18, the master for YouTube), `<Title>.mp4` (CRF 23, for phones and sharing), `<Title>-project.zip`.
  It warns when the master is no longer than the song (no outro for the end screen).

## 6. Archive and publish
- `studio.sh drive <slug>` uploads `out/*` and the song to **AI Music Videos/<drive_name>/** (the friendly name in `video.json`, e.g. "circus"; the slug if empty) and writes the links into `video.json`.
- Commit and push (`video.json`, `NOTES.md`, code). Large files never go to git (`.gitignore` blocks them).
- Upload the HQ master to YouTube: [YOUTUBE.md](YOUTUBE.md). Put the YouTube link in `video.json`.

## Credentials (never in files or chat)
- **Google Drive** (`studio.sh drive`): a one-hour access token as `GOOGLE_DRIVE_TOKEN`, or, in a Claude cloud
  session, a network secret for `www.googleapis.com`. [DRIVE.md](DRIVE.md) describes an optional refresh-token
  setup instead.
- **ElevenLabs** (optional, `lyrics --el`): `ELEVENLABS_API_KEY`, or a network secret for `api.elevenlabs.io`.
  The key needs the forced-alignment permission.

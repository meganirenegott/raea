---
name: teaser
description: Make short promo teasers (usually two cuts of about 30 seconds, 9:16) for a finished music video in studio/videos: pick distinct moments of the song, write a cut list per teaser, check stills, render, finish to -14 LUFS, archive to Drive, commit and push. Use when the user asks for a teaser, promo, trailer, short, reel or social clip of one of the studio's music videos.
---

# Teasers for a studio music video

A teaser is the song recut from its own best moments: a few shots, each replaying the full video's
renderer at a chosen song second with its own lyric lines, dissolving into the next, ending on the title.
It reuses the video's scenes, so nothing new is drawn and the look matches the full video. The video must
be finished first (see the `music-video` skill); read its folder's `NOTES.md` before choosing moments.

## 1. Choose the moments (one idea per teaser)
- Two teasers by default, each with **different visuals and different parts of the song**: e.g. one warm
  and close (a room, a character, a punchline), one vast and strange (the big creatures, the cosmos).
  Never reuse a scene across the pair.
- List the lyric timings (`data/lyrics.json`: `start`, `sungEnd`) and the loud points (`data/energy.json`,
  or `media/song.song.json` beats in raea videos). A teaser is 3–4 shots in **about 30 s** (25–40 s; 15 s
  felt rushed to the user): a **hook** of 6–8 s on one complete, funny or striking line, middle shots of 6–16 s
  that each finish their lines, an **ending** on a short line with the title card arriving about 3 s before the
  end, over the same scene (check the scene doesn't change under the card). Let a shot breathe rather than add one.
- Start a shot a beat before its lyric starts (≈0.3 s) and end it after `sungEnd`, never mid-word.
  The sound follows the picture (same song seconds), so lyrics stay in sync. Prefer moments where the
  music swells at the end.
- Name each teaser by its idea (`home`, `deep`), not `a`/`b`.

## 2. Write the cut list: `data/teaser-<name>.json`
```json
{ "about": "the idea in one sentence",
  "end": 30.0, "xf": 0.5, "fade_in": 0.0, "fade_out": 0.4,
  "card": {"at": 11.8, "y": 1600, "title": "The Party Is Over", "sub": "a watercolor music video"},
  "shots": [ {"name": "dollhouse", "at": 0.0, "vis": 144.5}, {"name": "seriously", "at": 6.9, "vis": 259.6} ] }
```
`at` is teaser seconds (keep it on a 1/30 s frame), `vis` the song second the shot starts from. Optional per shot:
`aud` (different sound under the picture, for a montage) and `lines` ([lo, hi] song seconds of the lyric
lines allowed on screen; by default only lines that start inside the shot). Put the card `y` where the
last shot has empty space: away from its lyric and its brightest subject.

## 3. Render
**Videos with their own renderer** (the watercolor ones, `render/` + `tools/render.sh`): use the video's
`tools/teaser.sh`. Copy `tools/teaser.js`, `tools/teaser.sh`, `tools/teaser_audio.py` and the `CUT` hooks
(`renderAt`, `drawText`, `drawCard` in `render/main.js` and `render/text.js`) from
`studio/videos/2026-party-is-over-watercolor/` if the video lacks them.
```bash
videos/<slug>/tools/teaser.sh <name> stills 1 5 8.5 12 14.2   # teaser seconds -> work/teaser-<name>/*.png
videos/<slug>/tools/teaser.sh <name> 4                        # -> out/teaser-<name>.raw.mp4 (~10 min, resumable)
```
**raea videos** (`edit.tsx`): write `teaser.tsx` beside the edit, reading the same cut list; the worked
example is `studio/videos/2026-party-is-over/` (`teaser.tsx`, `data/teaser.json`, `art/teaser_audio.py`).
Then `EDIT=teaser ./studio.sh stills|render <slug>`.

Look at the stills with the Read tool (tile them: `ffmpeg -pattern_type glob -i 'work/teaser-<name>/t*.png'
-vf scale=270:-1,tile=6x1 -frames:v 1 sheet.png`). Check: the hook's subject is in frame within the
first second, no stray lyric from a neighbouring moment, the card complete and readable before the fade.
Render in the background and wait for it to exit; run one teaser at a time (each uses every core).

## 4. Finish, deliver, archive
```bash
EDIT=teaser-<name> ./studio.sh strip <slug> 6      # motion check around a dissolve
EDIT=teaser-<name> ./studio.sh finish <slug>       # <Title>-Teaser-<name>(-HQ).mp4 at -14 LUFS
```
- Confirm the cut's `end` length, 1080x1920 and -14 LUFS (±0.5) for each one. `fade_in: 0` opens on the picture
  (better for Shorts, whose first frame is the preview).
- Send both share copies to the user with SendUserFile and say which moments each one uses.
- `./studio.sh drive <slug>` uploads them next to the full video. Check the token first, as described in the `music-video` skill.
- Add a "Teasers" section to the video's `NOTES.md` (the idea of each, its moments).
- Commit the cut lists and tools, then push. Merge into main when the user asked for that on this video.

## Posting
Teasers go on YouTube as Shorts: give each a `title` and one-line `hook` in `video.json` `youtube.shorts.<name>`,
then `SHORT=<name> studio/studio.sh publish <slug>` makes a Private Short (credits, label, a link to the full video,
the teaser's own captions). The user publishes them after the full video, and sets **Related video** to it in Studio. The same
disclosure rule as the full video applies (`youtube` skill): credits naming every AI tool in the description,
and the "altered or synthetic content" label on when any AI tool made part of it.

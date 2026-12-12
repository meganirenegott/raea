# Reference: look, story and pitfalls from the first three videos

## What made them work (creative)
- **One idea, carried by state.** Each video tracks things that change line by line: clothing layers coming
  off, dignity hearts, tuition, day count with the clock stuck at 9:00. Viewers follow the story through
  the HUD and costumes even in fast cuts. Decide the state in `NOTES.md` before any scene.
- **Every lyric line gets a visual idea**, literal or a visual pun: "a small fortune", coins into a jar;
  "removing the residual", an eraser flaking off *habits, ego*; "notes for getting notes", sticky notes
  piling up; "via negativa", the layers flying off.
- **Choruses repeat a structure but escalate**: same beats each time (title collage, crowd, eyes,
  "again" retakes with TAKE n, VIA VIA NEGATIVA), a new layer lost each time, the last chorus outdoors.
- **Respect the song's silences**: a real gap in the audio gets a freeze (grey, no HUD, no lyric card).
- **Bridge and instrumental are set pieces**: the bridge buried the hero in sticky notes; the instrumental
  was a dream corridor with past selves walking alongside.
- **End small after the big finish**: a quiet walk home, "fin.".
- The user liked "take full creative control" and "put some of yourself in": a small authored touch
  (a coral spark that rides the follow-spot in the circus video) is welcome.

## The look toolkit (lib.tsx)
- Indiecraft paper layer: `Hud` (taped craft-paper tags), `LyricCard` (index card, highlighter on the sung
  word, speaker label by section), `Collage` (ransom-note letters), `Sticky`, `Stamp`, `Flash`.
- Cozy liminal light: `Glow` and `Beam` (screen blend), `Atmos` (grade, dust, grain, vignette).
  Moods: warm, red, night, dream, dawn.
- `Stage` draws the 180×320 pixel world at 6× scale with zoom, pan, rotation and shake.
- Sprite names: `hero_{pose}_{outfit 0-4}{s if shoes}_{face}`, `teacher_{pose}_{face}`,
  `mate{0-5}_{pose}_{face}`, props by name (see `art/gen2.py` and `media/px/manifest.json`).
  Check a name exists before using it: `hasSprite(name)`.

## Pitfalls (each cost a render)
- **Feet behind the lyric card.** The card starts at y 1150. Use `cam(z, x)`: feet land near y 1095.
  `Stage` clamps the camera to the background, so below zoom ~1.38 the feet drop under the card.
- **Things behind the HUD.** The tags cover roughly y 230–380. Props above a character's head, wall
  clocks and sky details at stage y < ~150 vanish at most zooms. Put them beside the character instead.
- **Big UI in video pixels**: `Spr` with a large `scale` in video space comes out small and soft. Draw
  large clocks, stopwatches and dials as divs in video pixels (see `VClock` in `2026-nine-am-full`).
- **Safe-zone warnings** come from the full text box width, not the glyphs: narrow `w` or move inward.
  Keep the right 140 px and top 220 px clear.
- **Ligatures** in pixel fonts break words: the root style sets `fontVariantLigatures: "none"`; keep it.
- **Stage rotation of 180** (an upside-down room) needs scale 1; the stage already handles |rot| > 90.
- **Captions on cards and photos** (a polaroid) must sit above y 1120 or the lyric card covers them.
- **Static scenes**: close-ups and dream sequences read as frozen in stills and in motion; add a tremble,
  a beat push (`0.12 * pulse(t)`), bobbing walkers.
- Lyric alignment is off after long instrumental gaps and at the very first line; always check those.
- Harmless log noise: ALSA "cannot find card", "No audio device found", `symphonia ... underflow`,
  OpenH264 frame-skip warnings.

## Numbers
- 1080×1920, 30 fps. Render ≈ 87–120 ms a frame on CPU (a 4:24 song ≈ 12 min). Stills: a few seconds a batch.
- Finished size: HQ (CRF 18) ≈ 240 MB, share copy (CRF 23) ≈ 135 MB for 4:24 with grain.
- Loudness: the render's own mix plus `finish` lands about −13 to −14 LUFS.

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
- **End small after the big finish**: a quiet walk home, "fin.". Then the outro (`EndPlate`): the same calm
  place held for 15 s with the title, for YouTube's end screen. Plan the last scene so it can become that postcard.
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
- **raea's quality check ("floor")** runs after the full render and reads every text box:
  - Real: HUD labels under 40 px (the template's are 40 now; keep custom labels at 40+), and lyric lines on
    screen for less than about 1.8 s ("reading time"). Short lines are the song's own pace: keep them unless a
    line is unreadable, and give quick lines bigger, simpler text.
  - False alarms: `Collage` letters (the check sees the outer box's default 16 px font, not the ~110 px
    letters) and `PText` inside a `Stage` (6–8 px in the pixel world, scaled 6× or more on screen).
  - Stills don't run this check, so "0 errors" in stills doesn't mean the floor passes.
- **CSS glow is the render budget.** `filter: drop-shadow(...)` (and any filter) costs CPU time in proportion
  to the filtered box's area, whatever the radius: a full-frame filter adds ~400 ms a frame. Keep filters on small
  elements; give big ones a wider translucent outline and a screened radial-gradient pool instead
  (`2026-party-is-over/creatures.tsx`, `Svg`).
- **Spoken lines: the first word lands early.** The local ASR stamps a line's first word at the start of its
  listening window, often 2–5 s ahead of the second word. Override those starts; the aligner pins just that word
  when the gap to the second word is over 1.2 s.
- Harmless log noise: ALSA "cannot find card", "No audio device found", `symphonia ... underflow`,
  OpenH264 frame-skip warnings.

## Numbers
- 1080×1920, 30 fps. Render ≈ 90–130 ms a frame on CPU (a 4:24 song ≈ 12–17 min). Stills: ~10 s a batch.
- Finished size: HQ (CRF 18) ≈ 240 MB, share copy (CRF 23) ≈ 135 MB for 4:24 with grain.
- Loudness: `finish` measures, then normalises in a second pass to −14 LUFS, −1.5 dBTP.

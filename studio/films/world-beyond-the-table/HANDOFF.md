# The World Beyond the Table — rolling handoff

Recovery notes for resuming this production in a fresh session. The film is the goal; this file is the map.

## Status (updated 2026-12-25, mid-production)

- Branch: `claude/determined-brahmagupta-0kl6gr` (based on `feature/instrumental-ball-workshop`). Nothing merged, nothing published.
- Recording: `The_Ball_at_Rest.m4a` (Suno, Opus in MP4, 48 kHz stereo, 149.2 s), sha256 `d2ac86f2d50dc02d6c88b08c4fc22c2c85b5354f01ef97d7afcefa2f0bbe1af1`.
  Kept out of Git (`audio/`, ignored). Put it at `audio/The_Ball_at_Rest.m4a` and run
  `ffmpeg -i audio/The_Ball_at_Rest.m4a -ar 48000 -ac 2 audio/score.wav` before rendering clips.
- Analysis: `python3 analyze.py` → `cues/analysis.json` (librosa: ≈145 BPM, beat 0.4137 s). Cue times live in `src/bible.js` (`B.T`).
- Engine, house, bible, tests, render pipeline: done. See `BRIEF.md` for the rules every sequence follows.

## Layout

- `src/engine.js` renderer (HDR, sub-frame motion blur, bloom, grade), ball, lights. `src/house.js` set. `src/bible.js` numbers.
- `src/seq/s01…s06` the six sequences (see the table in `BRIEF.md`), `src/cat.js` the cat rig and acting.
- `render.cjs` stills / sheets / clips / frame ranges / free views. `produce.cjs` full restartable render + manifest.
  `assemble.sh` frames + recording → upload MP4, master, preview. `test.cjs` film tests.

## Commands

```sh
cd studio/films/world-beyond-the-table
npm ci                      # three 0.170, uses the system Playwright + Chromium (software WebGL)
node test.cjs               # continuity, timing, visibility, shots
node render.cjs sheet 0 149 24 --cols 6 --name film   # contact sheet → out/sheets/film.jpg
node produce.cjs --w 1920 --h 1080 --workers 3        # full render → out/frames, manifest out/manifest-1920x1080.json (re-run to resume)
./assemble.sh               # → out/release/The-World-Beyond-the-Table{.mp4,-master.mov,-preview-540p.mp4}
```

## Open items

See the end of this file's history in Git for the latest; the final state is recorded in `RELEASE.md` when the film ships.

# The World Beyond the Table — director's brief

A wordless 149.2 s cinematic 3D film (16:9, 24 fps) scored to an instrumental. A cat whacks a small vermilion rubber
ball off a dining table; the ball survives an improbable trip through an eccentric house and comes to rest, exactly as the
music ends, back on the same table. The audience must fear for an ordinary ball that has no face and no will.

**The governing rule: the camera follows the ball; the audience sees trouble coming behind it.** Stage in depth: ball in
the foreground (always visible, sharp, never smaller than ~14 px tall at 1080p except in deliberate wide reveals of at
most 2 s), a mechanism in the middle distance, a slow threat further back. Never cut away from the ball to explain a
danger. Plant things early, pay them off later. Fear first, then the feared thing turns out to be the rescue.

## How the film is built

Procedural Three.js (r170), rendered frame by frame in headless Chromium. Everything is a **pure function of recording
time `t` (seconds)**. No `Math.random`, no `Date`, no state carried between frames (frames render in any order and
several times for motion blur). Units are **centimetres**, y up, x east, z south.

- `src/bible.js` — floor plan, anchors, music cue times `B.T`, ball hand-over points `B.HAND`. **Read it first. Do not edit.**
- `src/lib.js` — easing (`ramp`, `pulse`, `ring`, `springTo`, `smooth`…), flight (`arc`, `hop`, `waypoints`, `spline`,
  `hitSquash`), mesh builders (`box`, `uvBox`, `cyl`, `rod`, `lathe`, `tube`, `rbox`, `torus`, `ball`, `group`),
  materials `ctx.M` (see `makeMaterials`). **Do not edit** (make local helpers/materials in your own file with `mat()`).
- `src/house.js` — walls, floors, stairs, shared furniture; handles in `ctx.shared` (`table`, `drawer`, `clock`, `console`,
  `stairs`, `fan`, `runner`, `chairs`). **Do not edit.** Read it to know what already exists and where.
- `src/engine.js` — renderer, ball, lights, post. **Do not edit.**
- `src/seq/sNN-name.js` — one file per sequence, **the only file you edit** (the cat owner also owns `src/cat.js`).

A sequence module default-exports:

```js
export default {
  id: 's03-kitchen', t0: 20, t1: 46,           // owned time range [t0, t1)
  build(ctx) {},                                // create your props once (add under ctx.scene). Publish cross-sequence handles on ctx.shared.
  update(t, ctx) {},                            // called EVERY frame for EVERY t in the film: pose all your props from absolute t.
                                                //   Before your range show the initial (planted) state, after it the aftermath.
  ball(t, ctx) { return { p, n, sq, axis, slip, w, hidden }; },   // only called for t in your range
  camera(t, ctx) { return { pos, look, fov, roll, near, shot }; },
  lighting(t, ctx) { return { ... }; },         // optional
};
```

**ball(t)** returns the ball *centre* `p` (Vector3; radius `B.R` = 3.2). `n` = unit contact normal when touching a
surface (the engine then rolls the ball without slipping, so the cream stripe turns correctly), `null`/omitted when
airborne (spin is kept). `slip` 0..1 mixes sliding. `w` (Vector3 rad/s) overrides spin. `sq` > 0 squashes along `n`
(or `axis`), < 0 stretches (use ~-0.08..-0.2 along the velocity in fast flight, +0.2..0.45 on impacts via
`hitSquash(t, tHit, amt)`); volume is preserved by the engine. The path must be continuous: no teleports, C0 at
least, and it must meet the hand-over points in `B.HAND` exactly (position; honour the velocity direction/speed
roughly). Speeds must have causes: gravity, a spring, a lever, a motor, a push. Use `hop()` for real ballistic timing
(g = 981 cm/s²; you may use 500..981 for a slightly dreamy feel, but be consistent within a shot; deliberate slow
motion is allowed at big moments and should be obvious).

**camera(t)**: `pos`, `look` (Vector3), `fov` (vertical degrees: 18–28 long lens, 35–50 normal, 55–75 wide/macro),
`roll` (rad), `near` (default 2; use 0.5 for macro). `shot`: a string id; change it whenever you **cut** (so motion blur
never smears across a cut). Within a shot the camera path must be smooth. The camera must never pass through
geometry. No constant centring: let the ball move within the frame. Mix low pursuit, macro, locked-off frames where
danger enters, overhead reveals, long lenses, dolly zooms, whip pans. Stillness is as important as motion.

**lighting(t)** may return any of: `exposure` (1.15), `sun` (7; sunlight through the west windows, only reaches the
dining room, the hatch/counter and the top of the stairwell; set 0 where it cannot reach to save time), `hemi` (1.7),
`hemiSky`, `hemiGround`, `env` (.9), `key: {pos, target, i, color, angle, penumbra, shadow}` (one shadow-casting
spot; `i` ≈ brightness, try 3–30 at 100–250 cm), `points: [{pos, i, color, dist}]` (max 3, no shadows), `fog`,
`fogDensity`, `sat`, `tint: [r,g,b]`, `vignette`, `bloom`, `shadowSize` (half-width of the sun shadow box around the
ball, default 240), `shadowFocus`, `fade` (0..1). Changes must be continuous within a shot.

### Look

Stylised, tactile, handcrafted-miniature. Warm walnut and honey wood, brass, patterned wallpaper, worn textiles, deep
shadows, low warm afternoon sun upstairs; cooler, bluer, lamp-lit den downstairs. **Vermilion red is reserved for the
ball: nothing else in the house may be red, orange-red or pink.** Avoid sterile empty rooms: dress the set densely
enough to feel lived in (books, jars, frames, plants, cables, crumbs) but keep the ball's path readable. Objects have
weight: everything the ball touches keeps reacting after it leaves (wobble, swing, recoil, settle — `ring()` /
`springTo()`). Emissive lamp/glare surfaces: use `ctx.M.glow`.

Performance: every frame must render in about a second at 1080p in software WebGL. Budget per sequence: ≤ ~250 meshes,
reuse geometries/materials, no per-frame geometry rebuilds beyond small tubes/ropes, no extra lights (use the rig),
no transmission/refraction materials (`ctx.M.glass` is a cheap reflective glass), no post effects.

### Reviewing your own work (mandatory)

Run from `studio/films/world-beyond-the-table/`:

```sh
node render.cjs check                                   # JSON: teleports, hand-over gaps (must be ~0), first motion, rest
node render.cjs sheet 28 43 12 --cols 4 --name glass    # 12 evenly spaced frames tiled into out/sheets/glass.jpg
node render.cjs still 41.2,42.9,43.1 --w 960 --h 540    # single frames into out/stills/
node render.cjs clip 28 46 --name kitchen               # 640x360 mp4 with the score (to extract frames from; you cannot watch it)
```

Look at the images (Read the jpg). Work in passes: block the ball path and camera, check sheets, then build props,
then acting/secondary motion, then lighting, then polish. Check at least every 0.25 s around impacts and every ~1 s
elsewhere before you finish; look specifically for: ball hidden or tiny, ball intersecting/hovering above surfaces,
camera inside geometry, black/blown frames, unreadable threat, anything red besides the ball, objects popping. Other
teams are rendering on the same 4 cores, so prefer sheets at the default 480×270 and a handful of 960×540 stills.
Other sequences are still blocking stubs (a ball gliding through an unfinished house): ignore them, and never edit them.

Deliver: your finished file(s), passing `node render.cjs check` with zero warnings and hand-over gaps < 0.5 cm at
your boundaries, plus a short report: timecoded beat list (what the audience knows / expects / fears, what really
happens, how the reversal is physically justified, what new danger follows), which of the twelve animation
principles are featured where, and any known weak spots. Do not git commit; the director integrates.

## The story and who owns what

Cue times are measured from the actual recording (≈145 BPM, beat 0.4137 s). Hit them: an impact that should land on
a cue must land within ±1 frame (0.04 s). Not every beat is a bounce; use anticipation and delay.

| t (s) | Music | Story | File |
|---|---|---|---|
| 0–13.58 | quiet intro; low swells at 4.0 and 7.0; thin hush 8.5–13.5 | **The decision.** Ball at rest on the table. The cat notices, studies, almost strikes, changes its mind, compresses, pounces. | `s01-decision.js` + `cat.js` |
| 13.58–20.0 | hit at 13.58, driving build | Paw contact (first ball motion). Pinball across the table, the cat overshoots; ball leaps the hatch to the kitchen counter. | `s02-table.js` (director) |
| 20.0–46.0 | lift 20–27, dip 28–33, tension 33–41, near-silence 41–43, hit 43.10 | **Kitchen.** Counter chaos, then the glass and the spoon; launch at 43.10; flight into the hall. | `s03-kitchen.js` |
| 46.0–75.2 | hit 46; ticking accents 53–57; crescendo 57–60; silence 60.4–61.5; DROP 61.58; stair accents 68.57–75.16 | **Hall and stairwell.** Bowling ball dislodged; stall on the runner; robot vacuum; pinch; banister; stair bounces. | `s04-hall.js` |
| 75.2–114.29 | groove; lift 83.4; brightest 94.5–102; breakdown 102–107.6; dark bass 107.6–114.2 | **The den.** Book dominoes, mousetrap, piano, turntable, too much speed, false safety at the vent, the bowling ball descends. | `s05-den.js` |
| 114.29–149.2 | CLIMAX hit 114.29; 118.77; ticks 122–126; calm 127–141; boom 144.1; taps 146.87, 147.28; silence 148.7 | **Up the well and home.** Catapult, fan, clock, table, plates, last rebounds, the edge, the cat lands, rest. | `s06-finale.js` (director) |

Persistent threads (dramatic irony across sequences):

- **The bowling ball** (dark navy, r = 10.8, `ctx.M.bowling`; created and owned by `s04-hall.js`, published as
  `ctx.shared.bowl` = a Group at the ball centre). Sits on the console at the hall's east end. Dislodged at 46.0, drops
  to the floor, creeps west along the hall behind everything. By 75.2 it rests teetering on the nosing of the top stair
  tread at `(-55, 10.8, 476)`, nudged every few seconds by the robot vacuum (`ctx.shared.vacuum`, also `s04`), which
  keeps bumping it stupidly. `s04` poses both for t < 75.2; **`s05-den.js` poses both for 75.2 ≤ t < 114.29** (seen from
  far below, up the well: a dark sphere on the edge; at 107.6 the vacuum's last bump sends it over and it thuds down the
  helical stairs on the beats, ever louder, to land on the plank at 114.29); `s06-finale.js` poses them afterwards.
- **The plank** (`ctx.shared.plank`, owned by `s05`): a shelf board from the collapsed bookcase ends up as a see-saw
  across a fat book at the bottom of the well, low end at the brink of the open floor vent. It rhymes with the spoon.
- **The cat** (`cat.js`): after the pounce it is mostly absent; it reappears for the ending (and optionally watching
  from the landing during the climax).
- **The plate stack** on the dining table (director): wobbles from 14 s, finally goes at 118.77.

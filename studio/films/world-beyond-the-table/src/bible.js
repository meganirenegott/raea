// THE BIBLE: the one place for shared numbers. Floor plan, anchors and the music cue times every sequence obeys.
// Units: centimetres, seconds of the recording. x east, y up, z south.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const B = {
  FPS: 24,
  DURATION: 149.2,          // recording length (s); last frame index 3580
  R: 3.2,                   // ball radius (cm)
  BEAT: 0.4137,             // seconds per beat (~145 BPM), beat 0 at 0.186 s
  BEAT0: 0.186,

  // ----- floor plan (upper level floor y=0, ceiling 270; lower level "den" floor y=-420) -----
  UP: { floor: 0, ceil: 270 },
  DINING: { x0: 0, x1: 420, z0: 0, z1: 400 },
  KITCHEN: { x0: 420, x1: 780, z0: 0, z1: 400 },
  HALL: { x0: 0, x1: 780, z0: 400, z1: 560 },          // long east-west hallway, runner carpet down the middle (z 440..520)
  DEN: { x0: -900, x1: -10, z0: 240, z1: 720, floor: -420, ceil: -150 },
  TABLE: { cx: 210, cz: 200, top: 76, w: 190, d: 95 },  // dining table, long axis along x
  HATCH: { x: 420, z0: 130, z1: 270, y0: 90, y1: 200 }, // serving hatch in the dining/kitchen wall; its sill IS the counter top
  COUNTER: { x0: 408, x1: 640, z0: 165, z1: 235, top: 90 }, // kitchen peninsula running east from the hatch; open drawer at its east end
  DRAWER: { x0: 640, x1: 692, z0: 172, z1: 228, rim: 60, bottom: 48 }, // the pulled-out drawer (2nd down) at the counter's east end
  ARCH: { x0: 150, x1: 270, z: 400 },                  // dining <-> hall archway
  KDOOR: { x0: 610, x1: 700, z: 400 },                 // kitchen <-> hall doorway
  CLOCK: { x: 210, z: 546 },                           // grandfather clock, against hall south wall, faces north (opposite the arch)
  CONSOLE: { x: 655, z: 541, top: 78 },                // console table on the hall's south wall, opposite the kitchen door (long axis along x); the bowling ball sits on it
  // helical staircase at the hall's west end. Open well in the middle.
  STAIR: { cx: -160, cz: 480, rIn: 60, rOut: 150, steps: 24, rise: 17.5, turns: 1.5 },
  FAN: { x: -160, y: 236, z: 480 },                    // ceiling fan over the well
  VENT: { x0: -96, x1: -40, z0: 452, z1: 508 },        // open floor vent in the den floor, just east of the well bottom (grate removed)

  // ----- authoritative cue times (measured from the recording) -----
  T: {
    START: 0.19,       // first note
    LOW1: 4.0, LOW2: 7.0,   // two low swells in the intro (cat notices / false start)
    HUSH: 8.5,         // music thins: the long hold
    CONTACT: 13.58,    // big hit: paw strikes ball. FIRST BALL MOTION.
    COUNTER: 20.0,     // ball lands on the kitchen counter (energy lifts 20-27)
    CALM: 28.1,        // dip: ball rolls "peacefully" along the counter; glass starts rocking (beats every .41 from 28.12)
    DROP: 33.1,        // ball drops into the drawer / spoon bowl
    REST1: 41.0,       // music falls away 41.0-43.0 : glass tips, shadow crosses, hold
    SPOON: 43.10,      // hit: glass strikes spoon handle, ball launched
    CONSOLE: 46.0,     // hit: ball strikes the bowling-ball console in the hall
    TICK: [53.41, 54.64, 55.66, 56.68], // clock-like accents during the stall on the hall runner
    PUSH: 57.1,        // crescendo starts: robot vacuum pushes the ball toward the stairwell
    PINCH: 60.0,       // peak: ball pinched against the newel post
    POP: 61.58,        // DROP after 1.5 s near-silence (tiny blip at 61.16): ball squirts out onto the banister
    STEPS: [68.57, 69.38, 70.22, 71.03, 71.87, 72.68, 73.51, 74.33, 74.75, 75.16], // accents: stair bounces
    DEN: 75.2,         // ball reaches the den floor
    TRAP: 83.4,        // energy lifts: mousetrap
    PIANO_END: 88.0,
    FAST: 94.5,        // loudest/brightest stretch before the breakdown: too much speed
    BREAK: 102.0,      // breakdown: false safety. paired accents:
    ROCK: [102.35, 102.77, 104.0, 104.42, 105.65, 106.07, 106.88, 107.3],
    DARK: 107.6,       // bass returns, muffled and dark: the bowling ball comes down the stairs (thud on each beat from 108.14)
    LAUNCH: 114.29,    // CLIMAX hit: bowling ball lands on the plank, ball catapulted up the well
    FANHIT: 116.1,
    PLATES: 118.77,    // ball lands on the dining table among the plates
    TICKS2: [122.11, 122.53, 122.93, 123.76, 124.18, 124.6, 125.02, 125.43, 125.85], // diminishing rebounds
    LASTHIT: 140.78,   // last soft contact
    BOOM: 144.1,       // final low boom: the cat lands on the table
    TAPS: [146.87, 147.28], // two last tiny notes
    STILL: 147.6,      // ball at complete rest from here
    END: 149.2,
  },

  // ----- ball boundary conditions between sequences: position (centre) at the hand-over times. velocities in cm/s. -----
  HAND: {
    start:   { t: 0,      p: V(232, 79.2, 196) },                       // at rest on the table
    contact: { t: 13.58,  p: V(232, 79.2, 196) },
    counter: { t: 20.0,   p: V(436, 93.2, 200), v: V(190, -160, 0) },   // lands on counter just inside the hatch, heading east
    spoon:   { t: 43.10,  p: V(668, 54.2, 200), v: V(40, 430, 330) },   // leaves the spoon bowl: up and south toward the kitchen door
    console: { t: 46.0,   p: V(655, 98, 529), v: V(-5, -150, 330) },    // strikes the bowling ball (centre (655, 91.3, 541), r 10.8) on the console
    den:     { t: 75.2,   p: V(-290, -416.8, 455), v: V(-90, 0, -130) },// just off the last tread, rolling north-west across the den floor
    launch:  { t: 114.29, p: V(-104, -414, 480), v: V(-30, 1500, 0) },  // catapulted up the well
    end:     { t: 149.2,  p: V(222.3, 79.2, 155.15) },                       // at rest on the table again (final rest from T.STILL)
  },
};
// helix helper for the staircase: angle th (rad, 0 = east, increasing = descending, towards south first), radius r
B.stair = (th, r) => V(B.STAIR.cx + r * Math.cos(th), -(th / (Math.PI * 2)) * 16 * B.STAIR.rise, B.STAIR.cz + r * Math.sin(th));
// centre of the ball when it rides the INNER brass handrail at helix angle th (rail axis is 92 above the tread line, radius 2.2)
B.rail = (th) => { const p = B.stair(th, B.STAIR.rIn); p.y += 92 + 2.2 + B.R; return p; };
// tread i (1..23) spans angles [(i-1), i] * PI/8 and its top is at y = -i*17.5. The den floor (-420) follows tread 23.
B.tread = (i) => ({ th0: (i - 1) * Math.PI / 8, th1: i * Math.PI / 8, y: -i * B.STAIR.rise });
// World clock: the house's ambient motion (fan, pendulum, dust) runs on tau(t). It equals t except for the film's one
// bullet-time passage (the glide from the clock to the table, 116.45-118.77), where the world runs at ~1/7 speed.
{ const A = 116.45, Bq = 118.6, C = 118.77, slow = .14, sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const rate = (t) => t < A ? 1 : t < A + .15 ? 1 - (1 - slow) * sm((t - A) / .15) : t < Bq ? slow : t < C ? slow + (1 - slow) * sm((t - Bq) / (C - Bq)) : 1;
  let lost = 0; for (let t = A; t < C; t += .001) lost += (1 - rate(t)) * .001; const LOST = lost;
  B.tau = (t) => { if (t <= A) return t; if (t >= C) return t - LOST; let x = A; for (let u = A; u < t; u += .002) x += rate(u) * .002; return x; };
  B.rate = rate; }
B.frame = (t) => Math.round(t * B.FPS);
export default B;

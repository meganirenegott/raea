// s06 — UP THE WELL AND HOME (114.29–149.2).
// Catapult up the stairwell, the ceiling fan bats it down the hall, it rings the grandfather clock, glides in bullet
// time through the arch, lands on the plate stack that has leaned since 14.6, loses its energy contact by contact,
// creeps to the north brink of the table, and comes to rest as the cat lands (144.10) and the music dies.
import { THREE, V, TAU, clamp, lerp, ramp, smooth, easeOut, easeIn, ring, ringSin, hop, hitSquash, box, cyl, group, mat } from '../lib.js';
import B from '../bible.js';

const T0 = B.T.LAUNCH, T1 = 149.3, TOP = 76, R = B.R, Y = TOP + R, UP = V(0, 1, 0), BEAT = B.BEAT;
const tFan = 115.91, tClock = 116.31, tPl = B.T.PLATES, tBoom = B.T.BOOM;
const P_L = B.HAND.launch.p.clone(), APEX = V(-159, 232, 441), CLK = V(204, 132, 532.2), PLT = V(283.5, 95.6, 234);
// bounces after the plates (diminishing, restitution ~.75), then rolling stages
const K = [[tPl, PLT], [119.19, V(274.5, Y, 222)], [119.61, V(266, Y, 214.5)], [120.23, V(252, Y, 215.2)], [120.69, V(242, Y, 215.6)], [121.03, V(235, Y, 215.8)], [121.28, V(230.5, Y, 216)], [121.46, V(227.5, Y, 216)], [121.58, V(225.7, Y, 216)]];
const tMill = 129.15, M1 = V(209.9, Y, 215.5);           // gives its last momentum to the fallen pepper mill, stops dead
const tTap = 133.72;                                     // the wobbling rice bowl walks into it: one last push
const tCandle = 139.11, CN = V(222, Y, 161.25);          // stopped by the candle lying along the north edge; the candle rolls off (floor at 140.78)
const PRE = V(222.3, Y, 157.0), FIN = B.HAND.end.p.clone(); // rest before the boom; final rest (overhanging the brink)
const gRise = 2 * (APEX.y - P_L.y) / Math.pow(tFan - T0, 2);
const expo = (u, k) => (1 - Math.exp(-k * u)) / (1 - Math.exp(-k));   // rolling resistance: fast then crawling, small end speed
function path(t) {
  if (t < tFan) { const tt = t - T0, T = tFan - T0, u = tt / T, p = P_L.clone().lerp(APEX, smooth(u) * .5 + u * .5); p.y = P_L.y + gRise * T * tt - .5 * gRise * tt * tt; return p; }
  if (t < tClock) return hop(t, tFan, tClock, APEX, CLK);
  if (t < tPl) return hop(B.tau(t), B.tau(tClock), B.tau(tPl), CLK, PLT);            // true ballistics in WORLD time (bullet time on screen)
  for (let i = 0; i < K.length - 1; i++) if (t < K[i + 1][0]) return hop(t, K[i][0], K[i + 1][0], K[i][1], K[i + 1][1]);
  if (t < tMill) return K[K.length - 1][1].clone().lerp(M1, expo((t - 121.58) / (tMill - 121.58), 2.2));
  if (t < tTap) { const p = M1.clone(); p.x += .35 * (1 - Math.exp(-(t - tMill) * 3)); return p; }                    // dead stop, a hair of recoil
  if (t < tCandle) { const a = M1.clone(); a.x += .35; return a.lerp(CN, expo((t - tTap) / (tCandle - tTap), 2.6)); }
  if (t < 142.8) return CN.clone().lerp(PRE, expo((t - tCandle) / (142.8 - tCandle), 2.4));
  if (t < tBoom) return PRE.clone();
  // the boom: a hop off the jolted table, a roll toward the brink, a hang, a retreat, two last ticks
  const p = PRE.clone(), s = t - tBoom;
  p.y += Math.max(0, .9 * Math.sin(Math.PI * clamp(s / .2))) + Math.max(0, .25 * Math.sin(Math.PI * clamp((s - .2) / .11)));
  let z = lerp(PRE.z, 154.7, easeOut(clamp(s / 1.3), 2.2)); z = lerp(z, 155.3, smooth((t - 145.5) / .9)); z = lerp(z, 155.05, smooth((t - 146.87) / .28)); z = lerp(z, FIN.z, smooth((t - 147.28) / .3));
  p.z = z; p.x = lerp(PRE.x, FIN.x, clamp(s / 3)); return p;
}
const HITS = [[tFan, .36, V(1, 0, .2).normalize()], [tClock, .4, V(0, 0, -1)], [tPl, .38, UP], ...K.slice(1).map(([t], i) => [t, .3 * Math.pow(.72, i), UP]), [tBoom + .2, .08, UP]];
function ball(t) {
  const p = path(t), o = { p }; let sq = 0, n = null;
  for (const [th, amt, nn] of HITS) { const slow = th === tPl || th === tClock ? 1 : 1; const s = hitSquash(t, th, amt, .025 * slow, .1 * slow); if (s > sq) { sq = s; n = nn; } }
  const rolling = t >= 121.58 && !(t >= tBoom && t < tBoom + .31);
  if (sq > 0) { o.sq = sq; o.axis = n; }
  else if (!rolling) { const v = path(t + .004).sub(path(t - .004)).multiplyScalar(125), sp = v.length() / Math.max(.14, B.rate(t)); if (sp > 300) { o.sq = -clamp((sp - 300) / 5000, 0, .2); o.axis = v.normalize(); } }
  if (rolling) o.n = UP;
  if (t >= T0 && t < T0 + .01) o.w = V(0, 0, 9);          // the plank flicks it with a slow tumble
  if (t >= tFan && t < tFan + .01) o.w = V(8, -30, 4);    // the blade puts side-spin on it
  if (t >= tClock && t < tClock + .01) o.w = V(-14, 6, 3);
  if (t > tClock && t < tPl) o.w = V(-14, 6, 3).multiplyScalar(B.rate(t)); // spin slows with the world in bullet time
  return o;
}

// ---------- props ----------
let S, shards = [], bowlSpin = 0;
const DEST = { 3: V(252, TOP, 198), 5: V(238, TOP, 190), 7: V(270, TOP, 186) };            // plates that stay on the table
const FALL = { 4: [V(288, 0, 262), 119.61], 6: [V(322, 0, 226), 120.05], 8: [V(300, 0, 266), 120.47] }; // plates that go over the edge: [floor point, crash time]
const SETTLE = { 0: 122.11, 1: 122.11, 2: 122.11, 3: 122.93, 5: 124.18, 7: 125.43 };       // when each wobbling plate finally claps flat
const BOWL_AT = V(197, TOP, 229.5), BOWL_TAP = V(203, TOP, 223);
function build(ctx) {
  S = ctx.shared; const M = ctx.M;
  for (const i of [4, 6, 8]) { const set = []; for (let k = 0; k < 5; k++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 6.6, 1, 6, 1, false, k * TAU / 5, TAU / 5 - .08), i % 3 === 1 ? M.ceramicBlue : M.ceramic); g.castShadow = g.receiveShadow = true; g.visible = false; ctx.scene.add(g); set.push(g); } shards.push([i, set]); }
}
function update(t, ctx) {
  const S = ctx.shared;
  // the bowling ball stays where it landed: on the driven-down west end of the plank (a small dead bounce, then still)
  if (t >= T0 && S.bowl && S.plank && S.plank.userData.plankPt) { const d = S.plank.userData, p = d.plankPt(-27, d.PL.th + 10.8, d.PL.a1), s2 = t - T0; p.y += 2.4 * Math.abs(Math.sin(s2 * 16)) * Math.exp(-s2 * 9); S.bowl.position.copy(p); }
  // the clock: rung at 116.31. It rocks on its feet; the pendulum goes wild, then calms.
  if (t >= tClock && S.clock) { const w = B.tau(t), w0 = B.tau(tClock); S.clock.root.rotation.x = .045 * ring(w, w0, 1.3, .9); S.clock.pendulum.rotation.z += .5 * ringSin(w, w0, 2.2, .5); } else if (S.clock) S.clock.root.rotation.x = 0;
  if (t < 118.5 || !S.plates) { for (const [, set] of shards) set.forEach(g => g.visible = false); return; }
  const pl = S.plates, at = S.platesAt, s = t - tPl;
  pl.forEach((g, i) => {
    g.visible = true; const y0 = TOP + i * 1.25;
    if (i < 3) {                       // the bottom three stay, shunted and chattering until 122.11
      const k = s < 0 ? 0 : Math.exp(-s * 1.1) * (t < SETTLE[i] ? 1 : 0); g.position.set(at.x + (s > 0 ? .8 * i : 0), y0 + .3 * k * Math.abs(Math.sin(s * 19 + i)), at.z + (s > 0 ? -.6 * i : 0)); g.rotation.set(.1 * k * Math.sin(s * 17 + i * 2), i * .7, .1 * k * Math.cos(s * 15 + i));
    } else if (DEST[i]) {              // slides out across the table, then rocks on its rim in time with the beat until it claps flat
      const d = DEST[i], a = easeOut(clamp(s / (.7 + i * .06)), 2.5), ts = SETTLE[i], amp = t < ts ? .19 * Math.pow(clamp((ts - t) / (ts - tPl)), .7) : 0, ph = Math.PI * (t - ts) / BEAT + i;
      g.position.set(lerp(at.x, d.x, a), lerp(y0, TOP, a) + 9 * Math.abs(amp) * Math.abs(Math.cos(ph)) * .25, lerp(at.z, d.z, a));
      g.rotation.set(amp * Math.sin(ph) + .03 * ring(t, ts, 9, 14), i * .7 + 5 * a + (t < ts ? .8 * (t - tPl) : .8 * (ts - tPl)), amp * Math.cos(ph));
    } else if (FALL[i]) {              // slides to the edge, tips, tumbles to the floor and breaks
      const [f, tc] = FALL[i], tf = tc - .39, edge = V(lerp(at.x, f.x, .45), TOP, lerp(at.z, f.z, .45));
      if (t < tf) { const a = easeIn(clamp(s / (tf - tPl)), 1.4); g.position.set(lerp(at.x, edge.x, a), lerp(y0, TOP, a), lerp(at.z, edge.z, a)); g.rotation.set(.1 * a, i * .7 + 2 * a, .25 * a * a); }
      else if (t < tc) { const u = (t - tf) / .39; g.position.set(lerp(edge.x, f.x, u), TOP - (TOP - 1.2) * u * u, lerp(edge.z, f.z, u)); g.rotation.set(.1 + 2.6 * u, i * .7 + 2, .25 + 1.9 * u); }
      else g.visible = false;
    } else if (i === 9) {              // the rice bowl: kicked off the top, skitters across the table spinning like a top
      const tl = 119.9, land = BOWL_AT, walk = smooth((t - 131.2) / (tTap - 131.2)), wob = t < 126 ? .05 * Math.exp(-(t - tl) * .8) : .05 + .3 * Math.pow(clamp((t - 126) / (132.47 - 126)), 2) * (1 - smooth((t - tTap) / (135.79 - tTap))), dead = t >= 135.79;
      const spin = t < tl ? 30 * s : 30 * (tl - tPl) + 26 * (1 - Math.exp(-(t - tl) * .22)) / .22, ph = TAU * (t - 126) * (1.2 + 1.6 * clamp((t - 126) / 9.8));
      if (t < tl) { const p = hop(t, tPl, tl, V(at.x, y0, at.z), V(land.x, TOP, land.z)); g.position.copy(p); g.rotation.set(.5 * Math.sin(s * 9), spin, .4 * Math.cos(s * 7)); }
      else { g.position.set(lerp(land.x, BOWL_TAP.x, walk), TOP + (dead ? 0 : 1.6 * wob), lerp(land.z, BOWL_TAP.z, walk)); g.rotation.set(dead ? 0 : wob * Math.sin(ph), spin, dead ? 0 : wob * Math.cos(ph)); }
    }
  });
  for (const [i, set] of shards) { const [f, tc] = FALL[i]; set.forEach((g, k) => { g.visible = t >= tc; if (t >= tc) { const a = easeOut(clamp((t - tc) / .7), 3), ang = k * TAU / 5 + i; g.position.set(f.x + Math.cos(ang) * (4 + 16 * a + 3 * k), .6 + 5 * Math.sin(Math.PI * clamp((t - tc) / .32)) * (k % 2 ? 1 : .5), f.z + Math.sin(ang) * (4 + 14 * a)); g.rotation.set(.2 * (1 - a) * k, ang + a * (k - 2), 0); } }); }
}

// ---------- camera ----------
const mix = (a, b, u) => a.clone().lerp(b, u);
function camera(t, ctx) {
  const b = path(t);
  if (t < 114.62) {         // F1a: the same clean profile as the last den frame: the plank slams, the ball is gone upward, the camera is left behind
    const s2 = t - T0, k = Math.exp(-s2 * 7), sh = 1.6 * k; return { shot: 's06A', pos: V(-138 + sh * Math.sin(s2 * 70), -397 + sh * Math.cos(s2 * 83), 602), look: V(-152, lerp(-392, b.y, .1 * easeOut(clamp(s2 / .33), 2)), 480), fov: 44, near: 2 };
  }
  if (t < 115.22) {         // F1b: from the top of the well, straight down: the ball comes up at the lens; far below, the bowling ball sits on the plank
    const u = ramp(t, 114.62, 115.22); return { shot: 's06A2', pos: V(-196, lerp(40, 214, u), 508), look: V(lerp(b.x, -160, .25), b.y, lerp(b.z, 480, .25)), fov: lerp(50, 44, u), near: 2, roll: .15 * u };
  }
  if (t < tClock) {         // F2: under the hall ceiling: the ball rises to the blades, hangs, is batted past us down the hall (the pan whips with it)
    const u = ramp(t, 115.22, tFan); const e = ramp(t, tFan, tClock); return { shot: 's06B', pos: V(-44, 252, 506), look: mix(V(lerp(-150, b.x, .8), lerp(215, b.y, .85), lerp(465, b.z, .8)), b, e), fov: lerp(52, 44, e), near: 2 };
  }
  if (t < tPl) {            // F3: bullet time. We sail after the ball through the arch into the sun; the leaning plates wait dead ahead
    const u = (t - tClock) / (tPl - tClock), e = smooth(u), off = mix(V(-34, 16, 46), V(-52, 20, 30), e).multiplyScalar(lerp(1, .82, e));
    return { shot: 's06C', pos: b.clone().add(off), look: mix(b, PLT, .32 + .2 * e), fov: lerp(46, 38, e), near: 2, roll: -.07 * Math.sin(Math.PI * u) };
  }
  if (t < 121.58) {         // F4: just off the south-east corner: the stack bursts in the foreground, plates sail past us to the floor, the bowl skitters away, the ball bounces off west
    const u = ramp(t, tPl, 121.58); return { shot: 's06D', pos: V(326 + 4 * u, 99 + 3 * u, 270 + 3 * u), look: V(lerp(268, b.x, .3), lerp(88, b.y, .22) + .45 * Math.max(0, b.y - 100), lerp(224, b.z, .35)), fov: lerp(56, 42, u), near: 1 };
  }
  if (t < 126.2) {          // F5: a low crawl beside the ball while the plates clap flat one by one behind it
    const u = ramp(t, 121.58, 126.2); return { shot: 's06E', pos: V(b.x + 7 - 5 * u, 81.6 + 1.2 * u, b.z + 21 + 3 * u), look: V(b.x + 5, 81, b.z - 10), fov: lerp(44, 38, u), near: .5 };
  }
  if (t < 132.47) {         // F6: from above: the whole quiet table. The ball creeps to the fallen mill, hands over its motion and stops. The bowl has not stopped.
    const u = ramp(t, 126.2, 132.47); return { shot: 's06F', pos: V(211 - 4 * u, 131 - 9 * u, 251 - 4 * u), look: V(211, 76, 213), fov: lerp(41, 33, u), near: 2 };
  }
  if (t < tCandle - .5) {   // F7: low along the north edge: the bowl taps it, it rolls toward us, toward the candle, the edge, the drop
    const u = ramp(t, 132.47, tCandle - .5); return { shot: 's06G', pos: V(258 - 5 * u, 81.4, 147.5 + 2 * u), look: V(lerp(b.x, 222, .5), 80, lerp(b.z, 170, .6)), fov: lerp(40, 34, u), near: .5 };
  }
  if (t < 143.86) {         // F8: macro at the brink: candle, ball, edge, and the floor a long way down
    const u = ramp(t, tCandle - .5, 143.86); return { shot: 's06H', pos: V(239 - 3 * u, 80.6 + .8 * u, 146.2 + .8 * u), look: V(lerp(222, b.x, .5), 79 - 1.5 * (1 - u), lerp(159, b.z, .7)), fov: lerp(36, 30, u), near: .5 };
  }
  // F9: the opening, mirrored: the ball at the brink in the foreground, the west end of the table beyond. The cat lands. Nobody moves.
  const u = ramp(t, 143.86, 149.2); return { shot: 's06I', pos: V(250 - 2.5 * u, 82.6 - .5 * u, 141 + 1.5 * u), look: V(lerp(200, 206, u), 84 - u, lerp(176, 172, u)), fov: lerp(39, 36, u), near: .5 };
}
function lighting(t) {
  if (t < 115.22) return { sun: 0, hemi: .9, hemiSky: 0x8fa6d6, hemiGround: 0x3a3048, exposure: 1.25, key: { pos: V(-160, -170, 480), target: V(-130, -420, 480), i: 9, color: 0xffd9a0, angle: .8 }, points: [{ pos: V(-160, 215, 480), i: 9, color: 0xffe2b0 }], fog: 0x141a2a, vignette: .42 };
  if (t < tClock) return { sun: 7, hemi: 1.5, exposure: 1.15, points: [{ pos: V(-160, 215, 480), i: 5, color: 0xffe2b0 }, { pos: V(120, 186, 540), i: 2.5 }], shadowSize: 300 };
  const dusk = ramp(t, 126, 147);   // the afternoon runs out with the ball's energy
  return { sun: 7.5 - 1.6 * dusk, hemi: 1.5 - .25 * dusk, exposure: 1.18 - .05 * dusk, shadowSize: 200, points: [{ pos: V(210, 170, 200), i: 2.2 + 1.2 * dusk, color: 0xffd9a0 }, { pos: V(210, 186, 540), i: 2 }], tint: [1 + .03 * dusk, 1, 1 - .05 * dusk], vignette: .36 + .1 * dusk, fade: 1 - ramp(t, 148.8, 149.18) };
}
export default { id: 's06-finale', t0: T0, t1: T1, build, update, ball, camera, lighting };

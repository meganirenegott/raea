// s01 — THE DECISION (0–13.58). The ball does not move. The cat notices it, studies it, almost acts, changes its mind,
// compresses for an unreasonable time and pounces. This file owns the camera and light of the opening; the cat's acting
// for the whole film lives in ../cat.js and is driven from update() here on every frame.
import { V, clamp, lerp, smooth, smoother, ramp } from '../lib.js';
import B from '../bible.js';

const BALL = B.HAND.start.p, UP = V(0, 1, 0), mix = (a, b, u) => a.clone().lerp(b, u);
const SHOTS = [
  { id: 's01-macro', t0: 0, cam(t) {       // on-axis macro: the ball hides the cat; pull back, rise, lengthen the lens: the cat rises over the ball's horizon
    const u = smoother(clamp((t - .8) / 2.6));
    return { pos: mix(V(240.6, 78.5, 196.4), V(268, 83.5, 190.5), u), look: mix(V(232, 79.4, 196), V(205, 82.6, 196.4), u), fov: lerp(48, 21, u), near: .5 }; } },
  { id: 's01-face', t0: 3.5, cam(t, ctx) { // long lens on the sleeping face over the ball's shoulder: the ear, the eyes, the head; slow push, lazy follow
    const u = (t - 3.5) / 3.45, c = ctx.cat, h = (c.headAt(t - .04).y + c.headAt(t - .14).y + c.headAt(t - .26).y) / 3;
    return { pos: V(262, 82, 188.5), look: V(177.5, h + .5, 196), fov: 11.4 - 1.6 * u, near: 1 }; } },
  { id: 's01-orbit', t0: 6.95, cam(t) {    // the false start, then a slow orbit round the ball into three-quarter profile as the crouch winds up
    const u = smoother(clamp((t - 8.5) / 3.1)), k = .06 * ramp(t, 6.95, 8.5), a = lerp(-.38, -1.2, u) - k, r = lerp(54, 66, u);
    return { pos: V(212 + r * Math.cos(a), lerp(81, 80.3, u), 196 + r * Math.sin(a)), look: V(lerp(187, 203, u), lerp(84, 83, u), 196), fov: lerp(28, 38, u), near: 1 }; } },
  { id: 's01-loom', t0: 11.6, cam(t) {     // head-on, long: flattened ears, blown pupils, the rump wiggling above the head. Subtle dolly zoom.
    const u = clamp((t - 11.6) / 1.35), x = lerp(255, 266, smooth(u)), d0 = 255 - 181, d = x - 181;
    return { pos: V(x, 83, 188), look: V(181, 84.2, 196), fov: 2 * Math.atan(Math.tan(13.6 * Math.PI / 360) * d0 / d) * 180 / Math.PI, near: 1 }; } },
  { id: 's01-launch', t0: 12.95, cam(t) {  // locked-off low profile: stillness, then the whole cat crosses the frame; paw meets ball at the cut
    return { pos: V(197, 79.4, 127), look: V(192, 84, 196), fov: 44, near: 1 }; } },
];
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.t0) s = q; return s; };

export default {
  id: 's01-decision', t0: 0, t1: 13.58,
  build(ctx) {},
  update(t, ctx) { ctx.cat.update(t); },
  ball(t) { return { p: BALL.clone(), n: UP }; },
  camera(t, ctx) { const s = shotAt(t), c = s.cam(t, ctx); c.shot = s.id; return c; },
  lighting(t) {
    const s = shotAt(t).id, face = s === 's01-face' || s === 's01-loom';
    return { sun: 7.5, hemi: 1.5, exposure: 1.15, shadowSize: 150, shadowFocus: V(200, 76, 196), vignette: .38, bloom: .55,
      key: { pos: V(300, 150, 140), target: V(185, 82, 196), i: face ? 9 : 7, color: 0xffe6c8, angle: .5, penumbra: .8 } };
  },
};

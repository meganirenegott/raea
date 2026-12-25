// Blocking stub: ball travels through timed waypoints, camera trails it. Replaced sequence by sequence.
import { V, waypoints, clamp } from '../lib.js';
export function stub(id, t0, t1, pts, cam = V(-90, 45, 120)) {
  return { id, t0, t1, ball(t) { return { p: waypoints(t, pts), n: null }; },
    camera(t) { const p = waypoints(t, pts); return { pos: p.clone().add(cam), look: p, fov: 38 }; } };
}

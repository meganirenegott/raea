// THE CAT: a procedural, articulated tuxedo cat. Everything is a pure function of recording time t.
//   createCat(ctx) -> { root, update(t), setPose(partialPose|null), poseAt(t), headAt(t), marks }
// Rig: one lofted torso+neck skin re-shaped every frame along a spine curve (hip, waist, chest, neck), shoulder blades
// that rise and slide under that skin with fore-leg load, four 2-bone IK legs (+ hind metatarsus) with toe'd paws, a head
// (single blended skin: skull, cheeks, muzzle), jaw, swivelling ears, shader eyes with dilating slit pupils and lids,
// whiskers, and a tail chain whose segments are driven from the body's motion at earlier times (follow-through).
// Choreography lives in poseAt(t): keyed tracks per channel; paws are planted (piecewise constant) between steps.
import { THREE, V, TAU, clamp, lerp, smooth, ramp, pulse, hash, hop, texNoise, tex } from './lib.js';
import B from './bible.js';
import { SEQS } from './seq/index.js';

export const CAT_OPTS = { landing: true };   // the optional cameo on the stair-top landing (100..116.5)
const G = B.TABLE.top, Y = new THREE.Vector3(0, 1, 0);
const TB = B.TABLE, TX0 = TB.cx - TB.w / 2, TX1 = TB.cx + TB.w / 2, TZ0 = TB.cz - TB.d / 2, TZ1 = TB.cz + TB.d / 2;
const groundAt = (x, z) => (x > TX0 && x < TX1 && z > TZ0 && z < TZ1) ? G : 0;
const p = (x, h, z = 196) => [x, G + h, z];

// ---------------------------------------------------------------- tracks
const mixA = (a, b, u) => typeof a === 'number' ? a + (b - a) * u : a.map((x, i) => x + (b[i] - x) * u);
const EASE = {
  s: smooth, l: (u) => u, i: (u) => u * u, o: (u) => 1 - (1 - u) * (1 - u), i3: (u) => u * u * u, o3: (u) => 1 - Math.pow(1 - u, 3),
  b: (u) => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2),        // overshoot and settle
};
function track(keys) {
  const n = keys.length;
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0; while (keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1];
    return mixA(a[1], b[1], EASE[b[2] || 's'](clamp((t - a[0]) / (b[0] - a[0]))));
  };
}
// paw track: entries [tLift, tDown, pos | fn(t), lift]. The paw holds entry i's position from tDown; it travels there
// (arc of height `lift`) during [tLift, tDown]. A static entry is a plant: it cannot slide.
function pawTrack(ents) {
  const ev = (e, t) => typeof e[2] === 'function' ? e[2](t) : e[2];
  return (t) => {
    let i = 0; while (i + 1 < ents.length && ents[i + 1][0] <= t) i++; const e = ents[i], b = ev(e, t);
    if (i === 0 || t >= e[1]) return b.slice();
    const a = ev(ents[i - 1], t), u = (t - e[0]) / (e[1] - e[0]), q = mixA(a, b, smooth(u)); q[1] += (e[3] ?? 1.6) * Math.sin(Math.PI * u); return q;
  };
}
const burst = (t, t0, t1, f, amp) => (t < t0 || t > t1) ? 0 : amp * Math.sin(TAU * f * (t - t0)) * Math.sin(Math.PI * (t - t0) / (t1 - t0));
const hdir = (hip, chest) => { let x = chest[0] - hip[0], z = chest[2] - hip[2]; const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };

// the ball, wherever the film has put it (pure: asks the owning sequence)
let CTX = null;
function ballRaw(t) {
  try { t = clamp(t, 0, B.DURATION - 1e-3); for (const s of SEQS) if (t >= s.t0 && t < s.t1) { const r = s.ball(t, CTX); const q = r.isVector3 ? r : r.p; return [q.x, q.y, q.z]; } } catch (e) { /* fall through */ }
  const q = t < 60 ? B.HAND.start.p : B.HAND.end.p; return [q.x, q.y, q.z];
}
const ballSm = (t) => { const a = ballRaw(t), b = ballRaw(t - .07), c = ballRaw(t - .14); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]; };

// procedural gait: body follows a timed path, feet are planted under it and step in a fixed cycle (never slide)
function makeGait(o) { // {t0, T, d, ph[4], start[4], path(t)->[x,z], L, lift, hC, hH, ground}
  const cg = (t) => { if (t >= o.t0) return o.path(t); const a = o.path(o.t0), b = o.path(o.t0 + .05), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = (o.v0 || 70) * (o.t0 - t) / l; return [a[0] - (b[0] - a[0]) * k, a[1] - (b[1] - a[1]) * k]; };
  const hg = (t) => { const c = cg(t); let lo = t - 1.5, hi = t; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, q = cg(m); if (Math.hypot(c[0] - q[0], c[1] - q[1]) > o.L) lo = m; else hi = m; } return cg(lo); };
  const home = (i, t) => { const c = cg(t), h = hg(t), l = Math.hypot(c[0] - h[0], c[1] - h[1]) || 1, dx = (c[0] - h[0]) / l, dz = (c[1] - h[1]) / l, s = (i % 2 ? 1 : -1), f = i < 2, b = f ? c : h, lat = (f ? 3.3 : 3.8) * s, fw = f ? 1.5 : 2; return [b[0] + dx * fw - dz * lat, o.ground, b[1] + dz * fw + dx * lat]; };
  const foot = (i) => (t) => {
    const c = (t - o.t0) / o.T + o.ph[i], n = Math.floor(c), f = c - n, plant = (k) => (k - o.ph[i]) <= 1e-9 ? o.start[i] : home(i, o.t0 + (k - o.ph[i] + o.d / 2) * o.T);
    if (t < o.t0) return o.start[i]; if (f < o.d) return plant(n);
    const u = (f - o.d) / (1 - o.d), a = plant(n), b = plant(n + 1), e = smooth(u); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e) + o.lift * Math.sin(Math.PI * u), lerp(a[2], b[2], e)];
  };
  const body = (t) => { const c = cg(t), h = hg(t), w = TAU * 2 * (t - o.t0) / o.T; return { chest: [c[0], o.ground + o.hC + .5 * Math.sin(w), c[1]], hip: [h[0], o.ground + o.hH + .5 * Math.sin(w + 1.2), h[1]] }; };
  return { foot, body };
}
const pathXZ = (keys) => { const f = track(keys); return f; };

// ================================================================ SCENE 1: the table (0 .. 23)
const S1 = (() => {
  const TS = 19.36, BAT = [301, G + 3.2, 168.5];           // the second bat (director's cue)
  // ---- body before the launch: absolute keys
  const hipA = track([[0, p(148, 6.6)], [4.5, p(148, 6.6)], [5.4, p(148.6, 6.9, 196.3)], [6.92, p(148.6, 6.9, 196.3)],
    [7.3, p(153, 9.6), 'o'], [7.5, p(153, 9.4)], [7.95, p(148.4, 6.8)], [8.7, p(148.4, 6.8)], [9.6, p(150.5, 10.2)], [11.4, p(151.8, 12.4)], [12.6, p(152.4, 13.6)], [13.18, p(152.4, 13.6)],
    [13.27, p(150.6, 11.4)], [13.36, p(166, 17), 'i'], [13.46, p(181, 19.5), 'l'], [13.58, p(197, 18.5), 'l']]);
  const chestA = track([[0, p(166, 6.9)], [4.3, p(166, 6.9)], [4.75, p(166.4, 8)], [5.3, p(166.4, 8)], [6.6, p(167, 7.8, 196.3)], [6.98, p(167, 7.8, 196.3)],
    [7.3, p(171.5, 9.6), 'o'], [7.5, p(171.3, 9.4)], [7.95, p(166.5, 8.2)], [8.7, p(166.5, 8.2)], [9.6, p(168.2, 6.8)], [12.6, p(169, 6.3)], [13.18, p(169, 6.3)],
    [13.27, p(167.6, 5.9)], [13.36, p(183, 12, 196.5), 'i'], [13.48, p(206.6, 17, 199), 'l'], [13.58, p(221, 15.5, 197.5), 'l']]);
  // ---- the skid (13.58 .. 16.45): chest path + body length + yaw (the back end overtakes the front)
  const cx = (t) => t < 13.66 ? lerp(221, 229, (t - 13.58) / .08) : t < 15.55 ? 229 + 63 * (1 - Math.pow(1 - (t - 13.66) / 1.89, 2.4)) : cxB(t);
  const cxB = track([[15.55, 292], [15.63, 294.5, 'o'], [15.9, 291], [16.45, 289.5]]);
  const ch = track([[13.58, 15.5], [13.66, 11, 'l'], [13.75, 7.6, 'o'], [13.95, 8.6], [14.6, 7.8], [15.5, 7.4], [15.63, 6.6], [15.85, 7.4], [16.1, 9], [16.45, 12.5]]);
  const cz = track([[13.58, 197.5], [13.75, 196.2], [14.2, 197], [14.58, 199], [15.2, 197], [15.6, 196.3], [16.45, 196]]);
  const Lk = track([[13.58, 24.1], [13.7, 21, 'l'], [13.82, 18, 'l'], [13.95, 16.5], [14.6, 19], [15.5, 17], [15.64, 15.3], [15.9, 18.2], [16.45, 14]]);
  const psi = track([[13.84, 0], [14.0, -.87], [14.58, -1.15], [14.9, -.6], [15.3, -.3], [15.62, -.16], [16.3, 0]]);
  const hh = track([[13.58, 18.5], [13.7, 15, 'l'], [13.82, 10.5, 'l'], [13.95, 8], [14.5, 8.4], [15.5, 8], [15.66, 12.5, 'o'], [15.9, 8], [16.45, 6.9]]);
  const bodyF = (t) => { const c = [cx(t), G + ch(t), cz(t)], L = Lk(t), a = psi(t); return { chest: c, hip: [c[0] - L * Math.cos(a), G + hh(t), c[2] - L * Math.sin(a)] }; };
  // ---- sitting at the east end, the bat, the turn, the dive off the south side (absolute keys), then the trot
  const TT = 20.47, TD = 21.1, TG = 21.76;     // run west along the table, leap off the south edge between the chairs, trot to the hall
  const b0 = bodyF(16.45);
  const chestB = track([[16.45, b0.chest], [17.9, p(289.5, 12, 195)], [18.5, p(289.5, 9.6, 192)], [18.9, p(289.5, 9, 190)], [19.14, p(288.2, 7.6, 187)], [19.28, p(289.5, 8, 184)], [TS, p(292, 9, 182), 'i'], [19.5, p(293, 9.8, 182.5), 'o'], [19.95, p(290, 12, 190)],
    [20.1, p(290.5, 12, 201), 'l'], [20.22, p(285.5, 12.5, 209.5), 'l'], [20.34, p(277, 13.5, 210), 'l'], [20.45, p(272, 14.5, 207), 'l']]);
  const hipB = track([[16.45, b0.hip], [18.9, p(275.5, 6.9, 196)], [19.2, p(276, 8.6, 196.5)], [TS, p(277, 9.2, 196)], [19.95, p(276, 7.2, 196)],
    [20.1, p(277, 9, 194), 'l'], [20.22, p(282, 12, 193), 'l'], [20.34, p(288, 14.5, 196), 'l'], [20.45, p(289.4, 15.9, 199.5), 'l']]);
  const gaitT = makeGait({ t0: TT, T: .28, d: .5, ph: [.3, .8, .8, .3], L: 19, lift: 2.6, hC: 14.5, hH: 15.5, ground: G, v0: 100,
    path: pathXZ([[TT, [272, 207]], [20.75, [244, 219], 'l'], [20.98, [221, 231], 'l'], [TD, [215, 238], 'l'], [21.2, [214.5, 242], 'o']]),
    start: [[271.8, G, 210.6], [269.4, G, 204.4], [288.9, G, 204.8], [286.3, G, 197.6]] });
  const b1 = gaitT.body(TD);
  const chestD = track([[TD, b1.chest], [21.22, [214.5, G + 9, 252], 'l'], [21.5, [214, 15, 281], 'i'], [21.62, [214, 10.5, 287], 'o'], [TG, [214, 15.2, 293]]]);
  const hipD = track([[TD, b1.hip], [21.24, [216, G + 15, 236], 'l'], [21.38, [215, G + 10, 251], 'l'], [21.5, [214.5, 28, 268], 'l'], [21.64, [214, 21, 271.5], 'l'], [TG, [214, 16.87, 274], 'o']]);
  const gait = makeGait({ t0: TG, T: .32, d: .5, ph: [.3, .8, .8, .3], L: 19, lift: 3.2, hC: 15.2, hH: 16.4, ground: 0, v0: 95,
    path: pathXZ([[TG, [214, 293]], [22.2, [214, 335], 'l'], [22.7, [213, 385], 'l'], [23.2, [212, 435], 'l']]),
    start: [[217.5, 0, 290.5], [210.5, 0, 292.5], [218, 0, 276], [210, 0, 277.5]] });
  const body = (t) => { if (t < 13.58) return { hip: hipA(t), chest: chestA(t) }; if (t < 16.45) return bodyF(t); if (t >= TG) return gait.body(t); if (t >= TD) return { hip: hipD(t), chest: chestD(t) };
    const a = { hip: hipB(t), chest: chestB(t) }; if (t < TT) return a; const g = gaitT.body(t), w = ramp(t, TT, TT + .1); return { hip: mixA(a.hip, g.hip, w), chest: mixA(a.chest, g.chest, w) }; };
  const diveF = (s) => (t) => { const c = chestD(t); return [c[0] + s * 3.6, c[1] - 14, c[2] + 8]; }, diveH = (s) => (t) => { const h = hipD(t); return [h[0] + s * 4, h[1] - 12, h[2] - 2]; };
  // ---- skid paws: sliding with the body, front claws scrabbling
  const scr = track([[13.74, 0], [13.92, 1], [15.15, 1], [15.45, 0]]);
  const skidF = (s) => (t) => { const b = body(t), d = hdir(b.hip, b.chest), a = scr(t), ph = TAU * 7.5 * t + (s > 0 ? Math.PI : 0); const f = 6.5 + 2.6 * a * Math.sin(ph);
    return [b.chest[0] + d[0] * f - d[1] * s * 3.7, G + a * Math.max(0, 2.1 * Math.cos(ph)), b.chest[2] + d[1] * f + d[0] * s * 3.7]; };
  const skidH = (s) => (t) => { const b = body(t), d = hdir(b.hip, b.chest); return [b.hip[0] + d[0] * 4.5 - d[1] * s * 6.2, G, b.hip[2] + d[1] * 4.5 + d[0] * s * 6.2]; };
  // ---- the strike (13.58): toe tips of the right fore paw meet the ball's west side
  const STRIKE = [226.165, 80.82, 196];
  const flFly = track([[13.3, p(174.3, 0, 192.6)], [13.38, p(190, 8, 193), 'i'], [13.46, p(213, 16.5, 194.5), 'l'], [13.53, p(219.5, 10, 195.6), 'l'], [13.58, STRIKE, 'l'], [13.7, p(240, 0, 193.4), 'o']]);
  const frFly = track([[13.31, p(174.3, 0, 199.4)], [13.4, p(193, 8, 199.6), 'i'], [13.48, p(219, 16, 200.4), 'l'], [13.57, p(233, 9, 201), 'l'], [13.64, p(238, 0, 200.4), 'o']]);
  const hlFly = track([[13.4, p(158, 0, 189.2)], [13.5, p(170, 9, 190.5), 'i'], [13.62, p(193, 12, 191.5), 'l'], [13.76, p(217, 6, 191), 'l'], [13.86, p(229, 0, 190.5), 'o']]);
  const hrFly = track([[13.41, p(158, 0, 202.8)], [13.51, p(171, 9, 202), 'i'], [13.64, p(204, 12.5, 200.5), 'l'], [13.78, p(220, 6, 201), 'l'], [13.89, p(230.5, 0, 201.5), 'o']]);
  // ---- the bat (19.36): left fore paw sweeps low, east and slightly up, toes meet the ball's west side
  const BATP = [295.05, G + 1.5, 168.5];
  const flBat = track([[18.92, p(297, 0, 192.6)], [19.1, p(288, 7, 181)], [19.22, p(285.5, 5, 178.5)], [19.3, p(289, 1.2, 171.5), 'i'], [TS, BATP, 'l'], [19.45, p(302.5, 7, 167), 'o'], [19.62, p(299, 0, 180)]]);
  const HOOK_L = [305, G + .3, 192.6], HOOK_R = [305, G + .3, 200];
  const fl = pawTrack([[-1, -1, p(171.6, 0, 192.6)], [7.02, 7.22, p(177.5, 4.2, 192.8), 0], [7.52, 7.74, p(171.9, 0, 192.6), .4], [8.9, 9.04, p(174.3, 0, 192.6), 1.2], [13.3, 13.3, flFly], [13.7, 13.7, p(240, 0, 193.4)], [13.78, 13.86, skidF(-1), 0], [15.44, 15.52, HOOK_L, 1.5], [16.05, 16.2, p(297, 0, 192.6), 2.2],
    [18.92, 18.92, flBat], [19.62, 19.62, p(299, 0, 180)], [19.8, 19.95, p(296, 0, 188)], [20.08, 20.22, p(288.5, 0, 213), 2], [20.36, 20.47, p(271.8, 0, 210.6), 2], [TT, TT + .08, gaitT.foot(0), 0], [TD, TD + .1, diveF(1), 0], [21.46, 21.53, [217.5, 0, 290.5], 0], [TG, TG + .08, gait.foot(0), 0]]);
  const fr = pawTrack([[-1, -1, p(171.6, 0, 199.4)], [9.14, 9.28, p(174.3, 0, 199.4), 1.2], [13.31, 13.31, frFly], [13.64, 13.64, p(238, 0, 200.4)], [13.72, 13.8, skidF(1), 0], [15.47, 15.55, HOOK_R, 1.5], [16.22, 16.36, p(297.4, 0, 199.6), 2.2], [18.62, 18.76, p(298.2, 0, 193.4), 1.4],
    [19.97, 20.1, p(293.5, 0, 206), 2], [20.24, 20.4, p(269.4, 0, 204.4), 2], [TT, TT + .08, gaitT.foot(1), 0], [TD + .02, TD + .12, diveF(-1), 0], [21.48, 21.55, [210.5, 0, 292.5], 0], [TG, TG + .08, gait.foot(1), 0]]);
  const hl = pawTrack([[-1, -1, p(153.5, 0, 189.6)], [9.36, 9.5, p(155.5, 0, 189.2), 1], [10.5, 10.62, p(157, 0, 189.4), 1], [11.5, 11.6, p(158, 0, 189.2), .9], [13.4, 13.4, hlFly], [13.86, 13.86, p(229, 0, 190.5)], [13.9, 13.98, skidH(-1), 0],
    [15.72, 15.86, p(279, 0, 190.6), 1.2], [20.02, 20.18, p(284, 0, 193), 2], [20.3, 20.45, p(288.9, 0, 204.8), 2], [TT, TT + .08, gaitT.foot(2), 0], [21.2, 21.32, diveH(1), 0], [21.6, 21.68, [218, 0, 276], 0], [TG, TG + .08, gait.foot(2), 0]]);
  const hr = pawTrack([[-1, -1, p(153.5, 0, 202.4)], [9.86, 10, p(155.5, 0, 202.8), 1], [11.0, 11.12, p(157.2, 0, 202.6), 1], [12.04, 12.14, p(158, 0, 202.8), .9], [13.41, 13.41, hrFly], [13.89, 13.89, p(230.5, 0, 201.5)], [13.93, 14.01, skidH(1), 0],
    [15.9, 16.04, p(279, 0, 201.6), 1.2], [20.16, 20.32, p(286.3, 0, 197.6), 2], [TT, TT + .08, gaitT.foot(3), 0], [21.22, 21.34, diveH(-1), 0], [21.62, 21.7, [210, 0, 277.5], 0], [TG, TG + .08, gait.foot(3), 0]]);
  // ---- head (offsets from the chest: forward, up), face, ears, tail
  const hf = track([[0, 10], [4.3, 10], [4.65, 9, 'b'], [5.2, 9], [6.6, 11.2], [6.98, 11.2], [7.3, 12, 'o'], [7.5, 11.5], [7.95, 9.2], [8.7, 9.2], [9.6, 11.6], [12.6, 12.2], [13.27, 12], [13.4, 12.5], [13.58, 9.5], [13.75, 11.5], [14, 11], [15.5, 11], [15.63, 13.5, 'o'], [15.9, 11], [16.45, 8],
    [17.9, 8], [18.5, 9.5], [19.14, 8], [19.36, 9.5], [19.95, 8.5], [20.5, 10.5], [21.1, 10.5], [21.3, 12], [21.62, 9], [21.9, 10]]);
  const hu = track([[0, .7], [4.3, .7], [4.65, 6.5, 'b'], [5.2, 6.3], [6.6, 3.8], [6.98, 3.8], [7.3, 3.2, 'o'], [7.5, 3.4], [7.95, 7.2], [8.7, 7], [9.6, 2.2], [12.6, 1.1], [13.27, .9], [13.4, 3], [13.58, 3], [13.75, 2.2], [13.95, 5], [15.5, 5], [15.63, 1.5, 'o'], [15.9, 5.5], [16.45, 9.5],
    [17.9, 9], [18.5, 5], [19.14, 3.6], [19.36, 4.5], [19.6, 7], [19.95, 8.5], [20.5, 4.5], [21.1, 4], [21.3, 1], [21.62, 4], [21.9, 7.5]]);
  const arch = track([[0, 1.2], [7, 1.2], [7.3, .3], [7.95, 1.4], [8.7, 1.4], [9.6, 2.4], [12.6, 3.2], [13.27, 3.8], [13.36, 1.5], [13.5, -1.2], [13.6, -1], [13.78, 3.5], [14, 2], [15.5, 1.5], [15.64, 4.5], [15.9, 2], [16.45, 3], [18.9, 3], [19.36, 1], [19.95, 2.5], [20.5, 1.5], [21.1, 2], [21.3, -.5], [21.56, 1], [21.66, 3.5], [21.85, 1]]);
  const earL = track([[0, [1.05, .35]], [3.96, [1.05, .35]], [4.08, [-.12, 0], 'b'], [6.95, [0, 0]], [7.1, [-.15, 0]], [7.5, [.5, .25]], [7.95, [.4, .2]], [8.42, [.3, .15]], [8.6, [0, 0], 'b'], [8.8, [0, 0]], [10, [.1, .2]], [11.5, [.3, .52]], [12.5, [.45, .88]],
    [13.3, [.6, 1]], [15.6, [.6, 1]], [15.9, [.3, .4]], [16.5, [0, 0], 'b'], [19.3, [0, .1]], [19.4, [.4, .6]], [19.8, [0, .05]], [21, [.3, .5]], [21.7, [.25, .2]]]);
  const earR = track([[0, [1.05, .35]], [2.1, [1.05, .35]], [2.17, [1.3, .5]], [2.32, [1.05, .35]], [4.3, [1.05, .35]], [4.5, [0, 0], 'b'], [5.86, [0, 0]], [5.93, [.9, .15]], [6.0, [.1, 0]], [6.07, [.8, .1]], [6.16, [0, 0]], [6.95, [0, 0]], [7.1, [-.15, 0]], [7.5, [.55, .3]], [7.95, [.5, .2]], [8.1, [1.0, .1]], [8.42, [1.0, .1]], [8.58, [0, 0], 'b'], [8.8, [0, 0]], [10.2, [.1, .2]], [11.7, [.3, .5]], [12.5, [.45, .85]],
    [13.3, [.6, 1]], [15.6, [.6, 1]], [16, [.3, .4]], [16.6, [0, 0], 'b'], [17.3, [0, 0]], [17.36, [.8, .1]], [17.46, [0, 0]], [19.3, [0, .1]], [19.4, [.4, .6]], [19.85, [0, .05]], [21, [.3, .5]], [21.7, [.25, .2]]]);
  const lid = track([[0, .07], [4.22, .07], [4.5, 1, 'b'], [5.3, .86], [6.9, .82], [7.05, 1.1], [7.5, 1], [7.9, .8], [8.2, .8], [8.27, .08], [8.36, .85], [8.6, 1], [10, 1.08], [12.5, 1.18], [13.58, 1.2], [13.7, .55], [13.9, 1.15], [15.6, 1.15], [15.7, .5], [15.9, 1], [16.6, 1.1], [17.6, 1.1], [17.66, .1], [17.76, 1.1], [19.36, 1.2], [19.46, .7], [19.6, 1.05], [23.2, 1]]);
  const pupil = track([[0, .15], [4.5, .12], [4.9, .14], [5.4, .5, 'b'], [6.9, .42], [7.1, .8], [7.5, .75], [7.9, .35], [8.5, .4], [8.9, .55], [12.4, 1], [13.9, 1], [15.8, .9], [16.5, .7], [17.2, .95], [19.6, 1], [20.4, .6], [23.2, .5]]);
  const whisk = track([[0, .15], [4.5, .15], [4.95, 1, 'b'], [7.4, 1], [7.9, .5], [8.6, .6], [9.4, 1], [13.3, 1], [13.7, .3], [16.3, .5], [16.7, 1], [19.5, 1], [20, .6], [23.2, .6]]);
  const brow = track([[0, 0], [8.6, 0], [12, .3], [13.6, .3], [14, 0], [18.4, 0], [19, .3], [19.5, 0]]);
  const tilt = track([[5.8, 0], [6.3, .14], [6.9, .1], [7.05, 0], [17.2, 0], [17.6, .16], [18.4, .1], [18.9, 0]]);
  const breathAmp = track([[0, 1], [4.2, 1], [4.6, .6], [12.6, .5], [12.75, 0], [13.9, 0], [14.3, 1.2], [23.2, 1.2]]);
  const wigA = track([[9.9, 0], [10.6, .7], [11.6, 1.3], [12.45, 2.3], [12.62, 2.3], [12.76, 0]]);
  const wig2 = track([[18.9, 0], [19.0, 1], [19.2, 1.1], [19.28, 0]]);
  const tLift = track([[0, -.3], [7, -.3], [7.25, .25, 'o'], [7.9, -.1], [8.7, -.2], [12, -.12], [12.2, .1], [13.27, .1], [13.4, .45], [13.9, .5], [14.6, .2], [15.6, .9, 'o'], [16.2, -.1], [19.2, -.1], [19.4, .7], [19.9, .1], [20.5, .5], [21.1, .4], [21.6, 1], [22, 1.25]]);
  const tYaw = track([[0, 1], [6.95, 1], [7.25, .25, 'o'], [7.9, .5], [8.7, .4], [9.6, .1], [12, 0], [23.2, 0]]);
  const tCurlH = track([[0, .21], [6.95, .21], [7.25, .04], [7.9, .12], [8.7, .1], [9.6, .02], [12, 0]]);
  const tCurlV = track([[0, 0], [7, 0], [9.6, .05], [12.2, 0], [13.4, .03], [21.6, -.02], [22, -.05]]);
  const lashA = track([[8.8, 0], [9.2, .5], [11, .3], [12, .1], [12.1, 0]]);
  const wBall = track([[13.44, 1], [13.56, 0], [13.6, 0], [13.75, 1], [19.95, 1], [20.3, 0]]);       // (weight of looking AT the ball)
  const asleep = (t) => 1 - ramp(t, 4.28, 4.6), away = (t) => pulse(t, 7.95, 8.12, 8.38, 8.54);

  function pose(t, lite) {
    const b = body(t), hip = b.hip.slice(), chest = b.chest.slice();
    // the wiggle: hindquarters swing, accelerating; and a short one before the bat
    const A = wigA(t), tau = Math.max(0, t - 9.9), ph = TAU * (2.4 * tau + .15 * tau * tau * tau), w = A * Math.sin(ph);
    const A2 = wig2(t), w2 = A2 * Math.sin(TAU * 6 * (t - 18.9)), ws = w + w2;
    const d0 = hdir(hip, chest); hip[0] += -d0[1] * ws; hip[2] += d0[0] * ws; hip[1] += .12 * Math.abs(ws); chest[0] -= -d0[1] * .12 * ws; chest[2] -= d0[0] * .12 * ws;
    const br = breathAmp(t) * Math.sin(TAU * (t < 13.9 ? .36 * t : .36 * 13.9 + .85 * (t - 13.9))); chest[1] += .12 * br;
    const d = hdir(hip, chest), sway = pulse(t, 5.7, 6.1, 6.7, 6.95) * .9 * Math.sin(TAU * .95 * (t - 5.7)), chat = pulse(t, 18.0, 18.15, 18.8, 18.9);
    const hF = hf(t), hU = hu(t) + .1 * br + .12 * chat * Math.sin(TAU * 11 * t), hS = sway + .12 * ws;
    const head = [chest[0] + d[0] * hF - d[1] * hS, chest[1] + hU, chest[2] + d[1] * hF + d[0] * hS];
    let look;
    if (lite) look = [head[0] + d[0] * 30, head[1], head[2] + d[1] * 30];
    else {
      const bl = t < 13.4 ? [232, 79.2, 196] : ballSm(t), ah = [chest[0] + d[0] * 45, (t > 21.3 ? 6 : G + 4) + 2, chest[2] + d[1] * 45];
      const aim = mixA([bl[0] + 16, bl[1] - 1, bl[2]], bl, t < 13.5 ? 1 : wBall(t)); look = t > 19.9 ? mixA(ah, aim, wBall(t)) : aim;
      look = mixA(look, [chest[0] + 60, G + 3, 196], asleep(t)); look = mixA(look, [150, 92, 80], away(t));
    }
    const lash = lashA(t) * Math.sin(TAU * 1.15 * t) + burst(t, 7.35, 8.6, 2.2, .5) + burst(t, 12.1, 12.7, 9, .05) + .85 * pulse(t, 16, 16.5, 19, 19.25) * Math.sin(TAU * 1.25 * t) + .15 * ramp(t, 21.7, 22) * Math.sin(TAU * 2.9 * t);
    const tip = burst(t, 5.25, 5.8, 3, .7) + burst(t, 6.25, 6.85, 3.5, .9) + burst(t, 9.2, 9.5, 4, .5) + burst(t, 10.3, 10.6, 4, .5) + burst(t, 11.2, 11.45, 4, .4) + burst(t, 17.4, 18.9, 3, .6);
    const hook = pulse(t, 15.42, 15.52, 16.04, 16.14), batW = pulse(t, 19.24, 19.32, 19.42, 19.52);
    return {
      visible: t < 23.0, hip, chest, arch: arch(t), bend: 0, rollH: .09 * ws, rollC: -.02 * ws, fat: 1 + .1 * pulse(t, 13.68, 13.76, 13.8, 13.95), head, look, tilt: tilt(t),
      earL: earL(t), earR: earR(t), lid: lid(t), pupil: pupil(t), whisk: whisk(t) + .12 * chat * Math.sin(TAU * 13 * t), brow: brow(t), jaw: chat * (.5 + .5 * Math.sin(TAU * 11 * t)) * .7, breath: br,
      tail: { lift: tLift(t), yaw: tYaw(t) + lash, curlH: tCurlH(t), curlV: tCurlV(t), tip },
      paws: { fl: fl(t), fr: fr(t), hl: hl(t), hr: hr(t) }, hockAdd: [.3 * Math.max(0, ws) / 2.3, .3 * Math.max(0, -ws) / 2.3],
      pawO: { fl: [Math.max(hook, batW), hook > batW ? -.9 : 0, batW > 0 ? 0 : null], fr: [hook, -.9, null] },
    };
  }
  return { pose, TS, BATP };
})();

// ================================================================ SCENE 2: cameo on the stair-top landing (100 .. 116.5)
const S2 = (() => {
  const B0 = [-50, 0, 425], d = [-.894, .447], r = [-.447, -.894];      // facing the well (south-west)
  const at = (f, s, h) => [B0[0] + d[0] * f + r[0] * s, h, B0[2] + d[1] * f + r[1] * s];
  const TJ = 115.15, TR = 115.42;                                        // hop-turn, then the bolt east
  const chest = track([[100, at(2.5, 0, 15.5)], [107.5, at(2.5, 0, 15.5)], [108.2, at(4, 0, 13.5)], [114.25, at(4.5, 0, 12.5)], [114.5, at(0, 0, 15), 'o'], [TJ, at(0, 0, 13.5)], [TJ + .14, [-44, 23, 430]], [TR, [-38, 15, 434], 'i']]);
  const hip = track([[100, at(-7, 0, 6.9)], [114.3, at(-7, 0, 6.9)], [114.5, at(-9, 0, 7.5)], [TJ, at(-9, 0, 8)], [TJ + .14, [-50, 21, 428]], [TR, [-57, 15.5, 434], 'i']]);
  const path = (t) => { const k = Math.max(0, t - TR), s = 215 * k * k / (k + .2); return [-38 + s * .99, 434 + 28 * smooth(k / 1.1)]; };
  const st = [[-34.5, 0, 430.4], [-34.5, 0, 437.6], [-56, 0, 430], [-56, 0, 438]];
  const gait = makeGait({ t0: TR, T: .3, d: .24, ph: [0, .1, .5, .6], L: 19, lift: 5, hC: 15, hH: 16, ground: 0, v0: 120, path, start: st });
  const mk = (i, a) => pawTrack([[-1, -1, a], [TJ, TR - .02, st[i], 7], [TR, TR + .08, gait.foot(i), 0]]);
  const paws = [mk(0, at(8.5, -2.7, 0)), mk(1, at(8.5, 2.7, 0)), mk(2, at(.5, -5.6, 0)), mk(3, at(.5, 5.6, 0))];
  const wB = track([[114.2, 0], [114.45, 1], [TJ - .05, 1], [TJ + .1, 0]]);
  const ear = track([[100, [.2, 0]], [107.6, [0, 0]], [113, [.2, .3]], [114.3, [.3, .5]], [114.45, [.6, 1]], [116.6, [.6, 1]]]);
  const pup = track([[100, .45], [107.6, .6], [114.2, .7], [114.4, 1]]);
  function pose(t, lite) {
    const run = t >= TR, b = run ? gait.body(t) : { chest: chest(t).slice(), hip: hip(t).slice() }, dd = hdir(b.hip, b.chest), br = Math.sin(TAU * .4 * t) * (run ? 0 : 1);
    b.chest[1] += .12 * br; const thud = t > 108 && t < 114.2 ? Math.max(0, Math.sin(TAU * (t - 108.14) / B.BEAT)) ** 8 : 0;
    const rw = ramp(t, TJ, TR), hF = lerp(5.5, 11, rw), head = [b.chest[0] + dd[0] * hF, b.chest[1] + lerp(9.5 - .6 * thud, 4, rw), b.chest[2] + dd[1] * hF];
    const well = [-160 + 12 * Math.sin(.7 * t), -200, 480], ahead = [head[0] + dd[0] * 40, head[1] - 2, head[2] + dd[1] * 40];
    const look = lite ? ahead : run ? ahead : mixA(mixA(well, ballSm(t), wB(t)), ahead, ramp(t, TJ, TJ + .12));
    return {
      visible: t < 116.5, hip: b.hip, chest: b.chest, arch: run ? 1 + 2.5 * Math.sin(TAU * (t - TR) / .3) : 2.5, bend: 0, rollH: 0, rollC: 0, fat: 1, head, look, tilt: .12 * pulse(t, 104, 104.4, 106, 106.5),
      earL: ear(t), earR: mixA(ear(t), [.9, .1], pulse(t, 102.3, 102.36, 102.42, 102.5)), lid: 1.05 + .15 * ramp(t, 114.2, 114.4) - pulse(t, 105.2, 105.26, 105.3, 105.38), pupil: pup(t), whisk: .7, brow: 0, jaw: 0, breath: br,
      tail: run ? { lift: .5, yaw: 0, curlH: 0, curlV: .02, tip: 0 } : { lift: -.25, yaw: .9 + .5 * Math.sin(TAU * .5 * t) * (1 - ramp(t, 113.8, 114.3)), curlH: .16, curlV: 0, tip: burst(t, 109, 113.5, 2.4, .7) },
      paws: { fl: paws[0](t), fr: paws[1](t), hl: paws[2](t), hr: paws[3](t) }, hockAdd: [0, 0], pawO: { fl: [0, 0, null], fr: [0, 0, null] },
    };
  }
  return { pose };
})();

// ================================================================ SCENE 3: the ending (143.3 .. 149.2)
const S3 = (() => {
  const TL = B.T.BOOM, Z = 200, TO = 143.72, TH = 144.17;      // front paws land at TL (144.10); take-off; hind paws land
  const v = (a) => new THREE.Vector3(a[0], a[1], a[2]), arr = (q) => [q.x, q.y, q.z];
  const cPre = track([[143.3, [84, 9.5, Z]], [143.5, [84, 9.5, Z]], [143.61, [84.5, 7.8, Z]], [TO, [76.5, 45, Z], 'i']]);
  const hPre = track([[143.3, [66, 11.5, Z]], [143.5, [66, 11.5, Z]], [143.61, [66.5, 8.6, Z]], [TO, [72, 20, Z], 'i']]);
  const cA = v([76.5, 45, Z]), cB = v([157, G + 16.5, Z]), hA = v([72, 20, Z]), hB = v([140, G + 10, Z]);
  const cX = track([[TL, 157], [TL + .1, 159.8, 'o'], [144.6, 158.4], [145.3, 158.4], [146.3, 159.2]]);
  const cRest = track([[TL, 10], [145.3, 10], [146.3, 8.2]]);
  const cZ = track([[TL, Z], [145.4, Z], [146.4, 198.6]]);
  const hX = track([[TH, 140], [TH + .1, 142.4, 'o'], [144.7, 140], [145.4, 140], [146.3, 141]]);
  const hRest = track([[TH, 8.6], [145.3, 8.6], [146.2, 6.8]]);
  const hZ = track([[TH, Z], [145.4, Z], [146.4, 201.2]]);
  function body(t) {
    if (t < TO) return { chest: cPre(t).slice(), hip: hPre(t).slice() };
    const c = t < TL ? arr(hop(t, TO, TL, cA, cB)) : [cX(t), G + cRest(t) + 6.5 * Math.exp(-5 * (t - TL)) * Math.cos(TAU * 3.2 * (t - TL)), cZ(t)];
    const k = t - TH, h = t < TH ? arr(hop(t, TO, TH, hA, hB)) : [hX(t), G + hRest(t) + Math.exp(-4.5 * k) * (1.4 * Math.cos(TAU * 2.8 * k) - 3 * Math.sin(TAU * 2.8 * k)), hZ(t)];
    return { chest: c, hip: h };
  }
  const fly = (z, front) => front
    ? track([[143.62, [93, 0, z]], [143.74, [91.5, 47, z], 'i'], [143.82, [106, 80, z], 'l'], [143.92, [130, 93, z], 'l'], [144.03, [156, 88, z], 'l'], [TL, [165, G, z], 'l']])
    : ((o) => (t) => { const h = body(t).hip, q = o(t); return [h[0] + q[0], h[1] + q[1], z]; })(track([[143.72, [3, -20]], [143.85, [-4, -21], 'l'], [143.94, [4, -8]], [144.04, [6, -7]], [TH, [7, -10], 'i']]));
  const mk = (z, front) => pawTrack([[-1, -1, front ? [93, 0, z] : [77, 0, z]], [front ? 143.62 : 143.72, front ? 143.62 : 143.72, fly(z, front)], [front ? TL : TH, front ? TL : TH, front ? [165, G, z] : [147, G, z]]]);
  const paws = [mk(196.6, true), mk(203.4, true), mk(194.6, false), mk(205.4, false)];
  const hf = track([[143.3, 9], [TO, 10], [144.0, 11.5], [TL, 10.5], [144.22, 11.5], [144.5, 9.5], [145.4, 9.5], [146.3, 9], [147.05, 9], [147.3, 9.6], [147.55, 9.4]]);
  const hu = track([[143.3, 6], [143.6, 4], [TO, 5], [TL, 3.5], [144.21, -.3, 'o'], [144.42, 7.5], [144.7, 6.2], [145.4, 6.4], [146.3, 6.8], [147.05, 6.8], [147.3, 5.9], [147.55, 6.1]]);
  const arch = track([[143.3, 3], [143.6, 3.6], [TO, 0], [144, -1], [TL, .5], [144.2, 5], [144.5, 1.5], [144.8, 2.6], [146.3, 1.6]]);
  const fat = (t) => t < TL ? 1 : 1 - .24 * Math.exp(-6 * (t - TL)) * Math.cos(TAU * 3.4 * (t - TL) + 2.6) * (1 - Math.exp(-40 * (t - TL)));
  // looks: at the landing spot, dazed ahead, down at the table, off to the south-east (profile to the last camera), then the ball
  const LK = track([[143.3, [118, 82, Z]], [TO, [150, 96, Z]], [TL, [185, 74, Z]], [144.5, [230, 88, 206], 'b'], [145.0, [230, 88, 206]], [145.3, [190, 74, 214]], [145.8, [190, 74, 214]], [146.2, [262, 86, 236]], [147.0, [262, 86, 236]]]);
  const wB = track([[147.02, 0], [147.24, 1, 'b']]);
  const earL = track([[143.3, [.2, .2]], [TO, [.5, .8]], [144.4, [.6, .9]], [144.9, [.6, .2]], [146.84, [.85, .15]], [146.93, [-.25, 0], 'b'], [147.6, [-.2, 0]]]);
  const earR = track([[143.3, [.2, .2]], [TO, [.5, .8]], [144.4, [.6, .9]], [145.0, [.5, .2]], [145.62, [.5, .15]], [145.68, [1, .2]], [145.8, [.5, .15]], [147.12, [.6, .15]], [147.3, [0, 0], 'b']]);
  const lid = track([[143.3, 1.1], [144.06, 1.1], [144.14, .2], [144.3, .25], [144.5, .9], [145.42, .85], [145.48, .08], [145.58, .85], [147.2, .86], [147.36, 1.12, 'b'], [147.6, 1.1]]);
  const pup = track([[143.3, .9], [144.3, .8], [145.2, .4], [147.26, .32], [147.4, .98, 'b'], [147.6, .96]]);
  const whisk = track([[143.3, .8], [144.1, .2], [145, .4], [147.24, .4], [147.42, 1, 'b']]);
  const tLift = track([[143.3, .1], [TO, .4], [TL, .5], [144.24, 1.1, 'o'], [144.6, .3], [145.6, .1], [146.4, -.25]]);
  const tYaw = track([[143.3, 0], [145.4, 0], [146.5, -1]]), tCurl = track([[143.3, 0], [145.4, 0], [146.5, -.2]]);
  function pose(t, lite) {
    const b = body(t), d = hdir(b.hip, b.chest), br = (t < TL + .5 ? 0 : 1.15 * ramp(t, TL + .5, 145)) * Math.sin(TAU * .42 * (t - 145.1)); b.chest[1] += .14 * br;
    const head = [b.chest[0] + d[0] * hf(t), b.chest[1] + hu(t) + .1 * br, b.chest[2] + d[1] * hf(t) - 1.6 * (lite ? 0 : wB(t))];
    const look = lite ? [head[0] + 30, head[1], head[2]] : mixA(LK(t), ballSm(t), wB(t));
    const lash = pulse(t, 144.3, 144.5, 145.3, 146) * .7 * Math.sin(TAU * 1.5 * (t - 144.3));
    return {
      visible: t >= 143.3, hip: b.hip, chest: b.chest, arch: arch(t), bend: 0, rollH: 0, rollC: 0, fat: fat(t), head, look, tilt: -.1 * (lite ? 0 : wB(t)),
      earL: earL(t), earR: earR(t), lid: lid(t), pupil: pup(t), whisk: whisk(t), brow: 0, jaw: 0, breath: br,
      tail: { lift: tLift(t), yaw: tYaw(t) + lash, curlH: tCurl(t), curlV: .02, tip: burst(t, 147.3, 147.56, 3.8, .5) },
      paws: { fl: paws[0](t), fr: paws[1](t), hl: paws[2](t), hr: paws[3](t) }, hockAdd: [0, 0], pawO: { fl: [0, 0, null], fr: [0, 0, null] },
    };
  }
  return { pose };
})();

const HIDDEN = { visible: false };
export function catPoseAt(t, lite = false) {
  if (t < 23.0) return S1.pose(t, lite);
  if (CAT_OPTS.landing && t >= 100 && t < 116.5) return S2.pose(t, lite);
  if (t >= 143.3) return S3.pose(t, lite);
  return HIDDEN;
}

// where the cat is at key times, for framing (centimetres; pos = chest, on the surface it stands on)
export const CAT_MARKS = {
  size: { noseToRump: 46, shoulder: 24, headWidth: 10 },
  marks: [
    { t: 0, pos: [166, 76, 196], head: [176, 83.6, 196], faces: 'east', note: 'dozing sphinx on the west half of the table, tail curled on its south side' },
    { t: 4.0, pos: [166, 76, 196], head: [175.5, 90.5, 196], note: 'left ear swivels (3.96), head lifts 4.3-4.65, eyes open 4.25-4.5' },
    { t: 7.0, pos: [171, 76, 196], head: [183, 89, 196], note: 'false start: left fore paw lifts 7.02-7.52, body rocks forward, settles 7.95, looks away north-west 7.95-8.5' },
    { t: 12.8, pos: [169, 76, 196], head: [181, 83.5, 196], rump: [152, 89.6, 196], note: 'deep crouch, rump high; wiggle 9.9-12.76; dead still 12.76-13.18' },
    { t: 13.58, pos: [221, 76, 197.5], head: [230.5, 94.5, 197], strikePaw: [226.2, 80.8, 196], note: 'LEFT fore paw toes on the ball\'s west side (launch 13.27; right shoulder clips the pepper mill top at ~13.48, right hind foot passes (204, 88.5, 200.5) at 13.64)' },
    { t: 13.9, pos: [246, 76, 196], note: 'all four down (fore 13.64/13.70, hind 13.86/13.89); skid east begins' },
    { t: 14.0, pos: [253, 76, 197], haunch: [246, 82, 212], note: 'rear swings south: right haunch through the salt shaker at (246, 212)' },
    { t: 14.58, pos: [280, 76, 199], haunch: [277, 84, 218], note: 'rump nearest the plate stack (285, 232)' },
    { t: 15.55, pos: [292, 76, 196.3], paws: [[305, 76.3, 192.6], [305, 76.3, 200]], note: 'fore paws hook the east edge (15.52/15.55); lurch over the edge 15.63; rump kicks up 15.66' },
    { t: 16.5, pos: [289.5, 76, 196], head: [297.5, 98, 196], note: 'sitting crouch at the east end, hip (275.5, 196); head tracks the ball from here; chatter 18.0-18.9' },
    { t: 19.36, pos: [292, 76, 182], batPaw: [295.05, 77.5, 168.5], note: 'LEFT fore paw bats the ball at (301, 79.2, 168.5): wind-up 18.92-19.22, sweep 19.22-19.36, follow-through to 19.45, paw down 19.62' },
    { t: 20.47, pos: [272, 76, 207], note: 'has turned on the spot (19.95-20.45) and scampers west-south-west along the table to (215, 238); runs off the south edge at 21.1 between the two south chairs (x 208-220), fore paws on the floor 21.52 at (214, 0, 293), hind 21.68' },
    { t: 22.7, pos: [213, 0, 385], note: 'trotting south to the hall arch, tail up; hidden from 23.0 (chest at about (212, 0, 411), just through the arch)' },
    { t: 108, pos: [-52, 0, 426], head: [-57, 23, 428.5], faces: 'south-west, down the well', note: 'OPTIONAL (CAT_OPTS.landing): sitting on the stair-top landing; flinches at 114.3, hop-turn 115.15, bolts east along z 434-462, hidden at 116.5' },
    { t: 143.5, pos: [84, 0, 200], note: 'crouched on the floor west of the table (visible from 143.3); rears and takes off 143.72 from chest (76.5, 45, 200)' },
    { t: 144.10, pos: [157, 76, 200], paws: [[165, 76, 196.6], [165, 76, 203.4]], note: 'fore paws land (BOOM); hind paws 144.17 at (147, 76, 194.6/205.4); deepest squash 144.2-144.26; settles by 145.5' },
    { t: 147.6, pos: [159, 76, 198.6], head: [168.5, 90.4, 197.3], note: 'sphinx crouch facing east; LEFT ear to the ball 146.87, head turns 147.02-147.24, pupils blow 147.28; still from 147.6' },
  ],
};

// ================================================================ skeleton
const A_UP = 7.0, A_LO = 8.3, H_TH = 9.0, H_SH = 9.5, FOOT = 6.5, STRETCH = 1.3;
const US = [0, .16, .42, .68, .86, 1];
const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
function ik2(A, T, a, b, pole, alt, floorY) {
  const dv = T.clone().sub(A); let L = dv.length(); const dir = dv.multiplyScalar(1 / (L || 1)); let s = 1; const max = (a + b) * .998;
  if (L > max) { s = Math.min(L / max, STRETCH); L = Math.min(L, max * s); }
  const aa = a * s, bb = b * s; L = clamp(L, Math.abs(aa - bb) + .05, aa + bb); const x = (aa * aa - bb * bb + L * L) / (2 * L), h = Math.sqrt(Math.max(0, aa * aa - x * x));
  const end = A.clone().addScaledVector(dir, L); let J = null;
  for (let k = 0; k < 14; k++) { const q = pole.clone().addScaledVector(alt, k * .22); q.addScaledVector(dir, -q.dot(dir)); if (q.lengthSq() < 1e-6) q.copy(alt); q.normalize(); J = A.clone().addScaledVector(dir, x).addScaledVector(q, h); if (J.y >= floorY) break; }
  return { J, end, s };
}
function spineAt(P, s, out) {
  let i = 0; while (i < 4 && US[i + 1] < s) i++; const u = (s - US[i]) / (US[i + 1] - US[i]), p0 = P[Math.max(i - 1, 0)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(i + 2, 5)], u2 = u * u, u3 = u2 * u;
  const a0 = -.5 * u3 + u2 - .5 * u, a1 = 1.5 * u3 - 2.5 * u2 + 1, a2 = -1.5 * u3 + 2 * u2 + .5 * u, a3 = .5 * u3 - .5 * u2;
  const b0 = -1.5 * u2 + 2 * u - .5, b1 = 4.5 * u2 - 5 * u, b2 = -4.5 * u2 + 4 * u + .5, b3 = 1.5 * u2 - u;
  out.c.set(a0 * p0.x + a1 * p1.x + a2 * p2.x + a3 * p3.x, a0 * p0.y + a1 * p1.y + a2 * p2.y + a3 * p3.y, a0 * p0.z + a1 * p1.z + a2 * p2.z + a3 * p3.z);
  out.t.set(b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x, b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y, b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z).normalize(); return out;
}
// the body core: heading, spine control points, tail root (cheap: also evaluated at earlier times for the tail)
function core(P) {
  const H = v3(P.hip), C = v3(P.chest); let dx = C.x - H.x, dz = C.z - H.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  const D = new THREE.Vector3(dx, 0, dz), R = new THREE.Vector3(-dz, 0, dx);
  const mid = H.clone().add(C).multiplyScalar(.5).addScaledVector(Y, P.arch).addScaledVector(R, P.bend || 0);
  const dirH = mid.clone().sub(H).normalize(), c0 = H.clone().addScaledVector(dirH, -6).addScaledVector(Y, -.8);
  return { H, C, D, R, mid, dirH, c0 };
}
export function solveCat(P) {
  const K = core(P), { H, C, D, R, mid, c0 } = K, hd = v3(P.head);
  // head frame
  let F = v3(P.look).sub(hd); if (F.lengthSq() < 1e-6) F.copy(D); F.normalize(); let HR = new THREE.Vector3().crossVectors(F, Y); if (HR.lengthSq() < .01) HR.copy(R); HR.normalize();
  if (P.tilt) HR.applyAxisAngle(F, P.tilt); const HU = new THREE.Vector3().crossVectors(HR, F).normalize();
  const hb = hd.clone().addScaledVector(F, -1.2).addScaledVector(HU, -1.1), dirC = C.clone().sub(mid).normalize();
  const nk = C.clone().addScaledVector(dirC, 4).addScaledVector(Y, 2).lerp(hb, .5);
  const ctrl = [c0, H, mid, C, nk, hb], tmp = { c: new THREE.Vector3(), t: new THREE.Vector3() };
  const frame = (s, roll) => { spineAt(ctrl, s, tmp); const r = R.clone(); if (roll) r.applyAxisAngle(D, roll); const u = new THREE.Vector3().crossVectors(r, tmp.t).normalize(), rr = new THREE.Vector3().crossVectors(tmp.t, u); return { c: tmp.c.clone(), t: tmp.t.clone(), u, r: rr }; };
  const fh = frame(.16, P.rollH || 0), fc = frame(.68, P.rollC || 0), legs = {}, gnd = (q) => groundAt(q.x, q.z);
  const len = H.distanceTo(C);
  for (const [name, s] of [['fl', -1], ['fr', 1]]) {
    const tp = v3(P.paws[name]), o = (P.pawO && P.pawO[name]) || [0, 0, null], lift = tp.y - gnd(tp);
    const pitch = lerp(-.349 * smooth(clamp(lift / 3)), o[1], o[0]), yaw = o[2] === null || o[2] === undefined ? null : o[2];
    const pd = yaw === null ? D.clone() : D.clone().lerp(new THREE.Vector3(Math.cos(yaw), 0, Math.sin(yaw)), o[0]).normalize(), pr = new THREE.Vector3(-pd.z, 0, pd.x);
    const pf = pd.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(Y, Math.sin(pitch)), pu = new THREE.Vector3().crossVectors(pr, pf);
    const S = fc.c.clone().addScaledVector(fc.r, s * 3.9).addScaledVector(fc.u, -2).addScaledVector(fc.t, 3);
    const W = tp.clone().addScaledVector(pu, 1.4).addScaledVector(pf, -.6);
    const pole = fc.t.clone().multiplyScalar(-1).addScaledVector(fc.r, s * .15).addScaledVector(Y, -.5), alt = Y.clone().multiplyScalar(.8).addScaledVector(fc.r, s * .45);
    const k = ik2(S, W, A_UP, A_LO, pole, alt, gnd(S) + 1.7), off = k.end.clone().sub(W), paw = tp.clone().add(off);
    const reach = paw.clone().sub(S).dot(D);
    legs[name] = { S, E: k.J, W: k.end, paw, pf, pu, pr, err: off.length(), s: k.s, load: clamp((12.5 - (S.y - paw.y)) / 7), slide: clamp(reach / 12, -1, 1), lift };
  }
  for (const [name, s, hi] of [['hl', -1, 0], ['hr', 1, 1]]) {
    const tp = v3(P.paws[name]), lift = tp.y - gnd(tp), J = fh.c.clone().addScaledVector(fh.r, s * 3.6).addScaledVector(fh.u, -1).addScaledVector(fh.t, -.5);
    const base = tp.clone().addScaledVector(Y, 1.5), d0 = J.distanceTo(base), phi = clamp(lerp(.06, 1.15, smooth(clamp((d0 - 9) / 8))) + ((P.hockAdd && P.hockAdd[hi]) || 0), 0, 1.4);
    const An = base.clone().addScaledVector(D, -FOOT * Math.cos(phi)).addScaledVector(Y, FOOT * Math.sin(phi));
    const pole = fh.t.clone().addScaledVector(fh.r, s * .35).addScaledVector(Y, .25), alt = Y.clone().multiplyScalar(.6).addScaledVector(fh.r, s * .6);
    const k = ik2(J, An, H_TH, H_SH, pole, alt, gnd(J) + 2.4), off = k.end.clone().sub(An), paw = tp.clone().add(off), pitch = -.5 * smooth(clamp(lift / 3));
    const pf = D.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(Y, Math.sin(pitch)), pu = new THREE.Vector3().crossVectors(R, pf);
    legs[name] = { S: J, E: k.J, W: k.end, paw, pf, pu, pr: R.clone(), err: off.length(), s: k.s, lift };
  }
  return { K, ctrl, fh, fc, hd, F, HR, HU, legs, len };
}

// ================================================================ meshes
function mergeGeos(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint16Array(ni); let ov = 0, oi = 0;
  for (const g of list) { pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3); col.set(g.attributes.color.array, ov * 3); uv.set(g.attributes.uv.array, ov * 2); for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + ov; ov += g.attributes.position.count; oi += g.index.count; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
}
function paint(g, fn) { const n = g.attributes.position.count, c = new Float32Array(n * 3), q = g.attributes.position; for (let i = 0; i < n; i++) fn(q.getX(i), q.getY(i), q.getZ(i), i).toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
function ell(cx, cy, cz, rx, ry, rz, color, seg = 14) { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * .7)); g.scale(rx, ry, rz); g.computeVertexNormals(); g.translate(cx, cy, cz); return paint(g, () => color); }

export function createCat(ctx) {
  CTX = ctx; const root = new THREE.Group(); root.name = 'cat';
  const BLK = new THREE.Color(0x0a0a0d), WHT = new THREE.Color(0xdcd6ca), GRY = new THREE.Color(0x3a3439), mixC = (m) => BLK.clone().lerp(WHT, clamp(m));
  const nz = tex(texNoise(41, 110, .6, .6), 4, 6, false);
  const furO = { color: 0xffffff, vertexColors: true, roughness: .95, metalness: 0, sheen: .45, sheenRoughness: .42, sheenColor: new THREE.Color(0x24262e), bumpMap: nz, bumpScale: .9, envMapIntensity: .3 };
  const fur = new THREE.MeshPhysicalMaterial(furO), furDS = new THREE.MeshPhysicalMaterial({ ...furO, side: THREE.DoubleSide });
  const add = (parent, geo, mat = fur) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; };

  // ---- lofted skins (torso+neck, tail): pre-allocated, re-shaped every frame
  function makeSkin(nR, nA, colorFn, rep) {
    const W = nA + 1, nv = nR * W, pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = [];
    for (let k = 0; k < nR; k++) for (let j = 0; j < W; j++) { const o = k * W + j; uv[o * 2] = j / nA * rep[0]; uv[o * 2 + 1] = k / (nR - 1) * rep[1]; colorFn(k / (nR - 1), -Math.PI / 2 + TAU * (j % nA) / nA, k, j % nA).toArray(col, o * 3); }
    for (let k = 0; k < nR - 1; k++) for (let j = 0; j < nA; j++) { const a = k * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const cs = [], sn = []; for (let j = 0; j < W; j++) { const th = -Math.PI / 2 + TAU * (j % nA) / nA; cs.push(Math.cos(th)); sn.push(Math.sin(th)); }
    const finish = () => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const n = g.attributes.normal.array; for (let k = 0; k < nR; k++) { const a = k * W * 3, b = (k * W + nA) * 3; for (let i = 0; i < 3; i++) { const m = n[a + i] + n[b + i]; n[a + i] = n[b + i] = m; } } g.normalizeNormals(); g.attributes.normal.needsUpdate = true; };
    return { mesh: add(root, g), pos, W, nR, nA, cs, sn, finish };
  }
  const NR = 44, NA = 22;
  const torsoCol = (s, th, k, j) => { const up = Math.sin(th), n = .16 * (hash(k * 7.3 + j * 3.1) - .5); let m = 0;
    const bibTop = s < .58 ? -2 : s < .8 ? lerp(-.75, .18, smooth((s - .58) / .22)) : lerp(.18, -.1, (s - .8) / .2); m = Math.max(m, smooth(clamp((bibTop - up + n) / .22 + .5)));
    if (s > .3 && s < .62) m = Math.max(m, smooth(clamp((-.8 - up + n) / .16 + .5)) * smooth(clamp((s - .3) / .1))); return mixC(m); };
  const torso = makeSkin(NR, NA, torsoCol, [4, 6]);
  const PROF = [[0, .15, .15, 0], [.04, 2.7, 2.9, 0], [.1, 4.7, 5, 0], [.16, 5.3, 5.6, 0], [.26, 5, 5.4, .1], [.42, 4.3, 4.8, .5], [.55, 4.9, 5.9, 0], [.64, 5.2, 6.6, -.5], [.7, 5, 6.5, -.6], [.77, 4.2, 5.2, -.2], [.84, 3.4, 3.8, 0], [.92, 3.1, 3.4, 0], [1, 2.8, 3, 0]];
  const prof = (s, c) => { let i = 0; while (i < PROF.length - 2 && PROF[i + 1][0] < s) i++; const a = PROF[i], b = PROF[i + 1], u = smooth((s - a[0]) / (b[0] - a[0])); return lerp(a[c], b[c], u); };
  const NT = 12, SEG = 2.4, TR = 26, tailSkin = makeSkin(TR, 8, () => BLK, [1, 3]);

  // ---- limbs: tapered capsules (ball joints), paws with toes
  function capsule(r0, r1, len, colorFn, flat = 1) {
    const pts = [], n = 6; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI / 2 * i / n; pts.push(new THREE.Vector2(Math.max(1e-3, r0 * Math.cos(a)), r0 * Math.sin(a))); }
    for (let i = 1; i < 6; i++) pts.push(new THREE.Vector2(lerp(r0, r1, i / 6), len * i / 6)); for (let i = 0; i <= n; i++) { const a = Math.PI / 2 * i / n; pts.push(new THREE.Vector2(Math.max(1e-3, r1 * Math.cos(a)), len + r1 * Math.sin(a))); }
    const g = new THREE.LatheGeometry(pts, 14); g.scale(1, 1, flat); g.computeVertexNormals(); paint(g, (x, y, z, i) => colorFn(clamp(y / len), i)); const m = add(root, g); m.matrixAutoUpdate = false; m.userData.len = len; return m;
  }
  const sock = (f0) => (f, i) => mixC(smooth(clamp((f - f0 + .1 * (hash(i * 1.37) - .5)) / .16 + .5)));
  const blk = () => BLK, wht = () => WHT, tX = new THREE.Vector3(), tZ = new THREE.Vector3(), tY = new THREE.Vector3();
  function bone(m, a, b, hint) { tY.copy(b).sub(a); const l = tY.length() || 1e-3; tY.multiplyScalar(1 / l); tX.copy(hint).addScaledVector(tY, -hint.dot(tY)); if (tX.lengthSq() < 1e-6) tX.set(0, 0, 1); tX.normalize(); tZ.crossVectors(tX, tY); m.matrix.makeBasis(tX, tY.multiplyScalar(l / m.userData.len), tZ).setPosition(a); m.matrixWorldNeedsUpdate = true; }
  const pawGeo = mergeGeos([ell(.3, 1.25, 0, 2.1, 1.25, 1.75, WHT), ell(1.75, .75, -1.2, .72, .72, .72, WHT, 10), ell(2.15, .75, -.42, .72, .72, .72, WHT, 10), ell(2.15, .75, .42, .72, .72, .72, WHT, 10), ell(1.75, .75, 1.2, .72, .72, .72, WHT, 10)]);
  const limbs = {};
  for (const n of ['fl', 'fr']) limbs[n] = { up: capsule(2.5, 1.85, A_UP, blk), lo: capsule(1.8, 1.4, A_LO, sock(.5)), paw: add(root, pawGeo) };
  for (const n of ['hl', 'hr']) limbs[n] = { up: capsule(3.7, 2.5, H_TH, blk, 1.25), lo: capsule(2.4, 1.45, H_SH, sock(.86)), ft: capsule(1.4, 1.35, FOOT, wht), paw: add(root, pawGeo) };
  for (const n in limbs) limbs[n].paw.matrixAutoUpdate = false;

  // ---- head: one blended skin from overlapping ellipsoids (skull, cheeks, bridge, whisker pads)
  const head = new THREE.Group(); head.matrixAutoUpdate = false; root.add(head);
  {
    const E = [[0, 0, 0, 4.8, 4.4, 4.9], [1.6, -1.5, 3, 3, 2.6, 2.7], [1.6, -1.5, -3, 3, 2.6, 2.7], [4.5, -1.6, 1.15, 1.95, 1.5, 1.65], [4.5, -1.6, -1.15, 1.95, 1.5, 1.65], [3.9, -.2, 0, 2.5, 1.7, 1.75], [-.6, .3, 0, 4.6, 4.3, 4.7]];
    const nU = 60, nV = 38, rr = []; for (let v = 0; v <= nV; v++) { rr.push([]); for (let u = 0; u < nU; u++) { const ph = Math.PI * v / nV, la = TAU * u / nU, dx = Math.sin(ph) * Math.cos(la), dy = Math.cos(ph), dz = Math.sin(ph) * Math.sin(la); let acc = 0;
      for (const e of E) { const A = (dx / e[3]) ** 2 + (dy / e[4]) ** 2 + (dz / e[5]) ** 2, Bq = -2 * (dx * e[0] / e[3] ** 2 + dy * e[1] / e[4] ** 2 + dz * e[2] / e[5] ** 2), Cq = (e[0] / e[3]) ** 2 + (e[1] / e[4]) ** 2 + (e[2] / e[5]) ** 2 - 1, di = Bq * Bq - 4 * A * Cq; if (di >= 0) { const tt = (-Bq + Math.sqrt(di)) / (2 * A); if (tt > 0) acc += Math.pow(tt, 10); } }
      rr[v].push(Math.pow(acc, .1)); } }
    for (let it = 0; it < 3; it++) { const o = rr.map(r => r.slice()); for (let v = 1; v < nV; v++) for (let u = 0; u < nU; u++) rr[v][u] = .4 * o[v][u] + .15 * (o[v][(u + 1) % nU] + o[v][(u + nU - 1) % nU] + o[v - 1][u] + o[v + 1][u]); for (const v of [0, nV]) { const m = o[v].reduce((a, b) => a + b, 0) / nU; rr[v].fill(m); } }
    const g = new THREE.SphereGeometry(1, nU, nV), q = g.attributes.position, W = nU + 1;
    for (let v = 0; v <= nV; v++) for (let u = 0; u <= nU; u++) { const ph = Math.PI * v / nV, la = TAU * (u % nU) / nU, r = rr[v][u % nU]; q.setXYZ(v * W + u, r * Math.sin(ph) * Math.cos(la), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(la)); }
    g.computeVertexNormals(); const n = g.attributes.normal; for (let v = 0; v <= nV; v++) { const a = v * W, b = a + nU; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b); n.setXYZ(a, x, y, z); n.setXYZ(b, x, y, z); } g.normalizeNormals();
    paint(g, (x, y, z, i) => { const az = Math.abs(z), nn = .25 * (hash(i * 2.17) - .5); let m = 0;
      m = Math.max(m, smooth(clamp((x - 2.5) / 1) ) * smooth(clamp((.1 - y + nn * .6) / .8)) * smooth(clamp((3.6 - az) / .8)));       // muzzle
      const hw = y < .4 ? 1.5 : lerp(1.5, .35, clamp((y - .4) / 3.2)); if (x > 0) m = Math.max(m, smooth(clamp((hw - az + nn * .3) / .5)) * smooth(clamp((3.9 - y) / .8)));  // blaze
      if (x > -1.5 && y < -1.8) m = Math.max(m, smooth(clamp((-1.8 - y) / .8)) * smooth(clamp((x + 1.5) / 1.5)));                 // chin / throat
      return mixC(m); });
    add(head, g);
  }
  const jaw = add(head, ell(0, 0, 0, 1.7, 1.15, 1.5, WHT)); jaw.position.set(4.1, -2.75, 0);
  const noseM = new THREE.MeshPhysicalMaterial({ color: 0x2c2529, roughness: .45, clearcoat: .4, clearcoatRoughness: .4 });
  { const g = new THREE.SphereGeometry(1, 14, 10); const m = add(head, g, noseM); m.scale.set(.6, .52, .95); m.position.set(6.2, -.85, 0);
    const l = add(head, new THREE.CylinderGeometry(.09, .09, 1, 6), noseM); l.position.set(6.25, -1.75, 0); l.scale.y = 1.1; l.rotation.z = .2; }
  // eyes
  const eyeU = { uPupil: { value: .3 }, uGlow: { value: .35 } };
  const eyeM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .12, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.6 });
  eyeM.onBeforeCompile = (sh) => {
    sh.uniforms.uPupil = eyeU.uPupil; sh.uniforms.uGlow = eyeU.uGlow;
    sh.vertexShader = 'varying vec3 vO;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vO = position;');
    sh.fragmentShader = 'varying vec3 vO;\nuniform float uPupil;\nuniform float uGlow;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 eP = normalize(vO); float eR = length(eP.yz); float eA = atan(eP.y, eP.z);
        vec3 eCol = mix(vec3(.93,.58,.07), vec3(.36,.52,.10), smoothstep(.28,.78,eR)); eCol *= .82 + .18*sin(eA*46.) * smoothstep(.1,.5,eR);
        eCol = mix(eCol, vec3(.015,.015,.012), smoothstep(.80,.95,eR));
        float eW = mix(.075,.66,uPupil), eH = mix(.60,.70,uPupil);
        float eMask = (1. - smoothstep(.86,1.06, length(vec2(eP.z/eW, eP.y/eH)))) * step(0., eP.x);
        eCol = mix(eCol, vec3(.004), eMask); if (eP.x < 0.) eCol = vec3(.02);
        diffuseColor.rgb = eCol;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += eCol * uGlow * (1. - eMask);');
  };
  const eyeGeo = new THREE.SphereGeometry(1.75, 28, 20), lidUpG = new THREE.SphereGeometry(1.83, 20, 10, 0, TAU, 0, Math.PI / 2), lidLoG = new THREE.SphereGeometry(1.81, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2);
  paint(lidUpG, () => BLK); paint(lidLoG, () => BLK);
  const glint = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4dc).multiplyScalar(2.2) }), eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(2.6, .7, s * 2.05); e.rotation.y = -s * .14; head.add(e); add(e, eyeGeo, eyeM).castShadow = false;
    const up = add(e, lidUpG, furDS), lo = add(e, lidLoG, furDS); const gl = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), glint); gl.position.set(1.52, .62, -s * .58); e.add(gl); eyes.push({ up, lo, s, gl }); }
  // ears
  function earGeo(inner) { const nu = 10, nv = 10, pos = [], idx = [], uv = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * 2 - 1, b = j / nv, w = 2.7 * Math.pow(1 - b, .78) * (inner ? .7 : 1) + (inner ? 0 : .12);
      pos.push(a * w, 5.4 * b * (inner ? .82 : 1) + (inner ? .5 : 0), -1.3 * (1 - a * a) * (1 - .5 * b) + (inner ? .2 : 0)); uv.push(i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return paint(g, () => inner ? GRY : BLK); }
  const earG = earGeo(false), earIn = earGeo(true), ears = [];
  for (const s of [-1, 1]) { const o = new THREE.Group(); o.position.set(-.5, 3.1, s * 2.75); head.add(o); const inn = new THREE.Group(); o.add(inn); add(inn, earG, furDS); add(inn, earIn, furDS); ears.push({ o, inn, s }); }
  // whiskers
  const whM = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: .5, emissive: 0x55524a }), whG = new THREE.CylinderGeometry(.01, .04, 1, 5); whG.translate(0, .5, 0); const whisks = [];
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(5.3, -1.65, s * 1.75); head.add(g); whisks.push({ g, s });
    for (let i = 0; i < 5; i++) { const e = (i - 2) * .2, f = (i - 2) * .07, m = new THREE.Mesh(whG, whM); m.scale.set(1, 6.4 + (i % 2) * 1.4, 1); m.quaternion.setFromUnitVectors(Y, new THREE.Vector3(Math.sin(f) * Math.cos(e), Math.sin(e), s * Math.cos(f) * Math.cos(e)).normalize()); g.add(m); }
    for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(whG, whM); m.scale.set(.8, 3.6, .8); m.position.set(-2.5, 4.3, s * 1.1); m.quaternion.setFromUnitVectors(Y, new THREE.Vector3(.3 + .3 * i, .8, s * .5).normalize()); g.add(m); } }

  // ---- drawing
  const mB = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), XA = new THREE.Vector3(1, 0, 0), ZA = new THREE.Vector3(0, 0, 1), sp = { c: new THREE.Vector3(), t: new THREE.Vector3() };
  function draw(P, S, t) {
    const { K, ctrl, legs } = S, { D, R } = K, len = S.len, kS = clamp(Math.sqrt(19.5 / len), .82, 1.22), fat = P.fat || 1, br = P.breath || 0;
    // torso
    const bl = [[.655 - .045 * legs.fr.slide, 46 * Math.PI / 180, (.3 + 2.0 * legs.fr.load) / 6], [.655 - .045 * legs.fl.slide, 134 * Math.PI / 180, (.3 + 2.0 * legs.fl.load) / 6]];
    const r0 = new THREE.Vector3(), u = new THREE.Vector3(), rr = new THREE.Vector3(), pos = torso.pos, W = torso.W;
    for (let k = 0; k < NR; k++) {
      const s = k / (NR - 1); spineAt(ctrl, s, sp); const roll = lerp(P.rollH || 0, P.rollC || 0, smooth(clamp((s - .16) / .52)));
      r0.copy(R); if (roll) r0.applyAxisAngle(D, roll); const hw = smooth(clamp((s - .74) / .26)); if (hw > 0) r0.lerp(S.HR, hw).normalize();
      u.crossVectors(r0, sp.t).normalize(); rr.crossVectors(sp.t, u);
      const mid = Math.sin(Math.PI * clamp((s - .08) / .7)), sc = lerp(1, kS * fat, mid) * (1 + .035 * br * Math.exp(-(((s - .62) / .1) ** 2)));
      const w = prof(s, 1) * sc, h = prof(s, 2) * sc, off = prof(s, 3);
      for (let j = 0; j < W; j++) {
        const th = -Math.PI / 2 + TAU * (j % NA) / NA; let f = 1; for (const b of bl) { let da = th - b[1]; f += b[2] * Math.exp(-(((s - b[0]) / .085) ** 2) - ((da / .5) ** 2)); }
        const a = w * torso.cs[j] * f, b2 = h * torso.sn[j] * f + off, o = (k * W + j) * 3; let x = sp.c.x + rr.x * a + u.x * b2, y = sp.c.y + rr.y * a + u.y * b2, z = sp.c.z + rr.z * a + u.z * b2; const g = groundAt(x, z) + .12; if (y < g) y = g;
        pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
      }
    }
    torso.finish();
    // legs
    for (const n of ['fl', 'fr']) { const L = legs[n], m = limbs[n]; bone(m.up, L.S, L.E, R); bone(m.lo, L.E, L.W, R); mB.makeBasis(L.pf, L.pu, L.pr).setPosition(L.paw); m.paw.matrix.copy(mB); m.paw.matrixWorldNeedsUpdate = true; }
    for (const n of ['hl', 'hr']) { const L = legs[n], m = limbs[n]; bone(m.up, L.S, L.E, R); bone(m.lo, L.E, L.W, R); const top = L.paw.clone().addScaledVector(Y, 1.3); bone(m.ft, L.W, top, R); mB.makeBasis(L.pf, L.pu, L.pr).scale(tX.set(.95, .95, .95)).setPosition(L.paw); m.paw.matrix.copy(mB); m.paw.matrixWorldNeedsUpdate = true; }
    // head
    head.matrix.makeBasis(S.F, S.HU, S.HR).setPosition(S.hd); head.matrixWorldNeedsUpdate = true;
    const eL = P.earL, eR = P.earR;
    for (const e of ears) { const a = e.s < 0 ? eL : eR, flat = a[1], th = .3 + flat * 1.0, ph = .06 + flat * .5; q1.setFromAxisAngle(ZA, ph); q2.setFromAxisAngle(XA, e.s * th); e.o.quaternion.copy(q1).multiply(q2); e.inn.rotation.y = Math.PI / 2 - e.s * a[0]; }
    const lidv = P.lid, bw = P.brow || 0;
    for (const e of eyes) { e.up.rotation.set(-e.s * bw, 0, lerp(-.12, .8, lidv)); e.lo.rotation.z = lerp(-.1, -.62, Math.min(lidv, 1.1)); e.gl.visible = lidv > .45; }
    eyeU.uPupil.value = clamp(P.pupil); eyeU.uGlow.value = P.glow ?? .32;
    for (const w of whisks) w.g.rotation.y = w.s * (-.28 + P.whisk * .95);
    jaw.position.y = -2.75 - .9 * (P.jaw || 0);
    // tail: each pair of segments takes its direction from the body as it was a little earlier (overlap, drag)
    const jt = [], base = K.c0.clone().addScaledVector(Y, 1.3); jt.push(base.clone()); let cur = base.clone(); const dir = new THREE.Vector3(), LAG = .04;
    let Kd = K, Pd = P, vel = new THREE.Vector3(), lastM = -1;
    for (let i = 0; i < NT; i++) {
      const m = Math.min(5, (i + 1) >> 1);
      if (m !== lastM && m > 0 && t !== undefined) { const pa = catPoseAt(t - m * LAG, true), pb = catPoseAt(t - m * LAG - .04, true); if (pa.visible !== false && pb.visible !== false && pa.hip) { Pd = pa; Kd = core(pa); vel.copy(Kd.c0).sub(core(pb).c0).multiplyScalar(1 / .04); } }
      lastM = m; const T = Pd.tail, yw = T.yaw + T.curlH * i + T.tip * Math.max(0, i - 7) / 4, pt = T.lift + T.curlV * i, cp = Math.cos(pt);
      dir.copy(Kd.dirH).multiplyScalar(-cp * Math.cos(yw)).addScaledVector(Kd.R, cp * Math.sin(yw)).addScaledVector(Y, Math.sin(pt));
      const dr = vel.clone().multiplyScalar(-.011 * (i + 1) / NT); if (dr.length() > 1.3) dr.setLength(1.3); dir.add(dr).normalize();
      cur.addScaledVector(dir, SEG); const g = groundAt(cur.x, cur.z) + 1.25; if (cur.y < g) cur.y = g; jt.push(cur.clone());
    }
    const tp = tailSkin.pos, TW = tailSkin.W, c = new THREE.Vector3(), tg = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3();
    for (let k = 0; k < TR; k++) {
      const f = k / (TR - 1) * NT, i = Math.min(NT - 1, Math.floor(f)), uu = f - i, p0 = jt[Math.max(i - 1, 0)], p1 = jt[i], p2 = jt[i + 1], p3 = jt[Math.min(i + 2, NT)], u2 = uu * uu, u3 = u2 * uu;
      c.set(0, 0, 0).addScaledVector(p0, -.5 * u3 + u2 - .5 * uu).addScaledVector(p1, 1.5 * u3 - 2.5 * u2 + 1).addScaledVector(p2, -1.5 * u3 + 2 * u2 + .5 * uu).addScaledVector(p3, .5 * u3 - .5 * u2);
      tg.copy(p2).sub(p1).normalize(); rt.crossVectors(tg, Y); if (rt.lengthSq() < .01) rt.copy(K.R); rt.normalize(); up.crossVectors(rt, tg);
      const s = k / (TR - 1), rad = k === 0 ? 1.2 : s > .93 ? 1.05 * Math.sqrt(Math.max(.02, 1 - ((s - .93) / .07) ** 2)) : lerp(1.55, 1.05, s);
      for (let j = 0; j < TW; j++) { const o = (k * TW + j) * 3, a = rad * tailSkin.cs[j], b = rad * tailSkin.sn[j]; tp[o] = c.x + rt.x * a + up.x * b; tp[o + 1] = c.y + rt.y * a + up.y * b; tp[o + 2] = c.z + rt.z * a + up.z * b; }
    }
    tailSkin.finish();
  }

  let override = null;
  const poseAt = (t) => { const P = catPoseAt(t); return override ? { ...P, ...override } : P; };
  function update(t) {
    const P = poseAt(t); if (!P.hip || P.visible === false) { root.visible = false; return; }
    root.visible = true; draw(P, solveCat(P), t);
  }
  const headAt = (t) => { const P = poseAt(t); return P.head ? v3(P.head) : null; };
  update(0);
  return { root, update, setPose(o) { override = o || null; }, poseAt, headAt, solve: solveCat, marks: CAT_MARKS };
}

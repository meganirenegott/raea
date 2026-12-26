// s04 — THE HALL AND THE STAIRWELL (46.0 .. 75.2)
// The ball knocks the bowling ball off its shrine, is spat out from under it, stalls on the runner, is hunted and
// pinched by the robot vacuum, squirts onto the banister, rides the helical rail and bounces down the stairs.
// Owns two persistent props: ctx.shared.bowl (bowling ball) and ctx.shared.vacuum (robot vacuum), posed here for t < 75.2.
import { THREE, V, TAU, clamp, lerp, unlerp, smooth, ramp, pulse, ring, ringSin, hitSquash, mat, tex, box, cyl, rod, lathe, rbox, torus, ball as sph, group } from '../lib.js';
import B from '../bible.js';

const T0 = 46.0, T1 = 75.2, R = B.R, RB = 10.8, UP = V(0, 1, 0);
const DBG = null; // temporary review camera, e.g. { pos: [x, y, z], look: [x, y, z], fov: 30 }

// ---------------------------------------------------------------- helpers
// monotone cubic through (ts, vs): no overshoot, flat at holds
function pchip(ts, vs) {
  const n = ts.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d[i] = (vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return (t) => {
    if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1];
    let i = 0; while (ts[i + 1] < t) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return vs[i] * (2 * u3 - 3 * u2 + 1) + h * m[i] * (u3 - 2 * u2 + u) + vs[i + 1] * (-2 * u3 + 3 * u2) + h * m[i + 1] * (u3 - u2);
  };
}
// keys: [[t, a, b, ...], ...] -> t => [a, b, ...]
function track(keys) { const ts = keys.map(k => k[0]), fs = []; for (let c = 1; c < keys[0].length; c++) fs.push(pchip(ts, keys.map(k => k[c]))); return (t) => fs.map(f => f(t)); }
// ballistic flight between two timed points, with stretch along the velocity
function fly(t, tA, tB, pA, pB, g = 981, st = .12) {
  const T = tB - tA, tt = clamp(t - tA, 0, T), vy0 = (pB.y - pA.y + .5 * g * T * T) / T;
  const p = pA.clone().lerp(pB, tt / T); p.y = pA.y + vy0 * tt - .5 * g * tt * tt;
  const v = pB.clone().sub(pA).multiplyScalar(1 / T); v.y = vy0 - g * tt; const sp = v.length();
  return { p, n: null, sq: -st * clamp(sp / 420), axis: sp > 1 ? v.normalize() : UP };
}
// chain of bounces through timed contact points [{t, p, amt}]
function chain(t, pts, g = 981, amt = .4, st = .12) {
  let i = 0; while (i < pts.length - 2 && t >= pts[i + 1].t) i++;
  const a = pts[i], b = pts[i + 1], s = fly(t, a.t, b.t, a.p, b.p, g, st);
  const h = Math.max(hitSquash(t, a.t, a.amt ?? amt, .02, .09), hitSquash(t, b.t, b.amt ?? amt, .02, .09));
  if (h > 0) { s.n = UP; s.sq = h; s.axis = undefined; }
  return s;
}
const frontOf = (psi) => V(-Math.cos(psi), 0, Math.sin(psi));   // vacuum heading: psi = 0 faces west, +psi turns towards south

// ---------------------------------------------------------------- the helical rail (true geometry of the brass tube)
const ST = B.STAIR, DTH = TAU / 16, KY = 16 * ST.rise / TAU;
const COLLARS = [1.68, 3.19, 0];                                  // joint sleeves on the inner rail (third one set below)
function railFrame(th) {
  const c = Math.cos(th), s = Math.sin(th);
  const A = V(ST.cx + ST.rIn * c, -th * KY + 92, ST.cz + ST.rIn * s), T = V(-ST.rIn * s, -KY, ST.rIn * c).normalize(), L = V(c, 0, s), N = V().crossVectors(T, L);
  return { A, T, L, N };
}
const railR = (th) => 2.2 + .85 * Math.max(...COLLARS.map(c => Math.exp(-Math.pow((th - c) / .075, 4))));
function railBall(th, phi, extra = 0) { const f = railFrame(th), n = f.N.clone().multiplyScalar(Math.cos(phi)).addScaledVector(f.L, Math.sin(phi)); return { p: f.A.addScaledVector(n, railR(th) + R + extra), n, f }; }
// angular speed along the rail (rad/s), piecewise linear; th is its integral
const WK = [[62.39, .10], [63.0, .5], [63.9, .95], [64.459, 1.05], [64.6, .25], [65.0, .12], [65.271, .15], [65.7, .7], [66.5, 1.1], [67.3, 1.5], [68.14, 1.9]];
const T_RAIL = WK[0][0], T_OFF = WK[WK.length - 1][0], TH_START = .15;
const THK = [TH_START]; for (let i = 1; i < WK.length; i++) THK.push(THK[i - 1] + .5 * (WK[i][1] + WK[i - 1][1]) * (WK[i][0] - WK[i - 1][0]));
function railW(t) { if (t <= T_RAIL) return WK[0][1]; if (t >= T_OFF) return WK[WK.length - 1][1]; let i = 0; while (WK[i + 1][0] < t) i++; return lerp(WK[i][1], WK[i + 1][1], (t - WK[i][0]) / (WK[i + 1][0] - WK[i][0])); }
function railTh(t) { if (t <= T_RAIL) return TH_START; t = Math.min(t, T_OFF); let i = 0; while (WK[i + 1][0] < t) i++; const tt = t - WK[i][0], a = (WK[i + 1][1] - WK[i][1]) / (WK[i + 1][0] - WK[i][0]); return THK[i] + WK[i][1] * tt + .5 * a * tt * tt; }
const TH_OFF = THK[THK.length - 1]; COLLARS[2] = TH_OFF + .06;
// lean about the rail: + = outwards (centrifugal, over the treads), - = inwards (over the open well)
function railPhi(t) {
  const tau = t - T_RAIL, w = railW(t);
  return -.5 * Math.exp(-2.4 * tau) * Math.cos(TAU * 2.1 * tau) + Math.atan(3 * w * w * 60 / 981)
    - 1.05 * pulse(t, 64.48, 64.95, 65.2, 65.5) + .38 * ringSin(t, 65.32, 2.4, 3.6) + .05 * Math.sin(t * 19) * ramp(t, 63, 64);
}

// ---------------------------------------------------------------- the bowling ball
const BOWL0 = V(655, 91.3, 541), T_EDGE = 46.83, T_THUD = 47.206, BOWL_LAND = V(655, RB + 1, 503);
const bowlZ = pchip([46, 46.13, 46.3, 46.44, 46.62, 46.76, T_EDGE], [541, 543, 541, 536.3, 528, 524, 519.5]);
function bowlOnConsole(t) {   // rocks in its ring stand (rim circle r 4.7 at y 80.8), climbs the north rim, rolls to the table edge, tips over it
  const z = bowlZ(t), d = Math.abs(541 - z); let y;
  if (z >= 524) y = d <= 12.96 ? 80.8 + Math.sqrt(Math.max(0, 132.25 - (4.7 - d) * (4.7 - d))) : 88.8; else y = 78 + RB * Math.cos(Math.asin(clamp((524 - z) / RB, 0, 1)));
  return V(655, y, z);
}
const BOWL_EDGE = bowlOnConsole(T_EDGE);
// after the thud: creeps north-west across the runner, then west along the north strip, onto the landing, then is nudged three times
const P1 = [-12, 446], P2 = [-31, 453], P3 = [-44.5, 463], P4 = [-55, 476];
const TB1 = 66.525, TB2 = 69.381, TB3 = 73.514;                    // vacuum bumps
const bowlXZ = track([[T_THUD, 655, 503], [47.5, 654.6, 502.4], [48.0, 651, 499.5], [48.6, 641, 491.5], [49.4, 620, 475], [50.2, 592, 453], [50.9, 566, 438], [51.6, 539, 430.5], [52.5, 504, 428],
  [56, 365, 428.5], [60, 206, 427.5], [62, 127, 428], [63.3, 76, 429.5], [64.3, 40, 433], [65.2, 12, 440], [65.9, -5, 444.5], [66.4, -11.3, 445.8], [TB1, ...P1],
  [67.0, -19, 448.58], [67.5, -28.5, 452.09], [67.9, ...P2], [TB2, ...P2], [69.9, -36.5, 457.07], [70.5, -42.8, 461.74], [70.9, ...P3], [TB3, ...P3], [74.0, -48.5, 467.95], [74.5, -53.6, 474.27], [74.85, ...P4], [76, ...P4]]);
const runnerLift = (x, z) => (x > 38 && x < 742) ? smooth(unlerp(442.5, 447.5, z)) * smooth(unlerp(517.5, 512.5, z)) : 0;
function bowlAt(t) {
  if (t <= T0) return BOWL0.clone();
  if (t < T_EDGE) return bowlOnConsole(t);
  if (t < T_THUD) return fly(t, T_EDGE, T_THUD, BOWL_EDGE, BOWL_LAND).p;
  const [x, z] = bowlXZ(t), tau = t - T_THUD, p = V(x, RB + runnerLift(x, z), z);
  if (tau < .13) p.y += 1.5 * Math.sin(Math.PI * tau / .13); else if (tau < .2) p.y += .35 * Math.sin(Math.PI * (tau - .13) / .07);   // a heavy ball barely bounces
  if (t > 74.85) { const k = .55 * Math.exp(-5 * (t - 74.85)) * Math.sin(TAU * 1.7 * (t - 74.85)) * (1 - ramp(t, 75.02, 75.18)); p.x += -.628 * k; p.z += .778 * k; }   // teeters on the brink
  return p;
}
// rolling orientation, integrated once (pure function of t afterwards)
const BQ_SUB = 240, BQ_N = Math.round((T1 - T0) * BQ_SUB) + 2, bowlQuats = new Float32Array(BQ_N * 4), BOWL_Q0 = new THREE.Quaternion();
{
  const q = BOWL_Q0.clone(), dq = new THREE.Quaternion(), w = V(), ax = V(); let prev = bowlAt(T0);
  for (let i = 0; i < BQ_N; i++) {
    const t = T0 + i / BQ_SUB, p = bowlAt(t), v = p.clone().sub(prev).multiplyScalar(BQ_SUB); prev = p;
    if (!(t > T_EDGE && t < T_THUD)) w.crossVectors(UP, v).multiplyScalar(1 / RB);     // rolls without slipping; keeps its spin while falling
    const a = w.length() / BQ_SUB; if (a > 1e-8) { dq.setFromAxisAngle(ax.copy(w).normalize(), a); q.premultiply(dq).normalize(); }
    q.toArray(bowlQuats, i * 4);
  }
}
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
function bowlQuat(t, out) { const f = clamp((t - T0) * BQ_SUB, 0, BQ_N - 2), i = Math.floor(f); _qa.fromArray(bowlQuats, i * 4); _qb.fromArray(bowlQuats, i * 4 + 4); return out.copy(_qa).slerp(_qb, f - i); }

// ---------------------------------------------------------------- the robot vacuum
const XR = 262.45, ZR = 478, DP = 20.1;                           // where the ball stalls; vacuum centre -> ball centre while pushing
const POCKET = V(-103.26, R, 473.02), F_END = V(-.8, 0, .6), PSI_END = Math.atan2(.6, .8);   // the corner: toe board + newel base
const VEND = POCKET.clone().addScaledVector(F_END, -DP);          // vacuum centre at the pinch
const T_B1 = 57.098, T_B2 = 57.516, T_B3 = 57.911, T_PINCH = 60.0, T_POP = 61.58, T_BOOT = 51.05;
const X3 = XR - 36 + DP, PUSH_L = X3 - VEND.x;
const vacXa = pchip([49.0, 49.7, 50.65, T_BOOT, 51.5, 51.8, 52.5, 53.5, 54.5, 55.3, 55.66, 55.95, 56.68, T_B1, 57.22, 57.32, T_B2, T_B3],
  [745, 722, 722, 711, 706, 698, 650, 566, 482, 415, 392, 378, 312, XR + DP, XR + DP - 2.1, XR + DP - 2.5, XR - 12 + DP, X3]);
function vacX(t) { if (t <= T_B3) return vacXa(t); const u = clamp((t - T_B3) / (T_PINCH - T_B3)); return X3 - PUSH_L * (.44 * u + .56 * u * u); }
const vacZk = pchip([-300, -150, -20, 45, 70, -VEND.x, 95], [ZR, ZR, 455.5, 452.5, 454.2, VEND.z, VEND.z + 5.9]);
function vacZ(x) { if (x <= 300) return vacZk(-x); return 480 - 2 * smooth(unlerp(700, 330, x)) + 7 * smooth(unlerp(712, 660, x)) * smooth(unlerp(320, 380, x)) * Math.sin((722 - x) / 120 * TAU); }
const vacPsiK = pchip([45, 70, -VEND.x], [0, .25, PSI_END]), vacPsiSweep = pchip([49.7, 50.0, 50.35, 50.65], [0, -.32, .3, 0]);
function pinchSq(t) { return Math.max(.1, hitSquash(t, T_PINCH, .44, .03, .22), .2 + .32 * ramp(t, 60.25, 61.5) + .03 * ramp(t, 61.4, T_POP)); }   // squash of the ball in the pinch
// after the pop: lurch into the post, back off, turn round, patrol out past the arriving bowling ball, U-turn, then three stupid nudges
const N1 = V(-.938, 0, .346).normalize(), N2 = V(-.803, 0, .595).normalize(), N3 = V(-.628, 0, .778).normalize(), DBV = 17 + RB;
const psiOf = (n) => Math.atan2(n.z, -n.x);
const TP1 = 67.5, TP2 = 70.5, TP3 = 74.5;                          // the vacuum stops pushing; the heavy ball rolls on a little
let vacLate = null;
function buildVacLate() {
  const at = (p, n, k) => [p.x + n.x * k, p.z + n.z * k], bw = (t, n) => bowlAt(t).addScaledVector(n, -DBV), E = (k) => at(VEND, F_END, k);
  const p0 = PSI_END, K = [];
  K.push([T_POP, ...E(pinchSq(T_POP) * 6.4 - .62), p0], [61.66, ...E(1.7), p0], [61.86, ...E(.2), p0], [62.1, ...E(-.3), p0], [62.95, ...E(-24), p0], [63.05, ...E(-24), p0], [63.35, ...E(-24), 1.55], [63.55, ...E(-24), 1.62], [63.95, ...E(-24), 3.0]);
  K.push([64.55, -10, 455, 2.95], [64.85, 20, 466, 2.85], [65.1, 45, 465, 3.2], [65.35, 58, 456, 3.9], [65.6, 60, 443, 5.1], [65.85, 50, 433, 5.9], [66.2, 30, 431.5, 6.4]);
  const psi1 = TAU + psiOf(N1), psi2 = TAU + psiOf(N2), psi3 = TAU + psiOf(N3);
  const c1 = bw(TB1, N1); K.push([TB1, c1.x, c1.z, psi1]);
  const a1 = bw(TP1, N1), r1 = at(a1, N1, -7.5), q1 = at(bw(TB2, N2), N2, -15), h1 = TAU + Math.atan2(q1[1] - r1[1], -(q1[0] - r1[0]));
  K.push([TP1, a1.x, a1.z, psi1], [67.7, a1.x, a1.z, psi1], [67.95, ...r1, psi1], [68.35, ...r1, h1], [68.7, ...q1, h1], [69.1, ...q1, psi2]);
  const c2 = bw(TB2, N2); K.push([TB2, c2.x, c2.z, psi2]);
  const a2 = bw(TP2, N2), r2 = at(a2, N2, -7), q2 = at(bw(TB3, N3), N3, -13), h2 = TAU + Math.atan2(q2[1] - r2[1], -(q2[0] - r2[0]));
  K.push([TP2, a2.x, a2.z, psi2], [70.8, a2.x, a2.z, psi2], [71.1, ...r2, psi2], [71.6, ...r2, h2], [72.1, ...q2, h2], [72.7, ...q2, psi3], [73.1, ...q2, psi3]);
  const c3 = bw(TB3, N3); K.push([TB3, c3.x, c3.z, psi3]);
  const a3 = bw(TP3, N3); K.push([TP3, a3.x, a3.z, psi3], [74.62, a3.x, a3.z, psi3], [T1, -30, 445, psi3], [75.55, -30 + .628 * 7, 445 - .778 * 7, psi3]);
  vacLate = track(K);
}
function vacAt(t) {
  if (t < T_PINCH) {
    const x = vacX(t), z = vacZ(x);
    let psi = x > -45 ? -Math.atan(vacZ(x + .5) - vacZ(x - .5)) : vacPsiK(-x);
    psi += vacPsiSweep(t) + .1 * pulse(t, 55.55, 55.68, 55.8, 56.0) - .08 * pulse(t, 56.55, 56.68, 56.78, 56.95) + .05 * pulse(t, T_B1, 57.16, 57.22, 57.34);   // sensor twitches on the ticks, hesitation at the first bump
    return { x, z, psi };
  }
  if (t < T_POP) { const c = pinchSq(t) * 6.4 - .62; return { x: VEND.x + F_END.x * c, z: VEND.z + F_END.z * c, psi: PSI_END }; }
  if (!vacLate) buildVacLate();
  for (const [ta, tb, n] of [[TB1, TP1, N1], [TB2, TP2, N2], [TB3, TP3, N3]]) if (t >= ta && t <= tb) { const p = bowlAt(t).addScaledVector(n, -DBV); return { x: p.x, z: p.z, psi: TAU + psiOf(n) }; }
  const [x, z, psi] = vacLate(t);
  return { x, z, psi: psi + .14 * pulse(t, 68.75, 68.85, 68.95, 69.08) - .12 * pulse(t, 72.75, 72.85, 72.95, 73.08) };
}
const VBUMPS = [[T_BOOT, .035], [T_B1, .045], [T_B2, .045], [T_B3, .05], [T_PINCH, .17], [61.66, .1], [TB1, .1], [TB2, .08], [TB3, .08]];
function vacPitch(t) {   // rear lifts on every bump; strains nose-down against the pinch
  let p = 0; for (const [tb, a] of VBUMPS) if (t >= tb) p += a * Math.exp(-8 * (t - tb)) * Math.cos(TAU * 4.5 * (t - tb));
  return p - vacClimb(t) * (1 + .1 * Math.sin(t * 95));
}
const vacClimb = (t) => t < T_PINCH - .04 || t > T_POP + .08 ? 0 : (2 * pinchBall(Math.min(t, T_POP)).p.y - 1.3) / 32 * ramp(t, T_PINCH - .04, T_PINCH + .05) * (1 - ramp(t, T_POP, T_POP + .08));   // the nose rides on the ball and sinks as it flattens
const brushAngle = (t) => t < 49 ? 0 : t < 50 ? 11 * (t - 49) * (t - 49) : 11 + 22 * (t - 50);
const TEAL = [.22, 1.5, 1.3], AMBER = [2.3, 1.45, .28], WHITE = [2.3, 2.3, 2.1], OFF = [.03, .035, .04];
function vacLight(t) {
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], clamp(u))), sc = (a, k) => a.map(v => v * k);
  if (t < 48.042) return OFF;
  if (t < 48.855) return (t < 48.25 || (t >= 48.46 && t < 48.65)) ? sc(TEAL, 1.5) : OFF;               // boots: blink, blink, on
  let c;
  if (t < 56.68) c = sc(TEAL, 1 + .22 * Math.sin(t * 3.1));
  else if (t < T_PINCH) c = mix(TEAL, AMBER, (t - 56.68) / .25);                                         // has seen the ball
  else if (t < T_POP) { const f = 3 + 6 * ramp(t, 60.2, 61.5); c = sc(AMBER, .55 + .75 * (.5 + .5 * Math.sin(TAU * f * (t - 60)))); if (t > 61.14 && t < 61.3) c = (Math.floor((t - 61.14) / .04) % 2 === 0) ? sc(WHITE, 1.4) : OFF; }   // strain; cliff sensor flicker on the blip
  else if (t < 63.2) c = (Math.floor((t - T_POP) / .21) % 2 === 0) ? TEAL : sc(TEAL, .2);                 // confused
  else c = sc(TEAL, 1 + .22 * Math.sin(t * 3.1));
  let fl = 0; for (const [tb] of VBUMPS) if (t >= tb) fl = Math.max(fl, Math.exp(-9 * (t - tb)));       // white flash on every bump
  fl = Math.max(fl, pulse(t, 55.6, 55.66, 55.7, 55.85), pulse(t, 56.62, 56.68, 56.72, 56.9));
  return mix(c, WHITE, fl);
}
const bootXZR = track([[T_BOOT, 688, 490, .5], [51.5, 683, 496, .85], [51.9, 677, 506, 1.5], [52.4, 674, 512, 1.85], [52.9, 673.5, 513, 1.9]]);

// ---------------------------------------------------------------- the ball
const H0 = B.HAND.console.p, HD = B.HAND.den, zLine = (x) => ZR + (x - XR) * (503 - ZR) / (646 - XR);
const L4 = V(646, 4.2, 503);
const DRIB = [{ t: T0, p: H0, amt: .3 }, { t: 46.37, p: V(649, 4.2, 502.5), amt: .38 }, { t: 46.788, p: V(647.2, 4.2, 502.8), amt: .3 }, { t: 46.99, p: V(646.4, 4.2, 502.95), amt: .2 }, { t: 47.08, p: L4, amt: .1 }];
const SKIP = [{ t: T_THUD, p: L4, amt: 0 }, { t: 47.45, p: V(586, 4.2, zLine(586)), amt: .3 }, { t: 47.62, p: V(552, 4.2, zLine(552)), amt: .22 }, { t: 47.72, p: V(536, 4.2, zLine(536)), amt: .12 }];
const T_ROLL = 47.72, T_STOP = 52.29, AX_HIT = V(0, .488, -.873), AX_THUD = V(-.75, -.64, -.1).normalize();
const PINCH_AX = V(F_END.x * .42, -.9, F_END.z * .42).normalize(), PINCH_COS = -PINCH_AX.y, PINCH_SIN = Math.sqrt(1 - PINCH_COS * PINCH_COS);
function pinchBall(t) { const sq = pinchSq(t), a = R * (1 - sq), b = R / Math.sqrt(1 - sq), p = POCKET.clone().addScaledVector(F_END, -1.6 * (sq - .1)); p.y = Math.hypot(a * PINCH_COS, b * PINCH_SIN) + .07 * Math.sin(t * 95) * ramp(t, 60.4, 61.5); return { p, sq }; }
// the pop: ballistic rise beside the newel, then over its cap onto the rail
const POP_A = pinchBall(T_POP).p, POP_B = railBall(TH_START, railPhi(T_RAIL)).p, POP_T = T_RAIL - T_POP;
const popXZ = track([[0, POP_A.x, POP_A.z], [.12, -102.2, 472.5], [.25, -101.6, 472.6], [.4, -101.3, 476.5], [.55, -101.2, 482.5], [.7, lerp(-101.2, POP_B.x, .6), lerp(482.5, POP_B.z, .62)], [POP_T, POP_B.x, POP_B.z]]);
// stair bounces: one impact per accent. [t, tread, th, r]
const IMPK = [[68.569, 15, 5.62, 92], [69.381, 16, 6.05, 100], [70.217, 17, 6.50, 106], [71.03, 18, 6.93, 110], [71.866, 19, 7.33, 113], [72.678, 20, 7.72, 112], [73.514, 21, 8.14, 114], [74.327, 22, 8.655, 118], [74.745, 23, 9.02, 122]];
const T_FLOOR = 75.163, FLOOR_P = HD.p.clone().addScaledVector(HD.v, -(T1 - T_FLOOR));
const P_OFF = railBall(TH_OFF, railPhi(T_OFF)).p;
const IMP = [{ t: T_OFF, p: P_OFF, amt: 0 }, ...IMPK.map(([t, i, th, r]) => ({ t, tread: i, p: B.stair(th, r).setY(-i * ST.rise + R) })), { t: T_FLOOR, p: FLOOR_P, amt: .34 }];
IMP[8].amt = .3; IMP[9].amt = .3;

function ballState(t) {
  if (t < 47.08) { const s = chain(t, DRIB, 981, .3, .1); if (t < T0 + .09) { s.n = null; s.sq = hitSquash(t, T0, .32, .02, .09); s.axis = AX_HIT; } return s; }
  if (t < T_THUD) return { p: L4.clone(), n: null, w: V(0, 0, 0), sq: .5 * smooth(unlerp(T_THUD - .012, T_THUD, t)), axis: AX_THUD };          // at rest under the falling bowling ball
  if (t < T_ROLL) { const s = chain(t, SKIP, 981, .25, .16); if (t < T_THUD + .05) { s.n = null; s.sq = .5 * (1 - smooth((t - T_THUD) / .05)); s.axis = AX_THUD; } return s; }
  if (t < T_B1) {                                                                                                               // rolls west, the pile eats its speed, it stalls
    const u = clamp((t - T_ROLL) / (T_STOP - T_ROLL)), x = 536 - 274 * (1 - Math.pow(1 - u, 2.2)) + .45 * ramp(t, T_STOP, 52.8);
    return { p: V(x, 4.2, zLine(Math.min(x, 536))), n: UP };
  }
  if (t < T_B3) {                                                                                                               // two bumps: kicked ahead, rolls to a stop each time
    const k = t < T_B2 ? 0 : 1, tb = k ? T_B2 : T_B1, u = clamp((t - tb) / .38), x = (k ? XR - 12 : XR) - (k ? 24 : 12) * (1 - (1 - u) * (1 - u));
    return { p: V(x, 4.2, ZR), n: UP, sq: hitSquash(t, tb, .22, .01, .08), axis: V(1, 0, 0), slip: .2 };
  }
  if (t < T_PINCH) {                                                                                                            // shoved by the bumper, faster and faster
    const v = vacAt(t), f = frontOf(v.psi), gap = 2.6 * (1 - ramp(t, 58.0, 59.1)) * Math.abs(Math.sin(Math.PI * (t - T_B3) / .19));
    const p = V(v.x, 0, v.z).addScaledVector(f, DP + gap); p.y = R + smooth(unlerp(36, 41, p.x)) + 1.3 * Math.sin(Math.PI * clamp((40 - p.x) / 20));
    const k = ramp(t, T_PINCH - .05, T_PINCH), sq = Math.max(.1 * (1 - gap / 2.6), hitSquash(t, T_PINCH, .44, .03, .2)); if (k > 0) p.y = lerp(p.y, pinchBall(T_PINCH).p.y, k);
    return { p, n: null, w: V(0, 0, -(vacX(t - .01) - vacX(t)) * 100 / R * (1 - k)), sq, axis: f.lerp(PINCH_AX, k).normalize() };
  }
  if (t < T_POP) { const s = pinchBall(t); return { p: s.p, n: null, sq: s.sq, axis: PINCH_AX, w: V(0, 0, 0) }; }
  if (t < T_RAIL) {
    const tau = t - T_POP, vy0 = (POP_B.y - POP_A.y + .5 * 981 * POP_T * POP_T) / POP_T, [x, z] = popXZ(tau), vy = vy0 - 981 * tau;
    const sqIn = pinchSq(T_POP) * (1 - smooth(tau / .05)), land = hitSquash(t, T_RAIL, .35, .03, .1);
    if (land > 0) { const rb = railBall(TH_START, railPhi(T_RAIL)); return { p: V(x, POP_A.y + vy0 * tau - 490.5 * tau * tau, z), n: rb.n, sq: land }; }
    return { p: V(x, POP_A.y + vy0 * tau - 490.5 * tau * tau, z), n: null, sq: sqIn > .02 ? sqIn : -.28 * clamp(Math.abs(vy) / 450), axis: sqIn > .02 ? PINCH_AX : UP, w: V(-22, 0, -9) };
  }
  if (t < T_OFF) {                                                                                                              // the banister
    const th = railTh(t), hopC = 1.5 * Math.sin(Math.PI * clamp((t - 66.92) / .13)), rb = railBall(th, railPhi(t), hopC);
    return { p: rb.p, n: rb.n, sq: Math.max(hitSquash(t, T_RAIL, .35, .03, .1), hitSquash(t, 64.459, .16, .02, .1), hitSquash(t, 66.92, .12, .02, .08)) };
  }
  if (t < T_FLOOR) return chain(t, IMP, 981, .42, .12);
  return { p: FLOOR_P.clone().addScaledVector(HD.v, t - T_FLOOR), n: UP, sq: hitSquash(t, T_FLOOR, .34, .02, .05) };
}
const ballP = (t) => ballState(clamp(t, T0, T1 - 1e-4)).p;
function ballAvg(t, w) { const p = V(); for (let k = -2; k <= 2; k++) p.addScaledVector(ballP(t + k * w / 2), [.1, .25, .3, .25, .1][k + 2]); return p; }

// ---------------------------------------------------------------- pendulum, tread flex
const TICK = B.T.TICK, pendPhase = pchip([52.18, TICK[0], TICK[1], TICK[2], TICK[3], 57.7], [-Math.PI, 0, Math.PI, TAU, 3 * Math.PI, 4 * Math.PI]);
function pendulum(t) {
  const house = .16 * Math.sin((t - B.BEAT0) * Math.PI / (B.BEAT * 2.5)), w = ramp(t, 51.4, 52.5) * (1 - ramp(t, 57.4, 58.6)); if (w <= 0) return house;
  let a = .105 * Math.cos(pendPhase(t)); TICK.forEach((tk, k) => { a += (k % 2 ? -1 : 1) * .012 * ring(t, tk, 11, 16); });
  return lerp(house, a, w);
}
function treadFlex(i, t) { let y = 0; for (const m of IMP) if (m.tread === i && t >= m.t) y -= 1.5 * Math.exp(-7 * (t - m.t)) * Math.sin(TAU * 7 * (t - m.t)); return y; }
function poseShared(t, S) {
  S.clock.pendulum.rotation.z = pendulum(t);
  for (let i = 15; i <= 23; i++) S.stairs.children[i - 1].position.y = -i * ST.rise + (t > 68 && t < 77 ? treadFlex(i, t) : 0);
}

// ---------------------------------------------------------------- cameras
const SHOTS = [['h1', 46.0], ['h2', 47.45], ['h3', 49.7], ['h4', 52.9], ['h5', 54.9], ['h6', 57.72], ['h7', 58.9], ['h8', 59.82], ['h9', T_POP], ['h10', 62.27], ['r1', 63.3], ['r2', 64.75], ['r3', 66.75], ['st1', 68.0], ['st2', 69.9], ['st3', 73.25]];
function shotAt(t) { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q[1]) s = q; return s; }
const h2x = pchip([47.45, 48.2, 49.0, 49.7], [528, 442, 348, 264]);
const shake = (t, t0, a, f = 13, d = 8) => t < t0 ? 0 : a * Math.exp(-d * (t - t0)) * Math.sin(TAU * f * (t - t0));
const CAM = {
  h1(t) {   // locked-off low wide on the shrine: the hit, the bowling ball rocks out, the dribble, the thud
    const k = ramp(t, 46.5, 47.2);
    return { pos: V(570 + 3 * k, 30 + shake(t, T_THUD, 1.6), 444 + 2 * k + shake(t, T_THUD, .6, 9)), look: V(650 - 2 * k, lerp(56, 44, k) + shake(t, T_THUD, 2.2, 11), 523 - 6 * k), fov: 56 };
  },
  h2(t) {   // low leading dolly, looking back east: ball foreground, bowling ball crossing, the dock at the far end
    const b = ballAvg(t, .2), pos = V(h2x(t), 8.5 + 2 * ramp(t, 48, 49.7), 474 - 4 * ramp(t, 47.5, 49.7));
    const d1 = b.clone().sub(pos).normalize(), d2 = V(745, 14, 478).sub(pos).normalize();
    return { pos, look: pos.clone().addScaledVector(d1, 55).addScaledVector(d2, 45), fov: 44 };
  },
  h3(t) {   // long lens, locked off at carpet height: three planes, three speeds
    return { pos: V(118, 6.5, 466), look: V(600, 11, 474), fov: lerp(17, 15.5, ramp(t, 49.7, 52.9)) };
  },
  h4(t) {   // macro at the stall: the pile is a landscape; the pendulum ticks behind
    const k = ramp(t, 52.9, 54.9);
    return { pos: V(275 - 2 * k, 5.8, 438 + 4 * k), look: V(231, 30, 528), fov: 47, near: .5 };
  },
  h5(t) {   // locked-off low wide: ball, clock, and the vacuum growing behind
    return { pos: V(150, 8, 436), look: V(234, 33, 490.5), fov: 56 };
  },
  h6(t) {   // lead shot under the bumper: the machine fills the frame behind the ball
    const b = ballAvg(t, .22), r = ramp(t, 57.72, 58.9);
    return { pos: V(b.x - 38 + 6 * r, 5.2 + .4 * Math.sin(t * 37) * r, b.z - 8 - 2 * r), look: V(b.x + 30, 7, b.z + 3), fov: 62, roll: .02 * Math.sin(t * 23) * r, near: 1 };
  },
  h7(t) {   // low pursuit, wide: the hall runs out, the well looms; overshoots into the slam
    const tc = Math.min(t, T_PINCH), v = vacAt(tc), over = t > T_PINCH ? 237 * .06 * (1 - Math.exp(-(t - T_PINCH) / .06)) : 0, b = ballAvg(Math.min(t, T_PINCH - .01), .12);
    const pos = V(v.x + 16, 21, v.z - 42).addScaledVector(F_END, over * .7);
    return { pos, look: V(b.x - 75, 12, b.z + 12), fov: 66 };
  },
  h8(t) {   // through the balusters from over the void: the pinch
    const k = ramp(t, 60.5, 61.5), sh = shake(t, T_PINCH, 1, 12, 9);
    return { pos: V(-126 + 2.2 * k, 16.5 - 1.2 * k + .5 * sh, 488 - 1.8 * k), look: V(-100.5, 6 + .8 * sh, 471.5), fov: lerp(39, 33, ramp(t, 60.1, 61.5)), roll: .02 * sh, near: .5 };
  },
  h9(t) {   // the pop, wide, from out over the well: up the post like a pinched seed
    const b = ballAvg(t, .14);
    return { pos: V(-172, 52 + 3 * ramp(t, T_POP, 62.27), 503), look: V(lerp(-101, b.x, .3), 31 + .44 * clamp(b.y, 0, 130), lerp(479, b.z, .3)), fov: 68 };
  },
  h10(t) {  // it lands on the rail by the newel cap, wobbling over the drop
    const b = ballAvg(t, .2), k = ramp(t, 62.3, 63.3);
    return { pos: V(-140 - 2 * k, 62 - 2 * k, 494 - 3 * k), look: V(b.x, b.y - 2, b.z), fov: 50 };
  },
  r1(t) {   // banked chase along the rail, hanging over the well
    const th = railTh(t), thc = lerp(th, railTh(t - .25), .5) - .55, f = railFrame(thc), b = ballP(t);
    const pos = f.A.clone().addScaledVector(f.N, 15).addScaledVector(f.L, -15), ahead = railFrame(th + .5).A;
    return { pos, look: b.clone().lerp(ahead, .35), fov: 60, roll: -.2 };
  },
  r2(t) {   // straight down the well: the ball circles the brink; on the landing the bowling ball arrives with the vacuum
    const k = (t - 64.75) / 2;
    return { pos: V(-128, 160 - 8 * k, 440), look: V(-138 + 3 * k, -80, 476), fov: 66, roll: -.25 + .14 * k };
  },
  r3(t) {   // ahead of it on the rail, looking back up the helix: it comes at us faster and faster
    const th = railTh(t), lead = lerp(.95, .5, ramp(t, 66.75, 68.0)), f = railFrame(th + lead), b = ballP(t);
    return { pos: f.A.clone().addScaledVector(f.N, 5).addScaledVector(f.L, -17), look: b.clone().lerp(railFrame(th - .6).A, .25), fov: 58, roll: .18 };
  },
  st1(t) {  // from below, between the flights: the ball comes round the rail above, is flung off, and bounces past the lens
    const b = ballAvg(t, .3);
    return { pos: V(-25.5, -248, 468.8), look: b, fov: 60 };
  },
  st2(t) {  // low on a lower tread looking up the staircase: a mountain range
    const b = ballAvg(t, .4);
    return { pos: V(-210.2, -306, 599.9), look: V(b.x, b.y * .85 - 48, b.z), fov: 66 };
  },
  st3(t) {  // den floor, wide: the triple stumble and out across the floor
    const b = ballAvg(t, .3), k = ramp(t, 73.25, 75.2);
    return { pos: V(-335, -398, 425), look: V(lerp(-215, b.x, .55 + .3 * k), lerp(-385, b.y, .6) + 4, lerp(550, b.z, .55 + .3 * k)), fov: 50 };
  },
};

// ---------------------------------------------------------------- lighting
const SCONCES = [V(120, 182, 540), V(430, 182, 540), V(690, 182, 540)];
function lightAt(t) {
  const id = shotAt(t)[0], b = ballAvg(t, .2);
  const hall = (i = 5) => SCONCES.map(pos => ({ pos, i, color: 0xffd09a, dist: 520 }));
  if (id === 'h1') return { sun: 0, hemi: 1.35, env: .8, key: { pos: V(620, 210, 470), target: V(652, 40, 520), i: 16, angle: .75, penumbra: .8, color: 0xffe0b4 }, points: hall(6), vignette: .4 };
  if (id === 'h2' || id === 'h3') return { sun: 0, hemi: 1.3, env: .8, key: { pos: V(b.x + 60, 200, 520), target: b, i: 15, angle: .8, penumbra: .9, color: 0xffe0b4 }, points: hall(6), vignette: .38 };
  if (id === 'h4') return { sun: 0, hemi: 1.15, env: .8, key: { pos: V(250, 130, 420), target: V(228, 40, 530), i: 9, angle: .6, penumbra: .9, color: 0xffe2bc }, points: hall(5), vignette: .45 };
  if (id === 'h5') return { sun: 0, hemi: 1.2, env: .8, key: { pos: V(300, 200, 520), target: V(270, 5, 480), i: 13, angle: .75, penumbra: .9, color: 0xffe0b4 }, points: hall(5.5), vignette: .42 };
  if (id === 'h6') return { sun: 0, hemi: 1.25, env: .8, key: { pos: V(b.x - 30, 170, 520), target: b, i: 12, angle: .8, penumbra: .9, color: 0xffe0b4 }, points: hall(6), vignette: .42 };
  if (id === 'h7') return { sun: 7, hemi: 1.3, env: .85, exposure: 1.0, bloom: .3, shadowSize: 300, shadowFocus: V(-60, 0, 470), key: { pos: V(b.x + 60, 190, 500), target: b, i: 10, angle: .8, penumbra: .9, color: 0xffe0b4 }, points: hall(5), vignette: .4 };
  if (id === 'h8') return { sun: 7, hemi: 1.2, env: .85, shadowSize: 200, shadowFocus: V(-100, 0, 475), key: { pos: V(-150, 120, 520), target: V(-100, 4, 472), i: 6, angle: .5, penumbra: .9, color: 0xffe6c4 }, vignette: .5 };
  if (id === 'h9' || id === 'h10' || id === 'r1' || id === 'r3') return { sun: 7, hemi: 1.35, env: .9, shadowSize: 260, shadowFocus: V(-120, 40, 490), key: { pos: V(-60, 220, 430), target: V(-105, 60, 490), i: 9, angle: .7, penumbra: .9, color: 0xffe6c4 }, vignette: .38 };
  if (id === 'r2') return { sun: 7, hemi: 1.4, env: .9, shadowSize: 300, shadowFocus: V(-120, 0, 470), key: { pos: V(-160, 215, 480), target: V(-160, -420, 480), i: 60, angle: .55, penumbra: 1, color: 0xcfdcff, shadow: false }, vignette: .45 };
  if (id === 'st1') return { sun: 7, hemi: 1.25, env: .85, hemiSky: 0xc4cedc, shadowSize: 300, shadowFocus: V(-160, -60, 480), key: { pos: V(-160, -60, 480), target: V(-80, -280, 450), i: 26, angle: .9, penumbra: 1, color: 0xdfe6ff }, points: [{ pos: V(-40, -200, 560), i: 6, color: 0xffd09a, dist: 500 }], vignette: .42 };
  if (id === 'st2') return { sun: 0, hemi: 1.2, env: .8, hemiSky: 0xb9c6dc, key: { pos: V(-160, -120, 480), target: V(-130, -330, 580), i: 34, angle: .9, penumbra: 1, color: 0xdfe6ff }, points: [{ pos: V(-260, -250, 640), i: 8, color: 0xffd09a, dist: 600 }], vignette: .42 };
  return { sun: 0, hemi: 1.2, env: .8, hemiSky: 0xb4c2dc, key: { pos: V(-200, -200, 470), target: V(-260, -415, 520), i: 34, angle: .9, penumbra: 1, color: 0xdfe6ff }, points: [{ pos: V(-380, -300, 560), i: 9, color: 0xffd09a, dist: 700 }], vignette: .42 };
}

// ---------------------------------------------------------------- build
function swirlTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#131a31'; x.fillRect(0, 0, 512, 256);
  const cols = ['#223660', '#0b1020', '#2a4274', '#18264a', '#33507e'];
  for (let k = 0; k < 16; k++) {
    x.strokeStyle = cols[k % cols.length]; x.globalAlpha = .34 + .2 * ((k * 7) % 3) / 2; x.lineWidth = 5 + (k * 5) % 13; x.beginPath();
    for (let i = -20; i <= 532; i += 6) { const y = 128 + 105 * Math.sin(k * 1.9 + i / 512 * TAU * (1 + k % 2)) * Math.cos(k * .7) + 30 * Math.sin(i / 512 * TAU * 3 + k * 2.3); i === -20 ? x.moveTo(i, y) : x.lineTo(i, y); }
    x.stroke();
  }
  x.globalAlpha = .9; x.strokeStyle = '#d8cfae'; x.lineWidth = 2.5; x.beginPath(); x.arc(256, 150, 13, 0, TAU); x.stroke(); x.beginPath(); x.arc(256, 150, 7, 0, TAU); x.stroke(); x.globalAlpha = 1;
  return tex(c);
}

export default {
  id: 's04-hall', t0: T0, t1: T1,
  _dbg: { bowlAt, vacAt, ballState, railBall, railTh, railPhi, IMP },

  build(ctx) {
    const { scene, M } = ctx, S = ctx.shared, P = this.props = {}, root = group(scene);
    const mk = (c, o) => mat(c, o);
    const mVacBody = mk(0x2b2f36, { rough: .42 }), mVacBump = mk(0x121416, { rough: .6 }), mSage = mk(0x55684a, { rough: .5 }), mWelly = mk(0xcfa72c, { rough: .38 }), mSepia = mk(0x8a7558, { rough: .8 }), mNavyCloth = mk(0x24325a, { rough: .9 });
    const mDust = () => new THREE.MeshBasicMaterial({ color: 0xcdbf9f, transparent: true, opacity: 0, depthWrite: false });

    // ----- the bowling ball: a Group at its centre -----
    const bowl = S.bowl = group(scene, BOWL0.x, BOWL0.y, BOWL0.z);
    const bm = M.bowling.clone(); bm.map = swirlTexture(); bm.bumpMap = null; bm.color.set(0xffffff); bm.envMapIntensity = 1.25;
    const bmesh = new THREE.Mesh(new THREE.SphereGeometry(RB, 48, 32), bm); bmesh.castShadow = bmesh.receiveShadow = true; bowl.add(bmesh);
    for (const [a, b, r] of [[.42, -.3, 1.15], [.42, .3, 1.15], [.95, 0, 1.4]]) { const d = V(Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)).applyAxisAngle(V(1, 0, 0), -.75); rod(bowl, M.black, d.clone().multiplyScalar(RB - 1.2), d.clone().multiplyScalar(RB + .06), r).castShadow = false; }
    bowl.userData = { radius: RB, mesh: bmesh, restAt: [P4[0], RB, P4[1]] };

    // ----- its shrine on the console (top y = 78, x 610..700, z 524..558) -----
    sph(root, M.linen, 655, 78.12, 541, 9.5, .012, 1).castShadow = false;                               // doily
    const stand = P.stand = group(root, 655, 78, 541);                                                   // brass ring stand
    lathe(stand, M.brass, [[6.6, 0], [6.6, .5], [4.9, .9], [4.25, 2.3], [4.6, 2.9]], 0, 0, 0, 32); torus(stand, M.brass, 0, 2.8, 0, 4.7, .7);
    const trophy = P.trophy = group(root, 628, 78, 547);                                                 // bowling trophy
    box(trophy, M.walnutDark, 0, 1.5, 0, 9, 3, 9); box(trophy, M.ebony, 0, 3.7, 0, 6.6, 1.4, 6.6); box(trophy, M.brass, 0, 3.7, -3.4, 4.6, .9, .2);
    lathe(trophy, M.brass, [[2.3, 4.4], [1, 6], [.9, 10], [2, 11.2], [4.8, 15], [5.7, 19.6], [5.2, 19.6], [4.4, 15.6], [1.6, 11.8]], 0, 0, 0, 28);
    for (const sx of [-1, 1]) torus(trophy, M.brass, sx * 5.9, 16, 0, 2.1, .32, 0); sph(trophy, M.brass, 0, 21.4, 0, 1.9);
    const pin = P.pin = group(root, 678, 78, 535);                                                       // a bowling pin that will not stay up
    lathe(pin, M.ivory, [[2.1, 0], [2.9, 3], [3.1, 7], [2.3, 12], [1.35, 16], [1.6, 19], [1.2, 21.4], [0, 22.2]], 0, 0, 0, 24); for (const y of [15.6, 16.8]) torus(pin, M.paintNavy, 0, y, 0, 1.42, .2);
    const frame = (x, z, w, h, tilt) => { const g = group(root, x, 78, z); g.rotation.x = tilt; box(g, M.brassDull, 0, h / 2, 0, w, h, .8); box(g, M.paper, 0, h / 2, -.45, w - 2, h - 2, .2); box(g, mSepia, 0, h / 2 + .4, -.55, w - 4.4, h - 5, .1); box(g, M.brassDull, 0, h * .32, 2.2, 1.2, h * .66, .3).rotation.x = .5; return g; };
    P.frameA = frame(694, 549, 10, 13, .2); P.frameB = frame(640, 552, 12, 9.5, .22);
    const hang = (x, y, w, h, m) => { const g = group(root, x, y, 558.2); box(g, m, 0, -h / 2 - 3, 0, w, h, 1.6); box(g, M.paper, 0, -h / 2 - 3, -.75, w - 5, h - 5, .3); box(g, mSepia, 0, -h / 2 - 3, -.9, w - 10, h - 9, .15); return g; };
    P.hangA = hang(655, 143, 34, 25, M.walnutDark); P.hangB = hang(690, 132, 15, 19, M.brassDull); box(root, M.brass, 655, 108, 559, 16, 4.5, .6);

    // ----- the robot vacuum -----
    const vac = S.vacuum = group(scene, 745, 0, 480), tilt = group(vac);
    lathe(tilt, mVacBody, [[0, 1], [15.2, 1], [16.2, 2.2], [17.1, 6.2], [16.5, 7.6], [15, 8.2], [0, 8.4]], 0, 0, 0, 48);
    const bump = new THREE.Mesh(new THREE.LatheGeometry([[15.5, 1.1], [16.5, 2.2], [17.5, 6.3], [16.9, 7.5], [15.4, 8.3]].map(p => new THREE.Vector2(p[0], p[1])), 28, Math.PI + .12, Math.PI - .24), mVacBump); bump.castShadow = bump.receiveShadow = true; tilt.add(bump);
    cyl(tilt, M.lacquer, 0, 8.45, 0, 12.6, .25); cyl(tilt, mVacBody, 0, 9.3, 0, 4.3, 1.7); cyl(tilt, M.lacquer, 0, 10.2, 0, 3.6, .2);
    const lightMat = new THREE.MeshBasicMaterial({ color: 0x050607 });
    const ringL = torus(tilt, lightMat, 0, 8.75, 0, 6.2, .5); ringL.castShadow = false;                                  // status ring on the lid
    const bar = new THREE.Mesh(new THREE.LatheGeometry([[17.62, 4.5], [17.72, 5.0], [17.62, 5.5]].map(p => new THREE.Vector2(p[0], p[1])), 14, 1.5 * Math.PI - .55, 1.1), lightMat); bar.material.side = THREE.DoubleSide; tilt.add(bar);   // and its echo across the bumper
    const brushes = [-1, 1].map(s => { const g = group(tilt, -11.5, 1.2, s * 11.5); for (let k = 0; k < 3; k++) { const a = group(g); a.rotation.y = k * TAU / 3; box(a, M.plasticWhite, 3.9, -.3, 0, 7.8, .28, .8).rotation.z = -.1; } cyl(g, mVacBump, 0, 0, 0, 1.3, 1); return g; });
    vac.userData = { tilt, bumper: bump, light: ringL, lightBar: bar, lightMat, brushes, radius: 17, front: 'local -x' };
    box(root, M.plasticWhite, 770.5, 6, 480, 13, 12, 24); box(root, mVacBody, 757, .4, 480, 30, .8, 26); sph(root, new THREE.MeshBasicMaterial({ color: new THREE.Color(.2, 1.4, 1.2) }), 763.8, 9.5, 480, .7).castShadow = false;   // dock

    // ----- hall dressing: keep the runner and the north strip (the bowling ball's lane) clear -----
    const boot = (x, z) => { const g = group(root, x, 0, z); lathe(g, mWelly, [[3.5, 5], [3.8, 19], [4.4, 21.5], [4.0, 21.5], [3.3, 6]], 0, 0, 0, 20); cyl(g, M.black, 0, 20, 0, 3.7, .3); rbox(g, mWelly, 0, 3.9, 5.4, 7.8, 6.6, 18.5, 3); box(g, M.rubberBlack, 0, .5, 5.4, 8.2, 1, 19); return g; };
    boot(603, 538).rotation.y = 2.5; P.boot = boot(688, 490);
    // east wall: a big print, a small frame, the socket and cable of the dock
    box(root, M.walnutDark, 779.1, 128, 512, 1.8, 46, 62); box(root, M.paper, 778.1, 128, 512, .4, 38, 54); box(root, M.paintSage, 777.9, 124, 512, .2, 24, 40); box(root, M.paintMustard, 777.8, 132, 500, .2, 9, 9);
    box(root, M.brassDull, 779.2, 142, 446, 1.4, 22, 17); box(root, M.paper, 778.5, 142, 446, .3, 17, 12);
    box(root, M.plasticWhite, 779.3, 24, 462, .8, 8, 8); rod(root, M.rubberBlack, V(778.8, 24, 462), V(777, 3, 466), .35); rod(root, M.rubberBlack, V(777, 3, 466), V(775, 1.2, 474), .35);
    { const g = group(root, 302, 0, 547); lathe(g, M.brassDull, [[8, 0], [8, 1.2], [7.4, 2.4], [8.6, 41], [9.2, 43], [8.5, 43], [7.3, 3]], 0, 0, 0, 24); cyl(g, M.black, 0, 30, 0, 7.6, .3);     // umbrella stand
      [[mNavyCloth, .12, .1, 0], [mSage, -.13, -.06, 2.1]].forEach(([m, rx, rz, ry]) => { const u = group(g, 0, 3, 0); u.rotation.set(rx, ry, rz); lathe(u, m, [[.5, 0], [2.3, 8], [2.6, 44], [1.1, 62], [.6, 62]], 0, 0, 0, 12); rod(u, M.walnut, V(0, 60, 0), V(0, 76, 0), .6); torus(u, M.walnut, 3, 76, 0, 3, .65, 0); }); }
    { const g = group(root, 266, 0, 546); cyl(g, M.walnut, 0, 57, 0, 13, 2.2); for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + .5; rod(g, M.walnut, V(Math.cos(a) * 3, 56, Math.sin(a) * 3), V(Math.cos(a) * 11, 0, Math.sin(a) * 11), 1.1); }      // side table + plant
      lathe(g, M.ceramicBlue, [[4.6, 58.1], [6.4, 60], [7.2, 68], [6.6, 69], [5.8, 68]], 0, 0, 0, 20); cyl(g, M.walnutDark, 0, 67.6, 0, 5.9, .4);
      P.leaves = []; for (let k = 0; k < 7; k++) { const a = k * 2.4, l = group(g, 0, 68, 0); l.rotation.set(0, a, 0); const m = sph(l, M.leaf, 0, 9 + (k % 3) * 2.5, 0, 1.5, 6.5 + (k % 3), .25); m.position.x = 4 + (k % 2) * 2; m.rotation.z = -.45 - (k % 3) * .16; P.leaves.push(l); } }
    { const g = group(root, 530, 0, 548); for (const y of [9, 24]) box(g, M.oak, 0, y, 0, 62, 1.8, 19); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, M.oak, sx * 29, 13, sz * 8, 2, 26, 2);              // shoe rack
      [[-20, 10, mNavyCloth], [-10, 10, mNavyCloth], [8, 10, M.walnutDark], [18, 10, M.walnutDark], [-14, 25, M.paintMustard], [14, 25, mSage]].forEach(([x, y, m], k) => { const s = rbox(g, m, x, y + 3.2, 0, 7.5, 5, 15, 2.2); s.rotation.y = (k % 2 ? .08 : -.06); }); }
    box(root, M.walnut, 368, 168, 407.2, 84, 7, 1.8); for (let k = 0; k < 4; k++) rod(root, M.brass, V(338 + k * 20, 168, 408), V(338 + k * 20, 171, 411.5), .5);                                          // coat hooks
    rbox(root, M.fabricPlum, 339, 132, 410.2, 25, 70, 5.4, 2); box(root, M.paintMustard, 359, 141, 409.4, 6, 54, 2.4); lathe(root, M.fabricGreen, [[10, 0], [9.6, 1], [5.6, 1.6], [5, 6.5], [0, 7.5]], 398, 168.5, 412, 20).rotation.x = Math.PI / 2 - .25;
    box(root, M.carpetOchre, 655, .35, 424, 62, .7, 30).castShadow = false;                                                                                                                                 // door mat
    // landing: north balustrade (the landing is otherwise open on that side) and a potted fern in its corner
    for (let x = -100; x <= -4; x += 16) rod(root, M.brassDull, V(x, 0, 402), V(x, 88, 402), .9); rod(root, M.walnut, V(-108, 90, 402), V(2, 90, 402), 2.6); box(root, M.walnutDark, -54, 3, 402, 110, 6, 3);
    { const g = group(root, -92, 0, 417); lathe(g, M.ceramic, [[6, 0], [8.5, 3], [9.5, 17], [8.6, 18], [7.6, 17]], 0, 0, 0, 20); cyl(g, M.walnutDark, 0, 16.6, 0, 7.8, .4); for (let k = 0; k < 6; k++) { const l = group(g, 0, 17, 0); l.rotation.y = k * 1.05 + .3; const m = sph(l, M.leaf, 5 + (k % 2) * 3, 13 + (k % 3) * 4, 0, 1.8, 9 + (k % 3) * 1.5, .22); m.rotation.z = -.38 - (k % 3) * .14; } }
    // rail joints (brass sleeves) on the inner handrail
    for (const c of COLLARS) rod(root, M.brassDull, railFrame(c - .068).A, railFrame(c + .068).A, 3.02);
    // lost things on the stairs
    const onTread = (i, th, r) => { const p = B.stair(th, r); return group(root, p.x, -i * ST.rise, p.z); };
    P.books = onTread(19, 7.36, 139); P.books.rotation.y = -7.36 + .2; box(P.books, M.book(1), 0, 1.4, 0, 15, 2.8, 11); box(P.books, M.book(2), .6, 4, .4, 13.5, 2.4, 10).rotation.y = .2; box(P.books, M.book(4), -.4, 6.3, 0, 12, 2.2, 9).rotation.y = -.15;
    P.slipper = onTread(22, 8.5, 139); P.slipper.rotation.y = -8.5 + 1.1; rbox(P.slipper, mNavyCloth, 0, 2.4, 0, 9, 4.8, 21, 2.2); rbox(P.slipper, M.fabricCream, 0, 3.2, 5.5, 7, 3.6, 9, 1.6);
    // dust puffs: one per stair impact + one for the thud
    P.puffs = IMP.slice(1).map((m) => { const g = sph(root, mDust(), m.p.x, m.p.y - R + .6, m.p.z, 1, .35, 1); g.castShadow = g.receiveShadow = false; g.userData.t = m.t; return g; });
    S.clock.override = true;
  },

  update(t, ctx) {
    const S = ctx.shared, P = this.props; if (!P) return;
    poseShared(t, S);
    // ----- bowling ball + vacuum: ours until 75.2, then s05 takes them over -----
    if (t < T1) {
      const bp = bowlAt(t); S.bowl.position.copy(bp); if (t <= T0) S.bowl.quaternion.copy(BOWL_Q0); else bowlQuat(t, S.bowl.quaternion);
      const v = t < 49 ? { x: 745, z: 480, psi: 0 } : vacAt(t), vac = S.vacuum, ud = vac.userData;
      const strain = pulse(t, 60.2, 61.5, T_POP, 61.62);
      vac.position.set(v.x, 17 * Math.sin(Math.max(0, -ud.tilt.rotation.z)) * 0 + .1 * strain * Math.abs(Math.sin(t * 70)) + .5 * Math.max(0, shake(t, T_THUD, 1, 7, 9)), v.z); vac.rotation.y = v.psi;
      const pit = vacPitch(t); ud.tilt.rotation.z = pit; ud.tilt.position.y = 16 * Math.abs(Math.sin(pit));   // pivots on whichever edge stays down
      const a = brushAngle(t); ud.brushes[0].rotation.y = a; ud.brushes[1].rotation.y = -a;
      const c = vacLight(t); ud.lightMat.color.setRGB(c[0], c[1], c[2]);
      let bin = 0; for (const [tb, amp] of VBUMPS) if (t >= tb) bin = Math.max(bin, amp * 9 * Math.exp(-10 * (t - tb))); ud.bumper.position.x = Math.min(1.2, bin) + .6 * strain;      // bumper presses in
    }
    // ----- the shrine reacts -----
    const hit = t - T0, thud = t - T_THUD;
    const st = P.stand; st.position.set(655, 78, 541 + 1.6 * ramp(t, 46.3, 46.5) + .6 * ramp(t, 46.44, 46.62)); st.rotation.set(.16 * ringSin(t, 46.44, 5.5, 4.5) + .05 * ringSin(t, T0, 9, 9), 1.4 * ramp(t, 46.44, 47.4), .12 * ring(t, 46.5, 5.5, 4.5) * ramp(t, 46.44, 46.6));
    P.trophy.rotation.set(.012 * ringSin(t, T0, 8, 6) + .075 * ringSin(t, T_THUD, 3.6, 2.2), 0, .05 * ringSin(t, T_THUD + .04, 3.1, 2.4)); P.trophy.position.y = 78 + (thud > 0 ? .8 * Math.max(0, Math.sin(Math.PI * clamp(thud / .12))) : 0);
    const fall = thud < 0 ? 0 : clamp(1 - Math.cos(clamp(thud / .62) * Math.PI / 2) + .0, 0, 1), roll = thud < .62 ? 0 : 1 - Math.exp(-2.2 * (thud - .62));   // the pin wobbles, then topples west and rolls
    P.pin.rotation.set(.05 * ringSin(t, T0, 6, 5) * (1 - fall), -.5 * roll, fall * Math.PI / 2 + .03 * ring(t, T0, 6, 5) * (1 - fall) + (thud > .62 ? .06 * ringSin(t, T_THUD + .62, 7, 9) : 0));
    P.pin.position.set(678 - 2.6 * fall - 5 * roll, 78 + 2.9 * fall, 535 - 4 * roll);
    P.frameA.rotation.x = .2 + .02 * ringSin(t, T0, 9, 8) + (thud < 0 ? 0 : -(Math.PI / 2 + .2) * clamp(Math.pow(clamp((thud - .1) / .7), 2.4)) + .05 * ringSin(t, T_THUD + .8, 8, 10));  // flops face down
    P.frameB.rotation.x = .22 + .015 * ringSin(t, T0, 10, 8) + .05 * ringSin(t, T_THUD, 6, 4); P.frameB.rotation.y = .12 * ramp(t, T_THUD, T_THUD + .3);
    P.hangA.rotation.z = .02 * ringSin(t, T0, 2.2, 1.5) + .09 * ringSin(t, T_THUD, 1.5, .55); P.hangB.rotation.z = -.03 * ringSin(t, T0, 2.6, 1.6) - .13 * ringSin(t, T_THUD + .05, 1.8, .6);
    // the boot the vacuum shoves aside
    const [bx, bz, br] = bootXZR(t), bo = P.boot; bo.position.set(bx, 4.4 + (thud > 0 ? 1.2 * Math.max(0, Math.sin(Math.PI * clamp(thud / .14))) : 0), bz); bo.rotation.set(0, br, Math.PI / 2 + .04 * ringSin(t, T_BOOT, 6, 5));
    P.leaves.forEach((l, k) => { l.rotation.z = .05 * ringSin(t, T_THUD + .1, 2.4 + k * .13, 1.2) * .4 + .03 * ringSin(t, T_B3 + .3, 3 + k * .2, 2); });
    // stairs: things hop when the ball lands on their tread; dust
    const hopOn = (i, amp) => { let y = 0; for (const m of IMP) if (m.tread === i && t >= m.t) y += amp * Math.max(0, Math.sin(Math.PI * clamp((t - m.t - .02) / .16))); return y; };
    P.books.position.y = -19 * ST.rise + treadFlex(19, t) + hopOn(19, 1.6); P.books.rotation.z = .04 * ringSin(t, 71.866, 6, 6);
    P.slipper.position.y = -22 * ST.rise + treadFlex(22, t) + hopOn(22, 2.2); P.slipper.rotation.x = .1 * ringSin(t, 74.327, 5, 6);
    for (const g of P.puffs) { const u = (t - g.userData.t) / .55; if (u > 0 && u < 1) { g.visible = true; const s = 3 + 11 * Math.sqrt(u); g.scale.set(s, s * .32, s); g.material.opacity = .17 * (1 - u) * (1 - u); } else g.visible = false; }
  },

  ball(t) { return ballState(t); },

  camera(t, ctx) {
    poseShared(t, ctx.shared);                 // camera() runs after every sequence's update(): the pendulum and the treads are ours in this range
    if (DBG) return { pos: V(...DBG.pos), look: V(...DBG.look), fov: DBG.fov || 40, near: DBG.near || 1, shot: 'dbg' };
    const s = shotAt(t), c = CAM[s[0]](t); c.shot = 's04-' + s[0]; return c;
  },

  lighting(t) { return lightAt(t); },
};

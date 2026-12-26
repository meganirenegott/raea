// s03 — THE KITCHEN (20.0 – 46.0): counter chaos, the glass and the spoon, the launch into the hall.
// Everything is a pure function of recording time t. Units cm, y up, x east, z south.
import { THREE, V, TAU, clamp, lerp, smooth, ramp, pulse, ring, ringSin, hop, hitSquash, hash, mat, texWood, box, uvBox, cyl, rod, lathe, torus, rbox, ball as sph, group } from '../lib.js';
import B from '../bible.js';

const R = B.R, CT = 90, YC = CT + R;                 // counter top, ball centre when rolling on it
const rad = (d) => d * Math.PI / 180;

// monotone cubic through [[t, v], ...]
function pchip(keys) {
  const n = keys.length, x = keys.map(k => k[0]), y = keys.map(k => k[1]), d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return (t) => {
    if (t <= x[0]) return y[0]; if (t >= x[n - 1]) return y[n - 1]; let i = 0; while (x[i + 1] < t) i++;
    const h = x[i + 1] - x[i], u = (t - x[i]) / h, u2 = u * u, u3 = u2 * u;
    return y[i] * (2 * u3 - 3 * u2 + 1) + m[i] * h * (u3 - 2 * u2 + u) + y[i + 1] * (-2 * u3 + 3 * u2) + m[i + 1] * h * (u3 - u2);
  };
}
const decel = (tau, v0, a) => v0 * tau - .5 * a * tau * tau;   // distance rolled with constant deceleration

// =====================================================================================================
// TIMELINE
// =====================================================================================================
const T_BOARD = 20.201, T_TOAST = 20.423, T_POP = 21.432, T_KETTLE = 22.268, T_PIN = 22.686, T_BUMP = 23.94, T_OFF = 25.19, T_DOWN = 25.40,
  T_MILL = 26.448, T_KISS = 28.514, T_EDGE = 32.705, T_LEAVE = 32.855, T_BOWL = 33.10, T_TIP = 41.03, T_FALL = 42.68, T_HIT = 43.096;
// beats on which the glass's base slaps the counter (measured from the recording)
const BEATS = [28.514, 28.932, 29.35, 29.768, 30.186, 30.604, 31.022, 31.44, 31.858, 32.276, 32.694, 33.112, 33.53, 33.948, 34.366, 34.783, 35.201, 35.619, 36.037, 36.455, 36.873, 37.291, 37.709, 38.127, 38.545, 38.963, 39.381, 39.799, 40.194, 40.612, 41.03];

// ---------- the world clock W(t): physical seconds elapsed since 41.0 (slow motion around the fall and at the apex) ----------
const G_FLY = 600, T_FLY = 1.15;                    // dreamy gravity + physical duration of the rescue flight
const valleyA = (t) => pulse(t, 41.0, 41.3, 42.93, T_HIT);           // glass topple: rate 1 -> .3
const valleyB = (t) => pulse(t, 43.25, 43.9, 44.95, 45.85);          // apex of the flight: rate 1 -> RS
const WN = 3000, W0 = 41, WDT = 5 / WN, Wa = new Float64Array(WN + 1), Wb = new Float64Array(WN + 1);
for (let i = 1; i <= WN; i++) { const tm = W0 + (i - .5) * WDT; Wa[i] = Wa[i - 1] + (1 - .7 * valleyA(tm)) * WDT; Wb[i] = Wb[i - 1] + valleyB(tm) * WDT; }
let RS = .12;
const tab = (A, t) => { const f = clamp((t - W0) / WDT, 0, WN), i = Math.min(WN - 1, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
const W = (t) => t <= W0 ? t - W0 : t >= 46 ? tab(Wa, 46) - (1 - RS) * tab(Wb, 46) + (t - 46) : tab(Wa, t) - (1 - RS) * tab(Wb, t);

// =====================================================================================================
// GEOMETRY OF THE SET PIECE
// =====================================================================================================
// spoon: lies north-south in the drawer. Bowl (north) rests on a folded cloth, the handle crosses the drawer's
// south side wall (rim y = 60) and sticks out 16 cm beyond it. The rim is the fulcrum.
const F = V(655.5, 60.9, 227);                       // fulcrum: handle axis where it bears on the rim
const REST = V(655.5, 54.2, 200);                    // ball centre at rest in the bowl
const OB = V(655.5, 60.8, 200);                      // centre of the bowl's spherical cup (inner radius 9.8) ; ball centre rides radius 6.6
const TARGET = B.HAND.console.p;
const rotF = (p, d) => { const y = p.y - F.y, z = p.z - F.z, c = Math.cos(d), s = Math.sin(d); return V(p.x, F.y + y * c - z * s, F.z + y * s + z * c); }; // d > 0 lifts the bowl
// release: the ball leaves perpendicular to the lever arm. Find the pitch at which that direction is the ballistic one to the target.
let D_REL = .9, P_REL = REST.clone(), V_REL = V();
{
  const f = (d) => { const p = rotF(REST, d), ry = p.y - F.y, rz = p.z - F.z, Dh = Math.hypot(TARGET.x - p.x, TARGET.z - p.z); return ry / (-rz) - Dh / (TARGET.y - p.y + .5 * G_FLY * T_FLY * T_FLY); };
  let a = .3, b = 1.4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } D_REL = (a + b) / 2;
  P_REL = rotF(REST, D_REL); V_REL.set((TARGET.x - P_REL.x) / T_FLY, (TARGET.y - P_REL.y + .5 * G_FLY * T_FLY * T_FLY) / T_FLY, (TARGET.z - P_REL.z) / T_FLY);
}
const ARM = REST.distanceTo(F), W_REL = V_REL.length() / ARM, H_REL = 2 * D_REL / W_REL, T_REL = T_HIT + H_REL;   // constant angular acceleration up to release
RS = 1 - ((46 - T_REL) - (tab(Wa, T_REL) - tab(Wa, 46) + (46 - T_REL)) - T_FLY) / (tab(Wb, 46) - tab(Wb, T_REL)); // so that W(46) - W(T_REL) = T_FLY
const hAfter = (t) => W(t) - W(T_HIT);

// spoon pitch (rad, + lifts the bowl)
const D_PK = D_REL + W_REL * W_REL / (2 * 361), H_PK = H_REL + W_REL / 361, H_BACK = H_PK + Math.sqrt(2 * D_PK / 40);
function spoonPitch(t) {
  if (t < T_BOWL) return 0;
  if (t < T_HIT) return -.022 * ringSin(t, T_BOWL, 7, 6);
  const h = hAfter(t);
  if (h < H_REL) return .5 * (W_REL / H_REL) * h * h;
  if (h < H_PK) return D_REL + W_REL * (h - H_REL) - .5 * 361 * (h - H_REL) * (h - H_REL);
  if (h < H_BACK) return D_PK - .5 * 40 * (h - H_PK) * (h - H_PK);
  const x = h - H_BACK; return .2 * Math.exp(-5 * x) * Math.abs(Math.sin(TAU * 2.6 * x));
}

// rolling pin: axis along z, rolls east. x of its axis.
const pinKeys = pchip([[T_BOARD, 480], [20.45, 489.5], [20.9, 496.5], [T_PIN, 514], [T_BUMP, 527], [T_OFF, 539.5], [26.0, 546.5], [28.5, 562], [T_TIP, 632.4]]);
const PIN_R = 3, PIN_Z = 210;
const pinX = (t) => t < T_TIP ? pinKeys(t) : 632.4 + 1.4 * (1 - Math.exp(-3 * W(t) + 3 * W(T_TIP)));
const pinLift = (t) => { const x = pinX(t); return 1.2 * (ramp(x, 527, 530.5) - ramp(x, 539.2, 541)); };

// ---------- the glass ----------
const GL = { rb: 3.3, r: 3.6, h: 13.5, hc: 5.5 };
const G0 = V(602.5, CT, 226.2), G1 = V(637.09, CT, 231.7), GPATH = G1.clone().sub(G0), GLEN = GPATH.length(); GPATH.normalize();
const rockAmp = pchip([[28.5, rad(7)], [29.8, rad(5)], [32.9, rad(6)], [33.25, rad(8.5)], [36, rad(9.5)], [38.5, rad(11)], [40.7, rad(13.5)]]);
const rockYaw = pchip([[28.5, rad(80)], [32.7, rad(62)], [34.6, rad(8)], [41, rad(0)]]);   // rock plane precesses from N-S to E-W
const gSteps = []; { let s = 0; for (let i = 0; i < BEATS.length - 1; i++) { const a = rockAmp((BEATS[i] + BEATS[i + 1]) / 2) * (i < 2 ? .5 : 1); gSteps.push(a); s += a; } let c = 0; for (let i = 0; i < gSteps.length; i++) { const w = gSteps[i] / s * GLEN; gSteps[i] = [c, w]; c += w; } }
const DT = V(Math.cos(rad(20)), 0, Math.sin(rad(20)));               // topple direction (east, a little south)
const EDGE = G1.clone().addScaledVector(DT, 3.1);                    // where the base bears on the counter edge (x = 640)
const TICKS = [41.424, 41.842, 42.26, 42.469];                        // lone ticks in the near-silence: the glass lurches on each
const tipBase = pchip([[T_TIP, 0], [41.2, rad(8)], [41.424, rad(11.5)], [41.842, rad(16.5)], [42.26, rad(25)], [42.469, rad(34)], [T_FALL, rad(54)]]);
const tipAng = (t) => { let a = tipBase(t); for (const k of TICKS) if (t > k) a += rad(2) * (1 - Math.exp(-30 * (t - k))); return a; };
const tipOff = pchip([[T_TIP, 3.1], [41.3, 2.4], [42.3, 1.5], [T_FALL, .8]]);
const UP = V(0, 1, 0), tiltAxis = (d) => V(d.z, 0, -d.x);            // rotating about this takes up -> d
const TH2 = rad(62), TH_HIT = rad(140), S_HIT = W(T_HIT) - W(T_FALL), OM2 = (TH_HIT - TH2) / S_HIT;
const HIT_PT = V(655.5, 65.2, 237);                                  // top of the handle where the glass lands (10 cm south of the fulcrum)
const gAxis = (th) => UP.clone().multiplyScalar(Math.cos(th)).addScaledVector(DT, Math.sin(th));
const gPerp = (th) => UP.clone().multiplyScalar(-Math.sin(th)).addScaledVector(DT, Math.cos(th));
const COM2 = (() => { const q = new THREE.Quaternion().setFromAxisAngle(tiltAxis(DT), TH2); return EDGE.clone().sub(DT.clone().multiplyScalar(.8).applyQuaternion(q)).addScaledVector(gAxis(TH2), GL.hc); })();
const COM_HIT = HIT_PT.clone().addScaledVector(gAxis(TH_HIT), -(GL.h - GL.hc)).addScaledVector(gPerp(TH_HIT), GL.r + .1);   // rim's low edge on the handle
const VG2 = COM_HIT.clone().sub(COM2).multiplyScalar(1 / S_HIT); VG2.y += .5 * 981 * S_HIT;
const VG3 = V(34, -45, 27), H_MAT = (() => { const dy = COM_HIT.y - 5.2; return (-45 + Math.sqrt(45 * 45 + 2 * 981 * dy)) / 981; })(), OM3 = (rad(270) - TH_HIT) / H_MAT;
// returns { c: base centre, q: orientation, th: tilt from vertical, roll } for the glass at time t
function glassPose(t) {
  const q = new THREE.Quaternion();
  if (t < T_KISS) return { c: G0.clone(), q, th: 0, d: GPATH };
  if (t < T_TIP) {
    let i = 0; while (BEATS[i + 1] <= t) i++;
    const u = (t - BEATS[i]) / (BEATS[i + 1] - BEATS[i]), sgn = i % 2 ? -1 : 1, mid = (BEATS[i] + BEATS[i + 1]) / 2;
    const th = rockAmp(mid) * Math.pow(Math.sin(Math.PI * u), .85), yaw = rockYaw(mid) + (i % 2 ? .18 : -.18);
    const d = V(GPATH.x * Math.cos(yaw) - GPATH.z * Math.sin(yaw), 0, GPATH.x * Math.sin(yaw) + GPATH.z * Math.cos(yaw)).multiplyScalar(sgn);
    const c = G0.clone().addScaledVector(GPATH, gSteps[i][0] + gSteps[i][1] * smooth(u));
    q.setFromAxisAngle(tiltAxis(d), th); const o = d.clone().multiplyScalar(GL.rb);
    return { c: c.add(o).sub(o.clone().applyQuaternion(q)), q, th, d, spin: i * .35 + .35 * smooth(u) };
  }
  if (t < T_FALL) { const th = tipAng(t); q.setFromAxisAngle(tiltAxis(DT), th); return { c: EDGE.clone().sub(DT.clone().multiplyScalar(tipOff(t)).applyQuaternion(q)), q, th, d: DT, spin: 10.5 }; }
  let com, th, roll = 0;
  if (t < T_HIT) { const s = W(t) - W(T_FALL); th = TH2 + OM2 * s; com = COM2.clone().addScaledVector(VG2, s); com.y -= .5 * 981 * s * s; }
  else {
    const h = hAfter(t);
    if (h < H_MAT) { th = TH_HIT + OM3 * h; com = COM_HIT.clone().addScaledVector(VG3, h); com.y -= .5 * 981 * h * h; }
    else { const x = h - H_MAT, k = 1 - Math.exp(-3.2 * x); th = rad(270) + .12 * Math.exp(-6 * x) * Math.sin(22 * x); com = COM_HIT.clone().addScaledVector(VG3, H_MAT); com.y = 5.2 + 3.2 * Math.exp(-7 * x) * Math.abs(Math.sin(TAU * 2.2 * x)); com.x += 9 * k; com.z += 7 * k; roll = 2.4 * k; }
  }
  q.setFromAxisAngle(tiltAxis(DT), th); return { c: com.clone().addScaledVector(gAxis(th), -GL.hc), q, th, d: DT, spin: 10.5, roll, free: true };
}

// =====================================================================================================
// BALL PATH
// =====================================================================================================
const P0 = B.HAND.counter.p.clone();
const BOARD_TILT = 2 * Math.atan(PIN_R / 25), NB = V(-Math.sin(BOARD_TILT), Math.cos(BOARD_TILT), 0);
const P1 = V(467.8, 98.57, 196);                       // on the propped cutting board
const P2 = V(480, 105.9, 177.5);                       // nestled on top of the toaster
const KET = V(556, CT, 181), P3 = V(552, 105.8, 181.8), NK = V(-.42, .9, .1).normalize();   // on the kettle lid
const RIDE = 6.2, rideZ = (t) => 206 + 2 * (1 - Math.exp(-3 * (t - T_PIN)));
function ridePhi(t) {
  const s = t - T_PIN; let p = -.5 * Math.exp(-2.4 * s) * Math.cos(TAU * 1.25 * s);
  p += .1 * ringSin(t, T_BUMP, 2.4, 2.2) + (.05 + .2 * ramp(t, 24.2, T_OFF)) * Math.sin(TAU * 1.2 * (t - 23.0)) * ramp(t, 23.2, 23.8);
  return p;
}
const PHI_OFF = ridePhi(T_OFF), PHI_DOWN = Math.acos((YC - CT - PIN_R) / RIDE);
const ridePos = (t, phi) => V(pinX(t) + RIDE * Math.sin(phi), CT + PIN_R + pinLift(t) + RIDE * Math.cos(phi), rideZ(t));
const P4 = ridePos(T_PIN, ridePhi(T_PIN));
const PD = V(pinX(T_DOWN) + RIDE * Math.sin(PHI_DOWN), YC, rideZ(T_DOWN));
const MILL = V(589.8, CT, 187.0), PM = V(585.5, YC, 191.2), NM = V(-.712, 0, .702);
const KISS = V(603.9, YC, 219.3), PE = V(640, YC, 203.5);
const PIV_END = rad(54), P_LEAVE = V(640 + R * Math.sin(PIV_END), CT + R * Math.cos(PIV_END), 203.2);
const OMG = TAU / (1.5 * .4178), DX0 = -Math.acos(3.0 / 4.68);
function orbit(t) {                                    // ball centre in the (resting) bowl
  const s = t - T_BOWL, env = Math.pow(clamp(1 - s / 7.5), 1.25);
  const x = -4.68 * env * Math.cos(OMG * s - DX0), z = (2.2 + 1.5 * ramp(s, .3, 3.2)) * env * Math.cos(OMG * s - .55 * ramp(s, 0, 4));
  return V(OB.x + x, OB.y - Math.sqrt(6.6 * 6.6 - x * x - z * z), OB.z + z);
}
const P_LAND = orbit(T_BOWL);
function rawBall(t) {
  if (t < T_BOARD) return { p: hop(t, 20, T_BOARD, P0, P1), sq: hitSquash(t, 20, .32, .02, .08), axis: UP, air: 1 };
  if (t < T_TOAST) return { p: hop(t, T_BOARD, T_TOAST, P1, P2), sq: hitSquash(t, T_BOARD, .3, .02, .07), axis: NB, air: 1 };
  if (t < T_POP) { const p = P2.clone(); p.x += .7 * ringSin(t, T_TOAST, 4.2, 3.5); p.y += .25 * Math.sin(t * 61) * ramp(t, 20.9, 21.38) - .5 * ramp(t, 21.3, 21.42); return { p, sq: hitSquash(t, T_TOAST, .22, .02, .1) + .14 * ramp(t, 21.28, 21.43), axis: UP, n: UP, slip: .8 }; }
  if (t < T_KETTLE) return { p: hop(t, T_POP, T_KETTLE, P2, P3), air: 1 };
  if (t < T_PIN) return { p: hop(t, T_KETTLE, T_PIN, P3, P4), sq: hitSquash(t, T_KETTLE, .38, .02, .09), axis: NK, air: 1 };
  if (t < T_DOWN) {
    let phi = t < T_OFF ? ridePhi(t) : lerp(PHI_OFF, PHI_DOWN, Math.pow((t - T_OFF) / (T_DOWN - T_OFF), 1.7));
    const p = ridePos(t, phi), n = V(Math.sin(phi), Math.cos(phi), 0); let air = 0;
    if (t > T_BUMP && t < T_BUMP + .26) { const u = (t - T_BUMP) / .26; p.y += 10 * u * (1 - u); air = 1; }
    const vp = (pinX(t + .01) - pinX(t - .01)) / .02;          // the pin's surface runs east under the ball: it spins backwards
    return { p, n: air ? null : n, sq: hitSquash(t, T_PIN, .3, .02, .1) + hitSquash(t, T_BUMP + .26, .15, .02, .08), axis: n, w: air ? undefined : V(0, 0, vp / R + (t >= T_OFF ? -8 * (t - T_OFF) / (T_DOWN - T_OFF) : 2 * Math.cos(TAU * 1.2 * (t - 23.0)))) };
  }
  if (t < T_MILL) { const d = PM.clone().sub(PD), L = d.length(), T = T_MILL - T_DOWN, v0 = 46, a = 2 * (v0 * T - L) / (T * T); return { p: PD.clone().addScaledVector(d, decel(t - T_DOWN, v0, a) / L), n: UP, sq: hitSquash(t, T_DOWN, .12, .01, .08) }; }
  if (t < T_KISS) { const d = KISS.clone().sub(PM), L = d.length(), T = T_KISS - T_MILL, v0 = 18.5, a = 2 * (v0 * T - L) / (T * T); return { p: PM.clone().addScaledVector(d, decel(t - T_MILL, v0, a) / L), n: UP, sq: hitSquash(t, T_MILL, .16, .015, .08), axis: NM }; }
  if (t < T_EDGE) { const d = PE.clone().sub(KISS), L = d.length(), T = T_EDGE - T_KISS, v0 = 12, a = 2 * (v0 * T - L) / (T * T); return { p: KISS.clone().addScaledVector(d, decel(t - T_KISS, v0, a) / L), n: UP }; }
  if (t < T_LEAVE) { const s = t - T_EDGE, D = T_LEAVE - T_EDGE, w0 = 2.1, th = w0 * s + (PIV_END - w0 * D) / (D * D) * s * s; return { p: V(640 + R * Math.sin(th), CT + R * Math.cos(th), lerp(PE.z, P_LEAVE.z, s / D)), n: V(Math.sin(th), Math.cos(th), 0) }; }
  if (t < T_BOWL) return { p: hop(t, T_LEAVE, T_BOWL, P_LEAVE, P_LAND), air: 1 };
  if (t < T_HIT) { const p0 = orbit(t), n = OB.clone().sub(p0).normalize(); return { p: rotF(p0, spoonPitch(t)), n, sq: hitSquash(t, T_BOWL, .34, .01, .11), slip: 1 - ramp(t, T_BOWL, T_BOWL + .35) * .9 }; }
  if (t < T_REL) { const d = spoonPitch(t), n = V(0, Math.cos(d), Math.sin(d)), h = t - T_HIT; return { p: rotF(REST, d), n, slip: 1, sq: .42 * ramp(h, 0, .03) * (1 - ramp(h, H_REL * .55, H_REL)) }; }
  const tau = W(t) - W(T_REL), p = P_REL.clone().addScaledVector(V_REL, tau); p.y -= .5 * G_FLY * tau * tau;
  const v = V_REL.clone(); v.y -= G_FLY * tau; return { p, air: 2, v };
}
function ballState(t) {
  const s = rawBall(t);
  if (s.air && !(s.sq > 0)) {                            // stretch along the velocity while flying
    const v = s.v || rawBall(Math.min(t + .004, 45.9999)).p.clone().sub(rawBall(Math.max(t - .004, 20)).p).multiplyScalar(125), sp = v.length();
    if (sp > 60) { s.axis = v.normalize(); s.sq = -clamp((sp - 60) / 1900, 0, .2) * (s.air === 2 ? 1.25 : 1); }
  }
  if (s.air) { s.n = null; if (s.sq > 0 && s.axis) { s.n = s.axis; s.slip = 1; } }   // impact frames: the engine seats the squashed ball on its contact (spin kept)
  return s;
}

// =====================================================================================================
// BUILD
// =====================================================================================================
let P = null;   // prop handles
function build(ctx) {
  const { scene, M } = ctx, S = ctx.shared, root = group(scene); P = { root };
  const m = {
    board: mat(0xe2c896, { rough: .6, map: texWood(11), bump: .35 }),
    marble: mat(0xe9e6df, { rough: .22, env: 1.2 }), vein: mat(0x6f6f76, { rough: .5 }),
    enamel: mat(0x2c6e73, { rough: .22, env: 1.3 }), enamelCream: mat(0xefe6d2, { rough: .25, env: 1.2 }),
    toast: mat(0xd9a556, { rough: .9 }), crust: mat(0x8a5a22, { rough: .9 }), crumb: mat(0xc99a52, { rough: 1 }),
    butter: mat(0xf0d878, { rough: .5 }), lemon: mat(0xe8d24a, { rough: .45 }), lime: mat(0x86a83c, { rough: .5 }), pear: mat(0xb9b858, { rough: .55 }),
    spoonWood: mat(0xd8b684, { rough: .55, map: texWood(12), bump: .25, extra: { side: THREE.DoubleSide } }),
    tea: mat(0xc79a2a, { rough: .15, extra: { emissive: 0x5a4208, emissiveIntensity: .55 } }),
    glassBase: mat(0x3d7f68, { rough: .08, env: 1.6 }),
    glassWall: new THREE.MeshPhysicalMaterial({ color: 0xbfeedd, roughness: .04, transparent: true, opacity: .34, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false }),
    proxy: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    towel: mat(0x4f7f8a, { rough: .95 }), towelStripe: mat(0xe6dcc6, { rough: .95 }), mat: mat(0x8d7a3f, { rough: 1 }), matEdge: mat(0x2f5d62, { rough: 1 }),
    dark: mat(0x1c1c1e, { rough: .5 }), label: mat(0xe6dcc6, { rough: .8 }), jam: mat(0x6a4a8c, { rough: .2 }), honeyJar: mat(0xd9a22e, { rough: .2 }),
  };

  // ---------------- counter dressing (kept out of the rolling pin's lane z 189..231) ----------------
  // hatch sill: bread on a board (south side), fruit bowl (north side)
  box(root, M.walnut, 421, CT + .8, 250, 22, 1.6, 30); rbox(root, m.crust, 421, CT + 6.2, 251, 13, 9.5, 22, 4); box(root, m.toast, 421, CT + 6, 239.6, 11, 8, .6);
  { const k = group(root, 430, CT + 1.9, 247); k.rotation.y = .5; box(k, M.steel, 0, 0, -6, 2.2, .2, 16); box(k, M.walnutDark, 0, .3, 7, 2, 1.2, 9); }
  lathe(root, M.ceramicBlue, [[0, 0], [5, 0], [5.4, .6], [11, 5.5], [11.4, 6], [10.8, 6], [5, 1.2], [0, 1]], 421, CT, 152, 28);
  for (const [dx, dz, mm, r] of [[-3, -2, m.lemon, 3.4], [3.5, 1.5, m.lime, 3], [0, 4.5, m.pear, 3.3], [.5, -1, m.lemon, 3.2]]) sph(root, mm, 421 + dx, CT + 4.2 + (dx === .5 ? 4 : 0), 152 + dz, r, 1.12, 1);
  // butter dish, jars, a crock of utensils, tea towel over the south edge
  box(root, M.ceramic, 522, CT + .6, 176, 15, 1.2, 10); P.butterLid = rbox(root, M.ceramic, 522, CT + 4.2, 176, 12, 6, 8, 2.4); sph(root, M.ceramicBlue, 522, CT + 7.6, 176, 1.1);
  for (const [x, z, r, h, mm] of [[445, 172, 3.6, 10, m.jam], [453, 171, 3.2, 8, m.honeyJar], [612, 171, 3.4, 9.5, m.honeyJar]]) { cyl(root, mm, x, CT + h / 2, z, r, h); cyl(root, M.brassDull, x, CT + h + .6, z, r + .15, 1.2); box(root, m.label, x, CT + h * .5, z + r - .05, r * 1.1, h * .45, .3); }
  lathe(root, M.ceramic, [[0, 0], [4.6, 0], [5.2, 1], [5.4, 13], [5, 13], [4.6, 1.4], [0, 1.4]], 628, CT, 174, 24);
  for (const [a, l, mm, k] of [[-.25, 22, m.spoonWood, 0], [.18, 20, M.walnut, 1], [.05, 24, M.steel, 2]]) { const g = group(root, 628 + (k - 1) * 1.6, CT + 2, 174 + (k - 1)); g.rotation.z = a; g.rotation.x = (k - 1) * .12; rod(g, mm, V(0, 0, 0), V(0, l, 0), .55); sph(g, mm, 0, l + 1.6, 0, 2.2, 1.25, .4); }
  { const tw = group(root, 604, 0, 235); box(tw, m.towel, 0, CT + .25, -3.4, 22, .5, 7); box(tw, m.towel, 0, CT - 12, .45, 22, 25, .7); for (const y of [-4, -20]) box(tw, m.towelStripe, 0, CT + y, .5, 22.2, 1.6, .9); }
  { const cr = [[462, 222], [475, 190], [497, 214], [505, 196], [511, 221], [520, 203], [544, 213], [552, 200], [566, 222], [571, 207], [583, 216], [529, 190], [489, 187], [600, 205]]; cr.forEach(([x, z], i) => { const c = box(root, m.crumb, x, CT + .18, z, .5 + hash(i) * .6, .32, .45 + hash(i + 9) * .5); c.rotation.y = hash(i + 3) * 3; c.castShadow = false; }); }

  // ---------------- cutting board propped on the rolling pin ----------------
  P.board = group(root, 455, CT, 205); const bm = box(P.board, m.board, 15, 1.1, 0, 30, 2.2, 24); box(P.board, M.walnutDark, 29, 1.1, 0, 1.2, 2.3, 24.1); P.board.rotation.y = -.1;
  P.pin = group(root, 480, CT + PIN_R, PIN_Z); P.pinRoll = group(P.pin);
  rod(P.pinRoll, m.marble, V(0, 0, -14), V(0, 0, 14), PIN_R);
  for (const a of [0, 2.3, 4.2]) { const v = box(P.pinRoll, m.vein, Math.cos(a) * (PIN_R - .1), Math.sin(a) * (PIN_R - .1), a - 2, .5, .5, 22 - a * 2); v.rotation.z = a; v.rotation.y = .12 * (a - 2); v.castShadow = false; }
  for (const s of [-1, 1]) { rod(P.pinRoll, M.walnut, V(0, 0, s * 14), V(0, 0, s * 20), 1.2); sph(P.pinRoll, M.walnut, 0, 0, s * 20.2, 1.7); cyl(P.pinRoll, M.brass, 0, 0, s * 14.1, 2.1, .5).rotation.x = Math.PI / 2; }

  // ---------------- toaster (armed: lever down, slots glowing) ----------------
  P.toaster = group(root, 480, CT, 177.5); const tg = P.toaster;
  rbox(tg, m.enamelCream, 0, 6.75, 0, 26, 12.5, 15, 3); box(tg, M.steel, 0, 12.9, 0, 22, .3, 12); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(tg, m.dark, sx * 10, .25, sz * 5.5, 1.1, .5);
  P.glow = []; for (const sz of [-1, 1]) { box(tg, M.black, 0, 13.0, sz * 2.7, 20, .3, 2.6).castShadow = false; for (const e of [-1, 1]) { const g = box(tg, M.glow, 0, 13.12, sz * 2.7 + e * 1.15, 19.4, .14, .3); g.castShadow = false; P.glow.push(g); } }
  box(tg, m.dark, 13.1, 7, 0, .3, 9, 1.4); P.lever = rbox(tg, m.dark, 14.2, 4, 0, 2.4, 1.6, 3.4, .6); sph(tg, M.brass, 13.3, 9.5, 4.6, .9);
  P.toasts = [0, 1].map((i) => { const g = group(root); box(g, m.toast, 0, 0, 0, 9.6, 9.6, 1.1); box(g, m.crust, 0, 4.9, 0, 10, .5, 1.3); box(g, m.crust, 0, -4.9, 0, 10, .5, 1.3); for (const s of [-1, 1]) box(g, m.crust, s * 4.9, 0, 0, .5, 10, 1.3); return g; });

  // ---------------- kettle ----------------
  P.kettle = group(root, KET.x, KET.y, KET.z); const kg = P.kettle;
  lathe(kg, m.enamel, [[0, 0], [8.5, 0], [9.5, 1.5], [9.8, 5], [8.8, 9], [6, 10.6], [5.2, 11], [0, 11]], 0, 0, 0, 32);
  rod(kg, m.enamel, V(8, 5, 0), V(15.5, 10.5, 0), 1.5); rod(kg, m.enamel, V(15.5, 10.5, 0), V(17, 10.8, 0), 1.1);
  { const hd = new THREE.Mesh(new THREE.TorusGeometry(8, .7, 8, 24, Math.PI), m.dark); hd.position.set(0, 9.5, 0); hd.rotation.y = Math.PI / 2; hd.castShadow = true; kg.add(hd); }
  P.lid = group(kg, 0, 11, 0); lathe(P.lid, m.enamelCream, [[5.5, 0], [5.3, .8], [3, 1.9], [0, 2.3]], 0, 0, 0, 24); sph(P.lid, m.dark, 0, 3.1, 0, 1.1);

  // ---------------- pepper mill ----------------
  P.mill = group(root, MILL.x, MILL.y, MILL.z); P.millIn = group(P.mill);
  lathe(P.millIn, M.walnut, [[0, 0], [2.8, 0], [2.9, 1], [2, 5], [1.7, 9], [2.5, 12.5], [2.7, 14], [0, 14.2]], 0, 0, 0, 20); sph(P.millIn, M.walnutDark, 0, 15.6, 0, 2.2, .8, 1); cyl(P.millIn, M.brass, 0, 14.3, 0, 1.2, .6);

  // ---------------- the glass ----------------
  P.glass = group(root); const gg = P.glass; P.glassRoll = group(gg);
  cyl(P.glassRoll, m.glassWall, 0, GL.h / 2 + .6, 0, GL.r, GL.h - 1.2, GL.r + .1); cyl(P.glassRoll, m.glassBase, 0, 1.2, 0, GL.rb + .1, 2.4, GL.r - .1);
  torus(P.glassRoll, M.brass, 0, GL.h, 0, GL.r + .05, .24); torus(P.glassRoll, m.glassBase, 0, 2.5, 0, GL.r - .1, .2);
  P.tea = group(P.glassRoll, 0, 5.3, 0); P.teaMesh = cyl(P.tea, m.tea, 0, 0, 0, 3.05, 5.6);
  { const w = sph(P.glassRoll, m.lemon, 3.5, GL.h + .2, 0, 2.2, 1, .28); w.rotation.z = -.5; }
  cyl(P.glassRoll, m.proxy, 0, GL.h / 2, 0, GL.r - .15, GL.h - .4);
  P.drops = Array.from({ length: 12 }, () => { const d = sph(root, m.tea, 0, -50, 0, 1); d.castShadow = false; return d; });

  // ---------------- the drawer: cloth, spoon over the south rim, divider, cutlery ----------------
  const dg = S.drawer; P.drawer = dg;
  box(dg, M.linen, 656, 49.1, 199.5, 25, 2.2, 29); box(dg, m.towelStripe, 656, 50.15, 187, 25.2, .25, 1.4);
  box(dg, M.oak, 672, 53.5, 200, 1, 11, 54);                                     // divider: cutlery compartments east of it
  box(dg, M.oak, 682, 52, 200, 19, 8, .8);
  P.spoonYaw = group(dg, F.x, F.y, F.z); P.spoonYaw.rotation.y = -Math.PI / 2; P.spoon = group(P.spoonYaw);   // local +x = south (handle), y up
  { const prof = [[0, -.8]]; for (let i = 1; i <= 10; i++) { const r = 8.15 * i / 10; prof.push([r, 9.8 - Math.sqrt(10.6 * 10.6 - r * r)]); } prof.push([8.0, 3.62], [7.55, 3.5]); for (let i = 9; i >= 0; i--) { const r = 7.5 * i / 10; prof.push([r, 9.8 - Math.sqrt(9.8 * 9.8 - r * r)]); }
    const bowl = lathe(P.spoon, m.spoonWood, prof, -27, -9.9, 0, 40); bowl.scale.set(1.04, 1, 1); }
  rod(P.spoon, m.spoonWood, V(-19.4, -6.5, 0), V(16, 5.47, 0), .9).scale.x = 1.5; sph(P.spoon, m.spoonWood, 16.4, 5.6, 0, 1.5, .8, 1.3); sph(P.spoon, m.spoonWood, -19.4, -6.6, 0, 1.6, .7, 1.6);
  P.cutlery = [];
  const cut = (x, z, ry, kind) => { const g = group(dg, x, 48.3, z); g.rotation.y = ry; if (kind === 0) { box(g, M.steel, 0, 0, -5, 1.7, .22, 12); box(g, M.walnutDark, 0, .25, 5, 1.6, .9, 8); } else if (kind === 1) { box(g, M.steel, 0, 0, 2, .9, .22, 13); box(g, M.steel, 0, 0, -6.5, 2.2, .22, 5); } else { rod(g, M.steel, V(0, 0, -2), V(0, 0, 7), .32); sph(g, M.steel, 0, 0, -4, 1.7, .3, 1.4); } P.cutlery.push({ g, x, z, ry }); return g; };
  cut(675, 187, .05, 0); cut(678, 186, -.04, 0); cut(681, 213, .06, 1); cut(684, 214, -.03, 1); cut(687.5, 212, .1, 1); cut(675.5, 213, .2, 2); cut(678, 215, -.15, 2); cut(684.5, 187, .3, 2); cut(688.5, 189, -.2, 2);
  { const g = group(dg, 648.5, 48.8, 180); g.rotation.y = 1.45; rod(g, M.walnut, V(0, 0, -9), V(0, 0, 6), .6); box(g, M.walnut, 0, 0, 9.5, 4.4, .5, 7); }           // spatula
  box(dg, M.paintNavy, 648.5, 49.3, 220.5, 5, 2.6, 7.5); box(dg, m.label, 648.5, 50.65, 220.5, 3.4, .1, 5);                                                    // matchbox

  // ---------------- floor mat by the drawer (the glass survives on it) ----------------
  box(root, m.mat, 668, .7, 262, 92, .8, 58).castShadow = false; for (const s of [-1, 1]) box(root, m.matEdge, 668, .75, 262 + s * 26, 92, .9, 3).castShadow = false;
}

// =====================================================================================================
// UPDATE (all props, for any t)
// =====================================================================================================
const TOAST_FLY = [{ t1: 22.10, p1: V(535, CT + .6, 205), rx: Math.PI / 2 + TAU, rz: .35, ry: .5, z: 2.7 }, { t1: 22.02, p1: V(470, CT + 2.8, 206), rx: -Math.PI / 2 - TAU, rz: -.1, ry: -.3, z: -2.7 }];
function update(t, ctx) {
  if (!P) return;
  // board + pin
  const bt = t < T_BOARD ? BOARD_TILT : BOARD_TILT * Math.max(0, 1 - (t - T_BOARD) / .09) + .05 * Math.exp(-9 * Math.max(0, t - T_BOARD - .09)) * Math.abs(Math.sin(TAU * 3.2 * Math.max(0, t - T_BOARD - .09)));
  P.board.rotation.z = bt;
  const px = t < T_BOARD ? 480 : pinX(t); P.pin.position.set(px, CT + PIN_R + pinLift(t), PIN_Z); P.pinRoll.rotation.z = -(px - 480) / PIN_R; P.pin.rotation.x = .02 * ringSin(t, T_BUMP, 3, 3) - .025 * ringSin(t, T_OFF, 3, 3);
  // toaster
  const pop = t >= T_POP; P.lever.position.y = pop ? 9.6 + 1.2 * ring(t, T_POP, 9, 7) : 4 - .25 * ringSin(t, T_TOAST, 9, 6);
  for (const g of P.glow) g.visible = !pop; P.toaster.rotation.z = .03 * ringSin(t, T_TOAST, 6, 6) + .05 * ringSin(t, T_POP, 5, 5); P.toaster.position.y = CT + .5 * Math.abs(ringSin(t, T_POP, 4, 7));
  P.toasts.forEach((g, i) => {
    const f = TOAST_FLY[i], p0 = V(480 + (i ? 4 : -4), CT + 8.6 - .4 * hitSquash(t, T_TOAST, 1, .01, .15), 177.5 + f.z);
    if (t < T_POP) { g.position.copy(p0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); return; }
    const u = clamp((t - T_POP) / (f.t1 - T_POP)), p = hop(t, T_POP, f.t1, p0, f.p1); const b = t > f.t1 ? Math.exp(-8 * (t - f.t1)) * Math.abs(Math.sin(TAU * 3 * (t - f.t1))) : 0;
    g.position.copy(p); g.position.y += 2.2 * b; g.rotation.set(f.rx * u + .5 * b, f.ry * u, f.rz * u);
    if (i === 0) { const sqz = ramp(px, 527, 532); g.scale.set(1 + .06 * sqz, 1 + .06 * sqz, 1 - .45 * sqz); g.position.y -= .25 * sqz; g.position.x += 1.6 * ramp(px, 526, 529); } else g.scale.set(1, 1, 1);
  });
  // kettle
  P.kettle.rotation.z = -.13 * ringSin(t, T_KETTLE, 2.3, 1.1); P.kettle.rotation.x = .05 * ringSin(t, T_KETTLE + .05, 2.9, 1.3);
  P.lid.position.y = 11 + 2.4 * Math.exp(-5 * Math.max(0, t - T_KETTLE)) * Math.abs(ringSin(t, T_KETTLE, 3.2, 0)); P.lid.rotation.z = .3 * ringSin(t, T_KETTLE, 7, 1.6); P.lid.rotation.x = .2 * ringSin(t, T_KETTLE + .03, 8.3, 1.9);
  // butter dish lid chatters when things land nearby
  P.butterLid.rotation.z = .05 * ringSin(t, T_POP, 9, 5) + .04 * ringSin(t, T_KETTLE, 10, 5);
  // pepper mill: rocks, goes over (away from the ball), lands on the beat at 27.283, rolls a little arc
  {
    const dir = V(-NM.x, 0, -NM.z), ax = tiltAxis(dir); let a = 0, yaw = 0;
    if (t >= T_MILL) { const s = t - T_MILL; a = s < .55 ? .3 * Math.sin(Math.PI * s / .55) * (s < .28 ? 1 : .8) - .08 * Math.sin(TAU * s / .55) : s < .835 ? (Math.PI / 2 - .04) * Math.pow((s - .55) / .285, 2.2) : Math.PI / 2 - .04 - .1 * Math.exp(-7 * (s - .835)) * Math.abs(Math.sin(TAU * 3 * (s - .835))); yaw = s < .835 ? 0 : .55 * (1 - Math.exp(-1.6 * (s - .835))); }
    const q = new THREE.Quaternion().setFromAxisAngle(ax, a), o = dir.clone().multiplyScalar(2.8 * Math.sign(a || 1)), qy = new THREE.Quaternion().setFromAxisAngle(UP, yaw);
    P.mill.position.copy(MILL).add(o).sub(o.clone().applyQuaternion(q)); P.mill.quaternion.copy(qy).multiply(q); P.millIn.rotation.y = yaw * 3;
  }
  // the glass
  {
    const g = glassPose(t); P.glass.position.copy(g.c); P.glass.quaternion.copy(g.q); P.glassRoll.rotation.y = (g.spin || 0) + (g.roll || 0);
    // tea: surface tries to stay level (slosh), pours out as the glass goes over
    const pour = 1 - ramp(g.th, rad(38), rad(100)); P.teaMesh.scale.set(3.05, Math.max(.01, 5.6 * pour), 3.05); P.teaMesh.position.y = -2.8 * (1 - pour); P.tea.visible = pour > .02;
    const sl = new THREE.Quaternion().setFromAxisAngle(tiltAxis(g.d), -Math.min(g.th, .5) * .75), qr = new THREE.Quaternion().setFromAxisAngle(UP, -P.glassRoll.rotation.y); P.tea.quaternion.copy(qr).multiply(sl);
    // spilled tea: beads leave the rim while it falls, and a splash at the hit
    P.drops.forEach((d, i) => {
      const w = W(t), born = i < 6 ? W(42.3 + i * .11) : W(T_HIT) + (i - 6) * .004, a = w - born; if (a < 0) { d.position.y = -60; d.scale.setScalar(.01); return; }
      const gb = glassPose(i < 6 ? 42.3 + i * .11 : T_HIT), ax = UP.clone().applyQuaternion(gb.q), o = gb.c.clone().addScaledVector(ax, GL.h).addScaledVector(DT, 2.4);
      const v = i < 6 ? V(26 + 9 * i, -8 - 10 * i, 9 + 2 * i) : V(-30 + 70 * hash(i * 3.1), 150 + 130 * hash(i * 7.7), -20 + 90 * hash(i * 1.3));
      d.position.copy(o).addScaledVector(v, a); d.position.y -= .5 * 981 * a * a; const floor = d.position.z > 229 || d.position.x > 693 ? 1.2 : 50.6;
      const k = d.position.y < floor ? 0 : 1; d.scale.set(.7 * k + .01, (1.1 + .9 * hash(i)) * k + .01, .7 * k + .01);
    });
  }
  // the drawer and its contents
  const h = hAfter(t), gs = Math.max(0, h - .1), dx = -11 * (1 - Math.exp(-5 * gs)) - 1.6 * Math.exp(-4 * gs) * Math.sin(9 * gs);
  P.drawer.position.x = h < 0 ? 0 : dx;
  const sh = h < 0 ? 0 : ramp(h, .14, .7); P.spoon.rotation.z = -spoonPitch(t); P.spoonYaw.position.set(F.x + 2.5 * sh, F.y, F.z - 3.5 * sh); P.spoonYaw.rotation.y = -Math.PI / 2 + .2 * sh;
  let bi = 0; while (bi < BEATS.length - 1 && BEATS[bi + 1] <= t) bi++;
  const trem = t > T_KISS && t < T_TIP ? ramp(t, T_BOWL, T_BOWL + .1) * Math.exp(-7 * (t - BEATS[bi])) * (.5 + rockAmp(t) * 5) : 0, thump = Math.exp(-9 * Math.max(0, t - T_BOWL)) * (t >= T_BOWL ? 1 : 0);
  P.cutlery.forEach((c, i) => {
    const j = h < 0 ? 0 : Math.max(0, h - .012 * i), up = h < 0 ? 0 : (2.5 + 4 * hash(i * 5.3)) * Math.exp(-3.2 * j) * Math.abs(Math.sin(TAU * (1.5 + .7 * hash(i)) * j));
    const sett = h < 0 ? 0 : 1 - Math.exp(-4 * j);
    c.g.position.set(c.x + (hash(i * 2.2) - .5) * 3 * sett, 48.3 + up + .25 * (trem + thump) * Math.abs(Math.sin(40 * t + i)), c.z + (hash(i * 9.1) - .5) * 4 * sett);
    c.g.rotation.set(up * .09 * (hash(i) - .5) * 4, c.ry + .02 * (trem + thump) * Math.sin(47 * t + i * 2) + (hash(i * 4.4) - .5) * .7 * sett, up * .1 * (hash(i + 5) - .5) * 4);
  });
}

// =====================================================================================================
// CAMERA
// =====================================================================================================
const bp = (t) => ballState(clamp(t, 20, 45.9999)).p;
const SHOTS = [
  { id: 'k-arrive', t0: 20, fn: (t) => { const b = bp(t), u = ramp(t, 20, 21.4); return { pos: V(lerp(466, 474, u), 121, 296), look: V(lerp(462, b.x, .4), lerp(101, b.y, .35), 192), fov: 37 }; } },
  { id: 'k-pop', t0: 21.36, fn: (t) => { const b = bp(t); return { pos: V(568, 112, 296), look: V(lerp(512, b.x, .3), lerp(108, b.y, .3), 185), fov: 54 }; } },
  { id: 'k-ride', t0: 22.95, fn: (t) => { const x = pinX(t); return { pos: V(x + 36, 100, 256), look: V(x + 3, 97.5, 207), fov: 30 }; } },
  { id: 'k-mill', t0: 25.5, fn: (t) => { const b = bp(t), u = ramp(t, 25.5, 28.1); return { pos: V(lerp(630, 636, u), 136, lerp(268, 262, u)), look: V(lerp(572, b.x, .5), 93, lerp(200, b.z, .5)), fov: 40 }; } },
  { id: 'k-calm', t0: 28.1, fn: (t) => { const b = bp(t), u = ramp(t, 28.1, 32.7); return { pos: V(744, lerp(100.5, 97.5, u), 206), look: V(lerp(608, b.x, .55), 95.5, lerp(219, b.z, .3)), fov: 21 }; } },
  { id: 'k-drop', t0: 32.72, fn: (t) => { const u = ramp(t, 32.8, 33.4), v = ramp(t, 33.4, 34.6); return { pos: V(700 - 4 * v, 108, 288 - 6 * v), look: V(641, lerp(86, 72, u), 214), fov: 42 }; } },
  { id: 'k-macro', t0: 34.6, fn: (t) => { const u = ramp(t, 34.6, 36.6); return { pos: V(668.2 - 1.2 * u, 59 + 1.5 * u, 189.5 - u), look: V(653.5, 55.5, 203), fov: 58, near: .5 }; } },
  { id: 'k-shadow', t0: 36.6, fn: () => ({ pos: V(696, 116, 270), look: V(644, 77, 216), fov: 44 }) },
  { id: 'k-fear', t0: 41.0, fn: (t) => { const u = ramp(t, 42.15, 43.0); const sh = .7 * ringSin(t, T_HIT, 13, 16); return { pos: V(lerp(667, 696, u), lerp(96, 124, u) + sh, lerp(322, 298, u)), look: V(lerp(651, 652, u), lerp(80, 70, u), 218), fov: lerp(31, 30, u) }; } },
  { id: 'k-fly', t0: 43.33, fn: (t) => {            // crane up behind the ball onto its flight line: the doorway and the console line up beyond it
      const b = bp(t), a = ramp(t, 43.33, 44.3), c = ramp(t, 44.9, 46);
      const px = FLYX(t), py = FLYY(t), pz = FLYZ(t), dr = V(660, 62, 205), tg = V(655, 95, 541);
      const look = b.clone().lerp(dr, .42 * (1 - a)).lerp(tg, .12 + .3 * c);
      return { pos: V(px, py, pz), look, fov: lerp(48, 30, ramp(t, 43.6, 45.9)) };
    } },
];
const FLYX = pchip([[43.33, 672], [44.1, 661], [45.0, 659], [46, 657]]), FLYY = pchip([[43.33, 118], [44.1, 196], [45.0, 205], [46, 190]]), FLYZ = pchip([[43.33, 150], [44.1, 228], [45.0, 262], [46, 372]]);
function shotAt(t) { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.t0) s = q; return s; }
const DBG = null;
function camera(t) { if (DBG === 'side') return { pos: V(770, 112, 216), look: V(655, 62, 216), fov: 24, shot: 'dbg' }; if (DBG === 'top') return { pos: V(655.5, 230, 217), look: V(655.5, 50, 216), fov: 15, shot: 'dbg' }; const s = shotAt(t), c = s.fn(t); c.shot = s.id; return c; }

// =====================================================================================================
// LIGHTING
// =====================================================================================================
const SUNKEY = { pos: V(120, 190, 120), target: V(545, CT, 204), i: 80, color: 0xffc27a, angle: .27, penumbra: .3 };
const GLASSKEY = { pos: V(584.4, 253.5, 329.3), target: V(652, 60, 212), i: 46, color: 0xffe2b4, angle: .42, penumbra: .5 };
function lighting(t) {
  const id = shotAt(t).id, lamp = { pos: V(560, 176, 200), i: 2.2, color: 0xffd596, dist: 300 };
  if (id === 'k-fly') { const a = ramp(t, 44.4, 45.6); return { exposure: 1.2, sun: 0, hemi: 1.35, key: { pos: V(640, 235, lerp(300, 470, a)), target: V(655, 90, lerp(260, 535, a)), i: 26, color: 0xffe0b0, angle: .6, penumbra: .6 }, points: [lamp, { pos: V(690, 180, 540), i: 1.6, color: 0xffd08a, dist: 260 }], vignette: .36 }; }
  if (id === 'k-drop' || id === 'k-macro' || id === 'k-shadow' || id === 'k-fear') {
    const dim = id === 'k-fear' ? 1 : id === 'k-shadow' ? ramp(t, 36.6, 40.5) : 0;      // the room sinks as the tension rises: the shadow does the work
    return { exposure: 1.22, sun: 0, hemi: lerp(1.05, .5, dim), env: lerp(.8, .55, dim), key: GLASSKEY, points: [{ ...lamp, i: lerp(1.3, .5, dim) }], vignette: lerp(.34, .46, dim), shadowSize: 120 };
  }
  return { exposure: 1.15, sun: 7, hemi: 1.45, key: SUNKEY, points: [lamp], shadowSize: 200 };
}

export default { id: 's03-kitchen', t0: 20, t1: 46, build, update, ball: ballState, camera, lighting };

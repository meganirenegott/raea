// S05 THE DEN (75.2 - 114.29). The house reveals itself as one machine: book dominoes -> mousetrap -> piano -> turntable ->
// too much speed -> false safety on a see-saw at the brink of the open vent -> the bowling ball comes down the stairs.
// Everything is a pure function of t. Floor plan (cm): well centre (-160,480); bookcase x[-214,-100] z[398,422];
// piano on the west wall z[305,457] (keys x~-844, z 320..442); turntable (-872,494) on a cabinet; rug x[-570,-300] z[440,520];
// chair at (-600,456.5); mousetrap near (-761,307); plank across a dictionary at (-180,480), low end at the vent brink.
import { THREE, V, TAU, clamp, lerp, unlerp, smooth, ramp, pulse, ring, ringSin, hop, hitSquash, hash, rng, mat, box, uvBox, cyl, rod, lathe, tube, rbox, torus, ball as sph, group } from '../lib.js';
import B from '../bible.js';

const T0 = 75.2, T1 = 114.29, F = -420, R = B.R, FY = F + R, UP = V(0, 1, 0), G = 981;
const WELL = V(-160, 0, 480);

// ---------------------------------------------------------------- the plank (see-saw) : board coords (u along, v up from its underside)
const PL = { th: 2.2, w: 17, hw: 8, bh: 10, uW: -34, cl: 2, ch: 1.5 };          // fulcrum = dictionary: half-width 8 (x), height 10
PL.dx = Math.sqrt(R * R - (R - PL.ch) * (R - PL.ch));                            // ball centre sits dx west of the end cleat's corner
{ let uR = 75, a = .13; for (let i = 0; i < 40; i++) { a = Math.asin(PL.bh / (uR + PL.dx + PL.cl - PL.hw)); uR = PL.hw + ((F + PL.bh) + Math.cos(a) * (PL.th + R) + 414) / Math.sin(a); }
  PL.uR = uR; PL.uE = uR + PL.dx + PL.cl; PL.a0 = -a; PL.xf = -104 - PL.hw - Math.cos(a) * (uR - PL.hw) - Math.sin(a) * (PL.th + R); PL.a1 = Math.asin(PL.bh / (-PL.uW - PL.hw)); PL.phi0 = Math.asin(PL.dx / R); }
// world point of board coords (u,v) when the board is tilted by angle a (east end up positive); it rests on the book's east/west top edge
function plankPt(u, v, a) { const s = a <= 0 ? 1 : -1, cx = PL.xf + s * PL.hw, cy = F + PL.bh, du = u - s * PL.hw, c = Math.cos(a), n = Math.sin(a); return V(cx + c * du - n * v, cy + n * du + c * v, 480); }
const NP = V(Math.sin(-PL.a0), Math.cos(PL.a0), 0);                               // board normal in the set pose
const uB = -27, BOWL_HIT = plankPt(uB, PL.th + 10.8, PL.a0), BOWL_REST = plankPt(uB, PL.th + 10.8, PL.a1);
// the open ledger that fell as a ramp: spine line from the floor up to the board's raised west end
const RAMP0 = V(-267, F + .8, 480), RAMP1 = plankPt(PL.uW + .6, PL.th + .3, PL.a0), RAMPD = RAMP1.clone().sub(RAMP0), RAMPL = RAMPD.length(); RAMPD.normalize();
const RAMPN = V(-RAMPD.y, RAMPD.x, 0);

// ---------------------------------------------------------------- ball path
const P0 = B.HAND.den.p.clone(), tCLIP = 75.33, PCLIP = V(-301.7, FY, 438.1);
const tTRAP = 83.41, PT = V(-770, FY + .8, 304), D1 = V(PT.x - PCLIP.x, 0, PT.z - PCLIP.z), S1 = D1.length(); D1.normalize();
const K1 = .1077, E1 = 1 - Math.exp(-K1 * (tTRAP - tCLIP)), s1 = t => S1 * (1 - Math.exp(-K1 * (t - tCLIP))) / E1;
const TRAP = V(PT.x - 9.5 * D1.x, F, PT.z - 9.5 * D1.z), TRAPYAW = Math.atan2(-D1.z, D1.x);
const KX = -840.8, KY = -348 + R, KZ0 = 320, KW = 122 / 52;
const KEYS = [[84.167, 328], [84.581, 341.6], [84.994, 355.2], [85.408, 368.8], [85.822, 382.4], [86.236, 396], [87.063, 422], [87.477, 436], [87.89, 440.5]];   // [t, z]; 86.236->87.063 is a roll
const SLAM = [84.787, 85.2, 85.615, 86.03, 86.44, 86.856, 87.36, 87.96];        // fallboard segments slam shut (north -> south)
const REC = V(-872, -356.6, 494), RY = REC.y + R, tREC = 88.304, tFLING = 94.5, TR = tFLING - tREC;
const R0 = 7.2, R1 = 14, TH1 = -Math.PI / 2, THETA = 9 * TAU - .983, W0 = 2, W1 = W0 + (THETA - W0 * TR) * 3 / TR, TH0 = TH1 - THETA;
const recAng = t => { const x = clamp(t - tREC, 0, TR); return TH0 + W0 * x + (W1 - W0) * x * x * x / (3 * TR * TR); };
const recW = t => { const x = clamp(t - tREC, 0, TR); return W0 + (W1 - W0) * x * x / (TR * TR); };
const recRad = t => R0 + (R1 - R0) * Math.pow(clamp((t - tREC) / TR), 3);
const recPos = t => { const a = recAng(t), r = recRad(t); return V(REC.x + r * Math.cos(a), RY, REC.z + r * Math.sin(a)); };
// outbound: real time tau (s since the fling) with an obvious slow-motion stretch inside the rug (rate 1 -> 1/16 -> 1)
const SA = 95.5, SB = 99.0, SD = .3, SR = .0625;
function tau(t) { if (t <= SA) return t - tFLING; const x = t - SA, b0 = SA - tFLING; if (x < SD) return b0 + x - (1 - SR) * x * x / (2 * SD); const h0 = b0 + SD * (1 + SR) / 2; if (t < SB - SD) return h0 + SR * (x - SD); const h1 = h0 + SR * (SB - SA - 2 * SD), y = Math.min(t, SB) - (SB - SD); return h1 + SR * y + (1 - SR) * y * y / (2 * SD) + Math.max(0, t - SB); }
const rate = t => t <= SA || t >= SB ? 1 : t < SA + SD ? 1 - (1 - SR) * (t - SA) / SD : t < SB - SD ? SR : SR + (1 - SR) * (t - (SB - SD)) / SD;
function herm(x, k) { if (x <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) { const a = k[i], b = k[i + 1]; if (x <= b[0]) { const h = b[0] - a[0], u = (x - a[0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * a[2] + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * b[2]; } } return k[k.length - 1][1]; }
const XK = [[0, -872, 320], [.36, -757, 315], [.73, -648, 285], [1.02, -570, 262], [1.61, -449, 150], [1.81, -419, 150], [2.8, -267, 159]];
const TAU_RAMP = 2.8, TAU_PLANK = 3.42, TAU_HIT = 4.85, tHIT = 102.35, tLAND = .3595;
const RAMP_A = 2 * (159 * (TAU_PLANK - TAU_RAMP) - RAMPL) / Math.pow(TAU_PLANK - TAU_RAMP, 2), RAMP_V1 = 159 - RAMP_A * (TAU_PLANK - TAU_RAMP);
const U0 = PL.uW + 1.5, PLANK_A = 2 * (PL.uR - U0 - RAMP_V1 * (TAU_HIT - TAU_PLANK)) / Math.pow(TAU_HIT - TAU_PLANK, 2);
const BRAMP0 = RAMP0.clone().addScaledVector(RAMPN, R + .05), BRAMP1 = plankPt(U0, PL.th + R, PL.a0);
const ROCK = B.T.ROCK, THUD = [108.14, 108.53, 108.95, 109.37, 109.76, 110.18, 110.6, 111.02, 111.41, 111.83, 112.25, 112.66, 113.06, 113.48];
function rockUV(t) {
  const lean = (A, a, b) => A * Math.sin(Math.PI * unlerp(a, b, t)), exc = (S, a, b) => { const u = unlerp(a, b, t); return S * 4 * u * (1 - u); }; let c = 0, d = 0;
  if (t < ROCK[1]) c = lean(1, ROCK[0], ROCK[1]); else if (t < ROCK[2]) d = exc(15, ROCK[1], ROCK[2]); else if (t < ROCK[3]) c = lean(.55, ROCK[2], ROCK[3]); else if (t < ROCK[4]) d = exc(6.5, ROCK[3], ROCK[4]);
  else if (t < ROCK[5]) c = lean(.26, ROCK[4], ROCK[5]); else if (t < ROCK[6]) d = exc(2.2, ROCK[5], ROCK[6]); else if (t < ROCK[7]) c = lean(.09, ROCK[6], ROCK[7]);
  const phi = PL.phi0 * (1 - .86 * c); return [PL.uR + PL.dx - R * Math.sin(phi) - d, PL.th + PL.ch + R * Math.cos(phi), c, d];
}
function ballState(t) {
  if (t < tCLIP) { const u = (t - T0) / (tCLIP - T0); return { p: P0.clone().lerp(PCLIP, u), n: UP, sq: hitSquash(t, tCLIP, .2, .02, .08), axis: V(-.57, 0, -.82) }; }
  if (t < tTRAP) { const s = s1(t), p = PCLIP.clone().addScaledVector(D1, s); p.y = FY + .8 * ramp(s, S1 - 20.5, S1 - 17.5); return { p, n: UP, sq: hitSquash(t, tCLIP, .2, .02, .08) + hitSquash(t, tTRAP, .35, .03, .04), axis: t < 80 ? V(-.57, 0, -.82) : V(D1.x, -.5, D1.z) }; }
  if (t < KEYS[0][0]) { const p = hop(t, tTRAP, KEYS[0][0], PT, V(KX, KY, KEYS[0][1]), G); return { p, n: null, sq: hitSquash(t, tTRAP, .35, .03, .06) - .1 * pulse(t, tTRAP + .05, tTRAP + .12, 84.0, 84.15), axis: UP }; }
  if (t < tREC) {
    let i = 0; while (i < KEYS.length - 1 && KEYS[i + 1][0] <= t) i++; const a = KEYS[i], b = i < KEYS.length - 1 ? KEYS[i + 1] : [tREC, 0]; let p, n = null, sq = 0;
    if (i === 5) { p = V(KX, KY, lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0]))); p.y += .5 * Math.abs(Math.sin((p.z - KZ0) / KW * Math.PI)) - .45; n = UP; }
    else p = hop(t, a[0], b[0], V(KX, KY, a[1]), i === KEYS.length - 1 ? recPos(tREC) : V(KX, KY, b[1]), G);
    for (const k of KEYS) sq = Math.max(sq, hitSquash(t, k[0], .26, .02, .07)); p.x += .9 * Math.sin((t - 84.167) * 2.1) * (i < 8 ? 1 : 1 - (t - a[0]) / (b[0] - a[0])) * ramp(t, 84.167, 84.6);
    return { p, n: sq > 0 ? UP : n, sq, axis: UP };
  }
  if (t < tFLING) return { p: recPos(t), n: null, w: V(0, -recW(t) * ramp(t, tREC, tREC + 1.2), 0), sq: hitSquash(t, tREC, .25, .02, .08), axis: UP };
  if (t < tHIT) {
    const x = tau(t);
    if (x < TAU_RAMP) {
      const p = V(herm(x, XK), FY, 480); let n = UP, sq = 0;
      if (x < tLAND) { p.y = RY - .5 * G * x * x; n = null; sq = -.12 * ramp(x, .05, .2); } else if (x < .61) { const u = (x - tLAND) / (.61 - tLAND); p.y += G * .0625 / 2 * u * (1 - u); n = null; } else if (x < .73) { const u = (x - .61) / .12; p.y += G * .0144 / 2 * u * (1 - u); n = null; }
      p.y += 1.0 * ramp(p.x, -572, -566) * (1 - ramp(p.x, -302, -297));
      if (x >= 1.61 && x < 1.81) { const u = (x - 1.61) / .2; p.y += G * .04 / 2 * u * (1 - u); n = null; }
      if (p.x > -582) p.z = p.x < -449 ? lerp(480, 483, (p.x + 582) / 133) : lerp(483, 480, (p.x + 449) / 182);
      for (const h of [tLAND, .61, .73, 1.81]) if (Math.abs(x - h) < .1) sq = Math.max(sq, hitSquash(x, h, h === tLAND ? .38 : .2, .015, .06));
      return { p, n, sq, axis: n ? UP : V(1, 0, 0), slip: x > 1.02 && x < 1.61 ? .25 : 0 };
    }
    if (x < TAU_PLANK) { const y = x - TAU_RAMP, s = 159 * y - .5 * RAMP_A * y * y, p = BRAMP0.clone().lerp(BRAMP1, clamp(s / RAMPL)); p.z = 480 + 1.3 * Math.exp(-3 * y) * Math.sin(TAU * 2.6 * y); return { p, n: RAMPN }; }
    const y = x - TAU_PLANK, u = U0 + RAMP_V1 * y + .5 * PLANK_A * y * y; return { p: plankPt(u, PL.th + R, PL.a0), n: NP };
  }
  if (t < ROCK[7]) { const [u, v, c] = rockUV(t); let sq = 0; for (const r of ROCK) sq = Math.max(sq, hitSquash(t, r, r === ROCK[0] ? .3 : .1, .015, .07)); return { p: plankPt(u, v, PL.a0), n: NP, sq, axis: V(.8, .6, 0) }; }
  const p = B.HAND.launch.p.clone(); let y = 0; THUD.forEach((h, k) => { if (t >= h) y += (.1 + .028 * k) * Math.exp(-9 * (t - h)) * Math.abs(Math.sin(TAU * 7 * (t - h))); }); p.y += y * (1 - ramp(t, 114.02, 114.26));
  return { p, n: NP };
}

// ---------------------------------------------------------------- the bowling ball + the robot vacuum (posed here for T0 <= t < T1)
const VB = [78.6, 88.4, 98.0, 105.24], tOVER = 107.6, BTR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17], GB = 640;
const BTH = BTR.map((i, k) => k === 13 ? TAU + Math.atan2(30, 78) : (i - .06) * Math.PI / 8), BRR = BTR.map((i, k) => k === 13 ? Math.hypot(78, 30) : k === 12 ? 70 : 66), BYY = BTR.map(i => -17.5 * i + 10.8);
function bowlPos(t) {
  if (t >= T1) return BOWL_REST.clone();
  if (t < tOVER) { let z = 476, x = -55; for (const b of VB) { z += .8 * ramp(t, b, b + .5) + .55 * ringSin(t, b, 1.5, 2.2); x -= .4 * ramp(t, b, b + .5); } return V(x, 10.8, z); }
  if (t < THUD[0]) { const u = (t - tOVER) / (THUD[0] - tOVER), e = u * u, z = lerp(479.2, 503.8, e), x = lerp(-56.6, -98.4, e), d = Math.max(0, z - 480), tf = THUD[0] - .19; let y = Math.sqrt(116.64 - Math.min(d * d, 60)); if (t > tf) { const zf = lerp(479.2, 503.8, Math.pow((tf - tOVER) / (THUD[0] - tOVER), 2)), df = Math.max(0, zf - 480), y0 = Math.sqrt(116.64 - Math.min(df * df, 60)); y = lerp(y0, BYY[0], Math.pow((t - tf) / .19, 2)); } return V(x, y, z); }
  let k = 0; while (k < 13 && THUD[k + 1] <= t) k++;
  if (k === 13) { const a = V(WELL.x + 78, BYY[13], WELL.z + 30); return hop(t, THUD[13], T1, a, BOWL_HIT, GB); }
  const T = THUD[k + 1] - THUD[k], x = t - THUD[k], u = x / T, th = lerp(BTH[k], BTH[k + 1], u), r = lerp(BRR[k], BRR[k + 1], u) + 7 * Math.sin(Math.PI * u), vy = (BYY[k + 1] - BYY[k] + .5 * GB * T * T) / T;
  return V(WELL.x + r * Math.cos(th), BYY[k] + vy * x - .5 * GB * x * x, WELL.z + r * Math.sin(th));
}
const VHOME = V(-30, 0, 445);
function vacPos(t) { const b = bowlPos(Math.min(t, tOVER)), c = V(b.x + 17.46, 0, b.z - 21.6); let a = 0; for (const v of VB) a = Math.max(a, ramp(t, v - 1.1, v) * (1 - ramp(t, v + .05, v + 1.3))); a = Math.max(a, ramp(t, tOVER - 1.1, tOVER) * (1 - .45 * ramp(t, tOVER + .4, tOVER + 2))) + .18 * pulse(t, tOVER, tOVER + .15, tOVER + .3, tOVER + .8); const p = VHOME.clone().lerp(c, a); const back = pulse(t, T0 - .6, T0 + .5, T0 + 1.2, T0 + 2.4); p.x += 7 * back; p.z -= 9 * back; return p; }
// every thud shakes the den: envelope
const shake = t => { let s = 0; for (let k = 0; k < 14; k++) if (t >= THUD[k]) s += (.45 + .045 * k) * Math.exp(-7 * (t - THUD[k])); return s; };

// ---------------------------------------------------------------- the bookcase collapse (-> dictionary, board, ledger)
const BC = { x: -157, z: 422, w: 114, d: 24, h: 150 };
const sbump = (t, a, d) => Math.pow(Math.sin(Math.PI * unlerp(a, a + d, t)), 2);
const bcRock = t => .07 * sbump(t, 75.95, .45) + .13 * sbump(t, 76.55, .65) + .04 * sbump(t, 77.4, .45) + .015 * sbump(t, 78.0, .35);
function onCase(x, y, z, t) { const a = bcRock(t), dy = y - F, dz = z - BC.z; return V(x, F + dy * Math.cos(a) - dz * Math.sin(a), BC.z + dy * Math.sin(a) + dz * Math.cos(a)); }   // a point riding the rocking bookcase
const tDICT = [76.1, 76.65], tBOARD = [76.85, 77.45], tLEDG = [76.85, 77.5, 78.05];
const plankAng = t => t < tBOARD[1] ? 0 : t >= T1 ? PL.a1 : PL.a0 * (1 - Math.abs(Math.exp(-3.2 * (t - tBOARD[1])) * Math.cos(TAU * 1.6 * (t - tBOARD[1]))));

// ---------------------------------------------------------------- books: one InstancedMesh. kinds: 0 domino, 1 the clipped book, 2 shed, 3 static
const BOOKCOL = [0x2f4a6b, 0x6b5a2a, 0x2e5a4a, 0x4a3560, 0x8a6a3a, 0x234043, 0x70603f, 0x394a2c, 0xcabf9f, 0x1f3550];
const BOOKS = [];
function polyline(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { len: L[L.length - 1], at(s) { let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const u = clamp((s - L[i - 1]) / (L[i] - L[i - 1])), a = pts[i - 1], b = pts[i]; return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), yaw: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) }; } }; }
const ROWA = polyline([[-314, 405], [-600, 320], [-730, 282], [-800, 274], [-834, 287], [-845, 302]]), ROWB = polyline([[-296, 417], [-262, 404], [-225, 409]]);
const tA0 = 75.5, vA = ROWA.len / (84.0 - tA0), tB0 = 75.52, vB = 180;
{
  const rn = rng(5);
  const row = (P, t0, v, step, big) => { for (let s = 0; s <= P.len;) { const q = P.at(s), last = s + step > P.len, th = 2.6 + 2.2 * rn(), h = (big ? 24 : 17) + 8 * rn(); BOOKS.push({ kind: 0, x: q.x, z: q.z, yaw: q.yaw, w: th, h, d: 12 + 5 * rn(), tf: t0 + s / v, phi: last ? Math.PI / 2 - .5 : Math.PI / 2 - Math.asin(Math.min(.95, (th + .3) / step)), col: Math.floor(rn() * 10) }); s += step * (.9 + .2 * rn()); } };
  row(ROWA, tA0, vA, 10.5, false); row(ROWB, tB0, vB, 10.5, true);
  BOOKS.push({ kind: 1, x: -305, z: 424, yaw: Math.PI / 2 + .12, w: 28, h: 19, d: 3.6, col: 8 });
  for (let i = 0; i < 9; i++) BOOKS.push({ kind: 2, x: BC.x - 48 + 11 * i + 6 * rn(), y0: F + [42, 80, 116][i % 3], z: BC.z - 9, w: 3 + 2 * rn(), h: 19 + 6 * rn(), d: 13 + 3 * rn(), t0: (i % 2 ? 76.78 : 76.15) + .25 * rn(), x1: BC.x - 58 + 9 * i + 5 * rn(), z1: 432 + 26 * rn(), yaw1: TAU * rn(), spin: 2 + 3 * rn(), col: Math.floor(rn() * 10) });
  const stat = (x, y, z, w, h, d, yaw, col, rz = 0) => BOOKS.push({ kind: 3, x, y, z, w, h, d, yaw, col, rz });
  for (let i = 0; i < 5; i++) stat(-330 + 2 * rn(), F + 3.2 * i, 388 + 2 * rn(), 16 + 3 * rn(), 3.2, 22 + 2 * rn(), .3 * rn(), i + 1);
  for (let i = 0; i < 4; i++) stat(-846 + 1.3 * i, F, 536 + .5 * i, .7, 31, 31, 0, [0, 2, 5, 9][i], -.2 - .02 * i);
  for (let i = 0; i < 3; i++) stat(-884, -295 + 3 * i, 428 + rn() * 3, 15, 3, 21, .2 * rn(), 3 + i);
  for (let i = 0; i < 4; i++) stat(-60 + 2 * rn(), F + 3.4 * i, 610 + 3 * rn(), 17, 3.4, 23, .4 * rn(), 5 + i);
}

// ---------------------------------------------------------------- build
const P = {};   // prop handles
const _m = new THREE.Matrix4(), _a = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(), _p = V();
const TRS = (x, y, z, rx, ry, rz, sx, sy, sz, order = 'YXZ') => _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, order)), _s.set(sx, sy, sz));
const ARMPASS = []; { let prev = recAng(tREC); for (let t = tREC; t < tFLING; t += .004) { const a = recAng(t); if (Math.floor((a + .25) / TAU) !== Math.floor((prev + .25) / TAU)) ARMPASS.push(t); prev = a; } }
function lamp(parent, M, x, z, h, shadeMat) { const g = group(parent, x, F, z); cyl(g, M.iron, 0, 1, 0, 10, 2); rod(g, M.brassDull, V(0, 2, 0), V(0, h, 0), .9); const s = group(g, 0, h, 0); const sh = lathe(s, shadeMat, [[8, 12], [16, -8]], 0, 0, 0, 24); sh.castShadow = false; sph(s, M.glow, 0, 1, 0, 3.2).castShadow = false; return s; }
function build(ctx) {
  const { M, scene } = ctx, S = ctx.shared, D = group(scene); P.root = D;
  const shadeMat = mat(0xd8b070, { rough: .9, extra: { emissive: 0xffa040, emissiveIntensity: 1.4, side: THREE.DoubleSide } });
  const bookMat = mat(0xffffff, { rough: .78 }), unit = new THREE.BoxGeometry(1, 1, 1);
  // books (dominoes, shed books, stacks)
  P.books = new THREE.InstancedMesh(unit, bookMat, BOOKS.length); P.books.castShadow = P.books.receiveShadow = true; P.books.frustumCulled = false; D.add(P.books);
  BOOKS.forEach((b, i) => P.books.setColorAt(i, new THREE.Color(BOOKCOL[b.col % 10])));
  // the bookcase (pivots about its front bottom edge when it lurches) with its shelf books
  const bc = group(D, BC.x, F, BC.z); P.bc = bc;
  for (const sx of [-1, 1]) box(bc, M.walnutDark, sx * 56, 75, -12, 2.4, 150, 24); box(bc, M.walnutDark, 0, 75, -23.4, 112, 150, 1.2);
  for (const y of [1.2, 38, 76, 112, 148.8]) box(bc, M.walnut, 0, y, -12, 110, 2.4, 23);
  { const rn = rng(11), list = []; for (const y of [2.4, 39.2, 77.2, 113.2]) for (let x = -53; x < 50;) { const w = 2.6 + 2.6 * rn(), h = 20 + 9 * rn(); if (rn() > .16) list.push([x + w / 2, y + h / 2, -10 - 2 * rn(), w, h, 13 + 4 * rn(), rn() > .85 ? .18 : 0, Math.floor(rn() * 10)]); x += w + (rn() > .8 ? 5 : .15); }
    const im = new THREE.InstancedMesh(unit, bookMat, list.length); list.forEach((b, i) => { im.setMatrixAt(i, TRS(b[0], b[1], b[2], 0, 0, b[6], b[3], b[4], b[5])); im.setColorAt(i, new THREE.Color(BOOKCOL[b[7]])); }); im.castShadow = im.receiveShadow = true; bc.add(im); }
  // the plank: the loose top board of the bookcase (shared with the finale), the fat dictionary (fulcrum), the open ledger (ramp)
  const pk = group(D); P.plank = pk; S.plank = pk; const L = PL.uE - PL.uW;
  uvBox(pk, M.oak, PL.uW + L / 2, PL.th / 2, 0, L, PL.th, PL.w, 60); box(pk, M.walnutDark, PL.uE - PL.cl / 2, PL.th + PL.ch / 2, 0, PL.cl, PL.ch, PL.w); pk.userData = { PL, plankPt };
  const dc = group(D); P.dict = dc; box(dc, M.paintNavy, 0, 0, 0, 16, PL.bh, 22); box(dc, M.paper, .5, 0, 0, 15.6, PL.bh - 1.6, 22.5); box(dc, M.brass, -8.05, 0, 0, .1, 2, 12);
  const lg = group(D); P.ledger = lg; const LL = RAMPL + 2, lm = mat(0x2e5a4a, { rough: .7 });
  for (const s of [-1, 1]) { const c = group(lg, 0, 0, 0); c.rotation.x = s * .17; box(c, lm, LL / 2, -.4, s * 6.6, LL, .8, 13.2); box(c, M.paper, LL / 2, .15, s * 6.3, LL - 2, .5, 12); }
  // practical lamps
  P.shadeA = lamp(D, M, -240, 428, 140, shadeMat); P.shadeD = lamp(D, M, -610, 640, 146, shadeMat);
  // ---- piano on the west wall (keys face east)
  const pn = group(D); P.piano = pn; const L2 = M.lacquer;
  box(pn, L2, -883, F + 62.5, 381, 30, 125, 152); box(pn, L2, -852, F + 66, 381, 32, 8, 152); box(pn, L2, -883, F + 126, 381, 34, 2, 156);
  for (const z of [312.5, 449.5]) { box(pn, L2, -852, F + 71.5, z, 32, 3, 15); box(pn, L2, -840, F + 31, z, 6, 62, 6); }
  box(pn, L2, -836.4, F + 68.6, 381, 1.2, 4.8, 122); for (const z of [374, 388]) box(pn, M.brass, -864, F + 3, z, 9, 1.2, 3);
  const desk = box(pn, L2, -866.8, F + 97, 381, 1.2, 22, 76); desk.rotation.z = .2; box(pn, L2, -865, F + 86.5, 381, 5, 1.2, 76);
  P.sheet = group(pn, -864.2, F + 87.2, 381); for (const s of [-1, 1]) { const sh = box(P.sheet, M.paper, 0, 9, s * 8, .25, 18, 15); sh.rotation.z = .2; sh.position.x = -1.8; }
  P.white = new THREE.InstancedMesh(unit, M.ivory, 52); P.black = new THREE.InstancedMesh(unit, M.ebony, 36); P.lid = new THREE.InstancedMesh(unit, M.walnut, 8);
  for (const im of [P.white, P.black, P.lid]) { im.castShadow = im.receiveShadow = true; im.frustumCulled = false; pn.add(im); }
  { let k = 0; for (let i = 0; i < 51 && k < 36; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) P.black.setMatrixAt(k++, TRS(-847.2, -347.2, KZ0 + (i + 1) * KW, 0, 0, 0, 8.6, 1.5, 1.35)); P.black.count = k; }
  const pl = group(pn, -882, F + 127, 326); cyl(pl, M.brass, 0, .6, 0, 5, 1.2); rod(pl, M.brass, V(0, 1, 0), V(0, 12, 0), .5); rod(pl, M.brass, V(0, 12, 0), V(7, 15, 3), .5); lathe(pl, M.paintNavy, [[2, 3], [5.5, -2]], 7, 15, 3, 16).castShadow = false; sph(pl, M.glow, 7, 14.4, 3, 1.7).castShadow = false;
  const st = group(D, -800, F, 388); P.stool = st; cyl(st, M.fabricGreen, 0, 46, 0, 16, 6); cyl(st, L2, 0, 42, 0, 15, 2); for (let k = 0; k < 3; k++) rod(st, L2, V(4 * Math.cos(k * 2.1), 42, 4 * Math.sin(k * 2.1)), V(15 * Math.cos(k * 2.1), 0, 15 * Math.sin(k * 2.1)), 1.4);
  // ---- record player on a cabinet between the windows
  box(D, M.walnut, -873.5, F + 26, 495, 47, 52, 58); box(D, M.walnutDark, -873.5, F + 53, 495, 49, 2, 60); for (const z of [481, 509]) sph(D, M.brass, -849.6, F + 30, z, 1.2);
  box(D, M.oak, -872.5, -362.5, 495, 42, 7, 38);
  const pt = group(D, REC.x, -359, REC.z); P.platter = pt; cyl(pt, M.steel, 0, .8, 0, 15.4, 1.6); cyl(pt, mat(0x0c0c0f, { rough: .5, env: .6 }), 0, 2.0, 0, 15, .8); cyl(pt, M.paintMustard, 0, 2.03, 0, 4.6, .8); cyl(pt, M.steel, 0, 2.8, 0, .45, 1.6);
  box(pt, M.paintCream, 2.6, 2.44, 0, 2.2, .05, 1.1); for (const a of [0, 2.3, 4.1]) { const g = box(group(pt).rotateY(a), M.plasticGrey, 10, 2.41, 0, 8.5, .04, .35); g.castShadow = false; }
  const tb = group(D, -857, -359, 510); cyl(tb, M.steel, 0, 2.2, 0, 1.8, 4.4); P.arm = group(tb, 0, 4.6, 0); rod(P.arm, M.steel, V(0, 0, 4.5), V(0, 0, -17), .45); box(P.arm, M.ebony, 0, -.5, -17.4, 1.8, 1.1, 2.8); cyl(P.arm, M.brass, 0, 0, 5, 1.3, 2.6).rotation.x = Math.PI / 2;
  P.lever = group(D, -855, -359, 482); rod(P.lever, M.brass, V(0, 0, 0), V(0, 2.2, -2.4), .35); sph(P.lever, M.ebony, 0, 2.2, -2.4, .7);
  lathe(D, M.brass, [[1, 0], [6, 2], [7, 9], [1.5, 11]], -893, F + 118, 495, 16).rotation.z = -.5; sph(D, M.glow, -888, F + 127, 495, 3).castShadow = false;
  // ---- mousetrap (local +x = the ball's direction of travel)
  const tr = group(D, TRAP.x, F, TRAP.z); tr.rotation.y = TRAPYAW; P.trap = tr; box(tr, M.oak, 0, .4, 0, 18, .8, 9);
  cyl(tr, M.brass, 0, 1.4, 0, .75, 8.4).rotation.x = Math.PI / 2; P.bar = group(tr, 0, 1.3, 0);
  for (const s of [-1, 1]) rod(P.bar, M.steel, V(0, 0, s * 4), V(8.2, 0, s * 4), .28); rod(P.bar, M.steel, V(8.2, 0, -4.2), V(8.2, 0, 4.2), .3);
  P.pedal = group(tr, 3.2, .9, 0); box(P.pedal, M.brass, 2.6, 0, 0, 5.2, .18, 4.2); box(P.pedal, mat(0xe8d98a, { rough: .7 }), 3.2, .8, -2.9, 1.8, 1.4, 1.6);
  P.hold = group(tr, 8.7, 1, 1.2); rod(P.hold, M.steel, V(0, 0, 0), V(-12.5, .9, 0), .14);
  // ---- the long rug with a rumpled fold, and a patch of pile for the macro
  const rug = uvBox(D, M.carpetTeal, -435, F + .6, 480, 270, 1.2, 80, 40); rug.castShadow = false;
  for (const z of [441.5, 518.5]) box(D, M.carpetNavy, -435, F + .66, z, 270, 1.2, 3).castShadow = false; for (const z of [448, 512]) box(D, M.carpetOchre, -435, F + .68, z, 262, 1.2, 1.6).castShadow = false;
  for (const x of [-568.5, -301.5]) box(D, M.carpetNavy, x, F + .66, 480, 3, 1.2, 80).castShadow = false; for (const x of [-520, -350]) box(D, M.carpetOchre, x, F + .68, 480, 10, 1.2, 10).rotation.y = Math.PI / 4;
  const fold = cyl(D, M.carpetTeal, -449, F + .3, 480, 3.4, 79); fold.rotation.x = Math.PI / 2; fold.scale.set(4.2, 79, 2.9); P.fold = fold;
  { const n = 3200, rn = rng(21), cone = new THREE.ConeGeometry(.17, 1.9, 4); cone.translate(0, .95, 0); P.pile = new THREE.InstancedMesh(cone, mat(0xffffff, { rough: 1 }), n); P.pileBase = new Float32Array(n * 4); const c = new THREE.Color();
    for (let i = 0; i < n; i++) { const x = -568 + 100 * rn(), z = 469.5 + 21 * rn(); P.pileBase.set([x, z, rn() * TAU, .75 + .5 * rn()], i * 4); c.set(rn() > .82 ? 0x2a3f78 : rn() > .9 ? 0xb89040 : 0x256a74).multiplyScalar(.7 + .6 * rn()); P.pile.setColorAt(i, c); }
    P.pile.frustumCulled = false; P.pile.receiveShadow = true; D.add(P.pile); }
  // ---- chair, frames, plant, boxes under the stairs, the missing grate
  const ch = group(D, -600, F, 456.5); P.chair = ch; rbox(ch, M.fabricGreen, 0, 44, 0, 42, 7, 42, 3); box(ch, M.walnut, 0, 39.5, 0, 40, 3, 40); rbox(ch, M.fabricGreen, 0, 72, -19, 40, 40, 6, 3);
  for (const sx of [-18, 18]) for (const sz of [-18, 18]) rod(ch, M.walnut, V(sx, 0, sz), V(sx, sz < 0 ? 92 : 40, sz), 2.3);
  for (const [x, w, h, m] of [[-300, 44, 56, M.paintSage], [-455, 70, 46, M.paper], [-610, 40, 52, M.paintTeal], [-730, 30, 30, M.paper]]) { box(D, M.walnutDark, x, F + 160, 241.4, w, h, 2.4); box(D, m, x, F + 160, 242.4, w - 9, h - 9, 1); }
  box(D, M.brassDull, -898.4, F + 165, 480, 2.4, 50, 64); box(D, M.paintInk, -897.4, F + 165, 480, 1, 42, 56); for (const [x, w] of [[-520, 60], [-700, 36]]) { box(D, M.walnutDark, x, F + 155, 718.6, w, 44, 2.4); box(D, M.paper, x, F + 155, 717.6, w - 8, 36, 1); }
  lathe(D, M.terracotta, [[0, 0], [11, 0], [14, 24], [12.5, 24], [10, 3]], -860, F, 668, 20); for (let k = 0; k < 7; k++) { const a = k * .9, lf = sph(D, M.leaf, -860 + 12 * Math.cos(a), F + 44 + 7 * (k % 3), 668 + 12 * Math.sin(a), 15, .12, .42); lf.rotation.set(0, -a, .7 + .1 * (k % 3)); }
  const card = mat(0x8f7650, { rough: .9 }); for (const [x, y, z, w, h, d] of [[-42, 15, 566, 38, 30, 44], [-46, 41, 564, 28, 22, 32], [-92, 12, 606, 40, 24, 30], [-28, 13, 392, 28, 26, 36]]) box(D, card, x, F + y, z, w, h, d);
  box(D, M.iron, -70, F + 16, 541, 52, 32, 1).rotation.x = .28;
  // ---- dust shaken from the treads by the bowling ball
  { const n = 420, pos = new Float32Array(n * 3).fill(1e5), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); P.dust = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(0xd8c8a8), size: .9, transparent: true, opacity: .4, depthWrite: false })); P.dust.frustumCulled = false; D.add(P.dust); }
}

// ---------------------------------------------------------------- update: pose every prop from absolute t
const tLEG = 95.475, tOFF = ARMPASS.find(x => x > 92.0) || 92.5, Q0 = new THREE.Quaternion(.4864, .4469, -.6973, .2784), _q2 = new THREE.Quaternion();
function update(t, ctx) {
  if (!P.root) return; const S = ctx.shared, sh = t >= tOVER ? shake(t) : 0, jig = sh > .01 ? sh : 0;
  // books
  for (let i = 0; i < BOOKS.length; i++) {
    const b = BOOKS[i], hy = jig ? .6 * jig * Math.abs(Math.sin(33 * t + i * 1.7)) : 0;
    if (b.kind === 0) { const x = t - b.tf, u = x / .3, phi = u <= 0 ? 0 : u < 1 ? b.phi * u * u : b.phi * (1 - .07 * Math.exp(-6 * (x - .3)) * Math.abs(Math.sin(18 * (x - .3))));
      _m.makeTranslation(b.x, F + hy, b.z).multiply(_a.makeRotationY(b.yaw)).multiply(_a.makeTranslation(b.w / 2, 0, 0)).multiply(_a.makeRotationZ(-phi)).multiply(_a.makeTranslation(-b.w / 2, b.h / 2, 0)).multiply(_a.makeScale(b.w, b.h, b.d)); }
    else if (b.kind === 1) { const u = ramp(t, tCLIP, tCLIP + .5), f = ramp(t, tCLIP + .04, tCLIP + .55); _m.makeTranslation(b.x - 5 * u, F + hy + b.d / 2 * f, b.z - 5 * u).multiply(_a.makeRotationY(b.yaw - 1.25 * u)).multiply(_a.makeRotationX(-Math.PI / 2 * f)).multiply(_a.makeTranslation(0, b.h / 2, 0)).multiply(_a.makeScale(b.w, b.h, b.d)); }
    else if (b.kind === 2) { const T = Math.sqrt(2 * (b.y0 - F) / G), tt = Math.min(t, b.t0), a = bcRock(tt), p0 = onCase(b.x, b.y0 + b.h / 2, b.z, tt);
      if (t <= b.t0) TRS(p0.x, p0.y, p0.z, a, 0, 0, b.w, b.h, b.d); else { const u = clamp((t - b.t0) / T), p = hop(t, b.t0, b.t0 + T, p0, V(b.x1, F + b.w / 2, b.z1), G); TRS(p.x, p.y + hy + (u >= 1 ? 1.5 * Math.abs(ringSin(t, b.t0 + T, 5, 7)) : 0), p.z, b.spin * 4 * u * (1 - u) + a * (1 - u), b.yaw1 * u, Math.PI / 2 * u, b.w, b.h, b.d); } }
    else TRS(b.x, b.y + b.h / 2 + hy, b.z, 0, b.yaw, b.rz, b.w, b.h, b.d);
    P.books.setMatrixAt(i, _m);
  }
  P.books.instanceMatrix.needsUpdate = true;
  // bookcase, dictionary, board (plank), ledger
  const rock = bcRock(t); P.bc.rotation.x = rock + .004 * jig * Math.sin(41 * t);
  { const d = P.dict; if (t < tDICT[0]) { d.position.copy(onCase(-146, F + 157.2, 413, t)); d.rotation.set(rock, 0, 0); } else if (t < tDICT[1]) { const u = (t - tDICT[0]) / (tDICT[1] - tDICT[0]); d.position.copy(hop(t, tDICT[0], tDICT[1], onCase(-146, F + 157.2, 413, tDICT[0]), V(PL.xf, F + 5, 480), G)); d.rotation.set(TAU * u, .6 * (1 - u), 0); } else { d.position.set(PL.xf, F + 5 + 2.2 * Math.abs(ringSin(t, tDICT[1], 4, 8)) + .25 * jig * Math.abs(Math.sin(37 * t)), 480); d.rotation.set(0, 0, 0); } }
  const a = plankAng(t), pk = P.plank;
  if (t < tBOARD[0]) { pk.position.copy(onCase(-180, F + 150, 410, t)); pk.rotation.set(rock, 0, 0); }
  else if (t < tBOARD[1]) { const u = (t - tBOARD[0]) / (tBOARD[1] - tBOARD[0]); pk.position.copy(hop(t, tBOARD[0], tBOARD[1], onCase(-180, F + 150, 410, tBOARD[0]), plankPt(0, 0, 0), G)); pk.rotation.set(bcRock(tBOARD[0]) * (1 - u) + .5 * Math.sin(Math.PI * u), 0, .12 * Math.sin(TAU * u)); }
  else { pk.position.copy(plankPt(0, 0, a)); pk.rotation.set(0, 0, a + (t < T1 ? .004 * jig * Math.sin(47 * t) : 0)); }
  { const l = P.ledger, W = plankPt(PL.uW + .6, PL.th + .3, a), g = Math.atan2(W.y - RAMP0.y, W.x - RAMP0.x);
    if (t < tLEDG[0]) { l.position.copy(onCase(-213, F + 153.2, 410, t)); l.rotation.set(rock, 0, 0); }
    else if (t < tLEDG[1]) { const u = (t - tLEDG[0]) / (tLEDG[1] - tLEDG[0]); l.position.copy(hop(t, tLEDG[0], tLEDG[1], onCase(-213, F + 153.2, 410, tLEDG[0]), RAMP0, G)); l.rotation.set(bcRock(tLEDG[0]) * (1 - u), 0, 1.45 * u); }
    else { const u = unlerp(tLEDG[1], tLEDG[2], t); l.position.copy(RAMP0); l.rotation.set(.03 * ring(t, 100.3, 5, 4), 0, u < 1 ? lerp(1.45, g, u * u) : g + .1 * Math.abs(ringSin(t, tLEDG[2], 3.5, 5))); } }
  // lamps sway when the bookcase goes and jitter with every thud
  P.shadeA.rotation.z = .07 * ring(t, 76.05, 1.1, .9) + .03 * jig * Math.sin(39 * t); P.shadeD.rotation.z = .02 * jig * Math.sin(35 * t);
  // piano: keys dip under the ball and spring back, the fallboard falls shut segment by segment behind it
  for (let i = 0; i < 52; i++) { const zc = KZ0 + (i + .5) * KW; let dip = 0;
    for (const k of KEYS) if (t >= k[0] && t < k[0] + .7 && Math.floor((k[1] - KZ0) / KW) === i) dip = Math.max(dip, 1.15 * Math.exp(-9 * (t - k[0])) * (.6 + .4 * Math.cos(30 * (t - k[0]))));
    if (t > KEYS[5][0] && t < KEYS[6][0]) { const zb = lerp(KEYS[5][1], KEYS[6][1], (t - KEYS[5][0]) / (KEYS[6][0] - KEYS[5][0])), d = Math.abs(zc - zb) / (1.3 * KW); if (d < 1) dip = Math.max(dip, .85 * (1 - d * d)); }
    P.white.setMatrixAt(i, TRS(-844.25, -349 - .45 * dip, zc, 0, 0, -.07 * dip, 14.5, 2, KW - .2)); }
  P.white.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 8; i++) { const ts = SLAM[i], u = clamp((t - (ts - .22)) / .22), open = .14 + .035 * ring(t, 84.0 + .03 * i, 7, 4) + .02 * pulse(t, ts - .5, ts - .22, ts - .2, ts) * Math.sin(60 * t);
    const ang = u <= 0 ? open : u < 1 ? lerp(open, -Math.PI / 2 + .02, u * u) : -Math.PI / 2 + .02 + .07 * Math.abs(ringSin(t, ts, 6, 9));
    P.lid.setMatrixAt(i, _m.makeTranslation(-852.2, -345.6, KZ0 + (i + .5) * 15.25).multiply(_a.makeRotationZ(ang)).multiply(_a.makeTranslation(0, 7.5, 0)).multiply(_a.makeScale(1.2, 15, 15.05))); }
  P.lid.instanceMatrix.needsUpdate = true;
  { let fl = 0; for (const s of SLAM) fl += .05 * ringSin(t, s, 9, 6); P.sheet.rotation.z = fl - 1.25 * ramp(t, 87.96, 88.35); P.sheet.position.y = F + 87.2 - 3 * ramp(t, 87.96, 88.35); }
  // turntable: runs at 33 rpm until the ball knocks the speed lever; then it runs away
  { const x = clamp(t - tREC, 0, TR), y = Math.max(0, t - tFLING), WP = W1 + 1.2; P.platter.rotation.y = -(3.49 * t + (WP - 3.49) * x * x * x / (3 * TR * TR) + (WP - 3.49) * 2.5 * (1 - Math.exp(-y / 2.5)));
    let lift = .3 * Math.abs(ringSin(t, tREC, 3, 3)), ay = .2 + .012 * Math.sin(3.49 * t) + .1 * ramp(t, tREC, tREC + .5);
    for (const p of ARMPASS) if (p > 89.6 && p < tOFF) { lift += .32 * Math.abs(ringSin(t, p, 4, 5)); ay -= .045 * ramp(t, p, p + .12); }
    ay = lerp(ay, -.55, clamp(1 - Math.exp(-9 * (t - tOFF)) * Math.cos(TAU * 2.2 * (t - tOFF))) * (t >= tOFF ? 1 : 0)); lift += t >= tOFF ? .5 * Math.abs(ringSin(t, tOFF, 2.6, 2.5)) : 0;
    P.arm.rotation.set(lift, ay, 0, 'YXZ'); P.lever.rotation.x = -.9 * ramp(t, tREC, tREC + .2) - .8 * ramp(t, 90, 94) + .04 * Math.sin(50 * t) * ramp(t, 91, 94) * (1 - ramp(t, 94.5, 97)); }
  // mousetrap
  { const u = clamp((t - tTRAP) / .045), v = clamp((t - tTRAP - .045) / .07); P.bar.rotation.z = t < tTRAP ? Math.PI - .04 : lerp(lerp(Math.PI - .04, .7, u * u), .0, v) + .1 * Math.abs(ringSin(t, tTRAP + .115, 9, 12));
    P.hold.rotation.z = -2.0 * ramp(t, tTRAP, tTRAP + .07) + .3 * ringSin(t, tTRAP + .07, 5, 4); P.pedal.rotation.z = -.14 * ramp(t, tTRAP - .3, tTRAP - .02) + .2 * ring(t, tTRAP, 8, 8);
    P.trap.position.y = F + 2.4 * Math.abs(ringSin(t, tTRAP + .05, 4.5, 6)); P.trap.rotation.z = .12 * ringSin(t, tTRAP + .05, 4.5, 6); }
  // rug pile (macro patch): fibres bend under the ball and recover behind it
  { const on = t > 95.2 && t < 99.6, key = on ? t : -1; if (key !== P.pileKey) { P.pileKey = key; const bp = on ? ballState(t).p : V(1e5, 0, 0), pb = P.pileBase, ax = V();
      for (let i = 0; i < pb.length / 4; i++) { const x = pb[i * 4], z = pb[i * 4 + 1], dx = x - bp.x, dz = z - bp.z, d = Math.hypot(dx, dz); let tilt = .16 + .1 * Math.sin(pb[i * 4 + 2] * 7), dirx = Math.cos(pb[i * 4 + 2]), dirz = Math.sin(pb[i * 4 + 2]);
        if (d < 5.2) { const k = 1 - d / 5.2; tilt = lerp(tilt, 1.35, Math.min(1, k * 2.2)); dirx = lerp(dirx, dx / (d + .01) + .8, k); dirz = lerp(dirz, dz / (d + .01), k); } else if (dx < 0 && Math.abs(dz) < 3 && dx > -60) { const k = Math.exp(dx / 14) * (1 - Math.abs(dz) / 3); tilt = lerp(tilt, 1.1, k); dirx = lerp(dirx, 1, k); dirz = lerp(dirz, 0, k); }
        const n = Math.hypot(dirx, dirz) || 1; _q.setFromAxisAngle(ax.set(dirz / n, 0, -dirx / n), tilt); P.pile.setMatrixAt(i, _m.compose(_p.set(x, F + 1.15, z), _q, _s.set(1, pb[i * 4 + 3], 1))); }
      P.pile.instanceMatrix.needsUpdate = true; } }
  P.pile.visible = t >= 95.75 && t < 98.75;
  P.chair.rotation.z = .035 * ring(t, tLEG, 6, 4); P.chair.rotation.y = .03 * ramp(t, tLEG, tLEG + .1);
  P.stool.rotation.y = .5 * ringSin(t, 87.96, 1.2, 1.5);
  // dust shaken down by the thuds
  { const pa = P.dust.geometry.attributes.position, n = pa.count; for (let i = 0; i < n; i++) { const k = i % 14, x = t - THUD[k]; if (x < 0 || x > 3 || t > T1 + 1.5) { pa.setXYZ(i, 0, 1e5, 0); continue; } const h1 = hash(i * 1.37), h2 = hash(i * 2.11 + 5), h3 = hash(i * 3.3 + 9), th = BTH[k] + (h1 - .5) * .5, r = BRR[k] - 14 + 40 * h2;
      pa.setXYZ(i, WELL.x + r * Math.cos(th) + 6 * Math.sin(x * 2 + i), BYY[k] - 16 - (14 + 30 * h3) * x - (16 + 20 * h3) * x * x, WELL.z + r * Math.sin(th) + 6 * Math.cos(x * 1.7 + i)); } pa.needsUpdate = true; }
  // persistent props from the hall team: the bowling ball and the robot vacuum
  if (t >= T0 && t < T1) {
    if (S.bowl) { const p = bowlPos(t); S.bowl.position.copy(p); let k = 0; while (k < 13 && THUD[k + 1] <= t) k++; const th = t < THUD[0] ? 0 : k === 13 ? BTH[13] : lerp(BTH[k], BTH[k + 1], (t - THUD[k]) / (THUD[k + 1] - THUD[k]));
      const roll = t < tOVER ? (p.z - 476) / 10.8 : (p.z - 476) / 10.8 * 0 + .3 + 7.2 * th + (k === 13 ? 9 * (t - THUD[13]) : 0); _q2.setFromAxisAngle(_p.set(t < tOVER ? 1 : Math.cos(th), 0, t < tOVER ? 0 : Math.sin(th)), t < THUD[0] && t >= tOVER ? .3 * Math.pow((t - tOVER) / (THUD[0] - tOVER), 2) + (479.2 - 476) / 10.8 : roll); S.bowl.quaternion.copy(_q2).multiply(Q0); }
    if (S.vacuum) { const p = vacPos(t); S.vacuum.position.x = p.x; S.vacuum.position.z = p.z; S.vacuum.rotation.y = 7.1749 + .06 * Math.sin(t * .9) * (1 - ramp(t, tOVER, tOVER + 1)); }
  }
}

// ---------------------------------------------------------------- camera
const PN = V(-D1.z, 0, D1.x).multiplyScalar(D1.x < 0 ? 1 : -1);          // unit vector to the north side of the inbound path
const qPath = t => PCLIP.clone().addScaledVector(D1, t < tCLIP ? -(tCLIP - t) * 92 : s1(t));
const mixV = (a, b, u) => a.clone().lerp(b, u);
const RAY = V(Math.cos(166 * Math.PI / 180), 0, Math.sin(166 * Math.PI / 180));
const SHOTS = [
  ['chase', 78.3], ['over', 81.5], ['trap', 83.53], ['lob', 84.3], ['keys', 88.0], ['top', 91.6], ['rim', 94.52], ['long', 95.75], ['low', 96.5], ['pile', 98.75], ['kick', 100.95], ['plank', 102.3], ['rock', 105.55], ['well', 110.95], ['under', 112.55], ['lever', 1e9]];
function camera(t) {
  if (t >= 109.4 && t < 113.3) {   // HUNT: riding down the well just above the bowling ball, looking past it at the red ball resting far below
    let k = 0; while (k < 13 && THUD[k + 1] <= t) k++; const u = k === 13 ? 0 : (t - THUD[k]) / (THUD[k + 1] - THUD[k]), iT = k === 13 ? BTR[13] : lerp(BTR[k], BTR[k + 1], u);
    const bp = bowlPos(t), rb = ballState(t).p, w = ramp(t, 109.4, 113.3), sh = shake(t) * .5;
    return { shot: 'hunt', pos: V(-208 + 6 * w + sh * Math.sin(t * 80), -17.5 * iT + 10.8 + lerp(86, 96, w) + sh * Math.cos(t * 67), 484), look: V(lerp(bp.x, rb.x, .42), lerp(bp.y, rb.y, lerp(.4, .5, w)), lerp(bp.z, rb.z, .42)), fov: lerp(58, 64, w), near: 2 };
  }
  let id = 'lever'; for (const s of SHOTS) if (t < s[1]) { id = s[0]; break; }
  const b = ballState(t).p, shot = 'den-' + id;
  switch (id) {
    case 'chase': { const q = qPath(t), u = ramp(t, T0, 78.3), pos = V(q.x - lerp(100, 120, u), F + 20, 556); return { shot, pos, look: mixV(b, V(-160, F + 56, 440), .3), fov: 37, near: 1 }; }
    case 'over': { const q = qPath(t), u = ramp(t, 78.3, 81.5), pos = q.clone().addScaledVector(D1, -lerp(78, 62, u)).addScaledVector(PN, -18); pos.y = F + lerp(40, 30, u); return { shot, pos, look: q.clone().addScaledVector(D1, lerp(120, 90, u)).add(V(0, 12, 6)), fov: 44 }; }
    case 'trap': { const u = ramp(t, 81.5, 83.4), pos = TRAP.clone().addScaledVector(PN, -lerp(44, 36, u)).addScaledVector(D1, lerp(-6, 5, u)); pos.y = F + 4.5;
      return { shot, pos, look: mixV(mixV(TRAP.clone().setY(F + 3), b, .45), b, .5 * ramp(t, tTRAP, tTRAP + .1)), fov: 44, near: .5 }; }
    case 'lob': { const u = ramp(t, 83.53, 84.3); return { shot, pos: V(-780 - 8 * u, F + 118 - 10 * u, 384), look: mixV(V(-836, F + 62, 322), b, .55), fov: 56 }; }
    case 'keys': { const z = Math.min(b.z + 50, 468) - 6 * ramp(t, 87.3, 88); return { shot, pos: V(-823, KY + 13, z), look: V(KX - 5, KY + 1 + .3 * (b.y - KY), Math.min(b.z, 441) - 12), fov: 40, near: .5 }; }
    case 'top': { const u = ramp(t, 88.0, 91.6); return { shot, pos: V(REC.x + 2, REC.y + lerp(88, 58, u), REC.z + 7), look: REC.clone(), fov: 36, roll: -(recAng(t) - recAng(88.0)) * ramp(t, 88.5, 90.6) }; }
    case 'rim': { const u = ramp(t, 91.6, 94.5); return { shot, pos: V(-894, RY + lerp(8, 5, u), 505), look: V(REC.x + 30 + 60 * ramp(t, 94.3, 94.52), RY - 1, lerp(492, 484, u)), fov: 60, near: .5 }; }
    case 'long': { const u = ramp(t, 94.55, 95.5); return { shot, pos: V(-893, -334, 480.6), look: V(b.x + lerp(30, 95, u), lerp(b.y, F + 6, u), 480), fov: lerp(34, 17, ramp(t, 94.6, 95.25)), near: 1 }; }
    case 'low': { const u = ramp(t, 95.75, 96.5); return { shot, pos: V(b.x - lerp(40, 22, u), F + lerp(9, 6, u), 480 + lerp(13, 8, u)), look: V(b.x + 70, F + 3, 480), fov: 64, near: .5 }; }
    case 'pile': { const u = unlerp(96.5, 98.75, t); return { shot, pos: V(b.x + lerp(27, 17, u), F + lerp(3.4, 4.2, u), 484.5 - 2 * u), look: mixV(b, V(b.x - 40, F + 3, 478), .12), fov: 46, near: .3 }; }
    case 'kick': { const x = Math.min(b.x + 26, -322), u = ramp(t, 100.2, 100.95); return { shot, pos: V(x, F + lerp(12, 22, u), lerp(526, 514, u)), look: mixV(b, V(-215, F + 18, 480), .3 * ramp(b.x, -360, -280)), fov: 44 }; }
    case 'plank': { const u = ramp(t, 100.95, 102.3); return { shot, pos: V(-62, F + lerp(15, 9, u), 490 - 5 * u), look: mixV(b, V(-110, F + 4, 480), .4 * u), fov: lerp(34, 40, u) }; }
    case 'rock': return { shot, pos: V(-99, F + 6.5, 437), look: V(-103.5, F + 5.2, 480), fov: 34 };
    case 'well': { const up = ramp(t, 106.7, 107.5) * (1 - ramp(t, 108.7, 109.4)), z = ramp(t, 107.72, 108.1), pos = V(-228 - 10 * z, F + 36 - 8 * z, 436 - 3 * z), tgt = bowlPos(clamp(t, 107.9, 108.9)).add(V(-4, 6, 0));
      return { shot, pos, look: mixV(V(b.x, b.y + 6 + 30 * ramp(t, 109.3, 110.3), b.z), tgt, up), fov: lerp(lerp(40, 46, up), 19, z * up) + 8 * ramp(t, 109.4, 110.6), roll: -.1 * z * up, near: 1 }; }
    case 'under': { const u = ramp(t, 110.95, 112.55); return { shot, pos: V(-66, F + 4.6, 491 + 2 * u), look: V(-160, F + lerp(60, 74, u), 474), fov: 74, near: .5, roll: .06 * u }; }
    default: { if (t >= 113.3) { const w = ramp(t, 113.3, 114.29); const k = t >= 113.48 ? 1.1 * Math.exp(-9 * (t - 113.48)) : 0; return { shot: 'side', pos: V(-138 + k * Math.sin(t * 90), F + 23 + k * Math.cos(t * 71), 612 - 10 * w), look: V(-152, F + 28, 480), fov: 47 - 3 * w, near: 2 }; }   // the see-saw in clean profile: ball low on the right, bowling ball dropping in on the left
      const u = ramp(t, 113.45, 114.2); return { shot, pos: V(-250, F + 50 - 6 * u, 436), look: V(-142 - 14 * u, F + lerp(66, 14, u), 479), fov: lerp(62, 40, u) }; }
  }
}
// ---------------------------------------------------------------- lighting: four practical lamps drive the key spot + 3 points
const LA = V(-240, F + 134, 428), LD = V(-610, F + 140, 640), LP = V(-874, F + 141, 330), LS = V(-886, F + 128, 495);
function lighting(t) {
  let id = 'lever'; for (const s of SHOTS) if (t < s[1]) { id = s[0]; break; }
  const b = ballState(t).p, fl = 1 + (t >= tOVER ? .25 * shake(t) * Math.sin(43 * t) : 0) + .12 * ring(t, 76.05, 1.1, .9), warm = 0xffc27a;
  const pA = { pos: LA, i: 9 * fl, color: warm }, pD = { pos: LD, i: 12, color: warm }, pP = { pos: LP, i: 5, color: warm }, pS = { pos: LS, i: 4, color: warm };
  const base = { sun: 0, hemi: .55, hemiSky: 0x7f95c8, hemiGround: 0x2c2a3a, env: .4, exposure: 1.45, fog: 0x10141f, fogDensity: .0005, vignette: .42, bloom: .6, tint: [.97, 1, 1.05] };
  if (['chase', 'over'].includes(id)) return { ...base, key: { pos: LA, target: V(-185, F + 30, 450), i: 16 * fl, color: warm, angle: 1.05, penumbra: .8 }, points: [pD, pP, { pos: V(b.x - 40, F + 90, b.z + 60), i: 2.2, color: 0x9fb4e8 }] };
  if (['trap', 'lob', 'keys'].includes(id)) return { ...base, key: { pos: LP, target: V(-840, F + 60, 380), i: 16, color: warm, angle: 1.1, penumbra: .8 }, points: [pA, pD, pS] };
  if (['top', 'rim'].includes(id)) return { ...base, key: { pos: LS, target: REC, i: 3.2, color: warm, angle: 1.0, penumbra: .7 }, points: [pA, pD, pP] };
  if (['long', 'low', 'pile'].includes(id)) return { ...base, key: { pos: LD, target: V(-490, F, 480), i: 26, color: warm, angle: 1.15, penumbra: .8 }, points: [pA, pP, pS] };
  return { ...base, key: { pos: LA, target: V(-150, F, 474), i: 9 * fl, color: warm, angle: 1.05, penumbra: .8 }, points: [pD, { pos: V(-160, -40, 480), i: 30, color: 0xffe0b0 }, { pos: V(-160, 180, 480), i: 20, color: 0xffe6c0 }] };
}

export default { id: 's05-den', t0: T0, t1: T1, build, update, ball: (t) => ballState(t), camera, lighting };

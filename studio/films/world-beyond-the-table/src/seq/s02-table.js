// s02 — THE TABLE (13.58–20.0). Paw contact, pinball across the dining table, the pop into the sunbeam,
// the creep to the east edge past the cat's nose, the second bat through the serving hatch.
// Owns the table-top dressing (plate stack, candlestick, fruit bowl, pepper mill, salt, teacup) for the whole film
// until the finale takes the plates and salt over (t >= 118.5).
import { THREE, V, TAU, clamp, lerp, ramp, smooth, easeOut, easeIn, ring, ringSin, hop, hitSquash, box, cyl, lathe, group, ball as sph, torus, rod, mat } from '../lib.js';
import B from '../bible.js';

const T0 = 13.58, T1 = 20.0, TOP = 76, R = B.R, Y = TOP + R, UP = V(0, 1, 0);
// ---- the ball's path: contact points (centre of ball) ----
const P0 = B.HAND.contact.p.clone();                 // (232, 79.2, 196) struck east-north-east
const CANDLE = V(288, TOP, 160);                     // brass candlestick, NE of the ball
const Pc = V(283.6, Y + 1.2, 162.8);                 // ball centre when it rings the candlestick stem
const B1 = V(243, Y, 166), B2 = V(196, Y, 167);      // two bounces west along the north lane
const BOWL = V(138, TOP, 172);                       // fruit bowl (rim radius 15, rim height 9)
const Pb = V(152.2, TOP + 12.4, 171);                // strikes the bowl's east rim from above
const L1 = V(205, Y, 171), L2 = V(238, Y, 170), L3 = V(257, Y, 169.5), L4 = V(267, Y, 169);
const EDGE = V(301, Y, 168.5);                       // creeps to the east edge; the cat bats it here at 19.36
const tC = 13.72, tB1 = 14.37, tB2 = 14.79, tBowl = 15.21, tL1 = 16.67, tL2 = 17.28, tL3 = 17.69, tL4 = 17.97, tEdge = 19.25, tBat = 19.36;
const END = B.HAND.counter.p.clone();
const tM = 14.03, Bm = V(264, Y, 164.4);            // a low skip between the candlestick and the first full bounce
function path(t) {
  if (t <= T0) return P0.clone();
  if (t < tC) { const u = (t - T0) / (tC - T0); const p = P0.clone().lerp(Pc, u); p.y += 1.6 * Math.sin(Math.PI * u); return p; }  // a low skidding skim
  if (t < tM) return hop(t, tC, tM, Pc, Bm);
  if (t < tB1) return hop(t, tM, tB1, Bm, B1);
  if (t < tB2) return hop(t, tB1, tB2, B1, B2);
  if (t < tBowl) return hop(t, tB2, tBowl, B2, Pb);
  if (t < tL1) return hop(t, tBowl, tL1, Pb, L1, 520);   // the pop: slightly dreamy gravity, apex ~134 above the rim, into the sunbeam
  if (t < tL2) return hop(t, tL1, tL2, L1, L2);
  if (t < tL3) return hop(t, tL2, tL3, L2, L3);
  if (t < tL4) return hop(t, tL3, tL4, L3, L4);
  if (t < tEdge) { const u = (t - tL4) / (tEdge - tL4); return L4.clone().lerp(EDGE, 1 - Math.pow(1 - u, 2.6)); }                 // rolling resistance: slower, slower
  if (t < tBat) return EDGE.clone();
  return hop(t, tBat, T1, EDGE, END);
}
const HITS = [[tC, .34, V(-1, 0, .25).normalize()], [tM, .22, UP], [tB1, .3, UP], [tB2, .28, UP], [tBowl, .3, V(.5, .85, 0).normalize()], [tL1, .34, UP], [tL2, .24, UP], [tL3, .16, UP], [tL4, .1, UP]];

// ---- props ----
let S, plates = [], wax, candle, bowlG, fruit = [], mill, salt, cup, saucer, spoon, props, paper;
const PLATES_AT = V(285, TOP, 232);
function build(ctx) {
  const M = ctx.M, sc = ctx.scene; S = ctx.shared; props = group(sc);
  // the dangerously tall plate stack (SE corner): 9 dinner plates + a rice bowl on top
  const plateProfile = [[0, .8], [5.5, .8], [6.2, 0], [7, 0], [10.6, 1.9], [11, 2.3], [10.7, 2.5], [6.6, 1.1], [0, 1.1]];
  for (let i = 0; i < 9; i++) { const g = group(props, PLATES_AT.x, TOP + i * 1.25, PLATES_AT.z); lathe(g, i % 3 === 1 ? M.ceramicBlue : M.ceramic, plateProfile, 0, 0, 0, 36); plates.push(g); }
  const rb = group(props, PLATES_AT.x, TOP + 9 * 1.25, PLATES_AT.z); lathe(rb, M.ceramicBlue, [[0, .6], [3, .6], [3.4, 0], [3.8, 0], [6.6, 4.6], [7, 6.4], [6.7, 6.5], [6.2, 4.8], [3.2, 1.2], [0, 1.2]], 0, 0, 0, 32); plates.push(rb);
  // candlestick
  candle = group(props, CANDLE.x, CANDLE.y, CANDLE.z); lathe(candle, M.brass, [[0, 0], [4.6, 0], [4.8, .8], [2, 1.6], [1.2, 3], [1.5, 6], [1, 9], [1.4, 15], [1, 18], [2.4, 19.5], [2.6, 20.5], [0, 20.5]], 0, 0, 0, 24); wax = group(props, CANDLE.x, CANDLE.y + 26, CANDLE.z); cyl(wax, M.ivory, 0, 0, 0, 1.05, 11); cyl(wax, M.black, 0, 5.9, 0, .12, .9);
  // fruit bowl with pears and lemons
  bowlG = group(props, BOWL.x, BOWL.y, BOWL.z); lathe(bowlG, M.ceramicBlue, [[0, 1], [6, 1], [6.6, 0], [7.4, 0], [14.6, 8], [15, 9], [14.4, 9], [7.2, 1.8], [0, 1.8]], 0, 0, 0, 40);
  const pear = mat(0x9aa648, { rough: .6 }), lemon = mat(0xe2c23a, { rough: .55 }), plum = mat(0x3f3350, { rough: .4 });
  for (const [x, y, z, r, m, sy] of [[-4, 6.5, 2, 4.6, pear, 1.25], [4.5, 6, -3, 4.2, lemon, .85], [1, 6.2, 5.5, 4, plum, 1], [-1, 10.5, -2, 4.3, pear, 1.2], [6, 9.5, 3, 3.6, lemon, .85]]) fruit.push(sph(bowlG, m, x, y, z, r, sy));
  // pepper mill, salt shaker, teacup + saucer + spoon, folded newspaper
  mill = group(props, 204, TOP, 205); lathe(mill, M.walnutDark, [[0, 0], [3, 0], [3.2, 2], [2.2, 6], [2.9, 10], [2, 13], [2.6, 15], [0, 16.4]], 0, 0, 0, 20); sph(mill, M.brass, 0, 16.8, 0, .9);
  salt = group(props, 246, TOP, 212); lathe(salt, M.ceramic, [[0, 0], [2.3, 0], [2.5, 4], [1.6, 7], [1.9, 8], [0, 8.6]], 0, 0, 0, 20);
  saucer = group(props, 176, TOP, 232); lathe(saucer, M.ceramic, [[0, .5], [3.6, .5], [4, 0], [7.4, 1.2], [7.2, 1.5], [3.8, .9], [0, .9]], 0, 0, 0, 28);
  cup = group(saucer, 0, .9, 0); lathe(cup, M.ceramic, [[0, 0], [2.4, 0], [3.9, 4.4], [4.1, 5.6], [3.8, 5.6], [2.4, .8], [0, .8]], 0, 0, 0, 28); torus(cup, M.ceramic, 4.6, 3.1, 0, 1.7, .45, 0); cyl(cup, mat(0x3a2414, { rough: .2 }), 0, 4.6, 0, 3.5, .2);
  spoon = group(saucer, 5.2, 1.5, 3); rod(spoon, M.steel, V(-3, 0, 0), V(4, .5, 0), .28); sph(spoon, M.steel, -3.8, 0, 0, 1.3, .3, .7);
  paper = group(props, 236, TOP + .7, 233); { // folded newspaper with a printed front page
    const c = document.createElement('canvas'); c.width = 512; c.height = 360; const x = c.getContext('2d'); x.fillStyle = '#e4dcc6'; x.fillRect(0, 0, 512, 360); x.fillStyle = '#2b2a28';
    x.font = 'bold 44px Georgia, serif'; x.fillText('THE HOUSEHOLD', 22, 52); x.fillRect(20, 64, 472, 3); x.fillRect(20, 70, 472, 1);
    for (let col = 0; col < 4; col++) for (let r = 0; r < 26; r++) { if (col < 2 && r < 9) continue; x.globalAlpha = .55; x.fillRect(22 + col * 119, 84 + r * 10, 96 + ((r * 7 + col * 13) % 14), 3.4); }
    x.globalAlpha = .8; x.fillStyle = '#6f7466'; x.fillRect(22, 84, 214, 84); x.globalAlpha = 1;
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const pm = [M.paper, M.paper, new THREE.MeshStandardMaterial({ map: tx, roughness: .9 }), M.paper, M.paper, M.paper];
    const top = new THREE.Mesh(new THREE.BoxGeometry(30, 1.4, 21), pm); top.castShadow = top.receiveShadow = true; paper.add(top); box(paper, M.paper, .6, -.4, .5, 30, .6, 21).rotation.y = .04; paper.rotation.y = -.12; }
  S.plates = plates; S.platesAt = PLATES_AT; S.salt = salt; S.tableProps = props;
}
// table jolt: everything on the table hops when the cat lands (13.9) and again on its landing at the end (144.1)
const jolt = (t) => .5 * ring(t, 13.9, 9, 7) * (t >= 13.9 ? 1 : 0) + .7 * ring(t, B.T.BOOM, 8, 5);
function update(t, ctx) {
  props.position.y = Math.max(0, jolt(t)) * .6;
  // candlestick: rung at 13.72, topples north, overhangs the edge, slides off, hits the floor
  { const a = clamp((t - tC) / .42), fall = easeIn(a, 2.2) * (Math.PI / 2 + .05), s = ramp(t, 14.2, 14.75), d = clamp((t - 14.75) / .38);
    candle.position.set(CANDLE.x + 3 * a, CANDLE.y + (t > 14.75 ? -TOP * d * d + 2 * (1 - d * d) * 0 : 0), CANDLE.z - 4 * a - 13 * s - 22 * d);
    candle.rotation.set(-fall - (t > 14.75 ? d * 1.9 : .12 * s), .3 * a, 0);
    if (t > 15.13) { const r = t - 15.13; candle.position.set(CANDLE.x + 3 + 5 * easeOut(clamp(r / 1.6)), 2.6 + 3 * Math.abs(ringSin(t, 15.13, 3, 4)), 120 - 9 * easeOut(clamp(r / 1.6))); candle.rotation.set(-Math.PI / 2, .3, 2.2 * easeOut(clamp(r / 1.6))); } }
  // fruit bowl: struck on the rim at 15.21, rocks; fruit shivers
  { const k = ring(t, tBowl, 2.6, 2.2) * (t >= tBowl ? 1 : 0); bowlG.rotation.z = .16 * k; bowlG.rotation.x = .05 * ringSin(t, tBowl, 2.6, 2.2); fruit.forEach((f, i) => { f.rotation.z = .5 * k * (i % 2 ? 1 : -1); }); }
  // pepper mill: kicked over by the cat's launch (13.5), lies along z; at 129.15 the ball hands it its last momentum and it rolls away west
  { const a = easeIn(clamp((t - 13.5) / .3), 2), roll = easeOut(clamp((t - 129.15) / 2.2), 2.4) * 9.5, rock = t > 13.8 ? .12 * ring(t, 13.8, 2.4, 2.5) : 0;
    mill.position.set(204 - roll, TOP + 2.9 * a, 205 + 1.5 * rock); mill.rotation.set(a * Math.PI / 2, 0, 0); mill.rotateY(roll / 2.8 + rock); }
  // the candle: jumps out of the rung candlestick, rolls west along the north edge and lies there (a kerb for the very end).
  // At 139.11 the ball's last touch rolls it over the edge; it hits the floor at 140.78.
  { const a = clamp((t - tC) / 1.9), e = easeOut(a, 2.2), lie = smooth(clamp((t - tC) / .45)), push = clamp((t - 139.11) / 1.28), fall = clamp((t - 140.39) / .39), fl = t - 140.78;
    let x = lerp(CANDLE.x, 222, e), y = lerp(CANDLE.y + 26, TOP + 1.05, lie) + 7 * Math.sin(Math.PI * clamp((t - tC) / .45)), z = lerp(CANDLE.z, 157, e) - 3.6 * easeIn(push, 1.6);
    wax.rotation.set(0, lerp(1.2, 0, e), lie * Math.PI / 2); wax.rotateY(-(e * 66 + 3.6 * easeIn(push, 1.6)) / 1.05);
    if (t > 140.39) { z -= 5 * fall; y = TOP + 1.05 - (TOP - .6) * fall * fall; wax.rotation.x = 2.4 * fall; }
    if (fl > 0) { y = 1.05 + 5 * Math.abs(ringSin(t, 140.78, 2.6, 3.2)); z -= 14 * easeOut(clamp(fl / 2), 2.5); x += 6 * easeOut(clamp(fl / 2), 2.5); wax.rotation.x = 0; }
    wax.position.set(x, y, z); }
  // cup: rattle when the cat lands and whenever something heavy happens on the table
  { const k = ring(t, 13.9, 6, 4) * (t >= 13.9 ? 1 : 0) + .5 * ring(t, tB2, 7, 5) + .6 * ring(t, B.T.BOOM, 6, 4) + .4 * ring(t, B.T.PLATES, 7, 4); spoon.rotation.y = .5 + .12 * k; cup.rotation.y = .03 * k; }
  {    // salt shaker: bowled over by the skidding cat (~14.5), slides to the east end and lies on its side near the edge
    const a = smooth(clamp((t - 14.0) / .4)), sl = easeOut(clamp((t - 14.0) / 1.5), 3);
    salt.position.set(lerp(246, 298, sl), TOP + 2.2 * a, lerp(212, 201, sl)); salt.rotation.set(0, 2.2 * sl, -Math.PI / 2 * a); }
  if (t < 118.5) {
    // plate stack: the skidding cat clips it at 14.6. It rocks, and settles into a precarious lean it keeps until 118.77
    const k = t < 14.6 ? 0 : ring(t, 14.6, 2.2, .75), kq = t < 14.6 ? 0 : ringSin(t, 14.6, 2.2, .75), lean = ramp(t, 14.6, 16.5), late = .12 * ring(t, 61.6, 1.2, .5) + .1 * ring(t, 107.6, 1, .25);
    plates.forEach((g, i) => { const h = i / 9, sway = (k + late) * h * h; g.position.set(PLATES_AT.x - 1.5 * lean * h * h + 1.6 * sway * i * .35, TOP + i * 1.25 + (t >= 14.6 ? .25 * Math.abs(kq) * h : 0), PLATES_AT.z + 2.4 * lean * h * h + 1.2 * kq * h * i * .3); g.rotation.set(.05 * lean * h + .1 * kq * h, i * .7, .035 * lean * h + .14 * sway); });
  }
}

// ---- ball ----
function ball(t) {
  const p = path(t), o = { p };
  let sq = 0, n = null; for (const [th, amt, nn] of HITS) { const s = hitSquash(t, th, amt, .025, .1); if (s > sq) { sq = s; n = nn; } }
  const rolling = (t >= tL4 && t < tBat) || t < T0;
  if (sq > 0) { o.sq = sq; o.axis = n; }
  else { const v = path(t + .004).sub(path(t - .004)).multiplyScalar(125), sp = v.length(); if (!rolling && sp > 250) { o.sq = -clamp((sp - 250) / 4200, 0, .2); o.axis = v.normalize(); } }
  if (t < tC) { o.n = UP; o.slip = .55; }               // skidding skim off the paw: mostly sliding, picking up roll
  else if (rolling) { o.n = UP; }
  if (Math.abs(t - tBat) < .03) { o.sq = .3 * (1 - Math.abs(t - tBat) / .03); o.axis = V(1, .25, .2).normalize(); }   // the second bat compresses it
  if (t >= tBat && t < tBat + .01) o.w = V(-6, 0, -34);  // topspin from the bat
  return o;
}

// ---- camera ----
const mix = (a, b, u) => a.clone().lerp(b, u);
function camera(t, ctx) {
  const b = path(t);
  if (t < tB1) {            // A: at the east end, low: the ball comes straight at us and rings the candlestick; the cat explodes toward camera behind it
    const u = ramp(t, T0, tB1); return { shot: 's02A', pos: V(316 - 6 * u, 84 + 3 * u, 147 - 3 * u), look: mix(V(262, 82, 176), mix(b, V(250, 84, 182), .55), .6).add(V(0, .5 * Math.max(0, b.y - 88), 0)), fov: 46 - 4 * u, near: 1 };
  }
  if (t < tBowl) {          // B: from the north side between the chairs, panning west with the bounces; the cat skids east in the background
    const u = ramp(t, tB1, tBowl); return { shot: 's02B', pos: V(lerp(232, 196, u), 87, 128), look: V(b.x + 8, lerp(b.y, 84, .5), lerp(b.z, 196, .32)), fov: 40, near: 1 };
  }
  if (t < tL1 + .02) {      // C: the pop. From the ceiling looking down: the ball climbs straight at the lens while, far below it, the cat skids to the east brink
    const u = (t - tBowl) / (tL1 - tBowl), e = smooth(u); return { shot: 's02C', pos: V(lerp(166, 190, e), 263, lerp(146, 152, e)), look: V(lerp(b.x, 232, .3), lerp(b.y, 76, .3), lerp(b.z, 192, .3)), up: V(0, 0, -1), fov: lerp(58, 50, e), near: 1, roll: .12 * (u - .5) };
  }
  if (t < tBat + .02) {     // D: table level at the north-east corner, long-ish lens: the ball comes to us along the north lane, past the crouched cat, to the brink
    const u = ramp(t, tL1, tEdge), w = ramp(t, 18.6, 19.3); return { shot: 's02D', pos: V(lerp(322, 318, u), lerp(82.5, 81.2, u), lerp(141, 150, u) - 3 * w), look: V(lerp(b.x, 270, .35 - .2 * u), lerp(b.y, 83, .5), lerp(b.z, 186, .3 - .12 * u)), fov: lerp(33, 27, u), near: 1 };
  }
  // E: from inside the kitchen, across the counter, through the hatch: the ball flies at us and lands in the foreground
  const u = ramp(t, tBat, T1); return { shot: 's02E', pos: V(452 + 5 * u, 100, 222 - 3 * u), look: V(lerp(b.x, 340, .4 * (1 - u)), lerp(b.y, 95, .4), lerp(b.z, 192, .3)), fov: 36, near: 1 };
}
function lighting(t) {
  return { exposure: 1.18, sun: 7.5, hemi: 1.5, shadowSize: 200, points: [{ pos: V(210, 170, 200), i: 2.2, color: 0xffd9a0 }], vignette: .36 };
}
export default { id: 's02-table', t0: T0, t1: T1, build, update, ball, camera, lighting };

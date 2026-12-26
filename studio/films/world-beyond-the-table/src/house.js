// The house shell: floors, walls with real openings (sunlight passes through them), ceilings, the helical staircase,
// windows, and the shared furniture every sequence relies on (dining table, kitchen peninsula, clock, console, fan).
// Sequence-specific props are added by the sequences themselves. Shared handles are published on ctx.shared.
import { THREE, V, TAU, box, uvBox, cyl, rod, lathe, tube, group, rbox, torus, ball as sph, rng } from './lib.js';
import B from './bible.js';

export function buildHouse(ctx) {
  const { scene, M } = ctx, S = ctx.shared, H = group(scene);
  const TH = 12; // wall thickness

  // wall along an axis with rectangular openings. axis 'x': wall runs along x at z=c. axis 'z': runs along z at x=c.
  function wall(axis, c, a0, a1, y0, y1, m, openings = [], base = M.walnutDark) {
    const cuts = openings.slice().sort((p, q) => p.a0 - q.a0); let a = a0; const segs = [];
    for (const o of cuts) { if (o.a0 > a) segs.push([a, o.a0, y0, y1]); if (o.y0 > y0) segs.push([o.a0, o.a1, y0, o.y0]); if (o.y1 < y1) segs.push([o.a0, o.a1, o.y1, y1]); a = o.a1; }
    if (a < a1) segs.push([a, a1, y0, y1]);
    for (const [s0, s1, b0, b1] of segs) {
      const w = s1 - s0, h = b1 - b0, mid = (s0 + s1) / 2, my = (b0 + b1) / 2;
      if (axis === 'x') uvBox(H, m, mid, my, c, w, h, TH, 70); else uvBox(H, m, c, my, mid, TH, h, w, 70);
      if (base && b0 === y0) { if (axis === 'x') box(H, base, mid, y0 + 6, c, w, 12, TH + 3); else box(H, base, c, y0 + 6, mid, TH + 3, 12, w); }
    }
    for (const o of cuts) frame(axis, c, o);
  }
  // trim around an opening; windows get mullions and a glowing sky card outside
  function frame(axis, c, o) {
    const t = 5, d = TH + 5, m = o.trim || M.walnut, w = o.a1 - o.a0, h = o.y1 - o.y0, mid = (o.a0 + o.a1) / 2, my = (o.y0 + o.y1) / 2;
    const bx = (a, y, ww, hh, dd = d, mm = m) => axis === 'x' ? box(H, mm, a, y, c, ww, hh, dd) : box(H, mm, c, y, a, dd, hh, ww);
    bx(o.a0 - t / 2, my, t, h + 2 * t); bx(o.a1 + t / 2, my, t, h + 2 * t); bx(mid, o.y1 + t / 2, w + 2 * t, t); if (o.y0 > -400 && o.sill !== false) bx(mid, o.y0 - t / 2, w + 2 * t + 6, t, d + 8);
    if (o.window) {
      const n = o.mull || 2; for (let i = 1; i < n; i++) bx(o.a0 + w * i / n, my, 2.5, h, 4); bx(mid, my + h * .12, w, 2.5, 4);
      const out = o.out || 1, sky = new THREE.Mesh(new THREE.PlaneGeometry(w * 3, h * 2.4), o.sky || M.sky); // bright card outside
      if (axis === 'x') { sky.position.set(mid, my + 20, c + out * 60); sky.rotation.y = out > 0 ? Math.PI : 0; } else { sky.position.set(c + out * 60, my + 20, mid); sky.rotation.y = out > 0 ? -Math.PI / 2 : Math.PI / 2; }
      H.add(sky);
    }
  }

  // ================= UPPER LEVEL =================
  const C = B.UP.ceil;
  uvBox(H, M.floorUp, 385, -10, 280, 790, 20, 560, 420);                 // dining + kitchen + hall slab x[-10,780]
  uvBox(H, M.tile, 600, 0.2, 200, 360, .6, 400, 80).castShadow = false;  // kitchen tile
  uvBox(H, M.floorUp, -55, -10, 440, 110, 20, 80, 420);                   // stair-top landing slab x[-110,0] z[400,480]
  S.runner = uvBox(H, M.carpetTeal, 390, .5, 480, 700, 1, 70, 40); S.runner.castShadow = false;   // hall runner, top y=1
  for (const x of [41, 739]) box(H, M.carpetOchre, x, .5, 480, 3, 1, 70).castShadow = false;
  uvBox(H, M.ceiling, 230, C + 6, 320, 1110, 12, 660, 200);              // ceiling over everything (incl. shaft)
  // exterior + interior walls
  wall('x', -TH / 2, 0, 780, 0, C, M.wallDining, [{ a0: 520, a1: 680, y0: 110, y1: 220, window: true, out: -1, mull: 3 }]);                 // north
  wall('z', -TH / 2, 0, 400, 0, C, M.wallDining, [{ a0: 50, a1: 160, y0: 60, y1: 240, window: true, out: -1 }, { a0: 240, a1: 350, y0: 60, y1: 240, window: true, out: -1 }]); // west (sun side)
  wall('z', 780 + TH / 2, 0, 560, 0, C, M.wallKitchen, []);                                                                                 // east
  wall('z', 420, 0, 400, 0, C, M.wallKitchen, [{ a0: B.HATCH.z0, a1: B.HATCH.z1, y0: B.HATCH.y0, y1: B.HATCH.y1, sill: false }]);            // dining | kitchen, with hatch
  wall('x', 400, 0, 780, 0, C, M.wallHall, [{ a0: B.ARCH.x0, a1: B.ARCH.x1, y0: 0, y1: 215 }, { a0: B.KDOOR.x0, a1: B.KDOOR.x1, y0: 0, y1: 205 }]); // rooms | hall
  wall('x', 560 + TH / 2, 0, 780, 0, C, M.wallHall, []);                                                                                    // hall south
  // stair shaft (x[-320,0] z[320,640]) from the den ceiling up
  const SY = B.DEN.ceil;
  wall('z', -320 - TH / 2, 320, 640, SY, C, M.wallShaft, [{ a0: 420, a1: 540, y0: 30, y1: 250, window: true, out: -1, mull: 3 }], null);
  wall('x', 320 - TH / 2, -320, 0, SY, C, M.wallShaft, [], null); wall('x', 640 + TH / 2, -320, 0, SY, C, M.wallShaft, [], null);
  wall('z', 0, 320, 400, SY, C, M.wallShaft, [], null); wall('z', 0, 560, 640, SY, C, M.wallShaft, [], null);
  box(H, M.walnutDark, 0, -75, 480, TH, 150 - 20 + 20, 160);            // fascia under the hall edge (y -150..0)
  // gallery balustrade along x=0, z[482,558] (the open side south of the landing)
  for (let z = 486; z <= 556; z += 10) rod(H, M.brassDull, V(-2, 0, z), V(-2, 88, z), .9);
  rod(H, M.walnut, V(-2, 90, 482), V(-2, 90, 560), 2.6);
  // balustrade + toe board along the landing's west edge (x=-110, z 400..474): beyond it is the open well
  for (let z = 406; z <= 470; z += 10) rod(H, M.brassDull, V(-108, 0, z), V(-108, 88, z), .9);
  rod(H, M.walnut, V(-108, 90, 400), V(-108, 90, 476), 2.6); box(H, M.walnutDark, -108, 3, 437, 3, 6, 74);

  // dining table (walnut), 4 chairs
  const Tb = B.TABLE, tg = group(H, Tb.cx, 0, Tb.cz); S.table = tg;
  uvBox(tg, M.walnut, 0, Tb.top - 2.5, 0, Tb.w, 5, Tb.d, 90); box(tg, M.walnutDark, 0, Tb.top - 9, 0, Tb.w - 16, 8, Tb.d - 16);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lx = sx * (Tb.w / 2 - 9), lz = sz * (Tb.d / 2 - 9); lathe(tg, M.walnut, [[3, 0], [3.4, 2], [2.6, 8], [3.6, 30], [4.4, 52], [3.2, 60], [4.2, 66], [4.2, Tb.top - 13]], lx, 0, lz, 16); }
  function chair(x, z, rot) {
    const g = group(H, x, 0, z); g.rotation.y = rot; rbox(g, M.fabricGreen, 0, 46, 0, 44, 7, 42, 3); box(g, M.walnut, 0, 41, 0, 42, 4, 40);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rod(g, M.walnut, V(sx * 18, 0, sz * 17), V(sx * 18, 41, sz * 17), 1.8);
    for (const sx of [-1, 1]) rod(g, M.walnut, V(sx * 18, 41, -18), V(sx * 19, 98, -22), 1.7);
    for (let k = 0; k < 3; k++) box(g, M.walnut, 0, 66 + k * 13, -20 - k * 1.4, 38, 6, 2); return g;
  }
  S.chairs = [chair(170, 128, 0), chair(250, 128, 0), chair(170, 272, Math.PI), chair(250, 272, Math.PI)];
  // pendant lamp over the table
  rod(H, M.iron, V(Tb.cx, C, Tb.cz), V(Tb.cx, 188, Tb.cz), .5); lathe(H, M.brass, [[2, 14], [5, 12], [19, 0], [18.4, 0], [4.6, 11]], Tb.cx, 174, Tb.cz); sph(H, M.glow, Tb.cx, 178, Tb.cz, 3.4).castShadow = false;
  // sideboard on the dining north wall + a rug under the table
  box(H, M.walnut, 210, 42, 22, 170, 80, 40); box(H, M.walnutDark, 210, 84, 22, 176, 4, 44); for (const x of [-40, 40]) sph(H, M.brass, 210 + x, 50, 43, 1.6);
  uvBox(H, M.carpetNavy, 210, .6, 200, 300, 1.2, 220, 40).castShadow = false;

  // kitchen: peninsula counter from the hatch sill east to x=640 (butcher block top), with a drawer stack on its east end
  const K = B.COUNTER, D = B.DRAWER;
  uvBox(H, M.honey, (K.x0 + K.x1) / 2, K.top - 2, (K.z0 + K.z1) / 2, K.x1 - K.x0, 4, K.z1 - K.z0, 70);          // top (y 86..90)
  uvBox(H, M.honey, 420, K.top - 2, 200, 30, 4, 140, 70);                                                       // hatch sill (wider), top y=90
  box(H, M.paintSage, (432 + K.x1) / 2, 43, 200, K.x1 - 432, 86, K.z1 - K.z0 - 6);                               // carcass
  // east-end drawer stack: top drawer closed, 2nd drawer OPEN (pulled out to x=692), 3rd closed
  box(H, M.paintCream, K.x1 + .8, 75, 200, 1.6, 16, 58); sph(H, M.brass, K.x1 + 2.6, 75, 200, 1.5);
  box(H, M.paintCream, K.x1 + .8, 24, 200, 1.6, 40, 58); sph(H, M.brass, K.x1 + 2.6, 30, 200, 1.5);
  const dg = group(H, 0, 0, 0); S.drawer = dg;   // open drawer (move dg.position.x to slide it; x=0 is the open pose)
  box(dg, M.oak, (D.x0 - 30 + D.x1) / 2, D.bottom - 1, 200, D.x1 - D.x0 + 30, 2, 54);                            // bottom (top face y=48)
  box(dg, M.oak, (D.x0 - 30 + D.x1) / 2, (D.bottom + D.rim) / 2, D.z0 + 1, D.x1 - D.x0 + 30, D.rim - D.bottom, 2);
  box(dg, M.oak, (D.x0 - 30 + D.x1) / 2, (D.bottom + D.rim) / 2, D.z1 - 1, D.x1 - D.x0 + 30, D.rim - D.bottom, 2);
  box(dg, M.paintCream, D.x1 + .8, 56, 200, 1.6, 20, 58); sph(dg, M.brass, D.x1 + 2.6, 56, 200, 1.5);            // drawer front
  // wall cabinets + fridge + stove along the kitchen north / east walls
  box(H, M.paintSage, 600, 43, 28, 348, 86, 50); uvBox(H, M.honey, 600, 88, 29, 352, 4, 54, 70); box(H, M.paintSage, 470, 190, 18, 90, 70, 32); box(H, M.paintSage, 730, 190, 18, 90, 70, 32);
  rbox(H, M.paintCream, 748, 92, 330, 56, 184, 60, 4); box(H, M.steel, 718.5, 110, 312, 1.5, 60, 2.5);          // fridge
  for (let i = 0; i < 6; i++) cyl(H, M.brassDull, 448 + i * 9, 100 + (i % 3) * 3, 20, 2.6, 16 + (i % 3) * 6);     // jars
  // kitchen pendant over the counter
  rod(H, M.iron, V(560, C, 200), V(560, 196, 200), .5); lathe(H, M.paintMustard, [[2, 12], [6, 10], [16, 0], [15.4, 0], [5.6, 9]], 560, 184, 200); sph(H, M.glow, 560, 187, 200, 3).castShadow = false;

  // hall: grandfather clock (pendulum handle published), console table, wall sconces
  const cg = group(H, B.CLOCK.x, 0, B.CLOCK.z); S.clock = { root: cg };
  box(cg, M.walnutDark, 0, 14, 0, 46, 28, 26); box(cg, M.walnut, 0, 100, 2, 34, 146, 20); box(cg, M.walnutDark, 0, 196, 0, 48, 50, 26); box(cg, M.walnutDark, 0, 224, 0, 54, 6, 30);
  cyl(cg, M.ivory, 0, 198, -13.2, 16, .6).rotation.x = Math.PI / 2; torus(cg, M.brass, 0, 198, -13.6, 16.5, 1, 0);
  S.clock.hourHand = box(group(cg, 0, 198, -14.2), M.ebony, 0, 4.5, 0, 1.4, 9, .4).parent; S.clock.minHand = box(group(cg, 0, 198, -14.4), M.ebony, 0, 6.5, 0, 1, 13, .4).parent;
  box(cg, M.black, 0, 104, -7.6, 24, 110, .6);                                    // dark pendulum cavity
  const pend = group(cg, 0, 158, -9.5); S.clock.pendulum = pend;                  // rotate pend.rotation.z (about z) to swing
  rod(pend, M.brass, V(0, 0, 0), V(0, -84, 0), .6); cyl(pend, M.brass, 0, -88, 0, 7.5, 1.6).rotation.x = Math.PI / 2;
  box(cg, M.glass, 0, 104, -10.6, 26, 112, .4).castShadow = false;
  const con = group(H, B.CONSOLE.x, 0, B.CONSOLE.z); S.console = con; con.rotation.y = Math.PI / 2;
  box(con, M.walnut, 0, B.CONSOLE.top - 2, 0, 34, 4, 90); for (const sz of [-1, 1]) for (const sx of [-1, 1]) rod(con, M.walnut, V(sx * 13, 0, sz * 40), V(sx * 13, B.CONSOLE.top - 4, sz * 40), 1.8); box(con, M.walnutDark, 0, 20, 0, 30, 2.5, 84);
  for (const x of [120, 430, 690]) { lathe(H, M.brass, [[1, 0], [6, 2], [7, 10], [1.5, 12]], x, 176, 553, 16).rotation.x = -.5; sph(H, M.glow, x, 186, 549, 3.2).castShadow = false; }
  for (const [x, w, h] of [[90, 30, 40], [340, 44, 32], [470, 26, 36], [560, 50, 38]]) { box(H, M.walnutDark, x, 150, 558, w, h, 2); box(H, M.paper, x, 150, 557, w - 7, h - 7, 1.4); }

  // ================= HELICAL STAIRCASE + WELL =================
  const St = B.STAIR, dTh = TAU / 16, sg = group(H); S.stairs = sg;
  function sector(th0, th1, r0, r1, thick) { const s = new THREE.Shape(); s.absarc(0, 0, r1, th0, th1, false); s.absarc(0, 0, r0, th1, th0, true); const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 8 }); g.rotateX(Math.PI / 2); return g; } // shape xy -> world x,z ; extrudes downward
  for (let i = 1; i <= 23; i++) { const m = new THREE.Mesh(sector((i - 1) * dTh - .02, i * dTh + .05, St.rIn, St.rOut, 4.5), M.walnut); m.position.set(St.cx, -i * St.rise, St.cz); m.castShadow = m.receiveShadow = true; sg.add(m); }
  const helix = (r, lift, a0, a1, n = 90) => Array.from({ length: n + 1 }, (_, k) => { const th = a0 + (a1 - a0) * k / n; const p = B.stair(th, r); p.y += lift; return p; });
  tube(sg, M.walnutDark, helix(St.rIn + 2, -7, 0, 23 * dTh), 3.2, 160, 8); tube(sg, M.walnutDark, helix(St.rOut - 2, -7, 0, 23 * dTh), 3.2, 160, 8);       // stringers
  // handrails: 92 cm above the tread line. The INNER rail is the ball's track (see B.rail).
  tube(sg, M.brass, helix(St.rIn, 92, 0, 23.4 * dTh, 140), 2.2, 220, 10); tube(sg, M.walnut, helix(St.rOut, 92, 0, 23.4 * dTh, 140), 2.6, 220, 10);
  for (let i = 0; i <= 23; i++) for (const r of [St.rIn, St.rOut]) { const a = B.stair((i + .5) * dTh, r), b = a.clone(); a.y = -Math.ceil(i + .5) * St.rise; b.y += 92; if (i < 23 || r === St.rOut) rod(sg, M.brassDull, a, b, .8); }
  // newel posts at the top (inner one is the pinch post)
  for (const r of [St.rIn, St.rOut]) { const p = B.stair(0, r); lathe(sg, M.walnut, [[4.2, 0], [4.6, 3], [3.2, 8], [3.4, 80], [4.6, 86], [3, 90], [4.4, 95], [0, 99]], p.x, 0, p.z, 16); }
  { const p = B.stair(23.4 * dTh, St.rIn); lathe(sg, M.walnut, [[4.2, 0], [3.2, 8], [3.4, 70], [4.6, 76], [0, 82]], p.x, B.DEN.floor, p.z, 16); }
  // ceiling fan above the well (always turning; spin with S.fan.rotation.y)
  const fan = group(H, B.FAN.x, B.FAN.y, B.FAN.z); S.fan = group(fan); rod(fan, M.brassDull, V(0, 0, 0), V(0, C - B.FAN.y, 0), 1.6); cyl(fan, M.brass, 0, -2, 0, 9, 9);
  for (let k = 0; k < 4; k++) { const arm = group(S.fan); arm.rotation.y = k * TAU / 4; const bl = box(arm, M.walnut, 46, -3, 0, 62, 1.2, 13); bl.rotation.x = .16; box(arm, M.brass, 14, -3, 0, 12, 1, 4); }
  sph(fan, M.glow, 0, -11, 0, 5).castShadow = false;

  // ================= LOWER LEVEL: THE DEN =================
  const Dn = B.DEN, F = Dn.floor;
  // den floor with the open vent hole (x[-96,-40] z[452,508]) cut out as four slabs
  const vt = B.VENT; const slab = (x0, x1, z0, z1) => uvBox(H, M.floorDen, (x0 + x1) / 2, F - 10, (z0 + z1) / 2, x1 - x0, 20, z1 - z0, 520);
  slab(Dn.x0, vt.x0, Dn.z0, Dn.z1); slab(vt.x1, Dn.x1, Dn.z0, Dn.z1); slab(vt.x0, vt.x1, Dn.z0, vt.z0); slab(vt.x0, vt.x1, vt.z1, Dn.z1);
  box(H, M.black, (vt.x0 + vt.x1) / 2, F - 80, (vt.z0 + vt.z1) / 2, 60, 2, 60); for (const [x, z, w, d] of [[vt.x0 - 1, 480, 2, 60], [vt.x1 + 1, 480, 2, 60], [-68, vt.z0 - 1, 56, 2], [-68, vt.z1 + 1, 56, 2]]) box(H, M.iron, x, F - 40, z, w, 80, d); // duct
  for (const [x, z, w, d] of [[vt.x0 - 1.5, 480, 3, 62], [vt.x1 + 1.5, 480, 3, 62], [-68, vt.z0 - 1.5, 62, 3], [-68, vt.z1 + 1.5, 62, 3]]) box(H, M.brassDull, x, F + .2, z, w, .8, d);   // brass rim
  wall('x', Dn.z0 - TH / 2, Dn.x0, Dn.x1, F, Dn.ceil, M.wallDen, []); wall('x', Dn.z1 + TH / 2, Dn.x0, Dn.x1, F, Dn.ceil, M.wallDen, []);
  wall('z', Dn.x0 - TH / 2, Dn.z0, Dn.z1, F, Dn.ceil, M.wallDen, [{ a0: 320, a1: 420, y0: -270, y1: -185, window: true, out: -1, sky: ctx.M.skyCool }, { a0: 540, a1: 640, y0: -270, y1: -185, window: true, out: -1, sky: ctx.M.skyCool }]);
  wall('z', Dn.x1 + TH / 2, Dn.z0, Dn.z1, F, Dn.ceil, M.wallDen, []);
  // den ceiling around the shaft opening
  const cs = (x0, x1, z0, z1) => uvBox(H, M.ceiling, (x0 + x1) / 2, Dn.ceil + 6, (z0 + z1) / 2, x1 - x0, 12, z1 - z0, 200);
  cs(Dn.x0, -320, Dn.z0, Dn.z1); cs(-320, 0, Dn.z0, 320); cs(-320, 0, 640, Dn.z1);
  for (let x = -860; x < -330; x += 88) box(H, M.walnutDark, x, Dn.ceil - 6, 480, 10, 12, 480);                   // ceiling beams

  // ================= DINING ROOM DRESSING (walls and corners only: the table top belongs to the sequences) =================
  // wainscot + chair rail on the west and north walls, crown moulding, heavy curtains, pictures, a plant, a floor clock shelf
  for (const [ax, c, a0, a1] of [['z', 3, 0, 400], ['x', 3, 0, 420]]) { const len = a1 - a0, mid = (a0 + a1) / 2; if (ax === 'x') { box(H, M.paintInk, mid, 38, c, len, 64, 2.5); box(H, M.walnutDark, mid, 71, c + .6, len, 4, 4); box(H, M.walnutDark, mid, C - 5, c + 1, len, 10, 6); for (let k = 0; k < 7; k++) box(H, M.paintTeal, a0 + (k + .5) * len / 7, 38, c + 1.4, len / 7 - 12, 46, 1); }
    else { box(H, M.walnutDark, c + 1, C - 5, mid, 6, 10, len); for (const [z0, z1] of [[0, 46], [164, 236], [354, 400]]) { box(H, M.paintInk, c, 38, (z0 + z1) / 2, 2.5, 64, z1 - z0); box(H, M.walnutDark, c + .6, 71, (z0 + z1) / 2, 4, 4, z1 - z0); } } }
  // curtains: heavy folds each side of both west windows (lathe-free: scalloped boxes), brass rods
  const curtain = (zc, side) => { for (let k = 0; k < 5; k++) { const z = zc + side * (2 + k * 3.6), b = box(H, M.fabricPlum, 6 + (k % 2) * 2.2, 142, z, 3.4, 206, 4.4); b.rotation.y = (k % 2 ? .5 : -.5); } };
  for (const [z0, z1] of [[50, 160], [240, 350]]) { curtain(z0 - 4, -1); curtain(z1 + 4, 1); rod(H, M.brass, V(7, 247, z0 - 26), V(7, 247, z1 + 26), 1); for (const z of [z0 - 27, z1 + 27]) sph(H, M.brass, 7, 247, z, 2.2); }
  // framed pictures on the north wall above the sideboard, candlesticks + a soup tureen on the sideboard
  for (const [x, y, w, h] of [[150, 150, 34, 44], [200, 158, 26, 26], [246, 148, 40, 30], [330, 150, 30, 40]]) { box(H, M.brassDull, x, y, 3, w, h, 2); box(H, [M.paintSage, M.paper, M.paintNavy, M.paintMustard][Math.round(x) % 4], x, y, 4, w - 6, h - 6, 1); }
  lathe(H, M.ceramic, [[0, 0], [7, 0], [8, 2], [13, 8], [12, 15], [6, 18], [2, 22], [0, 22]], 250, 86, 22, 28); for (const x of [150, 172]) { lathe(H, M.brass, [[0, 0], [4, 0], [1, 2], [1.2, 16], [2.2, 17], [0, 17]], x, 86, 24, 16); cyl(H, M.ivory, x, 109, 24, .9, 12); }
  // a big potted plant in the north-west corner and one by the arch
  const plant = (x, z, s = 1) => { lathe(H, M.terracotta, [[0, 0], [9, 0], [12, 20], [13, 22], [11, 22], [0, 21]], x, 0, z, 20).scale.setScalar(s); for (let k = 0; k < 9; k++) { const a = k * 2.4, len = (34 + (k * 13) % 22) * s, g = group(H, x, 22 * s, z); g.rotation.set(0, a, .45 + (k % 3) * .22); const leaf = sph(g, M.leaf, 0, len / 2, 0, 4.5 * s, len / (9 * s), .25); leaf.castShadow = true; rod(g, M.leaf, V(0, 0, 0), V(0, len * .6, 0), .5 * s); } };
  plant(30, 28, 1.25); plant(388, 372, .9);
  // sunlight shafts: additive volumes from each west window along the sun direction (depth-tested, so walls and floor cut them)
  { const dir = V(1, -.42, .34), L = 520, shaftM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc37a).multiplyScalar(.03), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    for (const [z0, z1] of [[52, 104], [106, 158], [242, 294], [296, 348]]) for (const [y0, y1] of [[62, 148], [152, 238]]) { const g = new THREE.BufferGeometry(), a = [[2, y0, z0], [2, y1, z0], [2, y1, z1], [2, y0, z1]], Lz = Math.min(L, (396 - z1) / dir.z), bq = a.map(p => [p[0] + dir.x * Lz, p[1] + dir.y * Lz, p[2] + dir.z * Lz])   /* stop at the dining room's south wall: no sunbeams inside the hall */, v = [...a, ...bq].flat(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]); const m = new THREE.Mesh(g, shaftM); m.renderOrder = 5; H.add(m); }
    S.shaftMaterial = shaftM; }
  // kitchen: open shelf with crockery, a window sill herb pot, hanging pans; hall: coat pegs
  box(H, M.honey, 600, 150, 12, 150, 3, 22); for (let i = 0; i < 7; i++) lathe(H, i % 2 ? M.ceramicBlue : M.ceramic, [[0, 0], [3, 0], [5, 6], [4.6, 6], [2.8, .8], [0, .8]], 540 + i * 19, 151.5, 13, 16);
  for (let i = 0; i < 3; i++) { const x = 700 + i * 22; rod(H, M.iron, V(x, 176, 8), V(x, 150, 8), .5); cyl(H, M.iron, x, 138 - i * 2, 9, 9 + i * 1.5, 2).rotation.x = Math.PI / 2; }

  // ================= ATMOSPHERE: dust motes in the sun (dining) =================
  const r = rng(77), n = 220, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = 10 + r() * 400; pos[i * 3 + 1] = 118 + r() * 130; pos[i * 3 + 2] = 30 + r() * 340; }
  const dg2 = new THREE.BufferGeometry(); dg2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); S.dustBase = pos.slice();
  S.dust = new THREE.Points(dg2, new THREE.PointsMaterial({ color: new THREE.Color(0xffe6b8).multiplyScalar(1.6), size: .9, sizeAttenuation: true, transparent: true, opacity: .14, depthWrite: false })); H.add(S.dust);
  return H;
}

// ambient life that runs through the whole film regardless of sequence: fan, clock pendulum + hands, dust drift
export function updateHouse(t, ctx) {
  const S = ctx.shared, film = t; t = B.tau(t); S.fan.rotation.y = -9 * (t - 115.91);   // a blade points east at the fan hit (115.91)
  if (!S.clock.override) S.clock.pendulum.rotation.z = .16 * Math.sin((t - B.BEAT0) * Math.PI / (B.BEAT * 2.5)); // sequences may set S.clock.override=true and drive it
  S.clock.minHand.rotation.z = -(.62 + film / 3600) * TAU; S.clock.hourHand.rotation.z = -(4.9 / 12) * TAU;
  const p = S.dust.geometry.attributes.position, b = S.dustBase; for (let i = 0; i < p.count; i++) { p.array[i * 3] = b[i * 3] + 6 * Math.sin(t * .11 + i); p.array[i * 3 + 1] = b[i * 3 + 1] + 5 * Math.sin(t * .07 + i * 1.7); p.array[i * 3 + 2] = b[i * 3 + 2] + 6 * Math.cos(t * .09 + i * .6); } p.needsUpdate = true;
}

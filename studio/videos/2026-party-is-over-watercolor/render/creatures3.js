// ---------- third pass: new deep-sea cast + the home that calls you back ----------
const WARM = [255, 196, 120], AMBER = [255, 170, 90], HONEY = [255, 214, 150];

// ======================= DUMBO OCTOPUS (ear fins flapping) =======================
function dumbo(o) {
  const { x, y, s, t, a = 1, hue = 18, seed = 0, flap = 1, tilt = 0 } = o; if (a <= .003) return;
  const ph = t * 2.6 + seed, f = Math.sin(ph) * flap, pul = .5 + .5 * Math.sin(ph - .8);
  push(x, y, tilt + Math.sin(t * .6 + seed) * .12, s, a);
  for (const k of [-1, 1]) {
    push(k * .36, -.4, k * (.45 + f * .6), 1, 1);
    const e = new Path2D(); e.ellipse(k * .3, 0, .32, .16, 0, 0, TAU);
    wash(e, hsla(hue + 10, 70, 62, 1), 1, .01, hsla(hue, 60, 30, 1), 1.5 / s);
    skin(e, [k * .3 - .32, -.17, k * .3 + .32, .17], { t, seed: seed + k, dots: 7, dotR: .03, dotCol: hsl2rgb(hue + 180, 90, 75), stip: 24, dotR: .025, bands: 2, bandCol: hsla(hue + 40, 90, 80, 1), bandA: .18 });
    edot(k * .58, 0, .04, hsl2rgb(hue + 160, 90, 75), .85);
    pop();
  }
  const sk = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16, an = PI * .04 + u * PI * .92; const r = .55 + .14 * pul + (i % 2 ? -.09 : .05); sk.push([-Math.cos(an) * r * 1.08, .02 + Math.sin(an) * r * (.7 + .25 * pul)]); }
  const web = smoothPath([[-.5, -.05], ...sk, [.5, -.05]], true);
  wash(web, hsla(hue, 60, 46, 1), 1, .01, hsla(hue, 60, 24, 1), 1.5 / s);
  skin(web, [-.65, -.1, .65, .95], { t, seed, bands: 3, bandCol: hsla(hue + 30, 80, 70, 1), bandA: .16, dots: 14, dotR: .025, dotCol: hsl2rgb(hue + 40, 95, 72), stip: 40 });
  sk.forEach((p, i) => i % 2 === 0 && edot(p[0], p[1], .035, hsl2rgb(hue + 150 + i * 5, 90, 75), .8 * (.5 + .5 * Math.sin(t * 2 + i))));
  const m = smoothPath([[-.5, 0], [-.48, -.42], [-.25, -.7], [0, -.77], [.25, -.7], [.48, -.42], [.5, 0], [0, .08]], true);
  const g = L.createRadialGradient(-.12, -.45, .05, 0, -.3, .7); g.addColorStop(0, hsla(hue + 15, 80, 76, 1)); g.addColorStop(1, hsla(hue, 65, 50, 1));
  wash(m, g, 1, .01, hsla(hue, 60, 25, 1), 2 / s);
  skin(m, [-.5, -.78, .5, .08], { t, seed: seed + 3, rings: 8, ringR: .05, ringCol: hsla(hue + 50, 90, 88, 1), hue: hue + 20, stip: 50, dotR: .02, sc: .085, scCol: hsla(hue, 60, 30, 1), scA: .28, iri: .4 });
  for (const k of [-1, 1]) { dot(L, k * .2, -.2, .1, '#fff8ee', 1); dot(L, k * .2 + .015, -.18, .06, '#140810', 1); glow(k * .2 - .02, -.22, .025, [255, 255, 255], .9); }
  pop();
}

// ======================= CHAMBERED NAUTILUS (a living spiral) =======================
function nautilus(o) {
  const { x, y, s, t, a = 1, dir = 1, seed = 0, star = 0, rot = 0 } = o; if (a <= .003) return;
  push(x, y, rot + Math.sin(t * .5 + seed) * .08, s * dir, a, s);
  const b = .17, P = th => { const r = Math.exp(b * th); return [Math.cos(th) * r, Math.sin(th) * r]; };
  const out = []; for (let i = 0; i <= 60; i++) out.push(P(-TAU + i / 60 * TAU));
  const shell = smoothPath(out, true);
  const spir = []; for (let i = 0; i <= 120; i++) { const th = -TAU * 3 + i / 120 * TAU * 3; spir.push(P(th)); }
  if (star > .01) {
    eline(spir, [220, 210, 255], .35 * star, .012);
    spir.forEach((p, i) => i % 4 === 0 && glow(p[0], p[1], .035, [255, 240, 220], star * (.6 + .4 * Math.sin(t * 1.3 + i))));
    for (let k = 0; k < 14; k++) { const th = -TAU + k / 14 * TAU, p = P(th), q = P(th - TAU); eline([q, [(p[0] + q[0]) / 2 + .05, (p[1] + q[1]) / 2], p], [190, 170, 255], .22 * star, .008); }
    pop(); return;
  }
  // tentacles from the aperture, drifting forward
  for (let i = 0; i < 26; i++) {
    const bx = lerp(.38, .95, i / 25), pts = [];
    for (let k = 0; k <= 10; k++) { const v = k / 10; pts.push([bx + v * .25 + Math.sin(t * 1.6 + i + v * 4) * .06 * v, .05 + v * (.35 + .25 * hash1(i)) ]); }
    lline(pts, '#e8c8a8', .7, .025);
    edot(pts[10][0], pts[10][1], .015, [255, 220, 180], .5);
  }
  // hood
  wash(smoothPath([[.33, -.05], [.7, -.22], [1.05, -.05], [.98, .2], [.4, .2]], true), '#8a5a44', 1, .01, '#3a1a10', 1.5 / s);
  skin(smoothPath([[.33, -.05], [.7, -.22], [1.05, -.05], [.98, .2], [.4, .2]], true), [.3, -.25, 1.05, .2], { t, seed, stip: 40, dotR: .02, rings: 3, ringR: .04, ringCol: 'rgb(255,230,200)', hue: 30 });
  const g = L.createRadialGradient(-.2, -.3, .05, 0, 0, 1.1); g.addColorStop(0, '#fbf2e2'); g.addColorStop(1, '#d9c2a2');
  wash(shell, g, 1, .012, '#5a3a24', 2 / s);
  L.save(); E.save(); L.clip(shell); E.clip(shell);
  // tiger stripes: wavy radial flames on the outer whorl
  for (let k = 0; k < 16; k++) {
    const th = -TAU * .55 + k / 16 * TAU * .55, pts = [];
    for (let i = 0; i <= 10; i++) { const v = i / 10; const r = Math.exp(b * th) * (1 - v * .5); const ww = Math.sin(v * 6 + k + t * .4) * .05; pts.push([Math.cos(th + ww) * r, Math.sin(th + ww) * r]); }
    lline(pts, '#b8552e', .6, .06 * (1 - k / 22));
  }
  // septa (chamber walls) seen through, glowing faintly
  for (let k = 0; k < 18; k++) { const th = -TAU * 2 + k / 18 * TAU * 1.6, p = P(th), q = P(th - TAU); eline([q, [(p[0] + q[0]) / 2 + .04, (p[1] + q[1]) / 2 - .03], p], [255, 210, 160], .12, .01); }
  L.restore(); E.restore();
  skin(shell, [-1, -1, 1, 1], { t, seed: seed + 5, stip: 120, dotR: .015, stipCol: 'rgb(90,50,20)', iri: .8, hue: 25, rings: 6, ringR: .05, ringCol: 'rgb(255,240,220)', dots: 14, dotR: .02, dotCol: [255, 200, 140] });
  glow(0, 0, 1.6, [255, 200, 150], .16);
  for (let i = 0; i < 6; i++) { const q = (t * .6 + i / 6 + seed) % 1; dot(L, 1.0 + q * .9, .15 + Math.sin(q * 7 + i) * .1, .02 + q * .04, 'rgb(220,240,255)', .5 * (1 - q)); }
  // the spiral itself, painted and lit
  lline(spir, '#6a3a22', .5, .018);
  eline(spir, [255, 200, 150], .18, .012);
  // siphuncle lights travelling inward along the spiral
  for (let i = 0; i < 30; i++) { const th = -TAU * 2.2 + i / 30 * TAU * 2, p = P(th), r = Math.exp(b * th) * .55; const w = Math.max(0, Math.sin(i * .6 - t * 2.4)); edot(Math.cos(th) * r * 1.6, Math.sin(th) * r * 1.6, .018, [255, 190, 120], .3 + .7 * w); }
  dot(L, .5, -.08, .06, '#1a0a06', 1); glow(.49, -.1, .02, [255, 255, 255], .9);
  pop();
}

// ======================= PYROSOME (a tube of light, waves running along it) =======================
function pyrosome(o) {
  const { x, y, len, ang = 0, t, a = 1, hue = 175, seed = 0 } = o; if (a <= .003) return;
  push(x, y, ang + Math.sin(t * .2 + seed) * .08, len, a);
  const wid = u => .16 * Math.sin(PI * Math.min(1, u * 1.3 + .08)) * (1 - u * .35) + .01;
  const top = [], bot = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, bend = Math.sin(t * .4 + u * 3 + seed) * .03 * u; top.push([u - .5, bend - wid(u)]); bot.push([u - .5, bend + wid(u)]); }
  const body = smoothPath([...top, ...bot.reverse()], true);
  const g = L.createLinearGradient(0, -.2, 0, .2); g.addColorStop(0, hsla(hue, 40, 70, .35)); g.addColorStop(.5, hsla(hue, 50, 85, .18)); g.addColorStop(1, hsla(hue, 40, 60, .35));
  wash(body, g, 1, .004, hsla(hue, 40, 40, .6), 1.5 / len);
  for (let r = 0; r < 26; r++) for (let c = 0; c < 9; c++) {
    const u = (r + .5 * (c % 2)) / 26, phi = c / 9 * PI + .17; const v = Math.cos(phi);
    const bend = Math.sin(t * .4 + u * 3 + seed) * .03 * u;
    const px = u - .5, py = bend + v * wid(u) * .92;
    const vis = Math.sin(phi); const wave = Math.max(0, Math.sin(u * 9 - t * 2.2 + seed)) ** 2;
    dot(L, px, py, .007 * vis + .002, hsla(hue, 50, 30, 1), .25);
    edot(px, py, .006 * vis + .002, hsl2rgb(hue + wave * 40 - 20, 90, 70), (.15 + .85 * wave) * (.4 + .6 * vis));
  }
  glow(.45, 0, .06, hsl2rgb(hue, 90, 70), .5);
  pop();
}

// ======================= GULPER EEL (a mouth with a tail) =======================
function gulper(o) {
  const { x, y, s, t, a = 1, dir = 1, gape = .5, seed = 0 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .5 + seed) * .08, s * dir, a, s);
  // whip tail
  const tail = []; for (let i = 0; i <= 40; i++) { const u = i / 40; tail.push([-.05 - u * 3.2, Math.sin(t * 2.2 - u * 7 + seed) * .18 * u + u * .2]); }
  for (let i = 0; i < 40; i++) lline([tail[i], tail[i + 1]], '#1a1430', 1, .12 * (1 - i / 44) + .01);
  for (let i = 2; i < 40; i += 2) edot(tail[i][0], tail[i][1] - .02, .012, [150, 130, 255], .5 * (.4 + .6 * Math.max(0, Math.sin(i * .5 - t * 3))));
  const tip = tail[40]; glow(tip[0], tip[1], .25, [255, 90, 140], .55); edot(tip[0], tip[1], .05, [255, 170, 200], 1);
  // jaws and pouch
  const gp = .15 + .55 * gape;
  const up = [[0, -.05], [.4, -.16], [.95, -.25 - gp * .15]], lo = [[0, .05], [.4, .1 + gp * .3], [.95, .15 + gp * .65]];
  const pouch = smoothPath([up[0], up[1], up[2], [1.0, (up[2][1] + lo[2][1]) / 2], lo[2], lo[1], lo[0]], true);
  wash(pouch, 'rgba(110,60,150,.85)', 1, .01, '#1a0a28', 1.5 / s);
  skin(pouch, [0, -.5, 1, 1], { t, seed, stip: 60, dotR: .02, dots: 12, dotR: .02, dotCol: [190, 150, 255], bands: 3, bandCol: 'rgb(120,80,200)', bandA: .15 });
  lline(up, '#6a4a98', 1, .05); lline(lo, '#6a4a98', 1, .05); eline(up, [200, 170, 255], .5, .015); eline(lo, [200, 170, 255], .5, .015);
  for (let i = 0; i < 6; i++) { const u = i / 5; edot(lerp(.1, .95, u), lerp(-.07, -.25 - gp * .15, u) + .02, .012, [255, 240, 220], .5); }
  dot(L, .1, -.08, .04, '#d8e8ff', 1); edot(.1, -.08, .015, [200, 230, 255], .9);
  pop();
}

// ======================= SEA PIG (scotoplanes: the deep's floor-cleaners) =======================
function seaPig(o) {
  const { x, y, s, t, a = 1, seed = 0, dir = 1, mop = 0, walk = 1 } = o; if (a <= .003) return;
  push(x, y, 0, s * dir, a, s);
  const bob = Math.sin(t * 3 * walk + seed) * .03;
  for (let i = 0; i < 5; i++) { const lx = -.5 + i * .25, ph = t * 3 * walk + i * 1.3 + seed; lline([[lx, .15 + bob], [lx + Math.sin(ph) * .06, .35]], 'rgba(240,170,190,.9)', 1, .08); edot(lx + Math.sin(ph) * .06, .36, .02, [255, 200, 220], .4); }
  const body = smoothPath([[-.7, .05], [-.6, -.2], [-.1, -.32], [.4, -.28], [.72, -.08], [.7, .15], [.2, .22], [-.5, .2]].map(p => [p[0], p[1] + bob]), true);
  const g = L.createLinearGradient(0, -.3, 0, .2); g.addColorStop(0, 'rgba(255,200,215,.85)'); g.addColorStop(1, 'rgba(220,120,160,.75)');
  wash(body, g, 1, .01, '#8a3a5a', 1.5 / s);
  skin(body, [-.7, -.35, .75, .25], { t, seed, stip: 70, dotR: .02, stipCol: 'rgb(150,40,90)', rings: 5, ringR: .04, ringCol: 'rgb(255,235,240)', hue: 330, dots: 10, dotR: .018, dotCol: [255, 160, 210], iri: .5 });
  // papillae on top, waving like antennae
  for (let i = 0; i < 3; i++) { const bx = -.05 + i * .17, pts = []; for (let k = 0; k <= 8; k++) { const v = k / 8; pts.push([bx + Math.sin(t * 1.8 + i + v * 3) * .08 * v + v * .05, -.28 + bob - v * (.32 - i * .05)]); } lline(pts, 'rgba(255,190,210,.95)', 1, .05); edot(pts[8][0], pts[8][1], .025, [255, 220, 240], .7); }
  dot(L, .55, -.1 + bob, .035, '#2a0a18', 1);
  if (mop > .01) { // a little mop trailing behind, polishing the seafloor
    push(-.75, .1 + bob, Math.sin(t * 3) * .15, 1, mop);
    lline([[0, 0], [-.45, .2]], '#8a6a40', 1, .03);
    for (let k = 0; k < 7; k++) lline([[-.45, .2], [-.55 - k * .02 + Math.sin(t * 4 + k) * .03, .35]], '#e8e0c8', .9, .025);
    pop();
  }
  pop();
}

// ======================= GLASS SQUID (a paper lantern with a warm light inside) =======================
function glassSquid(o) {
  const { x, y, s, t, a = 1, seed = 0, lamp = 1, hue = 190 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .45 + seed) * .15, s, a);
  const pul = .5 + .5 * Math.sin(t * 1.2 + seed);
  for (let i = 0; i < 8; i++) { const pts = []; for (let k = 0; k <= 10; k++) { const v = k / 10; pts.push([(i - 3.5) * .05 + Math.sin(t * 1.4 + i + v * 3) * .06 * v + (i - 3.5) * .04 * v, -.78 - v * (.3 + .1 * hash1(i))]); } lline(pts, 'rgba(220,240,255,.6)', 1, .02); edot(pts[10][0], pts[10][1], .015, CYAN, .5); }
  const b = smoothPath([[0, -.8], [.3, -.65], [.45 + pul * .04, -.1], [.38, .5], [.15, .85], [0, .95], [-.15, .85], [-.38, .5], [-.45 - pul * .04, -.1], [-.3, -.65]], true);
  L.save(); L.globalAlpha = A() * .22; L.fillStyle = '#d8f0ff'; L.fill(b); L.restore();
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .45); E.strokeStyle = 'rgb(190,230,255)'; E.lineWidth = .02; E.stroke(b); E.restore();
  skin(b, [-.5, -.8, .5, 1], { t, seed, dots: 22, dotR: .025, dotCol: [255, 150, 120], dotA: .5, stip: 30, stipCol: 'rgb(120,60,40)', sc: .12, scCol: 'rgb(200,230,255)', scA: .12, hue });
  // the lantern inside
  const lp = new Path2D(); lp.ellipse(0, .1, .18, .26, 0, 0, TAU);
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .8 * lamp); E.fillStyle = 'rgb(255,190,110)'; E.fill(lp); E.restore();
  glow(0, .1, 1.2, WARM, .45 * lamp); glow(0, .1, .35, HONEY, .8 * lamp);
  for (const k of [-1, 1]) { dot(L, k * .2, -.6, .07, '#0a1830', 1); edot(k * .2, -.6, .03, [160, 230, 255], .9); for (let i = 0; i < 4; i++) edot(k * (.13 + i * .04), -.5 + i * .02, .015, CYAN, .8); }
  pop();
}

// ======================= HOME PROPS =======================
// floor lamp whose shade is a jellyfish bell
function floorLamp(o) {
  const { x, y, s, t, a = 1, on = 1, hue = 35 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .5) * .02, s, a);
  lline([[0, 0], [0, -1.6]], '#5a4030', 1, .05); eline([[0, -.05], [0, -1.55]], WARM, .08 * on, .02);
  wash(smoothPath([[-.35, 0], [-.3, -.07], [.3, -.07], [.35, 0]], true), '#6a4a34', 1, .005, '#2a160a', 1 / s);
  // light cone falling to the floor
  if (on > .01) {
    E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .08 * on);
    const g = E.createLinearGradient(0, -1.6, 0, .1); g.addColorStop(0, 'rgba(255,200,130,1)'); g.addColorStop(1, 'rgba(255,170,90,0)');
    E.fillStyle = g; E.beginPath(); E.moveTo(-.3, -1.62); E.lineTo(.3, -1.62); E.lineTo(.95, .05); E.lineTo(-.95, .05); E.fill(); E.restore();
    // motes floating in the lamp light
    for (let i = 0; i < 10; i++) { const u = (t * .05 + hash1(i)) % 1; edot((hash1(i + 4) - .5) * 1.2 * (u + .2), -1.5 + u * 1.5, .012, HONEY, .6 * on * Math.sin(u * PI)); }
  }
  // tassel tentacles
  for (let i = 0; i < 9; i++) { const bx = -.4 + i * .1, pts = []; for (let k = 0; k <= 8; k++) { const v = k / 8; pts.push([bx + Math.sin(t * 1.3 + i - v * 3) * .05 * v, -1.62 + v * (.25 + .15 * hash1(i))]); } lline(pts, hsla(hue, 60, 75, 1), .6, .012); edot(pts[8][0], pts[8][1], .02, HONEY, .8 * on * (.6 + .4 * Math.sin(t * 2 + i))); }
  glow(0, -1.75, 1.3, WARM, .3 * on);
  pop();
  jelly({ x, y: y - 1.62 * s, r: .48 * s, t: t * .5, hue, a, seed: 7, tent: 0, arms: 0, bright: .3 + .7 * on });
}
function kettle(o) {
  const { x, y, s, t, a = 1, boil = 1 } = o; if (a <= .003) return;
  push(x, y, 0, s, a);
  // burner flame
  for (let i = 0; i < 7; i++) { const fx = -.35 + i * .117; edot(fx, .08, .03 + .015 * Math.sin(t * 9 + i), [120, 170, 255], .8); }
  glow(0, .1, .6, [100, 150, 255], .3);
  const body = smoothPath([[-.45, 0], [-.5, -.35], [-.3, -.62], [.3, -.62], [.5, -.35], [.45, 0]], true);
  const g = L.createLinearGradient(-.5, 0, .5, 0); g.addColorStop(0, '#9a4a2a'); g.addColorStop(.4, '#e09060'); g.addColorStop(1, '#7a3a1a');
  wash(body, g, 1, .01, '#3a1608', 1.5 / s);
  skin(body, [-.5, -.65, .5, 0], { t, seed: 2, sc: .1, scCol: 'rgb(255,210,170)', scA: .2, hue: 25, shim: .9, dots: 6, dotR: .025, dotCol: HONEY });
  wash(smoothPath([[.42, -.3], [.75, -.55], [.82, -.6], [.6, -.25]], true), '#c06a3a', 1, .005, '#3a1608', 1 / s);
  lline([[-.3, -.62], [-.25, -.85], [.25, -.85], [.3, -.62]], '#3a1608', 1, .04);
  for (let i = 0; i < 8; i++) { const ph = (t * .35 + i / 8) % 1; bubble(.82 + Math.sin(ph * 7 + i) * .08 + ph * .2, -.65 - ph * 1.6, (.03 + ph * .07) * boil, (1 - ph) * boil); }
  pop();
}
function slippers(o) {
  const { x, y, s, t, a = 1, walk = 0, hue = 340 } = o; if (a <= .003) return;
  for (const k of [0, 1]) {
    const ph = t * 5 * walk + k * PI;
    push(x + k * s * .75 + walk * Math.sin(ph) * s * .05, y - Math.max(0, Math.sin(ph)) * s * .12 * walk + k * s * .06, Math.sin(ph) * .08 * walk, s, a);
    for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) lline([[-.1 + i * .2, .1], [-.1 + i * .2 + sd * .08, .22 + Math.sin(ph + i) * .03 * walk]], '#d8502e', walk, .03);
    const sp = smoothPath([[-.5, .1], [-.45, -.12], [.1, -.15], [.45, -.05], [.5, .1]], true);
    wash(sp, hsla(hue, 55, 70, 1), 1, .01, hsla(hue, 50, 35, 1), 1 / s);
    skin(sp, [-.5, -.16, .5, .12], { t, seed: k + 3, stip: 60, dotR: .02, stipCol: 'rgb(255,255,255)', rings: 3, ringR: .04, ringCol: 'rgb(255,240,250)', hue: hue + 40 });
    glow(.35, -.12, .15, HONEY, .6); edot(.35, -.12, .06, [255, 230, 240], .8); // pompom
    pop();
  }
}
function armchair(o) {
  const { x, y, s, t, a = 1 } = o; if (a <= .003) return;
  push(x, y + Math.sin(t * .4) * 4, 0, s, a);
  const back = smoothPath([[-.55, -.1], [-.6, -.9], [-.3, -1.05], [.3, -1.05], [.6, -.9], [.55, -.1]], true);
  wash(back, '#6a3a5a', 1, .01, '#2a1024', 2 / s);
  skin(back, [-.6, -1.05, .6, -.1], { t, seed: 3, sc: .13, scCol: 'rgb(255,200,230)', scA: .25, hue: 320, shim: .8, rings: 5, ringR: .05, ringCol: 'rgb(255,220,240)' });
  const seat = smoothPath([[-.72, .1], [-.78, -.4], [-.55, -.45], [-.5, -.15], [.5, -.15], [.55, -.45], [.78, -.4], [.72, .1]], true);
  wash(seat, '#844a70', 1, .01, '#2a1024', 2 / s);
  skin(seat, [-.8, -.45, .8, .1], { t, seed: 5, sc: .12, scCol: 'rgb(255,200,230)', scA: .22, hue: 330, shim: .7, dots: 6, dotR: .025, dotCol: HONEY });
  // knitted blanket draped over the arm
  const bl = smoothPath([[.45, -.48], [.8, -.42], [.85, .0], [.7, .3], [.55, .05]], true);
  wash(bl, '#d8c07a', 1, .005, '#6a5020', 1 / s); skin(bl, [.45, -.5, .85, .3], { t, seed: 9, bands: 4, bandCol: 'rgb(200,80,60)', bandA: .35, stip: 30, dotR: .015 });
  for (const sx of [-1, 1]) lline([[sx * .6, .1], [sx * .65, .3]], '#3a2018', 1, .05);
  pop();
}
// a lit window seen from outside: warm, curtains, someone's home
function litWindow(x, y, w, h, on, t, a = 1, seed = 0) {
  if (a <= .003) return;
  push(x, y, 0, 1, a);
  const p = polyPath([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), u = w / 100;
  wash(p, '#2a2030', 1, u, '#120a10', 2 * u);
  if (on > .01) {
    const fl = .9 + .1 * fn1(t * 1.5, seed);
    E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * on * fl * .55);
    const g = E.createRadialGradient(0, 0, 1, 0, 0, Math.max(w, h) * .7); g.addColorStop(0, 'rgb(255,214,150)'); g.addColorStop(1, 'rgb(230,140,60)');
    E.fillStyle = g; E.fill(p); E.restore();
    glow(0, 0, Math.max(w, h) * 1.4, WARM, .18 * on * fl);
  }
  // curtains
  for (const sd of [-1, 1]) wash(smoothPath([[sd * w / 2, -h / 2], [sd * w * .15, -h / 2], [sd * w * .3 + Math.sin(t + seed) * 2 * u, 0], [sd * w * .42, h / 2], [sd * w / 2, h / 2]], true), '#7a3040', .8, u);
  lline([[0, -h / 2], [0, h / 2]], '#3a2418', 1, 3 * u); lline([[-w / 2, 0], [w / 2, 0]], '#3a2418', 1, 3 * u);
  L.save(); L.globalAlpha = A(); L.strokeStyle = '#5a3a24'; L.lineWidth = 5 * u; L.stroke(p); L.restore();
  pop();
}
// porthole: brass ring looking out into the deep
function porthole(x, y, r, t, a = 1) {
  if (a <= .003) return;
  push(x, y, 0, 1, a);
  const p = new Path2D(); p.arc(0, 0, r, 0, TAU);
  wash(p, '#0a1c3a', 1, 1);
  L.save(); E.save(); L.clip(p); E.clip(p);
  for (let i = 0; i < 6; i++) { const u = (t * .04 + hash1(i)) % 1; edot(-r + u * 2 * r, (hash1(i + 3) - .5) * r * 1.4, 2 + 2 * hash1(i), i % 2 ? CYAN : AQUA, .8); }
  const wx = ((t * 12) % (r * 6)) - r * 3; whale({ x: wx, y: r * .2, len: r * 1.6, t, dir: -1, a: .6, ph: 2, spot: .5 });
  L.restore(); E.restore();
  L.save(); L.globalAlpha = A(); L.strokeStyle = '#c8a050'; L.lineWidth = r * .14; L.stroke(p); L.restore();
  for (let k = 0; k < 8; k++) { const an = k / 8 * TAU; edot(Math.cos(an) * r * 1.0, Math.sin(an) * r * 1.0, r * .03, HONEY, .5); }
  pop();
}

// ======================= THE DOLLHOUSE: a cut-away home in the deep, every room lit =======================
// world coords; roof apex at (540,170), floors at 560 / 1000 / 1440, ground 1860
function dollhouse(t, a, rooms) {
  if (a <= .003) return;
  const [rb, rk, rl] = rooms; // room light levels
  push(0, 0, 0, 1, a);
  // outer shell (back walls) with painted wallpaper
  const roof = polyPath([[40, 600], [540, 150], [1040, 600], [990, 600], [540, 210], [90, 600]]);
  const rooms3 = [[110, 600, 970, 1020, rb, '#5a3a5a', 330], [110, 1040, 970, 1460, rk, '#2a5a5a', 170], [110, 1480, 970, 1880, rl, '#5a4a2a', 40]];
  // attic triangle
  const att = polyPath([[90, 600], [540, 210], [990, 600]]);
  wash(att, '#2a2440', 1, 2); skin(att, [90, 210, 990, 600], { t, seed: 21, sc: 46, scCol: 'rgb(255,220,180)', scA: .18, hue: 30, lw: 2, shim: .6, dots: 10, dotR: 7, dotCol: HONEY });
  porthole(540, 450, 85, t, 1);
  rooms3.forEach(([x0, y0, x1, y1, on, col, hue], i) => {
    const p = polyPath([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
    wash(p, col, 1, 2);
    skin(p, [x0, y0, x1, y1], { t, seed: 30 + i, sc: 54, scCol: hsla(hue, 70, 80, 1), scA: .16 + .1 * on, hue, lw: 2.2, shim: .25 + .3 * on, rings: 8, ringR: 14, ringCol: hsla(hue + 30, 80, 85, 1), bands: 3, bandCol: hsla(hue + 20, 60, 70, 1), bandA: .08 });
    // warm room light
    E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .09 * on);
    const g = E.createRadialGradient((x0 + x1) / 2, y0 + 80, 10, (x0 + x1) / 2, (y0 + y1) / 2, 520); g.addColorStop(0, 'rgb(255,200,130)'); g.addColorStop(1, 'rgba(255,150,70,0)');
    E.fillStyle = g; E.fill(p); E.restore();
  });
  // floors / beams
  for (const yy of [600, 1020, 1460, 1880]) { wash(polyPath([[70, yy], [1010, yy], [1010, yy + 24], [70, yy + 24]]), '#6a4a30', 1, 1.5, '#2a1608', 2); for (let k = 0; k < 14; k++) edot(90 + k * 66, yy + 12, 2.5, HONEY, .35); }
  // side walls cut away: just the posts
  for (const xx of [80, 1000]) { wash(polyPath([[xx - 16, 600], [xx + 16, 600], [xx + 16, 1900], [xx - 16, 1900]]), '#5a3a26', 1, 1.5, '#2a1608', 2); }
  wash(roof, '#4a3050', 1, 2, '#1a0c18', 3);
  skin(roof, [40, 150, 1040, 600], { t, seed: 41, sc: 30, scCol: 'rgb(255,190,170)', scA: .4, hue: 340, lw: 2, shim: 1, dots: 14, dotR: 5, dotCol: HONEY });
  // chimney with bubbles
  wash(polyPath([[760, 330], [760, 200], [840, 200], [840, 400]]), '#5a3a3a', 1, 1.5, '#1a0a0a', 2);
  for (let i = 0; i < 6; i++) { const ph = (t * .2 + i / 6) % 1; bubble(800 + Math.sin(ph * 8 + i) * 18, 190 - ph * 260, 6 + ph * 14, 1 - ph); }
  pop();
}

// ======================= THE HOUSE ABOVE THE WATER (the light left on) =======================
// stands on a little rock at the waterline; door at (x, y) uses door(); windows = [on,on,on,on]
function surfaceHouse(o) {
  const { x, y, s, t, a = 1, wins = [1, 1, 1, 1], porch = 1, doorOpen = 0, doorLight = 1, sign = 0, signFlip = 0 } = o; if (a <= .003) return;
  push(x, y, 0, s, a);
  // rock island (dips below the water)
  wash(smoothPath([[-1.6, .25], [-1.2, -.02], [-.5, .03], [.6, -.02], [1.3, .05], [1.7, .3], [1.2, .9], [0, 1.1], [-1.2, .85]], true), '#1a2030', 1, .01, '#06080e', 2 / s);
  skin(smoothPath([[-1.6, .25], [-1.2, -.02], [-.5, .03], [.6, -.02], [1.3, .05], [1.7, .3], [1.2, .9], [0, 1.1], [-1.2, .85]], true), [-1.6, 0, 1.7, 1.1], { t, seed: 50, stip: 120, dotR: .015, stipCol: 'rgb(120,140,170)', dots: 14, dotR: .012, dotCol: AQUA });
  // house body
  const hb = polyPath([[-1, 0], [-1, -1.05], [1, -1.05], [1, 0]]);
  wash(hb, '#3a4258', 1, .01, '#12151e', 2 / s);
  skin(hb, [-1, -1.05, 1, 0], { t, seed: 51, bands: 9, bandCol: 'rgb(200,210,230)', bandA: .06, stip: 80, dotR: .012 });
  const rf = polyPath([[-1.18, -1.0], [0, -1.9], [1.18, -1.0]]);
  wash(rf, '#4a3248', 1, .01, '#16101a', 2 / s);
  skin(rf, [-1.18, -1.9, 1.18, -1.0], { t, seed: 52, sc: .14, scCol: 'rgb(255,190,170)', scA: .35, hue: 340, lw: .008, shim: .6 });
  wash(polyPath([[.5, -1.35], [.5, -1.8], [.72, -1.8], [.72, -1.2]]), '#3a2a2a', 1, .005);
  // chimney smoke curls (above water now)
  for (let i = 0; i < 5; i++) { const ph = (t * .12 + i / 5) % 1; const sx = .61 + Math.sin(ph * 5 + i) * .15 + ph * .3; dot(L, sx, -1.85 - ph * 1.1, .06 + ph * .14, 'rgba(180,190,210,1)', .25 * (1 - ph)); }
  // windows (two up, two down)
  const ww = [[-.62, -.68], [.62, -.68], [-.62, -1.35 + .0], [.0, -1.35]];
  ww.forEach(([wx, wy], i) => { if (i === 3) return; litWindow(wx, wy, .42, .36, wins[i], t, 1, i * 7); });
  // attic round window
  { const p = new Path2D(); p.arc(0, -1.38, .14, 0, TAU); wash(p, '#2a2030', 1, .005); if (wins[3] > .01) { E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * wins[3]); E.fillStyle = 'rgb(255,200,130)'; E.fill(p); E.restore(); glow(0, -1.38, .5, WARM, .35 * wins[3]); } L.save(); L.globalAlpha = A(); L.strokeStyle = '#5a3a24'; L.lineWidth = .025; L.stroke(p); L.restore(); }
  // the front door
  door({ x: 0, y: 0, s: .62, t, a: 1, open: doorOpen, light: doorLight, sign, signFlip });
  // porch light: the light left on
  const pl = [.5, -.72];
  lline([[.42, -.72], [pl[0], pl[1]]], '#2a1a10', 1, .02);
  const lamp = new Path2D(); lamp.rect(pl[0] - .045, pl[1] - .02, .09, .12);
  wash(lamp, '#3a2a18', 1, .002);
  if (porch > .01) { E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * porch); E.fillStyle = 'rgb(255,220,150)'; E.fill(lamp); E.restore(); glow(pl[0], pl[1] + .04, .9, WARM, .5 * porch); glow(pl[0], pl[1] + .04, .2, HONEY, .9 * porch); }
  // moths of the sea: tiny lights circling the porch lamp
  for (let i = 0; i < 6; i++) { const an = t * (1.2 + i * .2) + i * 2; edot(pl[0] + Math.cos(an) * (.18 + .05 * i), pl[1] + Math.sin(an * 1.3) * .14, .012, [255, 240, 200], .7 * porch); }
  pop();
}

// lamp post on the seafloor: the lamp is an anglerfish's lure
function lampPost(x, y, s, t, a = 1, on = 1, seed = 0) {
  if (a <= .003) return;
  push(x, y, Math.sin(t * .5 + seed) * .03, s, a);
  lline([[0, 0], [0, -1.2], [.1, -1.38], [.3, -1.42]], '#2a2440', 1, .05);
  for (let k = 0; k < 4; k++) edot(0, -.2 - k * .25, .02, [150, 200, 255], .4);
  const lx = .32 + Math.sin(t * 1.1 + seed) * .03, ly = -1.32;
  glow(lx, ly, 1.0, WARM, .45 * on); glow(lx, ly, .12, [255, 245, 220], on);
  edot(lx, ly, .07, HONEY, on);
  pop();
}

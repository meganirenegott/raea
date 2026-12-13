// ---------- creatures & props (all drawn in 1920x1080 design units) ----------
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360; s /= 100; l /= 100;
  const f = n => { const k = (n + h * 12) % 12; const a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
const CYAN = [120, 230, 255], AQUA = [110, 255, 220], GOLD = [255, 205, 120], CORAL = [255, 140, 95], PINK = [255, 140, 200], VIOLET = [170, 140, 255], PALE = [210, 240, 255];

// ======================= HUMPBACK WHALE =======================
function whale(o) {
  const { x, y, len, t, dir = 1, a = 1, ph = 0, star = 0, tilt = 0, spot = 1, eye = 1, swim = 1 } = o;
  if (a <= 0.003) return;
  push(x, y, tilt, dir * len, a, len);
  const w = t * .85 * swim + ph;
  const sp = u => (.005 + .05 * Math.pow(u, 2.4)) * Math.sin(w - u * 3.2);
  const pr = u => (u < .3 ? .42 + .58 * Math.sin(u / .3 * PI / 2) : 1) * (u < .3 ? 1 : Math.pow(clamp(1 - (u - .3) / .62), 1.2));
  const top = u => .074 * pr(u) + .011, bot = u => .108 * pr(u) + .011;
  const N = 40, U = .92, topP = [], botP = [];
  for (let i = 0; i <= N; i++) { const u = i / N * U; topP.push([u - .5, sp(u) - top(u)]); botP.push([u - .5, sp(u) + bot(u)]); }
  const outline = [[-.512, sp(0) + .012], ...topP, ...botP.slice().reverse()];
  const body = smoothPath(outline, true);
  // flukes
  const tu = U, tp = [tu - .5, sp(tu)], d = (sp(tu) - sp(tu - .05)) / .05, fa = Math.atan(d) * 1.4;
  const flk = [[0, 0], [.03, -.025], [.06, -.07], [.098, -.118], [.092, -.08], [.082, -.04], [.072, -.004], [.082, .036], [.092, .078], [.098, .116], [.06, .07], [.03, .025]];
  const fl = flk.map(([fx, fy]) => { const c = Math.cos(fa), s = Math.sin(fa); return [tp[0] + fx * c - fy * s, tp[1] + fx * s + fy * c]; });
  const flPath = smoothPath(fl, true);
  // pectoral fin
  const fu = .27, fb = [fu - .5, sp(fu) + bot(fu) * .7], fang = .78 + .22 * Math.sin(w * .55 + 1.1);
  const finPts = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16; finPts.push([u * .34, -.017 * Math.sin(PI * Math.pow(u, .7)) - .004 * Math.abs(Math.sin(u * 34))]); }
  for (let i = 16; i >= 0; i--) { const u = i / 16; finPts.push([u * .34, .022 * Math.sin(PI * Math.pow(u, .8))]); }
  const fc = Math.cos(fang), fs = Math.sin(fang);
  const fin = smoothPath(finPts.map(([px, py]) => [fb[0] + px * fc - py * fs, fb[1] + px * fs + py * fc]), true);

  if (star > 0.01) {
    // constellation whale: stars along outline, faint linework
    const pts = outline.filter((_, i) => i % 3 === 0);
    const sa = star;
    E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .22 * sa); E.strokeStyle = 'rgb(200,220,255)'; E.lineWidth = 1.4 / len; E.stroke(body); E.stroke(flPath); E.stroke(fin); E.restore();
    pts.forEach((p, i) => { const tw = .6 + .4 * Math.sin(t * 1.3 + i * 2.7); glow(p[0], p[1], .012 * tw, [255, 240, 220], sa * .9); });
    fl.forEach((p, i) => i % 3 === 0 && glow(p[0], p[1], .01, [255, 230, 200], sa));
    const nb = L.createLinearGradient(0, -.1, 0, .12); nb.addColorStop(0, 'rgba(60,50,130,0.22)'); nb.addColorStop(1, 'rgba(120,90,190,0.10)');
    wash(body, nb, sa, .004);
    glow(-.31, sp(.19) - .005, .02, [255, 250, 230], sa);
    pop(); return;
  }
  // body wash
  const gb = L.createLinearGradient(0, -.11, 0, .13);
  gb.addColorStop(0, '#121b40'); gb.addColorStop(.45, '#22397a'); gb.addColorStop(.78, '#5d80b8'); gb.addColorStop(1, '#a9c4e2');
  wash(flPath, '#1a2a5c', 1, .003, '#0a1030', 2.2 / len);
  // far fin behind body (darker)
  wash(fin, '#9fb9da', 1, .003, '#25406f', 2 / len);
  wash(body, gb, 1, .004, '#080d28', 2.6 / len);
  skin(body, [-.52, -.1, .42, .13], { t, seed: ph * 7, sc: .026, scCol: 'rgb(150,190,240)', scA: .16, hue: 190, shim: .7 * spot, stip: 140, dotR: .006, rings: 9, ringR: .009, ringCol: 'rgb(200,225,255)', iri: .7 * spot, bands: 3, bandCol: 'rgb(180,210,255)', bandA: .07 });
  skin(flPath, [.3, -.2, .6, .2], { t, seed: 3, dots: 12, dotR: .006, dotCol: CYAN, sc: .03, scA: .2, scCol: 'rgb(150,190,240)' });
  // throat grooves
  for (let k = 0; k < 6; k++) {
    const pts = []; const kk = .45 + k * .09;
    for (let i = 0; i <= 20; i++) { const u = .03 + i / 20 * .42; pts.push([u - .5, sp(u) + bot(u) * kk]); }
    lline(pts, '#dce9f7', .28, 1.4 / len);
  }
  // ornament: clip to body
  L.save(); E.save(); L.clip(body); E.clip(body);
  // tubercles
  for (let i = 0; i < 9; i++) { const u = .02 + i * .017; dot(L, u - .5, sp(u) - top(u) + .01 + (i % 2) * .005, .0028, '#3d5590', .9); }
  // flowing flank lines
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 40; i++) { const u = .2 + i / 40 * .66; pts.push([u - .5, sp(u) - top(u) * (.25 - k * .18) + .006 * Math.sin(u * 30 + k)]); }
    eline(pts, [150, 210, 255], .16 * spot, 1.2 / len);
  }
  // spirals (Song-of-the-Sea style)
  [[.42, .0, .03, 1], [.55, -.02, .022, -1], [.66, .005, .017, 1], [.35, .03, .02, -1]].forEach(([u, oy, r, dr], i) => {
    eline(spiralPts(u - .5, sp(u) + oy, r, 2.2, dr, t * .2 * dr + i), [170, 230, 255], .3 * spot, 1.3 / len);
  });
  // bioluminescent spots
  for (let i = 0; i < 26; i++) {
    const u = .12 + i / 26 * .72, yy = sp(u) + (hash1(i * 7 + 3) - .5) * top(u) * 1.2;
    const tw = .55 + .45 * Math.sin(t * (.7 + hash1(i) * .6) + i * 1.7);
    glow(u - .5, yy, .006 + .004 * hash1(i + 9), CYAN, .55 * tw * spot);
  }
  L.restore(); E.restore();
  // fin ornaments
  eline([[fb[0], fb[1]], [fb[0] + .3 * fc, fb[1] + .3 * fs]], [190, 235, 255], .18 * spot, 1 / len);
  // eye
  const ex = .19 - .5, ey = sp(.19) + .018;
  L.save(); L.globalAlpha = A(); L.fillStyle = '#060818'; L.beginPath(); L.ellipse(ex, ey, .009, .0065 * eye + .0008, 0, 0, TAU); L.fill(); L.restore();
  if (eye > .3) glow(ex + .002, ey - .002, .0035, [230, 250, 255], .9 * eye);
  pop();
}

// ======================= JELLYFISH =======================
function jelly(o) {
  const { x, y, r, t, hue = 190, a = 1, seed = 0, tilt = 0, tent = 1, arms = 1, bright = 1 } = o;
  if (a <= 0.003) return;
  const ph = t * (.8 + .4 * hash1(seed)) + seed * 3.1;
  const c = Math.pow(.5 + .5 * Math.sin(ph), 1.6);
  const bw = r * (1 - .13 * c), bh = r * (.74 + .14 * c);
  push(x, y, tilt, 1, a);
  const col = hsl2rgb(hue, 85, 70), col2 = hsl2rgb(hue + 35, 80, 72);
  // tentacles (emissive)
  const nt = 9;
  for (let i = 0; i < nt; i++) {
    const rx = (i / (nt - 1) - .5) * 2 * bw * .9, pts = [];
    const Ln = r * (1.6 + 1.4 * hash1(seed * 31 + i)) * tent;
    for (let k = 0; k <= 22; k++) { const v = k / 22; pts.push([rx * (1 - v * .3) + Math.sin(t * 1.1 - v * 5 + i * 1.3 + seed) * r * .22 * v + fn1(t * .3 + i, seed) * r * .1 * v, r * .05 + v * Ln]); }
    eline(pts, col, .32 * bright, 1.3);
  }
  // oral arms (frilly)
  for (let i = 0; i < 4 * arms; i++) {
    const ox = (i - 1.5) * bw * .18, pts = [], pts2 = [];
    for (let k = 0; k <= 24; k++) { const v = k / 24; const sx = ox + Math.sin(t * .9 - v * 4 + i) * r * .16 * v; const fr = Math.sin(v * 26 - t * 2 + i) * r * .05 * (1 - v * .5); pts.push([sx + fr, v * r * 1.5]); pts2.push([sx - fr * .6, v * r * 1.5]); }
    lline(pts, hsla(hue + 20, 60, 70, 1), .25, 3); eline(pts2, col2, .22 * bright, 1.6);
  }
  // bell
  const bp = [];
  for (let i = 0; i <= 24; i++) { const an = PI + i / 24 * PI; bp.push([Math.cos(an) * bw, Math.sin(an) * bh]); }
  for (let i = 0; i <= 16; i++) { const u = i / 16; const xx = bw - u * 2 * bw; bp.push([xx * .97, r * .06 + Math.abs(Math.sin(u * PI * 8)) * r * .05 - Math.sin(u * PI) * r * .08 * c]); }
  const bell = smoothPath(bp, true);
  const g = L.createRadialGradient(0, -bh * .5, r * .05, 0, -bh * .2, r * 1.1);
  g.addColorStop(0, hsla(hue, 70, 82, .55)); g.addColorStop(.6, hsla(hue, 60, 60, .28)); g.addColorStop(1, hsla(hue + 20, 60, 45, .15));
  wash(bell, g, 1, r * .02, hsla(hue, 50, 35, .8), 2);
  skin(bell, [-r, -r, r, r * .15], { t, seed, dots: 16, dotR: r * .035, dotCol: col2, rings: 4, ringR: r * .09, ringCol: hsla(hue + 60, 90, 85, 1), hue, iri: .9 * bright, stip: 30, bands: 2, bandCol: hsla(hue + 40, 90, 80, 1), bandA: .12 });
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .08 * Math.min(bright, 1)); E.fillStyle = rgba(col, 1); E.fill(bell); E.globalAlpha = clamp(A() * .55 * bright); E.strokeStyle = rgba(col, 1); E.lineWidth = 1.5; E.stroke(bell); E.restore();
  // gonad petals
  for (let i = 0; i < 4; i++) {
    const an = -PI / 2 + (i - 1.5) * .55; const pts = [];
    for (let k = 0; k <= 16; k++) { const v = k / 16 * TAU; pts.push([Math.cos(an) * bw * .3 + Math.cos(v) * bw * .16, -bh * .45 + Math.sin(an) * bh * .1 + Math.sin(v) * bh * .12]); }
    eline(pts, col2, .35 * bright, 1.4);
  }
  glow(0, -bh * .4, r * 1.2, col, .2 * Math.min(bright, 1.1));
  // rim lights
  for (let i = 0; i < 12; i++) { const u = i / 11; glow((u - .5) * 2 * bw * .95, r * .07, r * .06, col2, .7 * bright * (.6 + .4 * Math.sin(t * 2 + i))); }
  pop();
}

// ======================= COMB JELLY (ctenophore) =======================
function combJelly(o) {
  const { x, y, r, t, a = 1, seed = 0, tilt = 0 } = o;
  if (a <= 0.003) return;
  push(x, y, tilt + Math.sin(t * .4 + seed) * .15, 1, a);
  const rx = r * .62, ry = r;
  const body = new Path2D(); body.ellipse(0, 0, rx, ry, 0, 0, TAU);
  const g = L.createRadialGradient(-rx * .3, -ry * .3, 1, 0, 0, ry);
  g.addColorStop(0, 'rgba(220,240,255,0.30)'); g.addColorStop(1, 'rgba(140,170,220,0.10)');
  wash(body, g, 1, r * .02, 'rgba(160,190,230,0.6)', 1.2);
  for (let k = 0; k < 8; k++) {
    const phi = (k / 8) * TAU + t * .25;
    const sx = Math.sin(phi); if (Math.cos(phi) < -.2) continue;
    for (let i = 0; i < 18; i++) {
      const v = (i + .5) / 18; const yy = -ry + v * 2 * ry; const xx = rx * sx * Math.sin(PI * v);
      const hue = (v * 260 - t * 70 + k * 40 + seed * 50) % 360;
      glow(xx, yy, r * .07, hsl2rgb(hue, 95, 65), .55 * (.5 + .5 * Math.cos(phi)));
    }
  }
  glow(0, 0, r * 1.4, [150, 200, 255], .12);
  pop();
}

// ======================= SMALL FISH / LANTERNFISH =======================
function fish(x, y, ang, len, col = '#1d3157', light = CYAN, a = 1, t = 0, seed = 0) {
  push(x, y, ang, len, a);
  const wag = Math.sin(t * 9 + seed * 5) * .12;
  const p = new Path2D();
  p.moveTo(.5, 0); p.quadraticCurveTo(.3, -.2, -.25, -.06); p.lineTo(-.5, -.18 + wag); p.lineTo(-.43, 0 + wag * .5); p.lineTo(-.5, .18 + wag); p.lineTo(-.25, .06); p.quadraticCurveTo(.3, .22, .5, 0); p.closePath();
  wash(p, col, 1, .02);
  skin(p, [-.5, -.22, .5, .22], { t, seed, sc: .11, lw: .012, scCol: 'rgb(170,200,255)', scA: .3, hue: 170 + seed * 23, shim: 1 });
  for (let i = 0; i < 4; i++) edot(.3 - i * .17, .09, .035, light, .9);
  glow(.38, -.04, .03, [240, 250, 255], .9);
  pop();
}
function school(o) {
  const { cx, cy, n, t, seed = 0, spread = 200, a = 1, len = 26, dirx = 1, col, light = CYAN, swirl = .3 } = o;
  if (a <= 0.003) return;
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const r1 = R(), r2 = R(), r3 = R(), r4 = R();
    const P = tt => {
      const an = r1 * TAU + tt * (swirl * (r2 - .3));
      const rad = spread * (.25 + .75 * Math.sqrt(r3));
      return [cx(tt) + Math.cos(an) * rad + fn1(tt * .3 + i, seed + i) * 40, cy(tt) + Math.sin(an) * rad * .45 + fn1(tt * .27 + i * 3, seed + i + 50) * 30];
    };
    const p0 = P(t), p1 = P(t + .08);
    const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    fish(p0[0], p0[1], ang, len * (.75 + .5 * r4), col, light, a, t, i);
  }
}

// ======================= ANGLERFISH (friendly storyteller) =======================
function angler(o) {
  const { x, y, s, t, a = 1, dir = 1, mouth = .5, lure = 1 } = o;
  if (a <= 0.003) return;
  push(x, y, Math.sin(t * .5) * .05, s * dir, a, s);
  // tail fin
  const tw = Math.sin(t * 2.2) * .15;
  wash(smoothPath([[.85, 0], [1.4, -.45 + tw], [1.3, 0], [1.4, .45 + tw]], true), '#3b2d55', 1, .02, '#1a1030', 2 / s);
  // body
  const body = smoothPath([[-1, -.1], [-.7, -.75], [0, -.95], [.7, -.6], [.95, 0], [.7, .55], [0, .8], [-.7, .6], [-1.02, .15]], true);
  const g = L.createRadialGradient(-.2, -.4, .1, 0, 0, 1.1); g.addColorStop(0, '#6a5a8c'); g.addColorStop(.7, '#3a2b5a'); g.addColorStop(1, '#241a3e');
  wash(body, g, 1, .02, '#120a24', 2.5 / s);
  skin(body, [-1, -1, 1, .85], { t, seed: 2, sc: .16, lw: .012, scCol: 'rgb(170,150,220)', scA: .22, hue: 260, stip: 90, dotR: .04, rings: 6, ringR: .07, ringCol: 'rgb(220,200,255)', dots: 14, dotCol: [160, 255, 210] });
  // speckles
  for (let i = 0; i < 18; i++) { const an = hash1(i) * TAU, rr = Math.sqrt(hash1(i + 50)) * .7; dot(L, Math.cos(an) * rr, Math.sin(an) * rr * .8, .03, '#9b8cc0', .4); }
  // little pectoral fin
  wash(smoothPath([[.1, .2], [.45, .45 + Math.sin(t * 3) * .1], [.5, .15]], true), '#57487a', 1, .01);
  // mouth
  const mo = .12 + .3 * mouth;
  const m = new Path2D(); m.moveTo(-1.0, .05); m.quadraticCurveTo(-.55, .05 - mo * .3, -.25, .12); m.quadraticCurveTo(-.55, .12 + mo, -1.0, .05 + mo * .5); m.closePath();
  wash(m, '#12081e', 1, .005);
  for (let i = 0; i < 5; i++) { const u = .1 + i * .18; const tx = -1 + u * .7; L.save(); L.globalAlpha = A() * .9; L.fillStyle = '#efe6d8'; L.beginPath(); L.moveTo(tx - .03, .06 - u * .05); L.lineTo(tx, .13 - u * .03); L.lineTo(tx + .03, .06 - u * .05); L.fill(); L.restore(); }
  // eye (big, curious)
  dot(L, -.45, -.3, .17, '#f2ecdc', 1); dot(L, -.49, -.3, .11, '#120a20', 1); glow(-.52, -.35, .04, [255, 255, 255], .9);
  // illicium + lure
  const lx = -1.25 + Math.sin(t * .8) * .12, ly = -1.35 + Math.cos(t * .7) * .08;
  const st = [[-.2, -.9], [-.6, -1.6], [lx, ly]];
  L.save(); L.globalAlpha = A(); L.strokeStyle = '#4b3c6b'; L.lineWidth = .05; L.lineCap = 'round'; L.beginPath(); L.moveTo(st[0][0], st[0][1]); L.quadraticCurveTo(st[1][0], st[1][1], st[2][0], st[2][1]); L.stroke(); L.restore();
  const lp = .75 + .25 * Math.sin(t * 1.7);
  glow(lx, ly, .75 * lure, [255, 220, 140], .5 * lp * lure); glow(lx, ly, .16, [255, 250, 210], 1 * lure);
  pop();
}

// ======================= BUBBLES =======================
function bubble(x, y, r, a = 1, glyph = null, t = 0) {
  if (a <= .003) return;
  push(x, y, 0, 1, a);
  const p = new Path2D(); p.arc(0, 0, r, 0, TAU);
  L.save(); L.globalAlpha = A() * .12; L.fillStyle = '#cfefff'; L.fill(p); L.restore();
  const px = 1 / Math.max(1e-6, Math.hypot(E.getTransform().a, E.getTransform().b) / LSC);
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .5); E.strokeStyle = 'rgb(190,235,255)'; E.lineWidth = Math.max(px, r * .05); E.beginPath(); E.arc(0, 0, r, 0, TAU); E.stroke();
  E.globalAlpha = clamp(A() * .8); E.lineWidth = Math.max(1.5 * px, r * .08); E.beginPath(); E.arc(0, 0, r * .75, PI * 1.1, PI * 1.45); E.stroke(); E.restore();
  if (glyph) { E.save(); E.globalCompositeOperation = 'lighter'; glyph(r, t); E.restore(); }
  pop();
}
// tiny glyph painters (draw on E in bubble-local coords)
const GLYPHS = {
  moon(r) { E.globalAlpha = clamp(A() * .9); E.fillStyle = 'rgb(255,230,170)'; E.beginPath(); E.arc(0, 0, r * .45, 0, TAU); E.fill(); E.globalCompositeOperation = 'destination-out'; E.beginPath(); E.arc(r * .2, -r * .12, r * .4, 0, TAU); E.fill(); },
  star(r, t) { E.globalAlpha = clamp(A() * .9); E.fillStyle = 'rgb(255,240,200)'; E.beginPath(); for (let i = 0; i < 10; i++) { const an = -PI / 2 + i * PI / 5 + t * .2, rr = i % 2 ? r * .2 : r * .5; E.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } E.fill(); },
  boat(r) { E.globalAlpha = clamp(A() * .85); E.strokeStyle = 'rgb(255,225,180)'; E.lineWidth = r * .08; E.beginPath(); E.moveTo(-r * .45, r * .1); E.lineTo(r * .45, r * .1); E.lineTo(r * .3, r * .3); E.lineTo(-r * .3, r * .3); E.closePath(); E.moveTo(0, r * .1); E.lineTo(0, -r * .45); E.lineTo(r * .3, 0); E.lineTo(0, 0); E.stroke(); },
  heart(r) { E.globalAlpha = clamp(A() * .85); E.fillStyle = 'rgb(255,160,180)'; E.beginPath(); E.moveTo(0, r * .35); E.bezierCurveTo(-r * .6, -r * .05, -r * .3, -r * .5, 0, -r * .2); E.bezierCurveTo(r * .3, -r * .5, r * .6, -r * .05, 0, r * .35); E.fill(); },
  wave(r) { E.globalAlpha = clamp(A() * .85); E.strokeStyle = 'rgb(160,240,255)'; E.lineWidth = r * .08; E.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20; E.lineTo((u - .5) * r * 1.1, Math.sin(u * TAU * 1.5) * r * .15); } E.stroke(); },
  house(r) { E.globalAlpha = clamp(A() * .9); E.strokeStyle = 'rgb(255,220,160)'; E.lineWidth = r * .07; E.beginPath(); E.moveTo(-r * .35, r * .35); E.lineTo(-r * .35, -r * .05); E.lineTo(0, -r * .4); E.lineTo(r * .35, -r * .05); E.lineTo(r * .35, r * .35); E.closePath(); E.stroke(); E.fillStyle = 'rgb(255,200,120)'; E.fillRect(-r * .1, r * .02, r * .2, r * .18); },
  lights(r, t) { for (let i = 0; i < 6; i++) { const u = i / 5; const xx = (u - .5) * r * 1.2, yy = -r * .1 + Math.sin(u * PI) * r * .25; E.globalAlpha = clamp(A() * (.6 + .4 * Math.sin(t * 2 + i))); E.fillStyle = `hsl(${i * 55},90%,70%)`; E.beginPath(); E.arc(xx, yy, r * .07, 0, TAU); E.fill(); } },
  glass(r) { E.globalAlpha = clamp(A() * .85); E.strokeStyle = 'rgb(255,230,200)'; E.lineWidth = r * .06; E.beginPath(); E.moveTo(-r * .3, -r * .3); E.lineTo(r * .3, -r * .3); E.lineTo(0, 0); E.closePath(); E.moveTo(0, 0); E.lineTo(0, r * .3); E.moveTo(-r * .15, r * .3); E.lineTo(r * .15, r * .3); E.stroke(); },
  note(r) { E.globalAlpha = clamp(A() * .85); E.fillStyle = 'rgb(220,240,255)'; E.beginPath(); E.ellipse(-r * .1, r * .2, r * .14, r * .1, -.4, 0, TAU); E.fill(); E.fillRect(r * .02, -r * .35, r * .06, r * .55); },
};

// ======================= COAT (swimming like a ray) =======================
function coat(o) {
  const { x, y, s, t, a = 1, flap = 1, rot = 0 } = o;
  if (a <= .003) return;
  push(x, y, rot, s, a);
  const f = Math.sin(t * 2.4) * .35 * flap;
  const body = smoothPath([[-.35, -.95], [0, -.8], [.35, -.95], [.48, -.6], [.52, .2], [.6, .95], [0, 1.0], [-.6, .95], [-.52, .2], [-.48, -.6]], true);
  const g = L.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, '#c9935a'); g.addColorStop(1, '#8e5f34');
  // sleeves as wings
  for (const sx of [-1, 1]) {
    const sl = smoothPath([[sx * .42, -.7], [sx * 1.25, -.55 - f * sx * sx], [sx * 1.45, -.2 - f], [sx * 1.25, -.1 - f * .8], [sx * .5, -.2]], true);
    wash(sl, '#a87444', 1, .02, '#4e2d14', 2 / s);
  }
  wash(body, g, 1, .02, '#4e2d14', 2.2 / s);
  skin(body, [-.6, -1, .6, 1], { t, seed: 7, bands: 3, bandCol: 'rgb(255,220,160)', bandA: .1, stip: 50, dotR: .02 });
  // lapels + belt + buttons
  lline([[-.35, -.95], [-.05, -.2], [.0, .95]], '#5a3519', .55, .03);
  lline([[.35, -.95], [.05, -.2]], '#5a3519', .55, .03);
  L.save(); L.globalAlpha = A() * .8; L.fillStyle = '#5c3a1c'; L.fillRect(-.52, .02, 1.04, .1); L.restore();
  for (let i = 0; i < 3; i++) dot(L, .17, -.4 + i * .2, .035, '#3a220e', .9);
  // bioluminescent stitching
  const st = []; for (let i = 0; i <= 30; i++) { const u = i / 30; st.push([lerp(-.55, .55, u), .97 + Math.sin(u * 20) * .01]); }
  eline(st, GOLD, .35, .02);
  pop();
}

// ======================= OCTOPUS =======================
function octopus(o) {
  const { x, y, s, t, a = 1, hue = 330, reach = 0, look = 0 } = o;
  if (a <= .003) return;
  push(x, y, Math.sin(t * .5) * .06, s, a);
  const c1 = hsla(hue, 55, 55, 1), c2 = hsla(hue, 50, 32, 1);
  for (let i = 0; i < 8; i++) {
    const base = (i - 3.5) * .16; const pts = [];
    for (let k = 0; k <= 26; k++) {
      const v = k / 26; const ext = (i === 6 ? reach : 0);
      const ang = PI / 2 + (i - 3.5) * .28 * (1 + v) + Math.sin(t * 1.3 - v * 5 + i) * .5 * v - ext * 1.3 * v;
      const prev = pts.length ? pts[pts.length - 1] : [base, .35];
      pts.push(k ? [prev[0] + Math.cos(ang) * .07 * (1 + ext * .8), prev[1] + Math.sin(ang) * .07 * (1 + ext * .8)] : prev);
    }
    for (let k = 0; k < pts.length - 1; k++) lline([pts[k], pts[k + 1]], c1, .9, .14 * (1 - k / 28) + .01);
    for (let k = 3; k < pts.length; k += 3) glow(pts[k][0], pts[k][1] + .02, .03, hsl2rgb(hue - 40, 90, 75), .6);
  }
  const mantle = smoothPath([[-.42, .35], [-.5, -.1], [-.3, -.6], [0, -.72], [.3, -.6], [.5, -.1], [.42, .35], [0, .45]], true);
  const g = L.createRadialGradient(-.1, -.3, .05, 0, 0, .7); g.addColorStop(0, hsla(hue, 70, 75, 1)); g.addColorStop(1, c1);
  wash(mantle, g, 1, .015, c2, 2 / s);
  skin(mantle, [-.5, -.75, .5, .45], { t, seed: 5, rings: 9, ringR: .05, ringCol: hsla(hue + 40, 90, 85, 1), hue: hue + 30, stip: 30, dotR: .02, iri: .8 });
  for (let i = 0; i < 10; i++) glow((hash1(i) - .5) * .7, -.5 + hash1(i + 3) * .7, .04, hsl2rgb(hue + 20, 90, 80), .5);
  for (const sx of [-1, 1]) { dot(L, sx * .18, .05, .085, '#fff6ea', 1); dot(L, sx * .18 + look * .03, .07, .045, '#1a0a14', 1); }
  pop();
}

// ======================= HERMIT CRAB =======================
function hermit(o) {
  const { x, y, s, t, a = 1, items = 0 } = o;
  if (a <= .003) return;
  push(x, y, 0, s, a);
  // legs
  for (let i = 0; i < 3; i++) {
    const ph = t * 4 + i * 2;
    lline([[-.35 - i * .12, .25], [-.6 - i * .15, .1 + Math.sin(ph) * .05], [-.75 - i * .12, .45]], '#d4623a', 1, .07);
  }
  // shell
  const sh = smoothPath([[-.6, .35], [-.75, -.2], [-.4, -.7], [.15, -.75], [.6, -.35], [.65, .2], [.2, .42]], true);
  const g = L.createRadialGradient(-.1, -.3, .1, 0, 0, .9); g.addColorStop(0, '#f6dcc0'); g.addColorStop(1, '#b98a6e');
  wash(sh, g, 1, .02, '#5c3a2a', 2 / s);
  skin(sh, [-.8, -.8, .7, .45], { t, seed: 9, bands: 4, bandCol: 'rgb(200,120,90)', bandA: .25, rings: 7, ringR: .06, ringCol: 'rgb(255,230,210)', hue: 20, stip: 40, dotR: .02 });
  lline(spiralPts(.05, -.18, .42, 2.3, 1, 0, 80), '#7a4c38', .6, .035);
  eline(spiralPts(.05, -.18, .42, 2.3, 1, 0, 80), [255, 200, 160], .12, .03);
  // claw + eyestalks
  wash(smoothPath([[-.65, .15], [-1.0, .05], [-1.1, .25], [-.9, .35], [-.65, .35]], true), '#e0703e', 1, .01, '#6a2a14', 1.5 / s);
  for (const k of [0, 1]) { const ex = -.75 - k * .12, ey = -.25 + Math.sin(t * 2 + k) * .04; lline([[-.6, .05], [ex, ey]], '#d4623a', 1, .04); dot(L, ex, ey, .06, '#1a0a08', 1); glow(ex - .01, ey - .02, .02, [255, 255, 255], .8); }
  // belongings stacked on shell (arriving one by one)
  const stack = [
    (u) => { const p = new Path2D(); p.arc(0, 0, .12, 0, TAU); wash(p, '#eef4ff', 1, .01, '#8090a8', 1 / s); glow(0, 0, .3, [220, 240, 255], .4); }, // pearl
    (u) => { const p = new Path2D(); p.moveTo(-.18, -.1); p.lineTo(.18, -.1); p.quadraticCurveTo(.16, .14, 0, .14); p.quadraticCurveTo(-.16, .14, -.18, -.1); wash(p, '#f2f0ea', 1, .01, '#6a7a9a', 1 / s); lline(spiralPts(.2, 0, .07, .5, 1, -PI / 2, 10), '#6a7a9a', .8, .025); }, // teacup
    (u) => { const p = new Path2D(); p.rect(-.1, -.14, .2, .26); wash(p, '#c58a3a', 1, .01, '#5a3a10', 1 / s); glow(0, 0, .4, GOLD, .6); }, // lantern
    (u) => { const p = smoothPath([[-.05, -.2], [.06, -.2], [.06, .05], [.2, .1], [.2, .18], [-.05, .16]], true); wash(p, '#7a6ad0', 1, .01, '#302468', 1 / s); }, // sock
  ];
  let sy = -.82;
  for (let i = 0; i < stack.length; i++) {
    const u = clamp(items - i); if (u <= 0) break;
    const fy = sy - (1 - easeOut(u)) * 2.5;
    push(.05 + (i % 2 ? .06 : -.05) + Math.sin(t * 1.5 + i) * .02 * u, fy, Math.sin(t + i) * .1, 1, ease(u * 2)); stack[i](u); pop();
    sy -= .28;
  }
  pop();
}

// ======================= SEAHORSE =======================
function seahorse(o) {
  const { x, y, s, t, a = 1, hue = 45, dir = 1, curl = 1 } = o;
  if (a <= .003) return;
  push(x, y, Math.sin(t * .7 + hue) * .08, s * dir, a, s);
  // spine points from head down to tail curl
  const sp = [];
  for (let i = 0; i <= 30; i++) {
    const u = i / 30;
    if (u < .65) { const v = u / .65; sp.push([.12 * Math.sin(v * PI * 1.1 + .3), -.9 + v * 1.4]); }
    else { const v = (u - .65) / .35; const an = PI * .1 + v * PI * 1.6 * curl; const r = .22 * (1 - v * .55); sp.push([-.05 - Math.cos(an) * r + .22 * (1 - curl) * v, .5 + Math.sin(an) * r * .9 + (1 - curl) * v * .4]); }
  }
  const wid = u => u < .08 ? .12 : u < .55 ? .17 * Math.sin(PI * (u - .02) / .6) + .06 : .07 * (1 - (u - .55) / .45) + .015;
  const left = [], right = [];
  for (let i = 0; i < sp.length; i++) {
    const p = sp[i], q = sp[Math.min(i + 1, sp.length - 1)], pp = sp[Math.max(i - 1, 0)];
    const dx = q[0] - pp[0], dy = q[1] - pp[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = wid(i / 30);
    left.push([p[0] + nx * w, p[1] + ny * w]); right.push([p[0] - nx * w, p[1] - ny * w]);
  }
  const col = hsla(hue, 70, 58, 1);
  const shb = smoothPath([...left, ...right.reverse()], true);
  wash(shb, col, 1, .015, hsla(hue, 60, 28, 1), 2 / s);
  skin(shb, [-.4, -1, .4, .8], { t, seed: hue, sc: .09, lw: .012, scCol: hsla(hue, 60, 25, 1), scA: .4, hue: hue + 40, dots: 12, dotR: .025, dotCol: hsl2rgb(hue + 150, 90, 75) });
  // head + snout + coronet
  wash(smoothPath([[.05, -1.02], [.3, -.98], [.62, -.86], [.64, -.78], [.3, -.76], [.15, -.65], [-.05, -.8]], true), col, 1, .01, hsla(hue, 60, 28, 1), 2 / s);
  wash(smoothPath([[.02, -1.0], [.05, -1.18], [.12, -1.1], [.15, -1.2], [.18, -1.0]], true), hsla(hue, 70, 70, 1), 1, .005);
  // dorsal fin flutter
  const fpts = []; for (let i = 0; i <= 8; i++) fpts.push([-.17 - .12 * Math.sin(i / 8 * PI) * (1 + .3 * Math.sin(t * 14 + i)), -.25 + i * .05]);
  lline(fpts, hsla(hue + 20, 80, 75, 1), .7, .02);
  // rings
  for (let i = 3; i < 26; i += 2) { const p = left[i], q = right[30 - i]; if (q) lline([p, q], hsla(hue, 50, 35, 1), .35, .015); }
  dot(L, .16, -.9, .045, '#170c04', 1); glow(.15, -.92, .02, [255, 255, 255], .9);
  for (let i = 4; i < 28; i += 4) glow(sp[i][0], sp[i][1], .05, hsl2rgb(hue, 90, 70), .45);
  pop();
}

// ======================= GIANT CLAM =======================
function clam(o) {
  const { x, y, s, t, a = 1, open = 1 } = o;
  if (a <= .003) return;
  push(x, y, 0, s, a);
  const op = clamp(open);
  const lower = new Path2D(); lower.moveTo(-1, 0);
  for (let i = 0; i <= 14; i++) { const u = i / 14; lower.lineTo(-1 + 2 * u, (i % 2 ? .1 : -.02)); }
  lower.quadraticCurveTo(.8, .7, 0, .75); lower.quadraticCurveTo(-.8, .7, -1, 0); lower.closePath();
  // mantle (glowing)
  if (op > .02) {
    const mh = .5 * op; const m = new Path2D(); m.moveTo(-.95, 0);
    for (let i = 0; i <= 30; i++) { const u = i / 30; m.lineTo(-.95 + 1.9 * u, -mh * Math.sin(PI * u) - .06 * Math.sin(u * 40 + t) * op); }
    m.lineTo(.95, .05); m.lineTo(-.95, .05); m.closePath();
    const g = L.createLinearGradient(0, -mh, 0, 0); g.addColorStop(0, '#36c6c0'); g.addColorStop(1, '#1d5f8a');
    wash(m, g, 1, .01);
    skin(m, [-.95, -mh - .06, .95, .05], { t, seed: 5, rings: 14, ringR: .04, ringCol: 'rgb(200,255,250)', hue: 170, dots: 20, dotR: .015, dotCol: [140, 255, 230], iri: .6 });
    for (let i = 0; i < 26; i++) { const u = hash1(i), v = hash1(i + 40); glow(-.85 + 1.7 * u, -mh * Math.sin(PI * u) * v * .9, .05, [120, 255, 235], .6 * op * (.6 + .4 * Math.sin(t * 1.5 + i))); }
    glow(0, -mh * .3, .25, [230, 240, 255], .5 * op);
  }
  // upper shell rotates down as it closes
  push(0, 0, 0, 1, 1, 1);
  const up = new Path2D(); up.moveTo(-1, 0);
  const uh = (.15 + .85 * op);
  for (let i = 0; i <= 14; i++) { const u = i / 14; up.lineTo(-1 + 2 * u, (i % 2 ? -.1 : .02) - (1 - op) * 0); }
  up.quadraticCurveTo(.8, -.75 * uh - .1, 0, -.85 * uh - .12); up.quadraticCurveTo(-.8, -.75 * uh - .1, -1, 0);
  L.save(); L.translate(0, -.5 * op); L.scale(1, 1);
  const g2 = L.createLinearGradient(0, -1, 0, 0); g2.addColorStop(0, '#b8a7c9'); g2.addColorStop(1, '#6f6390');
  L.restore();
  pop();
  // draw upper shell lifted by op
  push(0, -.45 * op, 0, 1, 1, .3 + .7 * op);
  const ush = new Path2D(); ush.moveTo(-1, .05);
  for (let i = 0; i <= 14; i++) { const u = i / 14; ush.lineTo(-1 + 2 * u, (i % 2 ? -.06 : .06)); }
  ush.quadraticCurveTo(.85, -.8, 0, -.85); ush.quadraticCurveTo(-.85, -.8, -1, .05); ush.closePath();
  wash(ush, '#8e7fb0', 1, .01, '#3a2f5c', 2 / s);
  skin(ush, [-1, -.85, 1, .06], { t, seed: 2, bands: 5, bandCol: 'rgb(230,210,255)', bandA: .14, stip: 60, dotR: .015, dots: 10, dotR: .02, dotCol: [190, 160, 255], sc: .12, scCol: 'rgb(60,40,110)', scA: .2, lw: .01 });
  for (let k = 0; k < 5; k++) lline([[(k - 2) * .38, -.05], [(k - 2) * .2, -.7]], '#c9bce0', .4, .02);
  pop();
  wash(lower, '#7d6ea6', 1, .01, '#2f2550', 2 / s);
  skin(lower, [-1, -.05, 1, .75], { t, seed: 3, bands: 4, bandCol: 'rgb(230,210,255)', bandA: .14, stip: 50, dotR: .015, sc: .12, scCol: 'rgb(60,40,110)', scA: .2, lw: .01 });
  for (let k = 0; k < 5; k++) lline([[(k - 2) * .38, .05], [(k - 2) * .2, .62]], '#c9bce0', .4, .02);
  pop();
}

// ======================= ANEMONE / CORAL POLYP =======================
function anemone(o) {
  const { x, y, s, t, a = 1, retract = 0, hue = 300, n = 14, glowA = 1 } = o;
  if (a <= .003) return;
  push(x, y, 0, s, a);
  const stalkH = .6 * (1 - .4 * retract);
  const st = smoothPath([[-.25, 0], [-.18, -stalkH], [.18, -stalkH], [.25, 0]], true);
  wash(st, hsla(hue, 40, 45, 1), 1, .01, hsla(hue, 40, 25, 1), 1.5 / s);
  skin(st, [-.25, -stalkH, .25, 0], { t, seed: hue, bands: 4, bandCol: hsla(hue + 40, 80, 75, 1), bandA: .3, dots: 6, dotR: .025, dotCol: hsl2rgb(hue + 60, 90, 75), stip: 20, dotR: .02 });
  const ext = 1 - retract;
  for (let i = 0; i < n; i++) {
    const an = -PI / 2 + (i / (n - 1) - .5) * 2.4 * (0.5 + .5 * ext); const pts = []; const Ln = (.4 + .3 * hash1(i)) * (.15 + .85 * ext);
    for (let k = 0; k <= 10; k++) { const v = k / 10; pts.push([Math.cos(an) * Ln * v * 1.2 + Math.sin(t * 1.2 + i + v * 3) * .06 * v, -stalkH + Math.sin(an) * Ln * v - .05]); }
    lline(pts, hsla(hue + 20, 60, 65, 1), .8, .05);
    glow(pts[10][0], pts[10][1], .07, hsl2rgb(hue + 30, 90, 75), .7 * glowA * (ext * .8 + .2));
  }
  pop();
}

// ======================= SEA STAR =======================
function seastar(o) {
  const { x, y, s, t, a = 1, rot = 0, lift = [0, 0, 0, 0, 0], hue = 20 } = o;
  if (a <= .003) return;
  push(x, y, rot, s, a);
  const pts = [];
  for (let i = 0; i < 10; i++) { const an = -PI / 2 + i * PI / 5; const r = i % 2 ? .38 : 1 * (1 - .25 * (lift[i / 2] || 0)); const curlA = i % 2 ? 0 : (lift[i / 2] || 0) * .3; pts.push([Math.cos(an + curlA) * r, Math.sin(an + curlA) * r]); }
  const p = smoothPath(pts, true);
  wash(p, hsla(hue, 75, 58, 1), 1, .02, hsla(hue, 70, 28, 1), 2 / s);
  skin(p, [-1, -1, 1, 1], { t, seed: 11, stip: 140, dotR: .03, stipCol: hsla(hue, 70, 25, 1), rings: 12, ringR: .06, ringCol: hsla(hue + 30, 90, 85, 1), hue: hue + 180, dots: 20, dotR: .025, dotCol: hsl2rgb(hue + 190, 90, 75), bands: 2, bandCol: hsla(hue + 20, 90, 75, 1), bandA: .2 });
  for (let i = 0; i < 5; i++) { const an = -PI / 2 + i * TAU / 5; for (let k = 1; k < 5; k++) glow(Math.cos(an) * k * .18, Math.sin(an) * k * .18, .05, hsl2rgb(hue + 20, 95, 75), .5); }
  pop();
}

// ======================= MANTA RAY =======================
function manta(o) {
  const { x, y, s, t, a = 1, ang = 0, seed = 0 } = o;
  if (a <= .003) return;
  push(x, y, ang, s, a);
  const f = Math.sin(t * 1.3 + seed) * .35;
  const p = smoothPath([[.9, 0], [.6, -.18], [.1, -.35], [-.15, -1.1 - f * .3], [-.3, -1.15 - f * .4], [-.35, -.35], [-.55, -.08], [-.55, .08], [-.35, .35], [-.3, 1.15 + f * .4], [-.15, 1.1 + f * .3], [.1, .35], [.6, .18]], true);
  const g = L.createLinearGradient(-.3, -1, -.3, 1); g.addColorStop(0, '#1c2a52'); g.addColorStop(.5, '#2d4880'); g.addColorStop(1, '#1c2a52');
  wash(p, g, 1, .015, '#0a1230', 2 / s);
  skin(p, [-.6, -1.2, .95, 1.2], { t, seed, bands: 5, bandCol: 'rgb(150,190,255)', bandA: .12, dots: 24, dotR: .025, dotCol: [140, 230, 255], iri: .8, hue: 200, stip: 60 });
  lline([[-.5, 0], [-1.6, Math.sin(t * 1.5 + seed) * .1]], '#1c2a52', .8, .03);
  for (const sy of [-1, 1]) wash(smoothPath([[.85, sy * .05], [1.1, sy * .14], [1.05, sy * .22], [.8, sy * .15]], true), '#2d4880', 1, .01);
  for (let i = 0; i < 14; i++) { const u = hash1(i + seed * 20); const v = (hash1(i + 33) - .5) * 1.6; glow(.4 - u * .7, v * (1 - u * .2) * .7, .03, PALE, .5); }
  eline([[.5, -.15], [-.1, -.7], [-.25, -1.05]], [160, 210, 255], .2, .015);
  eline([[.5, .15], [-.1, .7], [-.25, 1.05]], [160, 210, 255], .2, .015);
  pop();
}

// ======================= DOOR (ornamental arch) =======================
function door(o) {
  const { x, y, s, t, a = 1, open = 0, light = 1, sign = 0, signFlip = 0 } = o;
  if (a <= .003) return;
  push(x, y, 0, s, a);
  const arch = new Path2D(); arch.moveTo(-.5, 0); arch.lineTo(-.5, -1.0); arch.arc(0, -1.0, .5, PI, 0); arch.lineTo(.5, 0); arch.closePath();
  // inner light
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * light * (.06 + .2 * open));
  const g = E.createLinearGradient(0, -1.5, 0, 0); g.addColorStop(0, 'rgb(255,226,170)'); g.addColorStop(1, 'rgb(240,150,90)');
  E.fillStyle = g; E.fill(arch); E.restore();
  glow(0, -.8, 1.4, [255, 200, 140], .16 * light * (.3 + .7 * open));
  // door leaf (swings open -> narrows)
  const lw = 1 - open * .92;
  if (lw > .02) {
    const leaf = new Path2D(); leaf.moveTo(-.5, 0); leaf.lineTo(-.5, -1.0); leaf.arc(0, -1.0, .5, PI, 0); leaf.lineTo(.5, 0); leaf.closePath();
    L.save(); L.translate(-.5, 0); L.scale(lw, 1); L.translate(.5, 0);
    const lg = L.createLinearGradient(-.5, 0, .5, 0); lg.addColorStop(0, '#2b3a5c'); lg.addColorStop(1, '#1a2440');
    L.globalAlpha = A() * .95; L.fillStyle = lg; L.fill(leaf);
    L.restore(); push(-.5, 0, 0, lw, 1, 1); push(.5, 0); skin(leaf, [-.5, -1.5, .5, 0], { t, seed: 17, sc: .12, lw: .008, scCol: 'rgb(140,170,230)', scA: .3, hue: 210, shim: .7, dots: 6, dotR: .02, dotCol: GOLD }); pop(); pop(); L.save(); L.translate(-.5, 0); L.scale(lw, 1); L.translate(.5, 0);
    L.globalAlpha = A() * .4; L.strokeStyle = '#8aa0c8'; L.lineWidth = .015;
    for (let k = 0; k < 4; k++) { L.beginPath(); L.moveTo(-.4 + k * .27, -.05); L.lineTo(-.4 + k * .27, -1.1 - Math.sin((k + .5) / 4 * PI) * .3); L.stroke(); }
    L.restore();
    glow(-.5 + lw * .8, -.55, .05, GOLD, .9 * light); // handle / keyhole glint
  }
  // ornamental frame: spirals and dots (Song of the Sea knotwork feel)
  L.save(); L.globalAlpha = A() * .9; L.strokeStyle = '#c8d6f0'; L.lineWidth = .035; L.stroke(arch); L.restore();
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .35); E.strokeStyle = 'rgb(200,230,255)'; E.lineWidth = .02; E.stroke(arch); E.restore();
  for (const sx of [-1, 1]) {
    eline(spiralPts(sx * .62, -.1, .14, 2, sx, t * .3), [200, 230, 255], .5, .018);
    eline(spiralPts(sx * .62, -.6, .1, 1.7, -sx, -t * .25), [200, 230, 255], .4, .016);
    for (let k = 0; k < 7; k++) glow(sx * .56, -.25 - k * .14, .02, [220, 240, 255], .7 * (.6 + .4 * Math.sin(t * 2 + k)));
  }
  for (let k = 0; k < 9; k++) { const an = PI + k / 8 * PI; glow(Math.cos(an) * .58, -1.0 + Math.sin(an) * .58, .022, GOLD, .7 * (.6 + .4 * Math.sin(t * 1.5 + k))); }
  // little sign hanging on the door
  if (sign > .01) {
    push(0, -.95, Math.sin(t * 1.2) * .06, 1, sign);
    lline([[-.12, -.12], [0, -.22], [.12, -.12]], '#d8c8a0', 1, .012);
    const sc = Math.cos(signFlip * PI);
    L.save(); L.scale(Math.abs(sc) < .02 ? .02 : sc, 1);
    const sp = new Path2D(); sp.rect(-.2, -.12, .4, .16); L.globalAlpha = A(); L.fillStyle = '#efe4c8'; L.fill(sp); L.strokeStyle = '#6a5030'; L.lineWidth = .01; L.stroke(sp);
    L.fillStyle = '#3a2a18'; L.scale(.004, .004); L.font = 'italic 600 24px Corm'; L.textAlign = 'center'; L.textBaseline = 'middle';
    L.fillText(signFlip < .5 ? 'open' : 'closed', 0, -10);
    L.restore();
    pop();
  }
  pop();
}

// ======================= HOME PROPS =======================
function bed(o) {
  const { x, y, s, t, a = 1, turn = 0 } = o; if (a <= .003) return;
  push(x, y + Math.sin(t * .6) * 8, Math.sin(t * .4) * .03, s, a);
  // legs & frame
  wash(polyPath([[-1, -.1], [-.92, -.1], [-.92, .35], [-1, .35]]), '#6a4630', 1, .01);
  wash(polyPath([[.92, -.1], [1, -.1], [1, .35], [.92, .35]]), '#6a4630', 1, .01);
  wash(smoothPath([[-1.05, -.15], [-1.05, -.75], [-.9, -.85], [-.78, -.75], [-.78, -.15]], true), '#7a5236', 1, .01, '#3a2414', 1.5 / s); // headboard
  wash(polyPath([[-1, -.1], [1, -.1], [1, .1], [-1, .1]]), '#80583a', 1, .01, '#3a2414', 1.5 / s);
  // mattress + quilt
  wash(smoothPath([[-.92, -.35], [.95, -.35], [1.0, -.1], [-.92, -.1]], true), '#cfc4b4', 1, .01);
  const q = smoothPath([[-.45, -.42], [.98, -.4], [1.05, -.05], [.9, .08], [-.45, .02]], true);
  wash(q, '#4f6fa8', 1, .015, '#22365e', 1.5 / s);
  skin(q, [-.45, -.45, 1.05, .1], { t, seed: 8, sc: .1, lw: .007, scCol: 'rgb(200,215,255)', scA: .35, hue: 210, shim: 1, rings: 10, ringR: .035, ringCol: 'rgb(230,240,255)', dots: 10, dotR: .015, dotCol: [255, 214, 150], bands: 2, bandCol: 'rgb(255,220,170)', bandA: .1 });
  L.save(); L.clip(q); for (let k = 0; k < 6; k++) lline(spiralPts(-.2 + k * .25, -.18, .09, 1.6, 1, t * .1 + k), '#c8d8ff', .5, .012); L.restore();
  // the quilt corner folds back, glowing invitingly
  const tw = .15 + .45 * turn;
  const fc = smoothPath([[-.45, -.42], [-.45 + tw * 1.6, -.42], [-.45 + tw * .9, -.1 + tw * .1], [-.45, -.12]], true);
  wash(fc, '#d8c8b0', 1, .005, '#8a7860', 1 / s);
  glow(-.45 + tw * .8, -.3, .45 + turn * .15, [255, 210, 150], .14 + .1 * turn);
  for (let k = 0; k < 3; k++) eline(spiralPts(-.95 + k * .085, -.55 - k * .06, .05, 1.5, 1, t * .2 + k), [255, 220, 170], .4, .01);
  // jellyfish pillow
  const pl = smoothPath([[-.9, -.38], [-.85, -.58], [-.55, -.62], [-.5, -.4]], true);
  wash(pl, '#f4d8ec', 1, .01, '#a07090', 1 / s); glow(-.7, -.5, .3, PINK, .35);
  // ropes of kelp tying it to nothing
  lline([[-.95, -.8], [-1.1, -1.4], [-1.0, -2.2]], '#3a6a4a', .5, .02);
  pop();
}
function fridge(o) {
  const { x, y, s, t, a = 1, ajar = .3 } = o; if (a <= .003) return;
  push(x, y + Math.sin(t * .5 + 2) * 10, Math.sin(t * .35 + 1) * .05, s, a);
  const b = smoothPath([[-.4, -1], [.4, -1], [.45, -.9], [.45, .9], [.4, 1], [-.4, 1], [-.45, .9], [-.45, -.9]], true);
  wash(b, '#bfe3d6', 1, .01, '#4e7a70', 2 / s);
  skin(b, [-.45, -1, .45, 1], { t, seed: 6, sc: .1, lw: .008, scCol: 'rgb(90,150,140)', scA: .25, hue: 170, shim: .7, stip: 40, dotR: .015, dots: 8, dotR: .02, dotCol: [180, 255, 240] });
  // light spilling from the gap
  const gap = .04 + ajar * .25;
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * (.05 + .08 * ajar));
  const g = E.createLinearGradient(.45, 0, 2.4, 0); g.addColorStop(0, 'rgba(255,236,200,1)'); g.addColorStop(1, 'rgba(210,240,255,0)');
  E.fillStyle = g; E.beginPath(); E.moveTo(.45, -.95); E.lineTo(2.5, -1.9); E.lineTo(2.5, 1.9); E.lineTo(.45, .95); E.fill(); E.restore();
  glow(.45, 0, .6, [255, 235, 200], .12 + .1 * ajar);
  for (let i = 0; i < 14; i++) { const u = (t * .04 + hash1(i + 3)) % 1; const xx = .5 + u * 1.9, yy = (hash1(i + 9) - .5) * (.9 + u * 1.8); edot(xx, yy + Math.sin(t + i) * .03, .012, [255, 240, 210], .7 * Math.sin(u * PI) * (.3 + ajar)); }
  // door (slightly open)
  L.save(); L.translate(-.45, 0); L.scale(1 - ajar * .35, 1); L.translate(.45, 0);
  const d = smoothPath([[-.43, -.98], [.43 + gap, -.97], [.47 + gap, -.88], [.47 + gap, .88], [.43 + gap, .97], [-.43, .98]], true);
  L.globalAlpha = A(); L.fillStyle = '#d4efe5'; L.fill(d); L.strokeStyle = '#4e7a70'; L.lineWidth = .015; L.stroke(d);
  L.fillStyle = '#7a9a90'; L.fillRect(.3, -.7, .05, .35); L.fillRect(.3, .05, .05, .3);
  L.beginPath(); L.moveTo(-.43, -.25); L.lineTo(.47, -.25); L.stroke();
  L.restore();
  // magnets
  dot(L, -.15, -.6, .06, '#e07a7a', 1); dot(L, .05, -.45, .05, '#e8c070', 1); edot(-.15, -.6, .025, CORAL, .7); edot(.05, -.45, .02, GOLD, .7);
  const hp = new Path2D(); hp.moveTo(-.1, .35); hp.bezierCurveTo(-.22, .22, -.15, .1, -.1, .18); hp.bezierCurveTo(-.05, .1, .02, .22, -.1, .35); L.save(); L.globalAlpha = A(); L.fillStyle = '#e0607a'; L.fill(hp); L.restore();
  // a little face, missing you
  for (const sx of [-1, 1]) lline([[sx * .12 - .06, -.02], [sx * .12, .01], [sx * .12 + .06, -.02]], '#2e4a44', .8, .018);
  lline([[-.06, .14], [0, .12], [.06, .14]], '#2e4a44', .8, .015);
  pop();
}
function plant(o) {
  const { x, y, s, t, a = 1, hue = 130, turn = 0, seed = 0, eyes = 1 } = o; if (a <= .003) return;
  push(x, y, 0, s, a);
  // leaves turning toward viewer
  for (let i = 0; i < 7; i++) {
    const an = -PI / 2 + (i - 3) * .32 + Math.sin(t * .8 + i + seed) * .08 + turn * .25; const ln = .7 + .3 * hash1(i + seed * 9);
    const tip = [Math.cos(an) * ln, -.3 + Math.sin(an) * ln];
    const lf = smoothPath([[0, -.3], [tip[0] * .5 - .12, tip[1] * .55 - .1], tip, [tip[0] * .5 + .12, tip[1] * .55 - .1]], true);
    wash(lf, hsla(hue + i * 4, 45, 42, 1), 1, .01, hsla(hue, 40, 20, 1), 1 / s);
    lline([[0, -.3], tip], hsla(hue, 50, 65, 1), .4, .01);
    skin(lf, [Math.min(0, tip[0]) - .2, Math.min(-.3, tip[1]) - .1, Math.max(0, tip[0]) + .2, -.2], { t, seed: i + seed * 9, stip: 14, dotR: .02, dots: 4, dotR: .018, dotCol: hsl2rgb(hue + 60, 90, 75), sc: .07, lw: .006, scCol: hsla(hue, 50, 25, 1), scA: .25, hue: hue + 40, shim: .7 });
  }
  const pot = polyPath([[-.32, -.32], [.32, -.32], [.24, .25], [-.24, .25]]);
  wash(pot, '#c8774a', 1, .01, '#6a3018', 1.5 / s);
  skin(pot, [-.32, -.32, .32, .25], { t, seed: seed + 4, bands: 3, bandCol: 'rgb(255,230,190)', bandA: .3, rings: 4, ringR: .04, ringCol: 'rgb(255,240,220)', hue: 30, stip: 30, dotR: .015 });
  L.save(); L.globalAlpha = A() * .8; L.fillStyle = '#b0623a'; L.fillRect(-.36, -.38, .72, .1); L.restore();
  if (eyes > .01) { for (const sx of [-1, 1]) { dot(L, sx * .09 + turn * .03, -.08, .055 * eyes, '#fff8ee', 1); dot(L, sx * .09 + turn * .05, -.07, .028 * eyes, '#2a1208', 1); } }
  pop();
}
function cottage(o) {
  const { x, y, s, t, a = 1 } = o; if (a <= .003) return;
  push(x, y, 0, s, a);
  wash(polyPath([[-.6, 0], [-.6, -.55], [0, -1.0], [.6, -.55], [.6, 0]]), '#3a4a6a', 1, .01, '#141c30', 2 / s);
  wash(polyPath([[-.72, -.5], [0, -1.08], [.72, -.5], [.62, -.44], [0, -.92], [-.62, -.44]]), '#5a4a7a', 1, .01);
  skin(polyPath([[-.6, 0], [-.6, -.55], [0, -1.0], [.6, -.55], [.6, 0]]), [-.6, -1, .6, 0], { t, seed: 13, sc: .09, lw: .007, scCol: 'rgb(200,190,255)', scA: .3, hue: 260, shim: .8, dots: 6, dotR: .015, dotCol: HONEY });
  wash(polyPath([[.3, -.85], [.42, -.85], [.42, -1.05], [.3, -1.05]]), '#3a3a5a', 1, .005);
  const wn = polyPath([[-.35, -.45], [-.1, -.45], [-.1, -.22], [-.35, -.22]]);
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .9); E.fillStyle = 'rgb(255,200,120)'; E.fill(wn); E.restore();
  glow(-.22, -.33, .6, [255, 190, 110], .5);
  wash(polyPath([[.12, 0], [.12, -.36], [.36, -.36], [.36, 0]]), '#2a2040', 1, .005);
  for (let i = 0; i < 5; i++) { const ph = (t * .25 + i / 5) % 1; bubble(.36 + Math.sin(ph * 9 + i) * .05, -1.1 - ph * 1.2, .03 + ph * .04, (1 - ph) * .9); }
  pop();
}

// ======================= CLEANERS =======================
function shrimp(o) {
  const { x, y, s, t, a = 1, dir = 1, sweep = 1, seed = 0 } = o; if (a <= .003) return;
  push(x, y, 0, s * dir, a, s);
  const sw = Math.sin(t * 3 + seed) * .4 * sweep;
  // broom
  push(-.55, .1, -.6 + sw, 1, 1);
  lline([[0, -.6], [0, .4]], '#a07040', 1, .04);
  wash(polyPath([[-.15, .4], [.15, .4], [.22, .75], [-.22, .75]]), '#d8b060', 1, .01, '#7a5a20', 1 / s);
  pop();
  // dust puffs
  for (let i = 0; i < 4; i++) { const ph = (t * .6 + i / 4 + seed) % 1; dot(L, -.9 - ph * .6, .85 - ph * .4, .06 + ph * .12, 'rgba(220,210,190,1)', .25 * (1 - ph) * sweep); }
  // body segments
  const segs = []; for (let i = 0; i < 7; i++) { const u = i / 6; segs.push([-.4 + u * 1.0, -.1 * Math.sin(u * PI) + u * u * .35]); }
  for (let i = 0; i < segs.length; i++) {
    const r = .17 * (1 - i / 9);
    const p = new Path2D(); p.ellipse(segs[i][0], segs[i][1], r * 1.1, r, .3, 0, TAU);
    wash(p, i % 2 ? '#f4efe8' : '#d8402e', 1, .005, '#6a1a10', 1 / s);
    skin(p, [segs[i][0] - r * 1.2, segs[i][1] - r, segs[i][0] + r * 1.2, segs[i][1] + r], { t, seed: i + seed * 10, sc: .07, lw: .008, scCol: i % 2 ? 'rgb(200,60,50)' : 'rgb(255,220,200)', scA: .35, hue: i % 2 ? 10 : 190, shim: 1, dots: 3, dotR: .025, dotCol: i % 2 ? [255, 120, 100] : [140, 240, 255] });
  }
  wash(smoothPath([[.6, .35], [.85, .2], [.9, .5], [.7, .55]], true), '#d8402e', 1, .005);
  // antennae
  for (const k of [0, 1]) { const pts = []; for (let i = 0; i <= 16; i++) { const v = i / 16; pts.push([-.45 - v * 1.1, -.15 - v * .9 - k * .1 + Math.sin(t * 2 + v * 4 + k) * .08 * v]); } lline(pts, '#f4efe8', .9, .015); eline(pts, [255, 230, 220], .15, .01); }
  dot(L, -.48, -.12, .05, '#100404', 1); glow(-.49, -.14, .02, [255, 255, 255], .9);
  for (let i = 0; i < 3; i++) lline([[-.2 + i * .2, .12], [-.25 + i * .2, .4]], '#d8402e', .9, .025);
  pop();
}
function wrasse(o) {
  const { x, y, s, t, a = 1, dir = 1 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .8) * .06, s * dir, a, s);
  const wag = Math.sin(t * 6) * .1;
  const p = smoothPath([[.6, 0], [.3, -.2], [-.3, -.17], [-.55, -.05], [-.75, -.22 + wag], [-.7, 0], [-.75, .22 + wag], [-.55, .05], [-.3, .17], [.3, .18]], true);
  wash(p, '#7ab4e8', 1, .01, '#1a3a6a', 1.5 / s);
  skin(p, [-.75, -.22, .6, .2], { t, seed: 3, sc: .09, lw: .01, scCol: 'rgb(220,240,255)', scA: .35, hue: 200, shim: 1.2, dots: 10, dotR: .02, dotCol: [180, 255, 240], bands: 2, bandCol: 'rgb(255,230,120)', bandA: .3 });
  lline([[.55, 0], [-.6, 0]], '#101830', .9, .07);
  for (let i = 0; i < 8; i++) edot(.45 - i * .14, 0, .018, [120, 200, 255], .7 * Math.max(0, Math.sin(i * .8 - t * 3)));
  // a tiny cleaning cloth
  wash(smoothPath([[.62, .02], [.85, .15 + Math.sin(t * 3) * .05], [.8, .35], [.6, .2]], true), '#f0e4f8', 1, .005);
  dot(L, .38, -.05, .04, '#0a0a14', 1); glow(.37, -.065, .015, [255, 255, 255], 1);
  pop();
}

// ======================= BAR PROPS =======================
function coupe(o) {
  const { x, y, s, t, a = 1 } = o; if (a <= .003) return;
  push(x, y, 0, s, a);
  const bowl = new Path2D(); bowl.moveTo(-.5, -.6); bowl.quadraticCurveTo(0, .05, .5, -.6); bowl.closePath();
  const liq = new Path2D(); liq.moveTo(-.42, -.5 + Math.sin(t * 2) * .01); liq.quadraticCurveTo(0, -.02, .42, -.5 - Math.sin(t * 2) * .01); liq.closePath();
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .8); E.fillStyle = 'rgb(120,255,200)'; E.fill(liq); E.restore();
  glow(0, -.4, .8, [120, 255, 200], .35);
  L.save(); L.globalAlpha = A() * .35; L.fillStyle = '#d8f0ff'; L.fill(bowl); L.globalAlpha = A() * .8; L.strokeStyle = '#e8f6ff'; L.lineWidth = .025; L.stroke(bowl); L.restore();
  lline([[0, -.27], [0, .35]], '#e8f6ff', .8, .03); lline([[-.25, .37], [.25, .37]], '#e8f6ff', .8, .035);
  lline([[.15, -.45], [.38, -.9]], '#ff8aa8', .9, .03); // straw
  for (let i = 0; i < 4; i++) { const ph = (t * .5 + i / 4) % 1; bubble(-.15 + i * .1, -.55 - ph * .7, .025, 1 - ph); }
  pop();
}
function stool(x, y, s, rot, a = 1) {
  push(x, y, rot, s, a);
  const seat = smoothPath([[-.45, -.1], [.45, -.1], [.4, .05], [-.4, .05]], true);
  wash(seat, '#e07a52', 1, .01, '#6a2a14', 1.2 / s);
  skin(seat, [-.45, -.12, .45, .06], { t: 0, seed: s, dots: 5, dotR: .02, dotCol: [255, 200, 160], stip: 20, dotR: .015, rings: 2, ringR: .03, ringCol: 'rgb(255,230,200)', hue: 20 });
  lline([[-.3, .05], [-.4, .7]], '#7a5236', 1, .05); lline([[.3, .05], [.4, .7]], '#7a5236', 1, .05); lline([[0, .05], [0, .7]], '#7a5236', 1, .05);
  lline([[-.35, .45], [.35, .45]], '#7a5236', .8, .03);
  glow(0, -.05, .3, CORAL, .15);
  pop();
}
function crab(o) {
  const { x, y, s, t, a = 1, look = 0, hold = 0, walk = 0 } = o; if (a <= .003) return;
  push(x, y, 0, s, a);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = t * 6 * walk + i * 2 + (sx > 0 ? 1 : 0); lline([[sx * .3, .05], [sx * (.6 + i * .1), -.05 + Math.sin(ph) * .06 * walk], [sx * (.7 + i * .1), .35]], '#c84a2a', 1, .06); }
  const b = smoothPath([[-.55, 0], [-.4, -.3], [0, -.38], [.4, -.3], [.55, 0], [.3, .15], [-.3, .15]], true);
  wash(b, '#e0603a', 1, .01, '#6a1a08', 1.5 / s);
  skin(b, [-.55, -.4, .55, .15], { t, seed: 4, stip: 50, dotR: .03, rings: 5, ringR: .05, ringCol: 'rgb(255,220,190)', hue: 30, dots: 8, dotR: .02, dotCol: [255, 200, 150] });
  for (let i = 0; i < 8; i++) glow(-.35 + i * .1, -.1 - Math.sin(i / 7 * PI) * .15, .04, [255, 180, 140], .4);
  // claws raised (holding)
  for (const sx of [-1, 1]) {
    const ca = -1.2 - hold * .5;
    const cx = sx * (.5 + Math.cos(ca) * .2 * -sx), cy = -.15 + Math.sin(ca) * .4 - hold * .2;
    lline([[sx * .45, -.1], [cx, cy]], '#d8502e', 1, .08);
    wash(smoothPath([[cx - .12, cy], [cx, cy - .2], [cx + .12, cy], [cx, cy + .08]], true), '#e8603a', 1, .005, '#6a1a08', 1 / s);
  }
  for (const sx of [-1, 1]) { lline([[sx * .12, -.3], [sx * .15 + look * .05, -.58]], '#c84a2a', 1, .04); dot(L, sx * .15 + look * .05, -.62, .07, '#fff6ea', 1); dot(L, sx * .15 + look * .08, -.61, .035, '#1a0804', 1); }
  pop();
}

// ======================= STAR KEYS =======================
function starKeys(o) {
  const { x, y, s, t, a = 1 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .7) * .25, s, a);
  const ring = []; for (let i = 0; i <= 40; i++) { const an = i / 40 * TAU; ring.push([Math.cos(an) * .3, Math.sin(an) * .3]); }
  eline(ring, [255, 230, 180], .5, .015);
  ring.forEach((p, i) => i % 5 === 0 && glow(p[0], p[1], .05, [255, 240, 210], .8));
  for (let k = 0; k < 3; k++) {
    push(0, .3, (k - 1) * .5 + Math.sin(t * 1.1 + k * 2) * .12, 1, 1);
    const pts = [[0, 0], [0, .15]]; const bow = []; for (let i = 0; i <= 20; i++) { const an = i / 20 * TAU; bow.push([Math.cos(an) * .12, .27 + Math.sin(an) * .12]); }
    eline(bow, [255, 220, 160], .6, .015);
    const sh = [[0, .39], [0, 1.05], [.15, 1.05], [.15, .97], [0, .97], [0, .88], [.12, .88]];
    eline(sh, [255, 220, 160], .6, .015);
    [...bow.filter((_, i) => i % 5 === 0), ...sh].forEach((p, i) => glow(p[0], p[1], .04, [255, 245, 220], .7 * (.6 + .4 * Math.sin(t * 1.7 + i + k))));
    pop();
  }
  pop();
}

// ======================= SIPHONOPHORE (long glowing colonial chain) =======================
function siphonophore(o) {
  const { pts, t, a = 1, hue = 190, seed = 0 } = o; if (a <= .003) return;
  // pts: function(u)->[x,y] along the chain
  const n = 70; const P = [];
  for (let i = 0; i <= n; i++) P.push(pts(i / n));
  eline(P, hsl2rgb(hue, 70, 70), .35 * a, 1.6);
  for (let i = 2; i < n; i += 2) {
    const p = P[i], q = P[i + 1]; const tw = .55 + .45 * Math.sin(t * 1.8 - i * .35 + seed);
    glow(p[0], p[1], 7 + 3 * Math.sin(i), hsl2rgb(hue + (i % 6) * 12, 90, 72), a * .7 * tw);
    if (i % 6 === 0) { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; const pts2 = []; for (let k = 0; k <= 10; k++) { const v = k / 10; pts2.push([p[0] - dy / d * v * 40 + Math.sin(t * 2 + i + v * 4) * 6 * v, p[1] + dx / d * v * 40 + v * 20]); } eline(pts2, hsl2rgb(hue + 30, 80, 70), .25 * a, 1); }
  }
  glow(P[0][0], P[0][1], 16, [255, 230, 180], a * .9);
}
// pendant "lamp" jellies hanging from above like bar lights (they dim at closing)
function lampJelly(x, y, r, t, a, on, hue = 40, seed = 0) {
  if (a <= .003) return;
  const sway = Math.sin(t * .5 + seed) * 14;
  lline([[x + sway * .2, -20], [x + sway, y - r * .7]], '#8aa', .35 * a, 1.2);
  jelly({ x: x + sway, y, r, t: t * .6, hue, a, seed, tent: .35, arms: 0, bright: .25 + .9 * on });
}

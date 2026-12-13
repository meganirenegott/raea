// ---------- painterly skins + the stranger cast (second pass) ----------
// small emissive dot (cheap: the shader's mip bloom gives it a halo)
function edot(x, y, r, col, a = 1) {
  if (a <= .004) return;
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * a); E.fillStyle = rgba(col, 1);
  E.beginPath(); E.arc(x, y, r, 0, TAU); E.fill(); E.restore();
}
// painterly skin inside a body path (local coords). bb = [x0, y0, x1, y1]
function skin(path, bb, o = {}) {
  const { t = 0, seed = 0, sc = 0, scCol = 'rgb(10,20,50)', scA = .35, hue = 190, shim = .8, dots = 0, dotR = .02, dotCol = CYAN,
    dotA = .8, stip = 0, stipCol = 'rgb(0,0,20)', iri = 0, rings = 0, ringR = .05, ringCol = 'rgb(240,250,255)', bands = 0, bandCol = 'rgba(255,255,255,1)', bandA = .2, lw = .004, pulse = 1 } = o;
  const [x0, y0, x1, y1] = bb, w = x1 - x0, h = y1 - y0;
  L.save(); E.save(); L.clip(path); E.clip(path);
  if (bands > 0) { // wavy painted bands
    L.globalAlpha = clamp(A() * bandA); L.fillStyle = bandCol;
    for (let k = 0; k < bands; k++) {
      const p = new Path2D(); const yy = y0 + (k + .5) / bands * h; const bw = h / bands * .32;
      for (let i = 0; i <= 24; i++) { const u = i / 24; p.lineTo(x0 + u * w, yy + Math.sin(u * 9 + k * 2 + t * .7 + seed) * bw * .8 - bw); }
      for (let i = 24; i >= 0; i--) { const u = i / 24; p.lineTo(x0 + u * w, yy + Math.sin(u * 9 + k * 2 + t * .7 + seed + .6) * bw * .8 + bw); }
      L.fill(p);
    }
  }
  if (iri > 0) { // drifting iridescent sheen
    E.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const u = ((k / 4 + t * .045 + seed * .13) % 1); const xx = x0 - w * .2 + u * w * 1.4;
      const g = E.createLinearGradient(xx - w * .18, y0, xx + w * .18, y1); const c = hsl2rgb(hue + k * 55 + t * 12, 85, 62);
      g.addColorStop(0, rgba(c, 0)); g.addColorStop(.5, rgba(c, 1)); g.addColorStop(1, rgba(c, 0));
      E.globalAlpha = clamp(A() * iri * .07); E.fillStyle = g; E.fillRect(x0, y0, w, h);
    }
    E.globalCompositeOperation = 'source-over';
  }
  if (sc > 0) { // overlapping scales + a travelling shimmer
    const rows = Math.ceil(h / (sc * .55)) + 1, cols = Math.ceil(w / sc) + 1;
    L.globalAlpha = clamp(A() * scA); L.strokeStyle = scCol; L.lineWidth = lw; L.beginPath();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = x0 + c * sc + (r % 2) * sc * .5, y = y0 + r * sc * .55; L.moveTo(x + sc * .5, y); L.arc(x, y, sc * .5, 0, PI); }
    L.stroke();
    E.globalCompositeOperation = 'lighter'; E.lineWidth = lw * 1.3;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = x0 + c * sc + (r % 2) * sc * .5, y = y0 + r * sc * .55;
      const v = Math.sin((x - x0) / w * 7 - t * 1.4 + r * .45 + seed); if (v < .55) continue;
      E.globalAlpha = clamp(A() * (v - .55) * 2 * shim); E.strokeStyle = rgba(hsl2rgb(hue + (x - x0) / w * 140 + r * 4, 90, 70), 1);
      E.beginPath(); E.arc(x, y, sc * .45, .25, PI - .25); E.stroke();
    }
    E.globalCompositeOperation = 'source-over';
  }
  if (stip > 0) { L.fillStyle = stipCol; for (let i = 0; i < stip; i++) { L.globalAlpha = clamp(A() * (.12 + .2 * hash1(i * 7 + seed))); L.beginPath(); L.arc(x0 + hash1(i * 3 + seed) * w, y0 + hash1(i * 5 + seed + 1) * h, (.15 + hash1(i + seed) * .5) * dotR, 0, TAU); L.fill(); } }
  if (rings > 0) { // ocelli: painted rings with a glowing core
    for (let i = 0; i < rings; i++) {
      const x = x0 + hash1(i * 13 + seed + 2) * w, y = y0 + hash1(i * 17 + seed + 3) * h, rr = ringR * (.6 + .7 * hash1(i + seed + 9));
      L.globalAlpha = clamp(A() * .55); L.strokeStyle = ringCol; L.lineWidth = rr * .3; L.beginPath(); L.arc(x, y, rr, 0, TAU); L.stroke();
      edot(x, y, rr * .45, hsl2rgb(hue + i * 25, 90, 70), .7 * (.5 + .5 * Math.sin(t * 1.3 + i)));
    }
  }
  if (dots > 0) { // photophores, lit by a slow travelling wave
    for (let i = 0; i < dots; i++) {
      const x = x0 + hash1(i * 31 + seed + 4) * w, y = y0 + hash1(i * 37 + seed + 5) * h, rr = dotR * (.5 + .8 * hash1(i * 3 + seed));
      const pw = pulse ? Math.max(0, Math.sin((x - x0) / w * 5 - t * 1.7 + seed)) : 1;
      L.globalAlpha = clamp(A() * .4); L.fillStyle = 'rgb(5,10,30)'; L.beginPath(); L.arc(x, y, rr * 1.25, 0, TAU); L.fill();
      edot(x, y, rr, dotCol, dotA * (.35 + .65 * pw));
    }
  }
  L.restore(); E.restore();
}

// ======================= FIREFLY SQUID SWARM that assembles into shapes =======================
const SHAPES = {};
function samplePolys(polys, n) {
  // polys: array of polylines; returns n points spread along them by length
  const segs = []; let tot = 0;
  polys.forEach((pl, pi) => { for (let i = 0; i < pl.length - 1; i++) { const l = Math.hypot(pl[i + 1][0] - pl[i][0], pl[i + 1][1] - pl[i][1]); segs.push([pl[i], pl[i + 1], l, pi]); tot += l; } });
  const out = [];
  for (let k = 0; k < n; k++) {
    let d = (k + .5) / n * tot;
    for (const [a, b, l, pi] of segs) { if (d <= l) { const u = d / l; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, pi]); break; } d -= l; }
    if (out.length <= k) out.push(segs[segs.length - 1][1]);
  }
  // shuffle deterministically so each particle travels a different way
  const R = rng(99); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
function shape(name, n) {
  const key = name + n; if (SHAPES[key]) return SHAPES[key];
  let polys;
  if (name === 'house') polys = [[[-1, .9], [-1, -.1], [0, -1], [1, -.1], [1, .9], [-1, .9]], [[-.62, .05], [-.2, .05], [-.2, .42], [-.62, .42], [-.62, .05]], [[.2, .9], [.2, .3], [.55, .3], [.55, .9]], [[.5, -.6], [.5, -.95], [.72, -.95], [.72, -.38]]];
  if (name === 'arrow') polys = [[[-1, .25], [.6, -.05]], [[.25, -.45], [.7, -.06], [.32, .32]], [[-1, .15], [-.85, .2], [-1, .3]]];
  if (name === 'arrowUp') polys = [[[-.25, 1], [.05, -.6]], [[.45, -.25], [.06, -.7], [-.32, -.32]], [[-.15, 1], [-.2, .85], [-.3, 1]]];
  if (name === 'heart') { const pl = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; pl.push([.9 * Math.pow(Math.sin(a), 3), -(.75 * Math.cos(a) - .3 * Math.cos(2 * a) - .12 * Math.cos(3 * a) - .05 * Math.cos(4 * a))]); } polys = [pl]; }
  return (SHAPES[key] = samplePolys(polys, n));
}
// keys: [[t, shapeName|null, cx, cy, size], ...]  null = free swarm
function swarm(t, a, keys, n = 170, seed = 3, center = tt => [960, 520]) {
  if (a <= .003) return;
  let k0 = 0; for (let i = 0; i < keys.length; i++) if (t >= keys[i][0]) k0 = i;
  const K = keys[k0], Kp = keys[Math.max(0, k0 - 1)];
  for (let i = 0; i < n; i++) {
    const r1 = hash1(i * 11 + seed), r2 = hash1(i * 19 + seed), r3 = hash1(i * 23 + seed);
    const c = center(t);
    const free = [c[0] + Math.cos(r1 * TAU + t * (.15 + r2 * .3)) * (180 + 420 * r3) + fn1(t * .2 + i, i) * 120,
      c[1] + Math.sin(r1 * TAU * 1.3 + t * (.12 + r3 * .25)) * (120 + 260 * r2) + fn1(t * .17 + i * 2, i + 9) * 90];
    const pos = (k) => k[1] ? (() => { const p = shape(k[1], n)[i]; return [k[2] + p[0] * k[4] + Math.sin(t * 2 + i) * 4, k[3] + p[1] * k[4] + Math.cos(t * 1.7 + i) * 4]; })() : free;
    const delay = r2 * .9, u = easeIO((t - K[0] - delay) / 1.6);
    const from = pos(Kp === K ? K : Kp), to = pos(K);
    const p = k0 === 0 && t < K[0] ? free : [lerp(from[0], to[0], u) + Math.sin(u * PI) * (r3 - .5) * 160, lerp(from[1], to[1], u) + Math.sin(u * PI) * (r1 - .5) * 160];
    const tw = .55 + .45 * Math.sin(t * (1.2 + r3) + i);
    let col = i % 7 === 0 ? [255, 200, 120] : i % 3 === 0 ? [120, 200, 255] : [90, 160, 255];
    // the house's window and door are lit warm, like a home at night
    const tp = K[1] === 'house' ? shape('house', n)[i] : null, wm = tp && tp[2] >= 1 ? clamp(u) : 0;
    if (wm > 0) col = col.map((v, k) => lerp(v, WARM[k], wm));
    edot(p[0], p[1], (2.6 + 1.8 * r3) * (1 + wm * .6) * 1.25, col, a * Math.max(tw, wm));
    if (i % 4 === 0) { push(p[0], p[1], r1 * TAU + t * .3, 7, a * .55); const sq = new Path2D(); sq.ellipse(0, 0, 1, .4, 0, 0, TAU); L.save(); L.globalAlpha = clamp(A() * .5); L.fillStyle = '#1a2850'; L.fill(sq); L.restore(); pop(); }
  }
}

// ======================= NUDIBRANCH (frilly, polka-dotted) =======================
function nudibranch(o) {
  const { x, y, s, t, a = 1, hue = 280, seed = 0, dir = 1, crawl = 1 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .5 + seed) * .06, s * dir, a, s);
  const und = u => Math.sin(u * 6 - t * 2.2 * crawl + seed) * .04;
  const top = [], bot = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, xx = -1 + 2 * u, w = .22 * Math.sin(PI * Math.pow(u, .8)) + .03; top.push([xx, und(u) - w]); bot.push([xx, und(u) + w * .5 + .05]); }
  const body = smoothPath([...top, ...bot.reverse()], true);
  wash(body, hsla(hue, 70, 55, 1), 1, .01, hsla(hue, 70, 22, 1), 2 / s);
  skin(body, [-1, -.3, 1, .2], { t, seed, rings: 9, ringR: .06, ringCol: hsla(hue + 160, 90, 80, 1), hue: hue + 120, stip: 40, dotR: .03, bands: 2, bandCol: hsla(hue + 60, 90, 70, 1), bandA: .25 });
  // cerata: a frill of glowing tipped lobes
  for (let i = 0; i < 22; i++) {
    const u = .12 + i / 22 * .8, bx = -1 + 2 * u, by = und(u) - (.22 * Math.sin(PI * Math.pow(u, .8))) * .7;
    const sw = Math.sin(t * 2.4 - u * 9 + seed) * .25, ln = .28 + .14 * Math.sin(u * 13 + seed);
    const tx = bx + Math.sin(-.4 + sw) * ln, ty = by - Math.cos(sw) * ln;
    lline([[bx, by], [lerp(bx, tx, .6) + .03, lerp(by, ty, .6)], [tx, ty]], hsla(hue + (i % 3) * 25, 80, 60, 1), .95, .07);
    edot(tx, ty, .04, hsl2rgb(hue + 150 + i * 6, 95, 70), .9 * (.5 + .5 * Math.sin(t * 2 + i)));
  }
  // rhinophores
  for (const k of [0, 1]) { const bx = -.85 + k * .08; lline([[bx, und(.05) - .1], [bx - .12 + Math.sin(t * 1.5 + k) * .03, und(.05) - .42]], hsla(hue + 40, 80, 70, 1), 1, .05); edot(bx - .12, und(.05) - .44, .035, [255, 240, 200], .8); }
  pop();
}

// ======================= BARRELEYE (transparent head, green tube eyes) =======================
function barreleye(o) {
  const { x, y, s, t, a = 1, dir = 1, lookUp = 0, seed = 0 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .4 + seed) * .05, s * dir, a, s);
  const wag = Math.sin(t * 3 + seed) * .12;
  const body = smoothPath([[.55, .05], [.3, -.15], [-.3, -.12], [-.65, -.03], [-.95, -.2 + wag], [-.88, .02], [-.95, .22 + wag], [-.65, .07], [-.3, .16], [.35, .2]], true);
  wash(body, '#2a2048', 1, .01, '#0a0618', 1.5 / s);
  skin(body, [-1, -.25, .6, .25], { t, seed, sc: .07, scCol: 'rgb(150,130,220)', scA: .45, hue: 250, dots: 10, dotR: .018, dotCol: [180, 140, 255] });
  // fins like dragonfly wings
  for (const k of [-1, 1]) wash(smoothPath([[-.1, .05 * k], [-.35, (.45 + Math.sin(t * 4 + k) * .06) * k], [-.5, .4 * k], [-.3, .08 * k]], true), 'rgba(150,170,255,.35)', 1, .01);
  // transparent dome head
  const dome = new Path2D(); dome.ellipse(.32, -.2, .3, .24, 0, 0, TAU);
  L.save(); L.globalAlpha = A() * .18; L.fillStyle = '#bfe8ff'; L.fill(dome); L.restore();
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .4); E.strokeStyle = 'rgb(170,230,255)'; E.lineWidth = .015; E.stroke(dome); E.restore();
  // the tube eyes swivel upward
  const ang = -PI / 2 * lookUp + (1 - lookUp) * 0;
  for (const k of [0, 1]) {
    const ex = .28 + k * .1, ey = -.18;
    const tx = ex + Math.cos(ang) * .14, ty = ey + Math.sin(ang) * .14;
    lline([[ex, ey], [tx, ty]], '#3be07a', .9, .09);
    edot(tx, ty, .05, [80, 255, 150], 1); edot(ex, ey, .035, [80, 255, 150], .5);
  }
  edot(.52, .0, .03, [255, 120, 160], .8);
  pop();
}

// ======================= RADIOLARIAN (glass geometry) =======================
function radiolarian(o) {
  const { x, y, r, t, a = 1, seed = 0, hue = 190, sides = 6 } = o; if (a <= .003) return;
  push(x, y, t * .08 * (seed % 2 ? 1 : -1) + seed, r, a);
  const col = hsl2rgb(hue, 70, 75), col2 = hsl2rgb(hue + 60, 80, 72);
  for (let ring = 0; ring < 3; ring++) {
    const rr = .35 + ring * .22, n = sides * (ring + 1), pts = [];
    for (let i = 0; i <= n; i++) { const an = i / n * TAU + ring * .3 + Math.sin(t * .5 + ring) * .1; pts.push([Math.cos(an) * rr, Math.sin(an) * rr]); }
    eline(pts, ring % 2 ? col2 : col, .45, .02);
    pts.forEach((p, i) => i % 2 === 0 && edot(p[0], p[1], .03, col, .8));
  }
  for (let i = 0; i < sides * 2; i++) {
    const an = i / (sides * 2) * TAU, ln = 1 + .15 * Math.sin(t * 1.3 + i * 2);
    eline([[Math.cos(an) * .8, Math.sin(an) * .8], [Math.cos(an) * ln, Math.sin(an) * ln]], col, .5, .015);
    edot(Math.cos(an) * ln, Math.sin(an) * ln, .035, [255, 255, 230], .9);
  }
  const core = new Path2D(); core.arc(0, 0, .25, 0, TAU);
  wash(core, hsla(hue + 30, 60, 60, .5), 1, .01);
  glow(0, 0, 1.1, col, .25);
  pop();
}

// ======================= DRAGONFISH (long, lit barbel) =======================
function dragonfish(o) {
  const { x, y, s, t, a = 1, dir = 1, seed = 0 } = o; if (a <= .003) return;
  push(x, y, 0, s * dir, a, s);
  const sp = u => Math.sin(t * 2 - u * 7 + seed) * .06 * u;
  const top = [], bot = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30, xx = .5 - u * 2.2, w = .1 * (1 - u * .8) + .01; top.push([xx, sp(u) - w]); bot.push([xx, sp(u) + w]); }
  const body = smoothPath([...top, ...bot.reverse()], true);
  wash(body, '#120a22', 1, .01, '#000', 1.5 / s);
  skin(body, [-1.7, -.12, .5, .12], { t, seed, sc: .055, scCol: 'rgb(90,70,160)', scA: .55, hue: 280, shim: 1.2 });
  for (let i = 0; i < 18; i++) { const u = .05 + i / 18 * .9; edot(.5 - u * 2.2, sp(u) + .055, .018, [150, 120, 255], .8 * (.4 + .6 * Math.max(0, Math.sin(u * 8 - t * 3)))); }
  edot(.32, -.02, .04, [255, 120, 140], .9); // red cheek lamp
  // jaw & teeth
  lline([[.5, 0], [.25, .06]], '#2a1838', 1, .03);
  // the barbel
  const pts = []; for (let k = 0; k <= 20; k++) { const v = k / 20; pts.push([.42 - v * .6 + Math.sin(t * 1.8 + v * 5) * .06 * v, .08 + v * .55]); }
  lline(pts, '#3a2850', .9, .015);
  glow(pts[20][0], pts[20][1], .35, [160, 220, 255], .6); edot(pts[20][0], pts[20][1], .05, [220, 250, 255], 1);
  pop();
}

// ======================= VAMPIRE SQUID (cloak that opens like an umbrella) =======================
function cloakSquid(o) {
  const { x, y, s, t, a = 1, seed = 0, open = null } = o; if (a <= .003) return;
  const op = open === null ? .5 + .5 * Math.sin(t * .9 + seed) : open;
  push(x, y, Math.sin(t * .4) * .1, s, a);
  // cloak web
  const n = 8, pts = [];
  for (let i = 0; i <= n; i++) { const an = PI / 2 + (i / n - .5) * (1.2 + 2.2 * op); const ln = 1 + .1 * Math.sin(t * 2 + i); pts.push([Math.cos(an) * ln * .9, .1 + Math.sin(an) * ln]); }
  const web = new Path2D(); web.moveTo(0, -.1); pts.forEach((p, i) => { if (i) { const q = pts[i - 1]; web.quadraticCurveTo((p[0] + q[0]) / 2 * .7, (p[1] + q[1]) / 2 * .75, p[0], p[1]); } else web.lineTo(p[0], p[1]); }); web.closePath();
  wash(web, '#4a1440', 1, .02, '#1a0418', 2 / s);
  skin(web, [-1.1, -.2, 1.1, 1.2], { t, seed, dots: 26, dotR: .03, dotCol: [120, 200, 255], hue: 200, stip: 50, dotA: .9 });
  pts.forEach(p => { lline([[0, .1], p], '#2a0828', .5, .02); edot(p[0], p[1], .05, [140, 220, 255], .9); });
  // mantle with ear fins
  const m = smoothPath([[-.3, .1], [-.32, -.5], [0, -.8], [.32, -.5], [.3, .1]], true);
  wash(m, '#6a1a54', 1, .01, '#1a0418', 2 / s);
  for (const k of [-1, 1]) { wash(smoothPath([[k * .25, -.55], [k * (.55 + Math.sin(t * 3) * .05), -.75], [k * .3, -.35]], true), '#8a2a6a', 1, .01); edot(k * .42, -.62, .05, [120, 210, 255], .8); }
  for (const k of [-1, 1]) { dot(L, k * .13, -.25, .08, '#1a2a6a', 1); edot(k * .13, -.25, .05, [120, 180, 255], .9); }
  pop();
}

// ======================= SEA ANGEL (tiny winged clione) =======================
function seaAngel(x, y, s, t, a = 1, seed = 0) {
  if (a <= .003) return;
  push(x, y, Math.sin(t * .8 + seed) * .3, s, a);
  const f = Math.sin(t * 7 + seed) * .6;
  for (const k of [-1, 1]) wash(smoothPath([[0, -.2], [k * .9, -.5 - f * k * k * .5], [k * .6, -.05]], true), 'rgba(200,230,255,.5)', 1, .01);
  const b = smoothPath([[0, -.6], [.2, -.2], [.12, .6], [0, .8], [-.12, .6], [-.2, -.2]], true);
  L.save(); L.globalAlpha = A() * .35; L.fillStyle = '#d8eeff'; L.fill(b); L.restore();
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .5); E.strokeStyle = 'rgb(200,235,255)'; E.lineWidth = .04; E.stroke(b); E.restore();
  edot(0, -.05, .12, [255, 150, 80], .9); edot(0, -.45, .07, [255, 120, 100], .7);
  pop();
}

// ======================= OCEAN SUNFISH (mola), giant and painted =======================
function mola(o) {
  const { x, y, s, t, a = 1, dir = 1 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .2) * .05, s * dir, a, s);
  const fin = Math.sin(t * 1.1) * .25;
  wash(smoothPath([[-.1, -.6], [-.3, -1.5 - fin], [.1, -1.4 - fin], [.15, -.6]], true), '#4a5a7a', 1, .01, '#1a2238', 2 / s);
  wash(smoothPath([[-.1, .6], [-.3, 1.5 + fin], [.1, 1.4 + fin], [.15, .6]], true), '#4a5a7a', 1, .01, '#1a2238', 2 / s);
  const body = smoothPath([[1, 0], [.8, -.65], [0, -.95], [-.75, -.7], [-1.05, -.2], [-1.12, .2], [-.75, .7], [0, .95], [.8, .65]], true);
  const g = L.createRadialGradient(.3, -.3, .1, 0, 0, 1.2); g.addColorStop(0, '#5a6c94'); g.addColorStop(1, '#232f4e');
  wash(body, g, 1, .015, '#1a2238', 2.5 / s);
  skin(body, [-1.15, -1, 1.05, 1], { t, seed: 4, bands: 5, bandCol: 'rgb(220,230,255)', bandA: .12, rings: 14, ringR: .07, ringCol: 'rgb(230,240,255)', hue: 170, stip: 160, dotR: .02, dots: 30, dotCol: [140, 230, 255] });
  // clavus frill
  const fr = []; for (let i = 0; i <= 30; i++) { const u = i / 30, an = -PI / 2 + u * PI; fr.push([-1.05 + Math.cos(an) * .1 - .05 * Math.abs(Math.sin(u * 20 + t * 2)), Math.sin(an) * .55]); }
  lline(fr, '#7a8cb0', .8, .04);
  // painted ornament: spirals on the flank
  for (let k = 0; k < 3; k++) eline(spiralPts(-.2 + k * .35, .1 + (k % 2) * .2, .17, 2, k % 2 ? 1 : -1, t * .2 + k), [200, 230, 255], .35, .012);
  dot(L, .62, -.25, .09, '#f0ead8', 1); dot(L, .64, -.24, .05, '#101020', 1); glow(.6, -.28, .03, [255, 255, 255], .9);
  lline([[.92, .08], [.98, .12]], '#1a2238', .9, .03);
  pop();
}

// ======================= A WHALE THAT CARRIES A TOWN =======================
// draw after whale(); uses the same spine as whale() to sit on its back
function whaleTown(o) {
  const { x, y, len, t, dir = 1, a = 1, ph = 0, tilt = 0, lights = 1, beam = 1 } = o; if (a <= .003) return;
  push(x, y, tilt, dir * len, a, len);
  const w = t * .85 + ph;
  const sp = u => (.005 + .05 * Math.pow(u, 2.4)) * Math.sin(w - u * 3.2);
  const pr = u => (u < .3 ? .42 + .58 * Math.sin(u / .3 * PI / 2) : 1) * (u < .3 ? 1 : Math.pow(clamp(1 - (u - .3) / .62), 1.2));
  const topY = u => sp(u) - (.074 * pr(u) + .011);
  // kelp forest on the back
  for (let i = 0; i < 9; i++) { const u = .3 + i * .045, by = topY(u); const pts = []; for (let k = 0; k <= 8; k++) { const v = k / 8; pts.push([u - .5 + Math.sin(t * .8 + i + v * 3) * .01 * v, by - v * (.05 + .03 * hash1(i))]); } lline(pts, '#2a5a4a', .9, .004); }
  // little houses
  const hs = [[.36, .028], [.43, .034], [.5, .024], [.56, .03], [.63, .022]];
  hs.forEach(([u, hh], i) => {
    const bx = u - .5, by = topY(u) + .004, hw = .02;
    const hp = polyPath([[bx - hw, by], [bx - hw, by - hh], [bx, by - hh - .015], [bx + hw, by - hh], [bx + hw, by]]);
    wash(hp, ['#d8a070', '#c87a8a', '#7aa0c8', '#e0c070', '#9a7ac8'][i], 1, .001, '#2a1a10', 1 / len);
    const on = lights * (hash1(i + 3) < .8 ? 1 : .5 + .5 * Math.sin(t * .7 + i));
    edot(bx - .006, by - hh * .55, .0045, [255, 210, 130], on); edot(bx + .007, by - hh * .55, .0045, [255, 210, 130], on * .8);
  });
  // lighthouse at the head with a slowly turning beam
  const lu = .2, lb = topY(lu) + .004; const lx = lu - .5;
  wash(polyPath([[lx - .009, lb], [lx - .006, lb - .07], [lx + .006, lb - .07], [lx + .009, lb]]), '#f2ece0', 1, .001, '#4a3a30', 1 / len);
  for (let k = 0; k < 3; k++) wash(polyPath([[lx - .0085 + k * .001, lb - .015 - k * .02], [lx + .0085 - k * .001, lb - .015 - k * .02], [lx + .008 - k * .001, lb - .025 - k * .02], [lx - .008 + k * .001, lb - .025 - k * .02]]), '#c84a3a', 1, .0005);
  const ba = t * .6; const ly = lb - .078;
  edot(lx, ly, .007, [255, 240, 190], beam);
  if (beam > .02) {
    const sx = Math.cos(ba);
    E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .22 * beam * Math.abs(sx));
    const g = E.createLinearGradient(lx, ly, lx - sx * .5, ly); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    E.fillStyle = g; E.beginPath(); E.moveTo(lx, ly); E.lineTo(lx - sx * .5, ly - .05); E.lineTo(lx - sx * .5, ly + .05); E.fill(); E.restore();
  }
  pop();
}

// ======================= OCTOPUS WEARING ITS COAT (arms through sleeves, buttoned, hat) =======================
function octoDressed(o) {
  const { x, y, s, t, a = 1, hue = 335, sleeve = 1, buttons = 3, hat = 1, walk = 0, look = 0, tip = 0 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .5) * .05 + walk * Math.sin(t * 3) * .05, s, a);
  const c1 = hsla(hue, 55, 55, 1), c2 = hsla(hue, 50, 32, 1);
  const arms = [];
  for (let i = 0; i < 8; i++) {
    const pts = []; const base = (i - 3.5) * .14;
    for (let k = 0; k <= 26; k++) {
      const v = k / 26;
      let ang;
      if (i === 1 || i === 6) ang = PI / 2 + (i === 1 ? .9 : -.9) * (1 - v * .3) + Math.sin(t * 1.6 + i - v * 3) * .25 * v; // sleeved arms reach out sideways
      else ang = PI / 2 + (i - 3.5) * .18 * (1 + v) + Math.sin(t * (1.3 + walk * 3) - v * 5 + i) * (.4 + walk * .4) * v;
      const prev = pts.length ? pts[pts.length - 1] : [base, .35];
      pts.push(k ? [prev[0] + Math.cos(ang) * .065, prev[1] + Math.sin(ang) * .065] : prev);
    }
    arms.push(pts);
  }
  // arms
  arms.forEach((pts, i) => {
    for (let k = 0; k < pts.length - 1; k++) lline([pts[k], pts[k + 1]], c1, .95, .13 * (1 - k / 28) + .012);
    for (let k = 2; k < pts.length; k += 2) { edot(pts[k][0], pts[k][1] + .025, .022, hsl2rgb(hue - 40 + k * 4, 95, 75), .8); }
  });
  // coat body (over the mantle's lower half), cut to the octopus' shape
  const cb = smoothPath([[-.36, -.28], [0, -.18], [.36, -.28], [.5, .05], [.55, .55], [0, .62], [-.55, .55], [-.5, .05]], true);
  const g = L.createLinearGradient(0, -.3, 0, .6); g.addColorStop(0, '#c9935a'); g.addColorStop(1, '#8e5f34');
  // sleeves along arms 1 and 6, as far as the arm has gone in
  [1, 6].forEach(i => {
    const pts = arms[i], n = Math.max(1, Math.round(11 * sleeve));
    for (let k = 0; k < n; k++) lline([pts[k], pts[k + 1]], '#a87444', 1, .2 * (1 - k / 30));
    const c = pts[n]; dot(L, c[0], c[1], .09, '#6a4224', 1); edot(c[0], c[1], .03, GOLD, .5);
  });
  wash(cb, g, 1, .01, '#4e2d14', 2 / s);
  skin(cb, [-.55, -.3, .55, .62], { t, seed: 7, bands: 3, bandCol: 'rgb(255,220,160)', bandA: .1, stip: 50, dotR: .02 });
  lline([[-.36, -.28], [-.04, .1], [0, .6]], '#5a3519', .6, .025); lline([[.36, -.28], [.04, .1]], '#5a3519', .6, .025);
  for (let i = 0; i < 3; i++) { const on = clamp(buttons - i); if (on > 0) { dot(L, .1, .05 + i * .16, .035 * on, '#3a220e', 1); edot(.1, .05 + i * .16, .012, GOLD, on * .7); } }
  // mantle head poking out the collar
  const mantle = smoothPath([[-.34, -.15], [-.42, -.5], [-.25, -.85], [0, -.95], [.25, -.85], [.42, -.5], [.34, -.15], [0, -.1]], true);
  const gm = L.createRadialGradient(-.1, -.6, .05, 0, -.5, .6); gm.addColorStop(0, hsla(hue, 60, 62, 1)); gm.addColorStop(1, c1);
  wash(mantle, gm, 1, .015, c2, 2 / s);
  skin(mantle, [-.45, -1, .45, -.1], { t, seed: 3, rings: 8, ringR: .05, ringCol: hsla(hue + 40, 90, 85, 1), hue: hue + 30, stip: 30, dotR: .02, iri: .8 });
  for (const sx of [-1, 1]) { dot(L, sx * .16, -.4, .075, '#fff6ea', 1); dot(L, sx * .16 + look * .03, -.38, .04, '#1a0a14', 1); }
  // a little hat, tipped politely
  if (hat > .01) {
    push(0, -.92 - (1 - hat) * .8, -.15 + tip * .5, 1, hat);
    wash(polyPath([[-.3, 0], [.3, 0], [.3, .05], [-.3, .05]]), '#2a2a3a', 1, .005);
    wash(polyPath([[-.18, 0], [-.16, -.3], [.16, -.3], [.18, 0]]), '#2a2a3a', 1, .005, '#0a0a14', 1 / s);
    lline([[-.17, -.06], [.17, -.06]], '#c8443a', 1, .04);
    pop();
  }
  pop();
}

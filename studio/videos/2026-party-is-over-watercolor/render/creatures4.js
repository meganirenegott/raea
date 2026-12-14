// ---------- fourth pass: storybook architecture on the whales, the guests who won't leave, coral keys, the parlour ----------
// Line widths here are in screen pixels: PX() is the local units per design pixel under the current transform,
// so the same drawing works at any scale, nested inside another creature, or on the half-res depth layers.
const PX = () => { const m = L.getTransform(); return LSC / Math.max(1e-9, Math.hypot(m.a, m.b)); };
const WALLS = ['#eadab8', '#dc9c8c', '#9cc4cc', '#e4c87c', '#bca4dc', '#cadca4', '#f2c4a4'];
const ROOFS = ['#7a3a4a', '#3a5a7a', '#5a3a6a', '#2a6a5a', '#8a4a2a', '#4a3a6a'];
const VERD = '#3e7c6c';
function warmFill(p, a, col = 'rgb(255,205,135)') { if (a <= .003) return; E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * a); E.fillStyle = col; E.fill(p); E.restore(); }
function hatch(path, bb, px, a = .22, gap = 2.4, slope = .25, col = '#2a1810') { // pen hatching inside a shape
  const [x0, y0, x1, y1] = bb, h = y1 - y0;
  L.save(); L.clip(path); L.globalAlpha = clamp(A() * a); L.strokeStyle = col; L.lineWidth = .7 * px; L.beginPath();
  for (let x = x0 - h * slope; x < x1; x += gap * px) { L.moveTo(x, y1); L.lineTo(x + h * slope, y0); }
  L.stroke(); L.restore();
}
function smallText(txt, x, y, size, col, a, glowCol = null, flip = 1) { // text in local units (canvas fonts dislike tiny sizes)
  if (a <= .003) return;
  for (const c of glowCol ? [L, E] : [L]) {
    c.save(); c.translate(x, y); c.scale(flip * size / 40, size / 40); c.font = 'italic 600 40px Corm'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (c === E) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(A() * a * .8); c.fillStyle = rgba(glowCol, 1); }
    else { c.globalAlpha = clamp(A() * a); c.fillStyle = col; }
    c.fillText(txt, 0, 0); c.restore();
  }
}

// ======================= STORYBOOK ARCHITECTURE (local units; base centre at x, by) =======================
function archHouse(o) {
  const { x, by, w, h, t, wall = WALLS[0], roof = ROOFS[0], roofT = 'gable', roofH = w * .55, cols = 2, rows = 2, lit = 1, seed = 0,
    chimney = 0, balcony = 0, lean = 0, door = 1, clock = 0, finial = 0 } = o;
  push(x, by, lean, 1, 1);
  const px = PX();
  const body = polyPath([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]]);
  wash(body, wall, 1, px * .8, '#1a1010', 1.4 * px);
  // clapboards, a little crooked; shade hatching on one side
  L.save(); L.clip(body); L.globalAlpha = clamp(A() * .26); L.strokeStyle = '#3a2418'; L.lineWidth = .8 * px; L.beginPath();
  const step = Math.max(h / 12, 3.5 * px);
  for (let yy = -step; yy > -h; yy -= step) { L.moveTo(-w / 2, yy); L.lineTo(w / 2, yy + Math.sin(yy * 3 + seed) * px); }
  L.stroke(); L.restore();
  hatch(body, [w * .12, -h, w / 2, 0], px, .2, 2.4, .08);
  skin(body, [-w / 2, -h, w / 2, 0], { t, seed: seed + 3, stip: 40, dotR: px * 2.2, stipCol: 'rgb(60,30,20)' });
  // roof
  const ov = w * .1, top = -h - roofH;
  let rp;
  if (roofT === 'cone') { rp = new Path2D(); rp.moveTo(-w / 2 - ov, -h); rp.quadraticCurveTo(-w * .12, -h - roofH * .45, 0, top); rp.quadraticCurveTo(w * .12, -h - roofH * .45, w / 2 + ov, -h); rp.closePath(); }
  else if (roofT === 'mansard') rp = polyPath([[-w / 2 - ov, -h], [-w * .36, top], [w * .36, top], [w / 2 + ov, -h]]);
  else if (roofT === 'onion') rp = smoothPath([[-w * .42, -h], [-w * .6, -h - roofH * .32], [-w * .32, -h - roofH * .72], [0, top], [w * .32, -h - roofH * .72], [w * .6, -h - roofH * .32], [w * .42, -h]], true);
  else if (roofT === 'dome') { rp = new Path2D(); rp.ellipse(0, -h, w / 2 + ov * .5, roofH, 0, PI, TAU); rp.closePath(); }
  else rp = polyPath([[-w / 2 - ov, -h], [0, top], [w / 2 + ov, -h]]);
  wash(rp, roof, 1, px * .6, '#140a10', 1.4 * px);
  skin(rp, [-w / 2 - ov, top, w / 2 + ov, -h], { t, seed: seed + 5, sc: Math.max(w / 7, 5 * px), scCol: 'rgb(255,222,200)', scA: .42, lw: .9 * px, shim: .8, hue: 20 + seed * 40, iri: roofT === 'onion' || roofT === 'dome' ? .7 : 0 });
  if (roofT === 'onion' || roofT === 'dome') for (let k = -2; k <= 2; k++) lline([[k * w * .16, -h], [k * w * .09, -h - roofH * .6], [0, top]], '#2a1018', .4, .8 * px);
  if (finial || roofT === 'onion' || roofT === 'cone') {
    lline([[0, top], [0, top - Math.max(roofH * .3, 6 * px)]], '#3a2a1a', 1, 1.2 * px);
    edot(0, top - Math.max(roofH * .3, 6 * px), 2.6 * px, GOLD, .5 + .5 * lit); glow(0, top - roofH * .3, 12 * px, GOLD, .35 * lit);
  }
  if (chimney) {
    const cx = w * .28, cy0 = -h - roofH * .25;
    wash(polyPath([[cx - w * .07, cy0 + roofH * .1], [cx - w * .07, -h - roofH * .85], [cx + w * .07, -h - roofH * .85], [cx + w * .07, cy0 - roofH * .1]]), '#6a3a3a', 1, px * .4, '#1a0a0a', px);
    for (let i = 0; i < 4; i++) { const ph = (t * .22 + i / 4 + seed * .1) % 1; dot(L, cx + Math.sin(ph * 6 + i) * w * .08, -h - roofH * .9 - ph * h * .9, (1.5 + ph * 3) * px * 1.4, 'rgb(205,222,240)', .35 * (1 - ph)); }
  }
  if (clock) { const cy = -h - roofH * .36, cr = roofH * .2; const cp = new Path2D(); cp.arc(0, cy, cr, 0, TAU); wash(cp, '#f4ead0', 1, px * .3, '#3a2418', px); warmFill(cp, .55 * lit, 'rgb(255,230,170)'); lline([[0, cy], [Math.cos(t * .02 - PI / 2) * cr * .5, cy + Math.sin(t * .02 - PI / 2) * cr * .5]], '#2a1810', 1, 1.2 * px); lline([[0, cy], [Math.cos(t * .25) * cr * .8, cy + Math.sin(t * .25) * cr * .8]], '#2a1810', 1, .9 * px); }
  // windows: arched, warm, curtained
  const ww = Math.min(w / (cols * 2 + 1) * 1.15, h / rows * .45), wh = Math.min(h / rows * .62, ww * 1.7), dw = w * .22;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cx = -w / 2 + (c + .5) * w / cols, cy = -h + (r + .5) * h / rows;
    if (door && r === rows - 1 && Math.abs(cx) < dw * .9) continue;
    const p = new Path2D(); p.moveTo(cx - ww / 2, cy + wh / 2); p.lineTo(cx - ww / 2, cy - wh / 2 + ww / 2); p.arc(cx, cy - wh / 2 + ww / 2, ww / 2, PI, 0); p.lineTo(cx + ww / 2, cy + wh / 2); p.closePath();
    wash(p, '#1a1220', 1, px * .3);
    const hh = hash1(seed * 31 + r * 7 + c), on = lit * (hh < .8 ? .85 + .15 * Math.sin(t * 1.3 + c + r * 2 + seed) : .3 + .3 * Math.sin(t * .7 + seed + c));
    warmFill(p, .9 * on, hh < .15 ? 'rgb(255,170,200)' : hh > .9 ? 'rgb(170,230,255)' : 'rgb(255,205,135)');
    glow(cx, cy, ww * 1.8, WARM, .22 * on);
    lline([[cx, cy - wh / 2], [cx, cy + wh / 2]], '#3a2418', .9, .9 * px); lline([[cx - ww / 2, cy + wh * .05], [cx + ww / 2, cy + wh * .05]], '#3a2418', .9, .9 * px);
    L.save(); L.globalAlpha = clamp(A() * .9); L.strokeStyle = '#3a2418'; L.lineWidth = 1.1 * px; L.stroke(p); L.restore();
    for (const sd of [-1, 1]) wash(polyPath([[cx + sd * ww * .55, cy - wh * .4], [cx + sd * ww * .95, cy - wh * .4], [cx + sd * ww * .95, cy + wh / 2], [cx + sd * ww * .55, cy + wh / 2]]), roof, .75, px * .2);
  }
  if (balcony && rows > 1) {
    const yb = -h + h / rows * (rows - 1) - wh * .05;
    lline([[-w * .55, yb], [w * .55, yb]], '#2a1810', 1, 1.6 * px); lline([[-w * .55, yb - wh * .3], [w * .55, yb - wh * .3]], '#2a1810', .9, 1 * px);
    for (let xx = -w * .55; xx <= w * .55; xx += 3 * px) lline([[xx, yb], [xx, yb - wh * .3]], '#2a1810', .6, .7 * px);
    for (let k = 0; k < 6; k++) edot(-w * .5 + k * w * .2, yb - wh * .32, 1.8 * px, [PINK, AQUA, GOLD][k % 3], .7);
  }
  if (door) {
    const dh = h * .36, dp = new Path2D(); dp.moveTo(-dw / 2, 0); dp.lineTo(-dw / 2, -dh + dw / 2); dp.arc(0, -dh + dw / 2, dw / 2, PI, 0); dp.lineTo(dw / 2, 0); dp.closePath();
    wash(dp, '#4a2418', 1, px * .3, '#1a0a06', px); warmFill(dp, .25 * lit); edot(dw * .25, -dh * .45, 1.4 * px, GOLD, .8);
    glow(0, -dh * .6, dw * 1.5, WARM, .15 * lit);
  }
  pop();
}
// lighthouse: stone tower with spiral bands, gallery, glass lantern room, verdigris dome, fish weathervane, turning beam
function lightTower(o) {
  const { x, by, h, w, t, beam = 1, lit = 1, seed = 0, reach = 4 } = o;
  push(x, by, 0, 1, 1);
  const px = PX(), tw = w * .62;
  const body = polyPath([[-w / 2, 0], [-tw / 2, -h], [tw / 2, -h], [w / 2, 0]]);
  wash(body, '#f2ece0', 1, px * .6, '#2a1a14', 1.6 * px);
  L.save(); L.clip(body);
  L.globalAlpha = clamp(A() * .85); L.fillStyle = '#c0443a';
  for (let k = 0; k < 4; k++) { const y0 = -h * (.1 + k * .22); const p = polyPath([[-w, y0], [w, y0 - h * .06], [w, y0 - h * .15], [-w, y0 - h * .09]]); L.fill(p); }
  L.globalAlpha = clamp(A() * .3); L.strokeStyle = '#3a2418'; L.lineWidth = .7 * px; L.beginPath();
  const cs = Math.max(h / 26, 3 * px);
  let i = 0; for (let yy = -cs; yy > -h; yy -= cs, i++) { L.moveTo(-w / 2, yy); L.lineTo(w / 2, yy); for (let xx = -w / 2 + (i % 2) * cs * .8; xx < w / 2; xx += cs * 1.6) { L.moveTo(xx, yy); L.lineTo(xx, yy + cs); } }
  L.stroke(); L.restore();
  hatch(body, [w * .1, -h, w / 2, 0], px, .26, 2.2, .05);
  skin(body, [-w / 2, -h, w / 2, 0], { t, seed, stip: 50, dotR: 2 * px, stipCol: 'rgb(60,40,30)', iri: .25, hue: 30 });
  for (let k = 0; k < 4; k++) { const yy = -h * (.22 + k * .19), xx = (k % 2 ? .1 : -.1) * w, ws = w * .13; const p = new Path2D(); p.rect(xx - ws / 2, yy - ws, ws, ws * 1.6); wash(p, '#1a1220', 1, px * .2); warmFill(p, .85 * lit); }
  const dp = new Path2D(); dp.rect(-w * .12, -h * .1, w * .24, h * .1); wash(dp, '#3a2018', 1, px * .2); warmFill(dp, .3 * lit);
  // gallery and railing
  const gy = -h, rh = Math.max(h * .06, 5 * px);
  wash(polyPath([[-tw * .9, gy], [tw * .9, gy], [tw * .8, gy + Math.max(h * .03, 3 * px)], [-tw * .8, gy + Math.max(h * .03, 3 * px)]]), '#2a2a34', 1, px * .2);
  lline([[-tw * .9, gy - rh], [tw * .9, gy - rh]], '#2a2a34', 1, 1.2 * px);
  for (let xx = -tw * .9; xx <= tw * .9; xx += Math.max(tw * .15, 2.5 * px)) lline([[xx, gy], [xx, gy - rh]], '#2a2a34', .8, .8 * px);
  // lantern room
  const lw = tw * .72, lh = h * .14, ly = gy - lh - rh * .3, lc = ly + lh / 2;
  const lp = new Path2D(); lp.rect(-lw / 2, ly, lw, lh);
  wash(lp, '#2a3040', 1, px * .2); warmFill(lp, .95 * lit, 'rgb(255,240,200)');
  for (let k = -1; k <= 1; k++) lline([[k * lw * .3, ly], [k * lw * .3, ly + lh]], '#1a1a24', 1, 1 * px);
  glow(0, lc, h * .3, [255, 240, 200], .5 * lit); glow(0, lc, h * .08, [255, 250, 230], .9 * lit);
  // verdigris dome, ribs, finial, fish weathervane
  const dome = new Path2D(); dome.ellipse(0, ly, lw * .62, lh * .8, 0, PI, TAU); dome.closePath();
  wash(dome, VERD, 1, px * .3, '#0a2a20', 1.2 * px); skin(dome, [-lw * .62, ly - lh * .8, lw * .62, ly], { t, seed: seed + 2, iri: .7, hue: 150, stip: 12, dotR: 1.5 * px });
  for (let k = -2; k <= 2; k++) lline([[k * lw * .22, ly], [0, ly - lh * .8]], '#0a2a20', .5, .7 * px);
  const vy = ly - lh * .8 - lh * .5; lline([[0, ly - lh * .8], [0, vy]], '#2a2a2a', 1, 1 * px);
  push(0, vy, 0, Math.cos(t * .35 + seed) * lw * .35, 1, lw * .35);
  wash(polyPath([[-1, 0], [-.3, -.4], [.6, -.1], [1, -.4], [.85, 0], [1, .4], [.6, .1], [-.3, .4]]), '#c8a050', 1, .02); pop();
  edot(0, vy, 2 * px, GOLD, .8);
  // the beam sweeps; little fish circle the light
  if (beam > .02) {
    const ba = t * .6 + seed, sx = Math.cos(ba), B = h * reach;
    E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .22 * beam * Math.abs(sx));
    const g = E.createLinearGradient(0, lc, -sx * B, lc); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    E.fillStyle = g; E.beginPath(); E.moveTo(0, lc); E.lineTo(-sx * B, lc - B * .1); E.lineTo(-sx * B, lc + B * .1); E.fill(); E.restore();
  }
  for (let k = 0; k < 7; k++) { const an = t * (.8 + k * .13) + k * 1.9, rr = h * (.18 + .05 * k); edot(Math.cos(an) * rr * 1.4, lc + Math.sin(an) * rr * .5, 1.4 * px, k % 3 ? PALE : AQUA, .6 * lit); }
  pop();
}
// a rope bridge (deck, rail, planks) with lanterns hanging under it
function ropeBridge(p0, p1, sag, t, lit = 1, seed = 0) {
  const px = PX(), N = 18, deck = [], rail = [], rh = 6 * px;
  for (let i = 0; i <= N; i++) { const u = i / N; const sw = Math.sin(t * .8 + seed) * sag * .1 * Math.sin(u * PI); deck.push([lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + sag * 4 * u * (1 - u) + sw]); rail.push([deck[i][0], deck[i][1] - rh]); }
  lline(deck, '#3a2418', 1, 1.8 * px); lline(rail, '#3a2418', .8, 1 * px);
  deck.forEach((p, i) => { lline([p, rail[i]], '#3a2418', .55, .8 * px); if (i % 3 === 1) { const lx = p[0] + Math.sin(t * 1.4 + i + seed) * 2 * px, ly = p[1] + 7 * px; lline([p, [lx, ly]], '#3a2418', .5, .6 * px); edot(lx, ly, 2.2 * px, i % 6 === 1 ? PINK : WARM, lit * (.7 + .3 * Math.sin(t * 2 + i))); glow(lx, ly, 10 * px, WARM, .25 * lit); } });
}
function bunting(p0, p1, sag, t, seed = 0, a = 1) {
  const px = PX(), N = 14, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N; pts.push([lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + sag * 4 * u * (1 - u) + Math.sin(t * 1.1 + seed) * sag * .08 * Math.sin(u * PI)]); }
  lline(pts, '#3a2418', .8 * a, .9 * px);
  const cols = ['#e86a6a', '#f2c46a', '#6ac4c8', '#b48ae0', '#8ad08a'];
  for (let i = 1; i < N; i++) { const p = pts[i], fl = Math.sin(t * 3 + i + seed) * 2 * px; const f = polyPath([[p[0] - 3.5 * px, p[1]], [p[0] + 3.5 * px, p[1]], [p[0] + fl, p[1] + 9 * px]]); wash(f, cols[(i + seed) % 5], a, px * .2); }
}
function lightString(p0, p1, sag, t, lit = 1, seed = 0) {
  const px = PX(), N = 16, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N; pts.push([lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + sag * 4 * u * (1 - u)]); }
  lline(pts, '#2a1a10', .7, .8 * px);
  const cols = [WARM, PINK, AQUA, GOLD, VIOLET];
  pts.forEach((p, i) => { if (i % 2) return; const on = lit * (.55 + .45 * Math.sin(t * 2.2 - i * .7 + seed)); edot(p[0], p[1] + 2 * px, 2.2 * px, cols[(i / 2 + seed) % 5], on); glow(p[0], p[1] + 2 * px, 9 * px, cols[(i / 2 + seed) % 5], .25 * on); });
}
function windmill(x, by, h, t, lit = 1, seed = 0) {
  push(x, by, 0, 1, 1);
  const px = PX(), w = h * .34;
  const body = polyPath([[-w / 2, 0], [-w * .3, -h], [w * .3, -h], [w / 2, 0]]);
  wash(body, '#d8c098', 1, px * .5, '#2a1a10', 1.4 * px); hatch(body, [0, -h, w / 2, 0], px, .25, 2.4, .05);
  skin(body, [-w / 2, -h, w / 2, 0], { t, seed, stip: 30, dotR: 2 * px, bands: 5, bandCol: 'rgb(120,80,50)', bandA: .12 });
  const wp = new Path2D(); wp.arc(0, -h * .55, w * .12, 0, TAU); wash(wp, '#1a1220', 1, px * .2); warmFill(wp, .9 * lit);
  const cap = polyPath([[-w * .38, -h], [0, -h - h * .16], [w * .38, -h]]); wash(cap, '#6a3a3a', 1, px * .3, '#1a0a0a', px);
  const hub = [0, -h * 1.02], sa = t * .45 + seed;
  for (let k = 0; k < 4; k++) {
    const an = sa + k * PI / 2, c = Math.cos(an), s = Math.sin(an), Lb = h * .75, bw = h * .13;
    const P = (u, v) => [hub[0] + c * u * Lb - s * v * bw, hub[1] + s * u * Lb + c * v * bw];
    wash(polyPath([P(.18, 0), P(1, 0), P(1, 1), P(.18, 1)]), 'rgba(240,230,210,1)', .45, px * .2);
    lline([hub, P(1, 0)], '#3a2418', 1, 1.4 * px);
    for (let j = 1; j <= 5; j++) lline([P(.18 + j * .164, 0), P(.18 + j * .164, 1)], '#3a2418', .6, .7 * px);
    lline([P(.18, 1), P(1, 1)], '#3a2418', .7, .8 * px);
    edot(P(1, .5)[0], P(1, .5)[1], 1.8 * px, PINK, .7 * lit);
  }
  edot(hub[0], hub[1], 2.4 * px, GOLD, .9);
  pop();
}
function barnacle(x, y, r, t, i) {
  const px = PX(), p = polyPath([[x - r, y], [x - r * .6, y - r * .9], [x + r * .6, y - r * .9], [x + r, y]]);
  wash(p, i % 3 ? '#d8d0c0' : '#c8b8a8', .95, px * .3, '#3a3028', .8 * px); hatch(p, [x, y - r, x + r, y], px, .3, 1.8, .1);
  dot(L, x, y - r * .85, r * .3, '#2a2220', .9);
  const op = Math.max(0, Math.sin(t * 1.3 + i * 1.7));
  if (op > .1) for (let k = 0; k < 4; k++) { const an = -PI / 2 + (k - 1.5) * .35; const pts = []; for (let j = 0; j <= 5; j++) { const v = j / 5; pts.push([x + Math.cos(an + v * .9) * r * 1.6 * v * op, y - r * .85 + Math.sin(an + v * .9) * r * 1.6 * v * op]); } eline(pts, [170, 240, 230], .35 * op, .9 * px); }
}
function coralTree(x, by, h, t, hue, seed) {
  const px = PX(), col = hsla(hue, 55, 55, 1);
  const br = (x0, y0, an, len, d) => {
    if (d > 4) return;
    const x2 = x0 + Math.cos(an) * len, y2 = y0 + Math.sin(an) * len;
    lline([[x0, y0], [x2, y2]], col, 1, Math.max(1, 5 - d) * px * 1.2);
    const sw = Math.sin(t * .7 + d + seed) * .08;
    if (d === 4) { edot(x2, y2, 2 * px, hsl2rgb(hue + 20, 90, 75), .8 * (.5 + .5 * Math.sin(t * 1.6 + x2))); return; }
    br(x2, y2, an - .45 + sw, len * .72, d + 1); br(x2, y2, an + .4 + sw, len * .7, d + 1);
  };
  br(x, by, -PI / 2, h * .35, 0);
}

// ======================= THE WHALE'S TOWN (lighthouse, stilts, crooked stacked houses, chapel, windmill, bridges) =======================
function whaleTown(o) {
  const { x, y, len, t, dir = 1, a = 1, ph = 0, tilt = 0, lights = 1, beam = 1 } = o; if (a <= .003) return;
  push(x, y, tilt, dir * len, a, len);
  const w = t * .85 + ph;
  const sp = u => (.005 + .05 * Math.pow(u, 2.4)) * Math.sin(w - u * 3.2);
  const pr = u => (u < .3 ? .42 + .58 * Math.sin(u / .3 * PI / 2) : 1) * (u < .3 ? 1 : Math.pow(clamp(1 - (u - .3) / .62), 1.2));
  const topY = u => sp(u) - (.074 * pr(u) + .011);
  push(0, 0, 0, .001, 1); // milli-whale units
  const px = PX(), X = u => (u - .5) * 1000, Y = u => topY(u) * 1000, B = u => Y(u) + 5;
  const minY = (u0, u1) => { let m = 1e9; for (let k = 0; k <= 8; k++) m = Math.min(m, Y(lerp(u0, u1, k / 8))); return m; };
  // barnacle crust and a kelp garden on the tail
  for (let i = 0; i < 34; i++) { const u = .05 + i * .021 + hash1(i + 7) * .008; barnacle(X(u), Y(u) + 4 + hash1(i) * 5, 3 + 4.5 * hash1(i * 3), t, i); }
  for (let i = 0; i < 9; i++) { const u = .76 + i * .018, by = Y(u) + 3, pts = []; for (let k = 0; k <= 8; k++) { const v = k / 8; pts.push([X(u) + Math.sin(t * .8 + i + v * 3) * 10 * v, by - v * (40 + 30 * hash1(i))]); } lline(pts, '#2a5a4a', .9, 2.6 * px); edot(pts[8][0], pts[8][1], 2 * px, AQUA, .6 * lights); }
  // terrace garden and the windmill
  coralTree(X(.705), B(.705), 60, t, 330, 1); coralTree(X(.728), B(.728), 46, t, 180, 2);
  windmill(X(.66), B(.66), 86, t, lights, 3 + ph);
  // the crooked stack: three houses balanced on each other
  const b1 = B(.585);
  archHouse({ x: X(.585), by: b1, w: 56, h: 40, t, wall: WALLS[1], roof: ROOFS[1], roofH: 18, cols: 3, rows: 2, lit: lights, seed: 11, balcony: 1 });
  archHouse({ x: X(.585) + 7, by: b1 - 46, w: 40, h: 30, t, wall: WALLS[3], roof: ROOFS[2], roofT: 'mansard', roofH: 13, cols: 2, rows: 1, lit: lights, seed: 12, lean: .07, door: 0, chimney: 1 });
  archHouse({ x: X(.585) + 14, by: b1 - 88, w: 20, h: 22, t, wall: WALLS[6], roof: ROOFS[3], roofT: 'cone', roofH: 26, cols: 1, rows: 1, lit: lights, seed: 13, lean: -.09, door: 0 });
  // the onion-domed chapel
  archHouse({ x: X(.5), by: B(.5), w: 42, h: 46, t, wall: WALLS[0], roof: '#d86a7a', roofT: 'onion', roofH: 46, cols: 1, rows: 2, lit: lights, seed: 14 });
  // a village on stilts
  const u0 = .29, u1 = .43, top = minY(u0, u1) - 30;
  for (let k = 0; k <= 4; k++) { const u = lerp(u0 + .005, u1 - .005, k / 4); lline([[X(u), top], [X(u), Y(u) + 6]], '#3a2418', 1, 2.4 * px); if (k < 4) { const v = lerp(u0 + .005, u1 - .005, (k + 1) / 4); lline([[X(u), top + 3], [X(v), Y(v) + 2]], '#3a2418', .6, 1.2 * px); lline([[X(v), top + 3], [X(u), Y(u) + 2]], '#3a2418', .6, 1.2 * px); } }
  wash(polyPath([[X(u0) - 4, top], [X(u1) + 4, top], [X(u1) + 4, top + 5], [X(u0) - 4, top + 5]]), '#5a3a24', 1, px * .3, '#2a1608', px);
  for (let xx = X(u0) - 4; xx <= X(u1) + 4; xx += 4 * px) lline([[xx, top], [xx, top - 6 * px]], '#3a2418', .5, .6 * px);
  // a rope ladder down the whale's flank
  const lx0 = X(u0) - 2, ly1 = Y(u0) + 55; lline([[lx0, top + 5], [lx0 - 4, ly1]], '#3a2418', .8, 1 * px); lline([[lx0 + 7, top + 5], [lx0 + 3, ly1]], '#3a2418', .8, 1 * px);
  for (let k = 1; k < 9; k++) { const v = k / 9; lline([[lerp(lx0, lx0 - 4, v), lerp(top + 5, ly1, v)], [lerp(lx0 + 7, lx0 + 3, v), lerp(top + 5, ly1, v)]], '#3a2418', .7, .9 * px); }
  archHouse({ x: X(.33), by: top, w: 46, h: 58, t, wall: WALLS[2], roof: ROOFS[0], roofH: 26, cols: 2, rows: 3, lit: lights, seed: 15, clock: 1, chimney: 1 });
  archHouse({ x: X(.4), by: top, w: 22, h: 80, t, wall: WALLS[4], roof: ROOFS[3], roofT: 'cone', roofH: 36, cols: 1, rows: 4, lit: lights, seed: 16, door: 0 });
  // the lighthouse at the head
  const lb = B(.16), LH = 145;
  lightTower({ x: X(.16), by: lb, h: LH, w: 26, t, beam, lit: lights, seed: ph, reach: 3.5 });
  // bridges, lantern strings, bunting, a balloon lantern tethered to the turret
  ropeBridge([X(.16) + 9, lb - LH + 2], [X(.33) - 24, top - 58], 22, t, lights, 1);
  ropeBridge([X(.33) + 24, top - 58], [X(.5) - 18, B(.5) - 46], 16, t, lights, 2);
  ropeBridge([X(.5) + 18, B(.5) - 46], [X(.585) - 28, b1 - 40], 10, t, lights, 3);
  lightString([X(.4), top - 116], [X(.5), B(.5) - 92], 20, t, lights, 4);
  bunting([X(.585) + 20, b1 - 96], [X(.66), B(.66) - 86], 14, t, 5);
  bunting([X(.16) + 6, lb - LH * .55], [X(.29), top + 2], 18, t, 6);
  { const bx = X(.4) + 26 + Math.sin(t * .5 + ph) * 10, byy = top - 175 + Math.cos(t * .4) * 6; lline([[X(.4), top - 118], [bx, byy + 10]], '#3a2418', .5, .7 * px); const bp = new Path2D(); bp.ellipse(bx, byy, 9, 12, 0, 0, TAU); wash(bp, '#f2c08a', .9, px * .3, '#6a3a1a', px); warmFill(bp, .7 * lights); glow(bx, byy, 30, WARM, .35 * lights); }
  pop(); pop();
}

// ======================= HERMIT CRAB WITH A WHOLE CROOKED MANOR ON ITS SHELL =======================
function hermitHouse(o) {
  const { x, y, s, t, a = 1, dir = 1, walk = 1, items = 0, lights = 1, seed = 0, guest = 1 } = o; if (a <= .003) return;
  const ph = t * 3.4 * walk + seed, bob = Math.abs(Math.sin(ph)) * .025 * walk;
  push(x, y - bob * s, Math.sin(ph) * .015 * walk, s * dir, a, s);
  const px = PX();
  const leg = (bx, by, k, front) => { const p = ph + k * 1.35; const kx = bx - .2 - .06 * Math.sin(p), ky = by - .14 + .05 * Math.max(0, Math.sin(p)); const tx = bx - .34 + .09 * Math.cos(p), ty = by + .26 - .06 * Math.max(0, Math.sin(p)); lline([[bx, by], [kx, ky], [tx, ty]], front ? '#e8643a' : '#9a3a1e', 1, .06); dot(L, kx, ky, .03, front ? '#f08a5a' : '#7a2a14', 1); edot(kx, ky, .012, CYAN, .5 * lights); };
  for (let k = 0; k < 3; k++) leg(-.3 + k * .14, .2, k + 3, false);
  // the shell: a whelk with a long spire
  const shell = smoothPath([[-.55, .28], [-.64, -.1], [-.45, -.48], [-.05, -.6], [.38, -.58], [.68, -.66], [1.0, -.82], [.88, -.52], [.66, -.1], [.52, .22], [.1, .4]], true);
  const g = L.createRadialGradient(-.05, -.3, .05, .1, -.1, 1); g.addColorStop(0, '#fbe6cc'); g.addColorStop(.6, '#e0a888'); g.addColorStop(1, '#9a5a4a');
  wash(shell, g, 1, .01, '#4a2418', 1.6 * px);
  skin(shell, [-.65, -.85, 1, .4], { t, seed: 9 + seed, bands: 5, bandCol: 'rgb(170,80,70)', bandA: .28, rings: 8, ringR: .045, ringCol: 'rgb(255,235,215)', hue: 10, stip: 90, dotR: .02, iri: .6, sc: .09, scCol: 'rgb(120,50,40)', scA: .14, lw: 1 * px });
  hatch(shell, [-.1, -.6, .6, .4], px, .16, 2.6, .3);
  lline(spiralPts(-.06, -.06, .48, 1.4, 1, .6, 60), '#6a3020', .55, 1.8 * px);
  for (let k = 0; k < 5; k++) { const u = k / 5, cx = lerp(.3, .92, u), cy = lerp(-.42, -.76, u), r = .2 * (1 - u * .7); lline([[cx - r * .3, cy - r], [cx + r * .2, cy], [cx - r * .1, cy + r * .8]], '#6a3020', .5, 1.4 * px); }
  for (let i = 0; i < 14; i++) { const u = i / 13, p = [lerp(-.5, .95, u), lerp(.1, -.78, u) + Math.sin(u * 9) * .05]; edot(p[0], p[1], .016, [255, 190, 150], lights * (.3 + .7 * Math.max(0, Math.sin(u * 8 - t * 2.2)))); }
  // the manor
  archHouse({ x: -.38, by: -.38, w: .2, h: .82, t, wall: WALLS[1], roof: ROOFS[3], roofT: 'cone', roofH: .36, cols: 1, rows: 3, lit: lights, seed: 23 + seed, door: 0, finial: 1 });
  archHouse({ x: .02, by: -.52, w: .62, h: .44, t, wall: WALLS[0], roof: ROOFS[2], roofH: .26, cols: 2, rows: 2, lit: lights, seed: 21 + seed, balcony: 1, chimney: 1 });
  archHouse({ x: .12, by: -1.08, w: .42, h: .3, t, wall: WALLS[2], roof: ROOFS[0], roofT: 'mansard', roofH: .12, cols: 2, rows: 1, lit: lights, seed: 22 + seed, lean: .07, door: 0 });
  for (let i = 0; i < 6; i++) { const ax = -.02 + i * .06; anemoneTuft(ax + .1, -1.52 + Math.abs(i - 2.5) * .006, .05, t, 290 + i * 25, i); }
  lightTower({ x: .93, by: -.74, h: .44, w: .1, t, beam: lights, lit: lights, seed: 5 + seed, reach: 3 });
  // spiral stair round the shell up to the front door
  const st = []; for (let i = 0; i <= 22; i++) { const u = i / 22; st.push([lerp(-.5, -.12, u) + Math.sin(u * PI * 1.6) * .16, lerp(.08, -.52, u)]); }
  lline(st, '#4a2a1a', .9, 2 * px); lline(st.map(p => [p[0], p[1] - .06]), '#4a2a1a', .6, 1 * px);
  st.forEach((p, i) => i % 2 === 0 && lline([p, [p[0], p[1] - .06]], '#4a2a1a', .5, .8 * px));
  // string lights turret -> lighthouse; laundry line with the belongings
  lightString([-.38, -1.56], [.93, -1.24], .22, t, lights, 2);
  const l0 = [.34, -1.0], l1 = [.9, -.95]; lline([l0, [(l0[0] + l1[0]) / 2, l0[1] + .08], l1], '#3a2418', .8, 1 * px);
  const hang = [
    (u) => { const p = smoothPath([[-.03, 0], [.04, 0], [.04, .1], [.1, .14], [.1, .19], [-.03, .17]], true); wash(p, '#7a6ad0', 1, .005, '#302468', px); },
    (u) => { const p = new Path2D(); p.moveTo(-.06, .02); p.lineTo(.06, .02); p.quadraticCurveTo(.05, .12, 0, .12); p.quadraticCurveTo(-.05, .12, -.06, .02); wash(p, '#f2f0ea', 1, .005, '#6a7a9a', px); },
    (u) => { const p = new Path2D(); p.arc(0, .06, .045, 0, TAU); wash(p, '#eef4ff', 1, .005, '#8090a8', px); glow(0, .06, .12, [220, 240, 255], .5); },
    (u) => { const p = polyPath([[-.05, 0], [.05, 0], [.04, .16], [-.04, .16]]); wash(p, '#e86a6a', 1, .005, '#5a1a1a', px); hatch(p, [-.05, 0, .05, .16], px, .3, 2, .2, '#fff'); },
    (u) => { const p = new Path2D(); p.rect(-.035, 0, .07, .1); wash(p, '#c58a3a', 1, .005, '#5a3a10', px); warmFill(p, .8); glow(0, .05, .14, GOLD, .5); },
  ];
  for (let i = 0; i < hang.length; i++) { const u = clamp(items - i); if (u <= 0) break; const v = (i + .6) / (hang.length + .4); const hx = lerp(l0[0], l1[0], v), hy = lerp(l0[1], l1[1], v) + .08 * Math.sin(v * PI) - (1 - easeOut(u)) * .6; push(hx, hy, Math.sin(t * 2.2 + i) * .15, 1, ease(u * 2)); hang[i](u); pop(); }
  // a bunny nudibranch lives on the balcony
  if (guest) bunnyNudi({ x: -.18, y: -.86, s: .13, t, a: 1, dir: 1, seed: 4 + seed, hat: 0 });
  // the crab itself, peeking out
  const cara = smoothPath([[-.42, .02], [-.62, -.04], [-.78, .08], [-.74, .24], [-.5, .3], [-.38, .2]], true);
  wash(cara, '#e8643a', 1, .01, '#5a1a0a', 1.4 * px); skin(cara, [-.8, -.05, -.38, .3], { t, seed: 3, stip: 30, dotR: .015, stipCol: 'rgb(255,230,210)', dots: 5, dotR: .014, dotCol: [255, 160, 120] });
  for (const k of [0, 1]) { const ex = -.68 - k * .1, ey = -.24 + Math.sin(t * 2 + k) * .03, bl = Math.sin(t * .8 + k * .3 + seed) > .985 ? .1 : 1; lline([[-.6, .02], [ex, ey]], '#d8582e', 1, .035); push(ex, ey, 0, 1, 1, bl); dot(L, 0, 0, .05, '#140806', 1); pop(); glow(ex - .012, ey - .015, .018, [255, 255, 255], .9 * bl); }
  for (const k of [0, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([-.7 - v * .45 - k * .05, -.05 - v * .4 + Math.sin(t * 1.3 + v * 4 + k) * .05 * v]); } eline(pts, [255, 200, 170], .4, .8 * px); lline(pts, '#a8401e', .6, .012); }
  // claws: a big one held up proudly, a small one
  const cl = Math.max(0, Math.sin(t * 1.7 + seed)) * .25;
  push(-.82, .16, -.25 + Math.sin(t * .9) * .08, 1, 1);
  const big = smoothPath([[0, -.06], [-.24, -.12], [-.36, -.02], [-.24, .1], [0, .08]], true); wash(big, '#f06e3e', 1, .01, '#5a1a0a', 1.4 * px);
  skin(big, [-.36, -.13, 0, .1], { t, seed: 6, stip: 20, dotR: .012, stipCol: 'rgb(255,240,220)', dots: 4, dotR: .013, dotCol: CYAN });
  push(-.3, -.02, -cl, 1, 1); wash(smoothPath([[0, 0], [-.14, -.06], [-.18, 0], [-.06, .03]], true), '#f6845a', 1, .005, '#5a1a0a', px); pop();
  pop();
  wash(smoothPath([[-.74, .26], [-.92, .32], [-.98, .4], [-.84, .42], [-.7, .34]], true), '#e8643a', 1, .005, '#5a1a0a', px);
  for (let k = 0; k < 3; k++) leg(-.5 + k * .13, .26, k, true);
  pop();
}
function anemoneTuft(x, y, h, t, hue, seed) {
  const px = PX();
  for (let k = 0; k < 7; k++) { const an = -PI / 2 + (k - 3) * .28 + Math.sin(t * 1.4 + k + seed) * .12, pts = []; for (let j = 0; j <= 5; j++) { const v = j / 5; pts.push([x + Math.cos(an + v * .3) * h * v, y + Math.sin(an + v * .3) * h * v]); } lline(pts, hsla(hue, 60, 60, 1), .9, 1.6 * px); edot(pts[5][0], pts[5][1], 1.8 * px, hsl2rgb(hue + 30, 90, 75), .7); }
}

// ======================= BUNNY NUDIBRANCH (Jorunna: fluffy, speckled, black-tipped ears) =======================
function bunnyNudi(o) {
  const { x, y, s, t, a = 1, dir = 1, seed = 0, hat = 0, hue = 48, crawl = 1, hop = 0, look = 0, cup = 0, sleep = 0 } = o; if (a <= .003) return;
  const hp = hop > 0 ? Math.abs(Math.sin(t * 5 + seed)) * hop : 0;
  push(x, y - hp * s * .5, Math.sin(t * .8 + seed) * .05, s * dir, a, s);
  const px = PX();
  glow(0, 0, 1.2, hsl2rgb(hue, 80, 78), .2);
  const pts = []; for (let i = 0; i < 28; i++) { const an = i / 28 * TAU; const r = 1 + .05 * Math.sin(an * 7 + t * 2 * crawl + seed); pts.push([Math.cos(an) * .62 * r + Math.sin(t * 2 * crawl + Math.cos(an) * 3) * .02, Math.sin(an) * .34 * r]); }
  const body = smoothPath(pts, true);
  const g = L.createRadialGradient(-.15, -.15, .05, 0, 0, .7); g.addColorStop(0, '#fffaf0'); g.addColorStop(.7, hsla(hue, 70, 90, 1)); g.addColorStop(1, hsla(hue, 60, 74, 1));
  wash(body, g, 1, .01, hsla(hue, 40, 45, 1), 1.2 * px);
  skin(body, [-.65, -.4, .65, .35], { t, seed: seed + 1, stip: 110, dotR: .022, stipCol: 'rgb(30,20,10)', iri: .5, hue: 40, dots: 8, dotR: .02, dotCol: [255, 240, 200] });
  L.save(); L.globalAlpha = clamp(A() * .6); L.strokeStyle = '#fffdf6'; L.lineWidth = 1.2 * px; L.beginPath();
  for (let i = 0; i < 90; i++) { const an = i / 90 * TAU, cx = Math.cos(an) * .62, cy = Math.sin(an) * .34, k = .05 + .035 * hash1(i + seed); L.moveTo(cx, cy); L.lineTo(cx + Math.cos(an + (hash1(i) - .5)) * k, cy + Math.sin(an + (hash1(i * 3) - .5)) * k * 1.3); }
  L.stroke(); L.restore();
  for (const k of [-1, 1]) {
    const tw = Math.sin(t * 3 + seed + k) * .12 + (Math.sin(t * 7 + seed * 2) > .97 ? .3 : 0);
    push(-.3 + k * .1, -.27, -.2 + k * .22 + tw, 1, 1);
    wash(smoothPath([[-.065, 0], [-.075, -.25], [0, -.44], [.075, -.25], [.065, 0]], true), '#f6efe0', 1, .005, '#5a4a30', px);
    wash(smoothPath([[-.07, -.21], [0, -.44], [.07, -.21], [0, -.17]], true), '#151010', 1, .004);
    for (let j = 0; j < 5; j++) lline([[-.05, -.05 - j * .035], [.05, -.06 - j * .035]], '#8a7a5a', .5, .8 * px);
    pop();
  }
  for (let i = 0; i < 9; i++) { const an = -PI / 2 + (i - 4) * .3 + Math.sin(t * 2 + i) * .08, bx = .44, by = -.2; lline([[bx, by], [bx + Math.cos(an) * .15, by + Math.sin(an) * .15]], '#fff8ea', .9, 2.2 * px); edot(bx + Math.cos(an) * .16, by + Math.sin(an) * .16, .02, [255, 230, 190], .6); }
  const bl = sleep > .5 ? .08 : Math.sin(t * .9 + seed * 3) > .985 ? .15 : 1;
  for (const k of [-1, 1]) { push(-.42 + k * .09 + look * .03, -.08, 0, 1, 1, bl); dot(L, 0, 0, .036, '#100808', 1); pop(); if (bl > .5) glow(-.42 + k * .09 + .01, -.095, .012, [255, 255, 255], .9); dot(L, -.42 + k * .13, .03, .035, 'rgb(255,150,160)', .5); }
  lline([[-.47, .07], [-.44, .09], [-.41, .07]], '#3a2020', .8, 1 * px);
  if (cup) { push(-.66, .08, 0, 1, 1); const p = new Path2D(); p.moveTo(-.09, -.06); p.lineTo(.09, -.06); p.quadraticCurveTo(.08, .07, 0, .07); p.quadraticCurveTo(-.08, .07, -.09, -.06); wash(p, '#f4efe6', 1, .003, '#6a7a9a', px); lline(spiralPts(.1, 0, .03, .5, 1, -PI / 2, 8), '#6a7a9a', .8, 1 * px); for (let i = 0; i < 2; i++) { const q = (t * .4 + i * .5) % 1; dot(L, Math.sin(q * 6 + i) * .03, -.08 - q * .25, .015 + q * .02, 'rgb(230,240,255)', .4 * (1 - q)); } pop(); }
  if (hat > 0) partyHat(-.12, -.3, .3, -.15, t, hat, seed, 320 + seed * 40);
  pop();
}
function partyHat(x, y, h, rot, t, a, seed, hue = 320) {
  push(x, y, rot + Math.sin(t * 2 + seed) * .06, 1, a);
  const px = PX(), p = polyPath([[-h * .36, 0], [0, -h], [h * .36, 0]]);
  wash(p, hsla(hue, 70, 60, 1), 1, .003, hsla(hue, 60, 28, 1), px);
  skin(p, [-h * .4, -h, h * .4, 0], { t, seed, bands: 3, bandCol: 'rgb(255,240,180)', bandA: .55, dots: 4, dotR: h * .05, dotCol: HONEY });
  edot(0, -h, h * .1, [255, 230, 140], .9); glow(0, -h, h * .45, [255, 220, 150], .35);
  pop();
}

// ======================= CORAL KEYS: brain, staghorn, sea fan, organ-pipe, mushroom =======================
function coralKey(bow, hue, t, seed, link = .08) {
  const px = PX(), col = hsla(hue, 62, 68, 1), dk = hsla(hue, 50, 28, 1), lt = hsl2rgb(hue, 90, 76);
  for (let k = 0; k < Math.round(link / .045); k++) { const lp = new Path2D(); lp.ellipse(0, k * .045 + .022, .012, .026, 0, 0, TAU); L.save(); L.globalAlpha = A(); L.strokeStyle = '#d8c8b0'; L.lineWidth = 2.2 * px; L.stroke(lp); L.restore(); }
  L.translate(0, link); E.translate(0, link);
  const bc = [0, .16], br = .14;
  if (bow === 'brain') {
    const p = new Path2D(); p.arc(bc[0], bc[1], br, 0, TAU); p.arc(bc[0], bc[1], br * .32, 0, TAU, true);
    wash(p, col, 1, .004, dk, 1.2 * px);
    L.save(); L.clip(p); for (let k = 0; k < 4; k++) { const pts = []; const rr = br * (.42 + k * .17); for (let i = 0; i <= 60; i++) { const an = i / 60 * TAU; const r = rr + Math.sin(an * (14 + k * 3) + k) * br * .06; pts.push([bc[0] + Math.cos(an) * r, bc[1] + Math.sin(an) * r]); } lline(pts, dk, .55, 1 * px); } L.restore();
    skin(p, [-br, bc[1] - br, br, bc[1] + br], { t, seed, iri: .6, hue, dots: 6, dotR: .01, dotCol: lt });
  } else if (bow === 'stag') {
    const b = (x0, y0, an, len, d) => { if (d > 4) return; const x2 = x0 + Math.cos(an) * len, y2 = y0 + Math.sin(an) * len; lline([[x0, y0], [x2, y2]], col, 1, (4.2 - d * .7) * px * 1.3); if (d === 4 || len < .02) { edot(x2, y2, .012, lt, .6 + .4 * Math.sin(t * 2 + x2 * 40)); return; } b(x2, y2, an - .5 + Math.sin(t * .6 + d) * .05, len * .7, d + 1); b(x2, y2, an + .45, len * .68, d + 1); };
    for (let k = 0; k < 5; k++) b(bc[0], bc[1] + br * .5, -PI / 2 + (k - 2) * .55, .07, 0);
    const ring = new Path2D(); ring.arc(bc[0], bc[1] + br * .45, br * .3, 0, TAU); L.save(); L.globalAlpha = A(); L.strokeStyle = col; L.lineWidth = 3 * px; L.stroke(ring); L.restore();
  } else if (bow === 'fan') {
    const f = new Path2D(); f.moveTo(0, bc[1] + br); for (let i = 0; i <= 20; i++) { const an = -PI * .95 + i / 20 * PI * .9; f.lineTo(Math.cos(an) * br * 1.25, bc[1] + br + Math.sin(an) * br * 1.9); } f.closePath();
    wash(f, hsla(hue, 50, 40, 1), .55, .004);
    for (let k = 0; k < 9; k++) { const an = -PI * .95 + k / 8 * PI * .9; lline([[0, bc[1] + br], [Math.cos(an) * br * 1.25, bc[1] + br + Math.sin(an) * br * 1.9]], col, .9, 1.2 * px); }
    for (let r = 1; r <= 4; r++) { const pts = []; for (let i = 0; i <= 16; i++) { const an = -PI * .95 + i / 16 * PI * .9; pts.push([Math.cos(an) * br * 1.25 * r / 4, bc[1] + br + Math.sin(an) * br * 1.9 * r / 4]); } lline(pts, col, .7, .9 * px); pts.forEach((q, i) => i % 3 === 0 && edot(q[0], q[1], .008, lt, .5 + .5 * Math.sin(t * 2.4 + i + r))); }
  } else if (bow === 'organ') {
    for (let k = 0; k < 7; k++) { const xx = (k - 3) * .036, hh = .12 + .06 * Math.sin(k * 1.7) + .03 * (3 - Math.abs(k - 3)); const p = new Path2D(); p.rect(xx - .015, bc[1] + br - hh, .03, hh); wash(p, col, 1, .002, dk, .8 * px); for (let j = 1; j < 4; j++) lline([[xx - .015, bc[1] + br - hh * j / 4], [xx + .015, bc[1] + br - hh * j / 4]], dk, .5, .7 * px); edot(xx, bc[1] + br - hh, .012, lt, .6 + .4 * Math.sin(t * 1.8 + k)); }
  } else {
    const p = new Path2D(); p.ellipse(bc[0], bc[1], br * 1.05, br * .8, 0, 0, TAU); wash(p, col, 1, .004, dk, 1.2 * px);
    for (let k = 0; k < 28; k++) { const an = k / 28 * TAU; lline([[bc[0] + Math.cos(an) * br * .15, bc[1] + Math.sin(an) * br * .12], [bc[0] + Math.cos(an) * br, bc[1] + Math.sin(an) * br * .76]], dk, .45, .7 * px); }
    lline([[bc[0] - br * .3, bc[1]], [bc[0] + br * .3, bc[1]]], '#1a0a10', 1, 2 * px); skin(p, [-br, bc[1] - br, br, bc[1] + br], { t, seed, iri: .5, hue, dots: 5, dotR: .01, dotCol: lt });
  }
  // the shaft: pale coral bone, ridged, with polyps that open and close
  const sh = smoothPath([[-.03, bc[1] + br * .9], [.03, bc[1] + br * .9], [.022, .5], [.03, .62], [.02, .8], [-.02, .8], [-.028, .62], [-.022, .5]], true);
  const sg = L.createLinearGradient(0, bc[1], 0, .8); sg.addColorStop(0, hsla(hue, 50, 82, 1)); sg.addColorStop(1, '#efe4d2');
  wash(sh, sg, 1, .003, '#7a6a5a', px); hatch(sh, [0, bc[1], .03, .8], px, .25, 1.8, .02);
  skin(sh, [-.03, bc[1], .03, .8], { t, seed, stip: 20, dotR: .006, iri: .5, hue });
  for (let yy = .38; yy < .78; yy += .05) lline([[-.024, yy], [.024, yy + .01]], '#9a8a78', .6, .7 * px);
  for (let k = 0; k < 3; k++) { const py = .4 + k * .11, sd = k % 2 ? 1 : -1, op = .5 + .5 * Math.sin(t * 1.5 + k * 1.3 + seed); for (let j = 0; j < 8; j++) { const an = j / 8 * TAU; eline([[sd * .03, py], [sd * .03 + Math.cos(an) * .03 * op, py + Math.sin(an) * .03 * op]], lt, .5, .8 * px); } edot(sd * .03, py, .008, lt, .7); }
  // the bit: teeth grown as little coral branches
  for (let j = 0; j < 3; j++) { const yy = .6 + j * .07, ln = .06 + .05 * hash1(j + seed * 3); lline([[.02, yy], [.02 + ln, yy], [.02 + ln, yy + .045]], col, 1, 3 * px); lline([[.02 + ln * .6, yy], [.02 + ln * .7, yy - .03]], col, .9, 1.6 * px); edot(.02 + ln * .7, yy - .03, .009, lt, .7); }
  glow(0, bc[1], .3, lt, .18);
}
function coralKeys(o) {
  const { x, y, s, t, a = 1, gone = 0 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .7) * .16, s, a);
  const px = PX(), R = .27, rw = .042;
  lline([[0, -R - rw], [0, -3]], '#b8a8c8', .5, 1 * px);
  const ring = new Path2D(); ring.arc(0, 0, R + rw, 0, TAU); ring.arc(0, 0, R - rw, 0, TAU, true);
  wash(ring, '#e8b4a0', 1, .004, '#6a3a2a', 1.4 * px);
  L.save(); L.clip(ring); for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 120; i++) { const an = i / 120 * TAU; const r = R + (j - 1) * rw * .55 + Math.sin(an * 30 + j * 2) * rw * .22; pts.push([Math.cos(an) * r, Math.sin(an) * r]); } lline(pts, '#8a4a3a', .6, 1.1 * px); } L.restore();
  skin(ring, [-R - rw, -R - rw, R + rw, R + rw], { t, seed: 3, stip: 70, dotR: .01, iri: .5, hue: 20, dots: 12, dotR: .012, dotCol: [255, 190, 170] });
  for (let k = 0; k < 9; k++) { const an = -PI * .95 + k / 8 * PI * 1.1; const ox = Math.cos(an) * (R + rw), oy = Math.sin(an) * (R + rw); if (k % 2) anemoneTuft(ox, oy, .07, t, 160 + k * 30, k); else { L.save(); E.save(); L.translate(ox, oy); E.translate(ox, oy); L.rotate(an + PI / 2); E.rotate(an + PI / 2); coralTree(0, 0, .22, t, 300 + k * 20, k); L.restore(); E.restore(); } }
  for (let i = 0; i < 5; i++) { const an = t * .7 + i * 1.26; fish(Math.cos(an) * R * 1.0, Math.sin(an) * R * .9, an + PI / 2, .07, '#2a4a7a', AQUA, .9, t, i); }
  glow(0, 0, R * 2.2, [255, 200, 180], .15);
  const keys = [['brain', 18], ['stag', 190], ['fan', 290], ['organ', 352], ['mush', 140]];
  keys.forEach(([bow, hue], i) => {
    if (i === 0 && gone > 0) return;
    const an = PI / 2 + (i - 2) * .42;
    push(Math.cos(an) * R, Math.sin(an) * R, (i - 2) * .22 + Math.sin(t * 1.1 + i * 1.7) * .14, 1, 1);
    coralKey(bow, hue, t, i, [.05, .32, .1, .42, .2][i]);
    pop();
  });
  pop();
}

// ======================= THE GUESTS WHO WOULD RATHER STAY =======================
// a pufferfish in a party hat, inflating in protest
function puffer(o) {
  const { x, y, s, t, a = 1, dir = 1, puff = 0, hat = 1, seed = 0, look = 0 } = o; if (a <= .003) return;
  push(x, y, Math.sin(t * .9 + seed) * .08, s * dir, a, s);
  const px = PX(), R = .45 + .38 * puff;
  glow(0, 0, R * 2.2, [255, 220, 140], .14);
  const tf = Math.sin(t * 6 + seed) * .12;
  wash(smoothPath([[R * .85, 0], [R + .3, -.2 + tf], [R + .24, 0], [R + .3, .2 + tf]], true), '#d8b050', 1, .005, '#5a4010', px);
  const body = new Path2D(); body.ellipse(0, 0, R * 1.1, R, 0, 0, TAU);
  const g = L.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#d8b84a'); g.addColorStop(.55, '#f0dc8a'); g.addColorStop(1, '#fff6e0');
  wash(body, g, 1, .01, '#5a4010', 1.6 * px);
  skin(body, [-R * 1.1, -R, R * 1.1, R], { t, seed: seed + 2, rings: 9, ringR: .05 * (1 + puff * .4), ringCol: 'rgb(120,80,30)', hue: 40, stip: 70, dotR: .02, stipCol: 'rgb(90,60,20)', dots: 10, dotR: .018, dotCol: [180, 255, 220], iri: .3 });
  for (let i = 0; i < 30; i++) { const an = i / 30 * TAU, k = .04 + .13 * puff; lline([[Math.cos(an) * R * 1.08, Math.sin(an) * R * .98], [Math.cos(an) * (R * 1.08 + k), Math.sin(an) * (R * .98 + k)]], '#6a4a18', .8, 1.4 * px); edot(Math.cos(an) * (R * 1.08 + k), Math.sin(an) * (R * .98 + k), .01, [255, 240, 190], .5 * puff); }
  wash(smoothPath([[-.05, .05], [.12, .22 + Math.sin(t * 9) * .06], [.2, .08]], true), '#e8c860', .9, .004);
  const ex = -R * .5, ey = -R * .25;
  dot(L, ex, ey, .14, '#fffaf0', 1); dot(L, ex - .03 + look * .04, ey + .01, .08, '#140a06', 1); glow(ex - .05, ey - .04, .025, [255, 255, 255], .9);
  lline([[ex - .14, ey - .16 - puff * .05], [ex + .12, ey - .2 + puff * .08]], '#3a2a10', 1, 2 * px);
  const mo = new Path2D(); mo.ellipse(-R * 1.02, .06, .035 + puff * .03, .03 + puff * .04, 0, 0, TAU); wash(mo, '#5a2020', 1, .003);
  dot(L, ex + .04, ey + .2, .06, 'rgb(255,150,150)', .45);
  if (hat) partyHat(-.1, -R * .92, .38, -.3, t, hat, seed, 190);
  pop();
}
// a cuttlefish whose skin spells out what it is thinking
function cuttle(o) {
  const { x, y, s, t, a = 1, dir = 1, text = '', textA = 1, seed = 0, hue = 300 } = o; if (a <= .003) return;
  push(x, y + Math.sin(t * .9 + seed) * s * .04, Math.sin(t * .6 + seed) * .04, s * dir, a, s);
  const px = PX();
  const fin = []; for (let i = 0; i <= 40; i++) { const u = i / 40, an = u * TAU; fin.push([.45 + Math.cos(an) * .82 + Math.sin(an * 6 - t * 5) * .025, Math.sin(an) * (.36 + .05 * Math.sin(an * 7 - t * 5))]); }
  wash(smoothPath(fin, true), hsla(hue, 50, 70, 1), .45, .006);
  for (let i = 0; i < 40; i += 2) edot(fin[i][0], fin[i][1], .012, hsl2rgb(hue + 40, 90, 75), .5);
  const m = smoothPath([[-.3, 0], [-.18, -.26], [.4, -.31], [1.1, -.22], [1.26, 0], [1.1, .22], [.4, .3], [-.18, .25]], true);
  const g = L.createLinearGradient(0, -.3, 0, .3); g.addColorStop(0, hsla(hue, 40, 30, 1)); g.addColorStop(1, hsla(hue + 20, 45, 58, 1));
  wash(m, g, 1, .01, hsla(hue, 50, 16, 1), 1.4 * px);
  skin(m, [-.3, -.32, 1.26, .32], { t, seed, bands: 5, bandCol: hsla(hue + 30, 70, 70, 1), bandA: .16, rings: 7, ringR: .045, ringCol: 'rgb(255,230,250)', hue: hue + 60, iri: .9, stip: 80, dotR: .02, dots: 10, dotR: .014, dotCol: hsl2rgb(hue + 120, 90, 75) });
  // passing clouds of colour (chromatophore waves)
  L.save(); L.clip(m); for (let k = 0; k < 3; k++) { const cx = 1.3 - ((t * .35 + k / 3) % 1) * 1.8; L.globalAlpha = clamp(A() * .25); L.fillStyle = hsla(hue - 40, 50, 20, 1); L.beginPath(); L.ellipse(cx, 0, .16, .34, 0, 0, TAU); L.fill(); } L.restore();
  if (text) smallText(text, .5, 0, .2, 'rgba(255,248,235,1)', textA, [255, 230, 250], dir);
  // head, W-pupil eyes, arms
  wash(smoothPath([[-.32, -.18], [-.55, -.14], [-.6, .12], [-.32, .2]], true), hsla(hue, 40, 40, 1), 1, .006, hsla(hue, 50, 16, 1), px);
  for (let i = 0; i < 8; i++) { const yy = -.12 + i * .034, pts = []; for (let k = 0; k <= 6; k++) { const v = k / 6; pts.push([-.58 - v * .32, yy + (yy) * v * .8 + Math.sin(t * 2.4 + i + v * 3) * .04 * v]); } lline(pts, hsla(hue, 45, 50, 1), .9, .03 * (1 - i * .03)); }
  dot(L, -.43, -.07, .07, '#f2ecd8', 1); lline([[-.47, -.08], [-.45, -.05], [-.43, -.08], [-.41, -.05], [-.39, -.08]], '#140a10', 1, 2.2 * px); glow(-.45, -.1, .015, [255, 255, 255], .8);
  pop();
}
// a disco-ball jellyfish: a mirrored bell that throws flecks of light (still dancing after everyone else stopped)
function discoJelly(o) {
  const { x, y, r, t, a = 1, seed = 0, on = 1 } = o; if (a <= .003) return;
  push(x, y + Math.sin(t * 1.2 + seed) * r * .06, Math.sin(t * .5) * .08, r, a);
  const px = PX();
  for (let i = 0; i < 14; i++) { const bx = -.8 + i * .123, pts = []; for (let k = 0; k <= 14; k++) { const v = k / 14; pts.push([bx + Math.sin(t * 1.6 + i + v * 5) * .12 * v, .05 + v * (1.4 + .5 * hash1(i))]); } lline(pts, ['#e86a9a', '#f2c46a', '#6ac4e8', '#b48ae0'][i % 4], .7, 2 * px); edot(pts[14][0], pts[14][1], .02, [PINK, GOLD, CYAN, VIOLET][i % 4], .7 * on); }
  const bell = new Path2D(); bell.moveTo(-1, .05); bell.bezierCurveTo(-1, -.75, -.5, -1, 0, -1); bell.bezierCurveTo(.5, -1, 1, -.75, 1, .05);
  for (let i = 8; i >= 0; i--) bell.quadraticCurveTo(-1 + (i + .5) / 8 * 2, .16, -1 + i / 8 * 2, .05);
  bell.closePath();
  wash(bell, '#6a7a9a', 1, .008, '#1a2030', 1.4 * px);
  L.save(); E.save(); L.clip(bell); E.clip(bell);
  const spin = t * .35 * on + seed;
  for (let r0 = 0; r0 < 7; r0++) for (let c = 0; c < 14; c++) {
    const v0 = r0 / 7, v1 = (r0 + 1) / 7, u = (c / 14 + spin) % 1, u1 = u + 1 / 14;
    const P = (uu, vv) => { const th = (uu - .5) * PI, ph = vv * PI / 2; return [Math.sin(th) * Math.sin(ph + .05) * 1.02, -Math.cos(ph) * 1.0 + .05]; };
    if (u1 > 1) continue;
    const q = polyPath([P(u, v0), P(u1, v0), P(u1, v1), P(u, v1)]), hh = hash1(r0 * 31 + c * 7 + seed);
    L.globalAlpha = clamp(A() * .9); L.fillStyle = `rgb(${120 + hh * 120 | 0},${130 + hh * 110 | 0},${160 + hh * 90 | 0})`; L.fill(q);
    L.globalAlpha = clamp(A() * .5); L.strokeStyle = '#1a2030'; L.lineWidth = .8 * px; L.stroke(q);
    const sp = Math.sin(t * 3 + hh * 40) > .82 ? 1 : 0; if (sp && on > .05) { const cpt = P((u + u1) / 2, (v0 + v1) / 2); edot(cpt[0], cpt[1], .04, [255, 255, 240], on); }
  }
  L.restore(); E.restore();
  glow(0, -.4, 1.6, [200, 180, 255], .25 * on);
  for (let i = 0; i < 18; i++) { const an = i / 18 * TAU + t * .5 * on, rr = 1.8 + 1.4 * hash1(i + seed); edot(Math.cos(an) * rr, Math.sin(an) * rr * .7 - .3, .035, [PINK, AQUA, GOLD, VIOLET, PALE][i % 5], .55 * on * (.5 + .5 * Math.sin(t * 2 + i))); }
  pop();
}
// a conga line of tiny crabs in party hats
function congaCrabs(o) {
  const { x, y, s, t, a = 1, n = 6, dir = 1, walk = 1, confused = 0, seed = 0 } = o; if (a <= .003) return;
  for (let i = 0; i < n; i++) {
    const ph = t * 6 * walk + i * .9, cx = x - i * s * 1.3 * dir, cy = y - Math.abs(Math.sin(ph)) * s * .12 * walk + Math.sin(i * 2) * s * .05;
    push(cx, cy, Math.sin(ph) * .08 * walk + (confused ? Math.sin(t * 1.5 + i) * .1 * confused : 0), s * dir, a, s);
    const px = PX(), hue = 8 + i * 9;
    for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const p = ph + k + (sd > 0 ? PI : 0); lline([[sd * .25, .05], [sd * (.45 + k * .06), -.08 + Math.max(0, Math.sin(p)) * -.08], [sd * (.55 + k * .08), .25]], hsla(hue, 70, 45, 1), 1, .05); }
    const b = new Path2D(); b.ellipse(0, 0, .45, .3, 0, 0, TAU);
    wash(b, hsla(hue, 75, 58, 1), 1, .006, hsla(hue, 60, 22, 1), 1.2 * px);
    skin(b, [-.45, -.3, .45, .3], { t, seed: i + seed, stip: 26, dotR: .02, stipCol: 'rgb(255,230,210)', dots: 3, dotR: .02, dotCol: CYAN });
    for (const sd of [-1, 1]) { const up = i === 0 ? .2 : 0; lline([[sd * .3, -.1], [sd * .5 - .3 * dir * 0, -.35 - up], [-.55, -.3 - up * .5]], hsla(hue, 70, 45, 1), 1, .05); dot(L, -.6, -.3 - up * .5, .07, hsla(hue, 75, 55, 1), 1); }
    const lk = confused * Math.sin(t * 2.2 + i * 1.3) * .05;
    for (const sd of [-1, 1]) { lline([[sd * .12 - .05, -.22], [sd * .14 - .08, -.4]], hsla(hue, 70, 40, 1), 1, .03); dot(L, sd * .14 - .08 + lk, -.42, .055, '#100606', 1); glow(sd * .14 - .09 + lk, -.44, .015, [255, 255, 255], .8); }
    partyHat(.05, -.36, .34, .25, t, 1, i + seed, [320, 190, 45, 280, 140][i % 5]);
    if (confused > .05) smallText('?', .05, -1.05 - Math.sin(t * 3 + i) * .05, .45, '#fff6e0', confused * (.6 + .4 * Math.sin(t * 2 + i)), [255, 230, 190], dir);
    pop();
  }
}

// ======================= THE PARLOUR: a sitting room inside a whale's ribcage (one more story) =======================
function parlour(t, a, o = {}) {
  const { fire = 1, chand = 1 } = o; if (a <= .003) return;
  push(0, 0, 0, 1, a);
  const room = new Path2D(); room.moveTo(40, 1920); room.lineTo(40, 620); room.quadraticCurveTo(540, -40, 1040, 620); room.lineTo(1040, 1920); room.closePath();
  wash(room, '#4a2a3c', 1, 2);
  skin(room, [40, 240, 1040, 1920], { t, seed: 70, sc: 64, scCol: 'rgb(255,205,170)', scA: .14, hue: 30, lw: 2.2, shim: .45, rings: 10, ringR: 16, ringCol: 'rgb(255,222,190)', bands: 4, bandCol: 'rgb(210,150,120)', bandA: .06 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const sx = 130 + c * 170 + (r % 2) * 85, sy = 700 + r * 170; if (sx > 1000) continue; lline(spiralPts(sx, sy, 24, 1.8, (r + c) % 2 ? 1 : -1, r + c, 30), '#e0a888', .28, 2); if ((r + c) % 3 === 0) eline(spiralPts(sx, sy, 24, 1.8, 1, r + c, 30), [255, 200, 150], .12, 1.6); }
  // the whale's ribs as rafters
  for (let k = 0; k < 4; k++) { const yy = 640 + k * 70, pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([lerp(50, 1030, u), yy + (1 - Math.pow(Math.sin(u * PI), .7)) * 0 - Math.sin(u * PI) * (360 - k * 60)]); } lline(pts, '#2a1418', .7, 30 - k * 4); lline(pts, '#e8dcc4', .95, 20 - k * 4); lline(pts.map(p => [p[0], p[1] + 6]), '#a8987c', .6, 4); }
  // wainscot
  const wain = polyPath([[40, 1420], [1040, 1420], [1040, 1920], [40, 1920]]); wash(wain, '#3a1c24', 1, 2, '#160a0e', 3);
  for (let i = 0; i < 6; i++) { const px0 = 70 + i * 165; wash(polyPath([[px0, 1450], [px0 + 140, 1450], [px0 + 140, 1600], [px0, 1600]]), '#4a2430', 1, 1.5, '#1a0a10', 2); }
  hatch(wain, [40, 1420, 1040, 1920], 1, .14, 5, .02, '#000');
  lline([[40, 1420], [1040, 1420]], '#c8a060', .8, 6);
  // two arched windows looking out into the deep (a town-whale passes)
  for (const [wx, ph] of [[205, 0], [875, 1]]) {
    const wp = new Path2D(); wp.moveTo(wx - 110, 1020); wp.lineTo(wx - 110, 720); wp.arc(wx, 720, 110, PI, 0); wp.lineTo(wx + 110, 1020); wp.closePath();
    wash(wp, '#0a2440', 1, 1);
    L.save(); E.save(); L.clip(wp); E.clip(wp);
    for (let i = 0; i < 10; i++) { const u = (t * .03 + hash1(i + ph * 9)) % 1; edot(wx - 110 + u * 220, 640 + hash1(i + 3) * 380, 2 + 2 * hash1(i), i % 2 ? CYAN : AQUA, .7); }
    const wox = wx + 260 - ((t * 9 + ph * 120) % 520); const wo = { x: wox, y: 900 + ph * 30, len: 300, t, dir: 1, a: .85, ph: 2 + ph, spot: .5, tilt: -.05 };
    whale(wo); whaleTown(wo);
    jelly({ x: wx - 40 + ph * 70, y: 700 + Math.sin(t * .4 + ph) * 30, r: 22, t, hue: 40 + ph * 200, a: .8, seed: 90 + ph, tent: .5 });
    L.restore(); E.restore();
    L.save(); L.globalAlpha = A(); L.strokeStyle = '#6a4a2a'; L.lineWidth = 16; L.stroke(wp); L.strokeStyle = '#c8a060'; L.lineWidth = 4; L.stroke(wp); L.restore();
    lline([[wx, 610], [wx, 1020]], '#6a4a2a', 1, 8); lline([[wx - 110, 800], [wx + 110, 800]], '#6a4a2a', 1, 8);
    for (const sd of [-1, 1]) wash(smoothPath([[wx + sd * 130, 600], [wx + sd * 80, 620], [wx + sd * (95 + Math.sin(t * .5 + sd) * 8), 830], [wx + sd * 120, 1040], [wx + sd * 150, 1040]], true), '#7a2a3a', .85, 2);
    wash(polyPath([[wx - 130, 1020], [wx + 130, 1020], [wx + 140, 1042], [wx - 140, 1042]]), '#6a4a2a', 1, 1.5, '#2a1608', 2);
  }
  // the fireplace: stone surround, the fire is made of tiny jellyfish
  const fs = polyPath([[360, 1880], [360, 1500], [720, 1500], [720, 1880]]); wash(fs, '#8a7c74', 1, 2, '#2a2420', 3);
  skin(fs, [360, 1500, 720, 1880], { t, seed: 77, stip: 120, dotR: 4, stipCol: 'rgb(60,50,45)', rings: 6, ringR: 12, ringCol: 'rgb(200,190,180)' });
  for (let r = 0; r < 8; r++) { const yy = 1520 + r * 46; lline([[360, yy], [720, yy]], '#3a3430', .35, 2); for (let xx = 360 + (r % 2) * 40; xx < 720; xx += 80) lline([[xx, yy], [xx, yy + 46]], '#3a3430', .3, 2); }
  const fb = new Path2D(); fb.moveTo(420, 1880); fb.lineTo(420, 1660); fb.arc(540, 1660, 120, PI, 0); fb.lineTo(660, 1880); fb.closePath(); wash(fb, '#140a08', 1, 1.5);
  E.save(); E.clip(fb); L.save(); L.clip(fb);
  for (let i = 0; i < 11; i++) { const fx = 440 + i * 20, fl = .6 + .4 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 3.1 + i), fh = (90 + 70 * hash1(i)) * fl * fire; const fp = new Path2D(); fp.moveTo(fx - 16, 1870); fp.quadraticCurveTo(fx - 18, 1870 - fh * .5, fx + Math.sin(t * 4 + i) * 10, 1870 - fh); fp.quadraticCurveTo(fx + 18, 1870 - fh * .5, fx + 16, 1870); fp.closePath(); E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * .4 * fire); const g = E.createLinearGradient(0, 1870, 0, 1870 - fh); g.addColorStop(0, 'rgb(255,200,110)'); g.addColorStop(1, i % 3 ? 'rgba(255,110,90,0)' : 'rgba(150,120,255,0)'); E.fillStyle = g; E.fill(fp); E.restore(); }
  for (let i = 0; i < 4; i++) { const u = (t * .25 + i / 4) % 1; jelly({ x: 480 + i * 30 + Math.sin(u * 6 + i) * 14, y: 1840 - u * 170, r: 10 + 4 * hash1(i), t: t * 1.4, hue: 25 + i * 12, a: fire * Math.sin(u * PI), seed: 50 + i, tent: .4, arms: 0, bright: 1 }); }
  E.restore(); L.restore();
  wash(smoothPath([[450, 1870], [520, 1850], [600, 1858], [640, 1874], [520, 1882]], true), '#5a2a3a', 1, 1.5);
  for (let i = 0; i < 6; i++) { const u = (t * .3 + hash1(i)) % 1; edot(540 + Math.sin(u * 7 + i) * 60, 1840 - u * 400, 2.2, WARM, fire * .8 * (1 - u)); }
  glow(540, 1780, 260, WARM, .35 * fire);
  // the mantel: a nautilus clock, candles, a painting of a whale carrying a lighthouse
  wash(polyPath([[330, 1480], [750, 1480], [740, 1510], [340, 1510]]), '#6a4a2a', 1, 1.5, '#2a1608', 3);
  nautilus({ x: 540, y: 1430, s: 44, t: t * .2, a: 1, dir: -1, seed: 4 });
  { const cp = new Path2D(); cp.arc(532, 1430, 18, 0, TAU); wash(cp, '#f4ead0', 1, .5, '#3a2418', 2); warmFill(cp, .5); lline([[532, 1430], [532 + Math.cos(-PI / 2 + 1.6) * 9, 1430 + Math.sin(-PI / 2 + 1.6) * 9]], '#2a1810', 1, 2.4); lline([[532, 1430], [532 + Math.cos(t * .5) * 14, 1430 + Math.sin(t * .5) * 14]], '#2a1810', 1, 1.6); }
  for (const cx of [380, 420, 660, 700]) { wash(polyPath([[cx - 6, 1480], [cx - 6, 1440 - (cx % 3) * 6], [cx + 6, 1440 - (cx % 3) * 6], [cx + 6, 1480]]), '#f0e6d4', 1, .5); const fy = 1432 - (cx % 3) * 6 + Math.sin(t * 6 + cx) * 2; edot(cx, fy, 4, [255, 220, 150], .9); glow(cx, fy, 40, WARM, .35); }
  { const fr = polyPath([[420, 1150], [660, 1150], [660, 1380], [420, 1380]]); wash(fr, '#0c2238', 1, 1); L.save(); E.save(); L.clip(fr); E.clip(fr); const wo = { x: 560, y: 1310, len: 260, t, dir: 1, a: 1, ph: 6, spot: .6, tilt: .12 }; whale(wo); whaleTown(wo); L.restore(); E.restore(); L.save(); L.globalAlpha = A(); L.strokeStyle = '#c8a050'; L.lineWidth = 14; L.stroke(fr); L.strokeStyle = '#6a4a20'; L.lineWidth = 3; L.stroke(fr); L.restore(); for (let k = 0; k < 4; k++) edot([420, 660, 660, 420][k], [1150, 1150, 1380, 1380][k], 5, GOLD, .7); }
  // the bookshelf (left) and a jelly chandelier
  const bs = polyPath([[60, 1080], [330, 1080], [330, 1420], [60, 1420]]); wash(bs, '#3a2418', 1, 1.5, '#160a06', 3);
  for (let r = 0; r < 4; r++) { const sy = 1160 + r * 85; lline([[60, sy], [330, sy]], '#6a4a2a', 1, 8); let bx = 72; let k = 0; while (bx < 318) { const bw = 12 + 14 * hash1(r * 40 + k), bh = 52 + 22 * hash1(r * 50 + k); if (bx + bw > 320) break; const bp = polyPath([[bx, sy - 4], [bx, sy - 4 - bh], [bx + bw, sy - 4 - bh], [bx + bw, sy - 4]]); wash(bp, hsla(hash1(r * 60 + k) * 360, 45, 40, 1), 1, .5, '#140a06', 1.5); lline([[bx + 2, sy - 4 - bh * .7], [bx + bw - 2, sy - 4 - bh * .7]], '#e8c070', .7, 2); if (hash1(r * 70 + k) > .75) edot(bx + bw / 2, sy - 4 - bh * .4, 2.5, GOLD, .5 + .5 * Math.sin(t * 1.5 + k + r)); bx += bw + 2; k++; } }
  { const cy = 760 + Math.sin(t * .5) * 8; lline([[540, 230], [540, cy - 70]], '#c8a060', .8, 3); jelly({ x: 540, y: cy, r: 80, t: t * .5, hue: 42, a: 1, seed: 21, tent: .9, arms: .6, bright: .3 + .7 * chand }); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * .1, cx = 540 + Math.cos(an) * 120, cyy = cy + 70 + Math.sin(an) * 26; lline([[540, cy + 40], [cx, cyy]], '#c8a060', .5, 1.5); edot(cx, cyy - 6, 4, HONEY, chand * (.7 + .3 * Math.sin(t * 5 + i))); glow(cx, cyy - 6, 36, WARM, .3 * chand); } }
  // rug
  const rug = new Path2D(); rug.ellipse(540, 1895, 420, 36, 0, 0, TAU); wash(rug, '#7a2a3a', 1, 2); skin(rug, [120, 1860, 960, 1932], { t, seed: 79, bands: 3, bandCol: 'rgb(240,190,110)', bandA: .35, rings: 8, ringR: 8, ringCol: 'rgb(255,230,190)' });
  pop();
}

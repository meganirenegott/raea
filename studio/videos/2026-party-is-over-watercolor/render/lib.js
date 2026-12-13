// ---------- shared helpers ----------
// design space is portrait 1080x1920 (9:16)
const DW = 1080, DH = 1920;
const W = (window.CFG && CFG.W) || 1080, H = (window.CFG && CFG.H) || 1920;
const SC = W / DW; // scale factor for all pixel sizes
const PI = Math.PI, TAU = Math.PI * 2;
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const Lc = mk(), Ec = mk(), Tc = mk();
// far and near depth layers render at half resolution: the shader blurs them anyway
const FLc = mk(W >> 1, H >> 1), FEc = mk(W >> 1, H >> 1), NLc = mk(W >> 1, H >> 1), NEc = mk(W >> 1, H >> 1);
const Lm = Lc.getContext('2d'), Em = Ec.getContext('2d'), T = Tc.getContext('2d');
const LAYERS = { mid: [Lm, Em, SC], far: [FLc.getContext('2d'), FEc.getContext('2d'), SC / 2], near: [NLc.getContext('2d'), NEc.getContext('2d'), SC / 2] };
let L = Lm, E = Em, LSC = SC, LAYER = 'mid';
// draw fn() on another depth layer (far: fogged + soft; near: out of focus, in front)
function onLayer(name, fn) { const p = [L, E, LSC, LAYER]; [L, E, LSC] = LAYERS[name]; LAYER = name; try { fn(); } finally { [L, E, LSC, LAYER] = p; } }

function hash1(i) { i = Math.imul((i | 0) ^ 0x27d4eb2d, 0x165667b1); i ^= i >>> 15; i = Math.imul(i, 0x85ebca6b); i ^= i >>> 13; i = Math.imul(i, 0xc2b2ae35); i ^= i >>> 16; return (i >>> 0) / 4294967296; }
const lerp = (a, b, u) => a + (b - a) * u;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const easeOut = u => { u = clamp(u); return 1 - (1 - u) * (1 - u) * (1 - u); };
const easeIO = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
function n1(x, s = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash1(i + s * 1013), hash1(i + 1 + s * 1013), u) * 2 - 1; }
function fn1(x, s = 0) { return n1(x, s) * .6 + n1(x * 2.13 + 5.1, s + 7) * .3 + n1(x * 4.7 + 9.3, s + 13) * .1; }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// envelope: 0 before a, ramps up over fi, holds, ramps down over fo to b
function env(t, a, b, fi = 1, fo = 1) { if (t <= a || t >= b) return 0; return Math.min(ease((t - a) / fi), ease((b - t) / fo)); }
const hexrgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const hsla = (h, s, l, a) => `hsla(${h},${s}%,${l}%,${a})`;
function keyed(keys, t) { // keys: [[t, value(array|number)],...]
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) { const u = ease((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((x, k) => lerp(x, v1[k], u)) : lerp(v0, v1, u); }
  }
  return keys[keys.length - 1][1];
}

// alpha stack + paired transforms for body (L) and emissive (E) layers
const AS = [1];
const A = () => AS[AS.length - 1];
function push(x = 0, y = 0, r = 0, s = 1, a = 1, sy) {
  for (const c of [L, E]) { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(s, sy === undefined ? s : sy); }
  AS.push(A() * a);
}
function pop() { L.restore(); E.restore(); AS.pop(); }

// watercolor fill: several jittered translucent passes + darker wet edge
function wash(path, fill, a = 1, j = 2, edgeCol = null, lw = 2) {
  const c = L;
  for (let k = 0; k < 3; k++) {
    c.save(); c.translate(Math.sin(k * 2.1 + 1) * j, Math.cos(k * 1.7 + 2) * j);
    c.globalAlpha = A() * a * (k === 0 ? .62 : .28); c.fillStyle = fill; c.fill(path); c.restore();
  }
  if (edgeCol) {
    c.save(); c.globalAlpha = A() * a * .45; c.strokeStyle = edgeCol; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(path);
    c.translate(j * .6, -j * .4); c.globalAlpha = A() * a * .2; c.stroke(path); c.restore();
  }
}
// emissive glow (additive layer)
function glow(x, y, r, col, a = 1) {
  if (a <= 0.003 || r <= 0) return;
  const g = E.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, 1)); g.addColorStop(.25, rgba(col, .45)); g.addColorStop(1, rgba(col, 0));
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * a, 0, 1); E.fillStyle = g;
  E.fillRect(x - r, y - r, 2 * r, 2 * r); E.restore();
}
function dot(ctx, x, y, r, style, a = 1) { ctx.save(); ctx.globalAlpha = clamp(A() * a); ctx.fillStyle = style; ctx.beginPath(); ctx.arc(x, y, Math.max(r, .01), 0, TAU); ctx.fill(); ctx.restore(); }
function eline(pts, col, a, lw) { // emissive polyline
  E.save(); E.globalCompositeOperation = 'lighter'; E.globalAlpha = clamp(A() * a); E.strokeStyle = rgba(col, 1); E.lineWidth = lw; E.lineCap = 'round'; E.lineJoin = 'round';
  E.beginPath(); pts.forEach((p, i) => i ? E.lineTo(p[0], p[1]) : E.moveTo(p[0], p[1])); E.stroke(); E.restore();
}
function lline(pts, col, a, lw) { // body polyline
  L.save(); L.globalAlpha = clamp(A() * a); L.strokeStyle = col; L.lineWidth = lw; L.lineCap = 'round'; L.lineJoin = 'round';
  L.beginPath(); pts.forEach((p, i) => i ? L.lineTo(p[0], p[1]) : L.moveTo(p[0], p[1])); L.stroke(); L.restore();
}
function spiralPts(cx, cy, r0, turns, dir = 1, rot = 0, n = 60) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n; const a = rot + dir * u * turns * TAU; const r = r0 * (1 - u * .92); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return pts;
}
function polyPath(pts, close = true) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (close) p.closePath(); return p; }
// smooth closed path through points (Catmull-Rom -> bezier)
function smoothPath(pts, close = true) {
  const p = new Path2D(); const n = pts.length;
  const g = i => close ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  p.moveTo(pts[0][0], pts[0][1]);
  const m = close ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) p.closePath();
  return p;
}

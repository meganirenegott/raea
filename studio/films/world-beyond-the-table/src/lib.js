// Shared helpers: math, easing, deterministic noise, procedural textures, materials, mesh builders.
// Units are centimetres. y is up. Everything is a pure function of time; no Math.random, no Date.
import * as THREE from 'three';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2;

// ---------- math / easing ----------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const unlerp = (a, b, x) => clamp((x - a) / (b - a));           // 0..1 progress of x through [a,b]
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const smoother = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
export const easeIn = (u, p = 2) => Math.pow(clamp(u), p);
export const easeOut = (u, p = 2) => 1 - Math.pow(1 - clamp(u), p);
export const easeInOut = (u, p = 2) => { u = clamp(u); return u < .5 ? .5 * Math.pow(2 * u, p) : 1 - .5 * Math.pow(2 - 2 * u, p); };
export const ramp = (t, a, b) => smooth(unlerp(a, b, t));                // smooth 0->1 between times a and b
export const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d)); // 0 ->1 (a..b) hold ->0 (c..d)
export const mixV = (a, b, u) => a.clone().lerp(b, u);
// damped oscillation that starts at t0: value 1 at t0 decaying, freq in Hz. Use for wobble / follow-through.
export const ring = (t, t0, freq, decay) => t < t0 ? 0 : Math.exp(-decay * (t - t0)) * Math.cos(TAU * freq * (t - t0));
export const ringSin = (t, t0, freq, decay) => t < t0 ? 0 : Math.exp(-decay * (t - t0)) * Math.sin(TAU * freq * (t - t0));
// overshoot-and-settle step 0->1 starting at t0 (spring response)
export const springTo = (t, t0, freq = 3, decay = 6) => t < t0 ? 0 : 1 - Math.exp(-decay * (t - t0)) * Math.cos(TAU * freq * (t - t0));

// deterministic hash noise
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); }
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
export function fbm1(x, oct = 3) { let a = 0, w = .5, f = 1; for (let i = 0; i < oct; i++) { a += w * noise1(x * f + i * 17.3); w *= .5; f *= 2; } return a; }

// ---------- ballistic helpers ----------
// Parabolic hop from pA (at tA) to pB (at tB) under real gravity-like arc with given apex height above the chord.
// Returns Vector3. u is clamped. Horizontal motion is uniform, vertical is a parabola => looks like true flight.
export function arc(t, tA, tB, pA, pB, apex) {
  const u = clamp((t - tA) / (tB - tA)); const p = pA.clone().lerp(pB, u); p.y += 4 * apex * u * (1 - u); return p;
}
// Physically timed hop: given gravity g (cm/s^2, default 981) the apex above the higher endpoint follows from duration.
export function hop(t, tA, tB, pA, pB, g = 981) {
  const T = tB - tA, u = clamp((t - tA) / T), tt = u * T; const vy = (pB.y - pA.y + .5 * g * T * T) / T;
  const p = pA.clone().lerp(pB, u); p.y = pA.y + vy * tt - .5 * g * tt * tt; return p;
}
// squash amount for a contact at tHit: quick compression then recovery (returns 0..amt)
export function hitSquash(t, tHit, amt = .3, pre = .02, post = .09) {
  if (t < tHit - pre || t > tHit + post) return 0;
  return t < tHit ? amt * smooth((t - (tHit - pre)) / pre) : amt * (1 - smooth((t - tHit) / post));
}
// Piecewise path through waypoints [{t,p:Vector3, apex?}] ; between waypoints uses arc if apex given (apex applies to the segment starting at that waypoint) else smooth lerp.
export function waypoints(t, pts) {
  if (t <= pts[0].t) return pts[0].p.clone();
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; if (t <= b.t) { if (a.apex !== undefined) return arc(t, a.t, b.t, a.p, b.p, a.apex); const u = (t - a.t) / (b.t - a.t); return a.p.clone().lerp(b.p, a.ease ? a.ease(u) : u); } }
  return pts[pts.length - 1].p.clone();
}
// Catmull-Rom through timed points (C1 smooth travel): pts [{t,p}]
export function spline(t, pts) {
  const n = pts.length; if (t <= pts[0].t) return pts[0].p.clone(); if (t >= pts[n - 1].t) return pts[n - 1].p.clone();
  let i = 0; while (pts[i + 1].t < t) i++;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)], u = (t - p1.t) / (p2.t - p1.t);
  const m1 = p2.p.clone().sub(p0.p).multiplyScalar((p2.t - p1.t) / Math.max(1e-6, p2.t - p0.t));
  const m2 = p3.p.clone().sub(p1.p).multiplyScalar((p2.t - p1.t) / Math.max(1e-6, p3.t - p1.t));
  const u2 = u * u, u3 = u2 * u;
  return p1.p.clone().multiplyScalar(2 * u3 - 3 * u2 + 1).add(m1.multiplyScalar(u3 - 2 * u2 + u)).add(p2.p.clone().multiplyScalar(-2 * u3 + 3 * u2)).add(m2.multiplyScalar(u3 - u2));
}

// ---------- procedural textures ----------
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function finish(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t;
}
function pixels(w, h, fn) { const c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4, v = fn(i, j); d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255; } x.putImageData(im, 0, 0); return c; }
const h2 = (i, j, s = 0) => hash(i * 12.9898 + j * 78.233 + s * 37.719);
function vnoise(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), ux), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), ux), uy); }
function tfbm(x, y, per, oct = 4, s = 0) { let a = 0, w = .5, f = 1; for (let k = 0; k < oct; k++) { const P = per * f; a += w * vnoise(((x * f) % P + P) % P, ((y * f) % P + P) % P, s + k * 7 + P); w *= .5; f *= 2; } return a; }
// tileable-ish wood grain: grain runs along x (u). returns greyscale canvas (tint with material colour)
export function texWood(seed = 1, planks = 0) {
  const W = 512; return pixels(W, W, (i, j) => {
    let y = j / W, x = i / W; let pl = 0; if (planks) { pl = Math.floor(y * planks); x += h2(pl, 3, seed) * 7; }
    const warp = tfbm(x * 3, y * 8 + pl * 5, 8, 3, seed) * (planks ? .5 : .9);
    const rings = Math.sin((y * (planks ? 60 : 44) + warp * 3 + pl * 1.7) * 3.2) * .5 + .5;
    const fine = tfbm(x * 6, y * 160, 160, 2, seed + 9);
    let v = .64 + .15 * rings + .2 * fine + .12 * (h2(pl, 9, seed) - .5) * (planks ? 1 : 0);
    if (planks) { const e = Math.abs((y * planks) % 1 - .5) * 2; if (e > .975) v *= .45; }
    v = clamp(v, 0, 1) * 255; return [v, v, v];
  });
}
export function texNoise(seed = 2, scale = 64, contrast = .35, base = .8) {
  return pixels(256, 256, (i, j) => { const v = clamp(base + contrast * (tfbm(i / 256 * scale, j / 256 * scale, scale, 4, seed) - .5) * 2) * 255; return [v, v, v]; });
}
export function texFabric(seed = 3) { // woven look
  return pixels(256, 256, (i, j) => { const a = Math.sin(i * TAU / 4) * .5 + .5, b = Math.sin(j * TAU / 4) * .5 + .5; const v = clamp(.62 + .22 * ((i >> 1 ^ j >> 1) & 1 ? a : b) + .2 * (h2(i, j, seed) - .5)) * 255; return [v, v, v]; });
}
export function texCarpet(seed = 4) { // short dense pile
  return pixels(256, 256, (i, j) => { const v = clamp(.55 + .5 * (h2(i, j, seed) - .5) + .25 * (tfbm(i / 8, j / 8, 32, 2, seed) - .5)) * 255; return [v, v, v]; });
}
export function texTile(n = 4, seed = 5) { // n x n tiles with grout, slight variation
  const W = 512; return pixels(W, W, (i, j) => { const u = i / W * n, v = j / W * n, fu = u % 1, fv = v % 1, g = Math.min(fu, 1 - fu, fv, 1 - fv); let c = .86 + .1 * (h2(Math.floor(u), Math.floor(v), seed) - .5) + .05 * (tfbm(i / 16, j / 16, 32, 2, seed) - .5); if (g < .035) c = .42; c = clamp(c) * 255; return [c, c, c]; });
}
// wallpaper: vertical stripes + damask-like medallions. colours as [r,g,b] 0..255
export function texWallpaper(bg = [38, 74, 70], fg = [58, 104, 92], seed = 6) {
  const W = 512, c = canvas(W, W), x = c.getContext('2d'); x.fillStyle = `rgb(${bg})`; x.fillRect(0, 0, W, W);
  x.fillStyle = `rgb(${fg})`; x.strokeStyle = `rgb(${fg})`;
  for (let k = 0; k < 2; k++) for (let m = 0; m < 2; m++) { const cx = (k + (m % 2) * .5) * W / 2 + W / 8, cy = m * W / 2 + W / 4; for (let q = 0; q < 2; q++) { const X = cx + (q ? -W / 2 : 0) + (cx < W / 4 && q ? W : 0); x.save(); x.translate(X, cy); for (let p = 0; p < 8; p++) { x.rotate(TAU / 8); x.beginPath(); x.ellipse(0, -42, 13, 34, 0, 0, TAU); x.fill(); } x.beginPath(); x.arc(0, 0, 16, 0, TAU); x.fill(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 86, 0, TAU); x.stroke(); x.restore(); } }
  x.globalAlpha = .5; for (let s = 0; s < 8; s++) x.fillRect(s * W / 8 - 1, 0, 2, W); x.globalAlpha = 1;
  const im = x.getImageData(0, 0, W, W), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (h2(i, 1, seed) - .5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(im, 0, 0); return c;
}
export function texStripes(a = [176, 140, 84], b = [150, 116, 66], n = 12, seed = 7) {
  return pixels(256, 256, (i, j) => { const s = Math.floor(i / 256 * n) % 2 ? a : b, k = (h2(i, j, seed) - .5) * 12; return [s[0] + k, s[1] + k, s[2] + k]; });
}
export const tex = (c, rx = 1, ry = 1, srgb = true) => finish(c, rx, ry, srgb);

// ---------- materials ----------
const cache = {};
function T(name, make) { return cache[name] || (cache[name] = make()); }
export function std(o) { return new THREE.MeshStandardMaterial(o); }
// material with greyscale map tint + bump from the same canvas. rep = [rx, ry]
export function mat(color, { rough = .6, metal = 0, map = null, rep = [1, 1], bump = .4, env = 1, extra = {} } = {}) {
  const o = { color, roughness: rough, metalness: metal, envMapIntensity: env, ...extra };
  if (map) { o.map = finish(map, rep[0], rep[1]); o.bumpMap = finish(map, rep[0], rep[1], false); o.bumpScale = bump; }
  return new THREE.MeshStandardMaterial(o);
}
export function makeMaterials() {
  const wood = T('wood', () => texWood(1)), planks = T('planks', () => texWood(2, 8)), noise = T('noise', () => texNoise(3, 48)), fine = T('fine', () => texNoise(4, 128, .25, .85));
  const fabric = T('fabric', () => texFabric()), carpet = T('carpet', () => texCarpet());
  const M = {
    walnut: mat(0x6b3f22, { rough: .56, map: wood, rep: [1, 1], bump: .22 }),
    walnutDark: mat(0x3d2414, { rough: .58, map: wood, bump: .22 }),
    honey: mat(0xc98a45, { rough: .55, map: wood, bump: .25 }),
    oak: mat(0xa9773f, { rough: .55, map: wood }),
    floorUp: mat(0x9a6a3c, { rough: .42, map: planks, rep: [4, 4], bump: .8 }),
    floorDen: mat(0x4a3a30, { rough: .5, map: planks, rep: [5, 5], bump: .8 }),
    brass: mat(0xd9a441, { rough: .28, metal: 1, map: fine, bump: .15, env: 1.3 }),
    brassDull: mat(0xa87e36, { rough: .55, metal: .9, map: noise, bump: .12 }),
    steel: mat(0xc9cdd2, { rough: .25, metal: 1, map: fine, bump: .1, env: 1.3 }),
    iron: mat(0x2a2c30, { rough: .65, metal: .6, map: noise, bump: .5 }),
    plaster: mat(0xe9dfcc, { rough: .92, map: noise, rep: [3, 3], bump: .3 }),
    ceiling: mat(0xd9d0be, { rough: .95, map: noise, rep: [4, 4], bump: .2 }),
    paintTeal: mat(0x2f5d62, { rough: .8, map: noise, rep: [2, 2], bump: .3 }),
    paintInk: mat(0x1c2a3c, { rough: .85, map: noise, rep: [2, 2], bump: .3 }),
    paintCream: mat(0xdcd0b4, { rough: .7, map: fine }),
    paintSage: mat(0x7d9079, { rough: .7, map: fine }),
    paintMustard: mat(0xc49a3a, { rough: .65, map: fine }),
    paintNavy: mat(0x1e2f52, { rough: .6, map: fine }),
    wallDining: mat(0xffffff, { rough: .9, map: T('wpA', () => texWallpaper([34, 72, 68], [54, 100, 88], 6)), rep: [1, 1], bump: .12 }),
    wallHall: mat(0xffffff, { rough: .9, map: T('wpB', () => texStripes([186, 150, 92], [162, 126, 74], 12)), bump: .1 }),
    wallKitchen: mat(0xd8dcc8, { rough: .85, map: fine, rep: [1, 1], bump: .15 }),
    wallDen: mat(0xffffff, { rough: .92, map: T('wpC', () => texWallpaper([26, 34, 58], [44, 58, 92], 8)), bump: .12 }),
    wallShaft: mat(0x8fa39a, { rough: .9, map: fine, rep: [1, 1], bump: .15 }),
    tile: mat(0xe8e4d8, { rough: .22, map: T('tile', () => texTile(4)), rep: [2, 2], bump: .5 }),
    tileDark: mat(0x3f5a5c, { rough: .25, map: T('tile', () => texTile(4)), rep: [2, 2], bump: .5 }),
    ceramic: mat(0xf2eadb, { rough: .18, map: fine, bump: .05, env: 1.2 }),
    ceramicBlue: mat(0x3d6f9a, { rough: .2, map: fine, bump: .05, env: 1.2 }),
    carpetTeal: mat(0x1f5a63, { rough: 1, map: carpet, rep: [6, 6], bump: 1.2 }),
    carpetNavy: mat(0x22305c, { rough: 1, map: carpet, rep: [6, 6], bump: 1.2 }),
    carpetOchre: mat(0xb08a3c, { rough: 1, map: carpet, rep: [6, 6], bump: 1.2 }),
    fabricGreen: mat(0x3e5c40, { rough: .95, map: fabric, rep: [6, 6], bump: .8 }),
    fabricCream: mat(0xd9cbb0, { rough: .95, map: fabric, rep: [8, 8], bump: .8 }),
    fabricPlum: mat(0x4d3355, { rough: .95, map: fabric, rep: [6, 6], bump: .8 }),
    linen: mat(0xe6dcc6, { rough: .9, map: fabric, rep: [10, 10], bump: .5 }),
    rubberBlack: mat(0x18181a, { rough: .8, map: noise, bump: .3 }),
    plasticGrey: mat(0x4a4e55, { rough: .45, map: fine, bump: .1 }),
    plasticWhite: mat(0xe4e2dc, { rough: .4, map: fine, bump: .1 }),
    ivory: mat(0xf1ead8, { rough: .3, map: fine, bump: .05 }),
    ebony: mat(0x121214, { rough: .25, map: fine, bump: .05 }),
    lacquer: mat(0x0e0e10, { rough: .12, metal: 0, env: 1.5 }),
    bowling: mat(0x1a2440, { rough: .12, env: 1.6, map: noise, bump: .0 }),
    paper: mat(0xe8dfc8, { rough: .9, map: fine }),
    leaf: mat(0x3f6b35, { rough: .6, map: fine }),
    terracotta: mat(0xa8683f, { rough: .85, map: noise, bump: .4 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdff3f0, roughness: .03, metalness: 0, transparent: true, opacity: .28, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false, specularIntensity: 1 }),
    glassPane: new THREE.MeshBasicMaterial({ color: 0xfff1d0, transparent: true, opacity: .08, depthWrite: false }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffe2a8 }),          // emissive lamp shades / window glare (HDR: multiply color for bloom)
    sky: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
    black: mat(0x050505, { rough: .9 }),
  };
  M.glow.color.multiplyScalar(4); M.sky.color.multiplyScalar(2.1);
  M.book = (i) => mat([0x2f4a6b, 0x6b5a2a, 0x2e5a4a, 0x4a3560, 0x8a6a3a, 0x234043, 0x70603f, 0x394a2c][i % 8], { rough: .75, map: fabric, rep: [2, 2], bump: .3 });
  return M;
}

// ---------- mesh builders ----------
const unitBox = new THREE.BoxGeometry(1, 1, 1), unitSphere = new THREE.SphereGeometry(1, 32, 20), unitCyl = new THREE.CylinderGeometry(1, 1, 1, 32);
export function shadow(o, cast = true, recv = true) { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = recv; } }); return o; }
export function group(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }
// box centred at (x,y,z) with size (w,h,d). UVs scale with size is NOT automatic; use uvBox for textured large surfaces.
export function box(parent, m, x, y, z, w, h, d) { const o = new THREE.Mesh(unitBox, m); o.position.set(x, y, z); o.scale.set(w, h, d); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
// box whose texture repeats every `tile` cm (own geometry)
export function uvBox(parent, m, x, y, z, w, h, d, tile = 100) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, pos = g.attributes.position, nor = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)); let u, v; if (nx > .5) { u = pos.getZ(i); v = pos.getY(i); } else if (ny > .5) { u = pos.getX(i); v = pos.getZ(i); } else { u = pos.getX(i); v = pos.getY(i); } uv.setXY(i, (u + x * (nx > .5 ? 0 : 1) + z * (nx > .5 ? 1 : 0)) / tile, (v + (ny > .5 ? z : y)) / tile); }
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o;
}
export function ball(parent, m, x, y, z, r, sy = 1, sz = 1) { const o = new THREE.Mesh(unitSphere, m); o.position.set(x, y, z); o.scale.set(r, r * sy, r * sz); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
// vertical cylinder centred at (x,y,z)
export function cyl(parent, m, x, y, z, r, h, rTop = null, seg = 32) { const o = new THREE.Mesh(rTop === null ? unitCyl : new THREE.CylinderGeometry(rTop / r, 1, 1, seg), m); o.position.set(x, y, z); o.scale.set(r, h, r); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
// cylinder between two points
export function rod(parent, m, a, b, r) { const o = new THREE.Mesh(unitCyl, m), d = b.clone().sub(a); o.position.copy(a).addScaledVector(d, .5); o.scale.set(r, d.length(), r); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
// lathe from profile [[r,y],...] around the y axis
export function lathe(parent, m, profile, x = 0, y = 0, z = 0, seg = 40) { const o = new THREE.Mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
// tube along points (Vector3[]), radius r
export function tube(parent, m, pts, r, seg = 64, radial = 10, closed = false) { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, radial, closed), m); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
export function torus(parent, m, x, y, z, R, r, rx = Math.PI / 2) { const o = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, 48), m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
// rounded box (bevelled) for upholstery, appliances
export function rbox(parent, m, x, y, z, w, h, d, r = 2) {
  const s = new THREE.Shape(), hw = w / 2 - r, hh = h / 2 - r; s.absarc(hw, hh, r, 0, Math.PI / 2); s.absarc(-hw, hh, r, Math.PI / 2, Math.PI); s.absarc(-hw, -hh, r, Math.PI, 1.5 * Math.PI); s.absarc(hw, -hh, r, 1.5 * Math.PI, TAU);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: 0, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2);
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o;
}
// simple four-legged table / chair legs etc. are composed from these by callers.

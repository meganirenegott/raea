// Film engine: deterministic frame renderer. window.FILM.draw(t) renders the frame for recording time t.
// HDR scene -> sub-frame accumulation (motion blur) -> bloom -> filmic grade. No UI, no clocks, no randomness.
import { THREE, V, clamp, makeMaterials, hash } from './lib.js';
import B from './bible.js';
import { buildHouse, updateHouse } from './house.js';
import { SEQS, FAILED } from './seq/index.js';
import { group, ball as sphere } from './lib.js';
let createCat; try { createCat = (await import('./cat.js')).createCat; } catch (e) { console.warn('CAT FAILED TO LOAD, using placeholder: ' + e.message); createCat = (ctx) => { const root = group(null, 150, 76, 196); sphere(root, ctx.M.black, 0, 14, 0, 14, 1, 1.6); return { root, setPose() {}, update() {} }; }; }

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 960), H = +(Q.get('h') || 540), MAXBLUR = +(Q.get('blur') ?? 5), MSAA = +(Q.get('msaa') ?? 4), SHADOW = +(Q.get('shadow') || 2048);
const canvas = document.querySelector('canvas'); canvas.width = W; canvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, W / H, 2, 5000);
scene.fog = new THREE.FogExp2(0x2a2420, .00035);

// ---------- environment map for reflections (tiny procedural room) ----------
{
  const es = new THREE.Scene(), bm = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.BackSide });
  es.add(new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), [bm(0x54473a), bm(0x3a322c), bm(0x8a7f70, 1.2), bm(0x3c2a1c), bm(0x4a4038), bm(0x2c2a30)]));
  const pane = (x, y, z, w, h, ry, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; es.add(m); };
  pane(-4.9, .6, -1.2, 2, 3, Math.PI / 2, 0xffd9a0, 9); pane(-4.9, .6, 1.8, 2, 3, Math.PI / 2, 0xffd9a0, 9); pane(1, 1, -4.9, 2.4, 1.6, 0, 0xbfd6ff, 3); pane(0, 2.9, 0, 1, 1, 0, 0xffe2a8, 6);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .03).texture; pm.dispose();
}

// ---------- lights (a fixed small rig that sequences steer through lighting(t)) ----------
const sun = new THREE.DirectionalLight(0xffc98a, 6); sun.castShadow = true; sun.shadow.mapSize.set(SHADOW, SHADOW); sun.shadow.bias = -.0004; sun.shadow.normalBias = .6; sun.shadow.radius = 2.5;
const SUN_DIR = V(-1, .42, -.34).normalize();   // direction TO the sun: low in the west-north-west, streams through the west windows
const hemi = new THREE.HemisphereLight(0xbfd0e8, 0x6a4a30, .55);
const key = new THREE.SpotLight(0xffe0b0, 0, 0, .7, .6, 2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .4; key.shadow.radius = 3;
const points = [0, 1, 2].map(() => new THREE.PointLight(0xffd8a0, 0, 0, 2));
scene.add(sun, sun.target, hemi, key, key.target, ...points);

// ---------- the ball ----------
function ballTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#d9361c'; x.fillRect(0, 0, 1024, 512);
  const im0 = x.getImageData(0, 0, 1024, 512), d = im0.data;
  for (let j = 0; j < 512; j++) for (let i = 0; i < 1024; i++) {
    const o = (j * 1024 + i) * 4, v = j / 512, n = hash(i * 13.1 + j * 71.7), n2 = hash(Math.floor(i / 9) * 3.3 + Math.floor(j / 9) * 9.1);
    let r = 217, g = 54, b = 28; const k = 1 - .1 * n - .06 * n2 - .12 * Math.pow(Math.abs(v - .5) * 2, 3); r *= k; g *= k; b *= k;
    // faded cream stripe around the equator, with worn edges and a few scuffed gaps
    const wob = .012 * Math.sin(i / 1024 * Math.PI * 2 * 3), dist = Math.abs(v - .5 + wob), edge = .058 + .006 * (hash(Math.floor(i / 5) * 1.7) - .5);
    if (dist < edge) { const wear = hash(Math.floor(i / 14) * 5.1 + Math.floor(j / 6) * 2.3), a = wear < .1 ? .35 : .88 - .2 * n; r = r * (1 - a) + 232 * a; g = g * (1 - a) + 219 * a; b = b * (1 - a) + 188 * a; }
    // a thin second line + one small maker's mark so rotation about ANY axis reads
    if (Math.abs(dist - .085) < .006) { r = r * .45 + 232 * .55; g = g * .45 + 219 * .55; b = b * .45 + 188 * .55; }
    const mx = (i - 256) / 26, my = (j - 118) / 26; if (mx * mx + my * my < 1 && mx * mx + my * my > .45) { r = r * .4 + 232 * .6; g = g * .4 + 219 * .6; b = b * .4 + 188 * .6; }
    d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
  }
  x.putImageData(im0, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const ballRoot = new THREE.Group(), ballSquash = new THREE.Group(), ballSpin = new THREE.Group(); scene.add(ballRoot); ballRoot.add(ballSquash); ballSquash.add(ballSpin);
const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(B.R, 64, 48), new THREE.MeshPhysicalMaterial({ map: ballTexture(), roughness: .46, metalness: 0, clearcoat: .25, clearcoatRoughness: .5, envMapIntensity: .9 }));
ballMesh.castShadow = ballMesh.receiveShadow = true; ballSpin.add(ballMesh);

// ---------- world ----------
const M = makeMaterials(); M.skyCool = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7f9fd8).multiplyScalar(2.2) });
const ctx = { THREE, scene, camera, M, B, shared: {}, ball: ballRoot, lights: { sun, hemi, key, points } };
buildHouse(ctx);
ctx.cat = createCat(ctx); scene.add(ctx.cat.root);
for (const s of SEQS) { try { s.build && s.build(ctx); } catch (e) { console.warn(`BUILD FAILED ${s.id}: ${e.message}`); } }
scene.traverse(o => { if (o.isMesh && o.material && o.material.transparent) o.castShadow = false; });

function seqAt(t) { for (const s of SEQS) if (t >= s.t0 && t < s.t1) return s; return SEQS[SEQS.length - 1]; }
function ballAt(t) { t = clamp(t, 0, B.DURATION); const s = seqAt(t), r = s.ball(t, ctx); return r.isVector3 ? { p: r } : r; }

// ---------- pre-integrate the ball's orientation over the whole film (rolling without slipping when in contact) ----------
const SUB = 240, NS = Math.ceil(B.DURATION * SUB) + 2, quats = new Float32Array(NS * 4), warnings = [];
{
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(.5, .3, .2)), dq = new THREE.Quaternion(), w = V(), axis = V(); let prev = ballAt(0).p.clone(), firstMove = null;
  for (let i = 0; i < NS; i++) {
    const t = i / SUB, s = ballAt(t), v = s.p.clone().sub(prev).multiplyScalar(SUB); prev = s.p.clone();
    if (v.length() > 9000) { warnings.push(`ball teleports ${(v.length() / SUB).toFixed(1)}cm at t=${t.toFixed(3)}`); v.set(0, 0, 0); }
    if (firstMove === null && v.length() > .5) firstMove = t;
    if (s.w) w.copy(s.w); else if (s.n) { const roll = V().crossVectors(s.n, v).multiplyScalar(1 / B.R), k = s.slip === undefined ? 1 : 1 - s.slip; w.lerp(roll, k); } // airborne: keep w
    else if (s.drag) w.multiplyScalar(1 - s.drag / SUB);
    const a = w.length() / SUB; if (a > 1e-7) { dq.setFromAxisAngle(axis.copy(w).normalize(), a); q.premultiply(dq).normalize(); }
    quats[i * 4] = q.x; quats[i * 4 + 1] = q.y; quats[i * 4 + 2] = q.z; quats[i * 4 + 3] = q.w;
  }
  ctx.firstMove = firstMove;
}
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), UP = V(0, 1, 0);
function poseBall(t) {
  const s = ballAt(t); ballRoot.position.copy(s.p);
  const f = clamp(t * SUB, 0, NS - 2), i = Math.floor(f); qa.fromArray(quats, i * 4); qb.fromArray(quats, i * 4 + 4); ballSpin.quaternion.copy(qa).slerp(qb, f - i);
  // squash: sq>0 compresses along axis n (or s.axis), sq<0 stretches. Volume preserved.
  const sq = clamp(s.sq || 0, -.6, .6), ax = s.axis || s.n || UP, k = 1 - sq, l = 1 / Math.sqrt(k);
  ballSquash.quaternion.setFromUnitVectors(UP, ax.clone().normalize()); ballSquash.scale.set(l, k, l); ballSpin.quaternion.premultiply(ballSquash.quaternion.clone().invert());
  // keep the squashed ball resting on its contact: shift toward the surface by the lost radius
  if (s.n && sq > 0) ballRoot.position.addScaledVector(s.n.clone().normalize(), -B.R * sq);
  ballRoot.visible = s.hidden !== true; return s;
}

// ---------- look: lighting + camera ----------
const DEF = { exposure: 1.15, sun: 7, sunColor: 0xffc98a, hemi: 1.7, hemiSky: 0xd8d2c4, hemiGround: 0x8a6444, env: .9, fog: 0x2a2420, fogDensity: .00035, sat: 1, tint: [1, 1, 1], vignette: .32, bloom: .5, shadowSize: 240 };
let look = { ...DEF };
function applyLook(t, s) {
  const L = { ...DEF, ...(s.lighting ? s.lighting(t, ctx) : {}) }; look = L;
  sun.intensity = L.sun; sun.color.set(L.sunColor); sun.castShadow = L.sun > 0; hemi.intensity = L.hemi; hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround);
  scene.fog.color.set(L.fog); scene.fog.density = L.fogDensity; scene.environmentIntensity = L.env;
  const f = L.shadowFocus || ballRoot.position, z = L.shadowSize, c = sun.shadow.camera; sun.target.position.copy(f); sun.position.copy(f).addScaledVector(SUN_DIR, 1500);
  if (c.right !== z) { c.left = -z; c.right = z; c.top = z; c.bottom = -z; c.near = 100; c.far = 2600; c.updateProjectionMatrix(); }
  if (L.key) { const k = L.key; key.visible = true; key.intensity = (k.i ?? 1) * 1e4; key.color.set(k.color ?? 0xffe0b0); key.position.copy(k.pos); key.target.position.copy(k.target || ballRoot.position); key.angle = k.angle ?? .6; key.penumbra = k.penumbra ?? .6; key.castShadow = k.shadow !== false; key.shadow.camera.near = 10; key.shadow.camera.far = 900; } else { key.visible = false; key.intensity = 0; }
  points.forEach((p, i) => { const d = L.points && L.points[i]; if (d) { p.visible = true; p.intensity = (d.i ?? 1) * 1e4; p.color.set(d.color ?? 0xffd8a0); p.position.copy(d.pos); p.distance = d.dist || 0; } else { p.visible = false; p.intensity = 0; } });
}
function applyCamera(c) {
  camera.position.copy(c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.look); if (c.roll) camera.rotateZ(c.roll);
  camera.fov = c.fov || 40; camera.near = c.near || 2; camera.far = c.far || 5000; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
function setTime(t) {
  const s = seqAt(t); updateHouse(t, ctx); for (const q of SEQS) { if (q.update) { try { q.update(t, ctx); } catch (e) { if (!q._warned) { q._warned = 1; console.warn(`UPDATE FAILED ${q.id}: ${e.message}`); } } } }
  const bs = poseBall(t); applyLook(t, s); const c = s.camera(t, ctx); applyCamera(c); return { s, c, bs };
}

// ---------- post chain ----------
const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
const rtScene = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, depthBuffer: true, samples: MSAA });
const rtAcc = new THREE.WebGLRenderTarget(W, H, rtOpts), bw = Math.round(W / 4), bh = Math.round(H / 4), rtB1 = new THREE.WebGLRenderTarget(bw, bh, rtOpts), rtB2 = new THREE.WebGLRenderTarget(bw, bh, rtOpts);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qscene = new THREE.Scene(); qscene.add(quad);
const vs = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const mAdd = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, w: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t; uniform float w; varying vec2 vUv; void main(){ gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(40.))*w,1.); }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false });
const mBright = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2(1 / W, 1 / H) } }, vertexShader: vs, depthTest: false, fragmentShader: 'uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) c+=texture2D(t,vUv+vec2(float(i),float(j))*px*1.5).rgb; c/=9.; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.1,2.6,l),1.); }' });
const mBlur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: vs, depthTest: false, fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.0703; gl_FragColor=vec4(c,1.); }' });
const mFinal = new THREE.ShaderMaterial({
  uniforms: { t: { value: null }, b: { value: null }, exposure: { value: 1 }, bloom: { value: .5 }, sat: { value: 1 }, tint: { value: new THREE.Vector3(1, 1, 1) }, vig: { value: .3 }, seed: { value: 0 }, fade: { value: 1 }, res: { value: new THREE.Vector2(W, H) } },
  vertexShader: vs, depthTest: false, fragmentShader: `
  uniform sampler2D t,b; uniform float exposure,bloom,sat,vig,seed,fade; uniform vec3 tint; uniform vec2 res; varying vec2 vUv;
  vec3 aces(vec3 x){ x*=.6; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453); }
  void main(){
    vec3 c=texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*bloom; c*=exposure*tint;
    vec2 q=vUv-.5; float v=1.-vig*smoothstep(.25,.85,length(q*vec2(1.,.82))*1.25); c*=v;
    c=aces(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat);
    c=mix(c,c*c*(3.-2.*c),.22);                                   // gentle filmic contrast
    c=pow(c,vec3(1./2.2)); c+=(h(floor(vUv*res))-.5)*.022;        // sRGB-ish + fine grain (also dithers gradients)
    gl_FragColor=vec4(c*fade,1.);
  }` });
function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qscene, qcam); }

// how many sub-frame samples does this frame need? (screen-space motion of ball + scene under the camera move)
const SHUTTER = .5 / B.FPS, pA = V(), pB = V();
function blurSamples(t) {
  if (MAXBLUR <= 1) return 1; const a = setTime(t - SHUTTER / 2), shotA = a.c.shot || a.s.id; const camA = camera.clone(), ballA = ballRoot.position.clone(), lookA = a.c.look.clone();
  const b = setTime(t + SHUTTER / 2), shotB = b.c.shot || b.s.id; if (shotA !== shotB) return 1;
  let m = 0; for (const p of [ballA, lookA, lookA.clone().add(V(60, 0, 0)), lookA.clone().add(V(0, 0, 60)), lookA.clone().add(V(0, 40, 0))]) { pA.copy(p).project(camA); pB.copy(p === ballA ? ballRoot.position : p).project(camera); m = Math.max(m, Math.hypot((pA.x - pB.x) * W / 2, (pA.y - pB.y) * H / 2)); }
  return clamp(Math.ceil(m / (H * .011)), 1, MAXBLUR);
}
function draw(t, opts = {}) {
  t = clamp(t, 0, B.DURATION); const n = opts.samples || blurSamples(t), shot0 = (() => { const a = setTime(t); return a.c.shot || a.s.id; })();
  renderer.setRenderTarget(rtAcc); renderer.setClearColor(0, 1); renderer.clear();
  for (let i = 0; i < n; i++) {
    let tt = n === 1 ? t : t + ((i + .5) / n - .5) * SHUTTER; let st = setTime(tt); if ((st.c.shot || st.s.id) !== shot0) st = setTime(t);
    renderer.setRenderTarget(rtScene); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
    mAdd.uniforms.t.value = rtScene.texture; mAdd.uniforms.w.value = 1 / n; pass(mAdd, rtAcc);
  }
  setTime(t);
  mBright.uniforms.t.value = rtAcc.texture; pass(mBright, rtB1);
  for (let k = 0; k < 2; k++) { mBlur.uniforms.t.value = rtB1.texture; mBlur.uniforms.d.value.set((1 + k) / bw, 0); pass(mBlur, rtB2); mBlur.uniforms.t.value = rtB2.texture; mBlur.uniforms.d.value.set(0, (1 + k) / bh); pass(mBlur, rtB1); }
  const u = mFinal.uniforms; u.t.value = rtAcc.texture; u.b.value = rtB1.texture; u.exposure.value = look.exposure; u.bloom.value = look.bloom; u.sat.value = look.sat; u.tint.value.fromArray(look.tint); u.vig.value = look.vignette; u.seed.value = Math.round(t * B.FPS) % 97; u.fade.value = look.fade ?? 1;
  pass(mFinal, null); return n;
}

// ---------- diagnostics for tests ----------
function check() {
  const out = { warnings: warnings.slice(), firstMove: ctx.firstMove, seqs: SEQS.map(s => [s.id, s.t0, s.t1]), hand: [], speedMax: 0, restFrom: null };
  for (let i = 1; i < SEQS.length; i++) { const t = SEQS[i].t0, a = SEQS[i - 1].ball(t - 1e-4, ctx), b = SEQS[i].ball(t, ctx); out.hand.push([SEQS[i].id, +(a.p || a).distanceTo(b.p || b).toFixed(2)]); }
  let prev = ballAt(0).p.clone(), lastMove = 0; for (let f = 1; f <= B.DURATION * 240; f++) { const t = f / 240, p = ballAt(t).p, sp = p.distanceTo(prev) * 240; if (sp > out.speedMax) out.speedMax = sp; if (sp > .02) lastMove = t; prev = p.clone(); }
  out.restFrom = lastMove; return out;
}
function info(t) { const st = setTime(t); return { seq: st.s.id, shot: st.c.shot || st.s.id, ball: ballRoot.position.toArray(), cam: camera.position.toArray(), fov: camera.fov, samples: blurSamples(t) }; }
// is the ball inside the frame and unoccluded-ish? (projected position + size in px)
function ballOnScreen(t) { setTime(t); const p = ballRoot.position.clone().project(camera), d = camera.position.distanceTo(ballRoot.position); return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, inFront: p.z < 1, px: B.R / (d * Math.tan(camera.fov * Math.PI / 360)) * H }; }
// per-frame survey for the test suite: shot ids, ball screen position/size, whether the ball is occluded (raycast from the camera)
const ray = new THREE.Raycaster();
function survey(step = 1) {
  const rows = []; for (let f = 0; f < Math.round(B.DURATION * B.FPS); f += step) { const t = f / B.FPS, st = setTime(t); scene.updateMatrixWorld(true);
    const p = ballRoot.position.clone().project(camera), d = camera.position.distanceTo(ballRoot.position), px = B.R / (d * Math.tan(camera.fov * Math.PI / 360)) * 1080;
    let occl = false; if (st.bs.hidden !== true) { ray.set(camera.position, ballRoot.position.clone().sub(camera.position).normalize()); ray.near = camera.near; ray.far = d - B.R * 1.2; const hits = ray.intersectObjects(scene.children, true).filter(h => h.object.isMesh && h.object.visible && !(h.object.material && h.object.material.transparent) && h.object !== ballMesh); occl = hits.length > 0; }
    rows.push([f, st.c.shot || st.s.id, +((p.x + 1) / 2).toFixed(3), +((1 - p.y) / 2).toFixed(3), +px.toFixed(1), occl ? 1 : 0, p.z < 1 ? 1 : 0]); }
  return rows;
}
window.FILM = { draw, check, info, ballOnScreen, survey, FAILED, duration: B.DURATION, fps: B.FPS, frames: Math.round(B.DURATION * B.FPS), ctx, SEQS, B, W, H, ready: true };
if (Q.get('t') !== null) draw(+Q.get('t'));

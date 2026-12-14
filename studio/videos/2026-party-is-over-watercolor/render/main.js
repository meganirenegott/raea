// ---------- main: palette keys, camera with depth parallax, GL composite, frame API ----------
const PAL = [ // t, top, mid, deep
  [0, '#0e2447', '#081833', '#02060f'],
  [30, '#15315c', '#0a1d3c', '#030915'],
  [44, '#2c6a88', '#154566', '#061a33'],
  [64, '#33708f', '#184068', '#081433'],
  [82, '#3d6690', '#1d3a6c', '#0a1236'],
  [104, '#5b74a8', '#2b3b78', '#0e1040'],
  [121, '#3c6e7c', '#1b4a5a', '#07202e'],
  [143, '#5a6474', '#2c3a52', '#101826'],
  [156, '#6a6470', '#33384e', '#121624'],
  [163, '#3e8784', '#1a5a64', '#082a36'],
  [184, '#5f9fb0', '#23637f', '#0a2a48'],
  [198, '#3d5f98', '#22386e', '#0c1434'],
  [217, '#2a2862', '#161744', '#05061c'],
  [245, '#5d4f86', '#2a2a5e', '#0b0b26'],
  [258, '#2a3a5e', '#13223e', '#050a18'],
  [268, '#1c3050', '#0e1a34', '#040814'],
  [290, '#0c1628', '#060c1a', '#02040a'],
].map(([t, a, b, c]) => [t, [...hexrgb(a), ...hexrgb(b), ...hexrgb(c)]]);
const SHAFT = [[0, .15], [30, .25], [42, .7], [66, .85], [80, .45], [104, .35], [121, .45], [143, .35], [163, .6], [184, 1.0], [198, .2], [216, 0], [245, .2], [258, .3], [266, .6], [290, .2]];
const WARMK = [[0, .2], [40, .1], [118, .1], [123, .6], [138.5, .6], [142.5, .2], [146, .75], [162, .7], [168, .35], [184, .15], [216, .2], [240, .35], [258, .55], [270, .8], [298, .8]];
const COSMOS = [[0, 0], [216, 0], [226, 1], [254, 1], [262, 0], [298, 0]];
const WASH = [[0, .8], [100, 1], [298, 1]];
const LINES_K = [[0, .6], [40, 1], [216, 1], [226, .5], [262, .8], [298, .5]];
// camera: [t, zoom, panX, panY, rotation] in design units around the frame centre (540, 960).
// The far layer moves at .4x and the near layer at 1.8x, so every move has depth.
const CAM = [
  [0, 1.2, 0, 120, 0], [14, 1.05, 0, 0, 0], [25, 1.0, 0, 0, 0], [31, 1.0, 0, -20, 0], [33.5, 1.16, 0, -40, -.02], [39, 1.0, 0, -80, 0],
  [43, 1.12, -60, 120, .03], [50, 1.0, 0, -60, -.02], [54.3, 1.15, -140, 480, 0], [56.6, 1.15, -60, 380, 0], [58.2, 1.1, 0, -240, 0], [60, 1.22, 40, 240, .02], [65, 1.3, 120, 260, 0],
  [69, .86, 0, 0, 0], [74, 1.0, 0, 200, .02], [79, 1.06, 0, 520, 0],
  [82, 1.12, 0, 640, 0], [88, 1.0, 0, 120, -.02], [95, 1.0, 0, -300, .02], [101, 1.0, 0, 0, 0],
  [104, 1.0, 0, 0, 0], [108.5, 1.18, 0, -40, .035], [112.5, .95, 0, 0, -.035], [116, 1.05, 0, -260, 0],
  [121, 1.15, 0, 160, 0], [128, 1.05, 120, 0, .02], [133, 1.15, -60, 100, 0], [139, 1.0, 0, 0, 0],
  [142, 1.0, 0, 0, 0], [144.5, 1.45, 60, -140, 0], [147.3, 1.45, 60, -140, 0], [149, 1.5, -40, 290, 0], [151.6, 1.5, -40, 290, 0], [153.5, 1.55, 0, 700, 0], [156, 1.5, 0, 700, 0], [159.5, .92, 0, 60, 0], [162, .98, 0, 40, 0],
  [165, 1.1, 0, 380, 0], [171, 1.0, 0, 240, .02], [176, 1.05, 0, -200, 0], [182, 1.0, 0, 0, 0],
  [184, 1.2, 0, 0, -.03], [190, 1.05, 0, -160, .03], [196, 1.0, 0, 0, 0],
  [199, 1.2, -120, -260, 0], [204, 1.1, 0, 0, 0], [208, 1.05, 100, 520, 0], [213, 1.0, 100, 120, .02], [219, 1.0, 0, 0, 0],
  [222, 1.0, 0, 0, 0], [232, 1.15, 0, -280, .08], [240, 1.05, 0, 0, .12], [243, 1.0, 0, 0, 0], [250, 1.08, 0, -100, 0], [255.5, 1.4, 0, -360, 0],
  [258.5, 1.0, 0, 200, 0], [262, 1.0, 0, 120, 0], [265, 1.0, 0, 0, 0], [270, 1.0, 0, 0, 0], [298, 1.0, 0, 0, 0]];
const CAMK = CAM.map(([t, ...v]) => [t, v]);
let DATA = null;
function ENV(t) { return DATA ? (DATA.env.rms[Math.min(DATA.env.rms.length - 1, Math.max(0, Math.round(t * 30)))] || 0) : 0; }

// warm lights registered by scenes this frame (strongest goes to the shader); surface line
let HOMEL = [], SURF = null, CALM = 0;
function homeLight(x, y, r, w) {
  if (w <= .002) return;
  const m = L.getTransform(), p = m.transformPoint(new DOMPoint(x, y)), k = Math.hypot(m.a, m.b) / LSC * SC;
  HOMEL.push([p.x / LSC * SC / W, 1 - p.y / LSC * SC / H, r * k / H, w]);
}
function surfaceAt(y) { const m = L.getTransform(), p = m.transformPoint(new DOMPoint(540, y)); SURF = 1 - p.y / LSC * SC / H; }

let gl, prog, U = {}, texs = [];
function initGL() {
  const c = document.getElementById('gl'); c.width = W; c.height = H;
  gl = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  ['uRes', 'uTime', 'uTop', 'uMid', 'uDeep', 'uShaft', 'uCosmos', 'uEnergy', 'uFade', 'uTextWarp', 'uWash', 'uLines', 'uDoor', 'uDoorCol', 'uHome', 'uWarm', 'uSurf', 'uFar', 'uNear', 'uCrisp',
    'uL', 'uE', 'uT', 'uFL', 'uFE', 'uNL', 'uNE'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  for (let i = 0; i < 7; i++) { const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); texs.push(tx); }
  ['uL', 'uE', 'uT', 'uFL', 'uFE', 'uNL', 'uNE'].forEach((n, i) => gl.uniform1i(U[n], i));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
}
function upload(i, canvas) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D); }

function applyCam(c, sc, t, depth, cw, ch) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch);
  const ck = keyed(CAMK, t), z = 1 + (ck[0] - 1) * depth, k = 1 - CALM;
  c.setTransform(sc, 0, 0, sc, 0, 0);
  c.translate(540, 960); c.scale(z, z); c.rotate(ck[3] * depth); c.translate(-ck[1] * depth, -ck[2] * depth);
  const cz = 1 + (.02 + .025 * fn1(t * .02, 77)) * k * depth; c.scale(cz, cz); c.rotate(fn1(t * .015, 78) * .012 * k * depth);
  c.translate(-540 + fn1(t * .03, 79) * 20 * k * depth, -960 + fn1(t * .025, 80) * 26 * k * depth);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
// CUT is set by a teaser (tools/teaser.js): {lines: [lo, hi] song seconds whose lyric lines may show, fade, card}
let CUT = null;
function renderAt(t) {
  CALM = env(t, 259, 400, 3, 1);
  for (const [name, depth] of [['mid', 1], ['far', .4], ['near', 1.8]]) { const [cl, ce, sc] = LAYERS[name]; for (const c of [cl, ce]) applyCam(c, sc, t, depth, c.canvas.width, c.canvas.height); }
  AS.length = 1; HOMEL = []; SURF = null;
  drawScenes(t);
  const warp = drawText(t);
  if (CUT && CUT.card) drawCard(CUT.card);
  upload(0, Lc); upload(1, Ec); upload(2, Tc); upload(3, FLc); upload(4, FEc); upload(5, NLc); upload(6, NEc);
  const p = keyed(PAL, t).map(v => v / 255);
  gl.viewport(0, 0, W, H);
  gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uTime, t);
  gl.uniform3f(U.uTop, p[0], p[1], p[2]); gl.uniform3f(U.uMid, p[3], p[4], p[5]); gl.uniform3f(U.uDeep, p[6], p[7], p[8]);
  gl.uniform1f(U.uShaft, keyed(SHAFT, t)); gl.uniform1f(U.uCosmos, keyed(COSMOS, t)); gl.uniform1f(U.uEnergy, ENV(t));
  gl.uniform1f(U.uWash, keyed(WASH, t)); gl.uniform1f(U.uLines, keyed(LINES_K, t)); gl.uniform1f(U.uWarm, keyed(WARMK, t));
  gl.uniform1f(U.uFar, 1); gl.uniform1f(U.uNear, 1); gl.uniform1f(U.uCrisp, window.CRISP || 0);
  const fade = Math.min(ease(t / 3.5), 1 - ease((t - 289) / 8.5));
  gl.uniform1f(U.uFade, CUT && CUT.fade != null ? CUT.fade : fade); gl.uniform1f(U.uTextWarp, warp);
  HOMEL.sort((a, b) => b[3] - a[3]);
  const h0 = HOMEL[0] || [0, 0, .1, 0], h1 = HOMEL[1] || [0, 0, .1, 0];
  gl.uniform4fv(U.uHome, h0); gl.uniform4fv(U.uDoor, h1); gl.uniform3f(U.uDoorCol, 1.0, .74, .45);
  gl.uniform1f(U.uSurf, SURF === null ? 2 : SURF);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
window.setup = async (data) => {
  DATA = data;
  await document.fonts.load('italic 500 40px Corm'); await document.fonts.load('italic 600 40px Corm');
  buildLines(data.words.words); initGL();
  return LINES.length;
};
window.frameJPEG = (t, q = .93, cut = null) => { CUT = cut; renderAt(t); return document.getElementById('gl').toDataURL('image/jpeg', q); };
window.framePNG = (t) => { renderAt(t); return document.getElementById('gl').toDataURL('image/png'); };

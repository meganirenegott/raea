// ---------- main: palette keys, GL composite, frame API ----------
const PAL = [ // t, top, mid, deep
  [0, '#0e2447', '#081833', '#02060f'],
  [30, '#13305a', '#0a1d3c', '#030915'],
  [44, '#2c6a88', '#154566', '#061a33'],
  [64, '#33708f', '#184068', '#081433'],
  [82, '#3d6690', '#1d3a6c', '#0a1236'],
  [104, '#5b74a8', '#2b3b78', '#0e1040'],
  [121, '#3c6e7c', '#1b4a5a', '#07202e'],
  [143, '#4c6a80', '#28405e', '#101a30'],
  [163, '#3e8784', '#1a5a64', '#082a36'],
  [184, '#5f9fb0', '#23637f', '#0a2a48'],
  [198, '#3d5f98', '#22386e', '#0c1434'],
  [217, '#2a2862', '#161744', '#05061c'],
  [245, '#5d4f86', '#2a2a5e', '#0b0b26'],
  [262, '#1c2a4a', '#0e1832', '#040814'],
  [290, '#0a1222', '#060c1a', '#02040a'],
].map(([t, a, b, c]) => [t, [...hexrgb(a), ...hexrgb(b), ...hexrgb(c)]]);
const SHAFT = [[0, .12], [30, .2], [42, .7], [66, .85], [80, .45], [104, .35], [121, .45], [143, .3], [163, .6], [184, 1.0], [198, .2], [216, 0], [245, .25], [262, .1], [290, 0]];
const COSMOS = [[0, 0], [216, 0], [226, 1], [256, 1], [268, .45], [298, .3]];
const WASH = [[0, .8], [100, 1], [298, 1]];
const LINES_K = [[0, .6], [40, 1], [216, 1], [226, .5], [262, .8], [298, .5]];
// camera: [t, zoom, panX, panY, rotation]; the painted layers move, the wash behind stays (parallax)
const CAM = [[0, 1.18, 0, 40, 0], [26, 1.0, 0, 0, 0], [31.5, 1.0, 0, 0, 0], [34, 1.14, 0, -10, -.02], [40, 1.0, 0, 0, 0],
  [46, 1.2, -140, 20, .02], [55, 1.05, 0, 60, 0], [60, 1.12, 100, 120, -.015], [66, 1.28, 0, 120, 0], [73, .96, 0, 0, 0],
  [82, 1.08, 0, 60, .015], [94, 1.0, 0, -40, -.02], [104, 1.0, 0, 0, 0], [108.5, 1.16, 0, -20, .035], [112.5, .97, 0, 0, -.035], [117, 1.08, 200, 40, 0],
  [121, 1.16, -200, 20, 0], [132, 1.06, 150, -60, .02], [142, 1.0, 0, 0, 0], [160, 1.08, 0, 0, 0], [165, 1.15, -60, 120, 0], [178, 1.04, 200, 60, 0],
  [184, 1.2, 0, 0, -.03], [196, 1.0, 0, 0, .04], [199, 1.12, -260, 40, 0], [207, 1.02, 0, 0, 0], [212, 1.18, 300, 60, .03], [219, 1.0, 0, 0, 0],
  [222, 1.0, 0, 0, 0], [240, 1.12, 0, -20, .14], [243, 1.0, 0, 0, 0], [255.5, 1.45, 420, 200, 0], [258.5, 1.0, 0, 0, 0],
  [260, 1.06, 0, 0, 0], [266, 1.0, 0, 0, 0], [270, 1.12, 300, 120, 0], [290, 1.22, 420, 240, 0]];
const CAMK = CAM.map(([t, ...v]) => [t, v]);
let DATA = null;
function ENV(t) { return DATA ? (DATA.env.rms[Math.min(DATA.env.rms.length - 1, Math.max(0, Math.round(t * 30)))] || 0) : 0; }
function doorUniform(t) {
  // [x,y,radius,intensity] in uv (y up)
  const d = [];
  const k = Math.max(env(t, 114, 122, 2, 2), env(t, 176, 186, 2, 2));
  if (t > 113 && t < 123) return [1600 / 1920, 1 - 580 / 1080, .12, .5 * k];
  if (t > 175 && t < 187) return [1600 / 1920, 1 - 720 / 1080, .13, .5 * k];
  if (t > 220 && t < 296) { const i = env(t, 220.5, 296, 3, 6) * (1 - .75 * ease((t - 272.5) / 5)); return [1500 / 1920, 1 - 760 / 1080, .14, .38 * i]; }
  return [0, 0, .1, 0];
}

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
  ['uRes', 'uTime', 'uTop', 'uMid', 'uDeep', 'uShaft', 'uCosmos', 'uEnergy', 'uFade', 'uTextWarp', 'uWash', 'uLines', 'uDoor', 'uDoorCol', 'uL', 'uE', 'uT'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  for (let i = 0; i < 3; i++) { const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); texs.push(tx); }
  gl.uniform1i(U.uL, 0); gl.uniform1i(U.uE, 1); gl.uniform1i(U.uT, 2);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
}
function upload(i, canvas) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D); }

function renderAt(t) {
  for (const c of [L, E]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(SC, 0, 0, SC, 0, 0); const ck = keyed(CAMK, t); c.translate(960, 540); c.scale(ck[0], ck[0]); c.rotate(ck[3]); c.translate(-ck[1], -ck[2]); const cz = 1.02 + .025 * fn1(t * .02, 77); c.scale(cz, cz); c.rotate(fn1(t * .015, 78) * .012); c.translate(-960 + fn1(t * .03, 79) * 22, -540 + fn1(t * .025, 80) * 14); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  AS.length = 1;
  drawScenes(t);
  const warp = drawText(t);
  upload(0, Lc); upload(1, Ec); upload(2, Tc);
  const p = keyed(PAL, t).map(v => v / 255);
  gl.viewport(0, 0, W, H);
  gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uTime, t);
  gl.uniform3f(U.uTop, p[0], p[1], p[2]); gl.uniform3f(U.uMid, p[3], p[4], p[5]); gl.uniform3f(U.uDeep, p[6], p[7], p[8]);
  gl.uniform1f(U.uShaft, keyed(SHAFT, t)); gl.uniform1f(U.uCosmos, keyed(COSMOS, t)); gl.uniform1f(U.uEnergy, ENV(t));
  gl.uniform1f(U.uWash, keyed(WASH, t)); gl.uniform1f(U.uLines, keyed(LINES_K, t));
  const fade = Math.min(ease(t / 3.5), 1 - ease((t - 289) / 8.5));
  gl.uniform1f(U.uFade, fade); gl.uniform1f(U.uTextWarp, warp);
  gl.uniform4fv(U.uDoor, doorUniform(t)); gl.uniform3f(U.uDoorCol, 1.0, .78, .5);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
window.setup = async (data) => {
  DATA = data; buildLines(data.words.words); initGL();
  await document.fonts.load('italic 500 40px Corm'); await document.fonts.load('italic 600 40px Corm');
  return LINES.length;
};
window.frameJPEG = (t, q = .93) => { renderAt(t); return document.getElementById('gl').toDataURL('image/jpeg', q); };
window.framePNG = (t) => { renderAt(t); return document.getElementById('gl').toDataURL('image/png'); };

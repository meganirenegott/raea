#!/usr/bin/env node
// Deterministic renderer. Serves ./ over a local port, drives headless Chromium (software WebGL), writes frames.
//   node render.cjs still <t,t,...> [--w 960 --h 540] [--out out/stills]         single frames by time (s)
//   node render.cjs range <f0> <f1> [--w 1920 --h 1080] [--out out/frames]       frame range (inclusive), restartable (skips existing)
//   node render.cjs sheet <t0> <t1> <n> [--cols 4 --w 480 --h 270 --name x]     n evenly spaced frames tiled into out/sheets/<name>.jpg (row-major)
//   node render.cjs clip <t0> <t1> [--w 640 --h 360 --name x]                   review mp4 with the score, out/clips/<name>.mp4
//   node render.cjs view <t> <px,py,pz> <lx,ly,lz> [fov] [--name x]             free-camera still for look-dev / diagnostics, out/views/<name>.jpg
//   node render.cjs check                                                        run engine diagnostics (JSON)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), mode = args[0], opt = (k, d) => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : d; };
const { spawnSync, spawn } = require('child_process');
const W = +opt('w', mode === 'sheet' ? 480 : mode === 'clip' ? 640 : 960), H = +opt('h', mode === 'sheet' ? 270 : mode === 'clip' ? 360 : 540), OUT = opt('out', mode === 'range' ? 'out/frames' : 'out/stills'), FMT = opt('fmt', mode === 'range' ? 'png' : 'jpg');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const root = __dirname, srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync'] });
  let code = 0;
  try {
    const p = await b.newPage({ viewport: { width: Math.min(W, 1920), height: Math.min(H, 1080) } }), errors = [];
    p.on('pageerror', e => { console.error('PAGEERROR', e.message); errors.push(e.message); }); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { const s = m.text(); if (!/GPU stall|swiftshader|GL Driver Message/i.test(s)) console.error('console:', s.slice(0, 300)); } });
    await p.goto(`http://127.0.0.1:${port}/src/index.html?w=${W}&h=${H}&blur=${opt('blur', 5)}&msaa=${opt('msaa', 4)}&shadow=${opt('shadow', 2048)}`);
    await p.waitForFunction('window.FILM && window.FILM.ready', null, { timeout: 180000 });
    const grab = async (t) => Buffer.from(await p.evaluate(([t, f]) => { FILM.draw(t); return document.querySelector('canvas').toDataURL(f === 'png' ? 'image/png' : 'image/jpeg', .93).split(',')[1]; }, [t, FMT]), 'base64');
    fs.mkdirSync(OUT, { recursive: true });
    if (mode === 'check') console.log(JSON.stringify(await p.evaluate(() => FILM.check()), null, 1));
    else if (mode === 'still') { for (const t of args[1].split(',').map(Number)) { const t0 = Date.now(); fs.writeFileSync(path.join(OUT, `t${t.toFixed(2).padStart(6, '0')}.${FMT}`), await grab(t)); console.log('still', t, (Date.now() - t0) + 'ms'); } }
    else if (mode === 'range') { const f0 = +args[1], f1 = +args[2]; let n = 0, t0 = Date.now(); for (let f = f0; f <= f1; f++) { const file = path.join(OUT, `f${String(f).padStart(5, '0')}.${FMT}`); if (fs.existsSync(file) && fs.statSync(file).size > 1000) continue; const buf = await grab(f / 24); fs.writeFileSync(file + '.tmp', buf); fs.renameSync(file + '.tmp', file); n++; if (n % 24 === 0) console.log(`frame ${f} (${f0}-${f1}) ${((Date.now() - t0) / n / 1000).toFixed(2)} s/frame`); } console.log(`done ${f0}-${f1}: rendered ${n} in ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
    else if (mode === 'sheet') { const t0 = +args[1], t1 = +args[2], n = +args[3], cols = +opt('cols', Math.min(n, 4)), name = opt('name', `sheet_${t0}_${t1}`), tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'sheet-')); for (let i = 0; i < n; i++) fs.writeFileSync(path.join(tmp, `s${String(i).padStart(3, '0')}.jpg`), await grab(n === 1 ? t0 : t0 + (t1 - t0) * i / (n - 1))); fs.mkdirSync('out/sheets', { recursive: true }); const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, 's%03d.jpg'), '-vf', `tile=${cols}x${Math.ceil(n / cols)}:padding=4`, '-frames:v', '1', `out/sheets/${name}.jpg`]); console.log(r.status === 0 ? `out/sheets/${name}.jpg  (${n} frames from ${t0}s to ${t1}s, row-major, ${cols} per row)` : String(r.stderr)); fs.rmSync(tmp, { recursive: true }); }
    else if (mode === 'clip') { const t0 = +args[1], t1 = +args[2], name = opt('name', `clip_${t0}_${t1}`); fs.mkdirSync('out/clips', { recursive: true }); const au = fs.existsSync('audio/score.wav') ? ['-ss', String(t0), '-t', String(t1 - t0), '-i', 'audio/score.wav'] : []; const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-i', '-', ...au, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', ...(au.length ? ['-c:a', 'aac', '-shortest'] : []), `out/clips/${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }); const done = new Promise(r => ff.on('exit', r)); for (let f = Math.round(t0 * 24); f < Math.round(t1 * 24); f++) { if (!ff.stdin.write(await grab(f / 24))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await done; console.log(`out/clips/${name}.mp4`); }
    else if (mode === 'view') { // node render.cjs view <t> <px,py,pz> <lx,ly,lz> [fov] --name x     free camera (ignores the sequence camera)
      const t = +args[1], P = args[2].split(',').map(Number), L = args[3].split(',').map(Number), fov = +(args[4] && !args[4].startsWith('--') ? args[4] : 45), name = opt('name', 'view');
      const data = await p.evaluate(([t, P, L, fov]) => { const s = FILM.SEQS.find(q => t >= q.t0 && t < q.t1) || FILM.SEQS[FILM.SEQS.length - 1], old = s.camera; s.camera = () => ({ pos: new FILM.ctx.THREE.Vector3(...P), look: new FILM.ctx.THREE.Vector3(...L), fov, near: 1, shot: 'view' }); FILM.draw(t, { samples: 1 }); s.camera = old; return document.querySelector('canvas').toDataURL('image/jpeg', .93).split(',')[1]; }, [t, P, L, fov]);
      fs.mkdirSync('out/views', { recursive: true }); fs.writeFileSync(`out/views/${name}.jpg`, Buffer.from(data, 'base64')); console.log(`out/views/${name}.jpg`); }
    if (errors.length) code = 2;
  } catch (e) { console.error(e); code = 1; } finally { await b.close(); srv.close(); }
  process.exit(code);
})();

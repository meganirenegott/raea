// usage: node render.js worker nworkers
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const ROOT = path.join(__dirname, '..'); const { spawn } = require('child_process');
const FPS = 30, DUR = 297.98, N = Math.ceil(DUR * FPS);
(async () => {
  const k = +process.argv[2], K = +process.argv[3], CH = 300, NC = Math.ceil(N / CH);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto('file://' + path.join(ROOT, 'render/index.html'));
  const data = { words: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/words.json'))), env: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/energy.json'))) };
  await page.evaluate(d => setup(d), data);
  for (let c = k; c < NC; c += K) {
  const fin = path.join(ROOT, `out/chunks/c${String(c).padStart(3, '0')}.mp4`), tmp = fin + '.part.mp4';
  if (fs.existsSync(fin)) continue;
  const a = c * CH, b = Math.min(N, a + CH);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-threads', '1', '-f', 'mp4', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = a; f < b; f++) {
    const url = await page.evaluate(t => frameJPEG(t, .95), f / FPS);
    const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 150 === 0) fs.writeFileSync(path.join(ROOT, `out/prog${k}.txt`), `chunk ${c} ${f - a}/${b - a} ${((Date.now() - t0) / 1000 / Math.max(1, f - a)).toFixed(2)}s/f`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  fs.renameSync(tmp, fin);
  }
  fs.writeFileSync(path.join(ROOT, `out/prog${k}.txt`), `done`);
  await browser.close();
})();

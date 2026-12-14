// Render the outro (render/outro.js): the 15 s after the song kept clear for YouTube's end screen.
// usage: node tools/outro.js frames <worker> <workers>   writes out/outro/f0000.jpg ... (resumable)
//        node tools/outro.js stills <seconds...>          writes work/outro/t<sec>.png
// tools/outro.sh runs the workers and appends the outro to the finished master.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), FPS = 30, LEN = 15, N = LEN * FPS;
const [mode, ...rest] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  let err = 0; page.on('pageerror', e => { err = 1; console.log('[err]', e.message); });
  await page.goto('file://' + path.join(ROOT, 'render/index.html'));
  const data = { words: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/words.json'))), env: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/energy.json'))) };
  await page.evaluate(d => setup(d), data);
  await page.addScriptTag({ path: path.join(ROOT, 'render/outro.js') });
  if (mode === 'stills') {
    const dir = path.join(ROOT, 'work/outro'); fs.mkdirSync(dir, { recursive: true });
    for (const x of rest) {
      const url = await page.evaluate(t => outroFrame(t, 'png'), +x);
      const f = path.join(dir, `t${(+x).toFixed(2).padStart(5, '0')}.png`); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f);
    }
  } else {
    const k = +rest[0], K = +rest[1], dir = path.join(ROOT, 'out/outro'); fs.mkdirSync(dir, { recursive: true });
    for (let f = k; f < N; f += K) {
      const out = path.join(dir, `f${String(f).padStart(4, '0')}.jpg`); if (fs.existsSync(out)) continue;
      const url = await page.evaluate(t => outroFrame(t), f / FPS);
      fs.writeFileSync(out + '.part', Buffer.from(url.split(',')[1], 'base64')); fs.renameSync(out + '.part', out);
      if (f % 60 === k) console.log(`frame ${f}/${N}`);
    }
  }
  await browser.close(); process.exit(err);
})();

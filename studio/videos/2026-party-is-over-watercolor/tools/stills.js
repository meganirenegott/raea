// usage: node stills.js outdir W H t1 t2 ...
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'); const ROOT = path.join(__dirname, '..');
(async () => {
  const [outdir, w, h, ...ts] = process.argv.slice(2);
  fs.mkdirSync(outdir, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.addInitScript(`window.CFG={W:${w},H:${h}}`);
  await page.goto('file://' + path.join(ROOT, 'render/index.html'));
  const data = { words: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/words.json'))), env: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/energy.json'))) };
  console.log('lines', await page.evaluate(d => setup(d), data));
  for (const t of ts) {
    const t0 = Date.now();
    const url = await page.evaluate(t => framePNG(t), +t);
    fs.writeFileSync(path.join(outdir, `t${String(t).padStart(6, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
    console.log(t, Date.now() - t0, 'ms');
  }
  await browser.close();
})();

// Render the channel's subscribe button (render/hero.js badgeScene) to work/badge.png at 600x600, then cut it into a
// round 150x150 PNG with a thin gold rim: subscribe-button.png in the video folder, for studio.sh publish watermark.
// usage: node tools/badge.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 600, height: 600 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { window.CFG = { W: 600, H: 600 }; });
  await page.goto('file://' + path.join(ROOT, 'render/index.html'));
  const data = { words: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/words.json'))), env: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/energy.json'))) };
  await page.evaluate(d => setup(d), data);
  await page.addScriptTag({ path: path.join(ROOT, 'render/hero.js') });
  const url = await page.evaluate(() => badgeRender());
  await browser.close();
  if (errs.length) { console.error('[err]', errs.join('\n')); process.exit(1); }
  fs.mkdirSync(path.join(ROOT, 'work'), { recursive: true });
  const png = path.join(ROOT, 'work/badge.png'), out = path.join(ROOT, 'subscribe-button.png');
  fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
  const py = path.join(ROOT, '../../.tools/venv/bin/python');
  execFileSync(fs.existsSync(py) ? py : 'python3', ['-c', `
import sys
from PIL import Image, ImageDraw
S = 600; im = Image.open(sys.argv[1]).convert('RGBA')
m = Image.new('L', (S * 4, S * 4), 0); ImageDraw.Draw(m).ellipse((8, 8, S * 4 - 8, S * 4 - 8), fill=255); m = m.resize((S, S), Image.LANCZOS)
im.putalpha(m)
rim = Image.new('RGBA', (S * 4, S * 4), (0, 0, 0, 0)); ImageDraw.Draw(rim).ellipse((20, 20, S * 4 - 20, S * 4 - 20), outline=(255, 214, 150, 235), width=44)
im = Image.alpha_composite(im, rim.resize((S, S), Image.LANCZOS))
im.resize((150, 150), Image.LANCZOS).save(sys.argv[2])
`, png, out]);
  console.log(png); console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB');
})();

// Render the composed 16:9 key-art picture (render/hero.js) to work/hero.png at 1920x1080, and a 1280x720 JPEG under
// 2 MB for YouTube (lightly sharpened: a still is judged at a glance, unlike a frame in motion) to youtube-thumbnail.jpg in the video folder (video.json youtube.thumbnail names it for studio.sh publish).
// usage: node tools/hero.js ["title"] ["subtitle"]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const [title = 'The Party Is Over', sub = 'a watercolor music video'] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { window.CFG = { W: 1920, H: 1080 }; });
  await page.goto('file://' + path.join(ROOT, 'render/index.html'));
  const data = { words: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/words.json'))), env: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/energy.json'))) };
  await page.evaluate(d => setup(d), data);
  await page.addScriptTag({ path: path.join(ROOT, 'render/hero.js') });
  const url = await page.evaluate(c => heroRender(c), { title, sub, y: 112, size: 100 });
  await browser.close();
  if (errs.length) { console.error('[err]', errs.join('\n')); process.exit(1); }
  fs.mkdirSync(path.join(ROOT, 'work'), { recursive: true }); fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
  const png = path.join(ROOT, 'work/hero.png'), jpg = path.join(ROOT, 'youtube-thumbnail.jpg');
  fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-vf', 'scale=1280:720:flags=lanczos,unsharp=5:5:0.7:5:5:0,eq=contrast=1.06:saturation=1.08', '-q:v', '2', jpg]);
  console.log(png); console.log(jpg, Math.round(fs.statSync(jpg).size / 1024) + ' KB');
})();

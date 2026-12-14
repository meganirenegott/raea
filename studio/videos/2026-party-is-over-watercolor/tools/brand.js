// Render the channel's banner and profile picture (render/brand.js).
//   node tools/brand.js banner ["name"] ["line"]   channel-banner.jpg (2048x1152) in the video folder, and
//                                                  work/banner-zones.png with YouTube's crops marked (TV, computer, all)
//   node tools/brand.js avatar [whale|disco|manor]  channel-avatar.png (800x800) for one; with no kind, all three to
//                                                  work/avatar-<kind>.png and work/avatars.png (circles at 800 and 98 px)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), WORK = path.join(ROOT, 'work');
const PY = fs.existsSync(path.join(ROOT, '../../.tools/venv/bin/python')) ? path.join(ROOT, '../../.tools/venv/bin/python') : 'python3';
async function render(W, H, fn, arg) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(c => { window.CFG = c; }, { W, H });
  await page.goto('file://' + path.join(ROOT, 'render/index.html'));
  const data = { words: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/words.json'))), env: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/energy.json'))) };
  await page.evaluate(d => setup(d), data);
  for (const f of ['hero.js', 'brand.js']) await page.addScriptTag({ path: path.join(ROOT, 'render', f) });
  const url = await page.evaluate(([f, a]) => window[f](a), [fn, arg]);
  await browser.close();
  if (errs.length) { console.error('[err]', errs.join('\n')); process.exit(1); }
  return Buffer.from(url.split(',')[1], 'base64');
}
const sharpen = 'unsharp=5:5:0.6:5:5:0,eq=contrast=1.05:saturation=1.06';
(async () => {
  fs.mkdirSync(WORK, { recursive: true });
  const [what, ...rest] = process.argv.slice(2);
  if (what === 'banner') {
    const [title = 'Mimi Maximillion', sub = 'music videos painted in watercolor'] = rest;
    const png = path.join(WORK, 'banner.png'), jpg = path.join(ROOT, 'channel-banner.jpg');
    fs.writeFileSync(png, await render(2048, 1152, 'bannerRender', { title, sub, y: 312, size: 74 }));
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-vf', sharpen, '-q:v', '2', jpg]);
    // YouTube's crops: everything on TVs, the 2048x423 band on computers, the middle 1235x338 everywhere
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', jpg, '-vf',
      'drawbox=x=0:y=364:w=2048:h=423:color=yellow@0.9:t=4,drawbox=x=406:y=407:w=1235:h=338:color=red@0.9:t=4', path.join(WORK, 'banner-zones.png')]);
    console.log(jpg, Math.round(fs.statSync(jpg).size / 1024) + ' KB'); console.log(path.join(WORK, 'banner-zones.png'));
  } else if (what === 'avatar') {
    const kinds = rest.length ? rest : ['whale', 'disco', 'manor'];
    for (const k of kinds) {
      const png = path.join(WORK, `avatar-${k}.png`);
      fs.writeFileSync(png, await render(800, 800, 'avatarRender', k));
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-vf', sharpen, png + '.tmp.png']); fs.renameSync(png + '.tmp.png', png);
      if (rest.length === 1) { fs.copyFileSync(png, path.join(ROOT, 'channel-avatar.png')); console.log(path.join(ROOT, 'channel-avatar.png')); }
    }
    if (rest.length !== 1) {
      execFileSync(PY, ['-c', `
import sys
from PIL import Image, ImageDraw
ims = [Image.open(p).convert('RGBA') for p in sys.argv[2:]]
def circ(im, s):
    m = Image.new('L', (800, 800), 0); ImageDraw.Draw(m).ellipse((0, 0, 799, 799), fill=255)
    bg = Image.new('RGBA', (800, 800), (240, 240, 240, 255)); bg.paste(im, mask=m); return bg.resize((s, s), Image.LANCZOS)
sheet = Image.new('RGBA', (len(ims) * 420, 560), (240, 240, 240, 255))
for i, im in enumerate(ims):
    sheet.paste(circ(im, 400), (i * 420 + 10, 10)); sheet.paste(circ(im, 98), (i * 420 + 160, 440))
sheet.convert('RGB').save(sys.argv[1])
`, path.join(WORK, 'avatars.png'), ...kinds.map(k => path.join(WORK, `avatar-${k}.png`))]);
      console.log(path.join(WORK, 'avatars.png'));
    }
  } else { console.error('usage: node tools/brand.js banner|avatar ...'); process.exit(2); }
})();

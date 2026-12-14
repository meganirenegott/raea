// Render a teaser's pictures from its cut list (data/teaser-<name>.json): each shot replays the full edit's renderer
// at song time vis + (teaser time - at), showing only its own lyric lines, with the teaser's fades and title card.
// Shots overlap by xf seconds so tools/teaser.sh can dissolve between them.
// usage: node teaser.js <name> frames <worker> <workers>      writes out/teaser-<name>/s<shot>/f0000.jpg ...
//        node teaser.js <name> stills <teaser seconds...>     writes work/teaser-<name>/t<sec>.png
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), FPS = 30;
const [name, mode, ...rest] = process.argv.slice(2);
const cut = JSON.parse(fs.readFileSync(path.join(ROOT, `data/teaser-${name}.json`)));
const h = cut.xf / 2, shots = cut.shots;
const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

// segment i covers teaser [s, e]: its own span plus half a dissolve on each inner side
const segs = shots.map((s, i) => ({ i, s: i ? s.at - h : 0, e: i < shots.length - 1 ? shots[i + 1].at + h : cut.end }));
segs.forEach(g => { g.n = Math.round((g.e - g.s) * FPS); });

function frameArgs(i, tau) {
  const s = shots[i], next = shots[i + 1];
  const t = s.vis + (tau - s.at);
  const lines = s.lines || [s.vis - .3, s.vis + ((next ? next.at : cut.end) - s.at)];
  const fade = Math.min(cut.fade_in > 0 ? ease(tau / cut.fade_in) : 1, cut.fade_out > 0 ? 1 - ease((tau - (cut.end - cut.fade_out)) / cut.fade_out) : 1); // 0 = no fade
  const c = cut.card, card = c && tau >= c.at ? { e: tau - c.at, y: c.y, title: c.title, sub: c.sub } : null;
  return [t, { lines, fade, card }];
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto('file://' + path.join(ROOT, 'render/index.html'));
  const data = { words: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/words.json'))), env: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/energy.json'))) };
  await page.evaluate(d => setup(d), data);
  if (mode === 'stills') {
    const dir = path.join(ROOT, `work/teaser-${name}`); fs.mkdirSync(dir, { recursive: true });
    for (const x of rest) {
      const tau = +x, g = [...segs].reverse().find(g => tau >= g.s) || segs[0];
      const [t, c] = frameArgs(g.i, tau);
      const url = await page.evaluate(([t, c]) => { CUT = c; renderAt(t); return document.getElementById('gl').toDataURL('image/png'); }, [t, c]);
      const f = path.join(dir, `t${tau.toFixed(2).padStart(5, '0')}.png`);
      fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f, `(${shots[g.i].name}, song ${t.toFixed(2)})`);
    }
  } else {
    const k = +rest[0], K = +rest[1];
    const jobs = []; segs.forEach(g => { for (let j = 0; j < g.n; j++) jobs.push([g, j]); });
    for (let q = k; q < jobs.length; q += K) {
      const [g, j] = jobs[q], dir = path.join(ROOT, `out/teaser-${name}/s${g.i}`), f = path.join(dir, `f${String(j).padStart(4, '0')}.jpg`);
      if (fs.existsSync(f)) continue;
      fs.mkdirSync(dir, { recursive: true });
      const url = await page.evaluate(([t, c]) => frameJPEG(t, .95, c), frameArgs(g.i, g.s + j / FPS));
      fs.writeFileSync(f + '.part', Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')); fs.renameSync(f + '.part', f);
      if (q % 40 === k) console.log(`frame ${q}/${jobs.length}`);
    }
  }
  await browser.close();
})();

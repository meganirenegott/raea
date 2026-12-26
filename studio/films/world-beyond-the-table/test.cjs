#!/usr/bin/env node
// Film tests. Physical continuity, timing against the cue map, protagonist visibility, shot structure.
//   node test.cjs            (exit 0 = all hard assertions pass; soft findings are listed)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = __dirname, MIME = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let fail = 0;
  const ok = (name, cond, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); if (!cond) fail++; };
  try {
    const p = await b.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(`http://127.0.0.1:${srv.address().port}/src/index.html?w=320&h=180&blur=1&msaa=0&shadow=256`); await p.waitForFunction('window.FILM && window.FILM.ready', null, { timeout: 180000 });
    const c = await p.evaluate(() => FILM.check()), failed = await p.evaluate(() => FILM.FAILED), B = await p.evaluate(() => ({ T: FILM.B.T, frames: FILM.frames }));
    ok('page loads without errors', errors.length === 0, errors.join('; '));
    ok('every sequence file loads (no stubs)', failed.length === 0, JSON.stringify(failed));
    ok('no ball teleports', c.warnings.length === 0, c.warnings.slice(0, 3).join('; '));
    ok('sequence hand-overs are continuous (< 0.5 cm)', c.hand.every(h => h[1] < .5), JSON.stringify(c.hand));
    ok('frame count is 3581 (149.2 s at 24 fps)', B.frames === 3581, String(B.frames));
    ok('ball is at complete rest until paw contact (13.58)', c.firstMove >= 13.57 && c.firstMove <= 13.63, `first motion at ${c.firstMove.toFixed(3)}`);
    ok('ball is at complete rest from 147.6 to the end', c.restFrom <= 147.62, `last motion at ${c.restFrom.toFixed(3)}`);
    ok('ball speed stays physical (< 25 m/s)', c.speedMax < 2500, `${(c.speedMax / 100).toFixed(1)} m/s max`);
    const rows = await p.evaluate(() => FILM.survey(1));
    // shots
    const shots = []; for (const r of rows) { const l = shots[shots.length - 1]; if (l && l.id === r[1]) l.f1 = r[0]; else shots.push({ id: r[1], f0: r[0], f1: r[0] }); }
    ok('no shot shorter than 8 frames', shots.every(s => s.f1 - s.f0 + 1 >= 8), shots.filter(s => s.f1 - s.f0 + 1 < 8).map(s => `${s.id}@${s.f0}`).join(','));
    const off = rows.filter(r => r[0] >= 326 && (r[2] < -.02 || r[2] > 1.02 || r[3] < -.02 || r[3] > 1.02 || !r[6])), occ = rows.filter(r => r[5]), tiny = rows.filter(r => r[4] < 7);
    const runs = (list) => { const out = []; for (const r of list) { const l = out[out.length - 1]; if (l && r[0] - l[1] <= 2) l[1] = r[0]; else out.push([r[0], r[0]]); } return out.map(([a, b]) => `${(a / 24).toFixed(2)}-${(b / 24).toFixed(2)}s`); };
    ok('once it moves (frame 326 on), the ball is inside the frame for >= 97% of the film', off.length <= rows.length * .03, `${off.length} frames off-screen: ${runs(off).slice(0, 30).join(' ')}`);
    ok('ball unoccluded for >= 93% of the film', occ.length <= rows.length * .07, `${occ.length} frames occluded: ${runs(occ).slice(0, 40).join(' ')}`);
    ok('ball at least 14 px tall (1080p) for >= 95% of the film', tiny.length <= rows.length * .05, `${tiny.length} frames tiny: ${runs(tiny).slice(0, 30).join(' ')}`);
    console.log(`\n${shots.length} shots:`); console.log(shots.map(s => `${s.id} ${(s.f0 / 24).toFixed(2)}-${((s.f1 + 1) / 24).toFixed(2)}`).join('\n'));
    fs.mkdirSync('out', { recursive: true }); fs.writeFileSync('out/survey.json', JSON.stringify({ shots, rows }));
  } catch (e) { console.error(e); fail++; } finally { await b.close(); srv.close(); }
  console.log(fail ? `\n${fail} FAILED` : '\nALL PASSED'); process.exit(fail ? 1 : 0);
})();

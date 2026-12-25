#!/usr/bin/env node
// Full-film render, restartable. Splits the film into chunks, runs N render workers, records a manifest.
//   node produce.cjs [--w 1920 --h 1080 --workers 3 --out out/frames --from 0 --to 3580 --chunk 60]
// Re-running skips frames that already exist. Delete frames (or use redo.cjs) to re-render a range.
const { spawn, execSync } = require('child_process'), fs = require('fs'), path = require('path');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const W = +opt('w', 1920), H = +opt('h', 1080), N = +opt('workers', 3), OUT = opt('out', 'out/frames'), F0 = +opt('from', 0), F1 = +opt('to', 3580), CH = +opt('chunk', 60);
fs.mkdirSync(OUT, { recursive: true });
const have = (f) => { const p = path.join(OUT, `f${String(f).padStart(5, '0')}.png`); return fs.existsSync(p) && fs.statSync(p).size > 1000; };
const chunks = []; for (let f = F0; f <= F1; f += CH) { const e = Math.min(F1, f + CH - 1); let missing = 0; for (let k = f; k <= e; k++) if (!have(k)) missing++; if (missing) chunks.push([f, e]); }
const rev = (() => { try { return execSync('git rev-parse HEAD', { cwd: __dirname }).toString().trim(); } catch { return 'unknown'; } })();
const dirty = (() => { try { return execSync('git status --porcelain -- .', { cwd: __dirname }).toString().trim().split('\n').filter(Boolean).length; } catch { return -1; } })();
const manifestPath = path.join(OUT, '..', `manifest-${W}x${H}.json`);
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath)) : { film: 'The World Beyond the Table', width: W, height: H, fps: 24, frames: [0, 3580], runs: [] };
const run = { started: new Date().toISOString(), revision: rev, uncommittedFiles: dirty, range: [F0, F1], workers: N, chunksQueued: chunks.length, done: [] }; manifest.runs.push(run);
const save = () => fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
save(); console.log(`${chunks.length} chunks to render at ${W}x${H} with ${N} workers (rev ${rev.slice(0, 8)}, ${dirty} uncommitted files)`);
let active = 0, failed = 0; const t0 = Date.now(), total = chunks.length;
function next() {
  if (!chunks.length) { if (!active) { run.finished = new Date().toISOString(); run.failedChunks = failed; let miss = 0; for (let f = F0; f <= F1; f++) if (!have(f)) miss++; run.missingFrames = miss; save(); console.log(`ALL DONE in ${((Date.now() - t0) / 60000).toFixed(1)} min, missing frames: ${miss}, failed chunks: ${failed}`); process.exit(miss ? 1 : 0); } return; }
  const [f, e] = chunks.shift(); active++;
  const p = spawn('node', ['render.cjs', 'range', f, e, '--w', W, '--h', H, '--out', OUT], { cwd: __dirname, stdio: ['ignore', 'pipe', 'pipe'] }); let err = '';
  p.stderr.on('data', d => { err += d; }); p.stdout.on('data', () => {});
  p.on('exit', (c) => { active--; let miss = 0; for (let k = f; k <= e; k++) if (!have(k)) miss++; if (c !== 0 || miss) { failed++; console.log(`chunk ${f}-${e} FAILED (exit ${c}, missing ${miss}) ${err.slice(-300)}`); } else run.done.push([f, e]); save(); const d = total - chunks.length - active; console.log(`chunk ${f}-${e} ok  [${d}/${total}]  elapsed ${((Date.now() - t0) / 60000).toFixed(1)} min`); next(); });
}
for (let i = 0; i < N; i++) next();

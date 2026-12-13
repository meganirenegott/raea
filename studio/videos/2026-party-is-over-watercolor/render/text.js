// ---------- liquid typography ----------
let LINES = [];
function buildLines(words) {
  const ws = words.filter(w => w.type === 'word');
  let cur = [];
  ws.forEach(w => { cur.push(w); if (/[.,?!]$/.test(w.text)) { LINES.push({ words: cur }); cur = []; } });
  if (cur.length) LINES.push({ words: cur });
  LINES.forEach(ln => { ln.text = ln.words.map(w => w.text).join(' '); ln.start = ln.words[0].start; ln.end = ln.words[ln.words.length - 1].end; });
  LINES.forEach((ln, i) => {
    const next = LINES[i + 1];
    ln.inT = ln.start - .45;
    ln.outT = next ? Math.min(ln.end + 3.4, next.start - .95) : ln.end + 12;
    ln.alt = 0;
    Object.assign(ln, styleFor(ln, i));
  });
  for (let i = 1; i < LINES.length; i++) { const a = LINES[i - 1], b = LINES[i]; if (b.start - a.end < 2.6 && !b.final && a.size === b.size && !a.alt) { b.alt = 1; b.y = b.y > 960 ? a.y - rowsOf(b) * b.size * 1.08 - b.size * .3 : a.y + rowsOf(a) * a.size * 1.08 + a.size * .3; } }
}
function rowsOf(ln) { T.font = `italic 500 ${ln.size}px Corm`; let rows = 1, w = 0; const sp = T.measureText(' ').width; ln.words.forEach(x => { const ww = T.measureText(x.text).width; if (w + ww > 900 && w > 0) { rows++; w = 0; } w += ww + sp; }); return rows; }
function styleFor(ln, i) {
  const s = { size: 72, y: 300, x: 540, track: 0, mode: 'normal', hold: 0 };
  const t = ln.start, txt = ln.text;
  if (t < 30) { s.y = 1560; }
  else if (t < 40) { s.size = 140; s.y = 1500; s.outT = 41; }
  else if (t < 104) { s.y = 300; }
  else if (t < 121) { s.y = 1580; s.size = txt.startsWith('Move') ? 74 : 112; if (/[Bb]reathe/.test(txt)) s.mode = txt.includes('in') ? 'inhale' : 'exhale'; }
  else if (t < 143) { s.y = 290; }
  else if (t < 163) { s.y = t < 147 ? 215 : 1730; s.size = 76; }
  else if (t < 197) { s.y = 290; }
  else if (t < 242) { s.y = 290; }
  else if (t < 258) { s.y = 1480; s.size = 104; if (txt.startsWith('Be elsewhere')) s.mode = 'scatter'; }
  else if (txt.startsWith('Seriously')) { s.y = 1260; s.size = 118; }
  else { s.y = 1240; s.size = 156; s.final = true; }
  if (txt === 'go home.' && t < 40) s.outTOverride = 41.5;
  if (s.final) s.outTOverride = 287;
  return s;
}
function layoutLine(ln) {
  if (ln.layout) return ln.layout;
  T.font = `italic 500 ${ln.size}px Corm`;
  const maxW = 900;
  const rows = [[]]; let wsum = 0; const space = T.measureText(' ').width;
  ln.words.forEach(w => { const ww = T.measureText(w.text).width; if (wsum + ww > maxW && rows[rows.length - 1].length) { rows.push([]); wsum = 0; } rows[rows.length - 1].push(w); wsum += ww + space; });
  const chars = [];
  rows.forEach((row, ri) => {
    const str = row.map(w => w.text).join(' ');
    const total = T.measureText(str).width;
    let x = ln.x - total / 2; const y = ln.y + ri * ln.size * 1.08;
    row.forEach((w, wi) => {
      for (let k = 0; k < w.text.length; k++) {
        const ch = w.text[k];
        const cw = T.measureText(ch).width;
        // keep kerning roughly: advance by prefix widths
        const pre = T.measureText(w.text.slice(0, k)).width;
        chars.push({ ch, x: x + pre + cw / 2, y, t0: w.start + k * .035, wEnd: w.end, idx: chars.length, wi });
      }
      x += T.measureText(w.text).width + space;
    });
  });
  ln.layout = chars;
  return chars;
}
function drawText(t) {
  T.clearRect(0, 0, W, H);
  T.setTransform(SC, 0, 0, SC, 0, 0);
  let warp = 0;
  for (const ln of LINES) {
    const outT = ln.outTOverride || ln.outT;
    if (t < ln.inT - .5 || t > outT + 2.5) continue;
    if (CUT && (ln.start < CUT.lines[0] || ln.start > CUT.lines[1])) continue; // a teaser shot shows only its own lines
    const chars = layoutLine(ln);
    T.font = `italic 500 ${ln.size}px Corm`;
    T.textAlign = 'center'; T.textBaseline = 'alphabetic';
    const ex = clamp((t - (outT - .5)) / 1.5); // exit progress
    warp = Math.max(warp, ex * .8);
    chars.forEach((c, i) => {
      const ap = clamp((t - c.t0 + .45) / 1.1);
      if (ap <= 0) return;
      const ae = easeOut(ap);
      warp = Math.max(warp, (1 - ae) * .9);
      const r = hash1(i * 31 + ln.start * 100);
      let x = c.x, y = c.y;
      // rise in from below like something surfacing; buoyant bob
      y += (1 - ae) * 34 + Math.sin(t * 1.1 + i * .45 + r * 3) * 3.5;
      x += Math.sin(t * .8 + i * .3) * 1.6;
      let rot = (1 - ae) * (r - .5) * .5 + Math.sin(t * .7 + i) * .02;
      let sc = 1, alpha = ae;
      if (ln.mode === 'inhale') { const b = ease((t - 107) / 3.5); x = ln.x + (c.x - ln.x) * (1 + b * .28); sc = 1 + b * .1; }
      if (ln.mode === 'exhale') { const b = ease((t - 111.2) / 3.5); x = ln.x + (c.x - ln.x) * (1.28 - b * .3); sc = 1.1 - b * .12; }
      if (ex > 0) {
        const e = clamp(ex * 1.3 - r * .3);
        y -= e * (40 + 70 * r); x += (r - .5) * 60 * e;
        rot += (r - .5) * e * .8; alpha *= 1 - e;
        if (ln.mode === 'scatter') { x += (r - .5) * 500 * e; y -= 140 * e * hash1(i + 5); }
        // letters dissolve into bubbles
        for (let k = 0; k < 2; k++) {
          const bp = clamp(e * 1.4 - k * .25); if (bp <= 0 || bp >= 1) continue;
          T.save(); T.globalAlpha = .55 * Math.sin(bp * PI); T.strokeStyle = 'rgb(210,240,255)'; T.lineWidth = 1.4;
          T.beginPath(); T.arc(c.x + (hash1(i * 7 + k) - .5) * 30 + Math.sin(bp * 8 + i) * 6, c.y - ln.size * .35 - bp * (90 + 80 * hash1(i + k)), 2 + 5 * hash1(i * 3 + k), 0, TAU); T.stroke(); T.restore();
        }
      }
      if (alpha <= .002) return;
      T.save(); T.translate(x, y); T.rotate(rot); T.scale(sc, sc);
      T.globalAlpha = alpha;
      const g = T.createLinearGradient(0, -ln.size * .75, 0, ln.size * .1);
      g.addColorStop(0, 'rgb(250,252,240)'); g.addColorStop(1, 'rgb(175,232,240)');
      T.fillStyle = g; T.fillText(c.ch, 0, 0);
      T.restore();
    });
  }
  T.setTransform(1, 0, 0, 1, 0, 0);
  return warp;
}

// a teaser's title card: the title blooms in letter by letter like a lyric surfacing, a small line under it.
// c = {e: seconds since it began, y, title, sub}
function drawCard(c) {
  T.setTransform(SC, 0, 0, SC, 0, 0); T.textAlign = 'center'; T.textBaseline = 'alphabetic';
  const rows = [[c.title, 128, 600, 0], [c.sub || '', 50, 500, .6]];
  const titleRows = rowsCount(c.title);
  rows.forEach(([txt, size, wt, delay], ri) => {
    if (!txt) return;
    T.font = `italic ${wt} ${size}px Corm`;
    const words = txt.split(' '), lines = [[]]; let w = 0;
    words.forEach(x => { const ww = T.measureText(x + ' ').width; if (w + ww > 920 && w > 0) { lines.push([]); w = 0; } lines[lines.length - 1].push(x); w += ww; });
    const y0 = c.y + (ri ? 92 + (titleRows - 1) * 128 * 1.02 : 0);
    lines.forEach((ws, li) => {
      const s = ws.join(' '), full = T.measureText(s).width; let x = 540 - full / 2;
      [...s].forEach((ch, i) => {
        const cw = T.measureText(ch).width, r = hash1(i * 13 + ri * 7 + li * 3);
        const ap = clamp((c.e - delay - (i + li * 6) * (ri ? .025 : .045) - r * .15) / (ri ? .8 : 1.1)), ae = easeOut(ap);
        if (ap > 0) {
          T.save(); T.translate(x + cw / 2, y0 + li * size * 1.02 + (1 - ae) * 40 + Math.sin(c.e * 1.1 + i * .45) * 3);
          T.rotate((1 - ae) * (r - .5) * .5); T.globalAlpha = ae * (ri ? .85 : 1);
          const g = T.createLinearGradient(0, -size * .75, 0, size * .1);
          g.addColorStop(0, ri ? 'rgb(255,236,200)' : 'rgb(255,248,228)'); g.addColorStop(1, ri ? 'rgb(255,196,140)' : 'rgb(255,214,160)');
          T.shadowColor = 'rgba(255,190,120,.55)'; T.shadowBlur = 26 * ae;
          T.fillStyle = g; T.fillText(ch, 0, 0); T.restore();
        }
        x += cw;
      });
    });
  });
  T.setTransform(1, 0, 0, 1, 0, 0);
}
function rowsCount(txt) { T.font = `italic 600 128px Corm`; let n = 1, w = 0; txt.split(' ').forEach(x => { const ww = T.measureText(x + ' ').width; if (w + ww > 920 && w > 0) { n++; w = 0; } w += ww; }); return n; }

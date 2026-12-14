// ---------- environment (portrait design space 1080 x 1920) ----------
function marineSnow(t, a = 1, n = 140, seed = 1, size = 1, speed = 1) {
  if (a <= .003) return;
  push(0, 0, 0, 1, a);
  for (let i = 0; i < n; i++) {
    const r1 = hash1(i * 3 + seed), r2 = hash1(i * 7 + seed + 1), r3 = hash1(i * 11 + seed + 2);
    const depth = .3 + r3 * .7;
    const x = ((r1 * 1400 + t * (6 + 8 * r2) * depth * speed + fn1(t * .1 + i, i) * 60) % 1400 + 1400) % 1400 - 160;
    const y = ((r2 * 2240 + t * (10 + 14 * r3) * depth * speed) % 2240 + 2240) % 2240 - 160;
    const tw = .5 + .5 * Math.sin(t * (.5 + r1) + i);
    glow(x, y, (2.2 + 4 * r3) * depth * size, r1 > .85 ? AQUA : r1 < .06 ? WARM : PALE, (.25 + .35 * tw) * depth);
  }
  pop();
}
// big soft motes for the near layer (they blur into bokeh discs)
function bokeh(t, a = 1, n = 22, seed = 3) {
  if (a <= .003) return;
  for (let i = 0; i < n; i++) {
    const r1 = hash1(i * 5 + seed), r2 = hash1(i * 9 + seed), r3 = hash1(i * 13 + seed);
    const x = ((r1 * 1500 + t * (4 + 10 * r2) * (i % 2 ? 1 : -1)) % 1500 + 1500) % 1500 - 210;
    const y = ((r2 * 2400 - t * (6 + 12 * r3)) % 2400 + 2400) % 2400 - 240;
    const col = r3 > .8 ? WARM : r3 > .5 ? CYAN : r3 > .3 ? VIOLET : AQUA;
    edot(x, y, 8 + 22 * r3, col, a * (.12 + .18 * (.5 + .5 * Math.sin(t * (.3 + r1) + i))));
  }
}
function riseBubbles(t, a = 1, n = 24, seed = 5, xr = [0, 1080]) {
  if (a <= .003) return;
  for (let i = 0; i < n; i++) {
    const r1 = hash1(i * 5 + seed), r2 = hash1(i * 9 + seed), sp = 50 + r2 * 70;
    const ph = ((t * sp / 2100 + r1) % 1);
    const x = lerp(xr[0], xr[1], hash1(i * 13 + seed)) + Math.sin(t * 1.5 + i) * 12;
    bubble(x, 2000 - ph * 2150, 3 + r2 * 9, a * Math.sin(ph * PI) * .9);
  }
}
function reef(t, a, base = 1760, seed = 3, col = '#0c1a33', shift = 0, polyps = 0, polypDim = 1) {
  if (a <= .003) return;
  push(0, 0, 0, 1, a);
  const pts = [[-80, 2100]];
  for (let x = -80; x <= 1160; x += 30) pts.push([x, base + fn1((x + shift) * .003, seed) * 90 + fn1((x + shift) * .012, seed + 4) * 25]);
  pts.push([1160, 2100]);
  const rp = polyPath(pts);
  wash(rp, col, 1, 3, null);
  skin(rp, [-80, base - 120, 1160, 2100], { t, seed, stip: 160, dotR: 5, stipCol: 'rgba(160,200,255,1)', dots: 18, dotR: 3, dotCol: AQUA, rings: 6, ringR: 9, ringCol: 'rgb(150,200,240)', hue: 180 });
  const R = rng(seed * 77);
  for (let k = 0; k < 6; k++) {
    const fx = ((R() * 1500 - shift * .9) % 1500 + 1500) % 1500 - 200, fy = base + fn1((fx + shift) * .003, seed) * 90 + 10;
    const br = (x, y, an, len, d) => {
      if (d > 5 || len < 6) return;
      const x2 = x + Math.cos(an) * len, y2 = y + Math.sin(an) * len;
      lline([[x, y], [x2, y2]], col, 1, Math.max(1, 8 - d * 1.3));
      const sw = Math.sin(t * .6 + k + d) * .06;
      br(x2, y2, an - .35 + sw, len * .75, d + 1); br(x2, y2, an + .35 + sw, len * .72, d + 1);
      if (d >= 4 && polyps > .01) edot(x2, y2, 3.5, hsl2rgb(170 + k * 30 + d * 10, 90, 72), polyps * polypDim * (.5 + .5 * Math.sin(t * 1.4 + x2)));
    };
    br(fx, fy, -PI / 2 + (R() - .5) * .3, 70 + R() * 70, 0);
  }
  pop();
}
function kelp(t, a, xs, col = '#0d2a2a', h = 1100, sway = 1, base = 1980) {
  if (a <= .003) return;
  push(0, 0, 0, 1, a);
  xs.forEach((x0, i) => {
    const pts = []; const n = 28;
    for (let k = 0; k <= n; k++) { const v = k / n; pts.push([x0 + Math.sin(t * .5 + i * 1.7 - v * 2.5) * 60 * v * sway + fn1(t * .2 + i, i) * 34 * v, base - v * h * (.8 + .4 * hash1(i))]); }
    for (let k = 0; k < n; k++) lline([pts[k], pts[k + 1]], col, .95, 18 * (1 - k / n) + 3);
    for (let k = 3; k < n; k += 3) {
      const p = pts[k], sd = k % 2 ? 1 : -1;
      const lf = smoothPath([[p[0], p[1]], [p[0] + sd * 46, p[1] - 34 + Math.sin(t + k) * 9], [p[0] + sd * 92, p[1] - 12 + Math.sin(t * 1.2 + k) * 13], [p[0] + sd * 40, p[1] + 5]], true);
      wash(lf, col, .9, 2);
      edot(p[0] + sd * 70, p[1] - 14 + Math.sin(t * 1.2 + k) * 10, 3, AQUA, .25);
    }
  });
  pop();
}
function ripples(cx, cy, t, t0, a = 1, col = [200, 235, 255]) {
  for (let k = 0; k < 4; k++) {
    const age = t - t0 - k * .9; if (age < 0 || age > 6) continue;
    const r = 40 + age * 110, fa = (1 - age / 6) * a;
    const pts = []; for (let i = 0; i <= 64; i++) { const an = i / 64 * TAU; pts.push([cx + Math.cos(an) * r * 1.3, cy + Math.sin(an) * r * .6]); }
    eline(pts, col, .25 * fa, 2);
  }
}
function songRibbon(t, a, y0, seed, col = [170, 230, 255], x0 = -100, x1 = 1180, amp = 120) {
  if (a <= .003) return;
  const pts = [];
  for (let i = 0; i <= 100; i++) { const u = i / 100; const x = lerp(x0, x1, u); pts.push([x, y0 + Math.sin(u * 6 + t * .6 + seed) * amp * Math.sin(u * PI) + fn1(u * 3 + t * .15, seed) * 60]); }
  eline(pts, col, .35 * a, 2.4);
  for (let k = 0; k < 4; k++) {
    const u = ((k / 4 + t * .02 + seed * .13) % 1); const i = Math.floor(u * 100); const p = pts[i];
    eline(spiralPts(p[0], p[1] - 30, 28, 1.8, k % 2 ? 1 : -1, t * .4 + k), col, .35 * a * Math.sin(u * PI), 1.6);
  }
}
function current(t, a, y0, y1, seed = 0) { // flowing streaks: the sea carrying things away
  if (a <= .003) return;
  for (let k = 0; k < 14; k++) {
    const y = lerp(y0, y1, hash1(k + seed)), ph = ((t * .5 + hash1(k * 3 + seed)) % 1), pts = [];
    for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([-200 + (ph * 1.8 - .4 + u * .5) * 1500, y + Math.sin(u * 5 + t + k) * 18]); }
    eline(pts, [190, 235, 255], .3 * a * Math.sin(ph * PI), 2);
  }
}

// ---------- the timeline ----------
// line times: 4 end-of-journey, 12 memories, 25 and now, 32 go home, 43.7 humpback, 48 migration, 54.5 belongings,
// 57.3 companions, 61 coat, 65.9 ocean vast, 71 closing, 82 release, 87 nothing more, 93 free, 97.5 in fact,
// 99.8 encourage, 107 breathe in, 111 out, 115 exit, 122 story, 128.6 conversation, 135 natural, 139 somewhere
// else, 145 bed, 148 fridge, 152 houseplants, 156.5 habitat, 165.5 cleaners, 169.7 dream, 176.9 by leaving,
// 183-197 whale solo, 198 drink, 202.8 conversation, 208.4 chairs, 213.5 unless, 221 universe, 227.5 trust,
// 232 keys, 243 go forth, 247 be well, 251.6 elsewhere, 260 seriously, 266.8 go home
function drawScenes(t) {
  const cosm = env(t, 216, 260, 6, 5);
  onLayer('far', () => farLife(t, cosm));
  marineSnow(t, 1 - .6 * cosm, 110, 1);
  ambientLife(t, cosm);

  // ===== 0-46 : arrival in the deep; memories; the firefly squid build a house =====
  {
    const a = env(t, -1, 46, 1, 4);
    if (a > 0) {
      onLayer('far', () => {
        // the house above, very far up, one window lit: it has been waiting all along
        surfaceHouse({ x: 540, y: 120, s: 46, t, a: a * env(t, 2, 44, 6, 4), wins: [.6, 1, .3, .8], porch: 1, doorLight: .4 });
        whale({ x: lerp(1300, -300, t / 46), y: lerp(1300, 700, t / 46), len: 620, t, dir: 1, a: a * .6, ph: 0, spot: .6, tilt: .3 });
        reef(t, a, 1720, 41, '#0a1428', t * 4, .5);
      });
      homeLight(540, 100, 30, .28 * a * env(t, 2, 44, 6, 4));
      reef(t, a, 1800, 3, '#071226', t * 6, .7, 1);
      // a painted ocean sunfish rises past, enormous and calm
      mola({ x: 420 + Math.sin(t * .1) * 120, y: lerp(2300, -500, t / 42), s: 360, t, a: a * env(t, 1, 34, 4, 4) * .92, dir: -1 });
      // the disco ball was a radiolarian
      discoJelly({ x: 790, y: 560 + Math.sin(t * .3) * 24, r: 120, t, a: a * env(t, 2.5, 29, 3, 3), seed: 1, on: 1 - ease((t - 25.4) / 2.5) });
      nautilus({ x: lerp(-250, 1300, (t - 6) / 34), y: 1360 + Math.sin(t * .4) * 40, s: 150, t, a: a * env(t, 6, 40, 2, 2), dir: -1, seed: 2, rot: .3 });
      // memory bubbles rise through the dark; at "And now..." they gently pop
      const ma = env(t, 11, 31, 2, 2.5);
      const glyphs = [GLYPHS.lights, GLYPHS.glass, GLYPHS.note, GLYPHS.heart, GLYPHS.star, GLYPHS.moon, GLYPHS.lights, GLYPHS.note, GLYPHS.glass, GLYPHS.heart, GLYPHS.star, GLYPHS.house];
      for (let i = 0; i < glyphs.length; i++) {
        const t0 = 10.5 + i * 1.2, age = t - t0; if (age < 0) continue;
        const pop = t > 25.5 + i * .22 ? clamp((t - (25.5 + i * .22)) / .6) : 0;
        const r = (40 + 34 * hash1(i)) * (1 + pop * .5);
        const x = 140 + hash1(i * 5) * 800 + Math.sin(age * .5 + i) * 40;
        const y = 1900 - age * (62 + 26 * hash1(i + 2));
        bubble(x, y, r, ma * (1 - pop) * clamp(age / 1.2), glyphs[i], t);
      }
      // firefly squid build a house at "go home." (windows lit warm), then stream up toward the real one
      swarm(t, env(t, 6, 47, 4, 5), [[0, null], [31.6, 'house', 540, 920, 300], [39, null]], 220, 3, tt => [540 + Math.sin(tt * .1) * 200, lerp(980, -500, ease((tt - 39) / 7))]);
      homeLight(540, 920, 120, .45 * env(t, 32.6, 39.5, 1, 1.5));
      for (let i = 0; i < 5; i++) seaAngel(180 + i * 180 + Math.sin(t * .4 + i) * 60, 1700 - ((t * 26 + i * 260) % 1500), 30, t, a * env(t, 4, 40, 3, 4) * .9, i);
    }
  }
  // ===== 40-68 : the humpback carrying its town; migration; belongings; companions; the coat =====
  {
    const a = env(t, 39, 68, 3, 3);
    if (a > 0) {
      onLayer('far', () => {
        const ma = env(t, 44, 66, 3, 4);
        for (let i = 0; i < 7; i++) {
          const u = (t - 43 - i * 1.6) / 22, wx = lerp(1300, -300, u), wy = lerp(200, 1500, u) + i * 40;
          whale({ x: wx, y: wy, len: 260 - i * 18, t: t + i, dir: 1, a: ma * .7, ph: i, spot: .6, tilt: -.5 });
          edot(wx - 40, wy - 40, 6, WARM, ma); glow(wx - 40, wy - 40, 40, WARM, ma * .4);
        }
        reef(t, a, 1700, 43, '#0b1a30', t * 6, .4);
      });
      reef(t, a, 1840, 7, '#0a1c34', t * 10, .6);
      const wa = env(t, 40.5, 62.5, 3, 4), u = (t - 40.5) / 22;
      const wo = { x: lerp(1500, -700, easeIO(u * .9 + .05)), y: lerp(1850, 250, easeIO(u * .9 + .05)) + Math.sin(t * .25) * 30, len: 1600, t, dir: 1, a: wa, ph: 1, tilt: .5 + Math.sin(t * .2) * .04 };
      whale(wo); whaleTown(wo);
      // gather your belongings: the hermit crab stacks its life on its shell
      { const hw = ease((t - 51.5) / 3), ho = ease((t - 63.5) / 4); hermitHouse({ x: lerp(-300, 330, hw) + ho * 1000, y: 1540, s: 210, t, a: env(t, 51.5, 67, 1, 2), dir: -1, walk: Math.max(1 - ease((t - 54) / .6), ho), items: (t - 54.3) / 1.0 }); }
      // locate your companions: seahorses find each other; a lantern school converges
      const sa = env(t, 56, 62.3, 1.5, 1.3), meet = ease((t - 57.3) / 3);
      seahorse({ x: lerp(220, 440, meet), y: 680 + Math.sin(t) * 12, s: 120, t, a: sa, hue: 45, dir: 1, curl: 1 - meet * .4 });
      seahorse({ x: lerp(860, 640, meet), y: 690 + Math.sin(t + 1) * 12, s: 112, t, a: sa, hue: 175, dir: -1, curl: 1 - meet * .4 });
      school({ cx: tt => lerp(1200, 540, ease((tt - 56) / 6)), cy: tt => 460 + Math.sin(tt * .4) * 30, n: 26, t, seed: 9, spread: lerp(400, 150, meet), a: sa * .9, len: 30 });
      // find your coat: the coat swims in like a ray, then the octopus actually puts it on
      const ca = env(t, 58.5, 68, 1, 2), cu = ease((t - 59.2) / 3.4);
      const ox = 520, oy = 1260, on = ease((t - 62.4) / .9), stroll = ease((t - 64.6) / 3.5);
      if (on < 1) {
        octopus({ x: ox, y: oy + 50, s: 140, t, a: ca * (1 - on), hue: 335, reach: env(t, 60, 63, .8, .8), look: -1 + cu * 2 });
        coat({ x: lerp(-200, ox, cu) + (1 - cu) * Math.sin(t * 1.3) * 80, y: lerp(820, oy - 10, cu) + (1 - cu) * Math.sin(t * .9) * 50 + on * 80, s: lerp(110, 90, cu) * (1 - on * .3), t, a: ca * (1 - on), flap: 1 - cu * .9, rot: (1 - cu) * (-.3 + Math.sin(t) * .2) });
      }
      if (on > 0) octoDressed({ x: ox + stroll * 560, y: oy + 50 - Math.abs(Math.sin(t * 3)) * 16 * stroll - stroll * 120, s: 140, t, a: ca * on, hue: 335, sleeve: ease((t - 62.4) / 1.4), buttons: (t - 63.2) / .35, hat: ease((t - 63.9) / .6), walk: stroll, look: stroll > 0 ? 1 : -.5, tip: env(t, 64.3, 65.6, .3, .4) });
    }
  }
  // ===== 64-84 : the ocean is vast; this establishment is closing =====
  {
    const a = env(t, 63, 84, 3, 3);
    if (a > 0) {
      const close = ease((t - 71) / 7);
      onLayer('far', () => {
        // vastness: a siphonophore as long as the whole sea, and a whale the size of a mountain
        const va = env(t, 64, 80, 3, 4);
        siphonophore({ pts: v => [200 + Math.sin(v * 6 + t * .2) * 220 + v * 500, -200 + v * 2400 + Math.sin(v * 9 - t * .3) * 40], t, a: va, hue: 190, seed: 4 });
        whale({ x: lerp(1600, -500, (t - 63) / 24), y: 1100, len: 1900, t: t * .6, dir: 1, a: va * .5, ph: 2, spot: .4, tilt: .08 });
      });
      reef(t, a, 1800, 11, '#0b1a30', t * 4, 1, 1 - close * .85);
      whale({ x: lerp(-200, 1300, (t - 63) / 22), y: 1000, len: 200, t, dir: -1, a: a * .55, ph: 2, spot: .7 });
      // the reef bar: lamps go out one by one and float away, anemones retract, the clam closes
      for (let i = 0; i < 4; i++) {
        const off = ease((t - 72 - i * 1.1) / 2.2), up = Math.max(0, t - 74 - i * 1.1), lx = 180 + i * 240 + Math.sin(up * .8 + i) * 30 * Math.min(1, up), ly = 520 + (i % 2) * 110 - up * up * 10;
        lline([[lx - Math.sin(t * .5 + i) * 4, ly - 700], [lx, ly - 46]], '#8aa', .35 * a * (1 - clamp(up)), 1.4);
        jelly({ x: lx + Math.sin(t * .5 + i) * 14, y: ly, r: 46, t: t * .6, hue: 30 + i * 12, a, seed: i, tent: .35, arms: 0, bright: .25 + .9 * (1 - off * .8) });
        if (off < .8) homeLight(lx, ly, 50, .12 * (1 - off) * a);
      }
      for (let i = 0; i < 3; i++) radiolarian({ x: 250 + i * 300, y: 1150 + Math.sin(t * .3 + i) * 50 + (i % 2) * 120, r: 50 + i * 10, t, a: a * .75, hue: 170 + i * 40, sides: 5 + i, seed: i + 3 });
      nudibranch({ x: 160 + (t - 64) * 9, y: 1790, s: 80, t, a, hue: 290, seed: 2 });
      clam({ x: 790, y: 1720, s: 170, t, a, open: 1 - close });
      for (let i = 0; i < 5; i++) anemone({ x: 90 + i * 120 + (i % 2) * 30, y: 1820 - (i % 3) * 18, s: 110 + (i % 3) * 22, t, a, retract: ease((t - 71.5 - i * .6) / 3), hue: 280 + i * 18 });
      comb(t, a * env(t, 64, 82, 3, 3), 820, 1240);
      pyrosome({ x: 300, y: 860 - (t - 64) * 5, len: 380, ang: -1.2, t, a: a * env(t, 64, 82, 3, 3), hue: 170, seed: 2 });
    }
  }
  // ===== 80-106 : release attachment; nothing more; free to leave =====
  {
    const a = env(t, 79.5, 106, 3, 3);
    if (a > 0) {
      onLayer('far', () => { reef(t, a, 1720, 47, '#0d1a36', t * 3, .4); for (let i = 0; i < 3; i++) pyrosome({ x: 200 + i * 340, y: lerp(1800, 200, ((t - 78) * .03 + i * .3) % 1), len: 300, ang: -PI / 2 + .3 * (i - 1), t, a: a * .9, hue: 160 + i * 30, seed: i }); });
      reef(t, a, 1880, 13, '#0b1834', t * 5, .3);
      const rock = smoothPath([[300, 1960], [370, 1810], [540, 1770], [710, 1810], [780, 1960]], true);
      wash(rock, '#1c2848', a, 3, '#0a1024', 3);
      skin(rock, [300, 1770, 780, 1960], { t, seed: 9, stip: 80, dotR: 4, stipCol: 'rgb(140,170,220)', rings: 4, ringR: 10, ringCol: 'rgb(170,200,240)', dots: 6, dotR: 3, dotCol: AQUA });
      // jellies tethered like balloons; the strings let go one by one
      for (let i = 0; i < 4; i++) {
        const rel = ease((t - 82.6 - i * .55) / .8), fly = Math.max(0, t - 83 - i * .55);
        const jx = 220 + i * 210 + Math.sin(t * .4 + i) * 30 + fly * (i - 1.5) * 6, jy = 1420 - (i % 2) * 120 - fly * (40 + i * 8) - fly * fly * .8;
        if (rel < 1) { const ex = lerp(jx, 540, rel), ey = lerp(jy + 60, 1780, rel); lline([[540 + (i - 1.5) * 30, 1780], [lerp(540, jx, .5) + Math.sin(t * 1.2 + i) * 20, (ey + 1780) / 2], [ex, ey]], '#7aa8a0', .6 * a * (1 - rel * .9), 2); }
        jelly({ x: jx, y: jy, r: 55 + i * 9, t, hue: 260 + i * 25, a: a * .9, seed: 10 + i, tilt: Math.sin(t * .2 + i) * .2 });
      }
      // the sea star lets go of its rock, arm by arm, and rises all the way up to become a star
      const lift = [0, 1, 2, 3, 4].map(i => ease((t - 82.2 - i * .45) / 1.2));
      const fly = Math.max(0, t - 85);
      const sx0 = 540 + Math.sin(fly * .45) * 120, sy0 = 1760 - fly * 70 - fly * fly * 1.2, st = ease((fly - 6) / 6);
      seastar({ x: sx0, y: sy0, s: 100 * (1 - st * .6), t, a: a * (1 - st * .7), rot: fly * .25, lift, hue: 22 });
      if (st > 0) { glow(sx0, sy0, 180 * st, [255, 240, 200], .5 * st * a); for (let k = 0; k < 5; k++) { const an = -PI / 2 + k * TAU / 5 + fly * .25; eline([[sx0, sy0], [sx0 + Math.cos(an) * 90 * st, sy0 + Math.sin(an) * 90 * st]], [255, 245, 220], .7 * st * a, 2.4); } }
      { const pu = env(t, 87.3, 93.2, .5, 1.2), off = Math.max(0, t - 97.8); puffer({ x: 790 + off * 30 + Math.sin(t * .7) * 20, y: 720 - off * off * 6 + Math.sin(t * .9) * 16, s: 120, t, a: a * env(t, 85, 106, 1.5, 2), dir: 1, puff: pu, look: Math.sin(t * .8), seed: 2 }); for (let i = 0; i < 16; i++) { const q = ((t - 87.3) * .25 + hash1(i)) % 1; if (t < 87.3) break; edot(790 + (hash1(i + 3) - .5) * 300 * q, 720 + q * 380, 3, [PINK, GOLD, AQUA][i % 3], a * .7 * pu * (1 - q)); } }
      cloakSquid({ x: 200, y: 900 - Math.max(0, t - 84) * 12, s: 100, t, a: a * env(t, 82, 106, 2, 3), seed: 1 });
      nudibranch({ x: 840 + Math.sin(t * .3) * 60, y: 1300 - Math.max(0, t - 88) * 30, s: 80, t, a: a * env(t, 84, 106, 2, 3), hue: 30, seed: 6, crawl: .4 });
      // free to leave: a dumbo octopus flaps happily up and away
      dumbo({ x: lerp(260, 780, ease((t - 92) / 13)), y: lerp(1700, 250, ease((t - 92) / 13)), s: 150, t, a: a * env(t, 91.5, 106, 1.5, 2), hue: 18, seed: 1, tilt: .2 });
      const fa = env(t, 91, 107, 2.5, 3);
      for (let i = 0; i < 3; i++) { const u = (t - 91.5 - i * 1.4) / 15; manta({ x: lerp(-300, 1350, u) + i * 60, y: lerp(1650, 0, u) + i * 160, s: 170 - i * 35, t, a: fa, ang: -.9, seed: i * 3 }); }
      school({ cx: tt => lerp(-200, 1300, ease((tt - 97) / 9)), cy: tt => lerp(1500, 300, ease((tt - 97) / 9)) + Math.sin(tt * .6) * 60, n: 36, t, seed: 51, spread: 240, a: env(t, 96.5, 106, 1, 2), len: 30, light: [255, 220, 150] });
    }
  }
  // ===== 104-122 : breathe in / breathe out / move toward the exit =====
  {
    const a = env(t, 104, 122, 3, 3);
    if (a > 0) {
      const br = ease((t - 106.8) / 3.5) * (1 - ease((t - 110.8) / 3.8));
      ripples(540, 900, t, 106.6, a); ripples(540, 900, t, 110.8, a * .8, [220, 200, 255]);
      onLayer('far', () => { for (let i = 0; i < 6; i++) jelly({ x: 100 + i * 180, y: 500 + (i % 3) * 400 - br * 40, r: 50 + br * 20, t: t * .4, hue: 230 + i * 20, a: a * .7, seed: 30 + i, bright: .5 + br * .4 }); });
      jelly({ x: 540, y: 860 - br * 40, r: 230 + br * 190, t: t * .35, hue: 250 - br * 40, a: a * env(t, 104, 116, 3, 2.5), seed: 3, tent: .8 + br * .3, bright: .5 + br * .3 });
      // the way out, lit for you: plankton path and lamp posts winding up to a door
      const ea = env(t, 113.5, 123, 2, 2), P = u => [540 + Math.sin(u * 7) * 260 * (1 - u), lerp(1900, 760, u)];
      for (let i = 0; i < 40; i++) { const u = i / 39, p = P(u); glow(p[0], p[1] + Math.sin(u * 9 + t * .7) * 16, (8 + 5 * Math.sin(t * 2 - i * .5)) * (1 - u * .6), GOLD, ea * (.5 + .5 * Math.sin(t * 1.6 - i * .45))); }
      [.1, .28, .45, .6, .73].forEach((u, k) => { const p = P(u), sd = k % 2 ? 1 : -1; lampPost(p[0] + sd * 110 * (1 - u), p[1] + 30, 170 * (1 - u * .75), t, ea, ease((t - 114 - k * .5) / .6), k); });
      door({ x: 540, y: 760, s: 170, t, a: ea, open: ease((t - 115.5) / 3), light: 1 });
      homeLight(540, 620, 90, .5 * ea * (.3 + .7 * ease((t - 115.5) / 3)));
    }
  }
  // ===== 120-143 : one more story; one more conversation; have them somewhere else — the parlour inside a whale =====
  {
    const a = env(t, 119.5, 143, 3, 3);
    if (a > 0) {
      const away = ease((t - 138.6) / 3.5), fire = 1 - .75 * ease((t - 139.5) / 3);
      onLayer('far', () => { kelp(t, a, [60, 300, 800, 1020], '#123040', 1500); });
      parlour(t, a, { fire, chand: 1 - .6 * away });
      homeLight(540, 1760, 200, .5 * a * fire);
      homeLight(540, 800, 140, .25 * a * (1 - .6 * away));
      // the sofa, with the bunny nudibranchs having tea and one more story
      push(240, 1860, 0, 1.45, a, 1); armchair({ x: 0, y: 0, s: 190, t, a: 1 }); pop();
      push(away * 1300, -away * 60, 0, 1, 1);
      for (let i = 0; i < 3; i++) bunnyNudi({ x: 140 + i * 100, y: 1768 - (i % 2) * 8, s: 58, t, a, dir: i === 2 ? -1 : 1, seed: i + 3, hat: i === 1 ? 1 : 0, cup: i !== 1 ? 1 : 0, look: Math.sin(t * .7 + i), hop: away * .4 });
      const tb = env(t, 122, 141, 1, 1.5);
      [[180, GLYPHS.boat], [340, GLYPHS.moon]].forEach(([bx, g], i) => bubble(bx + Math.sin(t * .6 + i) * 8, 1640 - ((t * 10 + i * 40) % 60), 28, tb * (.6 + .4 * Math.sin(t * .8 + i)), g, t));
      // the anglerfish in the armchair, reading by its own lure
      armchair({ x: 860, y: 1860, s: 200, t, a });
      angler({ x: 860, y: 1700, s: 105, t, a, dir: 1, mouth: .3 + .4 * Math.sin(t * 3.1) * env(t, 121.5, 133, .5, .5), lure: 1 });
      { push(70, 55, 0, 1, 1); const bk = smoothPath([[760, 1720], [800, 1705], [840, 1720], [840, 1760], [800, 1748], [760, 1760]], true); wash(bk, '#f4ecd8', a, 1, '#6a5a40', 1.5); lline([[800, 1705], [800, 1748]], '#6a5a40', a, 1.5); for (let k = 0; k < 4; k++) { lline([[768, 1726 + k * 7], [794, 1722 + k * 7]], '#8a7a60', .6 * a, 1); lline([[806, 1722 + k * 7], [832, 1726 + k * 7]], '#8a7a60', .6 * a, 1); } glow(800, 1730, 60, WARM, .3 * a); pop(); }
      // one more conversation: a gulper eel arrives through the room, all mouth, ready to talk
      gulper({ x: lerp(1400, 640, ease((t - 128.3) / 4)) - Math.max(0, t - 134) * 20, y: 1240 + Math.sin(t * .6) * 30, s: 150, t, a: env(t, 128.2, 143, 1, 2), dir: -1, gape: .5 + .5 * Math.sin(t * 2.3), seed: 1 });
      // a book swims off the shelf like a fish
      { const u = clamp((t - 124) / 9), bx = lerp(200, 700, u) + Math.sin(u * 9) * 40, by = lerp(1140, 980, u) + Math.sin(u * 13) * 30, fl = Math.sin(t * 7) * .6; if (u > 0 && u < 1) { push(bx, by, Math.sin(u * 6) * .2, 1, a * Math.sin(u * PI)); for (const sd of [-1, 1]) wash(polyPath([[0, -20], [sd * 28, -20 + fl * sd * 0 - fl * 8], [sd * 28, 18 - fl * 8], [0, 18]]), sd > 0 ? '#3a5a8a' : '#2a4a7a', 1, 1, '#101828', 1.5); lline([[0, -20], [0, 18]], '#e8c070', 1, 2); edot(14, -4, 2.4, GOLD, .7); pop(); } }
      pop();
      const gl = [GLYPHS.boat, GLYPHS.moon, GLYPHS.star, GLYPHS.wave, GLYPHS.heart, GLYPHS.boat, GLYPHS.note, GLYPHS.star, GLYPHS.moon, GLYPHS.wave];
      for (let i = 0; i < gl.length; i++) {
        const t0 = 122 + i * 1.35, age = t - t0; if (age < 0) continue;
        const bx = 700 + Math.sin(age * .7 + i) * 50 + away * (1300 + i * 60) * (1 + age * .05);
        const by = 1500 - age * 55 - (i % 3) * 30;
        bubble(bx, by, 30 + 14 * hash1(i + 3) + Math.min(age, 3) * 5, clamp(age) * (1 - clamp((age - 12) / 3)), gl[i], t);
      }
      current(t, env(t, 138, 143.5, 1, 1.5) * a, 900, 1850, 3);
    }
  }
  // ===== 142-163 : the house in the deep: bed, refrigerator, houseplants, natural habitat =====
  {
    const a = env(t, 141.5, 164, 2.5, 2.5);
    if (a > 0) {
      const rb = .35 + .65 * ease((t - 144.6) / .8), rk = .3 + .7 * ease((t - 147.9) / 1), rl = .3 + .7 * ease((t - 151.6) / 1);
      onLayer('far', () => {
        // a sunken neighbourhood, every window lit
        { const na = a * env(t, 141.5, 164, 3, 2); push(0, 0, 0, 1, na); for (let i = 0; i < 9; i++) { const hx = -60 + i * 150, hy = 1560 + (i % 3) * 90, hs = 1 + (i % 3) * .3; archHouse({ x: hx, by: hy, w: 90 * hs, h: (80 + 40 * hash1(i)) * hs, t, wall: WALLS[i % 7], roof: ROOFS[i % 6], roofT: ['gable', 'cone', 'mansard', 'onion', 'gable', 'dome'][i % 6], roofH: 60 * hs, cols: 2, rows: 2 + (i % 2), lit: 1, seed: 40 + i, chimney: i % 2 }); } if (na > .01) lightTower({ x: 980, by: 1600, h: 300, w: 50, t, beam: 1, lit: 1, seed: 3 }); pop(); }
        reef(t, a, 1650, 53, '#0e1a2a', 0, .3);
        for (let i = 0; i < 4; i++) glassSquid({ x: 150 + i * 260 + Math.sin(t * .2 + i) * 40, y: 700 - ((t - 140) * 14 + i * 200) % 700, s: 70, t, a: a * .9, seed: i });
      });
      dollhouse(t, a, [rb, rk, rl]);
      porthole(540, 450, 85, t, a);
      // bedroom: the quilt turns itself down, the jellyfish lamp clicks on, the slippers wait
      bed({ x: 520, y: 930, s: 220, t, a, turn: ease((t - 145.6) / 2.2) });
      floorLamp({ x: 880, y: 1015, s: 200, t, a, on: rb });
      bunnyNudi({ x: 690, y: 828 + Math.sin(t * .6) * 8, s: 50, t, a, dir: 1, seed: 9, sleep: 1, crawl: .2 });
      for (let i = 0; i < 3; i++) { const q = (t * .3 + i / 3) % 1; smallText('z', 650 - q * 30 + Math.sin(q * 6) * 10, 790 - q * 90, 18 + q * 16, 'rgba(255,245,230,1)', a * Math.sin(q * PI) * .8, [255, 230, 200]); }
      slippers({ x: 160 + ease((t - 156.5) / 4) * 120, y: 1000, s: 70, t, a, walk: env(t, 156.5, 162, .5, 1) });
      homeLight(780, 700, 120, .18 * a * rb);
      // kitchen: the refrigerator opens to you; the kettle is on
      fridge({ x: 330, y: 1265, s: 185, t, a, ajar: .15 + .85 * ease((t - 148) / 1.6) - .05 * Math.sin(t) });
      kettle({ x: 790, y: 1390, s: 110, t, a, boil: rk });
      { const bw = new Path2D(); bw.arc(690, 1350, 46, -PI * .8, -PI * .2, true); bw.closePath(); wash(bw, '#9ac8e0', .35 * a, 1, '#d8f0ff', 2); const fx = 690 + Math.sin(t * .9) * 18; fish(fx, 1352 + Math.sin(t * 1.3) * 6, Math.cos(t * .9) > 0 ? 0 : PI, 26, '#e86a3a', GOLD, a, t, 7); lline([[650, 1330], [730, 1330]], '#d8f0ff', .4 * a, 1.5); }
      wash(polyPath([[650, 1400], [940, 1400], [940, 1460], [650, 1460]]), '#2a3040', a, 1.5, '#0a0c14', 2);
      lline([[700, 1040], [700, 1110]], '#8aa', .5 * a, 2);
      jelly({ x: 700, y: 1135, r: 40, t: t * .6, hue: 40, a, seed: 5, tent: .3, arms: 0, bright: .3 + .8 * rk });
      school({ cx: tt => 640 + Math.sin(tt * .3) * 80, cy: tt => 1250 + Math.sin(tt * .5) * 30, n: 14, t, seed: 61, spread: 120, a: a * rk, len: 24, light: [255, 230, 180] });
      homeLight(560, 1260, 140, .2 * a * rk * ease((t - 148) / 1.6));
      // living room: houseplants turn to look; the armchair; a rug
      wash(smoothPath([[200, 1850], [880, 1850], [920, 1878], [160, 1878]], true), '#8a3a3a', a, 2);
      for (let i = 0; i < 3; i++) plant({ x: 210 + i * 175, y: 1820 - (i % 2) * 20, s: 130, t, a, hue: 110 + i * 25, turn: ease((t - 152 - i * .4) / 2) * (i - 1 + 1.5) - .5, seed: i, eyes: ease((t - 152.2 - i * .3) / 1) });
      armchair({ x: 840, y: 1840, s: 190, t, a });
      floorLamp({ x: 680, y: 1860, s: 150, t, a, on: rl, hue: 50 });
      homeLight(680, 1610, 110, .15 * a * rl);
      // outside: lanternfish gather at the lit windows like moths
      for (let i = 0; i < 18; i++) { const an = t * (.5 + hash1(i) * .6) + i, rr = 70 + 40 * hash1(i + 4); edot(540 + Math.cos(an) * rr * 1.3, 450 + Math.sin(an * 1.2) * rr, 3.5, i % 3 ? CYAN : WARM, a * .8); }
    }
  }
  // ===== 162-186 : the cleaners dream of home; help them, by leaving =====
  {
    const a = env(t, 161.5, 186, 3, 3);
    if (a > 0) {
      onLayer('far', () => { kelp(t, a, [120, 420, 700, 960], '#14363a', 1400); push(0, 0, 0, 1, a * .9); for (let i = 0; i < 5; i++) archHouse({ x: 100 + i * 220, by: 1600 + (i % 2) * 60, w: 80, h: 90 + 30 * hash1(i + 9), t, wall: WALLS[(i + 2) % 7], roof: ROOFS[(i + 1) % 6], roofT: ['onion', 'gable', 'cone', 'mansard', 'dome'][i], roofH: 60, cols: 2, rows: 2, lit: 1, seed: 60 + i }); pop(); });
      reef(t, a, 1840, 25, '#0c2a30', t * 3, .5);
      kelp(t, a * .7, [30, 1050], '#0f2e2c', 900);
      const sweep = 1 - env(t, 169.3, 174.5, 1, 1) * .9;
      // the sea pigs mop the seafloor; it shines behind them
      for (let i = 0; i < 3; i++) {
        const px = lerp(1250, -300, (t - 162 - i * 2.2) / 22);
        eline([[px + 60, 1790 + i * 10], [px + 520, 1795 + i * 10]], [180, 240, 255], .25 * a, 3);
        seaPig({ x: px, y: 1740 + i * 14, s: 95 - i * 10, t, a, seed: i, dir: 1, mop: 1, walk: sweep });
      }
      shrimp({ x: 330, y: 1500, s: 120, t, a, dir: 1, sweep, seed: 0 });
      shrimp({ x: 760, y: 1530, s: 110, t, a, dir: -1, sweep, seed: .4 });
      { const cg = env(t, 163, 186, 1.5, 2), turnB = ease((t - 177.2) / 1.2), back = Math.max(0, t - 180.5); congaCrabs({ x: lerp(-100, 640, ease((t - 163) / 12)) - back * 120, y: 1650, s: 60, t, a: a * cg, n: 6, dir: turnB > .5 && back > 0 ? -1 : 1, walk: 1 - env(t, 176.9, 180.5, .4, .5), confused: env(t, 176.9, 181, .4, .6) }); }
      nautilus({ x: lerp(1300, -250, (t - 162) / 20), y: 470 + Math.sin(t * .5) * 30, s: 120, t, a: a * env(t, 162, 182, 2, 2), dir: 1, seed: 5, rot: -.15 });
      wrasse({ x: 540 + Math.sin(t * .4) * 220, y: 1200 + Math.sin(t * .7) * 40, s: 140, t, a, dir: Math.cos(t * .4) > 0 ? 1 : -1 });
      // they dream of houses
      const da = env(t, 169.2, 177, 1.5, 2);
      bubble(300, 1250 - Math.sin(t) * 10, 90, da, GLYPHS.house, t); bubble(350, 1360, 24, da * .8); bubble(330, 1420, 14, da * .7);
      bubble(780, 1240 - Math.sin(t + 1) * 10, 80, da, GLYPHS.house, t); bubble(740, 1350, 20, da * .8);
      homeLight(300, 1250, 60, .2 * da);
      // the exit glows and swings open
      const xa = env(t, 175.5, 186, 2, 2.5);
      door({ x: 540, y: 820, s: 210, t, a: xa, open: ease((t - 177) / 3) });
      homeLight(540, 640, 100, .45 * xa * ease((t - 177) / 3));
    }
  }
  // ===== 183-199 : whale solo — song made visible =====
  {
    const a = env(t, 182, 200, 3, 3);
    if (a > 0) {
      const u = (t - 182) / 18;
      for (let k = 0; k < 5; k++) songRibbon(t, a * env(t, 183 + k * 1.2, 199, 3, 3), 380 + k * 300, k * 1.7, k % 2 ? [190, 220, 255] : [150, 240, 230]);
      onLayer('far', () => { for (let i = 0; i < 4; i++) whale({ x: lerp(1400, -400, u + i * .1), y: 400 + i * 380, len: 300, t: t + i, dir: 1, a: a * .55, ph: i, spot: .5, tilt: .2 }); });
      const wo2 = { x: lerp(1500, -600, u), y: lerp(1650, 350, u) + Math.sin(t * .3) * 30, len: 1450, t, dir: 1, a, ph: 3, tilt: .45 };
      whale(wo2); whaleTown(wo2);
      whale({ x: lerp(1500, -600, u) + 560, y: lerp(1650, 350, u) + 420 + Math.sin(t * .3 + 1) * 30, len: 560, t: t * 1.3, dir: 1, a, ph: 5, tilt: .45 }); // calf
      swarm(t, a * .95, [[0, null], [189.5, 'heart', 540, 800, 230], [194, null]], 170, 8, tt => [lerp(1300, -200, (tt - 182) / 18), 700]);
      school({ cx: tt => lerp(-200, 1300, (tt - 182) / 18), cy: tt => 1500 + Math.sin(tt * .5) * 50, n: 30, t, seed: 31, spread: 300, a: a * .8, len: 28, light: [180, 255, 220] });
    }
  }
  // ===== 197-219 : no drink; no new conversation; no chair-stacking (unless asked) =====
  {
    const a = env(t, 196.5, 220, 3, 2.5);
    if (a > 0) {
      reef(t, a, 1880, 29, '#0d1430', 0, .6);
      for (let i = 0; i < 4; i++) { const on = 1 - ease((t - 203 - i * 3.2) / 2.5), lx = 200 + i * 230, ly = 260 + (i % 2) * 90; lline([[lx, -100], [lx, ly - 30]], '#8aa', .35 * a, 1.4); jelly({ x: lx + Math.sin(t * .5 + i) * 10, y: ly, r: 36, t: t * .6, hue: 35 + i * 15, a, seed: i + 9, tent: .35, arms: 0, bright: .25 + .9 * on }); }
      // the ledge; the drink slides off and sinks
      const ledge = smoothPath([[-50, 760], [560, 740], [660, 770], [640, 900], [-50, 920]], true);
      push(0, 0, 0, 1, env(t, 190, 208, 1, 1.5)); wash(ledge, '#1a2244', a, 3, '#090c20', 3);
      skin(ledge, [-50, 740, 660, 920], { t, seed: 31, stip: 60, dotR: 4, stipCol: 'rgb(150,170,230)', dots: 6, dotR: 3, dotCol: AQUA }); pop();
      const slide = ease((t - 199.8) / 2.4), sink = Math.max(0, t - 202.2);
      coupe({ x: 380 + slide * 330 + sink * 20, y: 720 + sink * sink * 22 + sink * 30, s: 150, t, a: a * env(t, 197, 209, 1, 2) });
      octopus({ x: 130, y: 560, s: 100, t, a: a * env(t, 197, 206, 1, 2), reach: env(t, 197.8, 201.5, 1, 1.2), hue: 280, look: 1 });
      const ca = env(t, 202, 209, 1, 1.5), apart = ease((t - 204.6) / 3);
      fish(420 - apart * 260, 1080, apart > .3 ? PI : 0, 130, '#5a4a8a', PINK, ca, t, 1);
      fish(660 + apart * 260, 1090, apart > .3 ? 0 : PI, 130, '#3a6a6a', AQUA, ca, t, 2);
      bubble(540, 980, 44 * (1 - apart), ca * (1 - apart), GLYPHS.note, t);
      // the crab stacks stools into a tower that spirals up the sea, and freezes at "unless specifically requested"
      const sa = env(t, 207.5, 219.5, 1, 2), N = 12, n = clamp((t - 208.4) / 4.8) * N, freeze = env(t, 213.3, 219.5, .4, 1);
      for (let i = 0; i < Math.floor(n); i++) stool(700 + Math.sin(i * .8 + t * .8) * i * 7, 1820 - i * 86, 130, Math.sin(t * 1.2 + i) * .04 * i + i * .12, sa);
      const fr = n - Math.floor(n);
      if (n < N) stool(700 + (1 - fr) * 260, 1820 - Math.floor(n) * 86 - Math.sin(fr * PI) * 160, 130, (1 - fr) * .5, sa * fr);
      { const msgs = [[197.9, 'one more?'], [202.9, 'new chat?'], [208.5, 'stack chairs?'], [213.6, '...fine.']]; let k = 0; for (let i = 0; i < msgs.length; i++) if (t >= msgs[i][0]) k = i; const since = t - msgs[k][0]; cuttle({ x: 400 + Math.sin(t * .3) * 30, y: 1340 + Math.sin(t * .5) * 20, s: 200, t, a: a * env(t, 197, 218.5, 1, 2), dir: -1, text: msgs[k][1], textA: ease(since / .6) * (k === 3 ? 1 : 1 - ease((since - 4.3) / .5)), seed: 1, hue: k === 3 ? 230 : 300 }); }
      dragonfish({ x: lerp(1300, -300, (t - 199) / 16), y: 450 + Math.sin(t * .5) * 40, s: 170, t, a: env(t, 199, 216, 1, 1), dir: -1, seed: 2 });
      crab({ x: 320 - freeze * 40, y: 1840, s: 150, t, a: sa, look: freeze * 1.5 - .5, hold: (1 - freeze) * (n < N ? 1 : 0), walk: 1 - freeze });
    }
  }
  // ===== 217-243 : the universe guides you; trust it; it has keys =====
  {
    const a = env(t, 216.5, 244, 4, 3);
    if (a > 0) {
      onLayer('far', () => {
        // the universe is a nautilus: a spiral galaxy turning slowly
        push(540, 900, t * .03, 1, 1); nautilus({ x: 0, y: 0, s: 560, t, a: a * env(t, 219, 244, 5, 3), star: 1, seed: 1 }); pop();
      });
      const u = (t - 214) / 21;
      whale({ x: lerp(1500, -600, u), y: lerp(1500, 350, u), len: 1300, t: t * .6, dir: 1, a, star: 1, ph: 2, tilt: .45 });
      for (let k = 0; k < 2; k++) songRibbon(t, a * .6, 1250 + k * 120, 7 + k, [200, 190, 255], -100, 1180, 80);
      door({ x: 540, y: 1700, s: 200, t, a: a * env(t, 220.5, 260, 3, 1), open: ease((t - 222) / 4) * .9, light: 1 });
      homeLight(540, 1550, 110, .35 * a * ease((t - 222) / 4));
      for (let i = 0; i < 4; i++) radiolarian({ x: 160 + i * 250 + Math.sin(t * .1 + i) * 40, y: 1100 + (i % 2) * 260 - (t - 217) * 6, r: 60 + i * 20, t, a: a * .8, hue: 200 + i * 45, sides: 5 + i, seed: i + 11 });
      for (let i = 0; i < 6; i++) { const v = ((t - 217) * .05 + i / 6) % 1; seaAngel(lerp(1150, -80, v), 200 + i * 280 + Math.sin(v * 9) * 50, 28, t, a * Math.sin(v * PI), i + 20); }
      const ka = a * env(t, 231.2, 244, 2, 2.5), go = clamp((t - 235.4) / 3.6);
      coralKeys({ x: 540, y: 560 + Math.sin(t * .4) * 14, s: 360, t, a: ka, gone: go > 0 ? 1 : 0 });
      if (go > 0 && go < 1) { const kx = lerp(540 + Math.cos(PI / 2 - .72) * 108, 540, easeIO(go)) + Math.sin(go * 9) * 60 * (1 - go), ky = lerp(560 + Math.sin(PI / 2 - .72) * 108, 1620, easeIO(go)); push(kx, ky, -.4 + go * 1.2 + Math.sin(t * 2) * .1, 360 * (1 - go * .45), ka * (1 - sstep(.85, 1, go))); coralKey('brain', 18, t, 0, .05); pop(); }
      if (go >= .9) { const gl2 = env(t, 238.6, 241, .2, 1.5); glow(540, 1640, 120, HONEY, .6 * gl2); edot(540, 1640, 10, [255, 245, 220], gl2); }
    }
  }
  // ===== 241-260 : go forth, be well, be elsewhere — the procession up into the light =====
  {
    const a = env(t, 240.5, 261, 3, 2);
    if (a > 0) {
      const dx = 540, dy = 420;
      door({ x: 540, y: 560, s: 200, t, a: env(t, 241, 262, .5, 2.5), open: .9, light: 1 });
      homeLight(540, 420, 120, .5 * env(t, 241, 262, .5, 2.5));
      const P = i => { const u = clamp((t - 241.2 - i * .5) / 8.5); return { u, x: lerp(-150 + (i % 5) * 345, dx, easeIO(u)), y: lerp(1450 + (i * 173) % 650, dy, easeIO(u)), k: (1 - .88 * easeIO(u)) * 1.5 }; };
      const fa = p => a * (1 - sstep(.85, 1, p.u));
      const cast = [
        (p, i) => jelly({ x: p.x, y: p.y, r: 60 * p.k, t, hue: 190 + i * 30, a: fa(p), seed: 40 + i }),
        (p, i) => dumbo({ x: p.x, y: p.y, s: 90 * p.k, t, a: fa(p), hue: 10 + i * 20, seed: i }),
        (p, i) => manta({ x: p.x, y: p.y, s: 110 * p.k, t, a: fa(p), ang: Math.atan2(dy - p.y, dx - p.x), seed: i }),
        (p, i) => seahorse({ x: p.x, y: p.y, s: 80 * p.k, t, a: fa(p), hue: 40 + i * 40 }),
        (p, i) => glassSquid({ x: p.x, y: p.y, s: 80 * p.k, t, a: fa(p), seed: i }),
        (p, i) => octoDressed({ x: p.x, y: p.y, s: 70 * p.k, t, a: fa(p), hue: 335, walk: 1, look: 1 }),
        (p, i) => nudibranch({ x: p.x, y: p.y, s: 70 * p.k, t, a: fa(p), hue: 260 + i * 20, seed: i }),
        (p, i) => nautilus({ x: p.x, y: p.y, s: 60 * p.k, t, a: fa(p), dir: -1, seed: i, rot: -.6 }),
        (p, i) => seaPig({ x: p.x, y: p.y, s: 70 * p.k, t, a: fa(p), seed: i }),
        (p, i) => barreleye({ x: p.x, y: p.y, s: 100 * p.k, t, a: fa(p), lookUp: .8, seed: i }),
        (p, i) => cloakSquid({ x: p.x, y: p.y, s: 70 * p.k, t, a: fa(p), seed: i }),
        (p, i) => hermitHouse({ x: p.x, y: p.y, s: 70 * p.k, t, a: fa(p), items: 5, dir: -1 }),
        (p, i) => bunnyNudi({ x: p.x, y: p.y, s: 50 * p.k, t, a: fa(p), hat: 1, seed: i, hop: .5 }),
        (p, i) => puffer({ x: p.x, y: p.y, s: 55 * p.k, t, a: fa(p), seed: i, dir: -1 }),
      ];
      whale({ x: lerp(-600, dx, easeIO(clamp((t - 242) / 12))), y: lerp(1300, dy, easeIO(clamp((t - 242) / 12))), len: 900 * (1 - .92 * easeIO(clamp((t - 242) / 12))), t, dir: -1, a: a * (1 - sstep(252, 254, t)), star: 1, ph: 1, tilt: -.6 });
      for (let i = 0; i < 26; i++) { const p = P(i); if (p.u <= 0) continue; cast[i % cast.length](p, i); }
      school({ cx: tt => lerp(-200, dx, easeIO((tt - 244) / 10)), cy: tt => lerp(1500, dy, easeIO((tt - 244) / 10)), n: 30, t, seed: 77, spread: lerp(300, 30, clamp((t - 244) / 10)), a: a * (1 - sstep(252, 254.5, t)), len: 26 });
      for (let i = 0; i < 50; i++) { const v = ((t - 250 + hash1(i) * 6) / 6); if (v < 0 || v > 1) continue; glow(lerp(hash1(i + 3) * 1080, dx, easeIO(v)), lerp(hash1(i + 9) * 1920, dy, easeIO(v)), 7, [255, 230, 190], a * Math.sin(v * PI)); }
    }
  }
  // ===== 256-298 : Seriously. Go home. — up to the surface, where the light is left on =====
  {
    const a = env(t, 257, 299, 3, 1);
    if (a > 0) {
      const ha = env(t, 258, 299, 3.5, 1), shut = ease((t - 272.5) / 4);
      if (ha > .01) surfaceAt(625);
      onLayer('far', () => {
        for (let i = 0; i < 3; i++) whale({ x: lerp(-300, 1300, (t - 258 + i * 6) / 40), y: 1300 + i * 220, len: 420, t: t + i, dir: -1, a: ha * .5, ph: i, spot: .4, tilt: .1 });
        reef(t, ha, 1700, 61, '#0a1424', t * 2, .3);
      });
      const wins = [0, 1, 2, 3].map(i => 1 - ease((t - (277.5 + [0, 1.8, 3.4, 5][i])) / 1.4));
      lightTower({ x: 845, by: 612, h: 230, w: 52, t, beam: ha, lit: ha, seed: 1, reach: 2.5 });
      surfaceHouse({ x: 540, y: 600, s: 220, t, a: ha, wins, porch: 1, doorOpen: .9 - shut * .9, doorLight: 1 - shut * .85, sign: env(t, 263, 299, 1.5, 1), signFlip: ease((t - 271.2) / 1.4) });
      // the warm lights reflected in the water below the house
      for (let k = 0; k < 14; k++) { const yy = 650 + k * 24, wob = Math.sin(t * 2 + k * .9) * 14; edot(650 + wob, yy, 10 - k * .5, WARM, ha * .35 * (1 - k / 14)); edot(540 + wob * .7, yy + 6, 8 - k * .4, HONEY, ha * .25 * (1 - shut * .8) * (1 - k / 14)); }
      homeLight(650, 450, 70, .55 * ha);
      homeLight(540, 500, 90, .35 * ha * (1 - shut * .8));
      swarm(t, env(t, 256, 276, 2, 2.5), [[0, null], [259.6, 'arrowUp', 540, 1150, 330], [266.4, 'house', 540, 1120, 230], [269.4, 'house', 540, 520, 34]], 220, 5, tt => [540, 1100]);
      for (let i = 0; i < 6; i++) seaAngel(540 + Math.cos(t * .5 + i) * 360, 1300 + Math.sin(t * .6 + i * 2) * 360, 28, t, env(t, 257, 272, 2, 2), i + 40);
      glassSquid({ x: 820 + Math.sin(t * .3) * 40, y: 1500 - (t - 262) * 6, s: 100, t, a: env(t, 262, 295, 3, 5), seed: 3, lamp: 1 - ease((t - 279) / 4) });
      // the town-whale dives down into the deep, its lights going out
      const wu = (t - 271) / 24;
      const wo = { x: lerp(100, 1000, wu), y: lerp(1050, 2150, wu), len: 700, t, dir: -1, a: env(t, 271, 297, 4, 4) * .85, tilt: .45, ph: 4, spot: .5 };
      whale(wo); whaleTown({ ...wo, lights: 1 - ease((t - 283) / 6), beam: 1 - ease((t - 281) / 5) });
    }
  }
  onLayer('near', () => nearLife(t, cosm));
}
function comb(t, a, x, y) { combJelly({ x: x + Math.sin(t * .15) * 60, y: y + Math.sin(t * .2) * 40, r: 90, t, a, seed: 2 }); }

// far layer: fogged depth, silhouettes, a second world behind the first
function farLife(t, cosm) {
  const k = 1 - cosm * .8;
  marineSnow(t, k, 120, 9, .8, .6);
  for (let i = 0; i < 6; i++) {
    const r1 = hash1(i * 17 + 3), r2 = hash1(i * 23 + 5);
    const y = ((r1 * 2400 - t * (8 + r2 * 10)) % 2400 + 2400) % 2400 - 240;
    jelly({ x: 80 + i * 190 + fn1(t * .05 + i, i) * 80, y, r: 40 + r2 * 40, t: t * .6, hue: [200, 280, 40, 170, 320, 220][i], a: .7 * k, seed: 80 + i, tent: .8 });
  }
  const sa = Math.max(env(t, 0, 46, 6, 5), env(t, 80, 106, 4, 4), env(t, 120, 143, 4, 4), env(t, 262, 298, 6, 8));
  if (sa > 0) siphonophore({ pts: u => [1000 - u * 600 + Math.sin(u * 6 + t * .2) * 80, ((t * 14) % 2600) - 400 + u * 1500], t, a: sa * .8, hue: 300, seed: 3 });
}
// mid ambient: slow, non-repeating drifters; warm glass-squid lanterns grow more common as home calls
function ambientLife(t, cosm) {
  const deep = 1 - cosm * .7;
  for (let i = 0; i < 6; i++) {
    const r1 = hash1(i * 17 + 3), r2 = hash1(i * 23 + 5), r3 = hash1(i * 29 + 7);
    const y = ((r1 * 2500 - t * (12 + r2 * 16)) % 2500 + 2500) % 2500 - 300;
    const x = 80 + r3 * 920 + fn1(t * .05 + i * 9, i) * 140;
    jelly({ x, y, r: 16 + r2 * 16, t: t * (.7 + r3 * .5), hue: [190, 300, 45, 160, 260, 20][i], a: .55 * deep, seed: 60 + i, tilt: Math.sin(t * .1 + i) * .3, tent: .7, arms: .5 });
  }
  for (let i = 0; i < 3; i++) { const u = ((t * .006 + hash1(i + 90)) % 1); combJelly({ x: 150 + i * 380 + Math.sin(t * .13 + i) * 90, y: lerp(2050, -130, (i % 2) ? u : 1 - u), r: 28 + i * 5, t, a: .6 * deep, seed: i + 5 }); }
  for (let i = 0; i < 4; i++) { const u = ((t * .01 + hash1(i + 70)) % 1); seaAngel(120 + i * 270 + Math.sin(t * .4 + i) * 60, lerp(2000, -80, u), 20, t, .7 * deep, i + 70); }
  const lan = .25 + .75 * env(t, 120, 300, 40, 1);
  for (let i = 0; i < 2; i++) { const u = ((t * .005 + hash1(i + 33)) % 1); glassSquid({ x: 120 + i * 840 + Math.sin(t * .2 + i) * 50, y: lerp(2050, -150, u), s: 46, t, a: .8 * deep * lan, seed: i + 50, lamp: lan }); }
}
// near layer: out-of-focus foreground that passes in front (blurred hard by the shader)
function nearLife(t, cosm) {
  bokeh(t, 1 - cosm * .5, 26, 3);
  const fg = (1 - env(t, 216, 262, 4, 6)) * (1 - .85 * env(t, 119.5, 143, 3, 3));
  if (fg > .01) {
    push(0, 0, 0, 1, fg * .6);
    const sh = Math.sin(t * .05) * 40;
    wash(smoothPath([[-120, 2050], [-120, 1500], [80 + sh, 1640], [240, 1840], [380, 2050]], true), '#020610', .95, 4);
    wash(smoothPath([[1200, 2050], [1200, 1400], [1000 - sh, 1560], [860, 1820], [720, 2050]], true), '#020610', .95, 4);
    pop();
    kelp(t, fg * .55, [-40, 1120], '#020a12', 760, .7, 2080);
  }
  // occasional big, soft passers-by right in front of the lens
  [[22, 'j'], [76, 'm'], [131, 'j'], [178, 'f'], [206, 'j'], [276, 'j']].forEach(([t0, kind], i) => {
    const u = (t - t0) / 12; if (u < 0 || u > 1) return;
    const x = lerp(i % 2 ? 1400 : -320, i % 2 ? -320 : 1400, u), y = 600 + i * 210 + Math.sin(u * 5) * 80;
    if (kind === 'j') jelly({ x, y, r: 210, t, hue: 200 + i * 30, a: .9 * Math.sin(u * PI), seed: 90 + i, tent: .8 });
    else if (kind === 'm') manta({ x, y, s: 420, t, a: .85 * Math.sin(u * PI), ang: i % 2 ? PI : 0, seed: i });
    else fish(x, y, i % 2 ? PI : 0, 520, '#081020', CYAN, .9 * Math.sin(u * PI), t, i);
  });
}

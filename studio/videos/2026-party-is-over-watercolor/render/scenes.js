// ---------- environment ----------
function marineSnow(t, a = 1, n = 140, seed = 1) {
  if (a <= .003) return;
  push(0, 0, 0, 1, a);
  for (let i = 0; i < n; i++) {
    const r1 = hash1(i * 3 + seed), r2 = hash1(i * 7 + seed + 1), r3 = hash1(i * 11 + seed + 2);
    const depth = .3 + r3 * .7;
    const x = ((r1 * 2200 + t * (8 + 10 * r2) * depth + fn1(t * .1 + i, i) * 60) % 2200 + 2200) % 2200 - 140;
    const y = ((r2 * 1300 + t * (10 + 14 * r3) * depth) % 1300 + 1300) % 1300 - 110;
    const tw = .5 + .5 * Math.sin(t * (.5 + r1) + i);
    glow(x, y, (2.2 + 4 * r3) * depth, r1 > .85 ? AQUA : PALE, (.25 + .35 * tw) * depth);
  }
  pop();
}
function riseBubbles(t, a = 1, n = 24, seed = 5, xr = [0, 1920]) {
  if (a <= .003) return;
  for (let i = 0; i < n; i++) {
    const r1 = hash1(i * 5 + seed), r2 = hash1(i * 9 + seed), sp = 40 + r2 * 60;
    const ph = ((t * sp / 1300 + r1) % 1);
    const x = lerp(xr[0], xr[1], hash1(i * 13 + seed)) + Math.sin(t * 1.5 + i) * 12;
    bubble(x, 1150 - ph * 1300, 3 + r2 * 9, a * Math.sin(ph * PI) * .9);
  }
}
function reef(t, a, base = 930, seed = 3, col = '#0c1a33', shift = 0, polyps = 0, polypDim = 1) {
  if (a <= .003) return;
  push(0, 0, 0, 1, a);
  const pts = [[-50, 1150]];
  for (let x = -50; x <= 1970; x += 30) pts.push([x, base + fn1((x + shift) * .003, seed) * 90 + fn1((x + shift) * .012, seed + 4) * 25]);
  pts.push([1970, 1150]);
  wash(polyPath(pts), col, 1, 3, null);
  // coral fans: recursive branches
  const R = rng(seed * 77);
  for (let k = 0; k < 7; k++) {
    const fx = ((R() * 2300 - shift * .9) % 2300 + 2300) % 2300 - 200, fy = base + fn1((fx + shift) * .003, seed) * 90 + 10;
    const br = (x, y, an, len, d) => {
      if (d > 5 || len < 6) return;
      const x2 = x + Math.cos(an) * len, y2 = y + Math.sin(an) * len;
      lline([[x, y], [x2, y2]], col, 1, Math.max(1, 7 - d * 1.2));
      const sw = Math.sin(t * .6 + k + d) * .05;
      br(x2, y2, an - .35 + sw, len * .75, d + 1); br(x2, y2, an + .35 + sw, len * .72, d + 1);
      if (d === 5 && polyps > .01) glow(x2, y2, 6, hsl2rgb(170 + k * 25, 90, 70), polyps * polypDim * (.5 + .5 * Math.sin(t * 1.4 + x2)));
    };
    br(fx, fy, -PI / 2 + (R() - .5) * .3, 60 + R() * 60, 0);
  }
  pop();
}
function kelp(t, a, xs, col = '#0d2a2a', h = 700, sway = 1) {
  if (a <= .003) return;
  push(0, 0, 0, 1, a);
  xs.forEach((x0, i) => {
    const pts = []; const n = 24;
    for (let k = 0; k <= n; k++) { const v = k / n; pts.push([x0 + Math.sin(t * .5 + i * 1.7 - v * 2.5) * 50 * v * sway + fn1(t * .2 + i, i) * 30 * v, 1120 - v * h * (.8 + .4 * hash1(i))]); }
    for (let k = 0; k < n; k++) lline([pts[k], pts[k + 1]], col, .95, 16 * (1 - k / n) + 3);
    for (let k = 3; k < n; k += 3) {
      const p = pts[k], sd = k % 2 ? 1 : -1;
      const lf = smoothPath([[p[0], p[1]], [p[0] + sd * 40, p[1] - 30 + Math.sin(t + k) * 8], [p[0] + sd * 80, p[1] - 10 + Math.sin(t * 1.2 + k) * 12], [p[0] + sd * 35, p[1] + 4]], true);
      wash(lf, col, .9, 2);
    }
  });
  pop();
}
function ripples(cx, cy, t, t0, a = 1, col = [200, 235, 255]) {
  for (let k = 0; k < 4; k++) {
    const age = t - t0 - k * .9; if (age < 0 || age > 6) continue;
    const r = 40 + age * 120, fa = (1 - age / 6) * a;
    const pts = []; for (let i = 0; i <= 64; i++) { const an = i / 64 * TAU; pts.push([cx + Math.cos(an) * r * 1.6, cy + Math.sin(an) * r * .55]); }
    eline(pts, col, .25 * fa, 2);
  }
}
function songRibbon(t, a, y0, seed, col = [170, 230, 255], x0 = -100, x1 = 2020, amp = 120) {
  if (a <= .003) return;
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const u = i / 120; const x = lerp(x0, x1, u);
    pts.push([x, y0 + Math.sin(u * 7 + t * .6 + seed) * amp * Math.sin(u * PI) + fn1(u * 3 + t * .15, seed) * 60]);
  }
  eline(pts, col, .35 * a, 2.2);
  // spirals budding from the ribbon
  for (let k = 0; k < 5; k++) {
    const u = ((k / 5 + t * .02 + seed * .13) % 1); const i = Math.floor(u * 120); const p = pts[i];
    eline(spiralPts(p[0], p[1] - 30, 26, 1.8, k % 2 ? 1 : -1, t * .4 + k), col, .35 * a * Math.sin(u * PI), 1.6);
  }
}

// ---------- the timeline ----------
// Line times (from the vocal): 4 end-of-journey, 12 memories, 25 and now, 32 go home, 43.7 humpback, 48 migration,
// 54.5 belongings, 57.3 companions, 61 coat, 65.9 ocean vast, 71 closing, 82 release, 87 nothing more, 93 free,
// 97.5 in fact, 99.8 encourage, 107 breathe in, 111 out, 115 exit, 122 story, 128.6 conversation, 135 natural,
// 139 somewhere else, 145 bed, 148 fridge, 152 houseplants, 156.5 habitat, 165.5 cleaners, 169.7 dream,
// 176.9 by leaving, 183-197 whale solo, 198 drink, 202.8 conversation, 208.4 chairs, 213.5 unless, 221 universe,
// 227.5 trust, 232 keys, 243 go forth, 247 be well, 251.6 elsewhere, 260 seriously, 266.8 go home
function drawScenes(t) {
  const en = ENV(t);
  // ---------- far background life (always, faded per mood) ----------
  marineSnow(t, 1 - .6 * env(t, 216, 262, 6, 8), 150, 1);
  ambientLife(t);

  // ===== 0-43 : arrival in the deep; memories; a giant eye =====
  {
    const a = env(t, -1, 46, 1, 4);
    if (a > 0) {
      // distant whale silhouette crossing slowly
      whale({ x: lerp(2300, 300, (t) / 46), y: 380 + Math.sin(t * .1) * 30, len: 520, t, dir: 1, a: a * .35 * sstep(1, 8, t), ph: 0, spot: .5 });
      reef(t, a * .9, 960, 3, '#071226', t * 6, .6, 1);
      // memory bubbles: tiny glowing vignettes of the evening
      const ma = env(t, 11, 31, 2, 2.5);
      const glyphs = [GLYPHS.lights, GLYPHS.glass, GLYPHS.note, GLYPHS.heart, GLYPHS.star, GLYPHS.moon, GLYPHS.lights, GLYPHS.note, GLYPHS.glass, GLYPHS.heart];
      for (let i = 0; i < glyphs.length; i++) {
        const t0 = 11 + i * 1.4, age = t - t0; if (age < 0) continue;
        const pop = t > 25.5 + i * .25 ? clamp((t - (25.5 + i * .25)) / .6) : 0; // "And now..." — they gently pop
        const r = (28 + 22 * hash1(i)) * (1 + pop * .5);
        const x = 300 + hash1(i * 5) * 1300 + Math.sin(age * .5 + i) * 30;
        const y = 1000 - age * (38 + 15 * hash1(i + 2));
        bubble(x, y, r, ma * (1 - pop) * clamp(age / 1.2), glyphs[i], t);
      }
      // a painted ocean sunfish drifts through the dark, enormous and calm
      mola({ x: lerp(-400, 2300, t / 40), y: 470 + Math.sin(t * .15) * 60, s: 230, t, a: a * env(t, 1, 30, 4, 4) * .9, dir: -1 });
      // the party's disco ball was a radiolarian: still turning as the evening ends, then gone at "And now..."
      radiolarian({ x: 1500, y: 230 + Math.sin(t * .3) * 20, r: 120, t, a: a * env(t, 3, 27, 3, 2.5), hue: 300, sides: 7, seed: 1 });
      // firefly squid gather out of the dark and build a house at "go home."
      swarm(t, env(t, 6, 47, 4, 5), [[0, null], [31.6, 'house', 960, 500, 210], [39, null]], 190, 3, tt => [960 + Math.sin(tt * .1) * 300, 520]);
      for (let i = 0; i < 5; i++) seaAngel(300 + i * 330 + Math.sin(t * .4 + i) * 80, 700 - ((t * 20 + i * 140) % 600), 26, t, a * env(t, 4, 40, 3, 4) * .9, i);
    }
  }
  // ===== 40-66 : majestic humpback, migration, belongings, companions, coat =====
  {
    const a = env(t, 39, 68, 3, 3);
    if (a > 0) {
      // migration line of distant whales
      const ma = env(t, 46, 64, 3, 4);
      for (let i = 0; i < 6; i++) whale({ x: lerp(2200, -400, (t - 44 - i * 1.7) / 22), y: 250 + i * 18 + Math.sin(t * .3 + i) * 10, len: 160 - i * 12, t: t + i, dir: 1, a: ma * .45, ph: i, spot: .6 });
      for (let i = 0; i < 6; i++) { const lx = lerp(2200, -400, (t - 44 - i * 1.7) / 22) - 20, ly = 250 + i * 18 + Math.sin(t * .3 + i) * 10 - 30 - (160 - i * 12) * .1; lline([[lx, ly + 18], [lx, ly]], '#8aa', ma * .4, 1); edot(lx, ly, 4, GOLD, ma * .9); glow(lx, ly, 26, GOLD, ma * .35); }
      reef(t, a, 950, 7, '#0a1c34', t * 10, .5);
      // the majestic one, close and slow
      const wa = env(t, 40.5, 62, 3, 4);
      const u = (t - 40.5) / 21;
      const wo = { x: lerp(2500, -700, easeIO(u * .9 + .05)), y: 520 + Math.sin(t * .25) * 40, len: 1150, t, dir: 1, a: wa, ph: 1, tilt: -.05 + Math.sin(t * .2) * .04 };
      whale(wo); whaleTown(wo);
      // gather your belongings: hermit crab
      hermit({ x: 470, y: 900, s: 85, t, a: env(t, 52.5, 66, 1.5, 2), items: (t - 54.3) / 1.1 });
      // locate your companions: seahorses find each other + a lantern school converges
      const sa = env(t, 56, 67, 1.5, 2); const meet = ease((t - 57.3) / 3);
      seahorse({ x: lerp(1150, 1330, meet), y: 650 + Math.sin(t) * 10, s: 85, t, a: sa, hue: 45, dir: 1, curl: 1 - meet * .4 });
      seahorse({ x: lerp(1700, 1470, meet), y: 660 + Math.sin(t + 1) * 10, s: 80, t, a: sa, hue: 175, dir: -1, curl: 1 - meet * .4 });
      school({ cx: tt => lerp(1900, 1400, ease((tt - 56) / 6)), cy: tt => 340 + Math.sin(tt * .4) * 30, n: 26, t, seed: 9, spread: lerp(400, 140, meet), a: sa * .9, len: 26 });
      // find your coat: a trench coat swims like a manta, then settles on an octopus
      const ca = env(t, 58.5, 67.5, 1, 2);
      const cu = ease((t - 59.2) / 3.4);
      const ox = 830, oy = 760;
      const on = ease((t - 62.4) / .9), stroll = ease((t - 64.6) / 3.5);
      if (on < 1) {
        octopus({ x: ox, y: oy + 40, s: 95, t, a: ca * (1 - on), hue: 335, reach: env(t, 60, 63, .8, .8), look: -1 + cu * 2 });
        coat({ x: lerp(-200, ox, cu) + (1 - cu) * Math.sin(t * 1.3) * 60, y: lerp(380, oy - 10, cu) + (1 - cu) * Math.sin(t * .9) * 40 + on * 60, s: lerp(80, 62, cu) * (1 - on * .3), t, a: ca * (1 - on), flap: 1 - cu * .9, rot: (1 - cu) * (-.3 + Math.sin(t) * .2) });
      }
      if (on > 0) octoDressed({ x: ox + stroll * 700, y: oy + 40 - Math.abs(Math.sin(t * 3)) * 12 * stroll, s: 95, t, a: ca * on, hue: 335, sleeve: ease((t - 62.4) / 1.4), buttons: (t - 63.2) / .35, hat: ease((t - 63.9) / .6), walk: stroll, look: stroll > 0 ? 1 : -.5, tip: env(t, 64.3, 65.6, .3, .4) });
    }
  }
  // ===== 64-82 : the ocean is vast; this establishment is closing =====
  {
    const a = env(t, 63, 84, 3, 3);
    if (a > 0) {
      const close = ease((t - 71) / 7);
      reef(t, a, 900, 11, '#0b1a30', t * 4, 1, 1 - close * .85);
      // tiny figures against vastness
      whale({ x: lerp(-300, 2200, (t - 63) / 22), y: 230, len: 260, t, dir: -1, a: a * .4, ph: 2, spot: .7 });
      // the reef "bar": anemones retract, clam closes
      for (let i = 0; i < 5; i++) { const off = ease((t - 72 - i * 1.1) / 2.2), up = Math.max(0, t - 74 - i * 1.1); lampJelly(260 + i * 350 + (i % 2) * 60 + Math.sin(up * .8 + i) * 30 * Math.min(1, up), 150 + (i % 3) * 60 - up * up * 9, 34, t, a, 1 - off * .75, 30 + i * 12, i); }
      for (let i = 0; i < 3; i++) radiolarian({ x: 560 + i * 420, y: 560 + Math.sin(t * .3 + i) * 40, r: 40 + i * 8, t, a: a * .7, hue: 170 + i * 40, sides: 5 + i, seed: i + 3 });
      nudibranch({ x: 700 + (t - 64) * 8, y: 905, s: 60, t, a, hue: 290, seed: 2 });
      clam({ x: 1350, y: 880, s: 140, t, a, open: 1 - close });
      for (let i = 0; i < 6; i++) anemone({ x: 380 + i * 120 + (i % 2) * 30, y: 930 - (i % 3) * 18, s: 85 + (i % 3) * 20, t, a, retract: ease((t - 71.5 - i * .6) / 3), hue: 280 + i * 18 });
      comb(t, a * env(t, 64, 82, 3, 3), 1650, 420);
      jelly({ x: 330 + Math.sin(t * .2) * 40, y: 330 - (t - 64) * 6, r: 60, t, hue: 200, a: a * .9, seed: 4 });
    }
  }
  // ===== 80-106 : release attachment; nothing more; free to leave =====
  {
    const a = env(t, 79.5, 106, 3, 3);
    if (a > 0) {
      reef(t, a, 980, 13, '#0b1834', t * 5, .3);
      // sea star lets go of its rock, arm by arm, and drifts up
      const lift = [0, 1, 2, 3, 4].map(i => ease((t - 82.2 - i * .45) / 1.2));
      const fly = Math.max(0, t - 85);
      const rock = smoothPath([[700, 1000], [760, 880], [900, 850], [1040, 890], [1090, 1000]], true);
      wash(rock, '#1c2848', a, 3, '#0a1024', 3);
      const sx0 = 900 + fly * 14 + Math.sin(fly * .7) * 20, sy0 = 845 - fly * 32 - fly * fly * .4, st = ease((fly - 4) / 5);
      seastar({ x: sx0, y: sy0, s: 70 * (1 - st * .6), t, a: a * (1 - st * .7), rot: fly * .25, lift, hue: 22 });
      if (st > 0) { glow(sx0, sy0, 120 * st, [255, 240, 200], .5 * st * a); for (let k = 0; k < 5; k++) { const an = -PI / 2 + k * TAU / 5 + fly * .25; eline([[sx0, sy0], [sx0 + Math.cos(an) * 60 * st, sy0 + Math.sin(an) * 60 * st]], [255, 245, 220], .7 * st * a, 2); } }
      nudibranch({ x: 1300 + Math.sin(t * .3) * 60, y: 800 - Math.max(0, t - 88) * 22, s: 55, t, a: a * env(t, 84, 106, 2, 3), hue: 30, seed: 6, crawl: .4 });
      cloakSquid({ x: 320, y: 420 - Math.max(0, t - 84) * 8, s: 70, t, a: a * env(t, 82, 106, 2, 3), seed: 1 });
      // jellies drifting away, untethered
      for (let i = 0; i < 4; i++) jelly({ x: 250 + i * 420 + Math.sin(t * .15 + i) * 60, y: 750 - (t - 80) * (9 + i * 3) + i * 60, r: 45 + i * 8, t, hue: 260 + i * 25, a: a * .85, seed: 10 + i, tilt: Math.sin(t * .2 + i) * .2 });
      // manta rays: free to leave
      const fa = env(t, 91, 107, 2.5, 3);
      for (let i = 0; i < 3; i++) { const u = (t - 91 - i * 1.3) / 16; manta({ x: lerp(-300, 2200, u), y: lerp(880, 120, u) + i * 140, s: 130 - i * 30, t, a: fa, ang: -.5, seed: i * 3 }); }
      // "we encourage it": a lanternfish school streams out, cheering the mantas on
      school({ cx: tt => lerp(-200, 2200, ease((tt - 97) / 9)), cy: tt => 520 + Math.sin(tt * .6) * 60, n: 34, t, seed: 51, spread: 220, a: env(t, 96.5, 106, 1, 2), len: 24, light: [255, 220, 150] });
    }
  }
  // ===== 104-121 : breathe in / breathe out / move toward the exit =====
  {
    const a = env(t, 104, 122, 3, 3);
    if (a > 0) {
      const br = ease((t - 106.8) / 3.5) * (1 - ease((t - 110.8) / 3.8));
      const r = 150 + br * 170;
      ripples(960, 520, t, 106.6, a); ripples(960, 520, t, 110.8, a * .8, [220, 200, 255]);
      jelly({ x: 960, y: 500 - br * 30, r, t: t * .35, hue: 250 - br * 40, a: a * env(t, 104, 119, 3, 3), seed: 3, tent: .8 + br * .3, bright: .5 + br * .3 });
      // path of plankton lights toward a faraway door
      const ea = env(t, 113.5, 123, 2, 2);
      for (let i = 0; i < 26; i++) { const u = i / 25; const x = lerp(260, 1600, u), y = lerp(980, 620, u) + Math.sin(u * 9 + t * .7) * 25; glow(x, y, 7 + 4 * Math.sin(t * 2 - i * .5), GOLD, ea * (.5 + .5 * Math.sin(t * 1.6 - i * .45))); }
      door({ x: 1600, y: 650, s: 150, t, a: ea, open: ease((t - 115.5) / 3), light: 1 });
    }
  }
  // ===== 120-142 : one more story; one more conversation; have them somewhere else =====
  {
    const a = env(t, 119.5, 143, 3, 3);
    if (a > 0) {
      kelp(t, a * .8, [120, 260, 1700, 1840], '#0d2a30', 650);
      reef(t, a, 980, 17, '#0a1c2c', t * 3, .4);
      const away = ease((t - 138.6) / 3.5);
      angler({ x: 640, y: 600, s: 120, t, a, dir: 1, mouth: .5 + .5 * Math.sin(t * 3.1) * env(t, 121.5, 133, .5, .5), lure: 1 });
      // listener: a puffy little fish
      cloakSquid({ x: 1120 + Math.sin(t * .5) * 15, y: 600, s: 95, t, a: a * env(t, 119.5, 143, 2, 3), seed: 2 });
      const ca2 = env(t, 128, 141, 1.5, 2);
      barreleye({ x: 1450, y: 330, s: 120, t, a: ca2, dir: 1, lookUp: .5 + .5 * Math.sin(t * .9), seed: 1 });
      barreleye({ x: 1720, y: 340, s: 110, t, a: ca2, dir: -1, lookUp: .5 + .5 * Math.sin(t * .9 + 2), seed: 2 });
      // story bubbles: each one a tiny scene
      const gl = [GLYPHS.boat, GLYPHS.moon, GLYPHS.star, GLYPHS.wave, GLYPHS.heart, GLYPHS.boat, GLYPHS.note, GLYPHS.star, GLYPHS.moon, GLYPHS.wave];
      for (let i = 0; i < gl.length; i++) {
        const t0 = 122 + i * 1.35, age = t - t0; if (age < 0) continue;
        const bx = 520 + Math.sin(age * .7 + i) * 40 + age * 10 + away * (1600 + i * 60) * (1 + age * .05);
        const by = 520 - age * 28 - (i % 3) * 20;
        bubble(bx, by, 26 + 12 * hash1(i + 3) + Math.min(age, 3) * 4, clamp(age) * (1 - clamp((age - 13) / 3)), gl[i], t);
      }
      // a current carries the conversation away
    }
  }
  // ===== 143-162 : bed, refrigerator, houseplants, natural habitat =====
  {
    const a = env(t, 142, 163, 3, 3);
    if (a > 0) {
      const pan = easeIO((t - 143) / 18) * 700;
      push(-pan, 0, 0, 1, 1);
      reef(t, a * .9, 990, 21, '#14243a', 0, .5);
      bed({ x: 620, y: 600, s: 230, t, a: a * env(t, 143.5, 170, 1.5, 1) });
      fridge({ x: 1260, y: 560, s: 190, t, a: a * env(t, 147, 170, 1.5, 1), ajar: .2 + .15 * Math.sin(t * .6) });
      for (let i = 0; i < 3; i++) plant({ x: 1660 + i * 150, y: 900 - (i % 2) * 30, s: 105, t, a: a * env(t, 150.8 + i * .3, 170, 1.5, 1), hue: 110 + i * 25, turn: ease((t - 152 - i * .4) / 2) * (i - 1 + 1.5) - .5, seed: i, eyes: ease((t - 152.2 - i * .3) / 1) });
      cottage({ x: 2280, y: 950, s: 260, t, a: a * env(t, 155, 170, 2, 1) });
      kelp(t, a * env(t, 155, 170, 2, 1), [2050, 2500], '#1a3a34', 520);
      pop();
      // little jellies as nightlights
      for (let i = 0; i < 3; i++) jelly({ x: 300 + i * 650 + Math.sin(t * .2 + i) * 40, y: 200 + Math.sin(t * .3 + i) * 30, r: 30, t, hue: 40 + i * 20, a: a * .8, seed: 20 + i });
    }
  }
  // ===== 162-184 : the cleaners dream of home; help them, by leaving =====
  {
    const a = env(t, 161.5, 186, 3, 3);
    if (a > 0) {
      reef(t, a, 960, 25, '#0c2a30', t * 3, .5);
      kelp(t, a * .7, [80, 1860], '#0f2e2c', 600);
      const sweep = 1 - env(t, 169.3, 174.5, 1, 1) * .9;
      shrimp({ x: 640, y: 860, s: 90, t, a, dir: 1, sweep, seed: 0 });
      shrimp({ x: 1100, y: 880, s: 80, t, a, dir: -1, sweep, seed: .4 });
      wrasse({ x: 880 + Math.sin(t * .4) * 120, y: 640 + Math.sin(t * .7) * 30, s: 100, t, a, dir: Math.cos(t * .4) > 0 ? 1 : -1 });
      // dream bubbles: tiny houses
      const da = env(t, 169.2, 177, 1.5, 2);
      bubble(560, 640 - Math.sin(t) * 8, 60, da, GLYPHS.house, t); bubble(620, 720, 18, da * .8); bubble(600, 770, 11, da * .7);
      bubble(1180, 620 - Math.sin(t + 1) * 8, 54, da, GLYPHS.house, t); bubble(1140, 710, 16, da * .8);
      // the exit glows and swings open
      const xa = env(t, 175.5, 186, 2, 2.5);
      door({ x: 1600, y: 800, s: 170, t, a: xa, open: ease((t - 177) / 3) });
    }
  }
  // ===== 183-199 : whale solo — song made visible =====
  {
    const a = env(t, 182, 200, 3, 3);
    if (a > 0) {
      const u = (t - 182) / 18;
      for (let k = 0; k < 4; k++) songRibbon(t, a * env(t, 183 + k * 1.5, 199, 3, 3), 260 + k * 120, k * 1.7, k % 2 ? [190, 220, 255] : [150, 240, 230]);
      const wo2 = { x: lerp(2400, -500, u), y: 560 + Math.sin(t * .3) * 30, len: 1000, t, dir: 1, a, ph: 3, tilt: -.06 };
      whale(wo2); whaleTown(wo2);
      swarm(t, a * .9, [[0, null], [189.5, 'heart', 700, 330, 140], [194, null]], 150, 8, tt => [lerp(2300, -300, (tt - 182) / 18), 300]);
      whale({ x: lerp(2400, -500, u) + 520, y: 700 + Math.sin(t * .3 + 1) * 30, len: 420, t: t * 1.3, dir: 1, a, ph: 5, tilt: -.04 }); // calf
      school({ cx: tt => lerp(-200, 2100, (tt - 182) / 18), cy: tt => 860 + Math.sin(tt * .5) * 40, n: 30, t, seed: 31, spread: 300, a: a * .8, len: 22, light: [180, 255, 220] });
    }
  }
  // ===== 197-219 : no drink; no new conversation; no chair-stacking (unless asked) =====
  {
    const a = env(t, 196.5, 220, 3, 2.5);
    if (a > 0) {
      reef(t, a, 1000, 29, '#0d1430', 0, .6);
      for (let i = 0; i < 4; i++) lampJelly(900 + i * 280, 110 + (i % 2) * 70, 30, t, a, 1 - ease((t - 203 - i * 3.2) / 2.5), 35 + i * 15, i + 9);
      // ledge
      wash(smoothPath([[-50, 800], [700, 770], [900, 800], [900, 1150], [-50, 1150]], true), '#1a2244', a, 3, '#090c20', 3);
      const slide = ease((t - 199.8) / 2.5);
      coupe({ x: 520 + slide * 520, y: 760, s: 110, t, a: a * env(t, 197, 207, 1, 2) });
      octopus({ x: 200, y: 640, s: 70, t, a: a * env(t, 197, 206, 1, 2), reach: env(t, 197.8, 201.5, 1, 1.2), hue: 280, look: 1 });
      // conversation that doesn't start: two fish turn and drift apart
      const ca = env(t, 202, 209, 1, 1.5), apart = ease((t - 204.6) / 3);
      fish(1250 - apart * 300, 420, apart > .3 ? PI : 0, 90, '#5a4a8a', PINK, ca, t, 1);
      fish(1500 + apart * 300, 430, apart > .3 ? 0 : PI, 90, '#3a6a6a', AQUA, ca, t, 2);
      bubble(1375, 330, 32 * (1 - apart), ca * (1 - apart), GLYPHS.note, t);
      // chairs: crab stacks stools; freezes at "unless specifically requested"
      const sa = env(t, 207.5, 219.5, 1, 2);
      const n = clamp((t - 208.4) / 4.8) * 8;
      const freeze = env(t, 213.3, 219.5, .4, 1);
      for (let i = 0; i < Math.floor(n); i++) stool(1360 + Math.sin(i * .9 + t * .8) * i * 9, 930 - i * 80, 100, Math.sin(t * 1.2 + i) * .05 * i + i * .12, sa);
      const fr = n - Math.floor(n);
      if (n < 8) stool(1360 + (1 - fr) * 200, 930 - Math.floor(n) * 80 - Math.sin(fr * PI) * 140, 100, (1 - fr) * .5, sa * fr);
      dragonfish({ x: lerp(-300, 2300, (t - 199) / 16), y: 300 + Math.sin(t * .5) * 30, s: 120, t, a: env(t, 199, 216, 1, 1), dir: -1, seed: 2 });
      crab({ x: 1600 - freeze * 40, y: 960, s: 115, t, a: sa, look: freeze * 1.5 - .5, hold: (1 - freeze) * (n < 8 ? 1 : 0), walk: 1 - freeze });
    }
  }
  // ===== 217-243 : the universe guides you; trust it; it has keys =====
  {
    const a = env(t, 216.5, 244, 4, 3);
    if (a > 0) {
      const u = (t - 214) / 21;
      whale({ x: lerp(2300, -500, u), y: 400 + Math.sin(t * .2) * 40, len: 900, t: t * .6, dir: 1, a, star: 1, ph: 2 });
      for (let k = 0; k < 2; k++) songRibbon(t, a * .6, 780 + k * 90, 7 + k, [200, 190, 255], -100, 2020, 70);
      door({ x: 1500, y: 860, s: 180, t, a: a * env(t, 220.5, 260, 3, 1), open: ease((t - 222) / 4) * .9, light: 1 });
      for (let i = 0; i < 4; i++) radiolarian({ x: 300 + i * 420 + Math.sin(t * .1 + i) * 40, y: 640 + (i % 2) * 140 - (t - 217) * 4, r: 50 + i * 18, t, a: a * .8, hue: 200 + i * 45, sides: 5 + i, seed: i + 11 });
      for (let i = 0; i < 6; i++) { const u = ((t - 217) * .05 + i / 6) % 1; seaAngel(lerp(2000, -100, u), 150 + i * 120 + Math.sin(u * 9) * 40, 22, t, a * Math.sin(u * PI), i + 20); }
      starKeys({ x: 640, y: 300, s: 240, t, a: a * env(t, 231.5, 244, 2, 2.5) });
    }
  }
  // ===== 241-259 : go forth, be well, be elsewhere — the procession =====
  {
    const a = env(t, 240.5, 260, 3, 2);
    if (a > 0) {
      const dx = 1500, dy = 860 - 160;
      door({ x: 1500, y: 860, s: 180, t, a: env(t, 241, 290, .5, 4), open: .9 - ease((t - 268) / 4) * .9, light: 1 - ease((t - 268) / 5) * .8, sign: env(t, 262, 290, 2, 3), signFlip: ease((t - 267.3) / 1.2) });
      const P = (i, n) => { const u = clamp((t - 241.2 - i * .55) / 8.5); return { u, x: lerp(-180 + (i % 4) * 90, dx, easeIO(u)), y: lerp(160 + (i * 173) % 780, dy, easeIO(u)), k: (1 - .85 * easeIO(u)) * 1.35 }; };
      const cast = [
        (p, i) => jelly({ x: p.x, y: p.y, r: 60 * p.k, t, hue: 190 + i * 30, a: a * (1 - sstep(.85, 1, p.u)), seed: 40 + i }),
        (p, i) => combJelly({ x: p.x, y: p.y, r: 60 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), seed: i }),
        (p, i) => manta({ x: p.x, y: p.y, s: 110 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), ang: Math.atan2(dy - p.y, dx - p.x), seed: i }),
        (p, i) => seahorse({ x: p.x, y: p.y, s: 70 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), hue: 40 + i * 40 }),
        (p, i) => angler({ x: p.x, y: p.y, s: 60 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), dir: -1, mouth: .2 }),
        (p, i) => octoDressed({ x: p.x, y: p.y, s: 60 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), hue: 335, walk: 1, look: 1 }),
        (p, i) => nudibranch({ x: p.x, y: p.y, s: 60 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), hue: 260 + i * 20, seed: i }),
        (p, i) => barreleye({ x: p.x, y: p.y, s: 90 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), lookUp: .3, seed: i }),
        (p, i) => cloakSquid({ x: p.x, y: p.y, s: 60 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), seed: i }),
        (p, i) => radiolarian({ x: p.x, y: p.y, r: 60 * p.k, t, a: a * (1 - sstep(.85, 1, p.u)), hue: 180 + i * 20, seed: i }),
      ];
      whale({ x: lerp(-500, dx, easeIO(clamp((t - 242) / 12))), y: lerp(330, dy, easeIO(clamp((t - 242) / 12))), len: 700 * (1 - .9 * easeIO(clamp((t - 242) / 12))), t, dir: -1, a: a * (1 - sstep(252, 254, t)), star: 1, ph: 1 });
      for (let i = 0; i < 22; i++) { const p = P(i); if (p.u <= 0) continue; cast[i % cast.length](p, i); }
      school({ cx: tt => lerp(-200, dx, easeIO((tt - 244) / 10)), cy: tt => lerp(300, dy, easeIO((tt - 244) / 10)), n: 30, t, seed: 77, spread: lerp(300, 30, clamp((t - 244) / 10)), a: a * (1 - sstep(252, 254.5, t)), len: 22 });
      // "be elsewhere": motes drifting into the light
      for (let i = 0; i < 40; i++) { const u = ((t - 250 + hash1(i) * 6) / 6); if (u < 0 || u > 1) continue; glow(lerp(hash1(i + 3) * 1920, dx, easeIO(u)), lerp(hash1(i + 9) * 1080, dy, easeIO(u)), 6, [255, 230, 190], a * Math.sin(u * PI)); }
    }
  }
  // ===== 256-298 : Seriously. Go home. =====
  {
    const a = env(t, 256, 298, 3, 8);
    if (a > 0) {
      const shut = ease((t - 272.5) / 4);
      door({ x: 1500, y: 860, s: 180, t, a: env(t, 259.97, 293, .03, 6), open: .9 - shut * .9, light: 1 - ease((t - 272.5) / 5) * .8, sign: env(t, 263, 293, 1.5, 4), signFlip: ease((t - 271.2) / 1.4) });
      swarm(t, env(t, 256, 276, 2, 2.5), [[0, null], [259.6, 'arrow', 980, 600, 380], [266.4, 'house', 960, 520, 190], [269.4, 'house', 1500, 720, 45]], 200, 5, tt => [900, 520]);
      for (let i = 0; i < 6; i++) seaAngel(1200 + Math.cos(t * .5 + i) * 300, 500 + Math.sin(t * .6 + i * 2) * 200, 22, t, env(t, 257, 270, 2, 2), i + 40);
      lampJelly(1250, 330, 34, t, env(t, 268, 295, 3, 5), 1 - ease((t - 279) / 4), 38, 21);
      // one last whale dives far away
      whale({ x: lerp(-300, 900, (t - 272) / 22), y: lerp(220, 520, (t - 272) / 22), len: 380, t, dir: -1, a: env(t, 273, 296, 4, 6) * .5, tilt: .35, ph: 4, spot: .5 });
      whaleTown({ x: lerp(-300, 900, (t - 272) / 22), y: lerp(220, 520, (t - 272) / 22), len: 380, t, dir: -1, a: env(t, 273, 296, 4, 6) * .5, tilt: .35, ph: 4, lights: 1 - ease((t - 284) / 6), beam: 1 - ease((t - 282) / 5) });
    }
  }
  // fireflies of the deep: small comb jellies drift across certain sections
}
function comb(t, a, x, y) { combJelly({ x: x + Math.sin(t * .15) * 60, y: y + Math.sin(t * .2) * 40, r: 70, t, a, seed: 2 }); }

function ambientLife(t) {
  // slow, non-repeating drifters that keep every scene alive
  const deep = 1 - env(t, 218, 258, 5, 5) * .7;
  for (let i = 0; i < 7; i++) {
    const r1 = hash1(i * 17 + 3), r2 = hash1(i * 23 + 5), r3 = hash1(i * 29 + 7);
    const sp = (5 + r2 * 9) * (i % 2 ? 1 : -1);
    const x = ((r1 * 2600 + t * sp) % 2600 + 2600) % 2600 - 340;
    const y = 120 + r3 * 640 + fn1(t * .05 + i * 9, i) * 120 - t * (1 + r2) % 40;
    jelly({ x, y, r: 13 + r2 * 13, t: t * (.7 + r3 * .5), hue: [190, 300, 45, 160, 260, 20, 210][i], a: .55 * deep, seed: 60 + i, tilt: Math.sin(t * .1 + i) * .3, tent: .7, arms: .5 });
  }
  for (let i = 0; i < 3; i++) {
    const u = ((t * .006 + hash1(i + 90)) % 1);
    combJelly({ x: lerp(-100, 2020, (i % 2) ? u : 1 - u), y: 220 + i * 260 + Math.sin(t * .13 + i) * 70, r: 22 + i * 4, t, a: .6 * deep, seed: i + 5 });
  }
  for (let i = 0; i < 4; i++) { const u = ((t * .008 + hash1(i + 70)) % 1); seaAngel(lerp(-60, 1980, i % 2 ? u : 1 - u), 180 + i * 210 + Math.sin(t * .4 + i) * 50, 16, t, .7 * deep, i + 70); }
  for (let i = 0; i < 2; i++) { const u = ((t * .004 + hash1(i + 80)) % 1); radiolarian({ x: lerp(-100, 2020, i ? u : 1 - u), y: 300 + i * 330 + Math.sin(t * .2 + i) * 60, r: 34, t, a: .6 * deep, hue: 160 + i * 80, sides: 6, seed: i + 30 }); }
  // siphonophore chains in the deep sections
  const sa = Math.max(env(t, 0, 46, 6, 5), env(t, 80, 106, 4, 4), env(t, 120, 143, 4, 4), env(t, 262, 298, 6, 8));
  if (sa > 0) {
    const base = t * .012;
    siphonophore({ pts: u => [ -200 + u * 1300 + ((t * 9) % 2400) + Math.sin(u * 7 + t * .3) * 60, 200 + u * 140 + Math.sin(u * 5 - t * .25) * 90 ], t, a: sa * .8, hue: 190, seed: 1 });
    siphonophore({ pts: u => [ 2100 - u * 900 - ((t * 6) % 2600) + Math.cos(u * 6 + t * .2) * 50, 700 - u * 220 + Math.sin(u * 8 + t * .3) * 70 ], t, a: sa * .6, hue: 300, seed: 3 });
  }
  // foreground framing: dark silhouettes at the edges give depth (not in the cosmos)
  const fg = 1 - env(t, 216, 262, 4, 6);
  if (fg > .01) {
    push(0, 0, 0, 1, fg * .9);
    const sh = Math.sin(t * .05) * 30;
    wash(smoothPath([[-80, 1150], [-80, 760], [60 + sh, 840], [190, 960], [320, 1150]], true), '#030815', .95, 4);
    wash(smoothPath([[2000, 1150], [2000, 700], [1820 - sh, 800], [1700, 960], [1560, 1150]], true), '#030815', .95, 4);
    pop();
    kelp(t, fg * .85, [40, 1880], '#04101a', 560, .6);
  }
}


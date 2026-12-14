// ---------- the channel's banner and profile picture, painted in the video's world ----------
// Loaded after render/hero.js (it reuses heroGrade and heroTitle) by tools/brand.js. The camera shows design units from
// (0, 0): x 0..1080 and y 0..1080 * H / W.
//
// Banner, CFG {W: 2048, H: 1152}: y 0..607.5. YouTube shows the middle 1235x338 px on every device (design x 214..866,
// y 215..393: the name goes there), the full width but only 423 px of height on computers (y 192..415: the whale town and
// the hermit's manor flank the name there), and everything on TVs (the far whales, jellies and reef fill the rest).
function bannerScene(t) {
  onLayer('far', () => {
    for (let i = 0; i < 5; i++) {
      const wx = 90 + i * 230, wy = 70 + (i % 2) * 60;
      whale({ x: wx, y: wy, len: 130 - (i % 3) * 14, t: t + i, dir: 1, a: .5, ph: i, spot: .6, tilt: -.1 });
      edot(wx - 20, wy - 14, 4, WARM, .8); glow(wx - 20, wy - 14, 24, WARM, .35);
    }
    for (let i = 0; i < 9; i++) jelly({ x: 40 + i * 125, y: 470 + (i % 3) * 45, r: 22, t: t * .4, hue: 190 + i * 22, a: .5, seed: 40 + i, bright: .6 });
    reef(t, 1, 640, 41, '#0a1c34', 0, .6);
  });
  marineSnow(t, .7, 110, 1, .7);
  homeLight(905, 280, 190, .55); homeLight(125, 325, 120, .4);
  // right: the whale with its town swimming toward the name, its lighthouse beam sweeping over it
  const wo = { x: 945, y: 330, len: 255, t, dir: 1, a: 1, ph: 2.2, tilt: -.05, spot: 1 };
  whale(wo); whaleTown(wo);
  // left: the hermit carrying its manor, a puffer in a party hat between it and the name
  hermitHouse({ x: 120, y: 372, s: 56, t, a: 1, dir: -1, walk: 0, items: 5 });
  puffer({ x: 255, y: 250, s: 26, t, a: 1, dir: 1, puff: .35, look: .6, seed: 2 });
  discoJelly({ x: 1010, y: 70, r: 40, t, a: 1, seed: 1, on: 1 });
  for (let i = 0; i < 6; i++) jelly({ x: [60, 330, 470, 640, 760, 1050][i], y: [200, 150, 470, 455, 150, 450][i], r: [16, 13, 12, 14, 12, 18][i], t: t * .6, hue: [320, 40, 190, 280, 200, 300][i], a: .85, seed: 60 + i, tent: .6, bright: .8 });
  bokeh(t, .5, 12, 4);
}
window.bannerRender = (card) => {
  heroGrade(); window.CRISP = 1; window.drawScenes = bannerScene; window.drawCard = heroTitle;
  CUT = { lines: [-9, -8], fade: 1, card: { crisp: 1, ...card } };
  renderAt(HERO_T);
  return document.getElementById('gl').toDataURL('image/png');
};

// Profile picture, CFG {W: 800, H: 800}: y 0..1080, cut to a circle by YouTube and seen as small as 98 px, so one bold
// subject, centred, with nothing that matters near the corners. Three candidates:
//   whale: the whale and its town, swimming up through the circle
//   disco: the disco jelly, turning, its lights trailing
//   manor: the hermit crab carrying its manor
function avatarScene(kind) {
  return t => {
    onLayer('far', () => { for (let i = 0; i < 5; i++) jelly({ x: 140 + i * 200, y: 900 + (i % 2) * 70, r: 30, t: t * .4, hue: 200 + i * 30, a: .45, seed: 80 + i, bright: .5 }); });
    marineSnow(t, .7, 50, 2, 1.2);
    if (kind === 'whale') {
      homeLight(560, 430, 300, .6);
      const wo = { x: 560, y: 600, len: 980, t, dir: 1, a: 1, ph: 2.2, tilt: -.3, spot: 1 };
      whale(wo); whaleTown(wo);
    } else if (kind === 'disco') {
      homeLight(540, 380, 320, .45);
      discoJelly({ x: 540, y: 330, r: 250, t, a: 1, seed: 1, on: 1 });
    } else {
      homeLight(540, 420, 300, .55);
      hermitHouse({ x: 470, y: 720, s: 380, t, a: 1, dir: -1, walk: 0, items: 5 });
    }
    bokeh(t, .5, 8, 5);
  };
}
window.avatarRender = (kind) => {
  heroGrade(); window.CRISP = 1; window.drawScenes = avatarScene(kind); window.drawCard = () => {};
  CUT = { lines: [-9, -8], fade: 1, card: null };
  renderAt(HERO_T);
  return document.getElementById('gl').toDataURL('image/png');
};

// ---------- hero: a composed 16:9 key-art picture for the YouTube thumbnail (not a frame of the video) ----------
// Loaded after the renderer by tools/hero.js, at CFG {W: 1920, H: 1080}. At that size the camera (zoom 1, no pan, as it
// is at t = 280) shows design units x 0..1080, y 0..607.5, so everything below is laid out in that window.
// It takes over drawScenes and drawCard and fixes the grade (palette, light shafts, warmth) to one look.
const HERO_T = 280; // a calm-camera moment; creatures animate from it
function heroGrade() {
  const set = (arr, v) => arr.splice(0, arr.length, [0, v], [400, v]);
  set(PAL, [...hexrgb('#4688a2'), ...hexrgb('#165070'), ...hexrgb('#051632')].map(x => x));
  set(SHAFT, .75); set(WARMK, .45); set(COSMOS, 0); set(WASH, 1); set(LINES_K, .8);
}
function heroScene(t) {
  // far: a migration of lantern whales, jellies and a reef line, fogged
  onLayer('far', () => {
    for (let i = 0; i < 4; i++) {
      const wx = 120 + i * 260, wy = 120 + (i % 2) * 70;
      whale({ x: wx, y: wy, len: 150 - i * 12, t: t + i, dir: 1, a: .55, ph: i, spot: .6, tilt: -.12 });
      edot(wx - 24, wy - 16, 4, WARM, .8); glow(wx - 24, wy - 16, 26, WARM, .35);
    }
    for (let i = 0; i < 7; i++) jelly({ x: 60 + i * 160, y: 260 + (i % 3) * 90, r: 26, t: t * .4, hue: 200 + i * 25, a: .55, seed: 30 + i, bright: .6 });
    reef(t, 1, 650, 41, '#0a1c34', 0, .6);
  });
  marineSnow(t, .8, 90, 1, .7);
  // the light of the town, fed to the shader so the water around it warms
  homeLight(560, 300, 260, .65);
  // centrepiece: the whale with its town, whole, head left, lighthouse beam sweeping
  const wo = { x: 600, y: 395, len: 700, t, dir: 1, a: 1, ph: 2.2, tilt: -.07, spot: 1 };
  whale(wo); whaleTown(wo);
  // the disco jelly still turning, top right
  discoJelly({ x: 975, y: 92, r: 54, t, a: 1, seed: 1, on: 1 });
  // guests who will not leave: the hermit's manor under the whale's chin, a puffer in a party hat, nudibranchs
  hermitHouse({ x: 168, y: 540, s: 92, t, a: 1, dir: -1, walk: 0, items: 5 });
  puffer({ x: 940, y: 470, s: 52, t, a: 1, dir: -1, puff: .35, look: .6, seed: 2 });
  bunnyNudi({ x: 640, y: 566, s: 30, t, a: 1, dir: 1, seed: 3, hat: 1 });
  bunnyNudi({ x: 690, y: 572, s: 26, t, a: 1, dir: -1, seed: 4, cup: 1 });
  nautilus({ x: 360, y: 540, s: 40, t, a: .9, dir: -1, seed: 2, rot: .3 });
  for (let i = 0; i < 5; i++) jelly({ x: [40, 300, 470, 720, 1040][i], y: [380, 120, 560, 150, 300][i], r: [22, 18, 16, 20, 24][i], t: t * .6, hue: [320, 40, 190, 280, 200][i], a: .85, seed: 60 + i, tent: .6, bright: .8 });
  bokeh(t, .6, 14, 4);
  onLayer('near', () => { for (let i = 0; i < 3; i++) jelly({ x: [-30, 1110, 560][i], y: [120, 560, 640][i], r: 70, t: t * .4, hue: [280, 190, 320][i], a: .35, seed: 70 + i }); });
}
// the title, set like the teaser card but placed for a 16:9 frame (top centre, clear of the town)
function heroTitle(c) {
  T.setTransform(SC, 0, 0, SC, 0, 0); T.textAlign = 'center'; T.textBaseline = 'alphabetic';
  const rows = [[c.title, c.size || 96, 600, c.y], [c.sub || '', (c.size || 96) * .34, 500, c.y + (c.size || 96) * .52]];
  for (const [txt, size, wt, y] of rows) {
    if (!txt) continue;
    T.font = `italic ${wt} ${size}px Corm`;
    T.save(); T.translate(540, y);
    const g = T.createLinearGradient(0, -size * .75, 0, size * .1);
    g.addColorStop(0, 'rgb(255,248,228)'); g.addColorStop(1, 'rgb(255,206,150)');
    T.shadowColor = 'rgba(0,10,30,.75)'; T.shadowBlur = size * .35; T.fillStyle = g; T.fillText(txt, 0, 0);
    T.shadowColor = 'rgba(255,190,120,.6)'; T.shadowBlur = size * .25; T.fillText(txt, 0, 0);
    T.restore();
  }
  T.setTransform(1, 0, 0, 1, 0, 0);
}
window.heroRender = (card) => {
  heroGrade(); window.drawScenes = heroScene; window.drawCard = heroTitle;
  CUT = { lines: [-9, -8], fade: 1, card };
  renderAt(HERO_T);
  return document.getElementById('gl').toDataURL('image/png');
};

// ---------- the outro: 15 s after the song's last fade, kept clear for YouTube's end screen ----------
// Loaded after the renderer by tools/outro.js. Outro time tau 0..OUTRO.len plays at t = 298 + tau, after every scene
// of the edit has ended (the palette and grade hold their last values). The light is still on: the house on its rock at
// the surface, dark now, the lighthouse sweeping, the title in the night sky. Below the waterline is kept open water
// (design y 700..1800, only a few dim drifters at the sides) for the end-screen elements: Subscribe and a video.
const OUTRO = { len: 15, start: 298, fadeIn: 2, fadeOut: 1.2, card: { at: 1.2, y: 150, title: 'The Party Is Over', sub: 'Mimi Maximillion' } };
function outroScene(t) {
  surfaceAt(625);
  onLayer('far', () => {
    for (let i = 0; i < 2; i++) whale({ x: lerp(1250, -350, (t - OUTRO.start + i * 9) / 34), y: 1380 + i * 260, len: 380, t: t + i, dir: 1, a: .3, ph: i, spot: .4, tilt: -.04 });
    reef(t, 1, 1760, 61, '#0a1424', t * 2, .3);
  });
  marineSnow(t, .55, 70, 9, .8, .5);
  lightTower({ x: 820, by: 612, h: 175, w: 42, t, beam: 1, lit: 1, seed: 1, reach: 2.5 });
  surfaceHouse({ x: 540, y: 600, s: 165, t, a: 1, wins: [0, 0, 0, .25], porch: 1, doorOpen: 0, doorLight: .15, sign: 1, signFlip: 1 });
  for (let k = 0; k < 10; k++) { const yy = 650 + k * 24, wob = Math.sin(t * 2 + k * .9) * 14; edot(820 + wob, yy, 9 - k * .5, WARM, .3 * (1 - k / 10)); }
  homeLight(820, 500, 60, .45);
  for (let i = 0; i < 4; i++) jelly({ x: [70, 1010, 110, 980][i], y: [860, 1080, 1500, 1640][i] + Math.sin(t * .4 + i) * 30, r: [22, 18, 16, 20][i], t: t * .5, hue: [200, 280, 320, 180][i], a: .45, seed: 90 + i, tent: .6, bright: .5 });
}
window.outroFrame = (tau, fmt) => {
  window.drawScenes = outroScene;
  const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const fade = Math.min(ease(tau / OUTRO.fadeIn), 1 - ease((tau - (OUTRO.len - OUTRO.fadeOut)) / OUTRO.fadeOut));
  const c = OUTRO.card, card = tau >= c.at ? { e: tau - c.at, y: c.y, title: c.title, sub: c.sub } : null;
  CUT = { lines: [-9, -8], fade, card };
  renderAt(OUTRO.start + tau);
  return fmt === 'png' ? document.getElementById('gl').toDataURL('image/png') : document.getElementById('gl').toDataURL('image/jpeg', .95);
};

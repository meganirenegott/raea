// The Party Is Over (Cosmic Tide): the timeline. The tide comes in for you. One scene per idea, cross-dissolving
// over the liquid ground; the Moon (me) narrates from the sky; the tide line rises with every instruction.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import {
  Atmos, CORAL, CREAM, Cam, DOWNBEATS, E, END, Flash, Fonts, Glow, INK, LINES, Layer, Liquid, LiquidLyric, MAGENTA, MUSTARD, Moon, Mood,
  NEON, Neon, ORANGE, Pt, ROUND, S, Shade, Svg, TEAL, VIOLET, WT, backOut, clamp, curve, easeIn, easeInOut, easeOut, env, lerp, pulse, ramp,
  rnd, smooth, useT, wander, wobble, wordT,
} from "./lib";
import { Bubble, Clam, DiscoUrchin, Fish, GalaxyWhale, LavaJelly, Octopus, Seahorse, Shelly, Shrimp } from "./cast";
import {
  Anemone, ArrowSchool, Bed, Chair, CometKey, Coral, Fridge, OceanCocktail, Portal, Scroll, StarNet, StarRibbon, Tumbleweed, Venue, WaveHand, star,
} from "./props";

const FPS = 30;
type P = { t: number };

// ------------------------------------------------------------------ where Shelly's window is (see cast.tsx)
const windowAt = (x: number, y: number, s: number, dir = 1) => ({ x: x - 96 * s * dir, y: y - 136 * s });

// ------------------------------------------------------------------ the Moon: me, in the sky, all the way through
type MK = [number, number, number, number, number]; // t, x, y, r, o
const MOON: MK[] = [
  [0, 540, 2150, 210, 1], [3.2, 540, 2000, 210, 1], [6.0, 540, 400, 210, 1], [22.5, 560, 380, 220, 1],
  [31.0, 540, 360, 230, 1], [40, 800, 300, 150, 1], [53, 820, 300, 150, 1], [56.6, 820, 300, 150, 1],
  [57.4, 830, 280, 160, 1], [64.6, 830, 280, 160, 1], [66.4, 540, 300, 260, 1], [69.8, 540, 300, 260, 1],
  [70.6, 830, 250, 130, 1], [80.5, 830, 250, 130, 1], [82.5, 860, 300, 150, 1], [104.5, 860, 300, 150, 1],
  [106.4, 540, 640, 280, 1], [114.2, 540, 640, 280, 1], [115.4, 830, 290, 130, 1], [143, 830, 290, 130, 1],
  [144.3, 830, 290, 130, 0], [163.8, 830, 290, 130, 0], [165, 840, 300, 140, 1], [185.6, 840, 300, 140, 1],
  [186.4, 540, 760, 260, 1], [196.8, 540, 760, 260, 1], [198, 820, 300, 150, 1], [207.5, 820, 300, 150, 1],
  [208.5, 540, 250, 150, 1], [219.6, 540, 250, 150, 1], [220.8, 840, 280, 140, 1], [230.6, 840, 280, 140, 1],
  [231.8, 540, 560, 280, 1], [241.6, 540, 560, 280, 1], [242.6, 800, 300, 150, 1], [258.6, 800, 300, 150, 1],
  [259.4, 540, 470, 270, 1], [265.6, 540, 470, 270, 1], [267.0, 540, 330, 200, 1], [288.6, 540, 330, 200, 1],
  [296.5, 540, 1520, 230, 1],
];
function moonAt(t: number) {
  let i = 0;
  while (i < MOON.length - 2 && MOON[i + 1][0] <= t) i++;
  const [t0, x0, y0, r0, o0] = MOON[i], [t1, x1, y1, r1, o1] = MOON[i + 1];
  const k = easeInOut(ramp(t, t0, t1));
  return { x: lerp(x0, x1, k), y: lerp(y0, y1, k), r: lerp(r0, r1, k), o: lerp(o0, o1, k) };
}
function moodAt(t: number): Mood {
  if (t >= 289) return "sleep";
  if (t >= 270) return t % 6 < 1.5 ? "wink" : "joy";
  if (t >= 259.3 && t < 266.5) return "deadpan";
  if (t >= 211.4 && t < 218.5) return "brow";
  if (t >= 186 && t < 197.6) return "joy";
  if ((t >= 107 && t < 110.2) ) return "puff";
  if (t >= 97.0 && t < 103) return "joy";
  const li = LINES.findIndex((l) => l.start - 0.3 <= t && t < l.sungEnd + 0.4);
  return li >= 0 ? "talk" : "smile";
}
/** the Moon's searchlight: a soft cone from the Moon to (x, y) */
function Beam({ x0, y0, x1, y1, w = 160, o = 1 }: { x0: number; y0: number; x1: number; y1: number; w?: number; o?: number }) {
  if (o <= 0.01) return null;
  const a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
  return (
    <div style={{ position: "absolute", left: x0, top: y0 - w, width: len + w, height: w * 2, transformOrigin: `0px ${w}px`, transform: `rotate(${a}rad)`, opacity: o, mixBlendMode: "screen",
      background: "linear-gradient(90deg, rgba(255,230,170,0.55) 0%, rgba(255,230,170,0.35) 70%, rgba(255,230,170,0) 100%)", clipPath: `polygon(0 48%, 100% 0, 100% 100%, 0 52%)` }} />
  );
}

// ------------------------------------------------------------------ the tide line: rises with every instruction
const STEPS = [4, 7, 8, 9, 11, 12, 14, 15, 18, 22, 26, 30, 33, 36, 39, 42];
function tideAt(t: number) {
  let h = 70;
  for (const i of STEPS) h += 16 * easeOut(ramp(t, S(i) + 0.4, S(i) + 1.6));
  h += 140 * env(t, 267.3, 276, 0.4, 5);   // the last "Go home": a surge that lifts everything
  h -= 120 * ramp(t, 288, 296);           // and then the sea goes quiet
  return h;
}
function Tide({ t, o = 1, grey = 0 }: { t: number; o?: number; grey?: number }) {
  const h = tideAt(t);
  const cols = grey > 0.5 ? ["#c9cbc3", "#b3b5ac", "#9fa197", "#8b8d84"] : [MUSTARD, ORANGE, MAGENTA, VIOLET];
  const bands = cols.map((c, i) => {
    const top = 1920 - h + i * (h / 4.2);
    const pts: Pt[] = [];
    for (let k = 0; k <= 12; k++) pts.push([k * 90 - 0, top + Math.sin(k * 0.9 - t * (1.6 + i * 0.3) + i) * (16 - i * 2) + Math.sin(k * 0.37 + t * 0.7) * 8]);
    return <path key={i} d={`${curve(pts)} L 1080 1960 L 0 1960 Z`} fill={c} stroke={INK} strokeWidth={7} />;
  });
  return <Svg x={540} y={960} w={1080} h={1920} o={o}><g transform="translate(-540 -960)">{bands}</g></Svg>;
}

// ------------------------------------------------------------------ small things drawn here
function Heart({ x, y, s = 1, o = 1, color = MAGENTA }: { x: number; y: number; s?: number; o?: number; color?: string }) {
  return <Svg x={x} y={y} w={120} h={120} scale={s} o={o}><path d="M 0 36 C -60 0, -50 -48, -14 -40 C -4 -38, 0 -28, 0 -22 C 0 -28, 4 -38, 14 -40 C 50 -48, 60 0, 0 36 Z" fill={color} stroke={INK} strokeWidth={6} /><ellipse cx={-22} cy={-22} rx={8} ry={5} fill="#ffc0dc" /></Svg>;
}
function Door({ x, y, s = 1, t, open = 0, o = 1 }: { x: number; y: number; s?: number; t: number; open?: number; o?: number }) {
  if (o <= 0.01) return null;
  return (
    <>
      <Glow x={x} y={y} r={260 * s} color="255,220,150" o={(0.3 + 0.4 * open) * o} />
      <Svg x={x} y={y} w={300} h={420} scale={s} o={o}>
        <path d="M -100 170 L -100 -90 Q -100 -170 0 -170 Q 100 -170 100 -90 L 100 170 Z" fill="#fff2c0" stroke={INK} strokeWidth={9} />
        <g transform={`translate(-100 0) scale(${1 - 0.8 * open} 1) translate(100 0)`}>
          <path d="M -100 170 L -100 -90 Q -100 -170 0 -170 Q 100 -170 100 -90 L 100 170 Z" fill={TEAL} stroke={INK} strokeWidth={9} />
          <path d="M -62 140 L -62 -70 Q -62 -128 0 -128 Q 62 -128 62 -70 L 62 140 Z" fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
          <circle cx={64} cy={20} r={11} fill={MUSTARD} stroke={INK} strokeWidth={4} />
        </g>
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={star(-150 + i * 75, -200 + Math.sin(t * 2 + i) * 10, 10 + (i % 2) * 6)} fill={MUSTARD} stroke={INK} strokeWidth={3} opacity={0.9} />)}
      </Svg>
    </>
  );
}
/** a cutaway room inside the shell: the home that has been on Shelly's back all night */
function Room({ t }: P) {
  const tear = ramp(t, wordT(24, /miss/), wordT(24, /miss/) + 0.8);
  return (
    <>
      <Svg x={540} y={720} w={940} h={940}>
        <defs>
          <radialGradient id="roomwall" cx="50%" cy="40%" r="60%"><stop offset="0%" stopColor="#ffe6b0" /><stop offset="70%" stopColor="#ffb070" /><stop offset="100%" stopColor="#e86a3a" /></radialGradient>
        </defs>
        <circle cx={0} cy={0} r={440} fill={MAGENTA} stroke={INK} strokeWidth={12} />
        <circle cx={0} cy={0} r={400} fill="url(#roomwall)" stroke={INK} strokeWidth={8} />
        {/* wallpaper: retro waves */}
        {[-240, -150, -60].map((yy, i) => <path key={i} d={`M -400 ${yy} q 50 -30 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0`} stroke={["#ff8a3a", "#ff6a8a", "#ffc93c"][i]} strokeWidth={14} fill="none" opacity={0.6} />)}
        {/* floor */}
        <path d="M -390 230 L 390 230 L 300 360 Q 0 430 -300 360 Z" fill="#7a3fc0" stroke={INK} strokeWidth={8} />
        {/* a round window looking out at the party */}
        <circle cx={250} cy={-180} r={70} fill="#1e1a4a" stroke={INK} strokeWidth={9} />
        {[0, 1, 2].map((i) => <circle key={i} cx={250 + Math.sin(t * 2 + i * 2) * 30} cy={-180 + Math.cos(t * 1.7 + i) * 30} r={8} fill={["#ff5ab0", MUSTARD, TEAL][i]} />)}
        <path d="M 180 -180 L 320 -180 M 250 -250 L 250 -110" stroke={INK} strokeWidth={6} />
        {/* the spiral of the shell, seen from inside */}
        <path d="M -340 -120 C -320 -260, -160 -330, -60 -310" stroke="#ffd070" strokeWidth={10} fill="none" opacity={0.8} />
      </Svg>
      <Bed x={330} y={900} s={1.15} t={t} o={ramp(t, S(23) - 0.4, S(23) + 0.2)} />
      <Fridge x={760} y={830} s={1.0} t={t} tear={tear} o={ramp(t, S(24) - 0.4, S(24) + 0.2)} />
      {[[270, 560, 0, MAGENTA], [420, 540, 1, TEAL], [580, 560, 2, ORANGE]].map(([x, y, sd, c], i) => (
        <Anemone key={i} x={x as number} y={y as number} s={0.62} t={t} seed={sd as number} color={c as string} o={ramp(t, S(25) - 0.3 + i * 0.25, S(25) + 0.2 + i * 0.25)} />
      ))}
    </>
  );
}

// ================================================================== scenes
// ARRIVAL 0 - 43: the reef party at the bottom of the sky
function Party({ t }: P) {
  // "And now...": everything holds its breath. The cast freezes from the word until "go home".
  const fz = WT(3, 0) + 0.2;
  const go = S(4);
  const tt = t >= fz && t < go ? fz : t >= go ? t - (go - fz) : t;
  const shake = t >= fz && t < go ? Math.sin(t * 40) * 1.2 * ramp(t, go - 2.5, go) : 0;
  const after = ramp(t, go, go + 3);
  const cam = 1.32 - 0.25 * easeOut(ramp(t, 0, 4.5)) + 0.03 * pulse(tt, 5, DOWNBEATS) * (1 - ramp(t, fz, fz + 0.1));
  // memories: bubbles that rise from Shelly, each holding a moment of the night
  const mems = [
    { t0: wordT(1, /memor/) - 0.6, x: 250, y: 520, r: 110, k: 0 },
    { t0: wordT(1, /memor/) + 0.6, x: 800, y: 470, r: 100, k: 1 },
    { t0: S(2) - 0.1, x: 560, y: 260, r: 120, k: 2 },
    { t0: S(2) + 1.0, x: 180, y: 290, r: 88, k: 3 },
    { t0: S(2) + 1.8, x: 870, y: 700, r: 84, k: 4 },
  ];
  return (
    <>
      <Cam zoom={cam} cx={540} cy={1000} dx={shake}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <LavaJelly key={i} x={120 + i * 170 + wander(tt, i) * 40} y={1060 - ((i * 260 + tt * (22 + i * 5)) % 520)} size={110 + (i % 3) * 40} t={tt} seed={i} hue={i % 5} hat={i === 3} />
        ))}
        <DiscoUrchin x={170} y={300} r={70} t={tt} />
        <Fish x={(tt * 120) % 1400 - 200} y={800} s={0.8} t={tt} color={TEAL} stripe={MUSTARD} seed={1} />
        <Fish x={1300 - ((tt * 90 + 400) % 1500)} y={640} s={0.6} t={tt} dir={-1} seed={2} />
        <Seahorse x={900} y={880 + Math.sin(tt * 2) * 20} s={0.9} t={tt} seed={1} />
        <Seahorse x={980} y={850 + Math.sin(tt * 2 + 1) * 20} s={0.75} t={tt} color={CORAL} seed={2} dir={-1} />
        <Clam x={190} y={1010} s={0.9} t={tt} talk={0.5} seed={1} />
        {/* the stage: a big clam, Shelly dancing on it */}
        <Glow x={540} y={940} r={300} color="255,120,200" o={0.35 + 0.25 * pulse(tt)} />
        <Clam x={540} y={1050} s={1.6} t={tt} color="#ff8ad0" seed={4} />
        <Shelly x={540} y={985} s={1.05} t={tt} pose={t >= go + 1.2 ? "float" : "dance"} smoke={1} />
      </Cam>
      {mems.map((m, i) => {
        if (t < m.t0) return null;
        const rise = easeOut(ramp(tt, m.t0, m.t0 + 2.2));
        const pop = ramp(t, go + i * 0.12, go + i * 0.12 + 0.35);
        const by = lerp(980, m.y, rise) + Math.sin(tt * 1.3 + i) * 12 - after * 0;
        const r = m.r * (0.3 + 0.7 * rise) * (1 + pop * 0.5);
        return (
          <Bubble key={i} x={lerp(540, m.x, rise)} y={by} r={r} o={1 - pop}>
            <div style={{ position: "absolute", left: 0, top: 0, width: r * 2, height: r * 2, transform: `scale(${r / 110})`, transformOrigin: "0 0" }}>
              {m.k === 0 && <Shelly x={110} y={180} s={0.5} t={tt} pose="dance" />}
              {m.k === 1 && <><Fish x={80} y={110} s={0.6} t={tt} color={MUSTARD} /><Fish x={150} y={120} s={0.5} t={tt} dir={-1} color={MAGENTA} stripe={TEAL} /></>}
              {m.k === 2 && <OceanCocktail x={110} y={120} s={0.45} t={tt} />}
              {m.k === 3 && <DiscoUrchin x={110} y={110} r={45} t={tt} />}
              {m.k === 4 && <LavaJelly x={110} y={110} size={90} t={tt} hue={2} hat />}
            </div>
          </Bubble>
        );
      })}
      {/* droplets from the popped memories */}
      {mems.map((m, i) => {
        const p = ramp(t, go + i * 0.12, go + i * 0.12 + 1.4);
        if (p <= 0 || p >= 1) return null;
        return [0, 1, 2, 3, 4, 5].map((j) => {
          const a = (j / 6) * Math.PI * 2 + i;
          return <div key={`${i}-${j}`} style={{ position: "absolute", left: m.x + Math.cos(a) * m.r * (1 + p * 1.6), top: m.y + Math.sin(a) * m.r * (1 + p * 1.6) + p * p * 200, width: 16, height: 16, borderRadius: 8, background: "rgba(200,245,255,0.9)", opacity: 1 - p }} />;
        });
      })}
      {/* intro title, neon */}
      <Shade x={540} y={400} rx={520} ry={260} o={0.55 * (1 - ramp(t, 3.3, 4.2))} />
      <Neon text="THE PARTY" x={540} y={330} size={120} color="255,90,176" t={t} t0={0.3} o={1 - ramp(t, 3.3, 4.2)} flicker={0.2} />
      <Neon text="IS OVER" x={540} y={480} size={120} color="120,240,255" t={t} t0={0.9} o={1 - ramp(t, 3.3, 4.2)} flicker={0.2} />
    </>
  );
}

// MIGRATION 37 - 54: the galaxy whale, and the parade that follows it
function Migration({ t }: P) {
  const wx = lerp(1700, -700, ramp(t, 36, 56));
  return (
    <>
      <GalaxyWhale x={wx} y={640 + Math.sin(t * 0.5) * 30} len={1100} t={t} dir={-1} rot={Math.sin(t * 0.4) * 3} />
      {Array.from({ length: 9 }).map((_, i) => {
        const x = wx + 650 + i * 170 + Math.sin(t * 1.2 + i) * 20;
        const y = 860 + Math.sin(i * 1.7) * 60 + Math.sin(t * 1.5 + i) * 15;
        return i % 3 === 0 ? <LavaJelly key={i} x={x} y={y - 60} size={100} t={t} seed={i} hue={i % 5} />
          : i % 3 === 1 ? <Fish key={i} x={x} y={y} s={0.7} t={t} dir={-1} seed={i} color={[ORANGE, TEAL, MUSTARD][i % 3]} stripe={MAGENTA} />
          : <Seahorse key={i} x={x} y={y} s={0.7} t={t} dir={-1} seed={i} color={[MUSTARD, CORAL][i % 2]} />;
      })}
      <Shelly x={lerp(860, 420, ramp(t, 41, 54))} y={1080} s={0.85} t={t} pose="walk" dir={-1} />
    </>
  );
}

// 54 - 65.5: gather, locate, coat
function Gather({ t }: P) {
  const g0 = S(7);
  const items = [
    { kind: "cocktail", x: 140, y: 340, d: 0.0 },
    { kind: "chair", x: 930, y: 460, d: 0.35 },
    { kind: "urchin", x: 160, y: 760, d: 0.7 },
    { kind: "fish", x: 950, y: 820, d: 1.0 },
  ];
  const sx = 540, sy = 1060;
  const w = windowAt(sx, sy, 1.15, 1);
  const loc = S(8), coat0 = S(9);
  // the searchlight finds the seahorses asleep in a cocktail glass
  const m = moonAt(t);
  const beam = env(t, loc - 0.2, coat0 - 0.2, 0.5, 0.5);
  const coat = easeOut(ramp(t, wordT(9, /coat/) - 0.7, wordT(9, /coat/) + 0.6));
  return (
    <>
      {items.map((it, i) => {
        const p = easeIn(ramp(t, g0 + 0.3 + it.d, g0 + 1.2 + it.d));
        if (p >= 1) return null;
        const x = lerp(it.x, w.x, p), y = lerp(it.y, w.y, p) - Math.sin(p * Math.PI) * 160;
        const s = 1 - p * 0.85, rot = p * 540;
        return it.kind === "cocktail" ? <OceanCocktail key={i} x={x} y={y} s={0.5 * s} t={t} rot={rot} />
          : it.kind === "chair" ? <Chair key={i} x={x} y={y} s={0.9 * s} rot={rot} color={TEAL} />
          : it.kind === "urchin" ? <DiscoUrchin key={i} x={x} y={y} r={55 * s} t={t} />
          : <Fish key={i} x={x} y={y} s={0.8 * s} t={t} rot={rot} color={MUSTARD} />;
      })}
      <Beam x0={m.x} y0={m.y + m.r * 0.5} x1={250} y1={720} o={beam} />
      <OceanCocktail x={250} y={760} s={0.75} t={t} sleepers o={env(t, loc - 0.6, coat0 + 0.8, 0.5, 0.6)} />
      <Shelly x={sx} y={sy} s={1.15} t={t} pose={t < loc ? "reach" : t < coat0 ? "wave" : "dance"} coat={coat} />
      <LavaJelly x={lerp(800, 520, ramp(t, coat0 - 0.6, wordT(9, /coat/)))} y={lerp(380, 780, ramp(t, coat0 - 0.6, wordT(9, /coat/)))} size={150} t={t} hue={1} o={1 - ramp(t, wordT(9, /coat/) - 0.1, wordT(9, /coat/) + 0.3)} />
    </>
  );
}

// 65.5 - 70.75: the ocean is vast: pull back until Shelly is a dot in the cosmic sea
function Vast({ t }: P) {
  const a = S(10);
  const z = lerp(1, 0.2, easeInOut(ramp(t, a - 0.3, a + 3.4)));
  return (
    <>
      <Cam zoom={z} cx={540} cy={900}>
        <Shelly x={540} y={1060} s={1.15} t={t} pose="float" coat={1 - ramp(t, a + 1, a + 2)} />
      </Cam>
      {/* the vastness: far whales, far jellies, all small and slow */}
      <GalaxyWhale x={lerp(-300, 1300, ramp(t, a - 1, a + 8))} y={520} len={300} t={t} o={ramp(t, a + 0.5, a + 1.5)} />
      {[0, 1, 2, 3, 4].map((i) => <LavaJelly key={i} x={150 + i * 200} y={1250 - ((t * 20 + i * 140) % 500)} size={36} t={t} hue={i} seed={i} o={0.8 * ramp(t, a + 1, a + 2)} />)}
      {/* a dotted ring around the tiny crab: you are here */}
      <Svg x={540} y={890} w={200} h={200} o={ramp(t, a + 2.6, a + 3.2)}>
        <circle cx={0} cy={0} r={60 + 4 * Math.sin(t * 4)} fill="none" stroke={CREAM} strokeWidth={4} strokeDasharray="10 10" />
      </Svg>
    </>
  );
}

// 70.75 - 81.8: but this establishment is closing
function Closing({ t }: P) {
  const closedAt = wordT(11, /clos/);
  const shutAt = E(11) + 0.6;
  return (
    <>
      <Venue x={540} y={760} s={1.0} t={t} closedAt={closedAt} shutAt={shutAt} />
      {/* the last guests stream out of the clam */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ramp(t, closedAt + i * 0.35, closedAt + i * 0.35 + 3);
        if (p <= 0 || p >= 1) return null;
        return <Fish key={i} x={540 + (i % 2 ? 1 : -1) * p * 700} y={760 - Math.sin(p * Math.PI) * 220 + i * 18} s={0.6} t={t} dir={i % 2 ? 1 : -1} seed={i} color={[ORANGE, TEAL, MUSTARD, CORAL, MAGENTA][i]} />;
      })}
      <Shelly x={lerp(540, 300, ramp(t, closedAt, shutAt))} y={1090} s={0.8} t={t} pose={t < shutAt ? "walk" : "sit"} dir={-1} look={1} />
    </>
  );
}

// RELEASE 81.8 - 106.7
function Release({ t }: P) {
  const a = S(12);
  const letgo = wordT(12, /locat/) + 0.6;
  const tug = ramp(t, a, letgo);
  const free = easeOut(ramp(t, letgo, letgo + 3));
  const sx = lerp(470, 700, free), sy = lerp(900, 520, free);
  const rot = t < letgo ? -tug * 18 + Math.sin(t * 7) * 4 * tug : lerp(-18, 10, free) + Math.sin(t) * 6;
  // the current that pulls: streaks across the frame
  return (
    <>
      {Array.from({ length: 14 }).map((_, i) => {
        const p = (t * (0.7 + rnd(i) * 0.6) + rnd(i, 3)) % 1;
        return <div key={i} style={{ position: "absolute", left: -200 + p * 1500, top: 300 + rnd(i, 5) * 800, width: 140 + rnd(i, 7) * 160, height: 6, borderRadius: 3, background: "rgba(200,245,255,0.45)", opacity: env(t, a - 0.5, S(13) + 1, 0.6, 1) }} />;
      })}
      <Coral x={400} y={880} s={1.35} t={t} />
      <Coral x={210} y={980} s={0.8} t={t} color={MAGENTA} seed={2} />
      <Shelly x={sx} y={sy + 120} s={1.0} t={t} pose={t < letgo ? "cling" : "float"} rot={rot} />
    </>
  );
}
function Nothing({ t }: P) {
  const a = S(13);
  return (
    <>
      <Coral x={400} y={880} s={1.35} t={t} o={1 - ramp(t, a + 3, a + 5)} />
      <Tumbleweed x={lerp(1250, -200, ramp(t, a - 0.2, a + 4.2))} y={900 - Math.abs(Math.sin(t * 3.2)) * 80} s={1.5} t={t} />
      <Shelly x={700 + wander(t, 1) * 30} y={640} s={0.9} t={t} pose="float" rot={10 + Math.sin(t) * 6} look={1} />
    </>
  );
}
function Free({ t }: P) {
  const a = S(14), b = S(15);
  const open = easeOut(ramp(t, wordT(14, /free/) - 0.4, wordT(14, /free/) + 1.2));
  const clap = env(t, b - 0.2, 106, 0.3, 1);
  const into = ramp(t, b + 4.6, b + 7.6);
  return (
    <>
      <Portal x={540} y={620} r={280} t={t} open={open} />
      <Shelly x={lerp(720, 540, ramp(t, a, b + 6) )} y={lerp(980, 700, easeIn(into))} s={0.9 * (1 - 0.8 * into)} t={t} pose={t < b ? "float" : "wave"} o={1 - ramp(t, b + 7, b + 7.6)} />
      <WaveHand x={140} y={1000} s={0.9} t={t} clap={clap} o={clap} />
      <WaveHand x={940} y={1000} s={0.9} t={t} dir={-1} clap={clap} seed={2} o={clap} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Fish key={i} x={190 + i * 175} y={300 + Math.abs(Math.sin(t * 6 + i)) * -30} s={0.62} t={t} pom seed={i} color={[ORANGE, TEAL, MUSTARD, CORAL, MAGENTA][i]} o={env(t, b + 0.3 + i * 0.12, 106, 0.4, 1)} />
      ))}
    </>
  );
}

// BREATH 106.7 - 121.5: the whole ocean breathes; then a school of fish shows the way out
function Breath({ t }: P) {
  const inT = S(16), outT = S(17), ex = S(18);
  const breathe = t < outT ? easeInOut(ramp(t, inT - 0.2, inT + 2.4)) : 1 - easeInOut(ramp(t, outT - 0.2, outT + 2.6));
  const m = moonAt(t);
  const ring = 8;
  return (
    <>
      {/* a ring of jellies that breathes with the Moon */}
      {Array.from({ length: ring }).map((_, i) => {
        const a = (i / ring) * Math.PI * 2 + t * 0.15;
        const rr = 330 + 110 * breathe;
        return <LavaJelly key={i} x={m.x + Math.cos(a) * rr} y={m.y + Math.sin(a) * rr} size={90 + 30 * breathe} t={t} hue={i % 5} seed={i} rate={0.5} o={1 - ramp(t, ex - 0.6, ex + 0.4)} />;
      })}
      {/* breathing out: a stream of bubbles from the Moon */}
      {Array.from({ length: 16 }).map((_, i) => {
        const p = ramp(t, outT + i * 0.1, outT + i * 0.1 + 2.4);
        if (p <= 0 || p >= 1) return null;
        return <Bubble key={i} x={m.x + (rnd(i) - 0.5) * 260 * p} y={m.y + m.r * 0.4 - p * 600} r={14 + rnd(i, 2) * 22} o={1 - p} />;
      })}
      <Shelly x={540} y={1110} s={0.8} t={t} pose="sit" o={1 - ramp(t, ex + 0.5, ex + 1.5)} />
      {/* move toward the exit */}
      <ArrowSchool x={lerp(380, 470, ramp(t, ex, ex + 3))} y={820} t={t} s={1.25} o={env(t, ex - 0.2, 121.6, 0.6, 0.8)} />
      <Neon text="EXIT" x={540} y={600} size={130} color="120,255,180" t={t} t0={wordT(18, /exit/)} o={env(t, wordT(18, /exit/) - 0.05, 121.6, 0.05, 0.8)} flicker={0.15} />
      <Shelly x={lerp(300, 820, ramp(t, ex + 0.8, 121.4))} y={1100} s={0.75} t={t} pose="walk" o={env(t, ex + 0.7, 121.5, 0.4, 0.5)} />
    </>
  );
}

// LINGER 121.5 - 144.5: one more story, one more conversation, feelings, somewhere else
function Linger({ t }: P) {
  const st = S(19), cv = S(20), fe = S(21), sw = S(22);
  const sweep = easeIn(ramp(t, wordT(22, /else/) - 0.2, wordT(22, /else/) + 1.4));
  const sx = (x: number) => lerp(x, 820, sweep), sy = (y: number) => lerp(y, 560, sweep), ss = 1 - 0.85 * sweep;
  const scrollLen = 80 + 900 * easeOut(ramp(t, st + 0.5, cv + 3));
  const cvo = ramp(t, cv - 0.4, cv + 0.4);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "820px 560px", transform: `scale(${ss})`, opacity: 1 - ramp(t, sw + 2.8, sw + 3.4) }}>
        <Octopus x={300} y={640} s={1.0} t={t} talk={t < cv + 1 ? 1 : 0.3} />
        <Scroll x={760} y={860} len={scrollLen} t={t} o={1 - ramp(t, fe, fe + 1)} />
        <Clam x={330} y={980} s={1.05} t={t} talk={cvo * (Math.sin(t * 9) > 0 ? 1 : 0.3)} seed={2} o={cvo} />
        <Clam x={760} y={980} s={1.05} t={t} talk={cvo * (Math.sin(t * 9 + 2) > 0 ? 1 : 0.3)} seed={5} dir={-1} color="#9adfff" o={cvo} />
        {/* gossip bubbles between the clams */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const p = ((t - cv) * 0.6 + i / 6) % 1;
          if (t < cv) return null;
          return <Bubble key={i} x={lerp(i % 2 ? 700 : 390, 545, p)} y={900 - p * 330} r={22 + p * 30} o={cvo * (1 - p) * (1 - ramp(t, fe, fe + 0.8))} tint={i % 2 ? "255,190,230" : "190,240,255"} />;
        })}
        {/* natural feelings: hearts rise */}
        {Array.from({ length: 9 }).map((_, i) => {
          const p = ramp(t, fe + i * 0.3, fe + i * 0.3 + 4);
          if (p <= 0) return null;
          return <Heart key={i} x={200 + rnd(i, 3) * 680 + Math.sin(t * 2 + i) * 30} y={1000 - p * 600} s={0.6 + rnd(i, 4) * 0.6} o={Math.min(1, p * 4) * (p < 1 ? 1 : 0.8)} color={[MAGENTA, CORAL, "#ff8ad0"][i % 3]} />;
        })}
        <Shelly x={560} y={1100} s={0.8} t={t} pose="sit" look={1} />
      </div>
      {/* the "somewhere else" bubble that takes them all away */}
      {t > sw - 0.4 && (() => {
        const p = ramp(t, wordT(22, /else/) + 1.3, sw + 3.6);
        const r = 150 * ramp(t, sw - 0.4, sw + 0.4);
        return (
          <Bubble x={820 - p * 200} y={560 - p * 500} r={r} tint="255,200,240">
            <div style={{ position: "absolute", left: 0, top: r * 0.62, width: r * 2, textAlign: "center", fontFamily: ROUND, fontSize: 54, lineHeight: "58px", color: CREAM, textShadow: `3px 3px 0 ${MAGENTA}, 6px 6px 0 #2b0f45`, opacity: ramp(t, sw, sw + 0.4) }}>somewhere else</div>
          </Bubble>
        );
      })()}
    </>
  );
}

// HABITAT 144.5 - 165: inside the shell-house; then pull out to find it is on Shelly's back
function Habitat({ t }: P) {
  const back = S(26);
  const out = easeInOut(ramp(t, back - 0.4, back + 1.8));
  const bigS = 2.4, bx = 620, by = 1060;
  const w = windowAt(bx, by, bigS, 1);
  const lit = env(t, wordT(26, /habitat/) - 0.2, 163.5, 0.4, 1.0);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `540px 720px`, transform: `translate(${(w.x - 540) * out}px, ${(w.y - 720) * out}px) scale(${lerp(1, 23 * bigS / 440, out)})`, opacity: 1 - ramp(t, back + 1.2, back + 1.9) }}>
        <Room t={t} />
      </div>
      <Shelly x={bx} y={by} s={bigS} t={t} pose="sit" window={lit} o={ramp(t, back + 1.0, back + 1.8)} />
    </>
  );
}

// CLEANERS 165 - 186: shrimp clean around you; they dream of home; help them, by leaving
function Cleaners({ t }: P) {
  const a = S(27), dream = S(28), help = S(29), leave = S(30);
  const tip = ramp(t, help, leave + 1.6);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Shrimp key={i} x={180 + i * 330 + Math.sin(t * 1.3 + i) * 50} y={940 - (i === 1 ? 70 : 0)} s={1.3} t={t} dir={i % 2 ? -1 : 1} seed={i} tool={i === 1 ? "broom" : "mop"} sleep={i === 1 && t > dream - 0.3 && t < help + 1} />
      ))}
      {/* suds where they mop */}
      {Array.from({ length: 10 }).map((_, i) => <Bubble key={i} x={150 + i * 85 + Math.sin(t + i) * 10} y={1000 - ((t * 30 + i * 37) % 80)} r={10 + (i % 3) * 6} o={0.7} />)}
      {/* a shrimp's dream: a tiny house with its light on */}
      {(() => {
        const o = env(t, dream - 0.2, help + 1.2, 0.8, 0.8);
        if (o <= 0.01) return null;
        return (
          <>
            {[0, 1, 2].map((i) => <Bubble key={i} x={520 + i * 30} y={880 - i * 70} r={12 + i * 8} o={o} />)}
            <Bubble x={600} y={520} r={190} o={o} tint="255,220,170">
              <div style={{ position: "absolute", left: 0, top: 0, width: 380, height: 380 }}>
                <Svg x={190} y={210} w={260} h={260}>
                  <path d="M -80 100 L -80 -10 L 0 -80 L 80 -10 L 80 100 Z" fill={CORAL} stroke={INK} strokeWidth={7} />
                  <path d="M -100 0 L 0 -95 L 100 0" stroke={MAGENTA} strokeWidth={18} fill="none" strokeLinecap="round" />
                  <rect x={-50} y={10} width={44} height={44} fill="#ffd970" stroke={INK} strokeWidth={5} />
                  <rect x={18} y={36} width={36} height={64} fill={TEAL} stroke={INK} strokeWidth={5} />
                  <path d={star(70, -80, 18)} fill={MUSTARD} stroke={INK} strokeWidth={3} />
                </Svg>
              </div>
            </Bubble>
          </>
        );
      })()}
      {/* Shelly tiptoes out, between the shrimp */}
      <Shelly x={lerp(-120, 1250, tip)} y={1120} s={0.7} t={t * 0.6} pose="walk" o={t > help - 0.5 ? 1 : 0} />
      {/* the shrimp cheer when it goes */}
      {t > leave + 0.8 && [0, 1, 2].map((i) => <Heart key={i} x={180 + i * 330} y={880 - ramp(t, leave + 0.8, leave + 3) * 200} s={0.5} o={1 - ramp(t, leave + 2, leave + 3.5)} color={CORAL} />)}
    </>
  );
}

// SOLO 186 - 197.7: the trip. A tunnel of rings, the Moon dances, the whale circles
function Solo({ t }: P) {
  const m = moonAt(t);
  return (
    <>
      <Svg x={540} y={760} w={1400} h={1400} o={0.8} blend="screen">
        {Array.from({ length: 9 }).map((_, i) => {
          const p = ((t * 0.35 + i / 9) % 1);
          const r = 60 + p * p * 900;
          return <circle key={i} cx={Math.sin(t + p * 3) * 40 * p} cy={0} r={r} fill="none" stroke={[MUSTARD, ORANGE, MAGENTA, VIOLET, TEAL][i % 5]} strokeWidth={10 + p * 40} opacity={p < 0.1 ? p * 10 : 1 - p * 0.6} />;
        })}
      </Svg>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + t * 0.8;
        return <LavaJelly key={i} x={m.x + Math.cos(a) * 420} y={m.y + Math.sin(a) * 420 * 1.2} size={110} t={t} hue={i % 5} seed={i} rate={2} />;
      })}
      <GalaxyWhale x={540 + Math.cos(t * 0.55) * 360} y={760 + Math.sin(t * 0.55) * 600} len={520} t={t} dir={Math.sin(t * 0.55) > 0 ? -1 : 1} rot={Math.cos(t * 0.55) * 30} o={ramp(t, 187, 188.5)} />
      <Shelly x={540} y={1140} s={0.8} t={t} pose="dance" />
    </>
  );
}

// NEEDS 197.7 - 220.5: no drink, no new conversation, no chairs. Unless.
function Needs({ t }: P) {
  const d = S(31), c = S(32), ch = S(33), un = S(34);
  const drinkUp = easeIn(ramp(t, wordT(31, /drink/) - 0.2, c + 0.5));
  const phones = t > wordT(32, /conver/) - 0.1;
  // the chair tower to the Moon
  const n = 9;
  const pop = (i: number) => ramp(t, wordT(34, /spec/) + 1.2 + i * 0.12, wordT(34, /spec/) + 1.6 + i * 0.12);
  return (
    <>
      <OceanCocktail x={lerp(540, 760, drinkUp)} y={lerp(760, -200, drinkUp)} s={1.1 - 0.4 * drinkUp} t={t} rot={drinkUp * 40} o={ramp(t, d - 0.6, d)} />
      {/* the fish that will not start a new conversation */}
      <Fish x={300} y={820} s={1.4} t={t} color={TEAL} stripe={MUSTARD} phones={phones} o={env(t, c - 0.6, ch + 0.4, 0.5, 0.6)} />
      <Fish x={800} y={760} s={1.1} t={t} dir={-1} color={MAGENTA} stripe={MUSTARD} seed={3} o={env(t, c - 0.6, ch + 0.4, 0.5, 0.6)} />
      {phones && [0, 1, 2].map((i) => {
        const p = ((t - wordT(32, /conver/)) * 0.6 + i / 3) % 1;
        return <Bubble key={i} x={700 - p * 200} y={680 - p * 120} r={18 + p * 10} o={(1 - p) * env(t, c, ch + 0.2, 0.3, 0.5)} tint="255,190,230" />;
      })}
      {Array.from({ length: n }).map((_, i) => {
        const tin = ch + 0.3 + i * 0.32;
        const land = easeOut(ramp(t, tin, tin + 0.4));
        if (land <= 0) return null;
        const p = pop(i);
        if (p >= 1) return null;
        const wob = t > wordT(34, /Unless/) ? Math.sin(t * 6 + i) * i * 1.4 * ramp(t, un, un + 1) : 0;
        const y = 1090 - i * 96 - (1 - land) * 300;
        return p > 0 ? <Bubble key={i} x={540 + wob} y={y} r={40 + p * 40} o={1 - p} />
          : <Chair key={i} x={540 + wob + (i % 2 ? 14 : -14)} y={y} s={1.15} rot={(i % 2 ? 1 : -1) * 6 + wob * 0.5} color={[ORANGE, TEAL, MAGENTA, MUSTARD][i % 4]} />;
      })}
    </>
  );
}

// UNIVERSE 220.5 - 242.9: the star ribbon to a door; trust fall; the keys
function Universe({ t }: P) {
  const a = S(35), door = S(36), tr = S(37), keys = S(38), lock = S(39);
  const ride = easeInOut(ramp(t, a, door + 2.4));
  const x0 = 180, y0 = 1060, x1 = 760, y1 = 680;
  const rx = lerp(x0, x1, ride), ry = lerp(y0, y1, ride) - Math.sin(ride * Math.PI) * 260;
  const fall = ramp(t, wordT(37, /Trust/) + 0.1, wordT(37, /univ/) + 0.6);
  const sag = wobble(t, wordT(37, /univ/) + 0.6, 9, 2.5);
  const m = moonAt(t);
  const keyIn = easeInOut(ramp(t, keys - 0.3, wordT(39, /lock/)));
  const turn = ramp(t, wordT(39, /lock/), wordT(39, /lock/) + 0.6);
  const kx = lerp(1250, m.x + 60, keyIn), ky = lerp(-100, m.y - m.r * 0.62, keyIn);
  return (
    <>
      <StarRibbon t={t} x0={x0} y0={y0} x1={x1} y1={y1} o={env(t, a - 0.6, tr + 0.5, 0.6, 0.6)} />
      <Door x={760} y={680} s={1.0} t={t} open={ramp(t, door, door + 1)} o={env(t, a - 0.4, tr + 0.4, 0.6, 0.5)} />
      <Shelly x={rx} y={ry} s={0.8} t={t} pose="float" rot={Math.sin(t * 2) * 8} o={1 - ramp(t, door + 1.8, door + 2.3)} />
      {/* trust the universe: a fall backwards, into a net of stars */}
      <StarNet x={540} y={980} w={700} t={t} sag={Math.max(0, fall >= 1 ? 0.6 + sag * 0.8 : 0)} o={env(t, tr - 0.5, keys + 0.3, 0.5, 0.6)} />
      <Shelly x={540} y={lerp(380, 1010 + (fall >= 1 ? sag * 40 : 0), easeIn(fall))} s={0.85} t={t} pose={fall >= 1 ? "sleep" : "fall"} rot={fall < 1 ? 180 * fall : 170} o={env(t, tr - 0.3, keys + 0.3, 0.3, 0.6)} />
      {/* the comet key slides into the Moon */}
      <CometKey x={kx} y={ky} s={0.9} t={t} rot={lerp(-35, 0, keyIn) + turn * 90} tail={1 - turn} o={env(t, keys - 0.4, 242.4, 0.4, 0.8)} />
    </>
  );
}

// FORTH 242.9 - 259.5: everyone migrates along a wave into the distance
function Forth({ t }: P) {
  const a = S(40), wl = S(41), el = S(42);
  const crowd = [
    (x: number, y: number, s: number, i: number) => <Fish key={i} x={x} y={y} s={0.8 * s} t={t} seed={i} color={[ORANGE, TEAL, MUSTARD][i % 3]} stripe={MAGENTA} />,
    (x: number, y: number, s: number, i: number) => <Seahorse key={i} x={x} y={y} s={0.8 * s} t={t} seed={i} color={i % 2 ? CORAL : MUSTARD} />,
    (x: number, y: number, s: number, i: number) => <LavaJelly key={i} x={x} y={y - 40 * s} size={110 * s} t={t} seed={i} hue={i % 5} />,
    (x: number, y: number, s: number, i: number) => <Shrimp key={i} x={x} y={y} s={0.7 * s} t={t} seed={i} tool="none" />,
    (x: number, y: number, s: number, i: number) => <Clam key={i} x={x} y={y} s={0.7 * s} t={t} seed={i} talk={0.4} />,
  ];
  // the road: a wave rising from the front-left to a vanishing point by the Moon
  const road = (u: number) => ({ x: lerp(-80, 760, u) + Math.sin(u * 7 - t * 0.6) * 90 * (1 - u), y: lerp(1120, 420, Math.pow(u, 0.8)), s: lerp(1.4, 0.15, Math.pow(u, 0.7)) });
  const goEl = ramp(t, wordT(42, /else/), wordT(42, /else/) + 2.5);
  const pts: Pt[] = Array.from({ length: 12 }).map((_, k) => { const r = road(k / 11); return [r.x, r.y] as Pt; });
  return (
    <>
      <Svg x={540} y={960} w={1080} h={1920} o={0.8}><g transform="translate(-540 -960)">
        <path d={curve(pts)} stroke="rgba(120,230,255,0.35)" strokeWidth={120} fill="none" strokeLinecap="round" />
        <path d={curve(pts)} stroke="rgba(255,230,160,0.55)" strokeWidth={14} fill="none" strokeDasharray="30 26" strokeDashoffset={-t * 60} strokeLinecap="round" />
      </g></Svg>
      {Array.from({ length: 11 }).map((_, i) => {
        const u = ((t - a + 4) * 0.045 + i / 11) % 1;
        const r = road(u);
        const o = Math.min(1, (1 - u) * 6) * Math.min(1, u * 20) * (1 - goEl);
        if (o <= 0.01) return null;
        return <div key={i} style={{ opacity: o }}>{crowd[i % crowd.length](r.x, r.y, r.s, i)}</div>;
      })}
      {/* be elsewhere: every guest pops into a bubble and floats off */}
      {goEl > 0 && Array.from({ length: 11 }).map((_, i) => {
        const p = ramp(t, wordT(42, /else/) + i * 0.1, wordT(42, /else/) + i * 0.1 + 4);
        return <Bubble key={i} x={100 + rnd(i, 9) * 880} y={1000 - rnd(i, 4) * 300 - p * 900} r={30 + rnd(i, 2) * 40} o={(1 - p) * ramp(t, wordT(42, /else/), wordT(42, /else/) + 0.4)} />;
      })}
      <Shelly x={300} y={1100} s={1.0} t={t} pose={t > wl - 0.3 && t < el ? "wave" : "walk"} dir={1} o={1 - ramp(t, 256, 258.8)} />
    </>
  );
}

// CODA 259.5 - end: Seriously. Go home.
function Coda({ t }: P) {
  const se = S(43), gh = S(44), drop = 267.35;
  const lit = ramp(t, drop - 0.1, drop + 0.25);
  const sx = 540, sy = 1110;
  const party = ramp(t, drop, drop + 1.5) * (1 - ramp(t, 287, 292));
  const whaleUp = ramp(t, drop + 1, drop + 13);
  return (
    <>
      {/* the party comes back for one last song, now that Shelly is home */}
      {party > 0 && (
        <>
          <GalaxyWhale x={lerp(-500, 1500, whaleUp)} y={lerp(1000, 200, whaleUp)} len={1000} t={t} rot={-24} o={party} />
          {Array.from({ length: 8 }).map((_, i) => (
            <LavaJelly key={i} x={90 + i * 130} y={1010 - ((t * (40 + i * 7) + i * 140) % 430)} size={80 + (i % 3) * 30} t={t} hue={i % 5} seed={i} hat={i % 3 === 0} o={party} rate={2} />
          ))}
          <DiscoUrchin x={190} y={480 + Math.sin(t * 2) * 30} r={70} t={t} o={party} />
          <Fish x={(t * 200) % 1500 - 200} y={740} s={0.9} t={t} pom color={MUSTARD} o={party} />
          <Seahorse x={900} y={860 + Math.sin(t * 3) * 30} s={0.9} t={t} o={party} />
        </>
      )}
      <Glow x={sx} y={sy - 130} r={420} color="255,190,110" o={0.5 * lit * (1 - ramp(t, 292, 297))} />
      <Shelly x={sx} y={sy} s={1.3} t={t} pose={t < WT(44, 1) - 0.1 ? "sit" : "hide"} window={lit} smoke={party > 0 ? 1 : 0} o={1} />
      {t > drop && t < drop + 1.4 && [0, 1, 2, 3].map((i) => {
        const p = ramp(t, drop + i * 0.12, drop + i * 0.12 + 1.2);
        const w = windowAt(sx, sy, 1.3);
        return <div key={i} style={{ position: "absolute", left: w.x - 40 - p * 400, top: w.y - 40 - p * 400, width: 80 + p * 800, height: 80 + p * 800, borderRadius: "50%", border: `${10 * (1 - p)}px solid rgba(255,220,140,${1 - p})` }} />;
      })}
      <Neon text="GOODNIGHT" x={540} y={760} size={100} color="255,190,120" t={t} t0={291.2} o={ramp(t, 291, 292)} flicker={0.1} />
    </>
  );
}

// ------------------------------------------------------------------ the running order
type Scene = { a: number; b: number; C: (p: P) => React.ReactElement; tone: string; fade?: number };
const SCENES: Scene[] = [
  { a: 0, b: 38.5, C: Party, tone: "sunset" },
  { a: 36.5, b: 54.0, C: Migration, tone: "sea" },
  { a: 53.6, b: 65.3, C: Gather, tone: "sea" },
  { a: 65.0, b: 70.4, C: Vast, tone: "cosmic" },
  { a: 70.2, b: 81.6, C: Closing, tone: "dusk" },
  { a: 81.4, b: 86.8, C: Release, tone: "dusk" },
  { a: 86.6, b: 92.4, C: Nothing, tone: "dusk" },
  { a: 92.2, b: 106.0, C: Free, tone: "sunset" },
  { a: 105.8, b: 121.6, C: Breath, tone: "breath" },
  { a: 121.0, b: 144.4, C: Linger, tone: "dusk" },
  { a: 144.0, b: 165.0, C: Habitat, tone: "amber" },
  { a: 164.6, b: 186.4, C: Cleaners, tone: "mint" },
  { a: 185.8, b: 197.6, C: Solo, tone: "acid" },
  { a: 197.2, b: 220.4, C: Needs, tone: "acid" },
  { a: 220.0, b: 242.8, C: Universe, tone: "cosmic" },
  { a: 242.4, b: 259.4, C: Forth, tone: "sunset" },
  { a: 259.2, b: 299, C: Coda, tone: "grey" },
];
const toneAt = (t: number) => {
  if (t >= 266.5 && t < 299) return "sunset";
  return SCENES.find((s) => s.a <= t && t < s.b)?.tone ?? "sunset";
};

function Video() {
  const t = useT();
  const frame = useCurrentFrame();
  const m = moonAt(t);
  const grey = ramp(t, 259.3, 259.6) * (1 - ramp(t, 267.2, 267.5));
  const fz = WT(3, 0) + 0.2, go = S(4);
  const groundT = t >= fz && t < go ? fz : t;   // the sea holds its breath too
  const drops = [S(4), 186.0, 267.35];
  const flash = Math.max(...drops.map((d) => (t >= d ? Math.exp(-(t - d) * 5) * 0.7 : 0)));
  const sway = Math.sin(t * 0.21) * 0.6;
  return (
    <AbsoluteFill style={{ background: "#0a0420", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      <Liquid t={groundT} filter={t >= fz && t < go ? `saturate(${1 - 0.5 * ramp(t, fz, fz + 1)})` : undefined} />
      <Cam zoom={1 + 0.012 * pulse(t, 5, DOWNBEATS)} rot={sway}>
        <Moon x={m.x} y={m.y} r={m.r} t={t} o={m.o} mood={moodAt(t)} keyhole={ramp(t, S(38) - 0.5, S(38) + 0.5) * (1 - ramp(t, 241, 242.5))} rot={t >= 186 && t < 197.6 ? Math.sin(t * 3.2) * 14 : 0} />
        {SCENES.map((s, i) => {
          const f = s.fade ?? 0.4;
          if (t < s.a || t >= s.b) return null;
          const o = smooth(ramp(t, s.a, s.a + f)) * (1 - smooth(ramp(t, s.b - f, s.b)));
          return <Layer key={i} style={{ opacity: i === 0 ? (t < s.b - f ? 1 : o) : o }}><s.C t={t} /></Layer>;
        })}
      </Cam>
      <Tide t={t} grey={grey} />
      <LiquidLyric t={t} tone={grey > 0.5 ? "grey" : toneAt(t)} />
      <Flash amount={flash} />
      <Atmos frame={frame} vignette={0.5} grain={0.22} />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="music-video" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(END * FPS)} />);

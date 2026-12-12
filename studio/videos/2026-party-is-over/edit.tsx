// The Party Is Over: last call at the Abyssal Ballroom. One scene per lyric idea, dissolving into the next;
// the liquid ground (art/gen2.py) carries the palette and breath; the HUD carries the running state
// (the closing clock and the guests remaining). See NOTES.md for the idea and the scene list.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import {
  Atmos, Bloom, CORAL, Cam, CREAM, END, FANCY, Flash, Fonts, GOLD, Glow, Hud, LINES, Layer, Liquid, Lyric, Plate, S, SERIF, WT,
  between, clamp, easeInOut, easeOut, env, lerp, pulse, ramp, rnd, smooth, useT, wander, wordT,
} from "./lib";
import { Bubbles, Diatoms, HUES, Hue, Jelly, JellyKind, Kelp, Radiolarian, Snow, Usher, Whale } from "./creatures";
import {
  Ballroom, Belonging, Buffet, Chair, Chart, Clam, CoatStand, Cocktail, Current, Door, Dream, Fish, Form, Fridge, Gate, Habitat,
  Houseplant, Keyring, Lantern, Mandala, MemoryBubble, Memory, MoonLock, Nudibranch, NouveauCard, Octopus, Planet, ScallopBed,
  SeaStar, Shrimp, Sortie, SpecimenPlate, Speech, Tubes,
} from "./props";

const FPS = 30;

// ------------------------------------------------------------------ the running state
const GUESTS: [number, number][] = [[0, 214], [31.6, 214], [34, 201], [45, 188], [60, 171], [75, 143], [97, 112], [100.5, 96], [118, 81], [143, 57], [162, 33], [181.8, 14], [182.6, 0]];
function guests(t: number) {
  if (t >= 258.64 && t < 268) return "1 (you)";
  let v = GUESTS[0][1];
  for (let i = 1; i < GUESTS.length; i++) {
    const [a, va] = GUESTS[i - 1], [b, vb] = GUESTS[i];
    if (t >= a && t < b) v = va + (vb - va) * smooth(ramp(t, a, b));
    if (t >= b) v = vb;
  }
  return String(Math.round(v));
}
function clock(t: number) {
  const m = 47 + Math.min(13, Math.floor((t / END) * 13.6));
  return m >= 60 ? "3:00 AM" : `2:${m} AM`;
}

// lyric line indices (see data/lyrics.json)
const L = {
  journey: 0, moment: 1, evening: 2, andNow: 3, goHome: 4, humpback: 5, migration: 6, gather: 7, locate: 8, coat: 9, vast: 10, closing: 11,
  release: 12, nothing: 13, free: 14, encourage: 15, inhale: 16, exhale: 17, exit: 18, story: 19, convo: 20, feelings: 21, elsewhere: 22,
  bed: 23, fridge: 24, plants: 25, habitat: 26, notice: 27, dream: 28, help: 29, leaving: 30, drink: 31, newConvo: 32, chairs: 33, unless: 34,
  guiding: 35, door: 36, trust: 37, keys: 38, lock: 39, forth: 40, well: 41, beElsewhere: 42, seriously: 43, goHome2: 44,
};

// ------------------------------------------------------------------ shared pieces
type Guest = { x: number; y: number; size: number; hue: Hue; kind: JellyKind; seed: number; hat?: boolean };
const PARTY: Guest[] = [
  { x: 250, y: 830, size: 170, hue: HUES.rose, kind: "desmonema", seed: 3, hat: true },
  { x: 830, y: 790, size: 150, hue: HUES.aqua, kind: "cyanea", seed: 4, hat: true },
  { x: 430, y: 1010, size: 120, hue: HUES.gold, kind: "aurelia", seed: 5 },
  { x: 700, y: 1040, size: 130, hue: HUES.violet, kind: "desmonema", seed: 6, hat: true },
  { x: 120, y: 620, size: 96, hue: HUES.lime, kind: "cyanea", seed: 7 },
  { x: 950, y: 560, size: 90, hue: HUES.rose, kind: "aurelia", seed: 8 },
];
/** the party guests dancing: a small bob on each beat, a slow wander */
function Guests({ t, list = PARTY, drift = 0, toward = [540, 860], leave = 0, lit = 1, o = 1 }: { t: number; list?: Guest[]; drift?: number; toward?: number[]; leave?: number; lit?: number; o?: number }) {
  return (
    <>
      {list.map((g, i) => {
        const lk = clamp(leave * 1.4 - i * 0.08);
        const x = lerp(g.x + wander(t * 0.7, g.seed) * 30, toward[0], easeInOut(lk));
        const y = lerp(g.y + wander(t * 0.5, g.seed + 3) * 20 - 14 * pulse(t, 5), toward[1], easeInOut(lk));
        return <Jelly key={i} x={x} y={y} size={g.size * (1 - 0.6 * lk)} t={t} seed={g.seed} hue={g.hue} kind={g.kind} hat={g.hat} o={o * (1 - smooth(ramp(lk, 0.85, 1)))} lit={lit} drift={drift} />;
      })}
    </>
  );
}
const LANTERN_X = [150, 270, 390, 480, 600, 690, 810, 930];
function Lanterns({ t, on, y = 430, flick }: { t: number; on: number; y?: number; flick?: number }) {
  return (
    <>
      {LANTERN_X.map((x, i) => {
        const lit = clamp(on - i);
        const fl = flick === i ? (Math.sin(t * 40) > 0 ? 1 : 0.2) : 1;
        return <Lantern key={i} x={x} y={y - 220 + Math.abs(i - 3.5) * 40} cord={180 + (i % 3) * 50} s={48} t={t} lit={lit * fl} seed={i} />;
      })}
    </>
  );
}
/** a river of guest lights streaming along a path from (x0,y0) to (x1,y1) */
function River({ t, x0, y0, x1, y1, n = 46, o = 1, speed = 0.12, bend = 220, palette = ["255,150,210", "127,246,230", "255,214,120", "200,170,255"] }: { t: number; x0: number; y0: number; x1: number; y1: number; n?: number; o?: number; speed?: number; bend?: number; palette?: string[] }) {
  if (o <= 0.01) return null;
  const ds: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const p = (t * speed + rnd(i, 3)) % 1;
    const off = (rnd(i, 4) - 0.5) * 120;
    const x = lerp(x0, x1, p) + Math.sin(p * Math.PI * 2 + t * 0.4) * bend + off;
    const y = lerp(y0, y1, p) + Math.cos(p * Math.PI + i) * 30 + off * 0.4;
    const r = 5 + rnd(i, 5) * 9;
    const col = palette[i % palette.length];
    const a = Math.sin(p * Math.PI);
    ds.push(<div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: `rgba(${col},${0.9 * a})`, boxShadow: `0 0 ${r * 3}px ${r}px rgba(${col},${0.5 * a})` }} />);
  }
  return <Layer style={{ opacity: o, mixBlendMode: "screen" }}>{ds}</Layer>;
}


// ------------------------------------------------------------------ ambient life under every ocean scene: far jellies drifting, kelp swaying
const FAR: { y: number; size: number; speed: number; seed: number; hue: string; kind: JellyKind }[] = [
  { y: 520, size: 60, speed: 22, seed: 91, hue: "aqua", kind: "desmonema" },
  { y: 980, size: 46, speed: -16, seed: 92, hue: "rose", kind: "cyanea" },
  { y: 700, size: 34, speed: 12, seed: 93, hue: "gold", kind: "aurelia" },
  { y: 1300, size: 54, speed: -20, seed: 94, hue: "violet", kind: "desmonema" },
];
function Ambient({ t }: { t: number }) {
  const off = t >= S(L.seriously) && t < S(L.goHome2);
  const space = t > 219.5 && t < 258.6;
  const end = 1 - smooth(ramp(t, 288, 292));
  if (off || end <= 0.01) return null;
  const kelp = (1 - env(t, 219.5, 258.6, 1.2, 1.2)) * end;
  const home = env(t, 143.5, 163.5, 1, 1);
  const kc = home > 0.5 ? ["#ffd08a", "#ff9f7a"] : ["#7fe0a8", "#ff9fd0"];
  return (
    <Layer>
      {FAR.map((f, i) => {
        const x = ((rnd(i, 7) * 1400 + t * f.speed) % 1400 + 1400) % 1400 - 160;
        return <Jelly key={i} x={x} y={f.y + wander(t * 0.4, i) * 60} size={f.size} t={t} seed={f.seed} hue={space ? HUES.white : HUES[f.hue]} kind={f.kind} o={0.75 * end} lit={0.8} rate={0.35} drift={f.speed > 0 ? -0.4 : 0.4} />;
      })}
      {kelp > 0.01 && <>
        <Kelp x={40} y={1960} h={1050} t={t} seed={1} color={kc[0]} o={kelp} />
        <Kelp x={130} y={1980} h={720} t={t} seed={3} color={kc[1]} o={0.85 * kelp} w={0.8} />
        <Kelp x={1040} y={1960} h={980} t={t} seed={2} color={kc[1]} o={kelp} />
        <Kelp x={950} y={1990} h={640} t={t} seed={4} color={kc[0]} o={0.85 * kelp} w={0.8} />
      </>}
    </Layer>
  );
}

// ------------------------------------------------------------------ the scenes
type SceneFn = (p: { t: number }) => React.ReactNode;
type Scene = { a: number; b: number; fi?: number; fo?: number; C: SceneFn };

const MEMS: { k: Memory; at: number; x: number; r: number }[] = [
  { k: "karaoke", at: 11.9, x: 300, r: 110 }, { k: "conga", at: 13.2, x: 760, r: 115 }, { k: "disco", at: 14.6, x: 520, r: 100 },
  { k: "love", at: 16.4, x: 220, r: 105 }, { k: "spill", at: 18.6, x: 820, r: 100 }, { k: "limbo", at: 20.3, x: 470, r: 110 },
];

// ARRIVAL: the descent into the ballroom, the title, the memories, the held breath, "go home."
const Arrival: SceneFn = ({ t }) => {
  const freeze = between(t, S(L.andNow) + 0.0, S(L.goHome)) ? WT(L.andNow, 1) : null;
  const tf = freeze !== null && t > freeze ? freeze : t;              // "And now..." everything holds still
  const desc = easeInOut(ramp(t, 0, 11));
  const goK = smooth(ramp(t, S(L.goHome), S(L.goHome) + 2.5));
  return (
    <>
      <Cam zoom={lerp(1.6, 1.0, desc) + 0.04 * smooth(ramp(t, 24, 31))} cy={760} dy={lerp(-420, 0, desc)}>
        <Ballroom t={tf} lit={1} />
        <Lanterns t={tf} on={8 - goK} />
        <Radiolarian x={540} y={740} r={80} t={tf} beams={0.55 * (1 - 0.6 * goK)} color={goK > 0.5 ? "#b8ffcc" : "#bff8ff"} glow={goK > 0.5 ? "rgba(140,255,170,0.9)" : undefined} />
        <Guests t={tf} leave={goK * 0.35} toward={[540, 900]} />
        {MEMS.map((m, i) => {
          if (t < m.at) return null;
          const age = tf - m.at;
          return <MemoryBubble key={i} x={m.x + Math.sin(tf * 0.8 + i) * 30} y={1120 - age * 95} r={m.r * easeOut(ramp(t, m.at, m.at + 0.8))} t={tf} kind={m.k} seed={i} o={1 - smooth(ramp(age, 7, 9.5))} />;
        })}
        <Diatoms t={tf} n={22} o={1 - goK * 0.5} />
      </Cam>
      {freeze !== null && t > freeze && <Usher x={540} y={760} s={1.3} t={t} pose="float" look={0} o={env(t, freeze, S(L.goHome) + 3, 0.8, 0.8)} />}
      {t >= S(L.goHome) && <Usher x={540 - 260 * goK} y={760 + 120 * goK} s={1.3 - 0.3 * goK} t={t} pose="point" o={1 - smooth(ramp(t, 35.5, 37.5))} />}
      <Sortie x={540} y={980} s={0.65} t={t} o={goK * (1 - smooth(ramp(t, 36, 38)))} lit={goK} />
      <Flash amount={0.18 * Math.exp(-Math.max(0, t - WT(L.goHome, 1)) * 3) * (t > WT(L.goHome, 1) ? 1 : 0)} color="#c8ffd8" />
      <Bloom text={"THE PARTY\nIS OVER"} y={410} size={118} t={t} t0={0.6} o={1 - smooth(ramp(t, 9.5, 11.2))} />
      <Snow t={t} n={50} up={t < 11 ? 1 : 0} speed={t < 11 ? 3 : 1} />
    </>
  );
};

// MIGRATION: the whale, the chart, belongings, companions, coats, the vastness, the closing clam
const WhaleIn: SceneFn = ({ t }) => {
  const x = lerp(1380, -620, ramp(t, 37.5, 53.5));
  const parted = smooth(ramp(t, 39, 44));
  return (
    <>
      <Ballroom t={t} lit={0.4} o={0.35} />
      {PARTY.slice(0, 4).map((g, i) => <Jelly key={i} x={g.x + (g.x < 540 ? -1 : 1) * 160 * parted} y={g.y - 120 - 60 * parted * (i % 2)} size={g.size * 0.8} t={t} seed={g.seed} hue={g.hue} kind={g.kind} hat={g.hat} o={0.9} />)}
      <Whale x={x} y={830 + wander(t * 0.3, 2) * 30} len={980} t={t} dir={-1} swim={0.18} mouth={0.3 * Math.sin(t)} />
      <Plate x={540} y={430} fig="MEGAPTERA NOVAEANGLIAE" latin="the majestic humpback" o={env(t, WT(L.humpback, 2), S(L.migration) + 0.2, 0.6, 0.5)} />
      <Snow t={t} n={55} />
    </>
  );
};
const Migration: SceneFn = ({ t }) => (
  <>
    <Whale x={lerp(600, -300, ramp(t, 46, 56))} y={1080} len={520} t={t} dir={-1} swim={0.18} o={0.45} />
    <Chart x={540} y={760} t={t} k={ramp(t, S(L.migration) + 0.5, WT(L.migration, 6) + 1.5)} o={easeOut(ramp(t, 47.6, 48.4))} />
    <Snow t={t} n={40} />
  </>
);
const Gather: SceneFn = ({ t }) => {
  const k = easeInOut(ramp(t, S(L.gather) + 0.1, S(L.gather) + 2.4));
  const items: { kind: "clutch" | "pearl" | "shades" | "hat" | "shoe"; x: number; y: number }[] = [
    { kind: "clutch", x: 160, y: 520 }, { kind: "shades", x: 900, y: 600 }, { kind: "pearl", x: 120, y: 1000 }, { kind: "hat", x: 930, y: 1000 }, { kind: "shoe", x: 540, y: 1120 },
  ];
  return (
    <>
      <Jelly x={540} y={600} size={240} t={t} seed={3} hue={HUES.rose} kind="desmonema" hat={false} />
      {items.map((it, i) => {
        const ki = clamp(k * 1.3 - i * 0.07);
        const tx = 330 + i * 100, ty = 880 + (i % 2) * 90;
        return <Belonging key={i} kind={it.kind} x={lerp(it.x, tx, easeInOut(ki))} y={lerp(it.y, ty, easeInOut(ki)) + Math.sin(t * 2 + i) * 8} s={1.5 - 0.3 * ki} t={t} rot={Math.sin(t + i) * 12} />;
      })}
      <Snow t={t} n={40} />
    </>
  );
};
const Locate: SceneFn = ({ t }) => {
  const sweep = Math.sin((t - S(L.locate)) * 1.3 - 0.8);
  const meet = easeInOut(ramp(t, WT(L.locate, 2) - 0.3, WT(L.locate, 2) + 1.6));
  const ang = -20 + sweep * 28;
  return (
    <>
      <Layer style={{ background: "rgba(2,6,16,0.45)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
        <defs><radialGradient id="cone" cx={190} cy={930} r={1000} gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="rgba(255,200,170,0.6)" /><stop offset="100%" stopColor="rgba(255,200,170,0)" /></radialGradient></defs>
        <path d={`M 190 930 L ${190 + Math.cos(((ang - 13) * Math.PI) / 180) * 1100} ${930 + Math.sin(((ang - 13) * Math.PI) / 180) * 1100} L ${190 + Math.cos(((ang + 13) * Math.PI) / 180) * 1100} ${930 + Math.sin(((ang + 13) * Math.PI) / 180) * 1100} Z`} fill="url(#cone)" />
      </svg>
      <Jelly x={lerp(290, 470, meet)} y={lerp(600, 680, meet)} size={150} t={t} seed={4} hue={HUES.aqua} kind="cyanea" drift={0.3 * meet} />
      <Jelly x={lerp(820, 610, meet)} y={lerp(760, 690, meet)} size={150} t={t} seed={9} hue={HUES.rose} kind="desmonema" drift={-0.3 * meet} />
      <Usher x={150} y={940} s={1.0} t={t} pose="reach" />
      <Plate x={540} y={420} fig="FIG. 9" latin="companions, located" o={env(t, WT(L.locate, 2) + 0.4, S(L.coat), 0.5, 0.4)} />
      <Snow t={t} n={30} />
    </>
  );
};
const Coat: SceneFn = ({ t }) => (
  <>
    <CoatStand x={430} y={760} t={t} taken={ramp(t, WT(L.coat, 2) - 0.1, WT(L.coat, 2) + 1.6)} />
    <Jelly x={790} y={560 + Math.sin(t) * 10} size={140} t={t} seed={7} hue={HUES.lime} kind="cyanea" />
    <Fish x={180 + (t - 60) * 30} y={1000} t={t} s={0.8} color="#ffe0a0" seed={2} />
    <Snow t={t} n={30} />
  </>
);
const Vast: SceneFn = ({ t }) => {
  const k = easeInOut(ramp(t, S(L.vast) - 0.2, WT(L.vast, 3) + 0.6));
  return (
    <>
      <Cam zoom={lerp(1, 0.1, k)} cx={540} cy={820}>
        <Ballroom t={t} />
        <Lanterns t={t} on={6} />
        <Radiolarian x={540} y={640} r={84} t={t} beams={0.3} />
        <Guests t={t} />
      </Cam>
      <Glow x={540} y={820} r={160 * (0.4 + k)} color="255,220,160" o={0.5 * k} />
      <Whale x={lerp(1300, -900, ramp(t, 65.5, 71.5))} y={600} len={1500} t={t} dir={-1} swim={0.12} o={0.92} fill="rgba(2,10,24,0.92)" />
      <Snow t={t} n={70} speed={0.5} />
    </>
  );
};
const Closing: SceneFn = ({ t }) => {
  const c = ramp(t, WT(L.closing, 1), 79.5);
  return (
    <>
      <Whale x={lerp(-300, 1500, ramp(t, 72, 84))} y={420} len={560} t={t} dir={1} swim={0.15} o={0.35} />
      <Clam x={540} y={860} w={860} t={t} close={c} sign={env(t, WT(L.closing, 4) - 0.1, 81.4, 0.4, 0.6)} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = ((t - 70.5) * 0.25 + i / 6) % 1;
        const side = i % 2 ? 1 : -1;
        return <Fish key={i} x={540 + side * p * 620} y={860 + (i - 2.5) * 14 - p * 60} s={0.55 + p * 0.4} t={t} dir={side} color={["#ffc2ea", "#b8fff4", "#ffe6b0"][i % 3]} seed={i} o={Math.sin(p * Math.PI) * (1 - smooth(ramp(c, 0.6, 0.9)))} />;
      })}
      <Snow t={t} n={40} />
    </>
  );
};

// RELEASE
const Release: SceneFn = ({ t }) => {
  const peel = ramp(t, S(L.release) + 0.2, WT(L.release, 5) + 0.6);
  const up = easeInOut(ramp(t, WT(L.release, 5) + 0.5, 87.2));
  return (
    <>
      <Cam zoom={1.25} cy={1100}><Ballroom t={t} lit={0.6} /></Cam>
      <SeaStar x={540 + up * 60} y={960 - up * 430} s={170} t={t} peel={peel} />
      {[0, 1].map((i) => <Jelly key={i} x={[200, 880][i]} y={[1020, 980][i] - up * 200} size={70} t={t} seed={20 + i} kind="aurelia" hue={i ? HUES.violet : HUES.aqua} />)}
      <Plate x={540} y={420} fig="FIG. 7 · ASTERIAS TENAX" latin="(the one who stays)" o={env(t, S(L.release) + 0.6, S(L.nothing) - 0.2, 0.6, 0.5)} />
      <Snow t={t} n={40} />
    </>
  );
};
const Nothing: SceneFn = ({ t }) => (
  <>
    <Lanterns t={t} on={3} flick={2} y={480} />
    <Radiolarian x={760} y={560} r={60} t={t * 0.4} beams={0} color="#8aa0a8" glow="rgba(120,140,150,0.4)" o={0.7} />
    <Buffet x={540} y={930} t={t} roll={ramp(t, WT(L.nothing, 2), S(L.free) - 0.2)} />
    <Snow t={t} n={30} speed={0.6} />
  </>
);
const Free: SceneFn = ({ t }) => {
  const open = ramp(t, S(L.free) + 0.3, WT(L.free, 4) + 0.4);
  return (
    <>
      <Gate x={540} y={800} t={t} open={open} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const p = clamp((t - (S(L.free) + 1.0) - i * 0.35) * 0.32);
        return <Fish key={i} x={540 + (i - 3.5) * 40 * p + Math.sin(t * 2 + i) * 10} y={820 + (rnd(i, 4) - 0.5) * 200 + p * 320} s={0.5 + p * 1.6} t={t} dir={i % 2 ? 1 : -1} color={["#ffc2ea", "#b8fff4", "#ffe6b0", "#e2d0ff"][i % 4]} seed={i} o={smooth(ramp(p, 0, 0.1)) * (1 - smooth(ramp(p, 0.8, 1)))} />;
      })}
      <Snow t={t} n={30} />
    </>
  );
};
const Encourage: SceneFn = ({ t }) => (
  <>
    <Usher x={540} y={720} s={2.0} t={t} pose="cheer" />
    <Diatoms t={t + 3} n={34} o={smooth(ramp(t, WT(L.encourage, 3), WT(L.encourage, 3) + 0.3))} seed={4} fall={2.5} />
    <Bloom text={"WE ENCOURAGE IT"} y={440} size={74} t={t} t0={WT(L.encourage, 3) - 0.1} stagger={0.03} color="#ffe6b0" glow="255,122,92" />
    <Snow t={t} n={30} />
  </>
);

// BREATH: the mandala inhales and exhales; lanternfish arrows to the exit
const Breath: SceneFn = ({ t }) => {
  const inn = easeInOut(ramp(t, S(L.inhale), WT(L.inhale, 1) + 1.0));
  const out = easeInOut(ramp(t, S(L.exhale), S(L.exhale) + 2.6));
  const br = (1 + 0.04 * Math.sin(t * 0.8)) * (1 + 0.38 * inn - 0.48 * out);
  return (
    <>
      <Mandala x={540} y={800} r={250} t={t} breath={br} o={easeOut(ramp(t, 100.8, 103.5))} />
      <Bubbles t={t} x={540} y={1150} w={500} n={16} o={smooth(ramp(t, S(L.exhale), S(L.exhale) + 0.6))} rise={260} h={900} />
      <Usher x={540} y={1050} s={0.8} t={t} pose="deadpan" />
      <Snow t={t} n={40} speed={0.5} />
    </>
  );
};
const Exit: SceneFn = ({ t }) => {
  const k = t - S(L.exit);
  return (
    <>
      <Sortie x={800} y={780} t={t} s={0.95} />
      {[0, 1, 2].map((g) => [0, 1, 2, 3, 4].map((j) => {
        const off = [[0, 0], [-60, -46], [-60, 46], [-120, -92], [-120, 92]][j];
        const x = -200 + ((k * 210 + g * 330) % 1100) + off[0];
        const y = 640 + g * 160 + off[1] * 0.8 + Math.sin(t * 2 + g) * 12;
        return <Fish key={`${g}-${j}`} x={x} y={y} s={0.55} t={t} seed={g * 5 + j} color={["#bff8ff", "#ffe6b0", "#ffc2ea"][g]} o={clamp(x / 140) * (1 - smooth(ramp(x, 620, 760)))} />;
      }))}
      <Usher x={160} y={1000} s={0.9} t={t} pose="point" />
      <Snow t={t} n={30} />
    </>
  );
};

// LINGER: one more story, one more conversation, natural feelings, somewhere else
const Story: SceneFn = ({ t }) => (
  <>
    <Octopus x={480} y={830} s={1.25} t={t} />
    <Speech x={640} y={440} text="…and THEN—" t={t} t0={WT(L.story, 6)} w={380} tail={-1} />
    <Speech x={380} y={560} text="wait, it gets better" t={t} t0={WT(L.story, 9) + 0.3} w={430} tail={1} size={42} />
    <Usher x={880} y={930} s={0.85} t={t} pose="point" dir={-1} look={-1} />
    <Snow t={t} n={30} />
  </>
);
const CHAT = [["so anyway—", 0.6, -1], ["which reminds me", 1.9, 1], ["one more thing", 3.2, -1], ["ok but LISTEN", 4.4, 1], ["…", 5.6, -1]] as const;
const Convo: SceneFn = ({ t }) => {
  const k = t - S(L.convo);
  return (
    <>
      <Nudibranch x={300} y={1000} s={1.8} t={t} dir={1} color="#c9a6ff" talk={k % 2.6 < 1.3 ? 1 : 0} seed={1} />
      <Nudibranch x={780} y={1010} s={1.7} t={t} dir={-1} color="#ff9fd0" talk={k % 2.6 >= 1.3 ? 1 : 0} seed={2} />
      {CHAT.map(([s, at, side], i) => {
        const age = k - at;
        return <Speech key={i} x={side < 0 ? 380 : 700} y={800 - Math.max(0, age) * 70} text={s} t={k} t0={at} w={420} tail={side} size={48} rot={side * 2} o={1 - smooth(ramp(age, 4.2, 5.2))} />;
      })}
      <Snow t={t} n={30} />
    </>
  );
};
const Feelings: SceneFn = ({ t }) => {
  const k = easeOut(ramp(t, S(L.feelings) - 0.2, S(L.feelings) + 0.6));
  return (
    <>
      <SpecimenPlate x={540} y={760} w={860} h={720} t={t} o={k} title="NATURAL FEELINGS" sub="Kunstformen der Gefühle">
        <div style={{ position: "absolute", left: 0, top: 0, width: 860, height: 720 }}>
          <Jelly x={170} y={330} size={120} t={t} seed={31} kind="desmonema" hue={HUES.rose} tent={0.45} />
          <Radiolarian x={430} y={380} r={66} t={t} spin={0.2} />
          <Nudibranch x={690} y={400} s={0.8} t={t} color="#c9a6ff" />
          {[["Fig. 1", "one more", 170], ["Fig. 2", "nostalgia", 430], ["Fig. 3", "FOMO", 690]].map(([f, n, x], i) => (
            <div key={i} style={{ position: "absolute", left: (x as number) - 130, top: 560, width: 260, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 42, lineHeight: 1.05, color: CREAM }}>{f}<br />{n}</div>
          ))}
        </div>
      </SpecimenPlate>
      <Snow t={t} n={25} />
    </>
  );
};
const Elsewhere: SceneFn = ({ t }) => {
  const k = easeIn2(ramp(t, S(L.elsewhere) + 0.2, 143.5));
  return (
    <>
      <Current t={t} o={smooth(ramp(t, S(L.elsewhere), S(L.elsewhere) + 0.5))} />
      <Nudibranch x={300 + k * 1100} y={1000 - k * 120} s={1.8} t={t} dir={1} color="#c9a6ff" talk={1} seed={1} />
      <Nudibranch x={780 + k * 1000} y={1010 - k * 80} s={1.7} t={t} dir={-1} color="#ff9fd0" talk={1} seed={2} />
      <Speech x={480 + k * 1100} y={700} text="anyway so—" t={t} t0={S(L.elsewhere) - 0.5} w={340} size={42} />
      <div style={{ position: "absolute", left: 120, top: 470, width: 800, textAlign: "center", opacity: easeOut(ramp(t, S(L.elsewhere) + 0.4, S(L.elsewhere) + 1.2)) }}>
        <span style={{ display: "inline-block", fontFamily: FANCY, fontWeight: 700, fontSize: 56, color: "#ffe6b0", padding: "14px 34px", border: `4px solid ${GOLD}`, borderRadius: 40, background: "rgba(30,10,30,0.7)", transform: `rotate(${Math.sin(t * 1.4) * 2}deg)` }}>somewhere else →</span>
      </div>
      <Snow t={t} n={30} />
    </>
  );
};
const easeIn2 = (x: number) => x * x;

// HABITAT
const Bed: SceneFn = ({ t }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => <Lantern key={i} x={260 + i * 140} y={300} cord={160 + (i % 2) * 60} s={34} t={t} lit={1} seed={i + 4} color="255,220,150" />)}
    <ScallopBed x={540} y={880} s={1.15} t={t} />
    <Snow t={t} n={30} color="255,230,190" />
  </>
);
const FridgeScene: SceneFn = ({ t }) => (
  <>
    <Fridge x={540} y={780} s={1.55} t={t} door={0.35 + 0.15 * Math.sin(t * 0.9)} />
    <Snow t={t} n={30} color="255,230,190" />
  </>
);
const Plants: SceneFn = ({ t }) => {
  const k = t - S(L.plants);
  return (
    <>
      <div style={{ position: "absolute", left: 700, top: 420, width: 220, height: 300, border: `6px solid #ffe0a0`, borderRadius: "110px 110px 12px 12px", background: "rgba(10,20,40,0.6)", boxShadow: "0 0 30px rgba(255,220,150,0.4)" }} />
      <div style={{ position: "absolute", left: 806, top: 420, width: 6, height: 300, background: "#ffe0a0" }} />
      <Houseplant x={250} y={900} s={1.2} t={t} kind={0} lean={0.6} seed={1} wonder={smooth(ramp(k, 0.4, 1.0))} />
      <Houseplant x={520} y={930} s={1.05} t={t} kind={1} lean={0.6} seed={2} wonder={smooth(ramp(k, 1.0, 1.6))} />
      <Houseplant x={780} y={950} s={1.1} t={t} kind={2} lean={0.4} seed={3} wonder={smooth(ramp(k, 1.6, 2.2))} />
      <Snow t={t} n={30} color="255,230,190" />
    </>
  );
};
const HabitatScene: SceneFn = ({ t }) => {
  const k = ramp(t, S(L.habitat), 164);
  return (
    <>
      <Habitat x={540} y={830} s={1.7} t={t} />
      {[0, 1, 2, 3].map((i) => <Jelly key={i} x={lerp([120, 950, 200, 880][i], 540, easeInOut(clamp(k * 1.2 - i * 0.12)))} y={lerp([600, 640, 1050, 1080][i], 760, easeInOut(clamp(k * 1.2 - i * 0.12)))} size={70 * (1 - 0.5 * k)} t={t} seed={40 + i} kind="aurelia" hue={[HUES.rose, HUES.aqua, HUES.gold, HUES.violet][i]} o={1 - smooth(ramp(k * 1.2 - i * 0.12, 0.85, 1))} />)}
      <Plate x={540} y={420} fig="FIG. 12 · HOMO SAPIENS" latin="in its natural habitat" o={env(t, WT(L.habitat, 3), 164, 0.6, 0.5)} />
      <Snow t={t} n={30} color="255,230,190" />
    </>
  );
};

// CLEANERS
const Clean: SceneFn = ({ t }) => (
  <>
    <Diatoms t={t} n={30} fall={0} area={[100, 1020, 880, 120]} o={0.9} seed={7} />
    <Shrimp x={240} y={1000} s={1.45} t={t} tool="mop" seed={1} />
    <Shrimp x={580} y={860} s={1.3} t={t} tool="broom" seed={2} dir={-1} />
    <Shrimp x={830} y={1040} s={1.45} t={t} tool="mop" seed={3} dir={-1} />
    <Plate x={540} y={420} fig="FIG. 13 · LYSMATA NOCTURNA" latin="the night crew" o={env(t, S(L.notice) + 0.5, S(L.dream), 0.6, 0.5)} />
    <Snow t={t} n={30} />
  </>
);
const DreamScene: SceneFn = ({ t }) => (
  <>
    <Shrimp x={470} y={1010} s={1.5} t={t} tool="mop" seed={2} sweep={0.15} look={1} />
    <Dream x={600} y={640} r={210} t={t} o={easeOut(ramp(t, WT(L.dream, 2) - 0.3, WT(L.dream, 2) + 0.8))} />
    <Snow t={t} n={30} />
  </>
);
const Help: SceneFn = ({ t }) => (
  <>
    <Shrimp x={220} y={1020} s={1.3} t={t} tool="mop" seed={1} sweep={0} look={1} />
    <Shrimp x={500} y={990} s={1.6} t={t} tool="sign" seed={2} />
    <Shrimp x={850} y={1030} s={1.3} t={t} tool="broom" seed={3} sweep={0} dir={-1} />
    <Snow t={t} n={30} />
  </>
);
const Leaving: SceneFn = ({ t }) => {
  const k = t - WT(L.leaving, 1);
  return (
    <>
      <Current t={t} o={smooth(ramp(t, 181.8, 182.4)) * (1 - smooth(ramp(t, 185, 186.5)))} speed={1500} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Jelly key={i} x={-200 + ((k + 1) * 900 + i * 160) % 1500} y={500 + (i % 4) * 150} size={60 + (i % 3) * 20} t={t} seed={50 + i} kind="aurelia" hue={[HUES.rose, HUES.aqua, HUES.gold, HUES.violet][i % 4]} rot={80} o={k > -0.6 && k < 3.5 ? 1 : 0} />)}
      {[0, 1, 2].map((i) => <Shrimp key={i} x={[250, 540, 830][i]} y={1030 - Math.abs(Math.sin(t * 6 + i)) * 40 * (k > 0 ? 1 : 0)} s={0.95} t={t} tool="none" seed={i} dir={i === 2 ? -1 : 1} />)}
      <Bloom text="BY LEAVING." y={500} size={104} t={t} t0={WT(L.leaving, 1) - 0.05} stagger={0.04} color="#ffe6b0" glow="127,246,230" o={1 - smooth(ramp(t, 185.6, 186.6))} />
      <Snow t={t} n={30} />
    </>
  );
};
const RINGS = [186.5, 188.2, 189.9, 191.3, 192.9, 194.6, 196.0];
const Solo: SceneFn = ({ t }) => (
  <>
    <Mandala x={540} y={760} r={330} t={t} o={0.35} breath={1 + 0.06 * Math.sin(t * 0.9)} color="#ffd88a" fill="rgba(60,90,180,0.1)" spin={-0.02} />
    {RINGS.map((a, i) => {
      const age = t - a;
      if (age < 0 || age > 4) return null;
      return <Radiolarian key={i} x={330} y={740} r={40 + age * 110} t={t} seed={i} spin={0.1} spines={24} rings={3} o={(1 - age / 4) * 0.8} color={i % 2 ? "#ffd88a" : "#bff8ff"} fill="rgba(0,0,0,0)" />;
    })}
    <Whale x={250 + wander(t * 0.4, 1) * 40} y={820} len={860} t={t} dir={-1} swim={0.14} mouth={0.5 + 0.5 * Math.sin(t * 1.7)} color="#ffe6b0" glow="rgba(255,220,150,0.8)" fill="rgba(10,20,50,0.85)" />
    <Bubbles t={t} x={260} y={780} w={60} n={12} rise={90} h={500} />
    <Snow t={t} n={60} />
  </>
);

// NEEDS
const Drink: SceneFn = ({ t }) => {
  const push = easeInOut(ramp(t, WT(L.drink, 5) - 0.2, WT(L.drink, 5) + 1.4));
  return (
    <>
      <Cocktail x={540 + push * 620} y={800} s={1.8} t={t} rot={push * 30} />
      <Usher x={lerp(1000, 820, ramp(t, 197.6, 199)) + push * 300} y={820} s={1.2} t={t} pose="reach" dir={-1} />
      <Plate x={540} y={430} fig="THE BAR IS CLOSED" o={env(t, WT(L.drink, 5) + 0.3, 202.2, 0.4, 0.4)} />
      <Diatoms t={t} n={20} seed={11} />
      <Snow t={t} n={30} />
    </>
  );
};
const NewConvo: SceneFn = ({ t }) => {
  const popAt = WT(L.newConvo, 8);
  const pop = ramp(t, popAt, popAt + 0.18);
  const burst = t - popAt;
  return (
    <>
      <Speech x={540} y={620} text="So, anyway—" t={t} t0={S(L.newConvo) + 0.2} w={560} size={66} pop={pop} />
      {burst > 0 && burst < 1.6 && [...Array(16)].map((_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r = 60 + burst * 420;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * r - 10, top: 700 + Math.sin(a) * r * 0.7 - 10, width: 20, height: 20, borderRadius: 10, background: "#fbefd6", opacity: 1 - burst / 1.6, boxShadow: "0 0 14px rgba(255,240,200,0.8)" }} />;
      })}
      <Nudibranch x={330} y={1040} s={1.0} t={t} dir={1} color="#c9a6ff" talk={burst < 0 ? 1 : 0} seed={1} />
      <Nudibranch x={760} y={1050} s={1.0} t={t} dir={-1} color="#ff9fd0" seed={2} />
      <Snow t={t} n={30} />
    </>
  );
};
const Chairs: SceneFn = ({ t }) => {
  const n = 1 + Math.floor(ramp(t, S(L.chairs) + 0.2, 214) * 15);
  const wob = Math.sin(t * 2.2) * (n / 15);
  return (
    <>
      {[...Array(n)].map((_, i) => {
        const h = i * 62;
        return <Chair key={i} x={540 + Math.sin(i * 0.5) * 40 * (i / 15) + wob * i * 3} y={1080 - h} s={1.0} rot={Math.sin(i * 0.5) * 10 + wob * 3} />;
      })}
      <Shrimp x={850} y={1060} s={0.9} t={t} tool="none" dir={-1} seed={5} />
      <Plate x={250} y={600} w={360} fig="FIG. 27" latin="Cathedra infinita" o={env(t, WT(L.chairs, 8) + 0.3, 214, 0.5, 0.4)} />
      <Snow t={t} n={30} />
    </>
  );
};
const Unless: SceneFn = ({ t }) => (
  <>
    <Form x={540} y={760} t={t} o={easeOut(ramp(t, S(L.unless) - 0.3, S(L.unless) + 0.4))} stamp={ramp(t, WT(L.unless, 2), WT(L.unless, 2) + 0.25)} />
    <Snow t={t} n={30} />
  </>
);

// UNIVERSE
const Stars: SceneFn = ({ t }) => <Snow t={t} n={90} color="255,250,230" speed={0.15} seed={9} />;
const Guiding: SceneFn = ({ t }) => {
  const doorK = easeOut(ramp(t, S(L.door) - 0.4, S(L.door) + 0.8));
  return (
    <>
      <Stars t={t} />
      <Planet x={200} y={560} r={70} t={t} ring={1} color="#ffcc66" />
      <Planet x={900} y={1020} r={44} t={t} color="#9ff6ff" seed={2} />
      <Whale x={lerp(1250, -200, ramp(t, 219.5, 232))} y={700} len={720} t={t} dir={-1} swim={0.12} star={1} color="#ffd27a" glow="rgba(255,210,120,0.8)" fill="rgba(20,10,50,0.85)" />
      <River t={t} x0={120} y0={1100} x1={760} y1={760} n={40} speed={0.18} bend={90} />
      <Door x={760} y={760} s={1.1} t={t} o={doorK} open={ramp(t, WT(L.door, 2), 226)} />
    </>
  );
};
const Trust: SceneFn = ({ t }) => {
  const wink = WT(L.trust, 2);
  const blink = between(t, wink, wink + 0.45) ? Math.sin(((t - wink) / 0.45) * Math.PI) : 0;
  return (
    <>
      <Stars t={t} />
      <Radiolarian x={540} y={780} r={230} t={t} spin={0.05} spines={30} rings={5} eye={easeOut(ramp(t, S(L.trust) - 0.2, S(L.trust) + 0.8))} blink={blink} color="#ffd27a" glow="rgba(255,210,120,0.9)" fill="rgba(60,30,110,0.25)" beams={0.35} />
    </>
  );
};
const Keys: SceneFn = ({ t }) => (
  <>
    <Stars t={t} />
    <Planet x={190} y={600} r={60} t={t} ring={1} color="#ff9fd0" seed={3} />
    <Planet x={880} y={1010} r={42} t={t} color="#ffcc66" seed={4} />
    <Keyring x={500} y={720} s={2.3} t={t} jingle={0.5 + 0.8 * pulse(t, 3)} o={easeOut(ramp(t, S(L.keys) - 0.3, S(L.keys) + 0.4))} />
  </>
);
const Lock: SceneFn = ({ t }) => {
  const click = WT(L.lock, 5);
  return (
    <>
      <Stars t={t} />
      <MoonLock x={540} y={790} r={250} t={t} insert={ramp(t, S(L.lock) + 0.3, WT(L.lock, 4))} turn={ramp(t, WT(L.lock, 4) + 0.1, click + 0.1)} />
      <Flash amount={t > click ? 0.3 * Math.exp(-(t - click) * 4) : 0} color="#ffe6a8" />
      <Bloom text="LOCKED" y={430} size={80} t={t} t0={click + 0.1} color="#ffe6a8" glow="255,200,110" o={1 - smooth(ramp(t, 241.8, 242.9))} />
    </>
  );
};

// FORTH: three cards; the river of lights follows the whale out
const Forth: SceneFn = ({ t }) => {
  const away = easeInOut(ramp(t, 254.5, 258.4));
  return (
    <>
      <River t={t} x0={980} y0={1200} x1={80} y1={300} n={60} speed={0.1} bend={160} />
      <Whale x={lerp(900, -400, ramp(t, 243, 258))} y={lerp(560, 300, ramp(t, 243, 258))} len={460} t={t} dir={-1} swim={0.16} o={0.6} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${-away * 900}px)`, opacity: 1 - away }}>
        <NouveauCard x={240} y={790} w={240} h={520} t={t} title={"Go\nforth"} rot={-4} k={ramp(t, S(L.forth) - 0.2, S(L.forth) + 0.6)}>
          <Whale x={120} y={240} len={190} t={t} dir={-1} swim={0.3} />
        </NouveauCard>
        <NouveauCard x={520} y={760} w={240} h={520} t={t} title={"Be\nwell"} k={ramp(t, S(L.well) - 0.2, S(L.well) + 0.6)}>
          <Jelly x={120} y={200} size={100} t={t} seed={61} hue={HUES.aqua} kind="desmonema" tent={0.5} />
        </NouveauCard>
        <NouveauCard x={800} y={790} w={240} h={520} t={t} title={"Be\nelsewhere"} rot={4} k={ramp(t, S(L.beElsewhere) - 0.2, S(L.beElsewhere) + 0.6)}>
          <div style={{ position: "absolute", left: 60, top: 120, width: 120, height: 160, border: "3px dashed rgba(255,220,160,0.7)", borderRadius: "60px 60px 20px 20px" }} />
        </NouveauCard>
      </div>
      <Snow t={t} n={40} />
    </>
  );
};

// CODA: houselights, "go home", the whale rises, lights out
const MESS = [{ k: "hat" as const, x: 220, y: 1080, r: -30 }, { k: "shoe" as const, x: 820, y: 1100, r: 10 }, { k: "shades" as const, x: 600, y: 1120, r: 6 }];
const Houselights: SceneFn = ({ t }) => (
  <>
    <Layer style={{ background: "#c9d0bd", opacity: 0.55 }} />
    <Tubes t={t} flicker={t < S(L.seriously) + 0.6 ? 1 : 0} />
    <Cam zoom={1.15} cy={1100}><Ballroom t={0} lit={0} color="#6a7468" sway={0} /></Cam>
    {PARTY.slice(0, 4).map((g, i) => <Jelly key={i} x={g.x} y={g.y - 80} size={g.size * 0.85} t={0} seed={g.seed} hue={HUES.dim} kind={g.kind} lit={0.15} squeeze={0} hat={g.hat} />)}
    {MESS.map((m, i) => <Belonging key={i} kind={m.k} x={m.x} y={m.y} s={0.9} t={0} rot={m.r} />)}
    <Cocktail x={360} y={1090} s={0.6} t={0} rot={84} />
    <Usher x={540} y={760} s={1.6} t={t} pose="deadpan" look={0} />
  </>
);
const GoHome: SceneFn = ({ t }) => {
  const k = t - S(L.goHome2);
  const rise = ramp(t, 267.4, 289);
  return (
    <>
      <River t={t} x0={540} y0={1500} x1={540} y1={-100} n={70} speed={0.16} bend={260} o={smooth(ramp(k, 0.6, 2))} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${lerp(-80, 120, rise)}px, ${lerp(500, -900, easeInOut(rise))}px) rotate(-38deg)`, transformOrigin: "540px 960px" }}>
        <Whale x={300} y={960} len={1150} t={t} dir={-1} swim={0.16} color="#ffe6b0" glow="rgba(255,220,150,0.9)" fill="rgba(14,16,50,0.86)" star={0.6} o={smooth(ramp(k, 0.8, 2.5))} />
      </div>
      {[0, 1, 2, 3].map((i) => {
        const a = 268 + i * 4.6;
        const age = t - a;
        if (age < 0 || age > 6) return null;
        return <Radiolarian key={i} x={[300, 760, 420, 700][i]} y={[1000, 700, 520, 1050][i]} r={30 + age * 70} t={t} seed={i + 3} spin={0.12} spines={20} rings={3} o={(1 - age / 6) * 0.7} color={i % 2 ? "#ffd88a" : "#bff8ff"} fill="rgba(0,0,0,0)" />;
      })}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = clamp((t - 269 - i * 2.4) / 9);
        return <Jelly key={i} x={[180, 880, 320, 760, 540, 980][i] + Math.sin(t * 0.6 + i) * 40} y={lerp(1400, -200, p)} size={[90, 110, 70, 100, 80, 60][i]} t={t} seed={70 + i} hue={[HUES.rose, HUES.aqua, HUES.gold, HUES.violet, HUES.lime, HUES.coral][i]} kind={i % 2 ? "cyanea" : "desmonema"} o={Math.sin(p * Math.PI)} rate={0.8} />;
      })}
      <Bloom text="GO HOME." y={480} size={110} t={t} t0={S(L.goHome2) + 0.05} stagger={0.06} color="#fff4e0" glow="255,206,120" o={1 - smooth(ramp(t, 270.5, 272))} />
      <Usher x={880} y={1060} s={0.8} t={t} pose={t > 280 ? "cheer" : "float"} />
      <Snow t={t} n={60} speed={1.5} up={1} />
    </>
  );
};
const Outro: SceneFn = ({ t }) => {
  const off = WT(L.goHome2, 1) + 26.5;   // ~293.5: the Usher turns off its own light
  const lamp = 1 - smooth(ramp(t, off, off + 0.25));
  return (
    <>
      <Cam zoom={1.1} cy={900}><Ballroom t={t} lit={0.2} o={0.45} /></Cam>
      <Lanterns t={t} on={0} />
      <Usher x={lerp(800, 540, easeInOut(ramp(t, 289, 292)))} y={lerp(1000, 760, easeInOut(ramp(t, 289, 292)))} s={1.2} t={t} pose={t > off - 1.2 && t < off + 0.2 ? "reach" : "float"} lamp={lamp} o={1 - smooth(ramp(t, off + 1.0, off + 2.6)) * 0.85} />
      <Glow x={540} y={760} r={260} color="255,122,92" o={0.35 * lamp} />
      <Layer style={{ background: "#010206", opacity: 0.75 * smooth(ramp(t, off, off + 2.2)) }} />
      <div style={{ position: "absolute", left: 140, top: 760, width: 800, textAlign: "center", opacity: env(t, off + 1.0, END + 1, 1.0, 0.5) }}>
        <div style={{ fontFamily: FANCY, fontWeight: 700, fontSize: 96, color: "#ffe6b0", textShadow: "0 0 30px rgba(255,200,120,0.6)" }}>fin.</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 48, color: CREAM, marginTop: 10 }}>— the management</div>
      </div>
    </>
  );
};

const SCENES: Scene[] = [
  { a: 0, b: S(L.humpback) - 6.5, fi: 0, fo: 1.2, C: Arrival },
  { a: S(L.humpback) - 6.5, b: S(L.migration) - 0.3, fi: 1.2, C: WhaleIn },
  { a: S(L.migration) - 0.3, b: S(L.gather) - 0.2, C: Migration },
  { a: S(L.gather) - 0.2, b: S(L.locate) - 0.2, C: Gather },
  { a: S(L.locate) - 0.2, b: S(L.coat) - 0.2, C: Locate },
  { a: S(L.coat) - 0.2, b: S(L.vast) - 0.4, C: Coat },
  { a: S(L.vast) - 0.4, b: S(L.closing) - 0.3, C: Vast },
  { a: S(L.closing) - 0.3, b: S(L.release) - 0.4, C: Closing },
  { a: S(L.release) - 0.4, b: S(L.nothing) - 0.2, C: Release },
  { a: S(L.nothing) - 0.2, b: S(L.free) - 0.2, C: Nothing },
  { a: S(L.free) - 0.2, b: S(L.encourage) - 0.2, C: Free },
  { a: S(L.encourage) - 0.2, b: 100.6, C: Encourage },
  { a: 100.6, b: S(L.exit) - 0.3, fi: 0.9, C: Breath },
  { a: S(L.exit) - 0.3, b: S(L.story) - 0.3, C: Exit },
  { a: S(L.story) - 0.3, b: S(L.convo) - 0.2, C: Story },
  { a: S(L.convo) - 0.2, b: S(L.feelings) - 0.2, C: Convo },
  { a: S(L.feelings) - 0.2, b: S(L.elsewhere) - 0.2, C: Feelings },
  { a: S(L.elsewhere) - 0.2, b: S(L.bed) - 0.3, C: Elsewhere },
  { a: S(L.bed) - 0.3, b: S(L.fridge) - 0.2, C: Bed },
  { a: S(L.fridge) - 0.2, b: S(L.plants) - 0.2, C: FridgeScene },
  { a: S(L.plants) - 0.2, b: S(L.habitat) - 0.2, C: Plants },
  { a: S(L.habitat) - 0.2, b: S(L.notice) - 0.6, C: HabitatScene },
  { a: S(L.notice) - 0.6, b: S(L.dream) - 0.2, C: Clean },
  { a: S(L.dream) - 0.2, b: S(L.help) - 0.2, C: DreamScene },
  { a: S(L.help) - 0.2, b: S(L.leaving) - 0.3, C: Help },
  { a: S(L.leaving) - 0.3, b: 186.2, C: Leaving },
  { a: 186.2, b: S(L.drink) - 0.2, fi: 1.0, C: Solo },
  { a: S(L.drink) - 0.2, b: S(L.newConvo) - 0.2, C: Drink },
  { a: S(L.newConvo) - 0.2, b: S(L.chairs) - 0.2, C: NewConvo },
  { a: S(L.chairs) - 0.2, b: S(L.unless) - 0.2, C: Chairs },
  { a: S(L.unless) - 0.2, b: S(L.guiding) - 0.3, C: Unless },
  { a: S(L.guiding) - 0.3, b: S(L.trust) - 0.2, C: Guiding },
  { a: S(L.trust) - 0.2, b: S(L.keys) - 0.3, C: Trust },
  { a: S(L.keys) - 0.3, b: S(L.lock) - 0.2, C: Keys },
  { a: S(L.lock) - 0.2, b: S(L.forth) - 0.3, C: Lock },
  { a: S(L.forth) - 0.3, b: S(L.seriously), fo: 0, C: Forth },
  { a: S(L.seriously), b: S(L.goHome2), fi: 0, fo: 0, C: Houselights },
  { a: S(L.goHome2), b: 289.5, fi: 0, fo: 1.0, C: GoHome },
  { a: 289.5, b: END + 1, fi: 1.0, C: Outro },
];

function tone(t: number) {
  const sec = [...LINES].reverse().find((l) => l.start - 0.3 <= t)?.section ?? "ARRIVAL";
  if (t >= S(L.seriously) && t < S(L.goHome2)) return "house";
  return ({ BREATH: "violet", LINGER: "neon", HABITAT: "amber", NEEDS: "neon", UNIVERSE: "cosmic", FORTH: "cosmic", CODA: "cosmic" } as Record<string, string>)[sec] ?? "deep";
}

function Video() {
  const t = useT();
  const frame = useCurrentFrame();
  const house = t >= S(L.seriously) && t < S(L.goHome2);
  const hud = smooth(ramp(t, 9.5, 11)) * (1 - 0.6 * env(t, 101, 118.5, 1.5, 1.5)) * (1 - 0.5 * env(t, 186.2, 197.4, 1, 0.6)) * (1 - smooth(ramp(t, 290, 292)));
  return (
    <AbsoluteFill style={{ background: "#02060c", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} />
      <Mix lufs={-14} ceiling={-1.5} />
      <Liquid t={t} />
      <Ambient t={t} />
      {SCENES.map((sc, i) => {
        const fi = sc.fi ?? 0.5, fo = sc.fo ?? 0.5;
        if (t < sc.a - fi || t > sc.b + fo) return null;
        const o = (fi > 0 ? smooth(ramp(t, sc.a - fi, sc.a + 0.001)) : t >= sc.a ? 1 : 0) * (fo > 0 ? 1 - smooth(ramp(t, sc.b, sc.b + fo)) : t < sc.b ? 1 : 0);
        if (o <= 0.01) return null;
        return <Layer key={i} style={{ opacity: o }}><sc.C t={t} /></Layer>;
      })}
      <Atmos frame={frame} vignette={house ? 0.15 : 0.6} grain={0.3} />
      <Hud t={t} guests={guests(t)} clock={clock(t)} o={hud} tone={house ? "house" : tone(t) === "neon" ? "neon" : tone(t)} />
      <Lyric t={t} tone={tone(t)} />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="music-video" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(END * FPS)} />);

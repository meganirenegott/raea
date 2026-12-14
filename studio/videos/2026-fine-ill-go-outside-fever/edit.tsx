// Fine, I'll Go Outside (Fever Dream): the timeline. localhost (a CRT for a head) leaves a room that lives inside
// its own monitor, walks out through a fridge into OUTSIDE SUPPLY CO., climbs stairs that go every way, and comes
// home with the sky on its screen. One scene per lyric line; every scene is a stack of layers.
import React from "react";
import video from "./video.json";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import {
  ACID, ANTON, BEATS, BLACK, BLOOD, Bar, CREAM, Cam, Cursor, Debris, DitherSky, DOWNBEATS, E, END, END_ZONE, Eye, OUTRO, TOTAL, FRAK, Flash, Fonts, Grain, INK, Key, LILAC,
  LINES, Layer, Lyric, MARKER, MINT, MONO, MeltFloor, NEON, NIGHT, PAPER, PEACH, PHOS, Paper, Ransom, RUBIK, S, SERIF, SYNE, Scan, Svg, T,
  TEAL, TERM, TYPE, Tear, Tmux, VAPOR, Win, backOut, beatIndex, between, boil, bounce, clamp, easeIn, easeInOut, easeOut, env, lerp, lineAt,
  outline, pop, pulse, ramp, rnd, sinceBeat, wordT,
} from "./lib";
import { Bot, Bust, Can, Cart, CompassBird, DiscoSnail, FloppyBird, FractalTree, Fridge, Host, HostProps, FancyCan, LegFish, MeltClock, MiniHead, Palm, PolyRock, Screen, StiltDog, StickyCrow } from "./cast";
import { Summon } from "./summon";
import { Badge, Construction, Globe, Hud, Karaoke, Wipe, eraOf } from "./hud";
import { Aisle, Den, DoorTunnel, FEET, Grass, Plaza, Relativity, Stair } from "./world";

const FPS = 30;
const BPS = 136.83 / 60;
const WALK = (t: number) => t * Math.PI * BPS;
const W = (i: number, re: RegExp) => wordT(i, re);
const bob = (t: number, a = 22) => -bounce(t) * a;

// ------------------------------------------------------------------ lyric voices
const r = (w: string, at?: RegExp): Key => ({ w, v: "r", at });
const p = (w: string, at?: RegExp, sub?: string, price?: string): Key => ({ w, v: "p", at, sub, price });
const none: Key = { w: "", v: "-" };
const CHA = [r("FINE!", /Fine/), r("STUPID", /stupid/), r("BOOTS", /boots/), r("KINDNESS", /kindness/)];
const HEY = r("HEY!", /Hey/);
const KEYS: Key[] = [
  r("COLD.", /cold/), r("FINE.", /Fine/),
  r("ALL DAY", /day/), r("SCROLL", /scrolling/), r("2:30", /half/), r("1000", /thousand/), r("ONE MORE", /One/), r("SEGFAULT", /consumed/), r("AIR?", /air/), r("OKAY.", /Okay/),
  r("SOCKS", /socks/), r("SHOES", /shoes/), r("KEYS + COAT", /coat/), r("HERE WE GO", /Here/),
  ...CHA, p("DOG", /dog/, "(assorted) · on stilts"), p("ROCK", /rock/, "(plain) · low-poly"), r("WONDERFUL", /wonderful/), r("THE BLOCK", /block/),
  r("GO OUTSIDE", /Go/), r("NO SUN", /sun/), none, r("???", /out/), none, r("SEE.", /see/),
  p("STICK", /stick/, "(really good) · aisle 7"), p("THICK DOG", /jacket/, "(in a jacket) · XXL"), p("CROW", /crow/, "(secrets incl.) + tiny cat"), p("MUSHROOM²", /mushroom/, "(wearing a mushroom)"),
  p("GNOME", /gnome/, "(ridiculous) · marble"), p("FREE BOOKS", /library/, "(little library)"), p("SKY", /puddle/, "(whole) · in a puddle"), r("COOL STUFF", /cool/),
  r("ADVENTURE", /adventure/), r("+3°", /temperature/), r("NO PLAN", /plan/), r("STROLL", /stroll/),
  ...CHA, p("DOG", /dog/, "(assorted) · on stilts"), p("DOG ×2", /two/, "(bulk deal) · two!", "2 FOR $0"), r("MARVELOUS", /marvelous/), p("DISCO SNAIL", /run/, "(marvelous) · walked into"),
  r("COAT.", /coat/), p("PUDDLE BOAT", /Puddle/, "(paper) · seaworthy"), r("LIGHTS", /lights/), r("5 MIN", /Five/),
  r("DON'T.", /Don't\./), r("DON'T.", /Don't\./), r("YOU CAN.", /You/), r("NOT AN EXAM", /exercise/),
  r("NOT FAR", /far/), r("LOW BAR", /bar/), r("SAME LIFE", /life/), r("OPTIONAL", /like/), r("SPIN", /spin/), r("COME BACK", /back/), r("STILL THERE", /still/), r("AIR!", /air/),
  ...CHA, p("DOG", /dog/, "(assorted) · on stilts"), p("ROCK", /rock/, "(plain) · low-poly"), r("EXCELLENT", /excellent/), r("THE BLOCK", /block/),
  r("GO OUTSIDE", /Go/), r("NO SUN", /sun/), none, r("???", /out/), none, r("AND...", /and/),
  HEY, HEY, HEY, HEY, p("ROUND BIRD", /round/, "(perfect circle) · r = r"), r("ALL THE STUFF", /stuff/),
  r("BETTER.", /better/), r("ANNOYING.", /annoying/),
];

// ------------------------------------------------------------------ running state
const FOUND = [W(18, /dog/), W(19, /rock/), W(24, /bird/), W(24, /tree/), W(28, /stick/), W(29, /jacket/), W(30, /crow/), W(30, /cat/), W(31, /mushroom/), W(32, /gnome/), W(33, /library/), W(34, /puddle/), W(45, /two/), W(47, /run/), W(49, /Puddle/), W(82, /round/)];
const TABS: [number, number][] = [[0, 847], [8.9, 870], [S(5), 999], [30.06, 999], [37.26, 12], [51.8, 6], [86.58, 3], [139.12, 2], [S(78), 0], [181.3, 0], [183.86, 1]];
function barAt(t: number): Bar {
  let i = 0;
  while (i < TABS.length - 2 && TABS[i + 1][0] <= t) i++;
  const [t0, v0] = TABS[i], [t1, v1] = TABS[i + 1];
  let tabs = Math.round(lerp(v0, v1, clamp((t - t0) / (t1 - t0))));
  if (t >= TABS[TABS.length - 1][0]) tabs = TABS[TABS.length - 1][1];
  const moss = W(80, /moss/);
  const grass = t >= moss ? 1 : Math.min(0.88, FOUND.filter((f) => f <= t).length * 0.055);
  const o = env(t, 0.3, 187.7, 0.3, 0.3) * (between(t, 116.8, 123.3) ? 0.4 : 1);
  return { win: t >= 37.26 && t < 181.3 ? 1 : 0, tabs: tabs >= 999 ? "999+" : String(tabs), grass, uptime: "", o };
}
function screenAt(t: number): Screen {
  const i = lineAt(t);
  if (t < S(1)) return { face: "(-_-)" };
  if (i === 1) return t >= W(1, /Fine/) ? { err: "FINE." } : { face: "(>_<)" };
  if (i === 2 || i === 3 || i === 6) return { feed: true };
  if (i === 4) return { face: "(._.)" };
  if (i === 5) return { err: "OVERFLOW" };
  if (i === 7) return { err: "SEGFAULT" };
  if (i === 8) return { face: "(o_o)?" };
  if (i === 9) return { face: "(-.-)" };
  if (i >= 10 && i <= 13) return { face: i === 13 ? "(^o^)" : "(o_o)" };
  if (i >= 14 && i <= 27) return { face: [18, 19, 24, 26].includes(i) ? "(*o*)" : "(^o^)" };
  if (i >= 28 && i <= 47) return { face: [29, 31, 32, 45, 47].includes(i) ? "(@_@)" : i % 2 ? "(*_*)" : "(^_^)" };
  if (i >= 48 && i <= 55) return { face: "(o.o)" };
  if (i >= 56 && i <= 62) return { face: i === 59 ? "(-_-)" : "(u_u)" };
  if (i === 63) return { sky: true };
  if (i >= 64 && i <= 77) return Math.floor(t * BPS / 2) % 2 ? { sky: true } : { face: "(^O^)" };
  if (i >= 78 && i <= 83) return { face: "[ OK ]", color: ACID };
  if (i === 85) return { sky: true, face: "-_-" };
  return { sky: true };
}
function outfit(t: number): Partial<HostProps> {
  return {
    socks: t >= W(10, /socks/), boots: t >= W(11, /shoes/), coat: t >= W(12, /coat/) && t < 181.3, hat: t >= 86.58 && t < 181.3,
  };
}
const hot = (t: number) => between(t, 8.9, 28.3) || between(t, 30.06, 102.6) || between(t, 123.4, 179.2) || t >= 187.78;
/** the CRT head springs up on its accordion neck at every discovery */
const neckAt = (t: number) => FOUND.reduce((m, f) => { const k = t - f; return k < 0 || k > 1.3 ? m : Math.max(m, 300 * clamp(k / 0.12) * Math.exp(-k * 2.4) * (1 + 0.15 * Math.sin(k * 30))); }, 0);
/** the walk mutates localhost: the further from home, the more legs, eyes, tail and wings */
function mutate(t: number): Partial<HostProps> {
  if (t < 51.8) return {};
  if (t < 79.42) return { arm: 1.25, eyes: 2 };
  if (t < 86.58) return { arm: 1.3, eyes: 2, tail: 120 * ramp(t, 79.42, 81) };
  if (t < 116.84) return { arm: 1.4, eyes: 3 + (t > 102.56 ? 1 : 0), tail: 170, legs: 1 };
  if (t < 139.12) return { arm: 1.4, eyes: 4, tail: 170, legs: 1, wings: ramp(t, 135.5, 137.5) };
  if (t < 166.96) return { arm: 1.6, eyes: 6, tail: 230, legs: 2, wings: 1 };
  if (t < 181.34) return { arm: 1.7, eyes: 9, tail: 260, legs: 3, wings: 1 };
  if (t < 187.78) return { tail: 90 };
  return { arm: 1.8, eyes: 10, tail: 280, legs: 3, wings: 1.2 };
}
/** how strange the world has become, 0 at home to 1 by the last chorus */
const weird = (t: number) => (t > 181.3 && t < 187.78 ? 0.1 : clamp((t - 30) / 120));
const host = (t: number, p: Partial<HostProps> & { x: number; y: number }) => {
  const m = mutate(t);
  const sc = p.s ?? 1;
  const heads = t >= 139.12 && t < 181.34 ? 2 : t >= 187.78 ? 4 : 0;
  const hx = p.x, hy = p.y - (610 + (p.neck ?? neckAt(t))) * sc;
  return (
    <>
      <Host t={t} screen={screenAt(t)} {...outfit(t)} neck={neckAt(t)} sy={hot(t) ? 1 - 0.08 * pulse(t, 10) : 1} {...m} {...p} />
      {!p.headAs && !p.headless && Array.from({ length: heads }, (_, j) => { const a = t * 3 + (j / heads) * Math.PI * 2; return <MiniHead key={"mh" + j} x={hx + Math.cos(a) * 260 * sc} y={hy + Math.sin(a) * 120 * sc} s={0.32 * sc} t={t + j} face={["(o_o)", "(^_^)", "(>_<)", "(@_@)"][j]} rot={Math.sin(t * 4 + j) * 15} />; })}
    </>
  );
};

/** a sticker that pops in on the beat: the earworm. More of them as the song goes on */
function BeatPops({ t }: { t: number }) {
  if (!hot(t)) return null;
  const b = beatIndex(t), w = weird(t);
  const per = w < 0.25 ? 1 : w < 0.6 ? 2 : 3;
  const out: React.ReactNode[] = [];
  for (let back = 0; back < 2; back++) {
    const bi = b - back;
    const since = sinceBeatOf(t, bi);
    if (since < 0 || since > 0.45) continue;
    if (w < 0.15 && bi % 2) continue;
    for (let j = 0; j < per; j++) {
      const sd = bi * 7 + j * 13;
      const x = 90 + rnd(sd, 1) * 900, y = 440 + rnd(sd, 2) * 600;
      const sc = backOut(clamp(since / 0.12)) * (1 - ramp(since, 0.3, 0.45));
      const rot = (rnd(sd, 3) - 0.5) * 60 + since * 200;
      const kind = Math.floor(rnd(sd, 4) * (w > 0.3 ? 10 : 7));
      const k = `bp${bi}-${j}`;
      if (kind === 0) out.push(<Eye key={k} x={x} y={y} r={46 * sc} t={t} />);
      else if (kind === 1) out.push(<MiniHead key={k} x={x} y={y} s={0.42 * sc} t={t} face={["(°o°)", "\\(^o^)/", "(¬‿¬)", "(⊙_⊙)"][bi % 4]} rot={rot} />);
      else if (kind === 2) out.push(<FloppyBird key={k} x={x} y={y} s={0.6 * sc} t={t * 2} col={[VAPOR, ACID, TEAL][bi % 3]} />);
      else if (kind === 3) out.push(<CompassBird key={k} x={x} y={y} r={60 * sc + 1} t={t} construct={0} eyes={Math.floor(w * 6)} />);
      else if (kind === 4) out.push(<T key={k} x={x} y={y - 40} size={90} font={RUBIK} color={[ACID, VAPOR, TEAL, PEACH][bi % 4]} rot={rot} scale={sc} shadow={outline(INK, 6, 12)} w={400}>{["!!", "+1", "^_^", "*", "OK", "WOW", "?!"][bi % 7]}</T>);
      else if (kind === 5) out.push(<Can key={k} x={x} y={y} s={0.55 * sc + 0.01} label={["AIR", "SKY", "MOSS", "SUN", "FUN"][bi % 5]} col={[MINT, PEACH, LILAC][bi % 3]} rot={rot} />);
      else if (kind === 6) out.push(<PolyRock key={k} x={x} y={y + 60} s={0.4 * sc + 0.01} t={t * 2} tag={false} legs eye run={3} rot={rot * 0.3} />);
      else if (kind === 7) out.push(<Badge key={k} x={Math.min(800, x)} y={y} k={bi + j} t={t} s={sc} rot={rot * 0.3} />);
      else if (kind === 8) out.push(<Globe key={k} x={x} y={y} r={70 * sc + 1} t={t} />);
      else out.push(<Construction key={k} x={Math.max(280, Math.min(660, x))} y={y} s={0.6 * sc + 0.01} t={t} rot={rot * 0.2} />);
    }
  }
  return <>{out}</>;
}
const sinceBeatOf = (t: number, bi: number) => (bi >= 1 && bi <= BEATS.length ? t - BEATS[bi - 1] : -1);

/** the surreal middle air: floppy-disk birds, melting clocks, rocks out for a walk on the horizon, eyes, cans */
function Floaters({ t, seed = 1, n = 7, o = 1 }: { t: number; seed?: number; n?: number; o?: number }) {
  const out: React.ReactNode[] = [];
  const N = n + Math.round(weird(t) * 5);
  for (let k = 0; k < N; k++) {
    const sp = 40 + rnd(k, seed) * 90, dir = k % 2 ? 1 : -1;
    const x = ((rnd(k, seed + 1) * 1400 + dir * t * sp) % 1400 + 1400) % 1400 - 160;
    const y = 420 + rnd(k, seed + 2) * 520 + Math.sin(t * 2 + k) * 40;
    const kind = (k + seed) % (weird(t) > 0.45 ? 7 : 5);
    if (kind === 0) out.push(<FloppyBird key={k} x={x} y={y} s={0.45 + rnd(k, 7) * 0.3} t={t + k} col={[TEAL, VAPOR, ACID][k % 3]} o={o} />);
    else if (kind === 1) out.push(<MeltClock key={k} x={x} y={y} s={0.3} t={t + k} o={o} />);
    else if (kind === 2) out.push(<PolyRock key={k} x={x} y={FEET - 10} s={0.28} t={t + k} tag={false} legs eye run={1.5} o={o} />);
    else if (kind === 3) out.push(<Eye key={k} x={x} y={y} r={30} t={t + k} />);
    else if (kind === 4) out.push(<Can key={k} x={x} y={y} s={0.4} label={["AIR", "SKY", "MOSS", "SUN"][k % 4]} col={[MINT, PEACH, LILAC][k % 3]} rot={t * 60 * dir} o={o} />);
    else if (kind === 5) out.push(<LegFish key={k} x={x} y={FEET + 20} s={0.38} t={t + k} col={["#5fd0ff", PEACH, ACID][k % 3]} flip={dir > 0} o={o} />);
    else out.push(<StiltDog key={k} x={x} y={FEET + 10} s={0.3} t={t * 2 + k} leg={360} long={2.6} nlegs={14} neck={120 + Math.sin(t * 3 + k) * 80} flip={dir > 0} o={o} />);
  }
  return <>{out}</>;
}
/** two helper bots that tag along, hopping on the beat */
const pals = (t: number, x1 = 150, x2 = 930, y = FEET + 40, s = 0.5) => (
  <>
    {t > 86 && [0, 1, 2, 3].slice(0, t > 139 ? 4 : 2).map((j) => <Bot key={"pp" + j} x={[300, 780, 60, 1020][j]} y={y + 60 - bounce(t + j * 0.11) * 70} s={s * 0.7} t={t + j} hop={bounce(t + j * 0.11)} col={[PEACH, ACID, VAPOR, TEAL][j]} face={["^o^", "o_O", ">_<", "♥_♥"][j]} flip={j % 2 === 0} tall={1 + j * 0.7} />)}
    <Bot x={x1} y={y - bounce(t) * 40} s={s} t={t} hop={bounce(t)} col={LILAC} face={t % 4 < 2 ? "^_^" : "o_o"} />
    <Bot x={x2} y={y - bounce(t + 0.2) * 40} s={s * 0.8} t={t + 1} hop={bounce(t + 0.2)} col={MINT} face="•ᴗ•" flip tall={2.2} />
  </>
);
const dance = (t: number): [number, number] => ([[150, 20], [20, 150], [160, 160], [40, 40]] as [number, number][])[beatIndex(t) % 4];

// ------------------------------------------------------------------ INTRO + V1: the den, inside the computer
function Intro({ t }: { t: number }) {
  const fine = W(1, /Fine/);
  return (
    <>
      <Den t={t} depth={3} grey />
      {host(t, { x: 720, y: FEET + 20, s: 0.95, aL: 6, aR: 6, lean: t > fine ? 0 : -6, rot: between(t, W(1, /don't/), fine) ? Math.sin(t * 28) * 3 : 0 })}
      <Debris t={t} n={8} seed={2} o={0.5} />
      <Win x={400} y={420} w={600} title="weather.sh" scale={pop(t, 1.0)} rot={-3} o={1 - ramp(t, 7.0, 7.2)} bar={LILAC}>
        {"$ curl wttr.in\n 3°C · dark · wet"}
      </Win>
      {t > fine && <Flash amount={Math.exp(-(t - fine) * 6) * 0.6} color={VAPOR} />}
      {t > fine && <Tear t={t} amount={Math.exp(-(t - fine) * 3)} />}
    </>
  );
}

function FeedColumn({ t, speed = 600, x = 540, w = 600, o = 1 }: { t: number; speed?: number; x?: number; w?: number; o?: number }) {
  const H = 300, off = (t * speed) % H;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: 0, width: w, height: 1920, overflow: "hidden", opacity: o }}>
      {Array.from({ length: 8 }, (_, i) => {
        const k = Math.floor((t * speed) / H) + i;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: i * H - off, width: w, height: H - 24, background: [VAPOR, TEAL, ACID, LILAC, PEACH][k % 5], border: `6px solid ${INK}` }}>
            <div style={{ position: "absolute", left: 18, top: 14, fontFamily: TERM, fontSize: 44, color: INK }}>{["@void", "@feed", "@null", "@you", "@admin"][k % 5]} · {k % 60}m</div>
            <div style={{ position: "absolute", left: 18, top: 70, width: w - 36, height: H - 120, background: INK, overflow: "hidden" }}>
              {k % 3 === 0 && <Eye x={(w - 36) / 2} y={(H - 120) / 2} r={50} t={t + k} />}
              {k % 3 === 1 && <div style={{ fontFamily: RUBIK, fontSize: 64, color: ACID, textAlign: "center", lineHeight: `${H - 120}px` }}>{["LOL", "WOW", "OMG", "NEW"][k % 4]}</div>}
              {k % 3 === 2 && <Bust x={(w - 36) / 2} y={H - 120} s={0.35} t={t} id={`f${i}`} shades />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Verse1({ t, i }: { t: number; i: number }) {
  const u = t - S(i);
  switch (i) {
    case 2: { // all day: the sun and moon whip round the window; tabs tower
      const a = u * 4;
      return (
        <>
          <Den t={t} depth={2} />
          <div style={{ position: "absolute", left: 850 + Math.cos(a) * 110 - 40, top: 630 + Math.sin(a) * 150 - 40, width: 80, height: 80, borderRadius: 40, background: "#ffe14d", border: `5px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 850 - Math.cos(a) * 110 - 30, top: 630 - Math.sin(a) * 150 - 30, width: 60, height: 60, borderRadius: 30, background: CREAM, boxShadow: `inset -16px 0 0 ${LILAC}`, border: `5px solid ${INK}` }} />
          {Array.from({ length: Math.min(14, 4 + Math.floor(u * 4)) }, (_, k) => <div key={k} style={{ position: "absolute", left: 60 + boil(t, k, 4), top: 1000 - k * 46, width: 300, height: 44, background: [VAPOR, TEAL, ACID, LILAC][k % 4], border: `4px solid ${INK}`, borderRadius: "14px 14px 0 0", fontFamily: TERM, fontSize: 40, paddingLeft: 12, color: INK, transform: `rotate(${(rnd(k, 3) - 0.5) * 6}deg)` }}>tab {k * 61 + 7}</div>)}
          {host(t, { x: 600, y: FEET, s: 0.9, aR: 140, aL: 10 })}
          <T x={600} y={420} size={60} font={TERM} color={ACID} shadow={`4px 4px 0 ${INK}`}>{`uptime: ${1 + Math.floor(u * 1.5)}d`}</T>
        </>
      );
    }
    case 3: // scrolling all my time away
      return (
        <>
          <Layer style={{ background: NIGHT }} />
          <FeedColumn t={t} speed={1100} x={640} w={560} />
          {[0, 1, 2, 3].map((k) => <MeltClock key={k} x={160 + (k % 2) * 80} y={((u * 420 + k * 330) % 1500) + 300} s={0.45} t={t + k} />)}
          {host(t, { x: 230, y: FEET + 60, s: 0.75, aR: 160, aL: 20 })}
        </>
      );
    case 4: // haven't moved since half past two: the melting clock, moss on the body
      return (
        <>
          <Den t={t} depth={2} grey />
          <MeltClock x={340} y={820} s={1.3} t={t} />
          {host(t, { x: 760, y: FEET, s: 0.95, aL: 2, aR: 2, sy: 1 - 0.02 * Math.sin(t) })}
          {Array.from({ length: 16 }, (_, k) => { const g = pop(t, S(i) + 0.3 + k * 0.12); return <div key={k} style={{ position: "absolute", left: 660 + rnd(k, 2) * 200 - 20, top: 700 + rnd(k, 3) * 380, width: 40 * g, height: 40 * g, borderRadius: 20, background: k % 2 ? ACID : MINT, border: `4px solid ${INK}` }} />; })}
          <T x={760} y={420} size={56} font={TERM} color={CREAM} shadow={`3px 3px 0 ${INK}`}>last moved: 14:30</T>
        </>
      );
    case 5: { // a thousand things to do
      const n = Math.min(24, Math.floor(u * 9));
      const todo = ["reply to email", "laundry?", "drink water", "fix sleep", "read the docs", "go outside", "touch grass", "call back", "update drivers"];
      return (
        <>
          <Den t={t} depth={1} />
          {host(t, { x: 540, y: FEET, s: 0.9, aL: 170, aR: 170 })}
          {Array.from({ length: n }, (_, k) => <Win key={k} x={320 + (k % 8) * 50} y={420 + (k % 8) * 56 + Math.floor(k / 8) * 26} w={560} title={`todo #${k * 41 + 3}`} bar={[VAPOR, ACID, TEAL][k % 3]} rot={(k % 2 ? 1 : -1) * 2} mono={false}>{"[ ] " + todo[k % todo.length]}</Win>)}
        </>
      );
    }
    case 6: { // one more video, one more scroll: a player inside a player inside a player
      const z = Math.pow(2, (u * 1.6) % 1);
      return (
        <>
          <Layer style={{ background: INK }} />
          {Array.from({ length: 6 }, (_, k) => {
            const sc = z * Math.pow(0.5, k - 1);
            const w = 860 * sc, h = 560 * sc;
            return (
              <div key={k} style={{ position: "absolute", left: 540 - w / 2, top: 760 - h / 2, width: w, height: h, background: [LILAC, TEAL, VAPOR, ACID, PEACH, MINT][k], border: `${Math.max(2, 10 * sc)}px solid ${INK}` }}>
                <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: Math.max(4, 40 * sc), background: INK }} />
                <div style={{ position: "absolute", left: 0, bottom: 0, width: `${(t * 40 + k * 20) % 100}%`, height: Math.max(2, 14 * sc), background: BLOOD }} />
              </div>
            );
          })}
          <T x={540} y={430} size={56} font={TERM} color={ACID}>autoplay: ON</T>
        </>
      );
    }
    case 7: { // my computer has consumed my soul
      const k = easeInOut(ramp(t, W(7, /consumed/), E(7)));
      return (
        <>
          <Den t={t} depth={1} />
          <Layer style={{ background: "rgba(0,0,0,0.45)" }} />
          <Eye x={330} y={800} r={110} t={t} look={1} />
          {host(t, { x: 760, y: FEET, s: 0.9, aL: 40, aR: 40, rot: Math.sin(t * 30) * 2 })}
          <T x={lerp(760, 330, k)} y={lerp(620, 780, k)} size={70} font={TERM} color={CREAM} scale={1 - 0.6 * k} w={400}>~(o_o)~</T>
          <Tear t={t} amount={0.6} seed={7} />
        </>
      );
    }
    case 8: // apparently I need some air
      return (
        <>
          <Den t={t} depth={2} />
          {host(t, { x: 760, y: FEET, s: 0.88, aR: 120 })}
          <Win x={480} y={430} w={820} title="air.exe" scale={pop(t, S(8) + 0.1)} bar={BLOOD} rot={-2}>
            {"Error: air not found\nin ~/room. Try:\n  $ go outside"}
          </Win>
          <Can x={300} y={950 + Math.sin(t * 3) * 20} s={1.1} label="AIR" col={TEAL} rot={Math.sin(t * 2) * 10} />
        </>
      );
    default: // okay, I'll go out there: the fridge hums in the dark
      return (
        <>
          <Den t={t} depth={1} glow={0.3} />
          <Fridge x={330} y={FEET} s={0.85} t={t} open={0.04 + 0.03 * Math.sin(t * 4)} />
          <div style={{ position: "absolute", left: 120, top: 380, width: 420, height: 800, background: "radial-gradient(ellipse at 50% 60%, rgba(125,255,207,0.35), rgba(125,255,207,0) 60%)" }} />
          {host(t, { x: 780, y: FEET, s: 0.9, aL: 4, aR: 4, flip: true })}
          <T x={780} y={460} size={60} font={TYPE} color={CREAM}>*sigh*</T>
        </>
      );
  }
}

// ------------------------------------------------------------------ PRE1: apt install outside
function Pre1({ t, i }: { t: number; i: number }) {
  const items: [string, number][] = [["socks", W(10, /socks/)], ["shoes", W(11, /shoes/)], ["keys", W(12, /keys/)], ["coat", W(12, /coat/)]];
  const go = i === 13;
  const open = go ? easeIn(ramp(t, S(13), E(13))) : 0;
  return (
    <>
      <Den t={t} depth={1} glow={0.4} />
      <Fridge x={760} y={FEET} s={0.9 + open * 2.2} t={t} open={go ? clamp(open * 2) : 0.05} />
      {!go && (
        <div style={{ position: "absolute", left: 40, top: 380, width: 600, background: "rgba(10,4,20,0.92)", border: `4px solid ${ACID}`, padding: 18, fontFamily: TERM, fontSize: 44, color: PHOS, lineHeight: 1.12, whiteSpace: "pre" }}>
          {"$ sudo apt install \\\n   socks shoes keys coat\n"}
          {items.map(([n, at], k) => {
            const pr = ramp(t, at - 0.5, at);
            const bar = "#".repeat(Math.round(pr * 12)).padEnd(12, ".");
            return <div key={k} style={{ color: t >= at ? ACID : "#6c8a72" }}>{`${n.padEnd(6)}[${bar}] ${t >= at ? "ok" : Math.round(pr * 100) + "%"}`}</div>;
          })}
        </div>
      )}
      {items.map(([n, at], k) => {
        const f = ramp(t, at - 0.3, at);
        if (f <= 0 || f >= 1) return null;
        return <T key={k} x={lerp(340, 640, f)} y={lerp(600, 900, f) - Math.sin(f * Math.PI) * 200} size={70} font={RUBIK} color={INK} bg={[ACID, VAPOR, TEAL, PEACH][k]} pad={10} rot={f * 360} w={400}>{n}</T>;
      })}
      {!go && host(t, { x: 330, y: FEET + 90, s: 0.5, aL: 30, aR: 40 })}
      {go && <Layer style={{ background: "radial-gradient(circle at 54% 45%, rgba(255,255,255,0.95), rgba(125,255,207,0.6) 30%, rgba(125,255,207,0) 60%)", opacity: ramp(open, 0.3, 1) }} />}
      {go && <T x={540} y={430} size={54} font={TERM} color={INK} bg={ACID} pad={10}>{`opening outside... ${Math.round(open * 100)}%`}</T>}
    </>
  );
}

// ------------------------------------------------------------------ the choruses
const CANS = [
  ["HEALTH", "VIBES", "SLEEP", "WATER", "SUNLIGHT", "SEROTONIN", "NAPS", "SNACKS", "HUGS", "QUIET"],
  ["MENTAL", "HEALTH", "FRESH AIR", "DOG PETS", "BIRDSONG", "GOOD NEWS", "PUDDLES", "WIND", "MOSS", "NAPS"],
  ["BRAIN", "JOY", "MOSS", "SKY", "???", "EVERYTHING", "DOGS", "LOL", "AIR", "SUN"],
];
const CANCOL = [TEAL, VAPOR, ACID, PEACH, LILAC, MINT, "#ffe14d", "#5fd0ff"];
/** the canned goods evolve: a stacked pyramid, then a kick line, then everything pops open */
function CanTower({ t, sec }: { t: number; sec: 1 | 2 | 3 }) {
  const L = CANS[sec - 1];
  if (sec === 1) {
    const rows = [4, 3, 2, 1];
    const out: React.ReactNode[] = [];
    let k = 0;
    rows.forEach((n, r) => {
      for (let c = 0; c < n; c++, k++) {
        const x = 540 + (c - (n - 1) / 2) * 190, y = 1000 - r * 175 + bob(t + k * 0.04, 18 + r * 6);
        out.push(<FancyCan key={k} x={x} y={y} s={0.95} t={t} label={L[k % L.length]} col={CANCOL[k % 8]} shape={k % 5} rot={Math.sin(t * 6 + k) * 4} />);
      }
    });
    return <>{out}</>;
  }
  if (sec === 2) {
    return (
      <>
        {Array.from({ length: 10 }, (_, k) => {
          const row = Math.floor(k / 5), c = k % 5;
          const x = 140 + c * 200 + Math.sin(t * 4.3 + row) * 30, y = 700 + row * 300 - bounce(t + c * 0.06) * 40;
          return <FancyCan key={k} x={x} y={y} s={0.8} t={t + (c % 2) * 0.23} label={L[k]} col={CANCOL[(k + 3) % 8]} shape={(k * 3) % 5} face legs kick={1} rot={Math.sin(t * 9 + c) * 8} />;
        })}
      </>
    );
  }
  return (
    <>
      {Array.from({ length: 9 }, (_, k) => {
        const row = Math.floor(k / 3), c = k % 3;
        const x = 220 + c * 320, y = 620 + row * 230;
        const at = S(65) + k * (60 / 136.83);
        const open = clamp((t - at) / 0.18);
        return <FancyCan key={k} x={x + Math.sin(t * 7 + k) * 12} y={y - bounce(t + k * 0.05) * 30} s={0.72} t={t} label={L[k]} col={CANCOL[(k + 5) % 8]} shape={(k * 2) % 5} face open={open * (0.8 + 0.2 * Math.sin(t * 10 + k))} rot={open > 0 ? Math.sin(t * 14 + k) * 10 : 0} />;
      })}
    </>
  );
}

function Chorus({ t, i, sec }: { t: number; i: number; sec: 1 | 2 | 3 }) {
  const base = sec === 1 ? 14 : sec === 2 ? 40 : 64;
  const k = i - base;
  const u = t - S(i);
  const colossus = sec === 2
    ? <StiltDog x={1400 - ((t - 86.58) * 90) % 1900} y={FEET - 60} s={0.9} t={t * 1.2} leg={900} long={3.2} nlegs={18} neck={300 + Math.sin(t * 2) * 150} o={0.92} />
    : sec === 3 ? <LegFish x={-300 + ((t - 139.12) * 110) % 1700} y={FEET + 40} s={1.6} t={t * 1.2} col={VAPOR} /> : null;
  const BG = <>{sec === 1 ? <Aisle t={t} speed={1.4} /> : sec === 2 ? <Plaza t={t} scroll={t * 300} trees busts /> : <Collage t={t} />}{colossus}<Floaters t={t} seed={sec * 3 + k} n={6} /></>;
  const walker = (x = 540, s = 0.95, extra: Partial<HostProps> = {}) => host(t, { x, y: FEET + bob(t, 16), s, walk: WALK(t), aL: 20 + Math.sin(WALK(t)) * 22, aR: 20 - Math.sin(WALK(t)) * 22, ...extra });
  switch (k) {
    case 0:
      return (<>{BG}{walker(540, 1.0)}{pals(t)}<Debris t={t} n={12} seed={i} speed={3} />{sec === 3 && <Parade t={t} />}</>);
    case 1: // stupid mental health: canned
      return (
        <>
          {BG}
          <Layer style={{ background: "rgba(20,8,31,0.35)" }} />
          <CanTower t={t} sec={sec} />
          <T x={540} y={430} size={52} font={TERM} color={ACID} shadow={`3px 3px 0 ${INK}`} rot={Math.sin(t * 5) * 3} scale={1 + 0.1 * pulse(t, 9)}>{[`aisle 9 · mental health · $0.00 · ${1 + beatIndex(t) % 9} left`, `aisle 9 · NOW DANCING · ${10 - beatIndex(t) % 10} left`, `aisle 9 · CONTENTS MAY BOING`][sec - 1]}</T>
          {sec === 1 && walker(960, 0.45)}
        </>
      );
    case 2: // boots: close-up on the melting floor
      return (
        <>
          {BG}
          <Cam zoom={2.2} cx={540} cy={FEET - 60}>{walker(540, 1.0)}</Cam>
          {[0, 1, 2, 3, 4].map((j) => { const f = (u * 1.6 + j * 0.2) % 1; return <div key={j} style={{ position: "absolute", left: 300 + j * 120 + f * (j - 2) * 120, top: 1080 - f * 300 + f * f * 360, width: 50, height: 50, background: j % 2 ? VAPOR : INK, border: `4px solid ${CREAM}`, transform: `rotate(${f * 400}deg)` }} />; })}
        </>
      );
    case 3: { // kindness for myself: a self-hug, orbiting hearts in ASCII
      return (
        <>
          {BG}
          <Layer style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,79,216,0.55), rgba(255,79,216,0) 60%)" }} />
          {Array.from({ length: 10 }, (_, j) => { const a = t * 2 + (j / 10) * Math.PI * 2; return <T key={j} x={540 + Math.cos(a) * 330} y={720 + Math.sin(a) * 240} size={64} font={TERM} color={j % 2 ? VAPOR : CREAM} shadow={`3px 3px 0 ${INK}`} w={200}>{"<3"}</T>; })}
          {host(t, { x: 540, y: FEET, s: 1.0, aL: -60, aR: -60 })}
          <T x={540} y={430} size={54} font={TERM} color={ACID} bg={INK} pad={10}>{"self.kindness += 1"}</T>
        </>
      );
    }
    case 4: // a dog (on stilts)
      return (
        <>
          {BG}
          <StiltDog x={lerp(1300, 380, easeOut(ramp(t, S(i), S(i) + 1.2)))} y={FEET + 20} s={0.95} t={t * 1.6} leg={640} nlegs={sec === 1 ? 4 : sec === 2 ? 10 : 16} long={sec === 1 ? 1 : sec === 2 ? 1.8 : 2.6} neck={W(i, /dog/) < t ? 260 * easeOut(ramp(t, W(i, /dog/), W(i, /dog/) + 0.5)) : 0} />
          {walker(820, 0.7, { walk: 0, aL: 160, aR: 160 })}
          {sec === 3 && <Parade t={t} />}
        </>
      );
    case 5:
      if (sec === 2) { // two!
        const tw = W(i, /two/);
        return (
          <>
            {BG}
            <StiltDog x={360} y={FEET + 20} s={0.85} t={t} leg={600} />
            <StiltDog x={lerp(1300, 720, easeOut(ramp(t, tw - 0.3, tw + 0.3)))} y={FEET + 20} s={0.85} t={t + 0.4} leg={720} flip col="#d8d0e8" />
          </>
        );
      }
      return ( // a rock, on a shelf, in a spotlight
        <>
          {BG}
          <Layer style={{ background: "rgba(20,8,31,0.55)" }} />
          <div style={{ position: "absolute", left: 220, top: 300, width: 640, height: 900, background: "linear-gradient(180deg, rgba(255,246,224,0), rgba(255,246,224,0.45))", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)" }} />
          <div style={{ position: "absolute", left: 200, top: 1000, width: 680, height: 40, background: CREAM, border: `5px solid ${INK}` }} />
          <PolyRock x={540} y={1000} s={1.6 * pop(t, W(i, /rock/) - 0.2)} t={t} />
          {sec === 3 && <Parade t={t} />}
        </>
      );
    case 6:
      if (sec === 2) return (<>{BG}<DiscoSnail x={lerp(1400, 740, easeOut(ramp(t, S(i), E(i))))} y={FEET + 10} s={1.1} t={t} stalk={2.4} />{walker(260, 0.8, { flip: true })}<T x={260} y={440} size={52} font={TYPE} color={CREAM} shadow={`3px 3px 0 ${INK}`} w={420}>(not looking)</T></>);
      return ( // something wonderful: the end-cap fridge opens on an eye of light
        <>
          {BG}
          <Fridge x={540} y={FEET} s={1.2} t={t} open={easeOut(ramp(t, S(i), W(i, /wonderful|excellent/)))} label="???" />
          <Eye x={540} y={720} r={90 * pop(t, W(i, /wonderful|excellent/))} t={t} />
          <Debris t={t} n={10} seed={i} speed={4} glyphs={["✦", "*", "+", "✧"]} color={ACID} />
        </>
      );
    default:
      if (sec === 2) { // ran into the snail
        const bonk = W(i, /run/);
        const hit = t >= bonk;
        return (
          <>
            {BG}
            <Cam zoom={1 + (hit ? 0.15 * Math.exp(-(t - bonk) * 6) : 0)} rot={hit ? Math.sin((t - bonk) * 40) * 3 * Math.exp(-(t - bonk) * 4) : 0}>
              <DiscoSnail x={720} y={FEET + 10} s={1.1} t={t} stalk={2.4} />
              {host(t, { x: hit ? 380 : lerp(180, 420, ramp(t, S(i), bonk)), y: FEET, s: 0.8, rot: hit ? -12 : 0, walk: hit ? 0 : WALK(t), screen: hit ? { err: "BONK" } : screenAt(t) })}
            </Cam>
            {hit && <Tear t={t} amount={Math.exp(-(t - bonk) * 3)} />}
          </>
        );
      }
      return ( // just around the block: the world turns a corner (Escher)
        <>
          <Cam rot={easeInOut(ramp(t, S(i), E(i))) * 90} cx={540} cy={860} zoom={1.25}>{BG}</Cam>
          {walker(540, 0.9)}
          {sec === 3 && <Parade t={t} />}
        </>
      );
  }
}

/** the last chorus: every place at once, as a collage of windows */
function Collage({ t }: { t: number }) {
  const wins: [number, number, number, number, number][] = [[300, 520, 520, 560, -4], [780, 640, 520, 600, 5], [420, 960, 600, 420, 2]];
  return (
    <>
      <Relativity t={t} warm />
      {wins.map(([x, y, w, h, rot], k) => (
        <div key={k} style={{ position: "absolute", left: x - w / 2 + Math.sin(t + k) * 20, top: y - h / 2, width: w, height: h, transform: `rotate(${rot + Math.sin(t * 1.3 + k) * 2}deg)`, border: `6px solid ${INK}`, overflow: "hidden", boxShadow: `12px 12px 0 ${INK}` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${w / 1080})`, transformOrigin: "0 0" }}>
            {k === 0 ? <Aisle t={t} speed={2} signs={false} /> : k === 1 ? <Plaza t={t} scroll={t * 500} trees /> : <DoorTunnel t={t} speed={1.5} />}
          </div>
        </div>
      ))}
    </>
  );
}
function Parade({ t }: { t: number }) {
  const sc = t * 200;
  const at = (k: number) => ((k * 300 - sc) % 2100 + 2100) % 2100 - 300;
  return (
    <>
      <CompassBird x={at(1)} y={560 + Math.sin(t * 3) * 30} r={60} t={t} construct={0.6} />
      <PolyRock x={at(2)} y={FEET + bob(t + 0.2, 20)} s={0.45} t={t} tag={false} />
      <StickyCrow x={at(3)} y={680 + Math.sin(t * 2) * 40} s={0.5} t={t} />
      <Can x={at(4)} y={FEET - 80 + bob(t, 30)} s={0.7} label="AIR" t={t} />
      <FractalTree x={at(5)} y={FEET} s={0.4} t={t} depth={5} />
      <Cart x={at(6)} y={FEET + bob(t + 0.1, 16)} s={0.6} t={t} />
      <LegFish x={at(7)} y={FEET + 30} s={0.55} t={t * 1.5} />
      <StiltDog x={at(8.5)} y={FEET + 30} s={0.4} t={t * 2} leg={420} long={3} nlegs={16} neck={200 + Math.sin(t * 4) * 120} />
      <CompassBird x={at(10)} y={600 + Math.sin(t * 5) * 40} r={70} t={t} construct={0} legLen={260} eyes={5} />
    </>
  );
}

// ------------------------------------------------------------------ POST: the stairs, the grid, the telescope
function Grid4({ t, i, dark = false }: { t: number; i: number; dark?: boolean }) {
  const items: [string, RegExp, string][] = [["DOG", /Dog/, PEACH], ["ROCK", /rock/, LILAC], ["BIRD", /bird/, TEAL], ["TREE", /tree/, ACID]];
  return (
    <>
      <Paper />
      {dark && <Layer style={{ background: "rgba(20,8,31,0.8)" }} />}
      {items.map(([w, re, c], k) => {
        const at = W(i, re), on = t >= at;
        const fresh = on ? Math.exp(-(t - at) * 8) : 0;
        const cx = 30 + (k % 2) * 520, cy = 400 + Math.floor(k / 2) * 360;
        return (
          <div key={k} style={{ position: "absolute", left: cx, top: cy, width: 500, height: 340, background: on ? c : dark ? "#241433" : "#d8d2c2", border: `6px solid ${INK}`, overflow: "hidden", transform: `rotate(${(k % 2 ? 1 : -1) * (1.5 + fresh * 4)}deg) scale(${1 + 0.06 * fresh})` }}>
            {on && k === 0 && <StiltDog x={300} y={330} s={0.32} t={t} leg={420} />}
            {on && k === 1 && <PolyRock x={300} y={290} s={0.8} t={t} tag={false} />}
            {on && k === 2 && <CompassBird x={320} y={190} r={80} t={t} />}
            {on && k === 3 && <FractalTree x={320} y={330} s={0.45} t={t} depth={6} />}
            <div style={{ position: "absolute", left: 14, top: 4, fontFamily: on ? [BLACK, FRAK, MARKER, RUBIK][k] : BLACK, fontSize: 96, color: on ? INK : "#8a8296" }}>{w}</div>
          </div>
        );
      })}
    </>
  );
}

function Post({ t, i, late }: { t: number; i: number; late: boolean }) {
  const k = i - (late ? 72 : 22);
  const [aL, aR] = dance(t);
  switch (k) {
    case 0: case 1: {
      const hey = W(i, /hey/);
      return (
        <>
          <Relativity t={t} warm={late} />
          <Debris t={t} n={10} seed={i} speed={2} />
          {host(t, { x: 540, y: FEET + bob(t, 30), s: 0.95, aL, aR, sy: 1 - 0.06 * pulse(t, 8) })}
          {t > hey && <Ransom text="HEY!" y={420} size={130} t={t} t0={hey} seed={i + 40} o={1 - ramp(t, hey + 0.8, hey + 1.0)} />}
          {k === 1 && t > W(i, /sun/) && <div style={{ position: "absolute", left: 760 + (t - W(i, /sun/)) * 700, top: 500 - (t - W(i, /sun/)) * 400, width: 160, height: 160, borderRadius: 80, background: "#ffe14d", border: `6px solid ${INK}` }} />}
        </>
      );
    }
    case 2: case 4: return <Summon t={t} i={i} />;
    case 3: { // what's out there for me? a telescope of eyes
      const pan = Math.sin(u(t, i) * 2.2) * 300;
      return (
        <>
          <Cam zoom={1.7} cx={540 + pan} cy={820}><Plaza t={t} trees /></Cam>
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}><path fillRule="evenodd" fill={INK} d="M0,0 H1080 V1920 H0Z M80,800 a240,240 0 1,0 480,0 a240,240 0 1,0 -480,0Z M520,800 a240,240 0 1,0 480,0 a240,240 0 1,0 -480,0Z" /></svg>
          <T x={540} y={430} size={54} font={TERM} color={ACID}>{`$ nmap outside.local${".".repeat(1 + Math.floor(t * 4) % 3)}`}</T>
        </>
      );
    }
    default: {
      if (late) { // let's go out and... (^C)
        const cut = W(i, /and/) + 0.3;
        const frozen = t > cut;
        return (
          <>
            <Relativity t={frozen ? cut : t} warm />
            {frozen && <Layer style={{ background: "rgba(20,8,31,0.75)" }} />}
            {host(frozen ? cut : t, { x: 540, y: FEET, s: 0.95, aL: 150, aR: 150, screen: frozen ? { err: "^C" } : screenAt(t) })}
            {frozen && <T x={540} y={430} size={60} font={TERM} color={BLOOD} bg={INK} pad={10}>{"Process interrupted" + (Math.floor(t * 3) % 2 ? "_" : " ")}</T>}
          </>
        );
      }
      const z = 1 + easeIn(ramp(t, S(i), E(i))) * 6;
      return (
        <>
          <Plaza t={t} trees />
          <Cam zoom={z} cx={540} cy={FEET - 0.95 * 610 - 4}>{host(t, { x: 540, y: FEET, s: 0.95, aL: 160, aR: 160, screen: { sky: true } })}</Cam>
        </>
      );
    }
  }
}
const u = (t: number, i: number) => t - S(i);

// ------------------------------------------------------------------ V2: the discoveries, on the plaza
function Plinth({ x, y }: { x: number; y: number }) {
  return <div style={{ position: "absolute", left: x - 200, top: y, width: 400, height: 260, backgroundImage: `url(${staticFile("px/marble.png")})`, backgroundSize: "360px 640px", border: `6px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}` }} />;
}
function Verse2({ t, i }: { t: number; i: number }) {
  const uu = u(t, i);
  const scroll = t * 120;
  const watcher = (x: number, s = 0.55) => host(t, { x, y: FEET + bob(t, 10), s, aL: 150, aR: 150 });
  const base = <><Plaza t={t} scroll={scroll} trees={i % 2 === 0} palms={i % 2 === 1} busts={false} /><Floaters t={t} seed={i} n={5} /></>;
  switch (i) {
    case 28: { // a really good stick
      const at = W(28, /stick/);
      return (
        <>
          {base}
          <Layer style={{ background: "rgba(20,8,31,0.4)" }} />
          <Plinth x={540} y={880} />
          <Svg x={540} y={780 - Math.sin(t * 3) * 20} w={640} h={260} scale={pop(t, at - 0.15)} rot={-16 + Math.sin(t * 2) * 6}>
            <path d="M-260,20 Q-90,-20 0,0 Q70,12 120,-24 L170,-80 M120,-24 Q190,-12 250,-34" fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" />
            <path d="M-260,20 Q-90,-20 0,0 Q70,12 120,-24 L170,-80 M120,-24 Q190,-12 250,-34" fill="none" stroke="#b8732c" strokeWidth={28} strokeLinecap="round" />
          </Svg>
          <Debris t={t} n={12} seed={5} glyphs={["★", "✦", "+", "*"]} color="#ffe14d" />
          {watcher(900)}
        </>
      );
    }
    case 29: { // a dog in a jacket that's extra thick
      const j = ramp(t, W(29, /jacket/), E(29));
      return (<>{base}<StiltDog x={520} y={FEET + 20} s={0.9} t={t} leg={500} nlegs={6} neck={60 + j * 200} jacket={0.3 + j * 1.6} /><T x={540} y={430} size={56} font={TERM} color={INK} bg={ACID} pad={10}>{`jacket.thickness = ${(1 + j * 9).toFixed(1)}`}</T>{watcher(900)}</>);
    }
    case 30: { // a crow with secrets, a tiny cat (in a window in a window)
      const cat = W(30, /cat/);
      return (
        <>
          {base}
          <StickyCrow x={340} y={900} s={1.25} t={t} />
          <Win x={760} y={420} w={480} title="secrets.txt" bar={LILAC} scale={pop(t, W(30, /secrets/))} rot={3}>{"the moon is\na big rock"}</Win>
          {t > cat && (
            <Win x={780} y={740} w={360} title="cat.png" bar={PEACH} scale={pop(t, cat)} rot={-4}>
              <div style={{ position: "relative", height: 150 }}>
                <div style={{ position: "absolute", left: 120, top: 40, width: 60, height: 60, border: `3px solid ${INK}`, background: CREAM }}>
                  <div style={{ position: "absolute", left: 22, top: 26, width: 16, height: 12, borderRadius: 6, background: INK }} />
                  <div style={{ position: "absolute", left: 22, top: 20, width: 0, height: 0, borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderBottom: `7px solid ${INK}` }} />
                </div>
              </div>
            </Win>
          )}
        </>
      );
    }
    case 31: { // a mushroom wearing a mushroom hat (Droste)
      const z = Math.pow(2, (uu * 1.3) % 1);
      const Y = 520;
      return (
        <>
          {base}
          <Layer style={{ background: "rgba(198,255,0,0.25)" }} />
          {Array.from({ length: 7 }, (_, k) => {
            const sc = 1.2 * Math.pow(0.5, k) * z;
            const y = Y + 1.1 * 300 * Math.pow(0.5, k) * z;
            return (
              <Svg key={k} x={540} y={y} w={400} h={360} scale={sc} o={k === 0 ? 1 - ramp(z, 1.6, 2) : 1} rot={Math.sin(t * 2 + k) * 4}>
                <rect x={-50} y={-10} width={100} height={150} rx={30} fill={CREAM} stroke={INK} strokeWidth={10} />
                <path d="M-180,0 Q-170,-150 0,-160 Q170,-150 180,0Z" fill={[BLOOD, VAPOR, TEAL, ACID][k % 4]} stroke={INK} strokeWidth={10} />
                {[-100, -20, 70].map((dx, j) => <circle key={j} cx={dx} cy={-70 - (j % 2) * 30} r={24} fill={CREAM} />)}
                <circle cx={-20} cy={50} r={9} fill={INK} /><circle cx={20} cy={50} r={9} fill={INK} />
              </Svg>
            );
          })}
        </>
      );
    }
    case 32: { // somebody's garden, a ridiculous gnome (marble)
      const g = W(32, /gnome/);
      return (
        <>
          {base}
          {[0, 1, 2, 3, 4].map((k) => <FractalTree key={k} x={120 + k * 210} y={1060} s={0.35} t={t + k} depth={5} hue={k} />)}
          {t > g && <DoorTunnel t={t} speed={2} o={0.55} />}
          <Bust x={540 + Math.sin(t * 3) * 160} y={FEET + 40} s={t > g ? 1.1 : 0.7} t={t * (t > g ? 3 : 1)} id="gn" gnome shades={t > g} legs={t > g} />
        </>
      );
    }
    case 33: { // a little free library on my way home: books fly away as birds
      const lib = W(33, /library/);
      return (
        <>
          {base}
          <div style={{ position: "absolute", left: 380, top: 640, width: 320, height: 300, background: "#ffd36b", border: `8px solid ${INK}` }}>
            <div style={{ position: "absolute", left: 30, top: 30, width: 244, height: 220, background: NIGHT, border: `5px solid ${INK}` }} />
            <div style={{ position: "absolute", left: 0, top: -50, width: 304, height: 50, fontFamily: BLACK, fontSize: 40, color: INK, textAlign: "center" }}>FREE</div>
          </div>
          <div style={{ position: "absolute", left: 520, top: 940, width: 40, height: 180, background: "#8a5a2b", border: `6px solid ${INK}` }} />
          {Array.from({ length: 9 }, (_, k) => {
            const f = t - lib - k * 0.1;
            if (f < 0) return null;
            const x = 540 + f * (160 + k * 70) * (k % 2 ? 1 : -1), y = 780 - f * 280 + Math.sin(f * 14 + k) * 20;
            const flap = Math.sin(f * 24 + k) * 40;
            return (
              <Svg key={k} x={x} y={y} w={160} h={120}>
                <path d={`M0,0 L-60,${-flap} L-60,${30 - flap} L0,30Z`} fill={[VAPOR, TEAL, ACID, PEACH][k % 4]} stroke={INK} strokeWidth={5} />
                <path d={`M0,0 L60,${-flap} L60,${30 - flap} L0,30Z`} fill={CREAM} stroke={INK} strokeWidth={5} />
              </Svg>
            );
          })}
          {watcher(880)}
        </>
      );
    }
    case 34: { // a puddle with a whole sky inside: the world flips (Escher)
      const flip = easeInOut(ramp(t, W(34, /whole/), E(34)));
      return (
        <>
          <Cam rot={flip * 180} cx={540} cy={960}>{base}</Cam>
          <div style={{ position: "absolute", left: 140, top: 1010 - flip * 60, width: 800, height: 160 + flip * 400, borderRadius: "50%", border: `8px solid ${INK}`, overflow: "hidden" }}><DitherSky t={t} h={600} /></div>
          {host(t, { x: 540, y: 1020, s: 0.7, rot: flip * 180, screen: { sky: true } })}
        </>
      );
    }
    default: { // there's some pretty cool stuff outside: everything orbits (a kaleidoscope)
      const items = [
        (x: number, y: number, k: number) => <PolyRock key={k} x={x} y={y + 60} s={0.4} t={t} tag={false} />,
        (x: number, y: number, k: number) => <CompassBird key={k} x={x} y={y} r={50} t={t} construct={0} />,
        (x: number, y: number, k: number) => <StickyCrow key={k} x={x} y={y + 40} s={0.4} t={t} />,
        (x: number, y: number, k: number) => <Can key={k} x={x} y={y} s={0.6} label="SKY" col="#5fd0ff" />,
        (x: number, y: number, k: number) => <FractalTree key={k} x={x} y={y + 80} s={0.25} t={t} depth={5} />,
        (x: number, y: number, k: number) => <Bust key={k} x={x} y={y + 80} s={0.3} t={t} id={`o${k}`} />,
      ];
      return (
        <>
          <Relativity t={t} />
          {items.map((f, k) => { const a = t * 1.8 + (k / items.length) * Math.PI * 2; return f(540 + Math.cos(a) * 360, 780 + Math.sin(a) * 300, k); })}
          {host(t, { x: 540, y: FEET, s: 0.8, aL: 160, aR: 160 })}
        </>
      );
    }
  }
}

// ------------------------------------------------------------------ PRE2
function Pre2({ t, i }: { t: number; i: number }) {
  const uu = u(t, i);
  switch (i) {
    case 36: { // a little adventure: a map three feet long, drawn in marker on a zine page
      const k = ramp(t, S(i) + 0.2, E(i));
      return (
        <>
          <Paper />
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1200}><path d="M160,1000 C340,700 460,980 600,760 S820,560 860,480" fill="none" stroke={BLOOD} strokeWidth={12} strokeDasharray="26 20" /></svg>
          <T x={180} y={960} size={80} font={MARKER} color={INK} w={300}>home</T>
          <T x={860} y={420} size={120} font={MARKER} color={BLOOD} w={200}>X</T>
          <T x={540} y={560} size={56} font={TYPE} color={INK} rot={-4}>total distance: 3 ft</T>
          {host(t, { x: lerp(200, 840, k), y: lerp(1000, 520, k), s: 0.28, walk: WALK(t) })}
        </>
      );
    }
    case 37: { // a change of temperature: the thermometer melts
      const k = ramp(t, S(i), E(i));
      return (
        <>
          <Layer style={{ background: k < 0.5 ? `linear-gradient(180deg, ${TEAL}, #d8f6ff)` : `linear-gradient(180deg, #ff6a3d, #ffe14d)` }} />
          <Debris t={t} n={10} seed={37} glyphs={k < 0.5 ? ["*", "❄", "·"] : ["~", "≈", "°"]} color={k < 0.5 ? "#fff" : INK} />
          <Svg x={220} y={760} w={200} h={760}>
            <path d={`M-40,-300 L40,-300 L40,${220 + k * 60} Q60,${280 + k * 140} 20,${300 + k * 160} Q0,${330 + k * 200} -20,${300 + k * 160} Q-60,${280 + k * 100} -40,${220 + k * 60}Z`} fill={CREAM} stroke={INK} strokeWidth={8} />
            <rect x={-18} y={260 - k * 520} width={36} height={k * 520 + 40} fill={BLOOD} />
          </Svg>
          {host(t, { x: 680, y: FEET, s: 0.95, aL: 30 + k * 130, aR: 30 + k * 130, rot: k < 0.5 ? Math.sin(t * 40) * 2 : 0 })}
          <Flash amount={k >= 0.5 ? Math.exp(-(t - lerp(S(i), E(i), 0.5)) * 8) : 0} />
        </>
      );
    }
    case 38: { // don't need a plan, don't need a goal: marker through both
      const notes: [string, RegExp, number][] = [["PLAN", /plan/, 300], ["GOAL", /goal/, 780]];
      return (
        <>
          <Paper />
          {notes.map(([w, re, x], k) => {
            const at = W(i, re), ok = t >= at + 0.1;
            const fall = ramp(t, at + 0.6, at + 1.3);
            return (
              <div key={k} style={{ position: "absolute", left: x - 200, top: 480 + fall * 900, width: 400, height: 400, background: k ? TEAL : "#ffe14d", border: `6px solid ${INK}`, transform: `rotate(${(k ? 5 : -6) + fall * 90}deg)`, boxShadow: `12px 12px 0 ${INK}` }}>
                <div style={{ position: "absolute", left: 0, top: 130, width: 400, textAlign: "center", fontFamily: MARKER, fontSize: 120, color: INK }}>{w}</div>
                {ok && <svg width={400} height={400} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M40,${60 + boil(t, k, 8)} L360,340 M360,60 L40,${340 + boil(t, k + 3, 8)}`} stroke={BLOOD} strokeWidth={34} strokeLinecap="round" /></svg>}
              </div>
            );
          })}
          {host(t, { x: 540, y: FEET + 40, s: 0.55, aL: 150, aR: 150 })}
        </>
      );
    }
    default: { // just take your body for a stroll: the head walks the body on its cable
      const sc = t * 260;
      const hx = 300, hy = 640 + Math.sin(t * 4) * 30;
      return (
        <>
          <Plaza t={t} scroll={sc} palms busts={false} />
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1400}><path d={`M${hx + 60},${hy + 60} Q${520},${900 + Math.sin(t * 5) * 30} ${700},${FEET - 520}`} fill="none" stroke={INK} strokeWidth={10} /></svg>
          <Svg x={hx} y={hy} w={320} h={300} scale={0.8} rot={Math.sin(t * 3) * 10}><g transform="translate(0,0)">{/* the head on its own */}</g></Svg>
          <Host t={t} x={700} y={FEET + bob(t, 14)} s={0.95} walk={WALK(t)} headless aL={20} aR={20} {...outfit(t)} />
          <HeadOnly t={t} x={hx} y={hy} />
          <T x={700} y={430} size={52} font={TERM} color={INK} bg={ACID} pad={10}>{"body.walk() // headless mode"}</T>
        </>
      );
    }
  }
}
function HeadOnly({ t, x, y }: { t: number; x: number; y: number }) {
  return (
    <Svg x={x} y={y} w={340} h={340} scale={0.95} rot={Math.sin(t * 3) * 10}>
      <path d="M-140,-110 L140,-110 L150,100 L-150,100Z" fill="#d9d2c0" stroke={INK} strokeWidth={7} />
      <rect x={-120} y={-92} width={240} height={176} rx={26} fill="#06140c" stroke={INK} strokeWidth={7} />
      <text x={0} y={20} textAnchor="middle" fontFamily="VT323" fontSize={64} fill={PHOS}>(^_^)</text>
      <path d="M-160,-20 q-40,-30 -20,-70 M160,-20 q40,-30 20,-70" fill="none" stroke={INK} strokeWidth={8} />
    </Svg>
  );
}

// ------------------------------------------------------------------ INT: man outside
const OPTS: [string, string][] = [
  ["--too-cold", "wear a coat"], ["--too-wet", "puddle boats"], ["--too-dark", "christmas lights"], ["--too-tired", "5 min is fine"],
  ["--mile", "don't."], ["--stay", "don't."], ["--turn-around", "you can."], ["--exam", "there is none"],
];
function Faq({ t, i }: { t: number; i: number }) {
  const k = i - 48;
  const L = LINES[i];
  const q = L.text.includes("?") ? L.text.split("?")[0] + "?" : L.text;
  const ansT = L.words[q.split(" ").length]?.t ?? S(i) + 0.6;
  const ans = t >= ansT;
  const gag = (() => {
    switch (i) {
      case 48: return host(t, { x: 760, y: FEET, s: 0.7, coat: ans, rot: ans ? 0 : Math.sin(t * 40) * 3 });
      case 49: return (<>{[0, 1, 2].map((j) => <Svg key={j} x={600 + ((u(t, i) * 140 + j * 180) % 480)} y={1020 + Math.sin(t * 4 + j) * 10} w={200} h={140}><path d="M-80,0 L80,0 L50,40 L-50,40Z M0,0 L0,-80 L-50,0Z M0,-80 L50,0Z" fill={PAPER} stroke={INK} strokeWidth={5} /></Svg>)}<div style={{ position: "absolute", left: 520, top: 1050, width: 520, height: 60, borderRadius: "50%", background: TEAL, opacity: 0.6 }} /></>);
      case 50: return (<>{Array.from({ length: 9 }, (_, j) => { const on = (j + Math.floor(t * 6)) % 3 !== 0; const c = [BLOOD, ACID, TEAL, VAPOR, "#ffe14d"][j % 5]; return <div key={j} style={{ position: "absolute", left: 560 + j * 52, top: 860 + Math.sin(j / 8 * Math.PI) * 50, width: 28, height: 40, borderRadius: 14, background: c, border: `4px solid ${INK}`, boxShadow: on ? `0 0 34px 14px ${c}` : undefined, opacity: on ? 1 : 0.4 }} />; })}</>);
      case 51: return <T x={780} y={820} size={150} font={TERM} color={ACID} shadow={`6px 6px 0 ${INK}`} w={500}>{`${4 - Math.floor(u(t, i))}:${String(59 - Math.floor((u(t, i) * 60) % 60)).padStart(2, "0")}`}</T>;
      case 52: case 53: return ans ? <Ransom text="DON'T." x={780} y={800} size={110} t={t} t0={ansT} seed={i} w={520} /> : null;
      case 54: return host(t, { x: 780, y: FEET, s: 0.7, flip: Math.floor(u(t, i) * 4) % 2 === 1 });
      default: return (
        <div style={{ position: "absolute", left: 600, top: 760, width: 400, height: 320, background: CREAM, border: `6px solid ${INK}`, transform: "rotate(5deg)", fontFamily: TYPE, fontSize: 42, color: INK, padding: 16, whiteSpace: "pre" }}>
          {"EXERCISE EXAM\n1. run 5k\n2. enjoy it"}
          {ans && <div style={{ position: "absolute", left: 40, top: 90, fontFamily: BLACK, fontSize: 100, color: BLOOD, border: `10px solid ${BLOOD}`, padding: "0 14px", transform: `rotate(-16deg) scale(${pop(t, ansT)})` }}>VOID</div>}
        </div>
      );
    }
  })();
  return (
    <>
      <Layer style={{ background: k === 2 ? "#05020a" : NIGHT }} />
      <MeltFloor t={t} y={1180} h={740} o={0.55} />
      <Debris t={t} n={8} seed={i + 9} glyphs={["?", "--", "-h", "man"]} color={LILAC} o={0.5} />
      <div style={{ position: "absolute", left: 30, top: 400, width: 1000, fontFamily: TERM, fontSize: 46, color: CREAM, lineHeight: 1.12, whiteSpace: "pre" }}>
        <div style={{ color: VAPOR }}>{"OUTSIDE(1)          General Commands"}</div>
        <div style={{ color: TEAL, marginTop: 10 }}>OPTIONS</div>
        {OPTS.slice(0, k + 1).map(([o, a], j) => (
          <div key={j} style={{ opacity: j === k ? 1 : 0.45 }}>
            <span style={{ color: ACID }}>{"  " + o.padEnd(15)}</span>
            <span style={{ background: j === k && ans ? VAPOR : "transparent", color: j === k && ans ? INK : CREAM }}>{j < k || ans ? a : "?"}</span>
          </div>
        ))}
      </div>
      {gag}
    </>
  );
}

// ------------------------------------------------------------------ BR: soft, then the pep talk
function Bridge({ t, i }: { t: number; i: number }) {
  const uu = u(t, i);
  switch (i) {
    case 56: return ( // lying in the grass, ASCII clouds
      <>
        <DitherSky t={t * 0.4} />
        {[0, 1, 2].map((k) => <T key={k} x={((t * 20 + k * 400) % 1400) - 200} y={460 + k * 160} size={52} font={TERM} color="#fff" w={420} align="left">{["  .--.\n (    ).\n(___(__)", " .-~~-.\n(  ~~  )", "  _  _\n (_)(_)_"][k]}</T>)}
        <Grass t={t} y={1040} />
        {host(t, { x: 560, y: 1250, s: 0.8, rot: -90, aL: 170, aR: 170 })}
        <T x={540} y={430} size={50} font={TERM} color={INK} bg={CREAM} pad={8}>distance from door: 3 ft</T>
      </>
    );
    case 57: { // the bar, lowered to the ground
      const low = easeInOut(ramp(t, S(i), W(i, /bar/) + 0.3));
      const step = ramp(t, W(i, /bar/) + 0.4, E(i));
      return (
        <>
          <DitherSky t={t * 0.4} />
          <Grass t={t} y={1100} />
          <div style={{ position: "absolute", left: 120, top: lerp(640, 1090, low), width: 840, height: 34, background: `repeating-linear-gradient(90deg, ${BLOOD} 0 60px, ${CREAM} 60px 120px)`, border: `5px solid ${INK}` }} />
          {host(t, { x: lerp(300, 800, step), y: FEET - Math.sin(step * Math.PI) * 120, s: 0.7, walk: WALK(t) })}
          <T x={540} y={440} size={54} font={TERM} color={INK} bg={CREAM} pad={8}>{`bar.height = ${Math.round((1 - low) * 100)}cm`}</T>
        </>
      );
    }
    case 58: { // you don't have to change your life
      const no = W(i, /life/);
      return (
        <>
          <Layer style={{ background: NIGHT }} />
          <div style={{ position: "absolute", left: 40, top: 420, width: 1000, fontFamily: TERM, fontSize: 56, color: CREAM, whiteSpace: "pre", lineHeight: 1.15 }}>
            {"$ git reset --hard ~/life\n"}<span style={{ color: BLOOD }}>{"This will discard everything.\nContinue? [y/N] "}</span><span style={{ background: t > no ? ACID : "transparent", color: INK }}>{t > no ? "N" : Math.floor(t * 3) % 2 ? "_" : " "}</span>
            {t > no + 0.3 && <span style={{ color: ACID }}>{"\nAborted. You are fine."}</span>}
          </div>
          {host(t, { x: 540, y: FEET + 40, s: 0.6 })}
        </>
      );
    }
    case 59: return ( // you don't even have to like it
      <>
        <Plaza t={t} sun={0.6} />
        {host(t, { x: 420, y: FEET, s: 0.9 })}
        <div style={{ position: "absolute", left: 640, top: 600, width: 340, height: 300, background: "#ffe14d", border: `6px solid ${INK}`, transform: `rotate(6deg) scale(${pop(t, W(i, /like/) - 0.2)})`, fontFamily: MARKER, fontSize: 60, color: INK, textAlign: "center", paddingTop: 50, boxShadow: `10px 10px 0 ${INK}` }}>enjoying it:{"\n"}optional</div>
      </>
    );
    case 60: { // take your brain out for a spin: the laundromat
      return (
        <>
          <Layer style={{ background: `linear-gradient(180deg, ${LILAC}, ${TEAL})` }} />
          {[0, 1, 2].map((k) => {
            const x = 200 + k * 340;
            return (
              <div key={k} style={{ position: "absolute", left: x - 150, top: 560, width: 300, height: 400, background: CREAM, border: `7px solid ${INK}`, borderRadius: 20 }}>
                <div style={{ position: "absolute", left: 40, top: 90, width: 220, height: 220, borderRadius: 110, background: k === 1 ? "#5fd0ff" : "#c7c1d6", border: `10px solid ${INK}`, overflow: "hidden" }}>
                  {k === 1 && <div style={{ position: "absolute", left: 40, top: 50, width: 140, height: 110, borderRadius: "50% 50% 45% 45%", background: "#ff9ccf", border: `5px solid ${INK}`, transform: `rotate(${t * 720}deg)`, transformOrigin: "70px 55px" }} />}
                </div>
                <div style={{ position: "absolute", left: 20, top: 20, width: 260, height: 40, background: k === 1 ? ACID : "#ddd", border: `4px solid ${INK}`, fontFamily: TERM, fontSize: 40, textAlign: "center", lineHeight: "34px" }}>{k === 1 ? "SPIN: BRAIN" : "out of order"}</div>
              </div>
            );
          })}
          {host(t, { x: 880, y: FEET + 40, s: 0.5 })}
        </>
      );
    }
    case 61: return (<><DoorTunnel t={t} speed={0.8} />{host(t, { x: 540, y: FEET + 60, s: 0.6, aR: 150 })}<T x={540} y={430} size={54} font={TERM} color={INK} bg={ACID} pad={8}>{"$ cd ~  # anytime"}</T></>);
    case 62: return ( // the internet will still be there: the den, waiting
      <>
        <Den t={t} depth={2} glow={0.6} rain={false} />
        <Win x={540} y={430} w={760} title="localhost:3000" bar={MINT} scale={pop(t, W(i, /still/) - 0.2)}>{"200 OK\nstill here. take your time."}</Win>
        {host(t, { x: 800, y: FEET, s: 0.8, aR: 150, screen: { face: "(^_^)/" } })}
      </>
    );
    default: { // but first, go get some air: rise through the sky
      const inh = easeInOut(ramp(t, W(i, /air/) - 0.4, E(i)));
      return (
        <>
          <DitherSky t={t} />
          <Cam dy={inh * 500}><Grass t={t} y={1060} /></Cam>
          {host(t, { x: 540, y: FEET - inh * 420, s: 0.9 + inh * 0.4, aL: 60 + inh * 90, aR: 60 + inh * 90, screen: { sky: true } })}
          <Debris t={t} n={8} seed={63} glyphs={["O2", "o", "°", "air"]} color="#fff" speed={1 + inh * 4} />
        </>
      );
    }
  }
}

// ------------------------------------------------------------------ BD: the boot log
const BOOT = ["Started dog.service", "Mounted /dev/rock", "Reached target moss.target", "Finished walk-block.service", "Started bird.service (round)", "Listing ~/outside"];
function Breakdown({ t, i }: { t: number; i: number }) {
  const k = i - 78;
  const uu = u(t, i);
  const hey = LINES[i].words.find((w) => /Hey/.test(w.w))?.t;
  const vis = (() => {
    switch (i) {
      case 78: return (<><Layer style={{ background: "radial-gradient(circle at 70% 52%, rgba(182,156,255,0.55), rgba(182,156,255,0) 45%)" }} /><Grass t={t} y={1080} h={160} /><StiltDog x={760} y={1090} s={0.75} t={t} leg={560} /></>);
      case 79: return <PolyRock x={700 + Math.sin(t * 2) * 120} y={1000} s={1.1} t={t} legs eye run={2} />;
      case 80: { const m = W(80, /moss/); return (<><Grass t={t} y={900} h={220} /><T x={760} y={740} size={60} font={TERM} color={INK} bg={ACID} pad={8} w={520} scale={pop(t, m)}>$ touch grass</T>{t > m && <Flash amount={0.6 * Math.exp(-(t - m) * 6)} color={ACID} />}</>); }
      case 81: return host(t, { x: 760, y: 1100, s: 0.6, walk: WALK(t) * 1.4 });
      case 82: { const rd = W(82, /round/); const rise = easeOut(ramp(t, S(i), rd)); return <CompassBird x={540} y={lerp(1200, 760, rise)} r={lerp(80, 260, rise) * (1 + 0.04 * pulse(t, 8))} t={t} construct={ramp(t, rd - 0.3, rd + 0.2)} />; }
      default: return null;
    }
  })();
  return (
    <>
      <Layer style={{ background: "#05020a" }} />
      <div style={{ position: "absolute", left: 30, top: 400, width: 1000, fontFamily: TERM, fontSize: 46, lineHeight: 1.15, color: CREAM, whiteSpace: "pre" }}>
        {BOOT.slice(0, k + 1).map((b, j) => (
          <div key={j}>[ <span style={{ color: ACID }}>OK</span> ] <span style={{ color: j === k ? VAPOR : CREAM }}>{b}</span></div>
        ))}
        {i === 83 && ["drwxr-xr-x  dog/", "-rw-r--r--  rock", "-rw-r--r--  moss", "drwxr-xr-x  block/", "-rwxr-xr-x  bird (round)", "-rw-r--r--  stick (really good)", "lrwxrwxrwx  sky -> puddle"].map((l, j) => <div key={"l" + j} style={{ color: j % 2 ? TEAL : MINT, opacity: ramp(t, S(i) + j * 0.18, S(i) + j * 0.18 + 0.1) }}>{l}</div>)}
      </div>
      {vis}
      {i !== 81 && host(t, { x: lerp(120, 980, ramp(t, 166.96, 181.3)), y: 1100 + bob(t, 20), s: 0.42, walk: WALK(t) })}
      <Bot x={940} y={1090 - bounce(t) * 50} s={0.45} t={t} hop={bounce(t)} col={ACID} face={k % 2 ? "[OK]" : "^_^"} flip tall={1.5 + k * 0.4} />
      {hey !== undefined && t > hey && <Flash amount={0.35 * Math.exp(-(t - hey) * 8)} color={VAPOR} />}
      {hey !== undefined && t > hey && <Tear t={t} amount={Math.exp(-(t - hey) * 5)} seed={i} />}
    </>
  );
}

// ------------------------------------------------------------------ OUT: home, then everything
function Outro({ t }: { t: number }) {
  const fin = 187.78;
  if (t < fin) {
    return (
      <>
        <Den t={t} depth={2} glow={0.2} rain={false} />
        <Layer style={{ background: "rgba(255,179,138,0.18)" }} />
        <PolyRock x={300} y={985} s={0.3} t={t} tag={false} />
        {host(t, { x: 760, y: FEET, s: 0.95, aL: 6, aR: 6 })}
      </>
    );
  }
  const uu = t - fin;
  const out = 1 - ramp(t, END - 1.0, END - 0.1);
  const [aL, aR] = dance(t);
  const spin = t * 1.4 + uu * uu * 0.15;
  const ring = [
    (x: number, y: number) => <StiltDog x={x} y={y + 120} s={0.32} t={t * 2} leg={360} long={2.6} nlegs={14} neck={160 + Math.sin(t * 5) * 90} />,
    (x: number, y: number) => <LegFish x={x} y={y + 120} s={0.42} t={t * 1.6} col={ACID} />,
    (x: number, y: number) => <CompassBird x={x} y={y - 40} r={60} t={t} construct={0} legLen={140} eyes={5} />,
    (x: number, y: number) => <PolyRock x={x} y={y + 60} s={0.5} t={t * 2} tag={false} legs eye run={3} />,
    (x: number, y: number) => <Bust x={x} y={y + 120} s={0.38} t={t * 3} id="fz" gnome shades legs />,
    (x: number, y: number) => <DiscoSnail x={x} y={y + 60} s={0.4} t={t} stalk={2.6} />,
    (x: number, y: number) => <StickyCrow x={x} y={y + 40} s={0.45} t={t * 2} />,
    (x: number, y: number) => <FloppyBird x={x} y={y} s={0.6} t={t * 2} col={VAPOR} />,
  ];
  return (
    <>
      <Layer style={{ background: `repeating-conic-gradient(from ${t * 160}deg at 50% 52%, ${VAPOR} 0deg 10deg, ${ACID} 10deg 20deg, ${TEAL} 20deg 30deg, ${LILAC} 30deg 40deg)` }} />
      <DoorTunnel t={t} speed={2.4} o={0.55} />
      <Debris t={t} n={26} seed={88} speed={5} glyphs={["✦", "<3", "OK", "*", "~", "(^_^)", "!!", "200 OK"]} color={CREAM} />
      {ring.map((f, j) => { const a = spin + (j / ring.length) * Math.PI * 2; const R = 400 + 30 * Math.sin(t * 6 + j); return <React.Fragment key={j}>{f(540 + Math.cos(a) * R, 880 + Math.sin(a) * 330 - bounce(t + j * 0.05) * 40)}</React.Fragment>; })}
      {[0, 1, 2, 3, 4, 5].map((j) => <Bot key={j} x={90 + j * 180} y={FEET + 150 - bounce(t + j * 0.08) * 70} s={0.42} t={t + j * 0.5} hop={bounce(t + j * 0.08)} col={[LILAC, MINT, PEACH, TEAL, ACID, VAPOR][j]} face={["^o^", "\\o/", "OK", "<3", "^_^", ":D"][j]} flip={j % 2 === 1} tall={1 + (j % 3) * 0.8} />)}
      {host(t, { x: 540, y: FEET + 230 + bob(t, 40), s: 0.78, aL, aR, screen: { sky: true, face: "^_^" }, rot: Math.sin(t * BPS * Math.PI) * 6 })}
      <Flash amount={0.18 * pulse(t, 9, DOWNBEATS)} color={VAPOR} />
      <Ransom text="FINE," y={390} size={120} t={t} t0={fin} seed={91} />
      <Ransom text="I'LL GO" y={530} size={110} t={t} t0={fin + 0.3} seed={92} />
      <Ransom text="OUTSIDE" y={660} size={130} t={t} t0={fin + 0.6} seed={93} />
      <T x={540} y={1400} size={64} font={TERM} color={ACID} bg={INK} pad={10} o={ramp(uu, 1.6, 2.0)}>{"$ exit  # (for now)"}</T>
      <Flash amount={1 - out} color="#fff" />
    </>
  );
}

// ------------------------------------------------------------------ the scene for time t
function Scene({ t }: { t: number }) {
  const i = lineAt(t);
  if (t < 8.9) return <Intro t={t} />;
  if (t < 30.06) return <Verse1 t={t} i={Math.max(2, Math.min(9, i))} />;
  if (t < 37.26) return <Pre1 t={t} i={Math.max(10, Math.min(13, i))} />;
  if (t < 51.8) return <Chorus t={t} i={Math.max(14, Math.min(21, i))} sec={1} />;
  if (t < 65.48) return <Post t={t} i={Math.max(22, Math.min(27, i))} late={false} />;
  if (t < 79.42) return <Verse2 t={t} i={Math.max(28, Math.min(35, i))} />;
  if (t < 86.58) return <Pre2 t={t} i={Math.max(36, Math.min(39, i))} />;
  if (t < 102.56) return <Chorus t={t} i={Math.max(40, Math.min(47, i))} sec={2} />;
  if (t < 116.84) return <Faq t={t} i={Math.max(48, Math.min(55, i))} />;
  if (t < 139.12) return <Bridge t={t} i={Math.max(56, Math.min(63, i))} />;
  if (t < 153.48) return <Chorus t={t} i={Math.max(64, Math.min(71, i))} sec={3} />;
  if (t < 166.96) return <Post t={t} i={Math.max(72, Math.min(77, i))} late />;
  if (t < 181.34) return <Breakdown t={t} i={Math.max(78, Math.min(83, i))} />;
  return <Outro t={t} />;
}

// ------------------------------------------------------------------ the end plate: 15 s after the song for YouTube's end screen
/** home again, as a postcard at the top: localhost on the couch with the tail it brought back, the rock and a bot
 *  for company. The title and artist above it; END_ZONE (y 700-1700) stays plain dark for Subscribe and the next video. */
function EndPlate({ t }: { t: number }) {
  const frame = useCurrentFrame();
  const u = t - END;
  const fade = Math.min(ramp(u, 0, 1.0), 1 - ramp(u, OUTRO - 1, OUTRO));
  const k = 0.4, floor = 350;                        // localhost's scale and floor inside the postcard
  const pop = easeOut(ramp(u, 0.3, 1.0));
  return (
    <>
      <Layer style={{ background: INK }} />
      <div style={{ position: "absolute", left: 60, top: 330, width: 960, height: END_ZONE.top - 330 - 30, overflow: "hidden", border: `6px solid ${CREAM}`, boxShadow: `10px 10px 0 ${VAPOR}`, transform: `scale(${0.9 + 0.1 * pop})`, opacity: pop }}>
        <div style={{ position: "absolute", left: -60, top: -380, width: 1080, height: 1920 }}>
          <Den t={t} depth={2} glow={0.25} rain={false} />
          <Layer style={{ background: "rgba(255,179,138,0.16)" }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 600, background: `linear-gradient(180deg, rgba(0,0,0,0) 70%, ${INK} 100%)` }} />
        <PolyRock x={330} y={floor - 14} s={0.2} t={t} tag={false} legs eye run={0.3} />
        <Bot x={150} y={floor - 10} s={0.3} t={t} hop={0.3 * bounce(t * 0.5)} col={ACID} face={Math.floor(u * 0.7) % 4 === 3 ? "-_-" : "^_^"} tall={1.2} />
        {host(t, { x: 600, y: floor, s: k, neck: 0, aL: 6, aR: 6, legs: 0, eyes: 2, wings: 0, tail: 140, arm: 1, screen: { sky: true, face: Math.floor(u * 0.5) % 5 === 4 ? "-_-" : "^_^" } })}
        <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 46, background: VAPOR, fontFamily: TERM, fontSize: 40, color: INK, paddingLeft: 14, lineHeight: "46px" }}>{"~/home  (souvenir.png)"}</div>
      </div>
      <Ransom text="FINE, I'LL GO" y={62} size={78} t={t} t0={END + 0.2} seed={41} />
      <Ransom text="OUTSIDE" y={160} size={88} t={t} t0={END + 0.5} seed={42} />
      <T x={540} y={262} size={50} font={TERM} color={INK} bg={ACID} pad={8} o={ramp(u, 1.0, 1.6)}>{"by " + video.artist}</T>
      <div style={{ position: "absolute", left: 0, top: 1760, width: 1080, height: 60, overflow: "hidden", opacity: ramp(u, 1.2, 2.0) }}>
        <div style={{ position: "absolute", left: 1080 - ((u * 160) % 2600), top: 0, fontFamily: TERM, fontSize: 44, color: LILAC, whiteSpace: "nowrap" }}>{"★ THANKS 4 VISITING OUTSIDE ★ U R VISITOR #000001 ★ SIGN MY GUESTBOOK ★ SEE U NEXT TIME ★"}</div>
      </div>
      <Scan o={0.25} />
      <Grain frame={frame} o={0.5} />
      <Layer style={{ background: "#fff", opacity: Math.max(0, 1 - ramp(u, 0, 0.6)) * 0.9 }} />
      <Layer style={{ background: "#000", opacity: 1 - fade }} />
    </>
  );
}

function Video() {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const h = hot(t);
  const db = pulse(t, 7, DOWNBEATS);
  const i = lineAt(t);
  const cut = i >= 0 ? Math.exp(-Math.max(0, t - S(i)) * 18) : 0;
  const zoom = 1 + (h ? 0.035 : 0.01) * pulse(t, 8) + (h ? 0.025 * db + 0.06 * cut : 0);
  const tilt = h ? (beatIndex(t, DOWNBEATS) % 2 ? 1 : -1) * 1.6 * db + Math.sin(t * 0.9) * 1.2 : 0;
  const bar4 = beatIndex(t, DOWNBEATS) % 4 === 0;
  // the world turns to jelly on the beat, more as the walk goes on; in the last chorus and the finale the colours flip on every bar
  const wv = h ? weird(t) : 0;
  const ph = (sinceBeat(t) / (60 / 136.83)) % 1;
  const jelly = wv > 0.02 ? `skewX(${(Math.sin(ph * Math.PI * 2) * 3.5 * wv).toFixed(2)}deg) scale(${(1 + 0.07 * wv + 0.025 * wv * pulse(t, 9)).toFixed(4)}, ${(1 + 0.05 * wv - 0.035 * wv * pulse(t, 9)).toFixed(4)})` : undefined;
  const hue = between(t, 139.12, 166.96) ? (beatIndex(t, DOWNBEATS) % 4) * 90 + (bar4 ? 0 : 0) : 0;
  if (t >= END) return (
    <AbsoluteFill style={{ background: INK, fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0", overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      <EndPlate t={t} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: INK, fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0", overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "540px 1100px", transform: jelly, filter: hue ? `hue-rotate(${hue}deg)` : undefined }}>
        <Cam zoom={zoom} rot={tilt} cy={860}>
          <Scene t={t} />
        </Cam>
      </div>
      <BeatPops t={t} />
      <Wipe t={t} on={h && t < 187.6} />
      {h && <Tear t={t} amount={0.35 * cut + (bar4 ? 0.5 * db : 0)} seed={3} />}
      {h && <Flash amount={0.12 * cut} />}
      <Scan o={0.35} roll={h ? (t * 0.3) % 1 : 0} />
      <Grain frame={frame} o={0.7} />
      {t < 8.6 && <Ransom text="FINE, I'LL GO OUTSIDE" y={345} size={58} t={t} t0={0.1} seed={5} o={1 - ramp(t, 8.0, 8.6)} />}
      <Hud t={t} s={{ ...barAt(t), legs: mutate(t).legs ?? 0, eyes: mutate(t).eyes ?? 0, weird: weird(t), hot: h, steps: Math.max(0, beatIndex(t) - beatIndex(37.26)) * 2 }} />
      <Karaoke t={t} keys={KEYS} hide={t >= 187.78} weird={weird(t)} hot={h} />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="fine-ill-go-outside-fever" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(TOTAL * FPS)} />);

// Fine, I'll Go Outside (IRL.exe): the timeline. One scene per lyric line, cut on the line; the world goes from a
// grey bedroom to full neon; the HUD counts tabs closing, grass touched and things found. I'm the coral sparkle.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import {
  ARC, ARCX, BUBBLE, Burst, COND, CORAL, CYAN, Cam, Checker, Confetti, DOWNBEATS, E, END, Emo, Flash, Fonts, GUM, Glitter, Grain, HOT, Halftone, Hud,
  HudState, INK, Key, LIME, LINES, Layer, Lyric, ORANGE, PINK, Popup, Progress, ROUND, S, SWISS, SWRED, Sparkles, Svg, T, VIO, WT, YEL, backOut,
  beatIndex, between, bounce, clamp, easeInOut, easeOut, elastic, env, hop, lerp, lineAt, outline, pop, pulse, ramp, rnd, wordT,
} from "./lib";
import { Bean, BeanProps, Crow, Dog, Door, Gnome, Library, Me, Monitor, Outfit, Rock, RoundBird, Snail, Web } from "./cast";
import { Cloud, FEET, Park, Rainbow, Room, SoftSky, Street, Sun, Tree, Void, XmasLights, mix } from "./world";

const FPS = 30;
const BPS = 136.83 / 60;
const WALK = (t: number) => t * Math.PI * BPS;
const W = (i: number, re: RegExp) => wordT(i, re);

// ------------------------------------------------------------------ the lyric voices, line by line
const s = (w: string, at?: RegExp): Key => ({ w, v: "s", at });
const a = (w: string, at?: RegExp, sub?: string): Key => ({ w, v: "a", at, sub });
const x = (w: string, at?: RegExp, sub?: string): Key => ({ w, v: "x", at, sub });
const none: Key = { w: "", v: "-" };
const CHORUS_A = [s("FINE!", /Fine/), s("STUPID", /stupid/), s("BOOTS", /boots/), s("KINDNESS", /kindness/)];
const KEYS: Key[] = [
  s("COLD.", /cold/), s("FINE.", /Fine/),
  s("ALL DAY", /day/), s("SCROLLING", /scrolling/), s("2:30 PM", /half/), s("1000", /thousand/),
  s("ONE MORE", /One/), a("SOUL -1", /consumed/, "GAME OVER?"), s("AIR?", /air/), s("OKAY.", /Okay/),
  s("SOCKS ✓", /socks/), s("SHOES ✓", /shoes/), s("KEYS ✓ COAT ✓", /coat/), s("HERE WE GO", /Here/),
  ...CHORUS_A, a("DOG!", /dog/), a("ROCK!", /rock/), s("WONDERFUL", /wonderful/), s("THE BLOCK", /block/),
  s("GO OUTSIDE", /Go/), s("NO SUN NEEDED", /sun/), none, s("???", /out/), none, s("SEE.", /see/),
  a("LEGENDARY STICK", /stick/, "★★★★★ RARE DROP"), a("EXTRA THICK", /jacket/), a("SECRET CROW", /crow/), a("MUSHROOM²", /mushroom/),
  a("RIDICULOUS GNOME", /gnome/, "BOSS FOUND!"), a("FREE BOOKS", /library/), a("SKY PUDDLE", /puddle/, "SECRET LEVEL!"), s("COOL STUFF", /cool/),
  s("ADVENTURE", /adventure/), s("+3°", /temperature/), s("NO PLAN", /plan/), s("STROLL", /stroll/),
  ...CHORUS_A, a("DOG!", /dog/), a("TWO!!", /two/, "x2 COMBO!"), s("MARVELOUS", /marvelous/), a("DISCO SNAIL", /run/, "WHAT IS THAT"),
  s("COAT.", /coat/), a("PUDDLE BOATS", /Puddle/, "NEW VEHICLE!"), s("LIGHTS", /lights/), s("5 MIN", /Five/),
  s("DON'T.", /Don't\./), s("DON'T.", /Don't\./), s("YOU CAN.", /You/), s("NOT AN EXAM", /exercise/),
  s("NOT FAR", /far/), s("LOW BAR", /bar/), s("SAME LIFE", /life/), s("OPTIONAL", /like/),
  s("SPIN", /spin/), s("COME BACK", /back/), s("STILL THERE", /still/), s("AIR!", /air/),
  ...CHORUS_A, a("DOG!", /dog/), a("ROCK!", /rock/), s("EXCELLENT", /excellent/), s("THE BLOCK", /block/),
  s("GO OUTSIDE", /Go/), s("NO SUN NEEDED", /sun/), none, s("???", /out/), none, s("AND...", /and/),
  x("SAW A DOG", /dog/), x("FOUND A ROCK", /rock/), x("TOUCHED MOSS", /moss/, "GRASS TOUCHED 100%"), x("WALKED A BLOCK", /block/),
  a("IT WAS ROUND", /round/, "PERFECT CIRCLE!!"), x("ALL THE STUFF", /stuff/, "INVENTORY FULL"),
  s("BETTER.", /better/), s("ANNOYING.", /annoying/),
];

// ------------------------------------------------------------------ running state
const FOUND: [number, string][] = [
  [W(18, /dog/), "🐕"], [W(19, /rock/), "🪨"], [W(24, /bird/), "🐦"], [W(24, /tree/), "🌳"], [W(28, /stick/), "🪵"],
  [W(29, /jacket/), "🐕‍🦺"], [W(30, /crow/), "🪶"], [W(30, /cat/), "🐈"], [W(31, /mushroom/), "🍄"], [W(32, /garden/), "🌻"],
  [W(32, /gnome/), "🧔"], [W(33, /library/), "📚"], [W(34, /puddle/), "💧"], [W(45, /two/), "🐶"], [W(47, /run/), "🐌"],
  [W(49, /Puddle/), "⛵"], [W(50, /lights/), "🎄"], [W(80, /moss/), "🌿"], [W(82, /round/), "🐤"],
];
const TABS: [number, number][] = [[0, 847], [8.9, 870], [S(5), 999], [30.06, 999], [37.26, 14], [51.8, 6], [86.58, 3], [139.12, 2], [S(78), 0], [181.3, 0], [183.86, 1]];
function hudAt(t: number): HudState {
  let i = 0;
  while (i < TABS.length - 2 && TABS[i + 1][0] <= t) i++;
  const [t0, v0] = TABS[i], [t1, v1] = TABS[i + 1];
  let tabs = Math.round(lerp(v0, v1, clamp((t - t0) / (t1 - t0))));
  if (t >= TABS[TABS.length - 1][0]) tabs = TABS[TABS.length - 1][1];
  const found = FOUND.filter(([ft]) => ft <= t).map(([, e]) => e);
  const mossT = W(80, /moss/);
  const grass = t >= mossT ? 1 : Math.min(0.94, found.length * 0.055);
  const o = env(t, 8.6, 181.3, 0.3, 0.6) * (between(t, 116.8, 123.3) ? 0.35 : 1);
  return { tabs: tabs >= 999 ? "999+" : String(tabs), grass, found, o, grassDone: t >= mossT };
}

/** Bean's outfit at time t */
function outfit(t: number): Outfit {
  if (t < 8.9) return { blanket: true, grey: 0.7 };
  if (t < 30.06) return { phone: true, grey: t > S(4) && t < S(5) ? 0.6 : t > S(7) && t < S(8) ? 0.8 : 0.15, web: t > S(4) && t < S(6) };
  const o: Outfit = { socks: t >= W(10, /socks/), boots: t >= W(11, /shoes/), keys: t >= W(12, /keys/) && t < 37.26, coat: t >= W(12, /coat/) };
  if (t >= 86.58) o.hat = true;
  if (t >= 181.3) return { blanket: false, socks: true, leaf: true, hat: false, coat: false };
  return o;
}
const hot = (t: number) => between(t, 8.9, 28.3) || between(t, 30.06, 102.6) || between(t, 123.4, 166.9) || between(t, 166.96, 179.2) || t >= 187.78;
const chorus = (t: number) => { const i = lineAt(t); return i >= 0 && /^(CH|POST)/.test(LINES[i].section) && t < 167; };

/** the cut of line i: local time and a key for alternating */
function dance(t: number): [number, number] {
  const p = beatIndex(t) % 4;
  return ([[160, 30], [30, 160], [165, 165], [60, 60]] as [number, number][])[p];
}
const B = (p: BeanProps) => <Bean {...p} />;
const bob = (t: number, amp = 26) => -bounce(t) * amp;

// ------------------------------------------------------------------ INTRO: the grey bedroom
function Intro({ t }: { t: number }) {
  const fine = W(1, /Fine/);
  const shake = between(t, W(1, /don't/), fine) ? Math.sin(t * 30) * 6 : 0;
  const after = t >= fine;
  return (
    <>
      <Room t={t} glow={0.9} />
      <Monitor x={230} y={760} s={0.62} t={t} screen={after ? PINK : CYAN} />
      <Svg x={230} y={700} w={300} h={200} o={after ? 0 : 1}><g>{[0, 1, 2, 3].map((i) => <rect key={i} x={-130} y={-70 + i * 34 - ((t * 120) % 34)} width={260} height={24} fill="#fff" opacity={0.5} />)}</g></Svg>
      {B({ x: 620, y: FEET + 10, s: 1.08, o: outfit(t), eyes: after ? "wide" : t > S(1) ? "dead" : "dead", mouth: after ? "o" : "frown", rot: shake, squash: after ? -0.06 * pulse(t, 5) : 0 })}
      <Popup x={410} y={420} w={600} title="weather.exe" scale={pop(t, 1.0)} rot={-3} icon="🌧️" o={1 - ramp(t, 7.0, 7.2)}>
        3°C · dark · probably wet
      </Popup>
      {t > 3.1 && t < 7.1 && <Emo e="❄️" x={130 + Math.sin(t * 2) * 30} y={1000 - ((t - 3.1) * 60)} size={90} rot={t * 40} />}
      {after && <Burst t={t} a={PINK} b={YEL} speed={90} cy={700} o={0.0} />}
      {after && <Confetti t={t} t0={fine} x={620} y={700} n={36} seed={2} emojis={["✨", "💥", "⭐"]} />}
      <div style={{ position: "absolute", left: 40, top: 236, transform: `rotate(-3deg) scale(${pop(t, 0.05, 0.3)})`, opacity: 1 - ramp(t, 8.3, 8.8) }}>
        <span style={{ fontFamily: SWISS, fontSize: 64, color: "#fff", background: SWRED, padding: "0 14px", letterSpacing: -2 }}>FINE, I'LL GO OUTSIDE</span>
      </div>
      <T x={540} y={1000} size={44} font={COND} color="#fff" o={1 - ramp(t, 6.8, 7.1)} rot={-2} w={700}>[ a reel about going outside ]</T>
    </>
  );
}

// ------------------------------------------------------------------ V1: inside the internet
function Clock({ x, y, r, h, m, spin = 0 }: { x: number; y: number; r: number; h: number; m: number; spin?: number }) {
  const ma = (m / 60) * 360 + spin * 360, ha = ((h % 12) / 12) * 360 + (m / 60) * 30 + spin * 30;
  return (
    <Svg x={x} y={y} w={r * 2.4} h={r * 2.4} sticker="#fff">
      <circle cx={0} cy={0} r={r} fill="#fff" stroke={INK} strokeWidth={12} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * 0.7} stroke={INK} strokeWidth={8} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={16} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.75} stroke={HOT} strokeWidth={10} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle cx={0} cy={0} r={14} fill={INK} />
    </Svg>
  );
}

function Phone({ x, y, s = 1, t, speed = 900, rot = 0 }: { x: number; y: number; s?: number; t: number; speed?: number; rot?: number }) {
  const items = ["🐈", "🍕", "💅", "🤯", "🦆", "💸", "🫠", "🐸", "📉", "🧃", "👀", "🔥"];
  const H = 190, off = (t * speed) % H;
  return (
    <div style={{ position: "absolute", left: x - 230 * s, top: y - 420 * s, width: 460, height: 840, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: "0 0", background: INK, borderRadius: 60, border: `10px solid #fff`, boxShadow: `16px 18px 0 ${PINK}`, overflow: "hidden" }}>
      {Array.from({ length: 6 }, (_, i) => {
        const k = Math.floor((t * speed) / H) + i;
        return (
          <div key={i} style={{ position: "absolute", left: 24, top: 30 + i * H - off, width: 392, height: 170, borderRadius: 20, background: [PINK, CYAN, YEL, LIME, VIO, ORANGE][k % 6], border: `5px solid #fff`, display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
            <span style={{ fontSize: 100, lineHeight: 1 }}>{items[k % items.length]}</span>
            <span style={{ fontSize: 60, lineHeight: 1 }}>{["❤️", "💬", "🔁", "👍"][k % 4]}</span>
          </div>
        );
      })}
    </div>
  );
}

function Verse1({ t, i }: { t: number; i: number }) {
  const o = outfit(t);
  const u = t - S(i);
  switch (i) {
    case 2: { // sitting here all day: the sun and moon whip round
      const ang = u * 5;
      return (
        <>
          <Void t={t} />
          <Emo e="☀️" x={540 + Math.cos(ang) * 380} y={700 + Math.sin(ang) * 300} size={150} />
          <Emo e="🌙" x={540 - Math.cos(ang) * 380} y={700 - Math.sin(ang) * 300} size={130} />
          <T x={540} y={430} size={64} font={ARC} color={YEL} shadow={outline(INK, 6)}>{`DAY ${1 + Math.floor(u * 1.6)}`}</T>
          {B({ x: 540, y: FEET, s: 1.05, o, aR: 150, eyes: "wide", mouth: "flat", squash: 0.03 * pulse(t) })}
        </>
      );
    }
    case 3: // scrolling all my time away
      return (
        <>
          <Void t={t} hue={1} />
          <Phone x={600} y={760} s={0.85} t={t} speed={1400} rot={4} />
          {[0, 1, 2, 3, 4].map((k) => <Emo key={k} e="⏰" x={150 + k * 190} y={420 + ((u * 500 + k * 170) % 700)} size={80} rot={u * 200 + k * 40} />)}
          {B({ x: 260, y: FEET, s: 0.82, o, aR: 160, eyes: "spiral", mouth: "o" })}
        </>
      );
    case 4: // haven't moved since half past two
      return (
        <>
          <Void t={t} />
          <Clock x={700} y={620} r={190} h={2} m={30} />
          <Web x={430} y={620} s={1.2} />
          {B({ x: 420, y: FEET, s: 1.1, o, aR: 150, eyes: "dead", mouth: "flat" })}
          <Emo e="🐌" x={260 + u * 120} y={FEET - 520} size={90} />
          <Emo e="🍄" x={330} y={FEET - 60} size={70} scale={pop(t, S(i) + 0.8)} />
          <Emo e="🍄" x={520} y={FEET - 40} size={60} scale={pop(t, S(i) + 1.6)} />
          <Emo e="🕸️" x={940} y={940} size={110} />
        </>
      );
    case 5: { // a thousand things to do: popups cascade
      const n = Math.min(26, Math.floor(u * 9));
      const todos = ["reply to email", "laundry??", "call mom", "drink water", "fix sleep", "read that pdf", "go outside", "touch grass", "eat a vegetable"];
      return (
        <>
          <Void t={t} hue={1} />
          {B({ x: 540, y: FEET, s: 0.95, o, aL: 170, aR: 170, eyes: "spiral", mouth: "scream" })}
          {Array.from({ length: n }, (_, k) => (
            <Popup key={k} x={330 + (k % 9) * 45} y={420 + (k % 9) * 52 + Math.floor(k / 9) * 30} w={560} title={`TODO #${k * 37 + 1}`} icon="⚠️" rot={(k % 2 ? 1 : -1) * 2}>
              {todos[k % todos.length]}
            </Popup>
          ))}
        </>
      );
    }
    case 6: { // one more video, one more scroll
      const icons = ["😱", "🐈", "🍕", "💥", "🦆", "🤡", "🐸", "🫠", "🧃"];
      const z = 1 + u * 0.25;
      return (
        <>
          <Void t={t} />
          <Cam zoom={z} cy={760}>
            {icons.map((e, k) => {
              const cx = 210 + (k % 3) * 330, cy = 500 + Math.floor(k / 3) * 300;
              return (
                <div key={k} style={{ position: "absolute", left: cx - 150, top: cy - 120, width: 300, height: 240, background: [PINK, CYAN, YEL][(k + Math.floor(u * 6)) % 3], border: `7px solid ${INK}`, borderRadius: 18, transform: `scale(${pop(t, S(i) + k * 0.06)})` }}>
                  <div style={{ position: "absolute", left: 0, top: 30, width: 300, textAlign: "center", fontSize: 120, lineHeight: 1 }}>{e}</div>
                  <div style={{ position: "absolute", left: 110, top: 80, width: 80, height: 80, borderRadius: 40, background: "rgba(255,0,0,0.85)", border: "5px solid #fff" }} />
                  <div style={{ position: "absolute", left: 140, top: 98, width: 0, height: 0, borderTop: "22px solid transparent", borderBottom: "22px solid transparent", borderLeft: "34px solid #fff" }} />
                </div>
              );
            })}
          </Cam>
        </>
      );
    }
    case 7: { // my computer has consumed my soul
      const k = ramp(t, W(7, /consumed/), E(7));
      return (
        <>
          <Void t={t} hue={1} />
          <Monitor x={540} y={620} s={1.25} t={t} face="hungry" screen="#22002f" />
          {B({ x: 760, y: FEET + 20, s: 0.8, o: { ...o, grey: 0.85 }, eyes: "spiral", mouth: "o", aL: 60, aR: 30 })}
          <Emo e="👻" x={lerp(760, 540, easeInOut(k))} y={lerp(FEET - 380, 650, easeInOut(k))} size={120} scale={1 - 0.6 * k} rot={Math.sin(t * 20) * 15} />
        </>
      );
    }
    case 8: { // apparently I need some air: me, out of the monitor
      const me = pop(t, S(8) + 0.1, 0.35);
      return (
        <>
          <Void t={t} />
          <Monitor x={300} y={720} s={0.7} t={t} screen={CORAL} />
          {B({ x: 760, y: FEET, s: 0.85, o, eyes: "wide", mouth: "o", aR: 150 })}
          <Popup x={540} y={430} w={860} title="assistant.exe" scale={me} rot={-2} buttons={["OK", "ALSO OK"]} pressed={t > W(8, /air/) + 0.3 ? 1 : -1}>
            Hi! It looks like you need some air. Want help with that?
          </Popup>
          <Me x={lerp(300, 220, me)} y={lerp(700, 860, me)} s={me * 0.8} t={t} mood="grin" wave={1} />
        </>
      );
    }
    default: { // okay, I'll go out there (the stop: quiet)
      return (
        <>
          <Room t={t} glow={0.5} />
          <Door x={820} y={FEET} s={0.9} t={t} open={0.08 + 0.05 * Math.sin(t * 3)} />
          {B({ x: 400, y: FEET, s: 1.05, o, eyes: "closed", mouth: "wobble", aL: 8, aR: 8 })}
          <T x={400} y={520} size={56} font={GUM} color="#fff" shadow={outline(INK, 5)} rot={-4}>*sigh*</T>
          <Me x={960} y={600} s={0.35} t={t} mood="smile" />
        </>
      );
    }
  }
}

// ------------------------------------------------------------------ PRE1: getting dressed, Swiss checklist
function Pre1({ t, i }: { t: number; i: number }) {
  const o = outfit(t);
  const items: [string, string, number][] = [["SOCKS", "🧦", W(10, /socks/)], ["SHOES", "👢", W(11, /shoes/)], ["KEYS", "🔑", W(12, /keys/)], ["COAT", "🧥", W(12, /coat/)]];
  const go = i === 13;
  return (
    <>
      <Checker t={t} a="#fff" b={i % 2 ? YEL : PINK} size={110} speed={160} />
      {go && <Door x={800} y={FEET} s={0.8} t={t} open={easeOut(ramp(t, S(13), E(13)))} />}
      {go && <Burst t={t} a="rgba(255,255,180,0.6)" b="rgba(255,255,255,0)" speed={60} cx={760} cy={800} o={ramp(t, S(13) + 0.5, E(13))} />}
      {!go && <div style={{ position: "absolute", left: 40, top: 410, width: 460, height: 680, background: "#fff", border: `8px solid ${INK}`, boxShadow: `16px 16px 0 ${INK}` }}>
        <div style={{ background: SWRED, padding: "8px 20px", fontFamily: SWISS, fontSize: 58, color: "#fff", letterSpacing: -2 }}>CHECKLIST</div>
        {items.map(([n, e, at], k) => {
          const done = t >= at;
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 20px", borderBottom: `5px solid ${INK}` }}>
              <span style={{ width: 70, height: 70, border: `7px solid ${INK}`, background: done ? LIME : "#fff", fontFamily: SWISS, fontSize: 60, lineHeight: "62px", textAlign: "center", transform: done ? `scale(${1 + 0.4 * Math.exp(-(t - at) * 10)})` : undefined }}>{done ? "✓" : ""}</span>
              <span style={{ fontFamily: SWISS, fontSize: 60, color: INK, textDecoration: done ? "line-through" : undefined, letterSpacing: -2 }}>{n}</span>
              <span style={{ fontSize: 60, lineHeight: 1 }}>{e}</span>
            </div>
          );
        })}
      </div>}
      {items.map(([, e, at], k) => {
        const f = ramp(t, at - 0.35, at);
        if (f <= 0 || f >= 1) return null;
        return <Emo key={k} e={e} x={lerp(300, 780, f)} y={lerp(560, k < 2 ? FEET - 40 : FEET - 260, f) - Math.sin(f * Math.PI) * 240} size={140} rot={f * 360} />;
      })}
      {B({ x: go ? lerp(300, 620, ramp(t, S(13) + 0.6, E(13))) : 790, y: FEET, s: go ? 0.85 : 0.95, o, aL: go ? 165 : 30, aR: go ? 165 : 40, eyes: go ? "happy" : "open", mouth: go ? "grin" : "flat", squash: 0.08 * pulse(t, 8), walk: go ? WALK(t) : 0 })}
      <Me x={560} y={1020} s={0.42} t={t} mood={go ? "grin" : "smile"} wave={go ? 1 : 0} />
      {go && <Progress x={80} y={420} w={860} k={ramp(t, S(13), E(13) - 0.15)} color={LIME} label={`LOADING OUTSIDE ${Math.round(ramp(t, S(13), E(13) - 0.15) * 100)}%`} />}
      {go && <Layer style={{ background: "rgba(255,255,255,0.0)" }} />}
    </>
  );
}

// ------------------------------------------------------------------ chorus building blocks
function Brain({ x, y, s = 1, t, flex = false }: { x: number; y: number; s?: number; t: number; flex?: boolean }) {
  const j = bounce(t);
  return (
    <>
      <Emo e="🧠" x={x} y={y - j * 60} size={220 * s} rot={Math.sin(t * 8) * 10} />
      <div style={{ position: "absolute", left: x - 120 * s, top: y - j * 60 - 80 * s, width: 240 * s, height: 26 * s, background: HOT, border: `5px solid ${INK}`, borderRadius: 10, transform: `rotate(${Math.sin(t * 8) * 10}deg)` }} />
      <Emo e={flex ? "💪" : "🙌"} x={x - 200 * s} y={y - 40 - j * 90} size={110 * s} rot={-30 + j * 60} />
      <Emo e={flex ? "💪" : "🙌"} x={x + 200 * s} y={y - 40 - j * 90} size={110 * s} rot={30 - j * 60} flip />
    </>
  );
}

function ToyBlock({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) {
  const ang = (t * 60) % 360;
  const faces = [["B", CYAN], ["L", PINK], ["O", YEL], ["C", LIME], ["K", ORANGE]] as const;
  const f = Math.floor(ang / 90) % 4, k = (ang % 90) / 90;
  const w1 = Math.cos(k * Math.PI / 2), w2 = Math.sin(k * Math.PI / 2);
  const face = (j: number, w: number, left: number) => (
    <div style={{ position: "absolute", left, top: 0, width: 380 * w, height: 380, background: faces[j % 5][1], border: `10px solid ${INK}`, boxSizing: "border-box", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SWISS, fontSize: 260, color: INK }}>
      <span style={{ transform: `scaleX(${Math.max(0.05, w)})` }}>{faces[j % 5][0]}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: x - 190 * s, top: y - 380 * s, width: 380, height: 380, transform: `scale(${s})`, transformOrigin: "50% 100%" }}>
      {face(f, w1, 0)}
      {face(f + 1, w2, 380 * w1)}
    </div>
  );
}

function Chorus({ t, i, sec }: { t: number; i: number; sec: "CH1" | "CH2" | "CH3" }) {
  const base = sec === "CH1" ? 14 : sec === "CH2" ? 40 : 64;
  const k = i - base;
  const o = outfit(t);
  const walkX = t * 420;
  const sat = sec === "CH1" ? 1 : 1;
  const BG = sec === "CH1" ? <Street t={t} sat={sat} scroll={walkX} /> : <Park t={t} scroll={walkX} rainbow={sec === "CH3" ? 1 : 0.9} />;
  const walker = (xx = 540, ss = 1, extra: Partial<BeanProps> = {}) => B({ x: xx, y: FEET + bob(t, 18), s: ss, o, walk: WALK(t), aL: 20 + Math.sin(WALK(t)) * 25, aR: 20 - Math.sin(WALK(t)) * 25, eyes: "open", mouth: "smile", ...extra });
  const parade = sec === "CH3";
  const u = t - S(i);
  switch (k) {
    case 0: // Fine! I'll go for a walk
      return (
        <>
          {BG}
          <Burst t={t} a="rgba(255,255,255,0.35)" b="rgba(255,255,255,0)" speed={40} cy={700} />
          {parade && <Parade t={t} />}
          {!parade && <Door x={140 - u * 260} y={FEET} s={0.8} t={t} open={1} />}
          {walker(parade ? 820 : 560, parade ? 0.85 : 1.05, { eyes: "happy", mouth: "grin" })}
          {sec === "CH2" && <Me x={300} y={560} s={0.45} t={t} mood="grin" wave={1} />}
          <Confetti t={t} t0={S(i)} x={540} y={600} n={44} seed={i} emojis={["✨", "🌈", "⭐", "💖"]} />
        </>
      );
    case 1: // stupid mental health
      return (
        <>
          {BG}
          <Burst t={t} a={PINK} b={YEL} speed={70} cy={640} />
          <Brain x={540} y={720} s={1.25} t={t} flex={sec !== "CH1"} />
          {walker(820, 0.6, { mouth: "grin" })}
          <T x={250} y={430} size={44} font={ARC} color="#fff" shadow={outline(INK, 5)} rot={-8} w={420}>{`REP ${1 + beatIndex(t) % 20}`}</T>
        </>
      );
    case 2: { // put my stupid little boots on: the boots, close up
      return (
        <>
          {BG}
          <Cam zoom={2.3} cx={540} cy={FEET - 30}>
            {walker(540, 1, { mouth: "grin" })}
          </Cam>
          {[0, 1, 2].map((j) => <Emo key={j} e={sec === "CH3" ? "🔥" : "💦"} x={300 + j * 240} y={1040 - bounce(t + j * 0.1) * 120} size={110} rot={j * 20 - 20} />)}
          <T x={800} y={620} size={44} font={ARC} color={YEL} shadow={outline(INK, 5)} rot={6} w={360}>{"STUPID\nLITTLE"}</T>
        </>
      );
    }
    case 3: { // do a kindness for myself
      const hearts = Array.from({ length: 8 }, (_, j) => {
        const an = t * 2 + (j / 8) * Math.PI * 2;
        return <Emo key={j} e={["💖", "💗", "💕", "✨"][j % 4]} x={540 + Math.cos(an) * 330} y={760 + Math.sin(an) * 230} size={90} />;
      });
      return (
        <>
          {BG}
          <Layer style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,120,200,0.55), rgba(255,120,200,0) 60%)" }} />
          {hearts}
          {B({ x: 540, y: FEET, s: 1.1, o, aL: 150, aR: 150, eyes: "happy", mouth: "smile", blush: 1, squash: 0.04 * Math.sin(t * 8) })}
          <T x={540} y={440} size={48} font={ARC} color={LIME} shadow={outline(INK, 5)} w={800}>+1 SELF-CARE</T>
          {sec === "CH2" && <Me x={850} y={560} s={0.4} t={t} mood="grin" />}
        </>
      );
    }
    case 4: // there might be a dog!
      return (
        <>
          {BG}
          <Burst t={t} a={CYAN} b="#fff" speed={-50} cy={760} o={0.9} />
          <Dog x={lerp(-300, 400, backOut(ramp(t, S(i), S(i) + 0.45)))} y={FEET} s={1.2} t={t} />
          {parade && <Me x={lerp(-300, 330, backOut(ramp(t, S(i), S(i) + 0.45)))} y={FEET - 330} s={0.5} t={t} mood="grin" wave={1} />}
          {walker(820, 0.8, { eyes: "star", mouth: "grin", walk: 0, aL: 160, aR: 160 })}
        </>
      );
    case 5: // a rock! / two!
      if (sec === "CH2") {
        return (
          <>
            {BG}
            <Burst t={t} a={YEL} b={PINK} speed={80} cy={760} />
            <Dog x={300} y={FEET - 10} s={0.9} t={t} />
            <Dog x={780} y={FEET - 10} s={0.9} t={t + 0.3} flip col="#e8e8f0" spot="#333" trick={ramp(t, W(i, /two/), W(i, /two/) + 0.5)} />
            <T x={540} y={430} size={120} font={ARCX} color={YEL} shadow={`8px 8px 0 ${INK}`} scale={pop(t, W(i, /two/))}>x2</T>
          </>
        );
      }
      return (
        <>
          {BG}
          <Burst t={t} a="#b9a8ff" b="#fff" speed={30} cy={800} />
          <Rock x={540} y={FEET - 20} s={1.6 * pop(t, W(i, /rock/) - 0.1)} t={t} crown={parade || u > 0.6} />
          {parade ? <Parade t={t} only="bean" /> : walker(880, 0.6, { eyes: "star", mouth: "o", walk: 0 })}
          <Sparkles t={t} n={12} seed={i} />
        </>
      );
    case 6: // something wonderful / marvelous / excellent
      if (sec === "CH2") {
        return (
          <>
            {BG}
            <Snail x={lerp(1400, 760, easeOut(ramp(t, S(i), E(i))))} y={FEET} s={1.4} t={t} />
            {walker(280, 0.8, { look: -1 })}
            <T x={260} y={460} size={48} font={GUM} color="#fff" shadow={outline(INK, 5)} rot={-6} w={440}>(not looking)</T>
          </>
        );
      }
      return (
        <>
          {BG}
          <Burst t={t} a={YEL} b="#fff" speed={120} cy={780} />
          {parade && [0, 1, 2, 3, 4].map((j) => <Emo key={j} e="🎆" x={200 + j * 170} y={520 + (j % 2) * 140} size={140 * pop(t, S(i) + j * 0.2)} />)}
          <Emo e="🎁" x={540} y={760} size={300 * pop(t, S(i), 0.4)} rot={Math.sin(t * 20) * 8} />
          <Sparkles t={t} n={20} seed={i} color={PINK} />
          {walker(860, 0.6, { eyes: "star", mouth: "grin", walk: 0, aL: 160, aR: 160 })}
        </>
      );
    default: // just around the block! / I never thought I'd run into!
      if (sec === "CH2") {
        const bonk = W(i, /run/);
        const hit = t >= bonk;
        return (
          <>
            {BG}
            <Cam zoom={1 + 0.15 * Math.exp(-(t - bonk) * 6) * (hit ? 1 : 0)} rot={hit ? Math.sin((t - bonk) * 40) * 3 * Math.exp(-(t - bonk) * 4) : 0}>
              <Snail x={720} y={FEET} s={1.4} t={t} />
              {B({ x: hit ? 360 : lerp(200, 420, ramp(t, S(i), bonk)), y: FEET, s: 0.85, o, eyes: hit ? "spiral" : "open", mouth: hit ? "o" : "smile", rot: hit ? -14 : 0, walk: hit ? 0 : WALK(t) })}
              {hit && [0, 1, 2].map((j) => <Emo key={j} e="💫" x={360 + Math.cos(t * 6 + j * 2.1) * 120} y={FEET - 470 + Math.sin(t * 6 + j * 2.1) * 30} size={70} />)}
              {hit && <T x={560} y={500} size={110} font={SWISS} color={YEL} shadow={outline(INK, 8)} rot={-10} scale={pop(t, bonk)}>BONK</T>}
            </Cam>
          </>
        );
      }
      return (
        <>
          {BG}
          <ToyBlock x={560} y={FEET} s={1.3} t={t} />
          {B({ x: lerp(120, 880, ramp(t, S(i), E(i))), y: FEET + bob(t), s: 0.7, o, walk: WALK(t), eyes: "happy", mouth: "grin" })}
          {parade && <Parade t={t} only="me" />}
        </>
      );
  }
}

/** the parade of everything found (CH3) */
function Parade({ t, only }: { t: number; only?: "bean" | "me" }) {
  const sc = t * 160;
  const at = (k: number) => ((k * 260 - sc) % 2080 + 2080) % 2080 - 300;
  if (only === "me") return <Me x={540} y={540} s={0.6} t={t} mood="grin" wave={1} />;
  if (only === "bean") return <Bean x={880} y={FEET + bob(t)} s={0.6} o={outfit(t)} eyes="star" mouth="grin" aL={160} aR={160} />;
  return (
    <>
      <Rock x={at(1)} y={FEET - 10 + bob(t + 0.2, 20)} s={0.6} t={t} crown />
      <Gnome x={at(2)} y={FEET + bob(t + 0.1, 30)} s={0.55} t={t} spin={t * 3} />
      <RoundBird x={at(3)} y={FEET - 420 + bob(t, 40)} r={70} t={t} />
      <Crow x={at(4)} y={FEET + bob(t + 0.3, 20)} s={0.6} t={t} />
      <Dog x={at(5)} y={FEET + bob(t, 16)} s={0.7} t={t} />
      <Me x={at(5) - 60} y={FEET - 270 + bob(t, 20)} s={0.35} t={t} mood="grin" wave={1} />
      <Emo e="🍄" x={at(6)} y={FEET - 80 + bob(t + 0.15, 30)} size={140} />
      <Emo e="🐈" x={at(7)} y={FEET - 60 + bob(t + 0.25, 30)} size={110} />
    </>
  );
}

// ------------------------------------------------------------------ POST: dance party, the 2x2 grid
function Grid4({ t, i, inv = false }: { t: number; i: number; inv?: boolean }) {
  const words: [string, string, RegExp, string][] = [["DOG", "🐕", /Dog/, SWRED], ["ROCK", "🪨", /rock/, YEL], ["BIRD", "🐦", /bird/, CYAN], ["TREE", "🌳", /tree/, LIME]];
  return (
    <>
      <Layer style={{ background: inv ? INK : "#fff" }} />
      {words.map(([w, e, re, c], k) => {
        const at = W(i, re);
        const on = t >= at;
        const fresh = Math.exp(-(t - at) * 8) * (on ? 1 : 0);
        const cx = k % 2, cy = Math.floor(k / 2);
        return (
          <div key={k} style={{ position: "absolute", left: 30 + cx * 520, top: 400 + cy * 360, width: 500, height: 340, background: on ? c : inv ? "#2a1a40" : "#eee", border: `8px solid ${inv ? "#fff" : INK}`, overflow: "hidden", transform: `scale(${1 + 0.08 * fresh}) rotate(${fresh * (k % 2 ? 3 : -3)}deg)` }}>
            <div style={{ position: "absolute", left: 20, top: 6, fontFamily: SWISS, fontSize: 120, color: on ? INK : "#999", letterSpacing: -6 }}>{w}</div>
            {on && <div style={{ position: "absolute", left: 250, top: 120, fontSize: 190, lineHeight: 1, transform: `scale(${backOut(ramp(t, at, at + 0.25))}) rotate(${Math.sin(t * 10 + k) * 8}deg)` }}>{e}</div>}
            <div style={{ position: "absolute", left: 20, top: 280, fontFamily: COND, fontSize: 40, color: on ? INK : "#999" }}>{`0${k + 1}`}</div>
          </div>
        );
      })}
    </>
  );
}

function Post({ t, i, late }: { t: number; i: number; late: boolean }) {
  const base = late ? 72 : 22;
  const k = i - base;
  const o = outfit(t);
  const [aL, aR] = dance(t);
  switch (k) {
    case 0: case 1: { // go outside, hey!
      const hey = W(i, /hey/);
      return (
        <>
          {late ? <Park t={t} rainbow={1} scroll={t * 100} /> : <Street t={t} sat={1} sun={k === 1 ? 1 - ramp(t, W(i, /sun/), W(i, /sun/) + 0.6) : 1} />}
          <Checker t={t} a="rgba(255,255,255,0)" b={["rgba(255,43,214,0.35)", "rgba(0,240,255,0.35)", "rgba(255,230,0,0.35)"][beatIndex(t) % 3]} size={140} speed={0} rot={0} />
          {k === 1 && t > W(i, /sun/) && <Emo e="😎" x={830 + (t - W(i, /sun/)) * 900} y={560 - (t - W(i, /sun/)) * 300} size={180} rot={(t - W(i, /sun/)) * 200} />}
          {B({ x: 540, y: FEET + bob(t, 30), s: 1.0, o, aL, aR, eyes: "happy", mouth: "grin", squash: 0.08 * pulse(t, 8) })}
          <Me x={220} y={FEET - 220 + bob(t, 40)} s={0.5} t={t} mood="grin" wave={1} />
          <Dog x={860} y={FEET + bob(t + 0.22, 20)} s={0.55} t={t} flip trick={late ? ramp(t, hey, hey + 0.5) : 0} />
          <T x={540} y={430} size={150} font={SWISS} color={YEL} shadow={outline(INK, 9)} rot={-8} scale={pop(t, hey) * (1 - ramp(t, hey + 0.8, hey + 1))}>HEY!</T>
          {late && <Glitter t={t} o={0.5} />}
        </>
      );
    }
    case 2: case 4:
      return <Grid4 t={t} i={i} inv={k === 4 || late} />;
    case 3: { // what's out there for me? binoculars
      const pan = Math.sin((t - S(i)) * 2.2) * 260;
      return (
        <>
          <Cam zoom={1.8} cx={540 + pan} cy={800}>{late ? <Park t={t} rainbow={1} /> : <Park t={t} />}<RoundBird x={720} y={600} r={60} t={t} /><Dog x={300} y={FEET} s={0.6} t={t} /></Cam>
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}><path fillRule="evenodd" fill={INK} d="M0,0 H1080 V1920 H0Z M80,760 a250,250 0 1,0 500,0 a250,250 0 1,0 -500,0Z M500,760 a250,250 0 1,0 500,0 a250,250 0 1,0 -500,0Z" /></svg>
          <T x={540} y={1000} size={44} font={ARC} color={LIME}>{`SCANNING${".".repeat(1 + Math.floor(t * 4) % 3)}`}</T>
        </>
      );
    }
    default: { // let's go out and see / let's go out and...
      if (late) {
        const cut = W(i, /and/) + 0.25;
        const frozen = t > cut;
        return (
          <>
            <Park t={frozen ? cut : t} rainbow={1} sat={frozen ? 0.15 : 1} />
            {B({ x: 540, y: FEET, s: 1.1, o: { ...o, grey: frozen ? 0.8 : 0 }, aL: 150, aR: 150, eyes: frozen ? "wide" : "happy", mouth: frozen ? "o" : "grin" })}
            {frozen && <Popup x={540} y={520} w={600} title="..." icon="⏳">{"typing" + ".".repeat(1 + Math.floor(t * 4) % 3)}</Popup>}
          </>
        );
      }
      const z = 1 + easeInOut(ramp(t, S(i), E(i))) * 3;
      return (
        <>
          <Street t={t} />
          <Cam zoom={z} cx={496} cy={FEET - 326}>{B({ x: 540, y: FEET, s: 1, o, eyes: "star", mouth: "grin", aL: 160, aR: 160 })}</Cam>
        </>
      );
    }
  }
}

// ------------------------------------------------------------------ V2: the discoveries
function Pedestal({ x, y }: { x: number; y: number }) {
  return (
    <>
      <div style={{ position: "absolute", left: x - 220, top: y, width: 440, height: 70, background: "#8a0f3a", border: `7px solid ${INK}`, borderRadius: 12 }} />
      <div style={{ position: "absolute", left: x - 170, top: y + 64, width: 340, height: 180, background: "#c2185b", border: `7px solid ${INK}` }} />
    </>
  );
}

function Verse2({ t, i }: { t: number; i: number }) {
  const o = outfit(t);
  const u = t - S(i);
  const watcher = (xx: number, ss = 0.6, ex: Partial<BeanProps> = {}) => B({ x: xx, y: FEET + bob(t, 10), s: ss, o, eyes: "star", mouth: "o", aL: 150, aR: 150, ...ex });
  switch (i) {
    case 28: { // a really good stick
      const at = W(28, /stick/);
      return (
        <>
          <Layer style={{ background: "linear-gradient(180deg,#2b0a4a,#6a0dad)" }} />
          <Burst t={t} a="rgba(255,230,0,0.4)" b="rgba(255,230,0,0)" speed={20} cy={620} />
          <Pedestal x={540} y={850} />
          <Svg x={540} y={720 - Math.sin(t * 3) * 20} w={600} h={300} scale={pop(t, at - 0.15)} rot={-20 + Math.sin(t * 2) * 6} sticker="#fff">
            <path d="M-230,10 Q-80,-20 0,0 Q60,10 110,-20 L150,-70 M110,-20 Q180,-10 230,-30" fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
            <path d="M-230,10 Q-80,-20 0,0 Q60,10 110,-20 L150,-70 M110,-20 Q180,-10 230,-30" fill="none" stroke="#b8732c" strokeWidth={30} strokeLinecap="round" />
          </Svg>
          <Sparkles t={t} n={16} seed={5} x0={200} y0={500} w={680} h={400} />
          <T x={540} y={450} size={64} font={ARC} color={YEL} shadow={outline(INK, 6)}>{"★".repeat(Math.min(5, Math.max(0, Math.floor((t - at) * 8))))}</T>
          {watcher(880, 0.55)}
        </>
      );
    }
    case 29: { // a dog in a jacket that's extra thick
      const j = ramp(t, W(29, /jacket/), E(29));
      return (
        <>
          <Street t={t} />
          <Burst t={t} a={HOT} b={YEL} speed={60} cy={800} o={0.7} />
          <Dog x={540} y={FEET} s={0.9 + j * 0.5} t={t} jacket={0.3 + j * 1.2} />
          <T x={540} y={430} size={44} font={ARC} color="#fff" shadow={outline(INK, 5)}>{`THICKNESS ${Math.round(100 + j * 900)}%`}</T>
          {watcher(920, 0.5)}
        </>
      );
    }
    case 30: { // a crow with secrets, a tiny cat
      const cat = W(30, /cat/);
      return (
        <>
          <Park t={t} />
          <div style={{ position: "absolute", left: 0, top: 860, width: 1080, height: 40, background: "#8a4b1f", border: `6px solid ${INK}` }} />
          <Crow x={340} y={880} s={1.2} t={t} />
          <Popup x={700} y={430} w={520} title="DM from crow" scale={pop(t, W(30, /secrets/))} rot={3}>psst... 🤫 the moon is a rock</Popup>
          {t > cat && (
            <>
              <div style={{ position: "absolute", left: 640, top: 880, width: 260, height: 260, borderRadius: 130, border: `16px solid ${INK}`, background: "rgba(200,240,255,0.5)", transform: `scale(${pop(t, cat)})` }} />
              <div style={{ position: "absolute", left: 880, top: 1110, width: 120, height: 30, background: INK, transform: `rotate(45deg) scale(${pop(t, cat)})` }} />
              <Emo e="🐈" x={770} y={1010} size={36} edge={false} />
              <T x={770} y={760} size={44} font={ARC} color={YEL} shadow={outline(INK, 5)} w={420} scale={pop(t, cat + 0.1)}>TINY!</T>
            </>
          )}
        </>
      );
    }
    case 31: { // a mushroom wearing a mushroom hat (Droste)
      const z = Math.pow(2, (u * 1.4) % 1);
      const Y = 560, S0 = 360;
      const stack = Array.from({ length: 7 }, (_, k) => {
        const sz = S0 * Math.pow(0.5, k) * z;
        const y = Y + 1.1 * S0 * Math.pow(0.5, k) * z;
        return <Emo key={k} e="🍄" x={540} y={y} size={sz} rot={Math.sin(t * 3 + k) * 4} edge={sz > 60} o={k === 0 ? 1 - ramp(z, 1.6, 2) : 1} />;
      });
      return (
        <>
          <Burst t={t} a={LIME} b="#fff" speed={-40} cy={700} />
          {stack}
          <T x={540} y={430} size={52} font={ARC} color={INK} shadow={outline("#fff", 5)}>{`HATS: ${2 + Math.floor(u * 1.4)}`}</T>
        </>
      );
    }
    case 32: { // somebody's garden, a ridiculous gnome
      const g = W(32, /gnome/);
      return (
        <>
          <Park t={t} />
          {[0, 1, 2, 3, 4, 5].map((k) => <Emo key={k} e={["🌻", "🌷", "🥕", "🌹", "🥬", "🌼"][k]} x={110 + k * 170} y={1020 - (k % 2) * 40} size={110} rot={Math.sin(t * 6 + k) * 10} />)}
          {t > g && <Burst t={t} a={PINK} b={CYAN} speed={160} cy={760} o={0.85} />}
          <Gnome x={540} y={FEET} s={t > g ? 1.15 : 0.6} t={t} spin={t > g ? (t - g) * 9 : 0} />
          {t <= g && watcher(860, 0.55, { eyes: "open", mouth: "smile", aL: 20, aR: 20 })}
        </>
      );
    }
    case 33: { // a little free library on my way home
      const lib = W(33, /library/);
      return (
        <>
          <Street t={t} />
          <Library x={520} y={FEET} s={1.05} t={t} open={ramp(t, lib, lib + 0.4)} />
          {t > lib && [0, 1, 2, 3, 4].map((k) => {
            const f = t - lib - k * 0.12;
            if (f < 0) return null;
            return <Emo key={k} e={["📕", "📗", "📘", "📙", "📒"][k]} x={520 + f * (200 + k * 90) * (k % 2 ? 1 : -1)} y={600 - f * 260 + Math.sin(f * 20) * 20} size={90} rot={Math.sin(f * 30) * 25} />;
          })}
          {watcher(880, 0.55, { eyes: "happy", mouth: "grin" })}
        </>
      );
    }
    case 34: { // a puddle with a whole sky inside: dive in
      const dive = easeInOut(ramp(t, W(34, /whole/), E(34)));
      return (
        <>
          <Street t={t} />
          <Cam zoom={1 + dive * 5} cx={540} cy={1060}>
            <div style={{ position: "absolute", left: 140, top: 990, width: 800, height: 150, borderRadius: "50%", border: `8px solid ${INK}`, overflow: "hidden", background: "linear-gradient(180deg,#ffb3ec,#19c8ff)" }}>
              <div style={{ position: "absolute", left: 360 + Math.sin(t) * 40, top: 30, width: 90, height: 90, borderRadius: 45, background: YEL, border: `5px solid ${INK}` }} />
              <div style={{ position: "absolute", left: 120, top: 70, width: 140, height: 40, borderRadius: 20, background: "#fff" }} />
              <div style={{ position: "absolute", left: 560, top: 40, width: 120, height: 34, borderRadius: 17, background: "#fff" }} />
            </div>
            {B({ x: 560, y: 1000, s: 0.75, o, eyes: "wide", mouth: "o" })}
          </Cam>
          {dive > 0.6 && <Layer style={{ opacity: ramp(dive, 0.6, 0.95), overflow: "hidden" }}><SoftSky t={t} k={1} /><Cam rot={180}>{B({ x: 540, y: 1300, s: 0.9, o, eyes: "star", mouth: "grin", aL: 160, aR: 160 })}</Cam></Layer>}
        </>
      );
    }
    default: { // there's some pretty cool stuff outside: everything orbits
      const items = ["🪵", "🐕‍🦺", "🪶", "🐈", "🍄", "🧔", "📚", "💧"];
      return (
        <>
          <Burst t={t} a={VIO} b={PINK} speed={100} cy={760} />
          {items.map((e, k) => { const an = t * 2.4 + (k / items.length) * Math.PI * 2; return <Emo key={k} e={e} x={540 + Math.cos(an) * 380} y={760 + Math.sin(an) * 300} size={110} />; })}
          {B({ x: 540, y: FEET, s: 1.0, o, eyes: "star", mouth: "grin", aL: 160, aR: 160, squash: 0.06 * pulse(t, 8) })}
          <T x={540} y={430} size={56} font={ARC} color={YEL} shadow={outline(INK, 6)}>{`COMBO x${Math.min(8, 1 + Math.floor(u * 5))}`}</T>
        </>
      );
    }
  }
}

// ------------------------------------------------------------------ PRE2
function Pre2({ t, i }: { t: number; i: number }) {
  const o = outfit(t);
  const u = t - S(i);
  switch (i) {
    case 36: { // a little adventure: a map three feet long
      const k = ramp(t, S(i) + 0.2, E(i));
      return (
        <>
          <Checker t={t} a="#ffe9b0" b="#ffd27a" size={90} speed={40} />
          <div style={{ position: "absolute", left: 80, top: 430, width: 920, height: 640, background: "#fff3cf", border: `10px solid #8a4b1f`, borderRadius: 20, transform: "rotate(-2deg)", boxShadow: `14px 14px 0 ${INK}` }}>
            <svg width={920} height={640} style={{ position: "absolute", left: 0, top: 0 }}><path d="M120,520 C300,300 420,560 560,360 S760,200 800,140" fill="none" stroke={SWRED} strokeWidth={12} strokeDasharray="30 22" strokeDashoffset={0} pathLength={1000} /></svg>
            <div style={{ position: "absolute", left: 60, top: 440, fontSize: 120, lineHeight: 1 }}>🏠</div>
            <div style={{ position: "absolute", left: 740, top: 60, fontFamily: SWISS, fontSize: 130, color: SWRED, lineHeight: 1 }}>X</div>
            <div style={{ position: "absolute", left: 320, top: 30, fontFamily: COND, fontSize: 56, color: INK }}>TOTAL DISTANCE: 3 FT</div>
          </div>
          <Bean x={lerp(220, 860, k)} y={1000 - Math.sin(k * 9) * 30} s={0.32} o={o} walk={WALK(t)} eyes="happy" mouth="grin" />
        </>
      );
    }
    case 37: { // a change of temperature
      const k = ramp(t, S(i), E(i));
      return (
        <>
          {k < 0.5 ? <Layer style={{ background: "linear-gradient(180deg,#00c8ff,#d9f7ff)" }} /> : <Burst t={t} a={ORANGE} b={YEL} speed={90} cy={700} />}
          <Flash amount={k >= 0.5 ? Math.exp(-(t - lerp(S(i), E(i), 0.5)) * 8) : 0} />
          <div style={{ position: "absolute", left: 120, top: 430, width: 120, height: 620, borderRadius: 60, background: "#fff", border: `9px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 147, top: 430 + 580 - k * 520, width: 66, height: k * 520 + 40, borderRadius: 33, background: HOT }} />
          <div style={{ position: "absolute", left: 90, top: 990, width: 180, height: 180, borderRadius: 90, background: HOT, border: `9px solid ${INK}` }} />
          {B({ x: 640, y: FEET, s: 1.0, o, eyes: k > 0.5 ? "happy" : "wide", mouth: k > 0.5 ? "grin" : "wobble", aL: 30 + k * 130, aR: 30 + k * 130 })}
          <Emo e={k > 0.5 ? "☀️" : "❄️"} x={860} y={480} size={150} rot={t * 50} />
        </>
      );
    }
    case 38: { // don't need a plan, don't need a goal
      const notes: [string, RegExp, number][] = [["PLAN", /plan/, 300], ["GOAL", /goal/, 760]];
      return (
        <>
          <Layer style={{ background: "#fff" }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: `repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 3px, rgba(0,0,0,0) 3px 90px)` }} />
          {notes.map(([w, re, xx], k) => {
            const at = W(i, re), ok = t >= at + 0.15;
            const fall = ramp(t, at + 0.6, at + 1.3);
            return (
              <div key={k} style={{ position: "absolute", left: xx - 200, top: 500 + fall * 900, width: 400, height: 400, background: k ? CYAN : YEL, border: `8px solid ${INK}`, transform: `rotate(${(k ? 5 : -6) + fall * 80}deg)`, boxShadow: `12px 12px 0 ${INK}` }}>
                <div style={{ position: "absolute", left: 0, top: 120, width: 400, textAlign: "center", fontFamily: SWISS, fontSize: 110, color: INK, letterSpacing: -4 }}>{w}</div>
                {ok && <svg width={400} height={400} style={{ position: "absolute", left: 0, top: 0 }}><path d="M40,40 L360,360 M360,40 L40,360" stroke={SWRED} strokeWidth={40} strokeLinecap="round" /></svg>}
              </div>
            );
          })}
          {B({ x: 540, y: FEET + 40, s: 0.6, o, eyes: "happy", mouth: "smile", aL: 150, aR: 150 })}
        </>
      );
    }
    default: { // just take your body for a stroll: the brain walks the body
      const sc = t * 300;
      return (
        <>
          <Park t={t} scroll={sc} />
          <Emo e="🧠" x={240} y={720 + bob(t, 20)} size={200} rot={Math.sin(t * 8) * 6} />
          <Emo e="🦵" x={200} y={880 + bob(t, 20)} size={90} rot={-10 + Math.sin(WALK(t)) * 20} edge={false} />
          <Emo e="🦵" x={280} y={880 + bob(t + 0.2, 20)} size={90} rot={10 - Math.sin(WALK(t)) * 20} edge={false} />
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1200}><path d={`M300,${760 + bob(t, 20)} Q480,${900 + Math.sin(t * 5) * 30} 640,${FEET - 380}`} fill="none" stroke={INK} strokeWidth={9} /></svg>
          {B({ x: 700, y: FEET + bob(t, 18), s: 0.95, o, walk: WALK(t), eyes: "spiral", mouth: "smile", aL: 20, aR: 30 })}
          <T x={700} y={440} size={44} font={ARC} color={YEL} shadow={outline(INK, 5)} w={600}>AUTO-WALK: ON</T>
        </>
      );
    }
  }
}

// ------------------------------------------------------------------ INT: the FAQ (call and response)
function Faq({ t, i }: { t: number; i: number }) {
  const o = outfit(t);
  const u = t - S(i);
  const q = LINES[i].text.includes("?") ? LINES[i].text.split("?")[0] + "?" : LINES[i].text;
  const ans = LINES[i].text.split("?")[1]?.trim() ?? "";
  const ansT = LINES[i].words[q.split(" ").length]?.t ?? S(i) + 0.6;
  const pressed = t >= ansT;
  const bgCol = [CYAN, PINK, "#1a0b40", YEL, LIME, ORANGE, VIO, "#fff"][i - 48];
  const btns = i === 52 || i === 53 ? ["sure", "DON'T."] : i === 54 ? ["no", "YOU CAN."] : i === 55 ? ["OK"] : [ans.replace(/\.$/, "")];
  const pressIdx = btns.length - 1;
  const gag = (() => {
    switch (i) {
      case 48: return B({ x: 540, y: FEET, s: 0.95, o: { ...o, coat: pressed }, eyes: pressed ? "happy" : "wide", mouth: pressed ? "smile" : "wobble", rot: pressed ? 0 : Math.sin(t * 40) * 4 });
      case 49: return (
        <>
          <div style={{ position: "absolute", left: 90, top: 980, width: 900, height: 170, borderRadius: "50%", background: "linear-gradient(180deg,#4fd6ff,#1a7bff)", border: `8px solid ${INK}` }} />
          {[0, 1, 2].map((k) => <Emo key={k} e="⛵" x={220 + ((u * 160 + k * 260) % 700)} y={1010 + Math.sin(t * 4 + k) * 10} size={90} />)}
          {B({ x: 540, y: 1000, s: 0.75, o, eyes: "happy", mouth: "grin" })}
        </>
      );
      case 50: return (<><XmasLights t={t} y={560} /><XmasLights t={t + 0.3} y={1180} x0={-60} x1={1140} />{B({ x: 540, y: FEET, s: 1.0, o, eyes: pressed ? "star" : "dead", mouth: pressed ? "grin" : "flat" })}</>);
      case 51: return (<>{B({ x: 400, y: FEET, s: 0.95, o, eyes: "closed", mouth: "o" })}<Emo e="💤" x={560} y={600 + Math.sin(t * 3) * 20} size={110} /><T x={820} y={800} size={90} font={ARC} color={INK} shadow={outline("#fff", 6)} w={420}>{`${4 - Math.floor(u)}:${String(59 - Math.floor((u * 60) % 60)).padStart(2, "0")}`}</T></>);
      case 52: return (<>{B({ x: 540, y: FEET, s: 0.95, o, eyes: pressed ? "happy" : "open", mouth: pressed ? "grin" : "flat" })}<T x={540} y={960} size={52} font={COND} color={INK} bg="#fff" pad={10}>1 MILE = 1609 m (no)</T></>);
      case 53: return (<>{B({ x: 540, y: FEET, s: 0.95, o, eyes: "happy", mouth: "smile", aL: 160, aR: 20 })}<Emo e="🚪" x={860} y={880} size={200} /></>);
      case 54: return (<><Emo e="↩️" x={540} y={760} size={260} rot={u * 360} />{B({ x: 540, y: FEET, s: 0.8, o, flip: Math.floor(u * 4) % 2 === 1, eyes: "spiral", mouth: "grin" })}</>);
      default: return (
        <div style={{ position: "absolute", left: 220, top: 640, width: 640, height: 460, background: "#fff", border: `8px solid ${INK}`, transform: `rotate(${-4 + (pressed ? 0 : 0)}deg)`, boxShadow: `12px 12px 0 ${INK}`, overflow: "hidden" }}>
          <div style={{ padding: 24, fontFamily: COND, fontSize: 60, color: INK }}>EXERCISE EXAM</div>
          {["Q1. walk 5k", "Q2. sweat", "Q3. enjoy it"].map((l, k) => <div key={k} style={{ paddingLeft: 24, fontFamily: COND, fontSize: 44, color: INK, opacity: 0.7 }}>{l}</div>)}
          {pressed && <div style={{ position: "absolute", left: 150, top: 120, fontFamily: SWISS, fontSize: 130, color: SWRED, border: `12px solid ${SWRED}`, padding: "0 20px", transform: `rotate(-14deg) scale(${pop(t, ansT)})` }}>VOID</div>}
        </div>
      );
    }
  })();
  return (
    <>
      <Checker t={t} a={bgCol} b="rgba(255,255,255,0.55)" size={90} speed={60} rot={8} />
      {i === 50 && <Layer style={{ background: "rgba(10,0,40,0.85)" }} />}
      <Cam zoom={0.8} cx={540} cy={FEET + 20}>{gag}</Cam>
      <Popup x={540} y={400} w={880} title={`FAQ #${i - 47}`} icon={["🥶", "🌧️", "🌑", "🥱", "🚶", "🛋️", "🔄", "📝"][i - 48]} buttons={btns} pressed={pressed ? pressIdx : -1} scale={pop(t, S(i) - 0.05, 0.2)} rot={(i % 2 ? 2 : -2)}>
        {q}
      </Popup>
    </>
  );
}

// ------------------------------------------------------------------ BR: soft, then the pep talk
function Bridge({ t, i }: { t: number; i: number }) {
  const o = outfit(t);
  const u = t - S(i);
  switch (i) {
    case 56: // you don't have to go too far: lying in the grass
      return (
        <>
          <SoftSky t={t} />
          <div style={{ position: "absolute", left: 0, top: 1020, width: 1080, height: 900, background: "linear-gradient(180deg,#7dff9a,#2fd67a)", borderTop: `8px solid ${INK}` }} />
          <Bean x={560} y={1215} s={0.9} o={o} rot={-90} eyes="happy" mouth="smile" aL={170} aR={170} />
          <T x={540} y={460} size={48} font={COND} color={INK} bg="#fff" pad={12} rot={-2} o={ramp(t, S(i) + 0.4, S(i) + 1)}>DISTANCE FROM DOOR: 3 FT</T>
          <Emo e="🚪" x={130} y={930} size={130} />
        </>
      );
    case 57: { // you don't have to raise the bar
      const lower = easeInOut(ramp(t, S(i), W(i, /bar/) + 0.3));
      const by = lerp(700, 1080, lower);
      const step = ramp(t, W(i, /bar/) + 0.4, E(i));
      return (
        <>
          <SoftSky t={t} k={0.3} />
          <div style={{ position: "absolute", left: 0, top: 1100, width: 1080, height: 820, background: "linear-gradient(180deg,#7dff9a,#2fd67a)", borderTop: `8px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 120, top: by - 10, width: 840, height: 36, background: `repeating-linear-gradient(90deg, ${SWRED} 0 60px, #fff 60px 120px)`, border: `6px solid ${INK}`, borderRadius: 18 }} />
          {B({ x: lerp(300, 800, step), y: FEET - Math.sin(step * Math.PI) * 120, s: 0.75, o, walk: WALK(t), eyes: "happy", mouth: "grin" })}
          <T x={540} y={450} size={48} font={COND} color={INK} bg="#fff" pad={12} rot={2}>{`BAR HEIGHT: ${Math.round((1 - lower) * 100)} cm`}</T>
        </>
      );
    }
    case 58: { // you don't have to change your life
      const cancel = W(i, /life/);
      return (
        <>
          <Burst t={t} a={CYAN} b="#fff" speed={40} cy={760} />
          {B({ x: 540, y: FEET, s: 0.7, o, eyes: t > cancel ? "happy" : "wide", mouth: t > cancel ? "smile" : "o" })}
          <Popup x={540} y={420} w={860} title="LIFE 2.0 UPDATE" icon="🔄" buttons={["INSTALL", "CANCEL"]} pressed={t > cancel ? 1 : -1} scale={pop(t, S(i), 0.2)}>
            Install a whole new you? (4.7 GB)
          </Popup>
          <Progress x={140} y={720} w={800} k={t > cancel ? 0.07 : ramp(t, S(i), cancel) * 0.07} color={PINK} />
        </>
      );
    }
    case 59: { // you don't even have to like it
      return (
        <>
          <Park t={t} />
          {B({ x: 420, y: FEET, s: 0.95, o, eyes: "dead", mouth: "frown", aR: 120 })}
          <Emo e="👎" x={720} y={620} size={200} rot={-10} scale={pop(t, W(i, /like/) - 0.3)} />
          <T x={720} y={790} size={84} font={SWISS} color={SWRED} rot={-12} scale={pop(t, W(i, /like/))} w={400}>VALID</T>
          <Me x={860} y={920} s={0.45} t={t} mood="grin" wave={1} />
        </>
      );
    }
    case 60: { // take your brain out for a spin
      const an = u * 5;
      return (
        <>
          <Street t={t} sat={1} />
          <Emo e="🚗" x={540 + Math.cos(an) * 300} y={860 + Math.sin(an) * 120} size={220} flip={Math.sin(an) > 0} />
          <Emo e="🧠" x={540 + Math.cos(an) * 300} y={740 + Math.sin(an) * 120} size={110} rot={Math.sin(t * 10) * 15} />
          {[0, 1, 2].map((k) => <Emo key={k} e="💨" x={540 + Math.cos(an - 0.4 - k * 0.3) * 300} y={900 + Math.sin(an - 0.4 - k * 0.3) * 120} size={80 - k * 15} o={1 - k * 0.3} />)}
          {B({ x: 880, y: FEET, s: 0.55, o, eyes: "spiral", mouth: "grin" })}
        </>
      );
    }
    case 61: // you can always come back in
      return (
        <>
          <Street t={t} />
          <Door x={540} y={FEET} s={1.1} t={t} open={0.6 + 0.2 * Math.sin(t * 2)} />
          <div style={{ position: "absolute", left: 340, top: FEET - 10, width: 400, height: 70, background: "#c47a3a", border: `6px solid ${INK}`, borderRadius: 10, fontFamily: COND, fontSize: 46, color: "#fff", textAlign: "center", lineHeight: "60px" }}>WELCOME BACK</div>
          {B({ x: 860, y: FEET, s: 0.6, o, eyes: "happy", mouth: "smile", aR: 160 })}
        </>
      );
    case 62: // the internet will still be there
      return (
        <>
          <Room t={t} grey={0} glow={0} />
          <Monitor x={810} y={720} s={0.55} t={t} face="sweet" screen="#ffd1f0" />
          <Popup x={360} y={430} w={600} title="internet" icon="💌" scale={pop(t, W(i, /still/) - 0.2)}>take your time. I'll wait.</Popup>
          {B({ x: 340, y: FEET, s: 0.85, o, eyes: "happy", mouth: "smile", aR: 160 })}
        </>
      );
    default: { // but first, go get some air: inflate and float
      const inh = easeInOut(ramp(t, W(i, /air/) - 0.4, E(i)));
      return (
        <>
          <SoftSky t={t} k={0.6 + inh * 0.4} />
          <Bean x={540} y={FEET - inh * 300} s={0.9 + inh * 0.5} o={o} eyes={inh > 0.3 ? "closed" : "open"} mouth={inh > 0.3 ? "o" : "smile"} squash={-inh * 0.15} aL={60 + inh * 40} aR={60 + inh * 40} />
          <Sparkles t={t} n={10} seed={8} />
        </>
      );
    }
  }
}

// ------------------------------------------------------------------ BD: achievements
function Breakdown({ t, i }: { t: number; i: number }) {
  const o = outfit(t);
  const u = t - S(i);
  const hey = LINES[i].words.find((w) => /Hey/.test(w.w))?.t;
  const heyStamp = hey !== undefined && t >= hey ? <T x={800} y={480} size={120} font={SWISS} color={YEL} shadow={outline(INK, 9)} rot={10} scale={pop(t, hey) * (1 - ramp(t, hey + 0.5, hey + 0.7))} w={500}>HEY!</T> : null;
  switch (i) {
    case 78: return (<><Park t={t} rainbow={1} /><Dog x={420} y={FEET} s={1.1} t={t} trick={ramp(t, S(i) + 0.4, S(i) + 0.9)} />{B({ x: 860, y: FEET, s: 0.6, o, eyes: "star", mouth: "grin", aL: 160, aR: 160 })}{heyStamp}</>);
    case 79: return (<><Burst t={t} a="#b9a8ff" b="#fff" speed={50} cy={760} /><Rock x={540} y={FEET} s={1.6} t={t} crown />{heyStamp}</>);
    case 80: { // touched some moss: GRASS TOUCHED 100%
      const m = W(80, /moss/);
      return (
        <>
          <Park t={t} rainbow={1} />
          <div style={{ position: "absolute", left: 140, top: 940, width: 800, height: 200, borderRadius: "50%", background: "radial-gradient(circle at 50% 40%, #b6ff5a, #2f9e2f)", border: `8px solid ${INK}` }} />
          {[0, 1, 2, 3, 4, 5, 6].map((k) => <Emo key={k} e="🌿" x={200 + k * 110} y={980 + (k % 2) * 30} size={80} rot={Math.sin(t * 5 + k) * 12} />)}
          {B({ x: 540, y: 1040, s: 0.85, o, aR: 110, aL: 20, eyes: t > m ? "star" : "open", mouth: t > m ? "grin" : "o" })}
          {t > m && <Flash amount={0.7 * Math.exp(-(t - m) * 6)} color={LIME} />}
          {t > m && <Confetti t={t} t0={m} x={540} y={900} n={40} seed={80} emojis={["🌿", "🌱", "🍀"]} />}
          {heyStamp}
        </>
      );
    }
    case 81: return (<><Street t={t} scroll={t * 500} />{B({ x: 540, y: FEET + bob(t, 20), s: 1.0, o, walk: WALK(t) * 1.5, eyes: "happy", mouth: "grin", aL: 40, aR: 40 })}<T x={540} y={450} size={56} font={ARC} color="#fff" shadow={outline(INK, 6)}>{`STEPS: ${Math.round(u * 340 + 1200)}`}</T>{heyStamp}</>);
    case 82: { // saw a bird, it was round
      const r = W(82, /round/);
      const rise = easeOut(ramp(t, S(i), r));
      return (
        <>
          <Park t={t} rainbow={0} night={0} />
          {t > r && <Burst t={t} a={YEL} b="#fff" speed={70} cy={700} n={24} />}
          <RoundBird x={540} y={lerp(1300, 700, rise)} r={lerp(90, 300, rise) * (1 + 0.04 * pulse(t, 8))} t={t} />
          {t > r && <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1400}><circle cx={540} cy={700} r={338} fill="none" stroke={HOT} strokeWidth={10} strokeDasharray="30 20" transform={`rotate(${t * 40} 540 700)`} /></svg>}
          {t > r && <T x={850} y={430} size={46} font={ARC} color={HOT} shadow={outline("#fff", 5)} rot={8} w={360}>360°</T>}
          {B({ x: 160, y: FEET, s: 0.45, o, eyes: "star", mouth: "o", aL: 160, aR: 160 })}
        </>
      );
    }
    default: { // look at all the stuff, stuff I found: the inventory
      const items = ["🐕", "🪨", "🐦", "🌳", "🪵", "🐕‍🦺", "🪶", "🐈", "🍄", "🌻", "🧔", "📚", "💧", "🐶", "🐌", "⛵", "🎄", "🌿", "🐤", "✨"];
      return (
        <>
          <Checker t={t} a={PINK} b={YEL} size={100} speed={80} />
          <Popup x={540} y={420} w={940} title="INVENTORY (FULL)" scale={pop(t, S(i) - 0.05, 0.2)}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {items.map((e, k) => (
                <div key={k} style={{ width: 150, height: 120, background: "#fff", border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 84, lineHeight: 1, transform: `scale(${pop(t, S(i) + k * 0.08, 0.2)})` }}>{e}</div>
              ))}
            </div>
          </Popup>
        </>
      );
    }
  }
}

// ------------------------------------------------------------------ OUT: home, then the title card
function Outro({ t }: { t: number }) {
  const o = outfit(t);
  const fin = 187.78;
  if (t < fin) {
    const better = t >= S(84), annoyed = t >= S(85);
    return (
      <>
        <Room t={t} grey={0} glow={0.25} lights={1} />
        <Monitor x={230} y={760} s={0.62} t={t} screen="#ffd1f0" face={better ? "sweet" : "none"} />
        <Rock x={250} y={985} s={0.35} t={t} />
        {B({ x: 640, y: FEET + 10, s: 1.05, o, eyes: annoyed ? "dead" : better ? "happy" : "open", mouth: annoyed ? "flat" : better ? "smile" : "smile", blush: 1, look: annoyed ? 1 : 0 })}
        <Emo e="☕" x={420} y={990} size={90} />
      </>
    );
  }
  const u = t - fin;
  const out = 1 - ramp(t, END - 1.0, END - 0.1);
  return (
    <>
      <Burst t={t} a={PINK} b={YEL} speed={120} cy={760} />
      <Rainbow t={t} y={1150} r={900} />
      <Cam dy={140}><Parade t={t * 1.4} /></Cam>
      <Bean x={540} y={FEET + 140 + bob(t, 40)} s={0.75} o={{ socks: true, boots: true, coat: true, hat: true, leaf: true }} aL={dance(t)[0]} aR={dance(t)[1]} eyes="star" mouth="grin" squash={0.06 * pulse(t, 8)} />
      <div style={{ position: "absolute", left: 60, top: 420, width: 900, transform: `rotate(-6deg) scale(${pop(t, fin, 0.3)})` }}>
        <div style={{ fontFamily: SWISS, fontSize: 150, lineHeight: 0.98, color: INK, letterSpacing: -6 }}><span style={{ background: SWRED, color: "#fff", padding: "0 16px" }}>FINE,</span></div>
        <div style={{ fontFamily: GUM, fontSize: 140, lineHeight: 1.0, color: "#fff", textShadow: outline(PINK, 12, 16, `10px 14px 0 ${INK}`) }}>I'll go</div>
        <div style={{ fontFamily: "'Bungee'", fontSize: 140, lineHeight: 1.05, color: YEL, textShadow: outline(INK, 9, 16, `10px 10px 0 ${PINK}, 18px 18px 0 ${INK}`) }}>OUTSIDE!</div>
      </div>
      <Me x={820} y={1000} s={0.7} t={t} mood="grin" wave={1} />
      <T x={540} y={1370} size={64} font={GUM} color="#fff" shadow={outline(INK, 7, 16, `5px 7px 0 ${PINK}`)} o={ramp(u, 1.5, 2.0)} w={900}>see you out there ✨</T>
      <Confetti t={t} t0={fin} x={540} y={700} n={60} seed={9} emojis={["🌈", "✨", "🐕", "🪨", "🐤", "🍄"]} dur={3} />
      <Confetti t={t} t0={fin + 2.6} x={540} y={700} n={50} seed={10} emojis={["💖", "⭐", "🌿"]} dur={3} />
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
  if (t < 51.8) return <Chorus t={t} i={Math.max(14, Math.min(21, i))} sec="CH1" />;
  if (t < 65.48) return <Post t={t} i={Math.max(22, Math.min(27, i))} late={false} />;
  if (t < 79.42) return <Verse2 t={t} i={Math.max(28, Math.min(35, i))} />;
  if (t < 86.58) return <Pre2 t={t} i={Math.max(36, Math.min(39, i))} />;
  if (t < 102.56) return <Chorus t={t} i={Math.max(40, Math.min(47, i))} sec="CH2" />;
  if (t < 116.84) return <Faq t={t} i={Math.max(48, Math.min(55, i))} />;
  if (t < 139.12) return <Bridge t={t} i={Math.max(56, Math.min(63, i))} />;
  if (t < 153.48) return <Chorus t={t} i={Math.max(64, Math.min(71, i))} sec="CH3" />;
  if (t < 166.96) return <Post t={t} i={Math.max(72, Math.min(77, i))} late />;
  if (t < 181.34) return <Breakdown t={t} i={Math.max(78, Math.min(83, i))} />;
  return <Outro t={t} />;
}

function Video() {
  const t = useT2();
  const frame = useCurrentFrame();
  const h = hot(t);
  const db = pulse(t, 7, DOWNBEATS);
  const zoom = 1 + (h ? 0.035 : 0.012) * pulse(t, 8) + (h ? 0.02 * db : 0);
  const tilt = h ? (beatIndex(t, DOWNBEATS) % 2 ? 1 : -1) * 1.6 * db : 0;
  const ch = chorus(t);
  const fourth = beatIndex(t, DOWNBEATS) % 4 === 0;
  const flashCol = [PINK, CYAN, YEL, LIME][Math.floor(beatIndex(t, DOWNBEATS) / 4) % 4];
  const cut = (() => { const i = lineAt(t); return i >= 0 ? Math.exp(-(t - S(i)) * 14) : 0; })();
  return (
    <AbsoluteFill style={{ background: INK, fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0", overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      <Cam zoom={zoom} rot={tilt} cy={860}>
        <Scene t={t} />
      </Cam>
      {ch && fourth && <Flash amount={0.28 * db} color={flashCol} />}
      {h && <Flash amount={0.18 * cut} color="#fff" />}
      {t >= 139.12 && t < 166.9 && <Sparkles t={t} n={10} seed={31} y0={420} h={1000} size={60} />}
      <Halftone o={0.06} />
      <Grain frame={frame} o={0.22} />
      <Hud t={t} s={hudAt(t)} />
      <Lyric t={t} keys={KEYS} hide={t >= 187.78} />
    </AbsoluteFill>
  );
}
function useT2() { const f = useCurrentFrame(); return f / FPS; }

registerRoot(() => <Composition id="fine-ill-go-outside" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(END * FPS)} />);

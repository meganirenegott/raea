// Nine AM at Acting School (full version): cozy-liminal, indiecraft pixel music video, 9:16, the whole song.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import {
  Atmos, BEATS, Beam, Collage, DOWNBEATS, E, Flash, Fonts, Glow, HAND, Hud, INK, LINES, LyricCard, Mood, PAPER, PIX, PText, SCRAWL, S, SW,
  Spr, Stage, Stamp, Sticky, WT, backOut, beatIndex, beatsIn, between, clamp, easeIn, easeInOut, easeOut, hop, pulse, ramp, rnd, sinceBeat, useT,
} from "./lib";

const FPS = 30;
const END = 264.43;
const FEET = 217;
// the camera: feet land around y 1095 on screen, just above the lyric card, at any zoom
const cam = (z: number, x = 90, lift = 0) => { const zz = Math.max(z, 1.38); return { zoom: zz, cx: x, cy: FEET - (22 + lift * 0.4) / zz }; };
const wordT = (i: number, re: RegExp) => LINES[i].words.find((w) => re.test(w.w))?.t ?? S(i);
const wordsT = (i: number, re: RegExp) => LINES[i].words.filter((w) => re.test(w.w)).map((w) => w.t);

// ------------------------------------------------------------------ the story's state
const SHOES_OFF = wordT(12, /shoes/i) + 0.25;
const BERET_OFF = wordT(13, /dignity/i);
const COAT_OFF = wordT(23, /off/i);
const SWEATER_OFF = wordT(47, /off/i);
const BLACKS_OFF = wordT(63, /underwear/i);
const MASK_OFF = wordT(85, /off/i);
const STOP = 227.01;
const OUT_WINDOW = S(121) + 1.6;
function outfitAt(t: number) {
  if (t < BERET_OFF) return 4;
  if (t < COAT_OFF) return 3;
  if (t < SWEATER_OFF) return 2;
  if (t < BLACKS_OFF) return 1;
  return 0;
}
const shoesAt = (t: number) => t < SHOES_OFF;
function dignityAt(t: number) {
  if (t >= S(116)) return Math.min(5, beatIndex(t) - beatIndex(S(116)) + 1); // the finger refills it, one heart a beat
  const steps: [number, number][] = [[0, 5], [BERET_OFF, 4], [S(18), 3], [BLACKS_OFF, 2], [S(81), 1], [MASK_OFF, 0]];
  return steps.filter(([s]) => s <= t).pop()![1];
}
function layersAt(t: number) {
  if (between(t, S(110), S(113))) return 1 + (beatIndex(t) % 5); // trying every costume again
  if (t >= MASK_OFF) return 0;
  return outfitAt(t) + 1;
}
function tuitionAt(t: number) {
  let v = 0;
  v += 48000 * easeOut(ramp(t, S(4), S(5)));
  v += Math.max(0, Math.min(t, S(79)) - S(5)) * 140;
  v += 64000 * easeOut(ramp(t, S(79), S(80)));
  v += Math.max(0, Math.min(t, S(100)) - S(80)) * 180;
  v += 30000 * easeOut(ramp(t, S(100), S(101)));
  v += Math.max(0, t - S(101)) * 60;
  return v;
}
const DAYS: [number, number][] = [[0, 1], [S(6), 1], [S(7), 41], [S(24), 42], [S(25), 42], [S(26), 120], [S(40), 121], [S(48), 160], [S(64), 214], [S(78), 365], [S(86), 480], [188.2, 481], [S(102), 482]];
function dayAt(t: number) {
  for (let i = DAYS.length - 1; i >= 0; i--) {
    if (t >= DAYS[i][0]) {
      const n = DAYS[i + 1];
      if (n && n[1] - DAYS[i][1] > 2) return Math.floor(DAYS[i][1] + (n[1] - DAYS[i][1]) * easeOut(ramp(t, DAYS[i][0], DAYS[i][0] + 1.6)));
      return DAYS[i][1];
    }
  }
  return 1;
}

function singing(t: number) {
  for (const L of LINES) {
    if (t < L.start - 0.1 || t > L.end) continue;
    for (const w of L.words) if (t >= w.t && t < w.t + 0.16) return true;
  }
  return false;
}
const blinking = (t: number, seed = 0) => ((t + seed * 0.77) % 3.3) < 0.1;
type Face = "smile" | "blink" | "sing" | "flat" | "sad" | "shock" | "tired" | "grin" | "side";
function hero(t: number, pose: string, face: Face = "smile", opts: { sing?: boolean; o?: number; shoes?: boolean } = {}) {
  const o = opts.o ?? outfitAt(t);
  const sh = opts.shoes ?? shoesAt(t);
  let f: Face = face;
  if (opts.sing !== false && singing(t) && (face === "smile" || face === "grin" || face === "flat")) f = "sing";
  if (blinking(t) && (f === "smile" || f === "flat" || f === "side")) f = "blink";
  return `hero_${pose}_${o}${sh ? "s" : ""}_${f}`;
}
function mate(i: number, t: number, pose: string, face = "smile") {
  let f = face;
  if (blinking(t, i + 1) && (f === "smile" || f === "flat")) f = "blink";
  return `mate${i}_${pose}_${f}`;
}
function teacher(t: number, pose: string, face = "flat") {
  let f = face;
  if (blinking(t, 9) && f === "flat") f = "blink";
  return `teacher_${pose}_${f}`;
}
const dance = (t: number, poses: string[], k = 0) => poses[(beatIndex(t) + k) % poses.length];
const walkPose = (t: number, rate = 4.35) => (Math.floor(t * rate) % 2 ? "walk1" : "walk2");

/** a character that lives on the beat: a little hop and squash */
function Who({ name, x, y, t, b = 3, flip, opacity, scale = 1, rot, filter }: { name: string; x: number; y: number; t: number; b?: number; flip?: boolean; opacity?: number; scale?: number; rot?: number; filter?: string }) {
  const h = b ? hop(t) : 0;
  return <Spr name={name} x={x} y={y - h * b} sx={1 - 0.04 * h} sy={1 + 0.06 * h} flip={flip} opacity={opacity} scale={scale} rot={rot} filter={filter} />;
}

/** bits of paper and light bursting from a point (stage pixels) */
function Burst({ t, t0, x, y, n = 14, colors = ["#e2b55e", "#d9584e", "#fbf0dc", "#4f9a8e", "#e8a3a6"], spread = 50, life = 1.0, size = 2, gravity = 60 }: { t: number; t0: number; x: number; y: number; n?: number; colors?: string[]; spread?: number; life?: number; size?: number; gravity?: number }) {
  const dt = t - t0;
  if (dt < 0 || dt > life) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 3) * 0.4;
        const sp = spread * (0.5 + ((i * 37) % 11) / 11);
        const px = x + Math.cos(a) * sp * dt, py = y + Math.sin(a) * sp * dt * 0.8 + gravity * dt * dt;
        return <div key={i} style={{ position: "absolute", left: Math.round(px), top: Math.round(py), width: size, height: size, background: colors[i % colors.length], opacity: 1 - dt / life }} />;
      })}
    </>
  );
}
function Confetti({ t, t0, t1, n = 44 }: { t: number; t0: number; t1: number; n?: number }) {
  if (t < t0 || t > t1 + 3) return null;
  const cols = ["#e2b55e", "#d9584e", "#4f9a8e", "#e8a3a6", "#6d8fc9", "#fbf0dc"];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const st = t0 + ((i * 0.137) % 1) * (t1 - t0);
        const dt = t - st;
        if (dt < 0 || dt > 3) return null;
        const x = (i * 53) % 180 + Math.sin(dt * 3 + i) * 6, y = -4 + dt * 70;
        return <div key={i} style={{ position: "absolute", left: Math.round(x), top: Math.round(y), width: 2, height: i % 2 ? 2 : 3, background: cols[i % cols.length] }} />;
      })}
    </>
  );
}
/** the clock on the studio wall: hands can spin, but it always lands on nine */
function WallClock({ t, spin = 0, x = 70, y = 40 }: { t: number; spin?: number; x?: number; y?: number }) {
  if (!spin) return null;
  return (
    <>
      <div style={{ position: "absolute", left: x - 8, top: y - 8, width: 17, height: 17, borderRadius: 9, background: "#fbf0dc" }} />
      <div style={{ position: "absolute", left: x, top: y - 6, width: 1, height: 6, background: INK, transform: `rotate(${spin}deg)`, transformOrigin: "50% 100%" }} />
      <div style={{ position: "absolute", left: x, top: y - 4, width: 1, height: 4, background: "#d9584e", transform: `rotate(${spin / 12 - 90}deg)`, transformOrigin: "50% 100%" }} />
    </>
  );
}
/** a big wall clock in video pixels: the hands race round, and always land on nine */
function VClock({ spin, x = 540, y = 600, r = 190, opacity = 1 }: { spin: number; x?: number; y?: number; r?: number; opacity?: number }) {
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: "#fbf0dc", border: `14px solid ${INK}`, boxShadow: "14px 16px 0 rgba(43,27,41,0.35)", opacity, boxSizing: "border-box" }}>
      {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: r - 18, top: 10, width: 8, height: 26, background: INK, transform: `rotate(${i * 30}deg)`, transformOrigin: `4px ${r - 14}px` }} />)}
      <div style={{ position: "absolute", left: r - 20, top: r * 0.22 - 4, width: 12, height: r * 0.78, background: INK, transform: `rotate(${spin}deg)`, transformOrigin: `6px ${r * 0.78}px` }} />
      <div style={{ position: "absolute", left: r - 22, top: r * 0.45 - 4, width: 16, height: r * 0.55, background: "#d9584e", transform: `rotate(${spin / 12 - 90}deg)`, transformOrigin: `8px ${r * 0.55}px` }} />
      <div style={{ position: "absolute", left: r - 28, top: r - 22, width: 28, height: 28, borderRadius: 14, background: INK }} />
    </div>
  );
}
/** a polaroid photo frame in video pixels (for the freeze-frames) */
function Polaroid({ children, k, rot = -4 }: { children: React.ReactNode; k: number; rot?: number }) {
  return (
    <div style={{ position: "absolute", left: 90, top: 90, width: 900, height: 1000, background: "#fbf3e2", boxShadow: "16px 20px 0 rgba(43,27,41,0.4)", transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * backOut(k)})`, opacity: k > 0 ? 1 : 0 }}>
      <div style={{ position: "absolute", left: 40, top: 40, width: 820, height: 820, overflow: "hidden", background: "#000" }}>{children}</div>
      <div style={{ position: "absolute", left: 0, top: 880, width: 900, textAlign: "center", fontFamily: SCRAWL, fontWeight: 700, fontSize: 92, color: INK }}>what a memorable thing to do!</div>
      <div style={{ position: "absolute", left: 380, top: -22, width: 140, height: 44, background: "rgba(240,226,196,0.85)", transform: "rotate(3deg)" }} />
    </div>
  );
}

// ================================================================== scenes
// 0 – 1.3: the ghost light, alone in the dark
function Opening({ t }: { t: number }) {
  const flick = 0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7);
  return (
    <Stage bg="bg_stage_ghost" {...cam(1.5 + 0.1 * t, 90, 10)}>
      <Glow x={90} y={FEET - 22} r={60} o={0.6 * flick} />
      <Spr name="ghostlight" x={90} y={FEET + 2} />
      <Glow x={90} y={FEET - 22} r={16} o={0.9 * flick} color="255,240,200" />
    </Stage>
  );
}

// 1.3 – 8.7: arrival; years of training; hope in the heart
function Arrival({ t }: { t: number }) {
  if (t < S(2)) {
    const z = 1.22 + 0.18 * easeInOut(ramp(t, S(0), S(2)));
    const heroX = 20 + 70 * easeOut(ramp(t, S(0), S(1) + 0.6));
    const doorOpen = t > S(1);
    const arr = [{ i: 0, from: -20, to: 52, a: 1.5 }, { i: 1, from: 200, to: 128, a: 1.9 }, { i: 2, from: -30, to: 34, a: 2.5 }, { i: 3, from: 210, to: 146, a: 2.9 }, { i: 4, from: 220, to: 112, a: 3.3 }];
    return (
      <Stage bg="bg_exterior" {...cam(z, 90, 8)}>
        {doorOpen && <Glow x={90} y={185} r={30} o={0.7 * ramp(t, S(1), S(1) + 0.4)} />}
        {doorOpen && <div style={{ position: "absolute", left: 77, top: 161, width: 27, height: 44, background: "#ffe6b0", opacity: 0.85 * ramp(t, S(1), S(1) + 0.3) }} />}
        {[0, 1, 2, 3].map((k) => {
          const s = 0.2 + k * 1.1, x = -10 + (t - s) * 50;
          return x > -10 && x < 190 ? <Spr key={k} name="paperplane" x={k % 2 ? 180 - x : x} y={24 + k * 12 + Math.sin(t * 3 + k) * 3} flip={k % 2 === 1} anchor="center" /> : null;
        })}
        {arr.map((m) => {
          const k = easeOut(ramp(t, m.a, m.a + 2.2));
          let x = m.from + (m.to - m.from) * k;
          const toDoor = ramp(t, S(1) + 0.3 + m.i * 0.18, S(1) + 1.6 + m.i * 0.18);
          x = x + (90 - x) * toDoor;
          const moving = (t > m.a && t < m.a + 2.2) || (toDoor > 0 && toDoor < 1);
          const flip = toDoor > 0 ? x > 90 : m.from > m.to;
          return (
            <React.Fragment key={m.i}>
              <Who t={t} name={mate(m.i, t, moving ? walkPose(t + m.i) : "armsup", "smile")} x={x} y={FEET - 6 + (m.i % 2) * 4 - toDoor * 12} flip={flip} opacity={1 - ramp(toDoor, 0.8, 1)} scale={1 - toDoor * 0.3} b={moving ? 0 : 3} />
              <Spr name={m.i % 2 ? "suitcase2" : "suitcase"} x={x + (flip ? -9 : 9)} y={FEET - 7 + (m.i % 2) * 4 - toDoor * 12} opacity={1 - ramp(toDoor, 0.8, 1)} scale={1 - toDoor * 0.3} />
            </React.Fragment>
          );
        })}
        <Who t={t} name={hero(t, heroX < 89 ? walkPose(t) : "armsup", "smile")} x={heroX} y={FEET + 2} b={heroX < 89 ? 0 : 3} />
      </Stage>
    );
  }
  // years of training in our bones (the shadows of who they were as kids), and hope in the heart
  const hope = t >= S(3);
  const row: [number, number][] = [[0, 30], [1, 56], [-1, 90], [2, 124], [3, 150]];
  return (
    <Stage bg="bg_studio_morning" {...cam(1.35 + 0.04 * pulse(t), 90, 6)}>
      <Beam x={95} y={64} w={24} h={170} o={0.22} />
      <Beam x={133} y={64} w={24} h={170} o={0.22} />
      {row.map(([i, x], k) => {
        const kid = dance(t, ["armsup", "jump", "point", "shrug"], k);
        const name = i < 0 ? `hero_${kid === "point" ? "point" : kid}_4s_smile` : mate(i, t, kid, "smile");
        return <Spr key={`s${k}`} name={name} x={x + 6} y={150 + Math.round(hop(t) * -3)} scale={0.6} filter="brightness(0)" opacity={0.28 * ramp(t, S(2), S(2) + 0.4)} />;
      })}
      {row.map(([i, x], k) => <Who key={k} t={t} name={i < 0 ? hero(t, hope ? "armsup" : "stand", "smile") : mate(i, t, hope ? "armsup" : "stand", "sing")} x={x} y={FEET + (i < 0 ? 2 : -6)} />)}
      {hope && row.map(([i, x], k) => {
        const dt = t - S(3) - k * 0.12;
        if (dt < 0) return null;
        const y = FEET - 26 - dt * 34, xx = x + Math.sin(dt * 4 + k) * 3;
        return (
          <React.Fragment key={`h${k}`}>
            <Glow x={xx} y={y} r={12} o={0.55} color="255,150,140" />
            <Spr name="heart" x={xx} y={y} anchor="center" opacity={1 - ramp(dt, 1.3, 1.7)} />
          </React.Fragment>
        );
      })}
    </Stage>
  );
}
function ArrivalOver({ t }: { t: number }) {
  return t >= S(2) && t < S(3) ? <PText x={540} y={470} size={52} font={HAND} color={PAPER} w={900} opacity={ramp(t, S(2), S(2) + 0.3) * (1 - ramp(t, S(3) - 0.2, S(3)))}>{"(years of training)"}</PText> : null;
}

// 8.7 – 23.2: the fortune, the individual, every day, the residual; challenged, great, fearless; late
function Training({ t }: { t: number }) {
  // a small fortune: coins arc out of the hero's hands into the teacher's jar
  if (t < S(5)) {
    const bs = beatsIn(S(4) - 0.1, S(5));
    return (
      <Stage bg="bg_studio_morning" {...cam(1.65 + 0.05 * pulse(t), 96, 6)}>
        <Beam x={95} y={64} w={24} h={170} o={0.22} />
        <Who t={t} name={teacher(t, "stand", "smile")} x={146} y={FEET} flip />
        <Spr name="box" x={130} y={FEET - 16} anchor="center" scale={1.3} />
        <Who t={t} name={hero(t, "point", "grin")} x={66} y={FEET + 2} />
        {bs.map((b, k) => {
          const p = ramp(t, b, b + 0.42);
          if (p <= 0 || p >= 1) return null;
          return <Spr key={k} name="coin" x={78 + (130 - 78) * p} y={FEET - 28 - Math.sin(p * Math.PI) * 34 + 10 * p} anchor="center" rot={p * 360} />;
        })}
        {bs.map((b, k) => <Burst key={k} t={t} t0={b + 0.42} x={130} y={FEET - 22} n={8} colors={["#e2b55e", "#fbf0dc"]} spread={24} life={0.4} />)}
      </Stage>
    );
  }
  // what made us individual: a spotlight; everyone else fades
  if (t < S(6)) {
    const k = easeOut(ramp(t, S(5), S(5) + 0.3));
    return (
      <Stage bg="bg_studio_morning" {...cam(1.5 + 0.25 * k, 90, 6)}>
        {[0, 1, 2, 3].map((i) => <Spr key={i} name={mate(i, t, "stand", "flat")} x={[30, 54, 126, 150][i]} y={FEET - 6} opacity={1 - 0.65 * k} filter="grayscale(1)" />)}
        <Spr name="spotcone" x={90} y={FEET + 3} opacity={0.3 * k} />
        <Glow x={90} y={FEET - 24} r={40} o={0.5 * k} />
        <Who t={t} name={hero(t, "armsup", "grin")} x={90} y={FEET + 2} />
        {[0, 1, 2].map((j) => <Spr key={j} name="spark" x={74 + j * 16} y={FEET - 54 - (j === 1 ? 8 : 0) - 4 * Math.sin(t * 8 + j)} anchor="center" opacity={k} />)}
      </Stage>
    );
  }
  // every day: a time-lapse; the sun shafts sweep, the clock spins and lands on nine
  if (t < S(7)) {
    const p = ramp(t, S(6), S(7));
    const sweep = Math.sin(p * Math.PI * 4);
    return (
      <Stage bg="bg_studio_day" {...cam(1.4, 90, 6)}>
        <Beam x={70 + sweep * 30} y={64} w={30} h={200} skew={-28 + sweep * 20} o={0.3} />
        <Beam x={120 + sweep * 30} y={64} w={30} h={200} skew={-28 + sweep * 20} o={0.3} />
                {[0, 1, 2, 3, 4].map((i) => <Spr key={i} name={mate(i, t, ["stand", "sit", "chair", "jump", "slump", "point"][(beatIndex(t) + i) % 6], "flat")} x={[24, 48, 132, 156, 112][i]} y={FEET - 6} opacity={0.85} />)}
        <Spr name={hero(t, ["stand", "slump", "sit", "point", "shrug"][beatIndex(t) % 5], "flat")} x={78} y={FEET + 2} />
      </Stage>
    );
  }
  // removing the residual: the teacher's eraser
  if (t < S(8)) {
    const flakes = ["habits", "accent", "ego", "tics", "taste", "slouch", "voice?", "self"];
    const ex = 90 + Math.sin((t - S(7)) * 5) * 16;
    return (
      <Stage bg="bg_studio_day" {...cam(1.75 + 0.05 * pulse(t), 96, 6)} shakeX={sinceBeat(t) < 0.05 ? 0.5 : 0}>
        <Who t={t} name={teacher(t, "point", "flat")} x={146} y={FEET} flip b={0} />
        <Spr name={hero(t, "slump", "flat")} x={90} y={FEET + 2} />
        <Spr name="eraser" x={ex} y={FEET - 30 + Math.cos((t - S(7)) * 10) * 6} anchor="center" rot={-20} />
        {flakes.map((w, k) => {
          const s = S(7) + 0.2 + k * 0.45, dt = t - s;
          if (dt < 0 || dt > 1.4) return null;
          return <PText key={k} x={90 + (k % 2 ? 1 : -1) * (10 + dt * 40)} y={FEET - 40 - dt * 34 + dt * dt * 20} size={8} font={HAND} weight={400} color={["#e2b55e", "#e8a3a6", "#9fc4d8", "#fbf0dc"][k % 4]} opacity={1 - dt / 1.4} rot={(k % 2 ? 1 : -1) * dt * 30}>{w}</PText>;
        })}
        <Burst t={t} t0={S(7) + Math.floor((t - S(7)) / 0.455) * 0.455} x={90} y={FEET - 22} n={10} spread={30} life={0.45} gravity={40} />
      </Stage>
    );
  }
  // challenged, great, fearless; and we couldn't show up late
  const late = t >= S(11);
  const lateP = easeInOut(ramp(t, S(11), S(11) + 0.35));
  const run = ramp(t, S(11) + 0.5, S(12));
  const k = t < S(9) ? 0 : t < S(10) ? 1 : 2;
  const pose = late ? walkPose(t, 8) : ["point", "armsup", "jump"][k];
  const c = late ? { zoom: 1.4 + 2.4 * lateP, cx: 90 - 20 * lateP, cy: (214 - 34 / 1.4 - 6) * (1 - lateP) + 40 * lateP } : cam(1.5 + 0.1 * pulse(t, 5), 90, 6);
  return (
    <Stage bg="bg_studio_day" {...c} rot={late ? 0 : (beatIndex(t) % 2 ? 1.5 : -1.5) * pulse(t, 6)}>
      <Beam x={95} y={64} w={24} h={170} o={0.2} />
      {[0, 1, 2, 3].map((i) => <Who key={i} t={t} name={mate(i, t, late ? walkPose(t + i, 8) : dance(t, ["armsup", "jump", "point", "shrug"], i), "sing")} x={[36, 60, 120, 144][i] + run * 140} y={FEET - 8} />)}
      <Who t={t} name={hero(t, pose, "grin")} x={90 + run * 140} y={FEET + 2} />
      {!late && [S(8), S(9), S(10)].map((s, j) => <Burst key={j} t={t} t0={s} x={90} y={FEET - 40} n={18} spread={70} life={0.7} />)}
      {late && <Glow x={70} y={40} r={20} o={0.5 * (Math.floor(t * 8) % 2)} color="255,120,110" />}
    </Stage>
  );
}
function TrainingOver({ t }: { t: number }) {
  return (
    <>
      {between(t, S(6), S(7)) && (() => { const p = ramp(t, S(6), S(7) - 0.3); return <VClock spin={easeInOut(p) * 4320} y={600} r={170} opacity={ramp(t, S(6), S(6) + 0.15)} />; })()}
      {between(t, S(5), S(6)) && <Collage text="YOU." y={430} size={150} t={t} t0={S(5) + 0.1} seed={5} />}
      {between(t, S(8), S(9)) && <Collage text="CHALLENGED" y={440} size={92} t={t} t0={S(8)} seed={8} />}
      {between(t, S(9), S(10)) && <Collage text="GREAT" y={440} size={130} t={t} t0={S(9)} seed={9} stagger={0.02} />}
      {between(t, S(10), S(11)) && <Collage text="FEARLESS" y={440} size={110} t={t} t0={S(10)} seed={10} stagger={0.02} />}
      {between(t, S(11) + 0.3, S(12)) && <Collage text={"9:00!!"} y={1000} size={130} t={t} t0={S(11) + 0.3} seed={11} />}
    </>
  );
}

// 23.2 – 33.3: shoes by the door, dignity beside them, insecurities carried in; then the circle forms
function Threshold({ t }: { t: number }) {
  if (t >= S(15) + 1.8) {
    // the lead-in to the first chorus: the lights warm up, the circle closes, the drum fill
    const p = ramp(t, S(15) + 1.8, S(16));
    return (
      <Stage bg="bg_studio_morning" {...cam(1.9 - 0.45 * easeInOut(p), 90, 6)} shakeY={p > 0.85 ? Math.sin(t * 60) * 0.6 : 0}>
        <Beam x={95} y={64} w={24} h={170} o={0.25 * p} />
        <Beam x={133} y={64} w={24} h={170} o={0.25 * p} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const tx = [36, 56, 124, 144, 46, 134][i];
          const fx = i % 2 ? 200 : -20;
          const x = fx + (tx - fx) * easeOut(ramp(t, S(15) + 1.8 + i * 0.12, S(16) - 0.3));
          return <Who key={i} t={t} name={mate(i, t, x === tx ? "stand" : walkPose(t + i), "smile")} x={x} y={i < 4 ? FEET - 12 : FEET + 2} flip={x > 90} />;
        })}
        <Who t={t} name={hero(t, "stand", "shock")} x={90} y={FEET + 2} />
        <Glow x={90} y={FEET - 20} r={50} o={0.35 * p} />
      </Stage>
    );
  }
  const heroX = 64;
  const kicked = ramp(t, SHOES_OFF - 0.1, SHOES_OFF + 0.5);
  const hatOff = t >= BERET_OFF;
  const hatFly = ramp(t, BERET_OFF, BERET_OFF + 0.6);
  const blobIn = t >= S(14) + 0.3;
  const hiding = between(t, S(15), S(15) + 1.8);
  const blobPeek = hiding ? (Math.floor((t - S(15)) / 0.455) % 2 === 0 ? 1 : 0) : 0;
  const heroPose = t < SHOES_OFF ? "stand" : t < BERET_OFF - 0.1 ? "point" : t < S(14) ? "slump" : hiding ? "hide" : "stand";
  const face: Face = t < BERET_OFF - 0.1 ? "smile" : t < S(14) ? "sad" : hiding ? "shock" : "smile";
  const pile = ["shoe_a", "shoe_b", "shoe_c", "shoe_d", "shoe_e", "shoe_f", "shoe_b", "shoe_a"];
  return (
    <Stage bg="bg_studio_morning" {...cam(1.85 + 0.03 * pulse(t), 56, 6)}>
      <Beam x={95} y={64} w={24} h={170} o={0.22} />
      <PText x={27} y={186} size={6} color={INK} shadow={false} w={30} font={HAND} weight={400}>no shoes</PText>
      {pile.map((n, k) => <Spr key={k} name={n} x={16 + (k % 4) * 7} y={FEET - 3 - Math.floor(k / 4) * 3} />)}
      {t >= SHOES_OFF - 0.1 && <Spr name="shoes_hero" x={heroX + (40 - heroX) * kicked} y={FEET - 3 - Math.sin(kicked * Math.PI) * 26 - 6 * kicked} />}
      {hatOff && <Spr name="beret" x={heroX + (24 - heroX) * hatFly} y={FEET - 40 + 34 * hatFly - Math.sin(hatFly * Math.PI) * 14} />}
      {hatOff && <PText x={24} y={FEET - 26} size={8} font={HAND} weight={400} color="#e8a3a6" opacity={1 - ramp(t, S(14) - 0.3, S(14))}>dignity</PText>}
      {blobIn && <Spr name={Math.floor(t / 0.227) % 2 ? "blob1" : "blob2"} x={hiding ? heroX + 9 + blobPeek * 8 : heroX + 15} y={hiding ? FEET - 10 - blobPeek * 4 : FEET - 2 - Math.abs(Math.sin(t * 6)) * 4} flip={blobPeek === 1} />}
      <Who t={t} name={hero(t, heroPose, face)} x={heroX} y={FEET + 2} b={hiding ? 0 : 2} />
      {blobIn && t < S(15) && <PText x={heroX + 18} y={FEET - 30} size={7} font={HAND} weight={400} color="#c9b6e0" opacity={1 - ramp(t, S(15) - 0.4, S(15))}>insecurity</PText>}
      <Burst t={t} t0={BERET_OFF} x={24} y={FEET - 8} n={10} colors={["#e8a3a6", "#d9584e"]} spread={24} life={0.6} />
    </Stage>
  );
}

// ------------------------------------------------------------------ the chorus engine
type ChorusOpts = { base: number; bg: string; item: string; layerT: number; takes: number; red?: boolean };
function Chorus({ t, o }: { t: number; o: ChorusOpts }) {
  const k = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => S(o.base + i));
  const red = !!o.red;
  const third = o.base === 78;
  const bounce = pulse(t, 7, DOWNBEATS);
  const rock = (beatIndex(t, DOWNBEATS) % 2 ? 1 : -1) * 1.6 * bounce;
  const mates = [0, 1, 2, 3, 4, 5];
  const MX = [36, 56, 124, 144, 46, 134];
  const circle = (pose: (i: number) => string, face: string, squeeze = 0) => mates.map((i) => {
    const x = MX[i] + (90 - MX[i]) * squeeze * 0.55;
    const y = i < 4 ? FEET - 12 : FEET + 2;
    return <Who key={i} t={t} name={mate(i, t, pose(i), face)} x={x} y={y + squeeze * 6} flip={x > 90} />;
  });
  const lights = (o2 = 0.3) => (
    <>
      {!red && <Beam x={95} y={64} w={24} h={170} o={o2} />}
      {!red && <Beam x={133} y={64} w={24} h={170} o={o2} />}
      {red && <Glow x={90} y={FEET - 30} r={70} o={0.35 + 0.25 * pulse(t, 5)} color="255,110,100" />}
    </>
  );
  // 0: nine AM: the whole circle dances
  if (t < k[1]) {
    return (
      <Stage bg={o.bg} {...cam(1.42 + 0.07 * pulse(t, 6), 90, 6)} rot={rock}>
        {lights(0.3)}
        <Glow x={70} y={40} r={16} o={0.7 * pulse(t, 4)} color={red ? "255,110,100" : "255,230,170"} />
        {circle((i) => dance(t, ["jump", "armsup", "point", "shrug"], i), "sing")}
        <Who t={t} name={hero(t, dance(t, ["armsup", "jump", "point", "jump"]), "grin")} x={90} y={FEET + 2} b={5} />
        {t < k[0] + 1.2 && <Burst t={t} t0={k[0]} x={90} y={60} n={22} spread={80} life={1.1} />}
        <Confetti t={t} t0={k[0]} t1={k[0] + 0.6} n={30} />
      </Stage>
    );
  }
  // 1: half naked in a crowded room / what an expensive thing to do
  if (t < k[2]) {
    if (third) {
      return (
        <Stage bg={o.bg} {...cam(1.6 + 0.08 * pulse(t), 90, 6)} rot={rock}>
          {lights()}
          {circle(() => "point", "shock", 0.3)}
          <Who t={t} name={hero(t, "slump", "shock")} x={90} y={FEET + 2} />
          {Array.from({ length: 26 }, (_, i) => {
            const dt = (t - k[1] + rnd(i, 7) * 1.4) % 1.4;
            return <Spr key={i} name="coin" x={8 + rnd(i, 3) * 164} y={20 + dt * 150} anchor="center" rot={dt * 400} />;
          })}
        </Stage>
      );
    }
    const crowdT = wordT(o.base + 1, /crowded/i);
    const wide = t >= crowdT - 0.05;
    const sq = easeOut(ramp(t, crowdT - 0.05, crowdT + 0.4));
    return wide ? (
      <Stage bg={o.bg} {...cam(1.5 + 0.06 * pulse(t), 90, 6)} rot={rock}>
        {lights()}
        {circle((i) => (i % 2 ? "point" : "stand"), "shock", sq)}
        <Who t={t} name={hero(t, "hide", "shock")} x={90} y={FEET + 2} b={0} />
        <Spr name="sweat" x={98} y={FEET - 40 + ((t * 20) % 6)} anchor="center" />
      </Stage>
    ) : (
      <Stage bg={o.bg} zoom={3.0 + 0.4 * ramp(t, k[1], crowdT) + 0.12 * pulse(t, 7)} cx={90} cy={FEET - 26} shakeX={Math.sin(t * 47) * 0.35} rot={Math.sin(t * 9) * 1.2}>
        {lights()}
        <Who t={t} name={hero(t, "hide", "shock")} x={90 + Math.round(Math.sin(t * 31))} y={FEET + 2} b={2} />
        <Spr name="sweat" x={99} y={FEET - 38 + ((t * 24) % 8)} anchor="center" />
      </Stage>
    );
  }
  // 2: everybody's watching you
  if (t < k[3]) {
    const p = ramp(t, k[2], k[3]);
    return (
      <Stage bg={o.bg} {...cam(1.45 + 0.5 * easeIn(p), 90, 6 + 10 * p)}>
        {lights(0.18)}
        {circle((i) => (i < 4 ? "chair" : "sit"), "shock")}
        {mates.map((i) => <Spr key={i} name={blinking(t, i) ? "eye_shut" : "eye_open"} x={MX[i]} y={(i < 4 ? FEET - 12 : FEET + 2) - 50 - Math.round(hop(t) * 2)} anchor="center" />)}
        <Spr name={teacher(t, "stand", "flat")} x={160} y={FEET - 14} flip />
        <Spr name={blinking(t, 4) ? "eye_shut" : "eye_open"} x={160} y={FEET - 72} anchor="center" />
        <Who t={t} name={hero(t, "stand", "shock")} x={90} y={FEET + 2} b={0} />
      </Stage>
    );
  }
  // 3: nobody knows what you're supposed to do / you're getting notes for getting notes
  if (t < k[4]) {
    if (third) {
      const nn = beatsIn(k[3], k[4]);
      return (
        <Stage bg={o.bg} {...cam(1.9, 90, 8)} rot={rock}>
          {lights()}
          <Who t={t} name={teacher(t, "point", "shock")} x={140} y={FEET} flip />
          <Who t={t} name={hero(t, "slump", "shock")} x={84} y={FEET + 2} b={0} />
          {nn.map((b, j) => t >= b && <Spr key={j} name={["sticky_y", "sticky_p", "sticky_r"][j % 3]} x={70 + (j % 3) * 14 + rnd(j, 2) * 6} y={FEET - 48 + Math.floor(j / 3) * 9} anchor="center" rot={(rnd(j, 5) - 0.5) * 30} scale={easeOut(ramp(t, b, b + 0.1))} />)}
        </Stage>
      );
    }
    return (
      <Stage bg={o.bg} {...cam(1.4 + 0.05 * pulse(t), 90, 6)} rot={rock}>
        {lights()}
        {circle(() => "shrug", "flat")}
        <Who t={t} name={teacher(t, "shrug", "shock")} x={160} y={FEET - 14} flip />
        <Who t={t} name={hero(t, "shrug", "flat")} x={90} y={FEET + 2} />
        {Array.from({ length: 14 }, (_, i) => {
          const dt = t - k[3] - i * 0.09;
          if (dt < 0) return null;
          return <Spr key={i} name="qmark" x={10 + rnd(i, 4) * 160} y={-10 + dt * 70 + rnd(i, 6) * 30} anchor="center" rot={Math.sin(dt * 5 + i) * 20} />;
        })}
      </Stage>
    );
  }
  // 4: again, again, again, again: the take restarts
  if (t < k[5]) {
    const ag = wordsT(o.base + 4, /again/i).slice(0, 4);
    let j = 0;
    for (let i = 0; i < ag.length; i++) if (t >= ag[i] - 0.08) j = i;
    const lt = t - (ag[j] - 0.08);
    const xs = [66, 112, 78, 104];
    const z = [1.8, 2.5, 1.6, 2.2][j];
    return (
      <Stage bg={o.bg} {...cam(z + 0.1 * Math.exp(-lt * 8), xs[j], 6)} rot={[-2, 2, -1.5, 2.5][j]}>
        {lights(0.2)}
        {circle((i) => (i < 4 ? "chair" : "sit"), "flat")}
        <Who t={t} name={hero(t, lt < 0.2 ? "jump" : ["stand", "point", "armsup", "shrug"][j], "grin")} x={xs[j]} y={FEET + 2} />
        <Spr name="clapper" x={xs[j]} y={FEET - 56 + (lt < 0.12 ? -4 : 0)} anchor="center" rot={lt < 0.12 ? -15 : 0} />
      </Stage>
    );
  }
  // 5: find yourself and lose yourself again / when exactly does the lesson end?
  if (t < k[6]) {
    if (third) {
      const spin = (t - k[5]) * 2400;
      return (
        <Stage bg={o.bg} zoom={3.4} cx={70} cy={44} rot={Math.sin(t * 3) * 3}>
          <WallClock t={t} spin={spin} />
          <Glow x={70} y={40} r={20} o={0.5} color="255,110,100" />
        </Stage>
      );
    }
    const p = ramp(t, k[5], k[5] + 1.4);
    const lose = wordT(o.base + 5, /lose/i);
    const q = ramp(t, lose, lose + 0.8);
    return (
      <Stage bg={o.bg} {...cam(1.55, 90, 6)} rot={Math.sin(t * 2) * 2}>
        {lights()}
        {[-2, -1, 1, 2].map((d, i) => <Spr key={i} name={hero(t, dance(t, ["jump", "armsup"], i), "grin", { sing: false })} x={90 + d * 24 * p + d * 30 * q} y={FEET + 2 - Math.round(hop(t) * 3)} opacity={(0.75 - 0.2 * Math.abs(d)) * (1 - q)} />)}
        <Who t={t} name={hero(t, q > 0 ? "shrug" : "armsup", q > 0 ? "flat" : "grin")} x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // 6: via, via negativa
  if (t < k[7]) {
    const spin = (t - k[6]) * 20;
    return (
      <Stage bg={o.bg} {...cam(2.0 + 0.15 * pulse(t, 6), 90, 10)} rot={Math.sin(spin * 0.2) * 6}>
        {lights(0.35)}
        <Glow x={90} y={FEET - 25} r={45} o={0.4 + 0.3 * pulse(t, 6)} color={red ? "255,110,100" : "255,220,160"} />
        <Who t={t} name={hero(t, dance(t, ["armsup", "jump"]), "grin")} x={90} y={FEET + 2} b={5} />
        {third && <Spr name="mask_smile" x={90} y={FEET - 33} anchor="center" />}
      </Stage>
    );
  }
  // 7: another layer coming off / is there anything left to take off?
  if (third) {
    const p = easeInOut(ramp(t, k[7], MASK_OFF + 0.6));
    const mp = ramp(t, MASK_OFF, MASK_OFF + 1.1);
    return (
      <Stage bg="bg_stage_red" zoom={1.6 + 1.9 * p} cx={90} cy={FEET - 30}>
        <Spr name="spotcone" x={90} y={FEET + 3} opacity={0.3} />
        <Glow x={90} y={FEET - 20} r={40} o={0.4} color="255,200,180" />
        <Spr name={hero(t, "stand", t >= MASK_OFF ? "flat" : "smile", { sing: false })} x={90} y={FEET + 2} />
        {t < MASK_OFF && <Spr name="mask_smile" x={90} y={FEET - 33} anchor="center" />}
        {t >= MASK_OFF && mp < 1 && <Spr name="mask_smile" x={90 + mp * 10} y={FEET - 33 + mp * mp * 40} anchor="center" rot={mp * 120} />}
      </Stage>
    );
  }
  const fly = ramp(t, o.layerT, o.layerT + 1.4);
  return (
    <Stage bg={o.bg} {...cam(1.5 + 0.08 * pulse(t, 6), 90, 6)} rot={rock}>
      {lights(0.32)}
      {circle((i) => dance(t, ["jump", "armsup"], i), "sing")}
      <Who t={t} name={hero(t, t < o.layerT ? "stand" : dance(t, ["armsup", "jump"]), "grin")} x={90} y={FEET + 2} b={5} />
      {t >= o.layerT && fly < 1 && <Spr name={o.item} x={90 + fly * 40} y={FEET - 20 - fly * 120} rot={fly * 540} anchor="center" />}
      <Burst t={t} t0={o.layerT} x={90} y={FEET - 22} n={22} spread={70} life={0.9} />
      <Confetti t={t} t0={o.layerT} t1={o.layerT + 2.5} />
    </Stage>
  );
}
function ChorusOver({ t, o }: { t: number; o: ChorusOpts }) {
  const k = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => S(o.base + i));
  const third = o.base === 78;
  const out: React.ReactNode[] = [];
  if (t < k[0] + 1.6) out.push(<Collage key="n" text={third ? "NINE AM\nAGAIN" : "NINE AM!"} y={430} size={130} t={t} t0={k[0] - 0.05} seed={o.base} opacity={1 - ramp(t, k[0] + 1.3, k[0] + 1.6)} stagger={0.03} />);
  if (third && between(t, k[1], k[2])) out.push(<Collage key="$" text="$ $ $" y={460} size={150} t={t} t0={k[1]} seed={40} scale={1 + 0.1 * pulse(t, 8)} />);
  if (third && between(t, k[3], k[4])) {
    const notes = ["more notes", "take the note", "less 'acting'", "see note"];
    beatsIn(k[3], k[4]).slice(0, 4).forEach((b, j) => t >= b && out.push(<Sticky key={`s${j}`} text={notes[j]} x={[300, 760, 330, 740][j]} y={[420, 470, 640, 690][j]} w={400} rot={[-6, 5, 4, -5][j]} color={["#f2d77a", "#e8a3a6", "#9fc4d8", "#f2d77a"][j]} k={easeOut(ramp(t, b, b + 0.1))} size={56} />));
  }
  if (between(t, k[2], k[3])) {
    for (let i = 0; i < 10; i++) {
      const b = k[2] + i * 0.14;
      if (t < b) continue;
      out.push(<Spr key={`e${i}`} name={blinking(t, i) ? "eye_shut" : "eye_open"} x={120 + rnd(i, 3) * 840} y={430 + rnd(i, 8) * 600} anchor="center" scale={7 * easeOut(ramp(t, b, b + 0.12))} />);
    }
  }
  if (between(t, k[4], k[5])) {
    const ag = wordsT(o.base + 4, /again/i).slice(0, 4);
    let j = 0;
    for (let i = 0; i < ag.length; i++) if (t >= ag[i] - 0.08) j = i;
    out.push(<Collage key={`take${j}`} text={`TAKE ${o.takes + j}`} y={440} size={120} t={t} t0={ag[j] - 0.08} seed={o.base + j * 3} stagger={0.015} />);
    out.push(<Flash key="f" amount={Math.exp(-(t - (ag[j] - 0.08)) * 14) * 0.6} />);
  }
  if (third && between(t, k[5], k[6])) out.push(<PText key="end" x={540} y={460} size={70} font={SCRAWL} weight={700} color={PAPER} w={900}>when does it end?</PText>);
  if (between(t, k[6], k[7])) {
    const vw = LINES[o.base + 6].words.map((w) => w.t);
    const neg = t >= (vw[2] ?? k[6] + 0.6) - 0.05;
    out.push(<Collage key="via" text={neg ? "VIA VIA\nNEGATIVA" : t >= (vw[1] ?? 0) - 0.05 ? "VIA VIA" : "VIA"} y={420} size={120} t={t} t0={k[6] - 0.05} seed={o.base + 60} stagger={0.02} scale={1 + 0.06 * pulse(t, 8)} />);
  }
  if (!third && t >= o.layerT && t < o.layerT + 1.8) out.push(<Collage key="l" text="-1 LAYER" y={470} size={120} t={t} t0={o.layerT} seed={o.base + 70} opacity={1 - ramp(t, o.layerT + 1.4, o.layerT + 1.8)} />);
  if (third && t >= MASK_OFF + 0.4) out.push(<PText key="none" x={540} y={470} size={64} font={SCRAWL} weight={700} color={PAPER} w={900} opacity={ramp(t, MASK_OFF + 0.4, MASK_OFF + 0.8)}>{"(nothing left to take off)"}</PText>);
  out.push(<Flash key="db" amount={pulse(t, 10, DOWNBEATS) * 0.1} color={o.red ? "#ff8070" : "#fff0d0"} />);
  return <>{out}</>;
}

// ------------------------------------------------------------------ 48.8 – 79.6: verse 2, the exercises
function Exercises({ t }: { t: number }) {
  const audience = (face = "flat", grey = false) => [0, 1, 2, 3, 4].map((i) => <Spr key={i} name={mate(i, t, "chair", face)} x={22 + i * 22 + (i > 2 ? 22 : 0)} y={FEET - 12} filter={grey ? "grayscale(0.8)" : undefined} />);
  if (t < S(24)) {
    return (
      <Stage bg="bg_studio_day" {...cam(1.5, 90, 6)}>
        <Beam x={95} y={64} w={24} h={170} o={0.25} />
        {audience("smile")}
        <Who t={t} name={hero(t, dance(t, ["armsup", "jump"]), "grin")} x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // five seconds to make somebody laugh
  if (t < S(25)) {
    return (
      <Stage bg="bg_studio_day" {...cam(1.6 + 0.08 * pulse(t), 90, 6)} rot={(beatIndex(t) % 2 ? 2 : -2) * pulse(t, 5)}>
        <Beam x={95} y={64} w={24} h={170} o={0.25} />
        {audience("flat")}
        <Who t={t} name={hero(t, dance(t, ["jump", "shrug", "point", "armsup"]), "grin")} x={90} y={FEET + 2} b={6} />
        {sinceBeat(t) < 0.25 && <PText x={66 + (beatIndex(t) % 3) * 24} y={FEET - 70} size={8} font={HAND} weight={400}>ha?</PText>}
      </Stage>
    );
  }
  // a lifetime to prepare: the pages fly
  if (t < S(26)) {
    return (
      <Stage bg="bg_studio_afternoon" {...cam(1.6, 90, 6)}>
        <Beam x={95} y={64} w={24} h={170} o={0.3} />
        <Spr name={hero(t, "sit", "tired")} x={90} y={FEET + 2} />
        {Array.from({ length: 18 }, (_, i) => {
          const dt = t - S(25) - i * 0.09;
          if (dt < 0) return null;
          return <Spr key={i} name="note" x={90 + (rnd(i) - 0.5) * 30 + dt * (rnd(i, 2) - 0.5) * 160} y={FEET - 40 - dt * 70 + dt * dt * 30} anchor="center" rot={dt * 400} />;
        })}
      </Stage>
    );
  }
  // a room of silent faces: the hum of the lights, a cricket
  if (t < S(27)) {
    const flick = Math.floor(t * 9) % 7 === 0 ? 0.2 : 0;
    return (
      <Stage bg="bg_studio_day" zoom={2.3} cx={48 + (t - S(26)) * 26} cy={FEET - 26} filter="saturate(0.6)">
        {audience("flat", true)}
        <Spr name="cricket" x={70 + Math.sin(t * 3) * 6} y={FEET + 4} />
        {Math.floor(t * 3) % 2 === 0 && <PText x={70} y={FEET - 6} size={5} font={HAND} weight={400} color="#cfe0b0">chirp</PText>}
        <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 320, background: "#000", opacity: flick }} />
      </Stage>
    );
  }
  // an unforgiving stare: the teacher's glasses
  if (t < S(28)) {
    const g = clamp(1 - Math.abs(t - (S(27) + 0.9)) * 4);
    return (
      <Stage bg="bg_studio_day" zoom={4.6} cx={150} cy={FEET - 30}>
        <Spr name={teacher(t, "chair", "flat")} x={152} y={FEET - 10} flip />
        <Glow x={148} y={FEET - 42} r={10} o={g} color="255,255,255" />
        <Spr name="spark" x={148} y={FEET - 42} anchor="center" scale={0.5 + g} opacity={g} />
      </Stage>
    );
  }
  // too clever, too calculated, too desperate, too comfortable, too uncomfortable
  if (t < S(32)) {
    const kk = t < S(29) ? 0 : t < S(30) ? 1 : t < S(31) ? 2 : 3;
    const pose = ["point", "jump", "armsup", "slump"][kk];
    const face = (["side", "grin", "grin", "sad"] as Face[])[kk];
    const prop = ["calculator", "sweat", "trophy", "trophy"][kk];
    return (
      <Stage bg="bg_studio_day" {...cam(1.6 + 0.06 * pulse(t), [70, 110, 80, 100][kk], 6)} rot={[-2, 2, -1, 1][kk]}>
        <Beam x={95} y={64} w={24} h={170} o={0.22} />
        {audience("flat")}
        <Spr name={teacher(t, "chair", "flat")} x={152} y={FEET - 10} flip />
        <Who t={t} name={hero(t, pose, face)} x={90} y={FEET + 2} b={kk === 3 ? 0 : 4} />
        <Spr name={prop} x={106} y={kk === 3 ? FEET + 2 : FEET - 22} anchor="center" rot={kk === 3 ? 90 : 0} />
      </Stage>
    );
  }
  // smaller; bigger
  if (t < S(34)) {
    const big = t >= S(33);
    const sc = big ? 1 + 1.3 * backOut(ramp(t, S(33), S(33) + 0.3)) : 1 - 0.55 * easeOut(ramp(t, S(32), S(32) + 0.6));
    return (
      <Stage bg="bg_studio_day" {...cam(big ? 1.05 : 1.6, 90, big ? 12 : 6)} shakeY={big && t < S(33) + 0.4 ? Math.sin(t * 70) : 0}>
        <Beam x={95} y={64} w={24} h={170} o={0.22} />
        {audience(big ? "shock" : "flat")}
        <Who t={t} name={hero(t, big ? "armsup" : "shrug", big ? "grin" : "flat")} x={90} y={FEET + 4} scale={sc} b={big ? 2 : 0} />
      </Stage>
    );
  }
  // stop performing: a freeze
  if (t < S(35)) {
    return (
      <Stage bg="bg_studio_day" {...cam(1.6, 90, 6)} filter="grayscale(1) contrast(1.1)">
        {audience("flat")}
        <Spr name={hero(S(34), "stand", "flat", { sing: false })} x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // while performing for your degree: the diploma on a string
  if (t < S(36)) {
    const dx = 90 + Math.sin((t - S(35)) * 4) * 30;
    return (
      <Stage bg="bg_studio_afternoon" {...cam(1.5, 90, 6)}>
        <Beam x={95} y={64} w={24} h={170} o={0.3} />
        {audience("smile")}
        <div style={{ position: "absolute", left: Math.round(dx + 18), top: 0, width: 1, height: FEET - 34, background: INK }} />
        <Spr name="diploma" x={dx + 18} y={FEET - 30} anchor="center" rot={Math.sin(t * 6) * 8} />
        <Who t={t} name={hero(t, walkPose(t, 6), "grin")} x={dx} y={FEET + 2} flip={Math.cos((t - S(35)) * 4) < 0} b={0} />
      </Stage>
    );
  }
  // the very opposite: the whole room upside down
  if (t < S(37)) {
    return (
      <Stage bg="bg_studio_afternoon" zoom={1.5} cx={90} cy={170} rot={180 * easeInOut(ramp(t, S(36), S(36) + 0.35))}>
        <Beam x={95} y={64} w={24} h={170} o={0.3} />
        {audience("shock")}
        <Who t={t} name={hero(t, dance(t, ["armsup", "jump"]), "grin")} x={90} y={FEET + 2} b={5} />
      </Stage>
    );
  }
  // of everything you did before: rewind
  if (t < S(38)) {
    const back = (S(38) - t) * 6;
    return (
      <Stage bg="bg_studio_day" {...cam(1.5, 90, 6)} filter="sepia(0.4) saturate(1.3)">
        {audience("smile")}
        <Spr name={hero(t, ["armsup", "point", "slump", "jump", "shrug"][Math.floor(back) % 5], "grin")} x={90 + Math.sin(back) * 30} y={FEET + 2} flip />
      </Stage>
    );
  }
  // and somehow find yourself again, outside the classroom door
  if (t < S(39)) {
    const p = ramp(t, S(38), S(39));
    return (
      <Stage bg="bg_hall_day" {...cam(1.3 + 0.3 * p, 90, 4)}>
        <Glow x={90} y={110} r={50} o={0.35} color="255,250,220" />
        <Who t={t} name={hero(t, walkPose(t), "smile")} x={90} y={FEET + 2 - (1 - p) * 30} scale={0.55 + 0.45 * p} b={0} />
      </Stage>
    );
  }
  const hug = t >= wordT(39, /door/i) - 0.2;
  return (
    <Stage bg="bg_hall_day" {...cam(1.9, 104, 4)}>
      <Glow x={110} y={FEET - 26} r={40} o={hug ? 0.45 : 0.2} />
      <Spr name={`hero_${hug ? "armsup" : "stand"}_4s_${hug ? "grin" : blinking(t) ? "blink" : "smile"}`} x={124} y={FEET} flip />
      <Who t={t} name={hero(t, hug ? "armsup" : walkPose(t), "grin")} x={hug ? 104 : 84 + 20 * ramp(t, S(39), S(39) + 0.8)} y={FEET + 2} b={hug ? 3 : 0} />
      {hug && [0, 1, 2].map((j) => <Spr key={j} name="heart" x={108 + j * 7} y={FEET - 48 - (t - S(39)) * 14 - j * 4} anchor="center" opacity={1 - ramp(t, E(39) - 0.4, E(39) + 0.4)} />)}
    </Stage>
  );
}
function ExercisesOver({ t }: { t: number }) {
  const out: React.ReactNode[] = [];
  if (between(t, S(24), S(25))) {
    const n = Math.max(1, 5 - Math.floor((t - S(24)) / ((S(25) - S(24)) / 5)));
    const frac = ((t - S(24)) / ((S(25) - S(24)) / 5)) % 1;
    out.push(
      <div key="sw" style={{ position: "absolute", left: 540 - 170, top: 430, width: 340, height: 340, borderRadius: 170, background: `conic-gradient(#d9584e ${frac * 360}deg, #fbf0dc 0deg)`, border: `14px solid ${INK}`, boxSizing: "border-box", boxShadow: "14px 16px 0 rgba(43,27,41,0.35)", transform: `scale(${1 + 0.08 * Math.exp(-frac * 10)})` }}>
        <div style={{ position: "absolute", left: 125, top: -60, width: 60, height: 40, background: INK }} />
        <div style={{ position: "absolute", left: 0, top: 70, width: 312, textAlign: "center", fontFamily: PIX, fontSize: 170, color: INK, lineHeight: "170px" }}>{n}</div>
      </div>,
    );
  }
  if (between(t, S(26), S(27))) out.push(<PText key="s" x={540} y={470} size={54} font={HAND} weight={400} color={PAPER} w={900}>{"(…)"}</PText>);
  const stamps: [number, number, string, number][] = [
    [S(28), wordT(28, /calculated/i), "TOO CLEVER", -8], [wordT(28, /calculated/i), S(29), "TOO CALCULATED", 5], [S(29), S(30), "TOO DESPERATE", 6],
    [S(30), S(31), "TOO COMFY", -5], [S(31), S(32), "TOO SCARED", 7], [S(32), S(33), "SMALLER", -6], [S(33), S(34), "BIGGER!", 5], [S(34), S(35), "STOP ACTING", -4],
  ];
  stamps.forEach(([a, b, s, r], i) => out.push(<Stamp key={`st${i}`} t={t} t0={a} t1={b} text={s} rot={r} size={70} y={560} />));
  if (between(t, S(37), S(38))) {
    out.push(<div key="scan" style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "repeating-linear-gradient(0deg, rgba(43,27,41,0.2) 0 6px, rgba(0,0,0,0) 6px 18px)" }} />);
    out.push(<PText key="rw" x={540} y={460} size={96} font={PIX} color={PAPER} w={900}>{"◀◀ rewind"}</PText>);
  }
  return <>{out}</>;
}

// ------------------------------------------------------------------ 95.6 – 126.3: verse 3, the ensemble in golden afternoon light
function Ensemble({ t }: { t: number }) {
  const lights = <><Beam x={95} y={64} w={26} h={180} o={0.32} color="255,214,160" /><Beam x={133} y={64} w={26} h={180} o={0.32} color="255,214,160" /></>;
  const ring = (pose: string, face = "smile", xs = [40, 66, 114, 140]) => [0, 1, 2, 3].map((i) => <Who key={i} t={t} name={mate(i, t, pose, face)} x={xs[i]} y={FEET - 6} flip={xs[i] > 90} />);
  if (t < S(48)) {
    return <Stage bg="bg_studio_afternoon" {...cam(1.5, 90, 6)}>{lights}{ring("armsup", "sing")}<Who t={t} name={hero(t, "armsup", "grin")} x={90} y={FEET + 2} /></Stage>;
  }
  // fall without resistance: a slow trust fall into their arms
  if (t < S(49)) {
    const k = easeInOut(ramp(t, S(48) + 0.3, S(48) + 1.6));
    return (
      <Stage bg="bg_studio_afternoon" {...cam(1.8, 84, 6)}>
        {lights}
        {[0, 1].map((i) => <Spr key={i} name={mate(i, t, "armsup", "smile")} x={[56, 70][i]} y={FEET - 4} />)}
        <Spr name={hero(t, "stand", k > 0.9 ? "smile" : "flat")} x={92 - 10 * k} y={FEET + 2 - 2 * k} rot={-52 * k} />
      </Stage>
    );
  }
  // take a blow
  if (t < S(50)) {
    const hit = t >= S(49) + 0.35;
    return (
      <Stage bg="bg_studio_afternoon" {...cam(2.1, 94, 6)} shakeX={hit && t < S(49) + 0.7 ? Math.sin(t * 80) * 1.4 : 0}>
        {lights}
        <Spr name={mate(2, t, hit ? "shrug" : "point", "shock")} x={110} y={FEET - 4} flip />
        <Spr name={hero(t, "slump", hit ? "shock" : "flat")} x={86} y={FEET + 2} rot={hit && t < S(49) + 0.7 ? Math.sin((t - S(49)) * 40) * 12 : 0} />
        {hit && t < S(49) + 0.8 && <Spr name="pow" x={96} y={FEET - 30} anchor="center" scale={1.4} />}
      </Stage>
    );
  }
  // make an offer, and immediately let it go
  if (t < S(52)) {
    const go = ramp(t, S(51), S(52));
    return (
      <Stage bg="bg_studio_afternoon" {...cam(1.7 - 0.4 * go, 90, 6 + go * 20)}>
        {lights}
        {ring("stand", "smile")}
        <Who t={t} name={hero(t, go > 0 ? "shrug" : "point", go > 0 ? "smile" : "grin")} x={84} y={FEET + 2} />
        <Spr name="balloon" x={100 + go * 30} y={FEET - 18 - easeIn(go) * 160} />
        {go > 0 && <Glow x={100 + go * 30} y={FEET - 30 - easeIn(go) * 160} r={14} o={0.4} />}
      </Stage>
    );
  }
  // trust our partners: the mirror exercise
  if (t < S(53)) {
    const pose = dance(t, ["armsup", "point", "shrug", "jump"]);
    return (
      <Stage bg="bg_studio_afternoon" {...cam(2.0, 90, 6)}>
        {lights}
        <Who t={t} name={hero(t, pose, "smile")} x={76} y={FEET + 2} />
        <Who t={t} name={mate(2, t, pose === "jump" ? "jump" : pose, "smile")} x={104} y={FEET} flip />
        <div style={{ position: "absolute", left: 90, top: FEET - 50, width: 1, height: 50, background: "rgba(251,240,220,0.5)" }} />
      </Stage>
    );
  }
  // share the space: everyone moves together, swirling
  if (t < S(54)) {
    const a = (t - S(53)) * 2.4;
    return (
      <Stage bg="bg_studio_afternoon" {...cam(1.45, 90, 6)}>
        {lights}
        {[0, 1, 2, 3, 4].map((i) => {
          const ang = a + (i * Math.PI * 2) / 5;
          return <Who key={i} t={t} name={i === 4 ? hero(t, walkPose(t), "grin") : mate(i, t, walkPose(t + i), "sing")} x={90 + Math.cos(ang) * 44} y={FEET - 2 + Math.sin(ang) * 8} flip={Math.sin(ang) > 0} b={0} />;
        })}
      </Stage>
    );
  }
  // keep on smiling with exhaustion on our face
  if (t < S(56)) {
    const tired = t >= S(55);
    return (
      <Stage bg="bg_studio_afternoon" zoom={4.6 + 0.6 * ramp(t, S(54), S(56))} cx={90} cy={FEET - 30}>
        {lights}
        <Spr name={hero(t, "stand", tired ? (Math.floor(t * 2.2) % 3 === 0 ? "tired" : "grin") : "grin", { sing: false })} x={90} y={FEET + 2} />
        {tired && <Spr name="sweat" x={97} y={FEET - 38 + ((t * 10) % 4)} anchor="center" />}
      </Stage>
    );
  }
  // recognise a moment; make something out of air
  if (t < S(58)) {
    const made = t >= S(57) + 0.6;
    const slow = t < S(57);
    return (
      <Stage bg="bg_studio_afternoon" {...cam(1.9, 90, 6)} filter={slow ? "saturate(1.2)" : undefined}>
        {lights}
        <Who t={t} name={hero(t, slow ? "stand" : "shrug", slow ? "shock" : "grin")} x={84} y={FEET + 2} b={slow ? 0 : 3} />
        {slow && <Spr name="spark" x={90 + Math.sin(t * 2) * 14} y={FEET - 60} anchor="center" />}
        {slow && <Glow x={90 + Math.sin(t * 2) * 14} y={FEET - 60} r={16} o={0.6} />}
        {made && <Spr name="box" x={100} y={FEET - 14} anchor="center" />}
        <Burst t={t} t0={S(57) + 0.6} x={100} y={FEET - 14} n={16} spread={40} life={0.7} />
      </Stage>
    );
  }
  // bear the silence when nobody seemed to care
  if (t < S(60)) {
    return (
      <Stage bg="bg_studio_afternoon" {...cam(1.15, 90, 0)} filter="saturate(0.75)">
        <Beam x={95} y={64} w={26} h={180} o={0.18} />
        {[0, 1, 2, 3].map((i) => <Spr key={i} name={mate(i, t, "sit", "tired")} x={[30, 52, 128, 150][i]} y={FEET - 4} />)}
        {[0, 1].map((j) => <Spr key={j} name="zzz" x={[40, 140][j] + Math.sin(t * 2 + j) * 2} y={FEET - 40 - ((t * 8 + j * 5) % 10)} anchor="center" />)}
        <Spr name="tumbleweed" x={-10 + (t - S(58)) * 55} y={FEET + 4 - Math.abs(Math.sin(t * 7)) * 5} rot={(t - S(58)) * 400} />
        <Spr name="spotcone" x={90} y={FEET + 3} opacity={0.18} />
        <Spr name={hero(t, t < S(59) ? "armsup" : "slump", t < S(59) ? "grin" : "flat")} x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // between the joy and the despair: the masks swing like a pendulum
  if (t < S(62)) {
    const sw = Math.sin((t - S(60)) * 3.3) * 34;
    const sad = sw < 0;
    return (
      <Stage bg="bg_studio_afternoon" {...cam(1.55, 90, 14)}>
        {lights}
        <div style={{ position: "absolute", left: 90, top: 112, width: 1, height: 32, background: INK, transform: `rotate(${sw}deg)`, transformOrigin: "50% 0" }} />
        <Spr name={sad ? "mask_tragedy" : "mask_comedy"} x={90 - Math.sin((sw * Math.PI) / 180) * 32} y={112 + Math.cos((sw * Math.PI) / 180) * 32} anchor="center" scale={1.4} />
        <Who t={t} name={hero(t, sad ? "slump" : "armsup", sad ? "sad" : "grin")} x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // we learned to call it vulnerability when we were standing in our underwear
  const p = easeInOut(ramp(t, S(62), S(63)));
  return (
    <Stage bg="bg_stage_ghost" {...cam(1.5 + 0.4 * p, 90, 6)}>
      <Spr name="spotcone" x={90} y={FEET + 3} opacity={0.3} />
      <Glow x={90} y={FEET - 24} r={40} o={0.45} />
      {[0, 1, 2, 3].map((i) => <Spr key={i} name={mate(i, t, "stand", t >= BLACKS_OFF ? "shock" : "flat")} x={[24, 46, 134, 156][i]} y={FEET - 6} opacity={0.6} />)}
      <Spr name={hero(t, t < BLACKS_OFF ? "stand" : "hide", t < BLACKS_OFF ? "flat" : "shock")} x={90} y={FEET + 2} />
      {t >= BLACKS_OFF && t < BLACKS_OFF + 1.8 && <Spr name="blacks" x={90 + (t - BLACKS_OFF) * 30} y={FEET - 20 - (t - BLACKS_OFF) * 80} rot={(t - BLACKS_OFF) * 300} anchor="center" />}
      <Burst t={t} t0={BLACKS_OFF} x={90} y={FEET - 20} n={18} spread={60} life={0.8} colors={["#e8a3a6", "#d9584e", "#fbf0dc"]} />
    </Stage>
  );
}
function EnsembleOver({ t }: { t: number }) {
  return (
    <>
      {between(t, S(58), S(60)) && <PText x={540} y={470} size={56} font={HAND} weight={400} color={PAPER} w={900} opacity={0.85}>{"(…silence…)"}</PText>}
      {t >= BLACKS_OFF && t < BLACKS_OFF + 1.6 && <Collage text="-1 LAYER" y={470} size={120} t={t} t0={BLACKS_OFF} seed={63} opacity={1 - ramp(t, BLACKS_OFF + 1.2, BLACKS_OFF + 1.6)} />}
    </>
  );
}

// ------------------------------------------------------------------ 126.3 – 141.4: the bridge: notes on notes, until they bury you
const NOTE_POS: [number, number, number, string][] = [
  [300, 400, -6, "#f2d77a"], [740, 430, 5, "#e8a3a6"], [320, 600, 4, "#9fc4d8"], [740, 640, -5, "#f2d77a"], [290, 800, -3, "#e8a3a6"], [740, 830, 6, "#f2d77a"],
  [540, 500, -2, "#cfe0b0"], [300, 1000, 5, "#f2d77a"], [740, 1010, -4, "#e8a3a6"], [540, 720, 3, "#9fc4d8"], [290, 1200, -5, "#cfe0b0"], [740, 1220, 4, "#f2d77a"],
  [540, 1080, -3, "#e8a3a6"], [540, 880, 2, "#f2d77a"],
];
function Bridge({ t }: { t: number }) {
  const br = LINES.filter((l) => l.section === "BR");
  const line = br.filter((l) => l.start - 0.1 <= t).length;
  const poses = ["armsup", "shrug", "jump", "slump", "point", "shrug", "armsup", "point", "jump", "shrug", "point", "armsup", "jump", "slump"];
  return (
    <Stage bg="bg_stage_red" zoom={1.7 + 0.1 * pulse(t, 8)} cx={90} cy={FEET - 30} shakeX={sinceBeat(t) < 0.07 ? (beatIndex(t) % 2 ? 1 : -1) : 0} rot={(beatIndex(t) % 2 ? 1 : -1) * 2 * pulse(t, 6)}>
      <Spr name="spotcone" x={84} y={FEET + 3} opacity={0.22} />
      <Glow x={84} y={FEET - 20} r={40} o={0.3 + 0.3 * pulse(t, 6)} color="255,120,110" />
      <Who t={t} name={teacher(t, line % 2 ? "point" : "shrug", "shock")} x={134} y={FEET} flip />
      <Who t={t} name={hero(t, poses[Math.max(0, line - 1) % poses.length], line % 3 === 0 ? "shock" : "flat", { sing: false })} x={80} y={FEET + 2} b={5} />
    </Stage>
  );
}
function BridgeOver({ t }: { t: number }) {
  const br = LINES.filter((l) => l.section === "BR");
  const blow = ramp(t, S(78) - 0.25, S(78) + 0.4);
  return (
    <>
      {br.map((l, k) => {
        if (t < l.start - 0.08) return null;
        const [x, y, r, col] = NOTE_POS[k % NOTE_POS.length];
        const kk = easeOut(ramp(t, l.start - 0.08, l.start + 0.06));
        return (
          <div key={k} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${blow * (x - 540) * 3}px, ${-blow * 900 - blow * k * 40}px) rotate(${blow * (k % 2 ? 40 : -40)}deg)` }}>
            <Sticky text={l.text.toLowerCase()} x={x} y={y} w={400} rot={r} color={col} size={l.text.length > 22 ? 50 : 64} k={kk} />
          </div>
        );
      })}
      <Flash amount={pulse(t, 12) * 0.12} color="#ff7a6a" />
    </>
  );
}

// ------------------------------------------------------------------ 156.4 – 188.2: verse 4, the hallway at night
function Tired({ t }: { t: number }) {
  const high = t >= 170.9;
  const line = LINES.filter((l, i) => i >= 86 && i <= 101 && l.start - 0.1 <= t).length;
  const close = false;
  const z = 1.6 + 0.5 * ramp(t, S(86), 188) + (high ? 0.05 * pulse(t) : 0);
  const flick = (Math.floor(t * 13) % 11 === 0 || (high && sinceBeat(t) < 0.06)) ? 0 : 1;
  const standing = t >= S(90);
  const pose = standing ? "slump" : "sit";
  const face: Face = between(t, S(98), S(99)) ? "smile" : "tired";
  const doorsSwap = t > S(95) ? Math.floor((t - S(95)) / 0.455) % 2 : 0;
  return (
    <Stage bg="bg_hall_night" {...cam(z, close ? 96 : 90, close ? 4 : 2)}>
      <Glow x={90} y={78} r={30} o={0.35 * flick} color="184,200,255" />
      <Glow x={86} y={FEET - 10} r={36} o={0.22 * flick} color="184,200,255" />
      {between(t, S(86), S(88)) && [0, 1, 2].map((k) => {
        const dt = (t - S(86) - k * 0.8) % 2.4;
        if (t - S(86) - k * 0.8 < 0) return null;
        return <Spr key={k} name="zzz" x={96 + dt * 8} y={FEET - 36 - dt * 14} anchor="center" opacity={t > S(87) + 0.6 ? 1 - ramp(t, S(87) + 0.6, S(88)) : 1 - dt / 2.4} />;
      })}
      {between(t, S(88), S(89)) && <><Spr name="spark" x={104 + Math.sin(t * 3) * 3} y={FEET - 40} anchor="center" /><Glow x={104} y={FEET - 40} r={14} o={0.6} /></>}
      {between(t, S(89), S(90)) && <><Spr name="tophat" x={104} y={FEET - 30} anchor="center" /><Spr name="rabbit" x={104} y={FEET - 34 - easeOut(ramp(t, S(89), S(89) + 0.4)) * 6} /></>}
      {between(t, S(91), S(92)) && <Spr name="calculator" x={106} y={FEET - 34} anchor="center" rot={Math.sin(t * 10) * 6} />}
      {between(t, S(92), S(94)) && <>
        <Spr name="gear" x={54} y={176} anchor="center" rot={t * 200} />
        <Spr name="gear" x={63} y={170} anchor="center" rot={-t * 200} />
        {[0, 1, 2, 3].map((k) => <Spr key={k} name="freebox" x={((t - S(92)) * 30 + k * 30) % 120 + 50} y={188} anchor="center" />)}
        <div style={{ position: "absolute", left: 40, top: 192, width: 120, height: 2, background: INK }} />
        <PText x={110} y={198} size={7} font={HAND} weight={400} color="#cfe0b0" w={60}>freedom™</PText>
      </>}
      {between(t, S(94), S(96)) && [0, 1].map((k) => {
        const lab = (k + doorsSwap) % 2 ? "compliance" : "courage";
        const x = k ? 116 : 64;
        return (
          <React.Fragment key={k}>
            <div style={{ position: "absolute", left: x - 12, top: 150, width: 24, height: 38, background: "#6a4a4e", border: `1px solid ${INK}` }} />
            <Glow x={x} y={170} r={18} o={0.3} color="255,214,150" />
            <PText x={x} y={190} size={6.5} font={HAND} weight={400} color={PAPER} w={40}>{lab}</PText>
          </React.Fragment>
        );
      })}
      {between(t, S(96), S(97)) && <Spr name="metronome" x={110} y={FEET - 40} anchor="center" rot={Math.sin(((t - S(96)) * Math.PI * 131.87) / 60) * 25} />}
      {between(t, S(97), S(98)) && <PText x={110} y={FEET - 34} size={12} font={HAND} weight={400} color="#b8c8ff">shhh</PText>}
      {between(t, S(98), S(100)) && (() => {
        const sq = ramp(t, S(99), S(99) + 1.2);
        return <PText x={108} y={FEET - 40} size={14 * (1 - 0.7 * sq)} color="#e2b55e" font={PIX} opacity={t > S(99) + 1.6 ? 0 : 1} w={80}>HA</PText>;
      })()}
      {between(t, S(99), S(99) + 1.6) && [-1, 1].map((d) => <Spr key={d} name="hand_red" x={108 + d * (14 - 8 * ramp(t, S(99), S(99) + 1.2))} y={FEET - 30} anchor="center" flip={d > 0} />)}
      <Burst t={t} t0={S(99) + 1.3} x={108} y={FEET - 30} n={14} spread={40} life={0.6} />
      {t >= S(100) && <div style={{ position: "absolute", left: 128, top: 0, width: 18, height: Math.round(10 + 110 * easeOut(ramp(t, S(100), S(101)))), background: PAPER, border: `1px solid ${INK}`, overflow: "hidden" }}>
        {Array.from({ length: 16 }, (_, k) => <div key={k} style={{ position: "absolute", left: 3, top: 4 + k * 7, width: 4 + ((k * 5) % 9), height: 1, background: "#a59a9e" }} />)}
      </div>}
      <Spr name={hero(t, pose, face, { sing: true })} x={86} y={FEET + 4} />
    </Stage>
  );
}
function TiredOver({ t }: { t: number }) {
  return <Stamp t={t} t0={S(101)} t1={188.1} text={"PREREQUISITE ✓"} size={70} y={600} rot={-6} />;
}

// ------------------------------------------------------------------ 188.2 – 205.6: the instrumental: the dream corridor
const MEMORIES = ["stopwatch", "trophy", "diploma", "eye_open", "sticky_y", "receipt", "clapper", "calculator", "metronome", "mask_comedy", "balloon", "coin", "rabbit", "heart"];
function Dream({ t }: { t: number }) {
  if (t < 189.34) {
    return (
      <Stage bg="bg_hall_night" {...cam(1.8, 90, 4)}>
        <Glow x={90} y={120} r={30} o={0.8 * ramp(t, 188.4, 189.3)} color="255,240,220" />
        <Spr name={hero(t, t < 188.8 ? "sit" : "stand", "shock", { sing: false })} x={86} y={FEET + 4} />
      </Stage>
    );
  }
  // rushing down the corridor: each bar the camera dives toward the vanishing point, and loops
  const bar = 60 / 131.87 * 4;
  const ph = ((t - 189.34) % bar) / bar;
  const z = 1.0 + 0.9 * easeIn(ph);
  const ghosts = [4, 3, 2, 1];
  const merge = ramp(t, 199.5, 201.5);
  const white = ramp(t, 202.2, 205.5);
  const bi = beatIndex(t);
  return (
    <>
      <Stage bg="bg_hall_dream" zoom={z} cx={90} cy={140}>
        <Glow x={90} y={140} r={40 + 20 * pulse(t, 4)} o={0.8} color="255,250,235" />
        {beatsIn(t - 1.2, t + 0.01).map((b, j) => {
          const dt = t - b;
          const i = beatIndex(b);
          const side = i % 2 ? 1 : -1;
          return <Spr key={`m${i}`} name={MEMORIES[i % MEMORIES.length]} x={90 + side * (12 + dt * 70)} y={140 - 10 + Math.sin(i) * 20 + dt * 20} anchor="center" scale={0.4 + dt * 1.4} rot={dt * 120 * side} opacity={1 - ramp(dt, 0.8, 1.2)} />;
        })}
      </Stage>
      <Stage zoom={1.6} cx={90} cy={214 - 34 / 1.6 - 4}>
        {ghosts.map((o, i) => <Spr key={i} name={`hero_${walkPose(t + i * 0.11, t > 196 ? 8 : 4.4)}_${o}${o === 4 ? "s" : ""}_smile`} x={90 + (i - 1.5) * 26 * (1 - merge) + Math.sin(t * 2 + i) * 3} y={FEET + 2 - (i % 2) * 6 - Math.round(hop(t + i * 0.08) * 4)} opacity={0.42 * (1 - merge)} filter="sepia(0.3)" />)}
        <Spr name={hero(t, bi % 8 === 0 ? "armsup" : walkPose(t, t > 196 ? 8 : 4.4), "grin", { sing: false, o: 0 })} x={90} y={FEET + 2 - Math.round(hop(t) * 5)} sx={1 - 0.05 * hop(t)} sy={1 + 0.08 * hop(t)} />
        {["beret", "coat", "sweater", "blacks", "mask_smile"].map((n, i) => {
          const a = t * 0.9 + i * 1.3;
          return <Spr key={n} name={n} x={90 + Math.cos(a) * 60} y={120 + Math.sin(a * 1.3) * 40 - ((t * 10 + i * 30) % 60)} anchor="center" rot={a * 50} opacity={0.85 * (1 - white)} />;
        })}
      </Stage>
      <Flash amount={white} color="#fff6ea" />
      {bi % 4 === 0 && <Flash amount={pulse(t, 14) * 0.3} color="#ffffff" />}
    </>
  );
}

// ------------------------------------------------------------------ 205.6 – 244.4: verse 5, the entrance
function Entrance({ t }: { t: number }) {
  const dawnBeams = <><Beam x={95} y={64} w={26} h={190} o={0.3} color="255,226,196" /><Beam x={133} y={64} w={26} h={190} o={0.3} color="255,226,196" /></>;
  const chairs = (face = "flat") => [0, 1, 2, 3].map((i) => <Spr key={i} name={mate(i, t, "chair", face)} x={[22, 44, 66, 112][i]} y={FEET - 12} />);
  // one morning I was standing there; I'd done it all before (onion-skin replays)
  if (t < S(104)) {
    const fromWhite = 1 - ramp(t, S(102), S(102) + 1.2);
    const replay = t >= S(103);
    return (
      <>
        <Stage bg="bg_studio_dawn" {...cam(1.55 + 0.1 * ramp(t, S(102), S(104)), 90, 6)}>
          {dawnBeams}
          {chairs()}
          <Spr name={teacher(t, "chair", "flat")} x={160} y={FEET - 6} flip />
          {replay && [0, 1, 2, 3].map((i) => <Spr key={i} name={`hero_${["armsup", "jump", "point", "shrug"][(beatIndex(t) + i) % 4]}_${4 - i}${i === 0 ? "s" : ""}_grin`} x={90 + (i - 1.5) * 18} y={FEET + 2} opacity={0.22} />)}
          <Spr name={hero(t, "stand", "flat")} x={90} y={FEET + 2} />
        </Stage>
        <Flash amount={fromWhite} color="#fff6ea" />
      </>
    );
  }
  // a hundred little failures on that goddamn classroom floor: ghost takes pile up
  if (t < S(106)) {
    const bs = beatsIn(S(104), S(106));
    const n = bs.filter((b) => b <= t).length;
    return (
      <Stage bg="bg_studio_dawn" {...cam(1.55 - 0.25 * ramp(t, S(105), S(106)), 90, 6 - 8 * ramp(t, S(105), S(106)))}>
        {dawnBeams}
        {chairs()}
        {bs.slice(0, n).map((b, i) => <Spr key={i} name={`hero_${["slump", "sit", "hide", "shrug"][i % 4]}_${i % 5}_${["tired", "sad", "shock", "flat"][i % 4]}`} x={14 + rnd(i, 5) * 152} y={FEET + 4 + rnd(i, 9) * 30} opacity={0.42} flip={rnd(i, 2) > 0.5} />)}
        <Spr name={hero(t, "stand", "flat")} x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // he wanted an entrance worth remembering, something he had never seen
  if (t < S(108)) {
    const close = t >= S(107);
    return close ? (
      <Stage bg="bg_studio_dawn" zoom={5.5} cx={152} cy={FEET - 34}>
        <Spr name={teacher(t, "point", "flat")} x={150} y={FEET} flip />
        <Glow x={146} y={FEET - 38} r={8} o={clamp(1 - Math.abs(t - S(107) - 0.8) * 4)} color="255,255,255" />
      </Stage>
    ) : (
      <Stage bg="bg_studio_dawn" {...cam(1.6, 70, 6)}>
        {dawnBeams}
        <Glow x={27} y={160} r={26} o={0.5 + 0.3 * pulse(t, 5)} color="255,226,196" />
        <Who t={t} name={teacher(t, "point", "flat")} x={100} y={FEET} flip />
        <Spr name={hero(t, "stand", "side")} x={60} y={FEET + 2} />
      </Stage>
    );
  }
  // raw, unexpected, honest, clean
  if (t < S(110)) {
    return (
      <Stage bg="bg_studio_dawn" {...cam(1.9 + 0.06 * pulse(t), 90, 8)}>
        {dawnBeams}
        <Who t={t} name={hero(t, dance(t, ["shrug", "point"]), "side")} x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // every character, every gesture, every bit, every clever little offering: all the old layers flick back on
  if (t < S(113)) {
    const bi = beatIndex(t);
    const o = 4 - (bi % 5);
    const pose = ["armsup", "point", "jump", "shrug", "fingerup" === "x" ? "x" : "slump"][bi % 5];
    const z = [1.7, 2.3, 1.5, 2.0][bi % 4];
    return (
      <Stage bg="bg_studio_dawn" {...cam(z, 90 + (bi % 3 - 1) * 10, 6)} rot={(bi % 2 ? 2 : -2)}>
        {dawnBeams}
        {chairs("smile")}
        <Who t={t} name={`hero_${pose}_${o}${o === 4 ? "s" : ""}_grin`} x={90} y={FEET + 2} b={5} />
        <Burst t={t} t0={BEATS[bi - 1] ?? t} x={90} y={FEET - 22} n={10} spread={40} life={0.35} />
      </Stage>
    );
  }
  // and I was sick of it; then the silence
  if (t < S(114)) {
    if (t >= STOP) {
      return (
        <Stage bg="bg_studio_dawn" zoom={3.2} cx={90} cy={FEET - 30} filter="grayscale(1) brightness(0.8)">
          <Spr name={hero(STOP, "stand", "flat", { sing: false })} x={90} y={FEET + 2} />
        </Stage>
      );
    }
    const p = easeIn(ramp(t, S(113), STOP));
    return (
      <Stage bg="bg_studio_dawn" zoom={1.7 + 1.5 * p} cx={90} cy={FEET - 30} shakeX={Math.sin(t * 50) * p} filter={`saturate(${1 + p})`}>
        <Glow x={90} y={FEET - 30} r={60} o={0.4 * p} color="255,90,80" />
        <Spr name={hero(t, "stand", "flat")} x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // so I walked into the classroom (slow, deliberate)
  if (t < S(115)) {
    const p = ramp(t, S(114), S(115));
    return (
      <Stage bg="bg_studio_dawn" {...cam(1.4, 70, 6)}>
        {dawnBeams}
        <Glow x={27} y={160} r={30} o={0.6} color="255,236,210" />
        {chairs("flat")}
        <Spr name={teacher(t, "chair", "flat")} x={160} y={FEET - 6} flip />
        <Spr name={hero(t, walkPose(t, 2.2), "flat", { sing: false })} x={28 + p * 62} y={FEET + 2} />
      </Stage>
    );
  }
  // looked my teacher in the eye
  if (t < S(116)) {
    const mine = Math.floor((t - S(115)) / 0.9) % 2 === 0;
    return (
      <Stage bg="bg_studio_dawn" zoom={6} cx={mine ? 90 : 150} cy={FEET - 36}>
        <Spr name={hero(t, "stand", "flat", { sing: false })} x={90} y={FEET + 2} />
        <Spr name={teacher(t, "stand", "flat")} x={150} y={FEET} flip />
      </Stage>
    );
  }
  // raised my middle finger, and held it there up high
  if (t < S(118)) {
    const wide = t >= S(117);
    return (
      <Stage bg="bg_studio_dawn" {...(wide ? cam(1.4 + 0.05 * pulse(t), 100, 6) : cam(2.6, 92, 10))} shakeY={!wide && t < S(116) + 0.3 ? 1 : 0}>
        {dawnBeams}
        {wide && chairs("shock")}
        {wide && <Who t={t} name={teacher(t, "shrug", "shock")} x={160} y={FEET - 6} flip />}
        <Glow x={90} y={FEET - 30} r={40} o={0.3 + 0.2 * pulse(t)} color="255,226,196" />
        <Spr name={hero(t, "fingerup", "flat", { sing: false })} x={90} y={FEET + 2} />
        <div style={{ position: "absolute", left: 93, top: FEET - 50, width: 9, height: 9, background: "repeating-conic-gradient(#f0c4a0 0% 25%, #d49a7c 0% 50%) 0 0 / 3px 3px", border: `1px solid ${INK}` }} />
        <Burst t={t} t0={S(116)} x={98} y={FEET - 48} n={16} spread={40} life={0.9} colors={["#e8a3a6", "#e2b55e", "#fbf0dc"]} />
      </Stage>
    );
  }
  // walked across, opened up the window wide; remarkable economy; the other side
  const toWin = ramp(t, S(118), S(119));
  const open = t >= S(119) + 0.3;
  const climb = ramp(t, S(120) + 0.4, OUT_WINDOW);
  const flood = ramp(t, S(119) + 0.3, S(119) + 1.2);
  const white = ramp(t, S(121) + 1.4, 244.3);
  const x = 90 + 52 * easeInOut(toWin) + climb * 4;
  const y = FEET + 2 - 66 * easeInOut(climb);
  return (
    <>
      <Stage bg={open ? "bg_studio_open" : "bg_studio_dawn"} {...cam(1.4 + 0.3 * ramp(t, S(119), OUT_WINDOW), 90 + 40 * easeInOut(toWin), 6 + 40 * climb)}>
        {dawnBeams}
        {open && <Beam x={140} y={64} w={40} h={200} o={0.5 * flood} color="255,236,210" />}
        {open && <Glow x={150} y={110} r={60} o={0.7 * flood} color="255,236,210" />}
        {chairs(open ? "shock" : "flat")}
        <Spr name={teacher(t, open ? "shrug" : "chair", open ? "shock" : "flat")} x={164} y={FEET - 6} flip />
        {climb < 0.98 && <Spr name={hero(t, toWin < 1 ? walkPose(t, 3) : climb > 0 ? "armsup" : "point", climb > 0 ? "grin" : "flat")} x={x} y={y} />}
        {open && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} style={{ position: "absolute", left: Math.round(130 + ((t * 40 + i * 23) % 60)), top: Math.round(70 + i * 9 + Math.sin(t * 3 + i) * 3), width: 3, height: 1, background: "rgba(251,240,220,0.7)" }} />)}
      </Stage>
      <Flash amount={white} color="#fff6ea" />
    </>
  );
}
function EntranceOver({ t }: { t: number }) {
  const out: React.ReactNode[] = [];
  if (between(t, S(104), S(106))) {
    const n = beatsIn(S(104), S(106)).filter((b) => b <= t).length;
    out.push(<Collage key="t" text={`TAKE ${Math.min(100, 12 + n * 6)}`} y={440} size={110} t={t} t0={S(104)} seed={104} stagger={0.01} />);
  }
  if (between(t, S(106), S(107))) out.push(<Collage key="e" text="AN ENTRANCE" y={440} size={110} t={t} t0={S(106) + 0.1} seed={106} />);
  if (between(t, S(108), S(110))) {
    const ws = [...LINES[108].words, ...LINES[109].words].filter((w) => /raw|unexpected|honest|clean/i.test(w.w));
    ws.forEach((w, i) => t >= w.t - 0.05 && out.push(<Collage key={`w${i}`} text={w.w.replace(/[^A-Za-z]/g, "").toUpperCase()} y={420 + i * 150} size={100} t={t} t0={w.t - 0.05} seed={200 + i} stagger={0.015} rot={i % 2 ? 4 : -4} />));
  }
  if (between(t, S(113), STOP)) out.push(<Collage key="sick" text="SICK OF IT" y={460} size={130} t={t} t0={S(113) + 0.2} seed={113} stagger={0.02} />);
  if (between(t, S(116), S(118))) out.push(<PText key="c" x={540} y={470} size={60} font={HAND} weight={400} color={PAPER} w={900}>{"(censored, with love)"}</PText>);
  if (t >= S(119) + 0.3 && t < S(120)) out.push(<Flash key="f" amount={0.6 * (1 - ramp(t, S(119) + 0.3, S(119) + 0.9))} color="#fff6ea" />);
  return <>{out}</>;
}

// ------------------------------------------------------------------ 244.4 – 261: the final chorus, outside
function Outside({ t }: { t: number }) {
  const fromWhite = 1 - ramp(t, 244.3, 245.1);
  const team = (base: number, pose: (i: number) => string, face = "sing") => [0, 1, 2, 3, 4, 5].map((i) => {
    const x = [24, 48, 132, 156, 70, 110][i];
    return <Who key={i} t={t} name={mate(i, t, pose(i), face)} x={x} y={base - (i % 2) * 4} flip={x > 90} b={5} />;
  });
  // nine AM: the hero lands in the tall grass; half naked: the class climbs out after
  if (t < S(124)) {
    const arrive = ramp(t, S(123), S(124));
    return (
      <>
        <Stage bg="bg_field_gold" {...cam(1.35 + 0.06 * pulse(t), 90, 8)} rot={(beatIndex(t, DOWNBEATS) % 2 ? 1.5 : -1.5) * pulse(t, 6, DOWNBEATS)}>
          <Glow x={130} y={150} r={60} o={0.6} color="255,236,200" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const st = S(123) + i * 0.18, p = ramp(t, st, st + 1.1);
            if (p <= 0) return <Spr key={i} name={mate(i, t, "jump", "shock")} x={45 + i} y={168} scale={0.3} opacity={ramp(t, S(122) + i * 0.2, S(122) + i * 0.2 + 0.2)} />;
            const x = 45 + ([24, 48, 132, 156, 70, 110][i] - 45) * easeOut(p), y = 168 + (FEET - 168) * easeOut(p) - Math.sin(p * Math.PI) * 20;
            return <Who key={i} t={t} name={mate(i, t, p < 1 ? "jump" : "armsup", "sing")} x={x} y={y} scale={0.3 + 0.7 * p} />;
          })}
          <Who t={t} name={hero(t, dance(t, ["armsup", "jump"]), "grin")} x={90} y={FEET + 2} b={7} />
          <Confetti t={t} t0={244.4} t1={246} n={50} />
        </Stage>
        <Flash amount={fromWhite} color="#fff6ea" />
      </>
    );
  }
  // all that money, all that training, all those years of entertaining: it all blows away like seeds
  if (t < S(126)) {
    return (
      <Stage bg="bg_field_gold" {...cam(1.3 + 0.06 * pulse(t), 90, 8)} rot={(beatIndex(t, DOWNBEATS) % 2 ? 1.5 : -1.5) * pulse(t, 6, DOWNBEATS)}>
        <Glow x={130} y={150} r={60} o={0.6} color="255,236,200" />
        {Array.from({ length: 30 }, (_, i) => {
          const dt = (t - S(124) - i * 0.07);
          if (dt < 0) return null;
          const n = ["coin", "dandelion", "diploma", "coin", "dandelion", "receipt"][i % 6];
          return <Spr key={i} name={n} x={20 + rnd(i, 3) * 80 + dt * 50} y={FEET - 20 - rnd(i, 4) * 40 - dt * 30 + Math.sin(dt * 3 + i) * 6} anchor="center" rot={dt * 80} opacity={1 - ramp(dt, 2.2, 3)} />;
        })}
        {team(FEET - 4, (i) => dance(t, ["jump", "armsup", "point", "jump"], i))}
        <Who t={t} name={hero(t, dance(t, ["armsup", "jump", "point"]), "grin")} x={90} y={FEET + 2} b={7} />
      </Stage>
    );
  }
  // via, via negativa: every layer flies off over the field like birds
  if (t < S(127)) {
    const layers = ["beret", "coat", "sweater", "blacks", "mask_smile", "shoes_hero"];
    return (
      <Stage bg="bg_field_gold" {...cam(1.25, 90, 20)} rot={Math.sin(t * 4) * 3}>
        <Glow x={130} y={150} r={70} o={0.7} color="255,236,200" />
        {layers.map((n, i) => {
          const dt = t - S(126) - i * 0.1;
          return <Spr key={n} name={n} x={90 + dt * 80 * (i % 2 ? 1 : -1) * 0.6 + Math.sin(dt * 4 + i) * 6} y={FEET - 30 - dt * 70} anchor="center" rot={Math.sin(dt * 6 + i) * 20} scale={1.2} />;
        })}
        {team(FEET - 4, () => "armsup")}
        <Who t={t} name={hero(t, "armsup", "grin")} x={90} y={FEET + 2} b={7} />
      </Stage>
    );
  }
  // what a memorable thing to do: a polaroid
  if (t < S(128)) {
    const freeze = Math.min(t, S(127) + 0.25);
    return (
      <>
        <Stage bg="bg_field_gold" {...cam(1.3, 90, 8)}>
          <Glow x={130} y={150} r={60} o={0.6} color="255,236,200" />
          {team(FEET - 4, (i) => dance(t, ["jump", "armsup"], i))}
          <Who t={t} name={hero(t, "jump", "grin")} x={90} y={FEET + 2} b={7} />
        </Stage>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "rgba(43,27,41,0.35)", opacity: ramp(t, S(127) + 0.2, S(127) + 0.4) }} />
        <Polaroid k={ramp(t, S(127) + 0.2, S(127) + 0.5)} rot={-4}>
          <div style={{ position: "absolute", left: -130, top: -140, width: 1080, height: 1920 }}>
            <Stage bg="bg_field_gold" {...cam(1.6, 90, 14)}>
              {team(FEET - 4, () => "jump", "sing")}
              <Spr name={hero(freeze, "jump", "grin", { sing: false })} x={90} y={FEET - 8} />
            </Stage>
          </div>
        </Polaroid>
      </>
    );
  }
  // an entrance through the doorway (the empty room, the ghost light) ...
  if (t < S(129)) {
    return (
      <Stage bg="bg_studio_dawn" {...cam(1.5, 60, 6)} filter="saturate(0.6)">
        <Glow x={27} y={160} r={26} o={0.4} color="255,226,196" />
        {[0, 1, 2, 3].map((i) => <Spr key={i} name="chair2" x={[50, 70, 110, 130][i]} y={FEET - 4} />)}
        <Glow x={90} y={FEET - 22} r={30} o={0.5} />
        <Spr name="ghostlight" x={90} y={FEET + 2} />
      </Stage>
    );
  }
  // ... an exit with a lovely view
  const p = easeInOut(ramp(t, S(129), 261.2));
  return (
    <Stage bg="bg_field_gold" zoom={1.6 - 0.6 * p} cx={90} cy={190 - 30 * p}>
      <Glow x={130} y={150} r={70} o={0.7} color="255,236,200" />
      {[0, 1, 2, 3].map((i) => <Spr key={i} name={mate(i, t, "sit", "smile")} x={[40, 58, 122, 140][i]} y={FEET - 2} />)}
      <Spr name={hero(t, "sit", "smile", { sing: true })} x={90} y={FEET + 2} />
      {[0, 1, 2].map((i) => <Spr key={i} name="paperplane" x={(t - S(129)) * 18 + i * 40 - 20} y={90 + i * 14 + Math.sin(t * 2 + i) * 4} anchor="center" />)}
    </Stage>
  );
}
function OutsideOver({ t }: { t: number }) {
  const out: React.ReactNode[] = [];
  if (between(t, S(122), S(123))) out.push(<Collage key="n" text="NINE AM!" y={420} size={140} t={t} t0={S(122)} seed={122} stagger={0.03} />);
  if (between(t, S(126), S(127))) out.push(<Collage key="v" text={"VIA VIA\nNEGATIVA!"} y={420} size={120} t={t} t0={S(126) - 0.05} seed={126} stagger={0.02} scale={1 + 0.06 * pulse(t, 8)} />);
  out.push(<Flash key="db" amount={between(t, 244.4, S(127)) ? pulse(t, 10, DOWNBEATS) * 0.1 : 0} color="#fff0d0" />);
  return <>{out}</>;
}

// 261 – 264.4: I went home for the day.
function Home({ t }: { t: number }) {
  const p = ramp(t, 260.8, 264.2);
  const lamp = t > S(130) + 0.5;
  return (
    <Stage bg="bg_street" {...cam(1.45, 90, 6)}>
      <Spr name="lamp_street" x={130} y={150} scale={1} />
      <div style={{ position: "absolute", left: 131, top: 150, width: 1, height: 55, background: "#3d3038" }} />
      {lamp && <Glow x={131} y={150} r={22} o={0.7 * ramp(t, S(130) + 0.5, S(130) + 0.8)} color="255,217,138" />}
      {lamp && <Glow x={131} y={210} r={30} o={0.4 * ramp(t, S(130) + 0.5, S(130) + 0.8)} squash={0.3} color="255,217,138" />}
      <Spr name={hero(t, walkPose(t, 3.2), "smile", { sing: false })} x={30 + p * 120} y={FEET - 6} />
    </Stage>
  );
}

// ------------------------------------------------------------------ the title, and the end
function Title({ t }: { t: number }) {
  if (t > 6.0) return null;
  const out = ramp(t, 5.4, 6.0);
  return (
    <div style={{ position: "absolute", left: 0, top: 300 - out * 80, width: 1080, opacity: 1 - out }}>
      <Collage text="NINE AM" y={0} size={150} t={t} t0={0.05} seed={1} stagger={0.05} />
      <Collage text={"AT ACTING SCHOOL"} y={200} size={74} t={t} t0={0.45} seed={2} stagger={0.03} />
      <PText x={540} y={330} size={48} font={HAND} weight={400} color={PAPER} w={900} opacity={ramp(t, 1.1, 1.5)}>{"(the full version)"}</PText>
    </div>
  );
}
function Fin({ t }: { t: number }) {
  if (t < 263.6) return null;
  const k = ramp(t, 263.6, 264.1);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "#1c1424", opacity: k * 0.9 }} />
      <PText x={540} y={760} size={140} font={SCRAWL} weight={700} color={PAPER} w={900} opacity={k}>fin.</PText>
      <PText x={540} y={940} size={44} font={PIX} color="#e2b55e" w={900} opacity={k}>5:00 PM</PText>
    </>
  );
}

// ------------------------------------------------------------------ the whole piece
type Look = { mood: Mood; grade?: string; gradeO?: number; dust?: number; dustColor?: string; vignette?: number; lift?: string };
function Video() {
  const t = useT();
  const frame = useCurrentFrame();
  let scene: React.ReactNode, over: React.ReactNode = null;
  let look: Look = { mood: "warm", grade: "#ffcf9e", gradeO: 0.16, dust: 26 };
  let box = true;
  const CH1: ChorusOpts = { base: 16, bg: "bg_studio_morning", item: "coat", layerT: COAT_OFF, takes: 2 };
  const CH2: ChorusOpts = { base: 40, bg: "bg_studio_day", item: "sweater", layerT: SWEATER_OFF, takes: 6 };
  const CH3: ChorusOpts = { base: 78, bg: "bg_studio_red", item: "mask_smile", layerT: MASK_OFF, takes: 10, red: true };
  if (t < S(0)) { scene = <Opening t={t} />; look = { mood: "warm", grade: "#6a4a6a", gradeO: 0.3, dust: 14, vignette: 0.75 }; }
  else if (t < S(4)) { scene = <Arrival t={t} />; over = <ArrivalOver t={t} />; }
  else if (t < S(12)) { scene = <Training t={t} />; over = <TrainingOver t={t} />; }
  else if (t < S(16)) scene = <Threshold t={t} />;
  else if (t < S(24) - 1.4) { scene = <Chorus t={t} o={CH1} />; over = <ChorusOver t={t} o={CH1} />; }
  else if (t < S(40)) { scene = <Exercises t={t} />; over = <ExercisesOver t={t} />; look = { mood: "warm", grade: "#ffe2b8", gradeO: 0.12, dust: 22 }; }
  else if (t < S(48) - 1.6) { scene = <Chorus t={t} o={CH2} />; over = <ChorusOver t={t} o={CH2} />; look = { mood: "warm", grade: "#ffe2b8", gradeO: 0.12, dust: 22 }; }
  else if (t < S(64)) { scene = <Ensemble t={t} />; over = <EnsembleOver t={t} />; look = { mood: "warm", grade: "#ffb878", gradeO: 0.2, dust: 34, dustColor: "255,226,170" }; }
  else if (t < S(78)) { scene = <Bridge t={t} />; over = <BridgeOver t={t} />; box = false; look = { mood: "red", grade: "#ff7a6a", gradeO: 0.18, dust: 10, vignette: 0.7 }; }
  else if (t < S(86)) { scene = <Chorus t={t} o={CH3} />; over = <ChorusOver t={t} o={CH3} />; look = { mood: "red", grade: "#ff8a7a", gradeO: 0.18, dust: 10, vignette: 0.65 }; }
  else if (t < 188.2) { scene = <Tired t={t} />; over = <TiredOver t={t} />; look = { mood: "night", grade: "#7a88d0", gradeO: 0.28, dust: 16, dustColor: "200,210,255", vignette: 0.7 }; }
  else if (t < S(102)) { scene = <Dream t={t} />; look = { mood: "dream", grade: "#ffc8d8", gradeO: 0.12, dust: 40, dustColor: "255,246,234", vignette: 0.45, lift: "#ffe8f0" }; }
  else if (t < 244.4) { scene = <Entrance t={t} />; over = <EntranceOver t={t} />; look = { mood: "dawn", grade: "#ffc4a8", gradeO: 0.16, dust: 28 }; }
  else if (t < 260.8) { scene = <Outside t={t} />; over = <OutsideOver t={t} />; look = { mood: "warm", grade: "#ffbe88", gradeO: 0.16, dust: 44, dustColor: "255,240,200", vignette: 0.45 }; }
  else { scene = <Home t={t} />; look = { mood: "night", grade: "#9a7ab0", gradeO: 0.22, dust: 12, vignette: 0.65 }; }
  if (between(t, STOP, S(114))) look = { ...look, dust: 0 };
  // the HUD: hidden for the title and the silence; in the final chorus it peels off and blows away
  const hudHidden = Math.max(1 - ramp(t, 5.6, 6.4), between(t, STOP, S(114)) ? 1 : 0, between(t, 188.2, S(102) + 1) ? 1 - ramp(t, S(102), S(102) + 1) : 0, ramp(t, 188.2, 189.0) * (t < S(102) ? 1 : 0));
  const peel = ramp(t, S(124), S(124) + 2.4);
  return (
    <AbsoluteFill style={{ background: "#1c1424", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      {scene}
      {over}
      <Atmos t={t} frame={frame} grade={look.grade} gradeO={look.gradeO} dust={look.dust ?? 24} dustColor={look.dustColor} vignette={look.vignette ?? 0.55} lift={look.lift} />
      {peel < 1 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${easeIn(peel) * 900}px, ${-easeIn(peel) * 500}px) rotate(${easeIn(peel) * 50}deg)` }}>
          <Hud t={t} day={`DAY ${dayAt(t)}`} tuition={tuitionAt(t)} dignity={dignityAt(t)} layers={layersAt(t)} hidden={hudHidden} mood={look.mood} />
        </div>
      )}
      {box && <LyricCard t={t} mood={look.mood} hidden={between(t, STOP, S(114)) ? 1 : 0} />}
      <Title t={t} />
      <Fin t={t} />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <Composition id="nine-am-full" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(END * FPS)} />
));

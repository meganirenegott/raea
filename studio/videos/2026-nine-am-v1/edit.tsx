// Nine AM at Acting School: a 9:16 pixel-art music video, the whole song and a silent coda.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile } from "raea";
import {
  BEATS, DOWNBEATS, FONT, Flash, Fonts, Hud, LINES, LyricBox, PText, Spr, Stage, TITLE_FONT, beatIndex, clamp, easeInOut,
  easeOut, hop, pulse, ramp, sinceBeat, useT,
} from "./lib";

const FPS = 30;
const SONG_END = 191.5;
const CODA_END = 202.0;
const FEET = 217;

// ------------------------------------------------------------------ the story's state over the whole song
const OUTFIT_STEPS: [number, number][] = [[0, 4], [25.6, 3], [45.9, 2], [93.0, 1], [125.6, 0]];
const outfitAt = (t: number) => OUTFIT_STEPS.filter(([s]) => s <= t).pop()![1];
const shoesAt = (t: number) => t < 24.0;
const maskOffAt = 155.6;
const layersAt = (t: number) => (t >= maskOffAt && t < 197.4 ? 0 : outfitAt(t) + 1);
const DIGNITY_STEPS: [number, number][] = [[0, 5], [25.6, 4], [35.0, 3], [125.6, 2], [147.8, 1], [155.6, 0], [197.4, 5]];
const dignityAt = (t: number) => DIGNITY_STEPS.filter(([s]) => s <= t).pop()![1];
function tuitionAt(t: number) {
  let v = 0;
  v += 48000 * easeOut(ramp(t, 8.7, 12.4));
  v += Math.max(0, Math.min(t, 144.2) - 12.4) * 120;
  v += 52000 * easeOut(ramp(t, 144.2, 146.0));
  v += Math.max(0, Math.min(t, 184.4) - 146) * 160;
  v += 30000 * easeOut(ramp(t, 184.4, 186.0));
  return v;
}
const DAYS: [number, string][] = [[0, "DAY 1"], [50.5, "DAY 34"], [79.9, "DAY 88"], [97.7, "DAY 150"], [127.7, "DAY 201"], [142.5, "DAY 365"], [157.4, "DAY 480"], [191.5, "DAY 481"]];
const dayAt = (t: number) => DAYS.filter(([s]) => s <= t).pop()![1];

/** is a sung word starting right now (for an open mouth) */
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
/** a dance step on each beat from a list of poses */
const dance = (t: number, poses: string[], k = 0) => poses[(beatIndex(t) + k) % poses.length];
const walkPose = (t: number) => (Math.floor(t / 0.23) % 2 ? "walk1" : "walk2");
/** camera with the feet line near the frame's middle-low point at zoom z */
const cam = (z: number, x: number, lift = 0) => ({ zoom: z, cx: x, cy: 214 - 34 / z - lift });
const between = (t: number, a: number, b: number) => t >= a && t < b;

/** particles: deterministic bits flying out from a point */
function Burst({ t, t0, x, y, n = 14, colors = ["#e9b44c", "#e8504a", "#fff4e6", "#2f8f8a", "#f08fb0"], spread = 50, life = 1.0, size = 2, gravity = 60 }: { t: number; t0: number; x: number; y: number; n?: number; colors?: string[]; spread?: number; life?: number; size?: number; gravity?: number }) {
  const dt = t - t0;
  if (dt < 0 || dt > life) return null;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 3) * 0.4;
    const sp = spread * (0.5 + ((i * 37) % 11) / 11);
    const px = x + Math.cos(a) * sp * dt;
    const py = y + Math.sin(a) * sp * dt * 0.8 + gravity * dt * dt;
    out.push(<div key={i} style={{ position: "absolute", left: Math.round(px), top: Math.round(py), width: size, height: size, background: colors[i % colors.length], opacity: 1 - dt / life }} />);
  }
  return <>{out}</>;
}

/** confetti falling over the whole stage (in stage pixels) */
function Confetti({ t, t0, t1, n = 40 }: { t: number; t0: number; t1: number; n?: number }) {
  if (t < t0 || t > t1 + 3) return null;
  const cols = ["#e9b44c", "#e8504a", "#2f8f8a", "#f08fb0", "#4f7fd9", "#fff4e6"];
  const out = [];
  for (let i = 0; i < n; i++) {
    const start = t0 + ((i * 0.137) % 1) * (t1 - t0);
    const dt = t - start;
    if (dt < 0 || dt > 3) continue;
    const x = (i * 53) % 180 + Math.sin(dt * 3 + i) * 6;
    const y = -4 + dt * 70;
    out.push(<div key={i} style={{ position: "absolute", left: Math.round(x), top: Math.round(y), width: 2, height: i % 2 ? 2 : 3, background: cols[i % cols.length] }} />);
  }
  return <>{out}</>;
}

/** a big word stamped over the frame, in video pixels */
function Stamp({ t, t0, t1, text, x = 540, y = 760, color = "#e8504a", size = 110, rot = -8, font = TITLE_FONT }: { t: number; t0: number; t1: number; text: string; x?: number; y?: number; color?: string; size?: number; rot?: number; font?: string }) {
  if (t < t0 || t > t1) return null;
  const k = easeOut(ramp(t, t0, t0 + 0.12));
  const sc = 1.6 - 0.6 * k;
  const fade = 1 - ramp(t, t1 - 0.15, t1);
  return (
    <div style={{ position: "absolute", left: x - 500, top: y - size, width: 1000, textAlign: "center", transform: `rotate(${rot}deg) scale(${sc})`, opacity: k * fade }}>
      <span style={{ display: "inline-block", fontFamily: font, fontSize: size, lineHeight: 1.25, color, padding: "18px 30px 10px", border: `12px solid ${color}`, background: "rgba(27,19,37,0.55)" }}>{text}</span>
    </div>
  );
}

/** a label in video pixels with a pixel shadow */
function Big({ text, x = 540, y, size = 90, color = "#fff4e6", font = TITLE_FONT, opacity = 1, rot = 0, scale = 1, w = 1000 }: { text: string; x?: number; y: number; size?: number; color?: string; font?: string; opacity?: number; rot?: number; scale?: number; w?: number }) {
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center", fontFamily: font, fontSize: size, lineHeight: 1.25, color, opacity, textShadow: `${Math.round(size / 10)}px ${Math.round(size / 10)}px 0 #1b1325`, transform: `rotate(${rot}deg) scale(${scale})` }}>{text}</div>
  );
}

// ------------------------------------------------------------------ scenes
// Scene 1 (0 - 12.4): the world arrives at the school; the fortune paid
function Arrival({ t }: { t: number }) {
  const z = t < 8.7 ? 1.2 + 0.2 * easeInOut(ramp(t, 3, 8.7)) : 1.4 + 0.3 * easeOut(ramp(t, 10.5, 11.2));
  const heroX = 20 + 70 * easeOut(ramp(t, 1.3, 6.5));
  const heroWalking = t > 1.3 && t < 6.5;
  const indiv = t >= 10.7;
  const coinsOn = between(t, 8.7, 10.9);
  const arrivals = [
    { i: 0, from: -20, to: 52, a: 1.6, b: 6.0, case: "suitcase" },
    { i: 1, from: 200, to: 128, a: 2.2, b: 6.6, case: "suitcase2" },
    { i: 2, from: -30, to: 34, a: 3.1, b: 7.2, case: "suitcase2" },
    { i: 3, from: 210, to: 146, a: 3.6, b: 7.8, case: "suitcase" },
    { i: 4, from: 220, to: 112, a: 4.2, b: 8.1, case: "suitcase" },
  ];
  const c = cam(z, 90, 8);
  return (
    <Stage bg="bg_exterior" {...c}>
      {/* the sign */}
      <PText x={90} y={117} size={7.4} color="#fff4e6" font={FONT} w={110}>ACTING SCHOOL</PText>
      {/* clouds and planes */}
      <Spr name="cloud" x={((t * 5) % 220) - 20} y={30} anchor="center" />
      <Spr name="cloud" x={((t * 3 + 120) % 220) - 20} y={48} anchor="center" />
      {[0, 1, 2].map((k) => {
        const s = 0.4 + k * 1.4;
        const x = -20 + (t - s) * 60;
        return x > -20 && x < 200 ? <Spr key={k} name="plane" x={k % 2 ? 180 - x : x} y={20 + k * 14} flip={k % 2 === 1} anchor="center" /> : null;
      })}
      {arrivals.map((m) => {
        const k = easeOut(ramp(t, m.a, m.b));
        const x = m.from + (m.to - m.from) * k;
        const moving = t > m.a && t < m.b;
        const pose = moving ? walkPose(t + m.i) : (indiv ? "stand" : dance(t, ["stand", "stand", "armsup", "stand"], m.i));
        const flip = m.from > m.to;
        return (
          <React.Fragment key={m.i}>
            <Spr name={mate(m.i, t, pose, indiv ? "flat" : "smile")} x={x} y={FEET - 6 + (m.i % 2) * 4} flip={flip} opacity={indiv ? 0.45 : 1} />
            <Spr name={m.case} x={x + (flip ? -9 : 9)} y={FEET - 7 + (m.i % 2) * 4} opacity={indiv ? 0.45 : 1} />
          </React.Fragment>
        );
      })}
      {indiv && <Spr name="spotcone" x={heroX} y={FEET + 3} opacity={0.22 * easeOut(ramp(t, 10.7, 11.0))} />}
      <Spr name={hero(t, heroWalking ? walkPose(t) : coinsOn ? "point" : indiv ? "armsup" : "stand", indiv ? "grin" : "smile")} x={heroX} y={FEET + 2} />
      {/* hearts of hope */}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const dt = t - 7.0 - k * 0.12;
        if (dt < 0 || dt > 1.6) return null;
        const xs = [52, 128, 34, 146, 112, 90][k];
        return <Spr key={k} name="heart" x={xs + Math.sin(dt * 6) * 2} y={FEET - 46 - dt * 30} opacity={1 - dt / 1.6} />;
      })}
      {/* the fortune: coins out of the hero's hand into the door */}
      {coinsOn && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const dt = (t - 8.7 - k * 0.22) % 1.6;
        if (dt < 0 || t - 8.7 - k * 0.22 < 0) return null;
        const p = dt / 0.7;
        if (p > 1) return null;
        const x = heroX + 14 + (90 - heroX - 14) * p;
        const y = FEET - 26 - Math.sin(p * Math.PI) * 24 - 10 * p;
        return <Spr key={k} name="coin" x={x} y={y} anchor="center" />;
      })}
      {indiv && [0, 1, 2].map((k) => <Spr key={k} name="spark" x={heroX - 16 + k * 16} y={FEET - 52 - (k === 1 ? 8 : 0) - 4 * Math.sin(t * 8 + k)} anchor="center" />)}
    </Stage>
  );
}

// Scene 2 (12.4 - 23.3): removing the residual; challenged, great, fearless; can't be late
function Training({ t }: { t: number }) {
  const lateT = 21.8;
  const zClock = easeInOut(ramp(t, lateT, lateT + 0.5));
  const run = ramp(t, lateT + 0.6, 23.3);
  const z = 1.35 + zClock * 2.2;
  const cx = 90, cy = 214 - 34 / 1.35 - 8;
  const c = { zoom: z, cx, cy: cy + (72 - cy) * zClock };
  const eraseOn = between(t, 12.4, 17.9);
  const ex = 90 + Math.sin((t - 12.4) * 5) * 16;
  const flakes = ["HABITS", "ACCENT", "EGO", "TICS", "TASTE", "SLOUCH", "VOICE?", "SELF"];
  const heroPose = eraseOn ? "slump" : t < 19.4 ? "shrug" : t < 20.4 ? "armsup" : t < lateT ? "point" : walkPose(t);
  const heroFace = eraseOn ? "flat" : "grin";
  const heroX = 90 + run * 120;
  const lines: [number, string, string][] = [[17.9, "spark", "CHALLENGE"], [19.4, "trophy", "GREATNESS"], [20.4, "pow", "FEAR? NO."]];
  return (
    <Stage bg="bg_studio_morning" {...c} shakeX={t > lateT && t < lateT + 0.4 ? Math.sin(t * 90) * 1 : 0}>
      {/* the class in a line behind */}
      {[0, 1, 2, 3].map((i) => {
        const x = [36, 62, 118, 144][i] + run * 120;
        const pose = eraseOn ? "stand" : t < lateT ? dance(t, ["armsup", "jump", "point", "shrug"], i) : walkPose(t + i);
        return <Spr key={i} name={mate(i, t, pose, eraseOn ? "flat" : "smile")} x={x} y={FEET - 8} />;
      })}
      {eraseOn && <Spr name={teacher(t, "point", "flat")} x={150} y={FEET} flip />}
      <Spr name={hero(t, heroPose, heroFace)} x={heroX} y={FEET + 2} />
      {eraseOn && <Spr name="eraser" x={ex} y={FEET - 30 + Math.cos((t - 12.4) * 10) * 6} scale={1} anchor="center" rot={-20} />}
      {eraseOn && flakes.map((w, k) => {
        const s = 12.6 + k * 0.62;
        const dt = t - s;
        if (dt < 0 || dt > 1.4) return null;
        return <PText key={k} x={90 + (k % 2 ? 1 : -1) * (10 + dt * 40)} y={FEET - 40 - dt * 34 + dt * dt * 20} size={6} color={["#e9b44c", "#f08fb0", "#9fd8f2", "#fff4e6"][k % 4]} opacity={1 - dt / 1.4} rot={(k % 2 ? 1 : -1) * dt * 30}>{w}</PText>;
      })}
      {eraseOn && <Burst t={t} t0={12.4 + (Math.floor((t - 12.4) / 0.46) * 0.46)} x={90} y={FEET - 22} n={10} spread={30} life={0.45} gravity={40} />}
      {lines.map(([s, prop, word], k) => (t >= s && t < s + 1.3 && t < lateT ? (
        <React.Fragment key={k}>
          <Spr name={prop} x={90} y={FEET - 54 - easeOut(ramp(t, s, s + 0.3)) * 6} anchor="center" scale={1} />
          <PText x={90} y={FEET - 78} size={9} color="#e9b44c" opacity={1 - ramp(t, s + 1.0, s + 1.3)}>{word}</PText>
        </React.Fragment>
      ) : null))}
      {lines.map(([s], k) => <Burst key={k} t={t} t0={s} x={90} y={FEET - 50} n={16} spread={60} life={0.7} />)}
      {t > lateT && <PText x={90} y={50} size={8} color="#e8504a" opacity={Math.floor(t * 8) % 2 ? 1 : 0.3}>!!!</PText>}
    </Stage>
  );
}

// Scene 3 (23.3 - 32.9): shoes by the door, dignity beside them, insecurities carried in
function Threshold({ t }: { t: number }) {
  const pan = easeInOut(ramp(t, 30.6, 32.6));
  const c = cam(1.7, 52 + pan * 60, 6);
  const heroX = 58 + pan * 50;
  const kicked = ramp(t, 23.6, 24.2);
  const hatOff = t >= 25.6;
  const hatFly = ramp(t, 25.5, 26.1);
  const blobIn = t >= 27.4;
  const hiding = between(t, 28.9, 30.6);
  const blobPeek = hiding ? (Math.floor((t - 28.9) / 0.46) % 2 === 0 ? 1 : 0) : 0;
  const heroPose = t < 23.6 ? "stand" : t < 25.4 ? "point" : t < 27.4 ? "slump" : hiding ? "hide" : pan > 0 ? walkPose(t) : "stand";
  const face: Face = t < 25.4 ? "smile" : t < 27.4 ? "sad" : hiding ? "shock" : "smile";
  const pile = ["shoe_a", "shoe_b", "shoe_c", "shoe_d", "shoe_e", "shoe_f", "shoe_b", "shoe_a"];
  return (
    <Stage bg="bg_studio_morning" {...c}>
      <PText x={27} y={128} size={4} color="#1b1325" shadow={false} w={24} weight={700}>NO SHOES</PText>
      {pile.map((n, k) => <Spr key={k} name={n} x={16 + (k % 4) * 7} y={FEET - 3 - Math.floor(k / 4) * 3} />)}
      {/* the hero's shoes fly to the pile */}
      {t >= 23.6 && <Spr name="shoes_hero" x={heroX + (40 - heroX) * kicked} y={FEET - 3 - Math.sin(kicked * Math.PI) * 26 - 6 * kicked} />}
      {/* dignity: the beret, set down beside the shoes */}
      {hatOff && <Spr name="beret" x={heroX + (24 - heroX) * hatFly} y={FEET - 40 + (34 * hatFly) - Math.sin(hatFly * Math.PI) * 14} />}
      {hatOff && t < 27.4 && <PText x={24} y={FEET - 26} size={5} color="#f08fb0" opacity={1 - ramp(t, 26.8, 27.4)}>DIGNITY</PText>}
      {/* the insecurity: a small purple creature that will not stay hidden */}
      {blobIn && <Spr name={Math.floor(t / 0.23) % 2 ? "blob1" : "blob2"} x={hiding ? heroX + 9 + blobPeek * 8 : heroX + 15} y={hiding ? FEET - 10 - blobPeek * 4 : FEET - 2 - Math.abs(Math.sin(t * 6)) * 4} flip={blobPeek === 1} />}
      <Spr name={hero(t, heroPose, face)} x={heroX} y={FEET + 2} />
      {blobIn && t < 28.9 && <PText x={heroX + 16} y={FEET - 28} size={4.5} color="#c9a8ff" opacity={1 - ramp(t, 28.4, 28.9)}>insecurity</PText>}
      <Burst t={t} t0={25.6} x={24} y={FEET - 8} n={10} colors={["#f08fb0", "#e8504a"]} spread={24} life={0.6} />
    </Stage>
  );
}

// The chorus (CH1 32.9-49, CH2 79.9-95.6): a circle of the class, dancing; one layer comes off at the end
function Chorus({ t, t0, bg, againT, layerT, item, findT, viaT, eyesT, nobodyT, halfT }: { t: number; t0: number; bg: string; againT: number; layerT: number; item: string; findT: number; viaT: number; eyesT: number; nobodyT: number; halfT: number }) {
  const bounce = pulse(t, 7, DOWNBEATS);
  const watching = between(t, eyesT, nobodyT);
  const nobody = between(t, nobodyT, againT);
  const again = between(t, againT, findT);
  const finding = between(t, findT, viaT);
  const via = between(t, viaT, layerT);
  const z = watching ? 1.45 : nobody ? 1.5 : again ? 1.8 : 1.6 + bounce * 0.05;
  const c = cam(z, 90, 6);
  // which take: one per beat across the "again"s
  const take = again ? clamp(beatIndex(t) - beatIndex(againT) + 2, 2, 5) : 0;
  const heroX = again ? [70, 110, 80, 100][(take - 2) % 4] : 90;
  const heroPose = finding ? "armsup" : nobody ? "shrug" : again ? "stand" : watching ? "stand" : between(t, halfT, eyesT) ? "hide" : dance(t, ["armsup", "jump", "point", "jump", "shrug", "armsup"]);
  const face: Face = between(t, halfT, eyesT) ? "shock" : watching ? "shock" : nobody ? "flat" : "grin";
  const itemFly = ramp(t, layerT, layerT + 1.4);
  const mates = [0, 1, 2, 3, 4, 5];
  return (
    <Stage bg={bg} {...c} shakeY={-hop(t) * 0.8}>
      {/* the class on chairs at the back and on the floor */}
      {mates.map((i) => {
        const x = [36, 56, 124, 144, 46, 134][i];
        const y = i < 4 ? FEET - 12 : FEET + 2;
        const pose = watching || nobody ? (nobody ? "shrug" : i < 4 ? "chair" : "sit") : between(t, halfT, eyesT) ? (i < 4 ? "chair" : "sit") : dance(t, ["jump", "armsup", "point", "shrug"], i);
        const fc = watching ? "shock" : nobody ? "flat" : "sing";
        return <Spr key={i} name={mate(i, t, pose, fc)} x={x} y={y - (watching || nobody ? 0 : hop(t) * 3)} flip={x > 90} />;
      })}
      <Spr name={teacher(t, nobody ? "shrug" : "stand", nobody ? "shock" : "flat")} x={150} y={FEET - 14} flip />
      {/* eyes on you */}
      {watching && mates.map((i) => {
        const x = [36, 56, 124, 144, 46, 134][i];
        const y = (i < 4 ? FEET - 12 : FEET + 2) - 52;
        return <Spr key={i} name={blinking(t, i) ? "eye_shut" : "eye_open"} x={x} y={y} anchor="center" />;
      })}
      {watching && <Spr name={blinking(t, 4) ? "eye_shut" : "eye_open"} x={150} y={FEET - 72} anchor="center" />}
      {nobody && [36, 56, 124, 144, 150, 90].map((x, k) => <Spr key={k} name="qmark" x={x} y={FEET - 58 - Math.abs(Math.sin(t * 5 + k)) * 4 - (x === 90 ? 6 : 0)} anchor="center" />)}
      {/* find yourself and lose yourself: copies spread and fade */}
      {finding && [-1, 1, -2, 2].map((d, k) => {
        const p = ramp(t, findT, findT + 1.2);
        return <Spr key={k} name={hero(t, "jump", "grin", { sing: false })} x={90 + d * 22 * p} y={FEET + 2} opacity={(1 - p) * 0.7} />;
      })}
      {t < layerT + 0.1 && <Spr name={hero(t, heroPose, face)} x={heroX} y={FEET + 2 - (again || watching || nobody ? 0 : hop(t) * 4)} />}
      {t >= layerT + 0.1 && <Spr name={hero(t, dance(t, ["armsup", "jump"]), "grin")} x={90} y={FEET + 2 - hop(t) * 4} />}
      {/* the layer that comes off */}
      {t >= layerT && itemFly < 1 && <Spr name={item} x={90 + itemFly * 40} y={FEET - 20 - itemFly * 120} rot={itemFly * 540} anchor="center" />}
      <Burst t={t} t0={layerT} x={90} y={FEET - 22} n={20} spread={70} life={0.9} />
      <Confetti t={t} t0={layerT} t1={layerT + 2.5} />
      {again && <Spr name="clapper" x={heroX} y={FEET - 56} anchor="center" />}
      {again && <PText x={heroX} y={FEET - 72} size={7} color="#e9b44c">TAKE {take}</PText>}
      {t < t0 + 1.2 && <Burst t={t} t0={t0} x={90} y={72} n={18} spread={60} life={1.1} />}
    </Stage>
  );
}

function ChorusOverlay({ t, t0, viaT, layerT, red = false }: { t: number; t0: number; viaT: number; layerT: number; red?: boolean }) {
  const via = between(t, viaT, layerT + 0.2);
  const k = easeOut(ramp(t, viaT, viaT + 0.2));
  return (
    <>
      {t < t0 + 1.4 && <Big text={"NINE AM!"} y={560} size={96} color={red ? "#ff6b6b" : "#e9b44c"} scale={0.8 + 0.2 * easeOut(ramp(t, t0, t0 + 0.2))} opacity={1 - ramp(t, t0 + 1.1, t0 + 1.4)} />}
      {via && <Big text={"VIA"} y={470} size={86} color="#fff4e6" scale={0.6 + 0.4 * k} rot={-4} />}
      {via && t >= viaT + 0.45 && <Big text={"NEGATIVA"} y={590} size={92} color={red ? "#ff6b6b" : "#e9b44c"} rot={3} scale={0.6 + 0.4 * easeOut(ramp(t, viaT + 0.45, viaT + 0.65))} />}
      {t >= layerT && t < layerT + 1.6 && <Big text={"-1 LAYER"} y={700} size={70} color="#2f8f8a" opacity={1 - ramp(t, layerT + 1.2, layerT + 1.6)} scale={0.9 + 0.1 * easeOut(ramp(t, layerT, layerT + 0.2))} />}
      <Flash amount={pulse(t, 10, DOWNBEATS) * 0.12} />
    </>
  );
}

// Scene 5 (49 - 79.9): five seconds to make somebody laugh, the "too"s, smaller, bigger, the opposite
function Exercises({ t }: { t: number }) {
  const sw = between(t, 50.5, 54.5);
  const faces = between(t, 54.5, 56.5);
  const stare = between(t, 56.5, 58.0);
  const toos = between(t, 58.0, 65.4);
  const small = between(t, 65.4, 67.6);
  const big = between(t, 67.6, 69.0);
  const still = between(t, 69.0, 70.7);
  const degree = between(t, 70.7, 72.6);
  const opposite = between(t, 72.6, 76.2);
  let c = cam(1.4, 90, 6);
  if (faces) c = cam(1.9, 46 + (t - 54.5) * 20, 8);
  if (stare) c = { zoom: 3.4, cx: 150, cy: FEET - 34 };
  if (big) c = cam(1.0, 90, 10);
  const heroX = 90;
  let pose = "stand", face: Face = "grin", scale = 1, rot = 0;
  if (t < 50.5) { pose = dance(t, ["armsup", "jump"]); }
  else if (sw) { pose = dance(t, ["jump", "shrug", "point", "armsup"]); face = "grin"; }
  else if (faces || stare) { pose = "stand"; face = "flat"; }
  else if (toos) {
    const k = t < 59.8 ? 0 : t < 61.4 ? 1 : t < 63.6 ? 2 : 3;
    pose = ["point", "jump", "armsup", "slump"][k]; face = (["side", "grin", "grin", "sad"] as Face[])[k];
  } else if (small) { scale = 0.5; pose = "shrug"; }
  else if (big) { scale = 2; pose = "armsup"; }
  else if (still) { pose = "stand"; face = "flat"; }
  else if (degree) { pose = walkPose(t); face = "smile"; }
  else if (opposite) { pose = Math.floor(t / 0.46) % 2 ? "jump" : "armsup"; rot = t < 74.4 ? 180 : 0; face = "grin"; }
  const countdown = sw ? Math.max(0, 5 - Math.floor((t - 50.5) / 0.8)) : -1;
  const tooProp = t < 59.8 ? "calculator" : t < 61.4 ? "sweat" : t < 63.6 ? "trophy" : "trophy";
  const audience = [0, 1, 2, 3, 4];
  const sad = t >= 63.6;
  return (
    <Stage bg="bg_studio_day" {...c}>
      {audience.map((i) => (
        <Spr key={i} name={mate(i, t, "chair", sw ? (Math.floor(t * 2 + i) % 3 === 0 ? "smile" : "flat") : "flat")} x={22 + i * 22 + (i > 2 ? 22 : 0) - (i === 2 ? 0 : 0)} y={FEET - 12} />
      ))}
      <Spr name={teacher(t, "chair", "flat")} x={152} y={FEET - 10} flip />
      {stare && <Spr name="spark" x={146 + (t * 10) % 6} y={FEET - 40} anchor="center" opacity={Math.floor(t * 10) % 2 ? 1 : 0.4} />}
      {faces && <Spr name="cricket" x={80 + Math.sin(t * 3) * 6} y={FEET + 4} />}
      <Spr name={hero(t, pose, face)} x={heroX + (degree ? Math.sin(t * 4) * 4 : 0)} y={FEET + 4 - (rot ? 44 * scale : 0)} scale={scale} rot={rot} />
      {toos && <Spr name={tooProp} x={heroX + 16} y={tooProp === "trophy" && sad ? FEET + 2 : FEET - 22} anchor="center" rot={sad ? 90 : 0} />}
      {degree && <Spr name="diploma" x={heroX + 24 + Math.sin(t * 6) * 3} y={FEET - 30} anchor="center" />}
      {degree && <div style={{ position: "absolute", left: Math.round(heroX + 24 + Math.sin(t * 6) * 3), top: 0, width: 1, height: FEET - 34, background: "#1b1325" }} />}
      {sw && countdown >= 0 && <Spr name="stopwatch" x={90} y={FEET - 60} anchor="center" scale={1} />}
      {sw && <PText x={90} y={FEET - 92} size={16} color="#e9b44c" font={TITLE_FONT}>{String(countdown)}</PText>}
      {sw && sinceBeat(t) < 0.25 && <PText x={70 + (beatIndex(t) % 3) * 20} y={FEET - 76} size={5} color="#fff4e6">ha?</PText>}
    </Stage>
  );
}
function ExercisesOverlay({ t }: { t: number }) {
  const stamps: [number, number, string, number][] = [[58.6, 59.8, "TOO CLEVER", -8], [60.3, 61.4, "TOO DESPERATE", 6], [62.0, 63.6, "TOO COMFY", -5], [64.2, 65.4, "TOO SAD", 7], [66.0, 67.6, "BIGGER", -6], [68.2, 69.0, "SMALLER", 5], [69.6, 70.7, "STOP ACTING", -4]];
  return <>{stamps.map(([a, b, s, r], k) => <Stamp key={k} t={t} t0={a} t1={b} text={s} rot={r} size={52} y={520} />)}</>;
}

// Scene 6 (76.2 - 79.9): finding yourself outside the classroom door
function Hallway({ t }: { t: number }) {
  const p = ramp(t, 76.2, 78.0);
  const c = cam(1.7, 120, 6);
  const hug = t >= 78.0;
  return (
    <Stage bg="bg_hall_day" {...c}>
      {/* the old you, waiting by the door in the coat and hat */}
      <Spr name={`hero_${hug ? "armsup" : "stand"}_4s_${hug ? "grin" : blinking(t) ? "blink" : "smile"}`} x={146} y={FEET} flip />
      <Spr name={hero(t, p < 1 ? walkPose(t) : "armsup", "grin")} x={96 + p * 34} y={FEET + 2} />
      {hug && [0, 1, 2].map((k) => <Spr key={k} name="heart" x={138 + k * 6} y={FEET - 48 - (t - 78) * 20 - k * 4} opacity={1 - ramp(t, 78.6, 79.9)} anchor="center" />)}
    </Stage>
  );
}

// Scene 7 (95.6 - 127.6): the ensemble's year: falls, blows, offers, partners, silence, masks, underwear
function Ensemble({ t }: { t: number }) {
  const fall = between(t, 97.7, 100.1);
  const blow = between(t, 100.1, 102.0);
  const offer = between(t, 102.0, 105.2);
  const partners = between(t, 105.2, 107.5);
  const share = between(t, 107.5, 109.4);
  const smile = between(t, 109.4, 112.5);
  const moment = between(t, 112.5, 116.1);
  const silence = between(t, 116.1, 119.8);
  const masks = between(t, 119.8, 123.4);
  const vuln = t >= 123.4;
  let c = cam(1.5, 90, 6);
  if (smile) c = { zoom: 1.5 + 2.2 * easeInOut(ramp(t, 109.4, 110.8)), cx: 90, cy: FEET - 30 };
  if (silence) c = cam(1.1, 90, 0);
  if (vuln) c = cam(1.5 + 0.5 * easeInOut(ramp(t, 125.6, 127.6)), 90, 6);
  let pose = "stand", face: Face = "smile", rot = 0, dx = 0, dy = 0;
  if (t < 97.7) { pose = "armsup"; face = "grin"; }
  else if (fall) { const k = easeInOut(ramp(t, 97.9, 99.0)); rot = -80 * k; dx = -10 * k; dy = 6 * k; face = "flat"; }
  else if (blow) { pose = "slump"; face = t < 100.6 ? "shock" : "sad"; rot = t < 100.6 ? Math.sin((t - 100.1) * 40) * 12 : 0; }
  else if (offer) { pose = t < 103.6 ? "point" : "shrug"; face = t < 103.6 ? "grin" : "flat"; }
  else if (partners) { pose = dance(t, ["armsup", "point"]); face = "smile"; }
  else if (share) { pose = "armsup"; face = "grin"; }
  else if (smile) { pose = "stand"; face = t < 110.8 ? "grin" : "tired"; }
  else if (moment) { pose = t < 114.5 ? "stand" : "shrug"; face = t < 114.5 ? "shock" : "grin"; }
  else if (silence) { pose = "slump"; face = "flat"; }
  else if (masks) { pose = "stand"; face = t < 121.8 ? "grin" : "sad"; }
  else if (vuln) { pose = t < 125.6 ? "stand" : "hide"; face = t < 125.6 ? "flat" : "shock"; }
  const mates = [0, 1, 2, 3];
  const offerP = ramp(t, 103.6, 105.2);
  return (
    <Stage bg="bg_studio_afternoon" {...c} shakeX={blow && t < 100.6 ? Math.sin(t * 80) * 1.2 : 0}>
      {/* the class around the hero */}
      {mates.map((i) => {
        let x = [40, 66, 114, 140][i], y = FEET - 6, mp = "stand", mf = "smile", flip = x > 90;
        if (fall) { mp = i < 2 ? "armsup" : "stand"; x = i < 2 ? [58, 70][i] : x; }
        if (partners && i === 2) { x = 112; mp = dance(t, ["armsup", "point"]); flip = true; }
        if (share) { x = 90 + (x - 90) * 0.5; mp = "armsup"; mf = "sing"; }
        if (smile) { mp = "slump"; mf = "tired"; }
        if (silence) { mp = "sit"; mf = "tired"; }
        if (vuln) { mf = t >= 125.6 ? "shock" : "flat"; mp = "stand"; }
        if (blow && i === 2) { x = 104; mp = t < 100.6 ? "point" : "shrug"; flip = true; mf = "shock"; }
        return <Spr key={i} name={mate(i, t, mp, mf)} x={x} y={y} flip={flip} />;
      })}
      {silence && [0, 1].map((k) => <Spr key={k} name="zzz" x={[40, 140][k] + Math.sin(t * 2 + k) * 2} y={FEET - 40 - ((t * 8 + k * 5) % 10)} anchor="center" />)}
      {silence && <Spr name="tumbleweed" x={-10 + (t - 116.1) * 55} y={FEET + 4 - Math.abs(Math.sin(t * 7)) * 5} rot={(t - 116.1) * 400} />}
      {silence && <Spr name="cricket" x={150} y={FEET + 8} />}
      {vuln && <Spr name="spotcone" x={90} y={FEET + 3} opacity={0.25 * ramp(t, 123.4, 124.0)} />}
      <Spr name={hero(t, pose, face)} x={90 + dx} y={FEET + 2 + dy} rot={rot} />
      {blow && t < 100.9 && <Spr name="pow" x={98} y={FEET - 30} anchor="center" scale={1} />}
      {offer && <Spr name="balloon" x={106 + offerP * 30} y={FEET - 18 - offerP * 150} />}
      {moment && t >= 114.5 && <Spr name="box" x={100} y={FEET - 14} anchor="center" />}
      {moment && <Burst t={t} t0={114.5} x={100} y={FEET - 14} n={14} spread={40} life={0.7} />}
      {moment && t < 114.5 && <Spr name="spark" x={90 + Math.sin(t * 3) * 20} y={FEET - 64} anchor="center" />}
      {smile && t >= 110.8 && <Spr name="sweat" x={96} y={FEET - 38 + ((t * 10) % 4)} anchor="center" />}
      {masks && (() => {
        const sw = Math.sin((t - 119.8) * 3.4) * 30;
        return (
          <>
            <div style={{ position: "absolute", left: 90, top: 34, width: 1, height: 30, background: "#1b1325", transform: `rotate(${sw}deg)`, transformOrigin: "50% 0" }} />
            <Spr name={t < 121.8 ? "mask_comedy" : "mask_tragedy"} x={90 - Math.sin((sw * Math.PI) / 180) * 30} y={34 + Math.cos((sw * Math.PI) / 180) * 30} anchor="center" scale={1} />
          </>
        );
      })()}
      {/* the blacks fall away at "underwear" */}
      {t >= 125.6 && t < 127.4 && <Spr name="blacks" x={90 + (t - 125.6) * 30} y={FEET - 20 - (t - 125.6) * 80} rot={(t - 125.6) * 300} anchor="center" />}
      <Burst t={t} t0={125.6} x={90} y={FEET - 20} n={18} spread={60} life={0.8} colors={["#f08fb0", "#e8504a", "#fff4e6"]} />
    </Stage>
  );
}

// Scene 8 (127.6 - 142.3): the bridge: notes, notes, notes
const NOTE_POS: [number, number, number, string][] = [
  [250, 360, -6, "#e9b44c"], [690, 400, 5, "#f08fb0"], [300, 560, 4, "#e8504a"], [760, 600, -5, "#e9b44c"],
  [240, 820, -3, "#f08fb0"], [800, 830, 6, "#e9b44c"], [520, 470, -2, "#e8504a"], [280, 1080, 5, "#e9b44c"],
  [790, 1080, -4, "#f08fb0"], [540, 700, 3, "#e9b44c"], [250, 1340, -5, "#e8504a"], [800, 1330, 4, "#f08fb0"],
  [520, 1200, -3, "#e9b44c"], [540, 1560, 2, "#e8504a"],
];
function Bridge({ t }: { t: number }) {
  const br = LINES.filter((l) => l.section === "BR");
  const z = 1.6 + 0.08 * pulse(t, 8);
  const sh = sinceBeat(t) < 0.08 ? 1 : 0;
  const line = br.filter((l) => l.start - 0.1 <= t).length;
  const poses = ["armsup", "shrug", "jump", "slump", "point", "shrug", "armsup", "point", "jump", "shrug", "point", "armsup", "jump", "slump"];
  return (
    <Stage bg="bg_void" zoom={z} cx={90} cy={FEET - 30} shakeX={sh * (beatIndex(t) % 2 ? 1 : -1)}>
      <Spr name="spotcone" x={90} y={FEET + 3} opacity={0.18} />
      <Spr name={teacher(t, line % 2 ? "point" : "shrug", "shock")} x={136} y={FEET} flip />
      <Spr name={hero(t, poses[Math.max(0, line - 1) % poses.length], line % 3 === 0 ? "shock" : "flat", { sing: false })} x={80} y={FEET + 2} />
    </Stage>
  );
}
function BridgeNotes({ t }: { t: number }) {
  const br = LINES.filter((l) => l.section === "BR");
  return (
    <>
      {br.map((l, k) => {
        if (t < l.start - 0.08) return null;
        const [x, y, r, col] = NOTE_POS[k % NOTE_POS.length];
        const p = easeOut(ramp(t, l.start - 0.08, l.start + 0.06));
        const latest = br.filter((m) => m.start - 0.08 <= t).length - 1 === k;
        return (
          <div key={k} style={{ position: "absolute", left: x - 230, top: y - 70, width: 460, transform: `rotate(${r}deg) scale(${1.5 - 0.5 * p})`, opacity: p * (latest ? 1 : 0.92) }}>
            <div style={{ background: col, border: "8px solid #1b1325", boxShadow: "12px 12px 0 rgba(27,19,37,0.6)", padding: "22px 24px 18px", textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: l.text.length > 18 ? 46 : 62, lineHeight: 1.05, color: "#1b1325" }}>{l.text.toUpperCase()}</div>
          </div>
        );
      })}
      <Flash amount={pulse(t, 12) * 0.1} color="#ff6b6b" />
    </>
  );
}

// Scene 9 (142.3 - 157.4): the frantic chorus; the last thing taken off
function Frantic({ t }: { t: number }) {
  const notesT = 147.6, againT = 149.6, endT = 151.5, viaT = 153.3, lastT = 155.3;
  const ending = between(t, endT, viaT);
  const last = t >= lastT;
  let c = cam(1.4 + pulse(t, 7, DOWNBEATS) * 0.06, 90, 6);
  if (ending) c = { zoom: 3.2, cx: 90, cy: 76 };
  if (last) c = { zoom: 1.5 + 1.6 * easeInOut(ramp(t, lastT, lastT + 1.6)), cx: 90, cy: FEET - 30 };
  const spin = ending ? (t - endT) * 2200 : 0;
  const eyes = [[20, 60], [50, 46], [130, 46], [160, 60], [30, 120], [150, 120], [70, 100], [110, 100]];
  const pose = last ? "stand" : ending ? "slump" : dance(t, ["jump", "shrug", "armsup", "slump"]);
  const face: Face = last ? (t >= maskOffAt ? "flat" : "smile") : "shock";
  const maskP = ramp(t, maskOffAt, maskOffAt + 1.0);
  return (
    <Stage bg="bg_studio_red" {...c} shakeX={!last && sinceBeat(t) < 0.06 ? 1 : 0}>
      {!last && eyes.map(([x, y], k) => <Spr key={k} name={blinking(t, k) ? "eye_shut" : "eye_open"} x={x} y={y} anchor="center" />)}
      {ending && <div style={{ position: "absolute", left: 90, top: 64, width: 1, height: 8, background: "#1b1325", transform: `rotate(${spin}deg)`, transformOrigin: "50% 100%" }} />}
      {ending && <div style={{ position: "absolute", left: 90, top: 66, width: 1, height: 6, background: "#e8504a", transform: `rotate(${spin / 12}deg)`, transformOrigin: "50% 100%" }} />}
      {!last && [0, 1, 2, 3, 4].map((i) => <Spr key={i} name={mate(i, t, dance(t, ["point", "shrug"], i), "shock")} x={[20, 42, 138, 160, 116][i]} y={FEET - 10} flip={i < 2 ? false : true} />)}
      {!last && <Spr name={teacher(t, "point", "shock")} x={150} y={FEET} flip />}
      {last && <Spr name="spotcone" x={90} y={FEET + 3} opacity={0.3} />}
      <Spr name={hero(t, pose, face, { sing: !last })} x={90} y={FEET + 2} />
      {/* the painted-on smile comes off */}
      {last && t < maskOffAt && <Spr name="mask_smile" x={90} y={FEET - 33} anchor="center" />}
      {t >= maskOffAt && maskP < 1 && <Spr name="mask_smile" x={90 + maskP * 10} y={FEET - 33 + maskP * maskP * 40} anchor="center" rot={maskP * 120} />}
      {/* notes on notes */}
      {between(t, notesT, againT + 1.5) && [0, 1, 2, 3, 4, 5].map((k) => {
        const s = notesT + k * 0.3;
        if (t < s) return null;
        return <Spr key={k} name={["sticky_y", "sticky_p", "sticky_r"][k % 3]} x={70 + (k % 3) * 20} y={FEET - 40 - Math.floor(k / 3) * 9 - k} anchor="center" rot={(k % 2 ? 1 : -1) * 8} />;
      })}
    </Stage>
  );
}
function FranticOverlay({ t }: { t: number }) {
  const againT = 149.6, endT = 151.5;
  const take = clamp(beatIndex(t) - beatIndex(againT) + 6, 6, 9);
  return (
    <>
      {between(t, 144.2, 147.6) && <Big text={"$$$"} y={580} size={120} color="#ff6b6b" scale={1 + pulse(t, 8) * 0.15} />}
      {between(t, againT, endT) && <Big text={`TAKE ${take}`} y={560} size={96} color="#ff6b6b" scale={1 + pulse(t, 10) * 0.2} />}
      {between(t, 153.3, 155.3) && <Big text={"NEGATIVA"} y={560} size={92} color="#ff6b6b" rot={Math.sin(t * 30) * 3} />}
      <Flash amount={between(t, 142.3, 155.3) ? pulse(t, 9) * 0.16 : 0} color="#ff3b3b" />
    </>
  );
}

// Scene 10 (157.4 - 191.5): the hallway at night
function Tired({ t }: { t: number }) {
  const standing = between(t, 165.7, 173.2);
  const z = 1.7 + 0.6 * ramp(t, 157.4, 189);
  const c = cam(z, 86, 4);
  const pose = standing ? "slump" : "sit";
  const face: Face = t > 180.7 && t < 182.4 ? "smile" : "tired";
  const doorsSwap = t > 175.1 ? Math.floor((t - 175.1) / 0.6) % 2 : 0;
  return (
    <Stage bg="bg_hall_night" {...c}>
      {/* the impulse becomes a trick */}
      {between(t, 162.1, 164.1) && <Spr name="spark" x={104 + Math.sin(t * 3) * 3} y={FEET - 40} anchor="center" />}
      {between(t, 164.1, 165.7) && <><Spr name="tophat" x={104} y={FEET - 30} anchor="center" /><Spr name="rabbit" x={104} y={FEET - 34 - easeOut(ramp(t, 164.1, 164.5)) * 6} /></>}
      {/* zzz that don't work */}
      {between(t, 158.6, 162.1) && [0, 1, 2].map((k) => {
        const dt = (t - 158.6 - k * 0.8) % 2.4;
        if (t - 158.6 - k * 0.8 < 0) return null;
        return <Spr key={k} name="zzz" x={96 + dt * 8} y={FEET - 36 - dt * 14} anchor="center" opacity={t > 160.5 ? 1 - ramp(t, 160.5, 161.2) : 1 - dt / 2.4} />;
      })}
      {between(t, 167.8, 169.4) && <Spr name="calculator" x={106} y={FEET - 58} anchor="center" />}
      {/* the freedom factory */}
      {between(t, 169.4, 173.2) && <>
        <Spr name="gear" x={54} y={150} anchor="center" rot={t * 200} />
        <Spr name="gear" x={63} y={144} anchor="center" rot={-t * 200} />
        {[0, 1, 2, 3].map((k) => <Spr key={k} name="freebox" x={((t - 169.4) * 30 + k * 30) % 120 + 50} y={162} anchor="center" />)}
        <div style={{ position: "absolute", left: 40, top: 166, width: 120, height: 2, background: "#1b1325" }} />
        <PText x={110} y={170} size={5} color="#9fe39d" w={50}>FREEDOM</PText>
      </>}
      {/* two identical doors */}
      {between(t, 173.2, 176.9) && [0, 1].map((k) => {
        const lab = (k + doorsSwap) % 2 ? "COMPLIANCE" : "COURAGE";
        const x = k ? 112 : 62;
        return (
          <React.Fragment key={k}>
            <div style={{ position: "absolute", left: x - 12, top: 152, width: 24, height: 36, background: "#8a4f2c", border: "1px solid #1b1325" }} />
            <PText x={x} y={190} size={4.2} color="#fff4e6">{lab}</PText>
          </React.Fragment>
        );
      })}
      {between(t, 176.9, 178.7) && <Spr name="metronome" x={110} y={FEET - 40} anchor="center" rot={Math.sin(t * 8) * 25} />}
      {between(t, 178.7, 180.7) && <PText x={110} y={FEET - 60} size={8} color="#9fb4ff">shhh</PText>}
      {/* the funny thing, squeezed */}
      {between(t, 180.7, 184.4) && (() => {
        const sq = ramp(t, 182.4, 183.6);
        return <PText x={108} y={FEET - 64} size={12 * (1 - 0.7 * sq)} color="#e9b44c" font={TITLE_FONT} opacity={t > 183.9 ? 0 : 1} w={80}>HA</PText>;
      })()}
      {between(t, 182.4, 184.0) && [-1, 1].map((d) => <Spr key={d} name="hand_red" x={108 + d * (14 - 8 * ramp(t, 182.4, 183.6))} y={FEET - 56} anchor="center" flip={d > 0} />)}
      <Burst t={t} t0={183.7} x={108} y={FEET - 56} n={14} spread={40} life={0.6} />
      {/* the receipt */}
      {between(t, 184.4, 191.6) && <div style={{ position: "absolute", left: 128, top: 0, width: 18, height: Math.round(10 + 90 * easeOut(ramp(t, 184.4, 186.2))), background: "#fff4e6", border: "1px solid #1b1325", overflow: "hidden" }}>
        {[...Array(14)].map((_, k) => <div key={k} style={{ position: "absolute", left: 3, top: 4 + k * 7, width: 4 + (k * 5) % 9, height: 1, background: "#9a95a6" }} />)}
      </div>}
      <Spr name={hero(t, pose, face, { sing: false })} x={86} y={FEET + 4} />
    </Stage>
  );
}
function TiredOverlay({ t }: { t: number }) {
  return (
    <>
      <Stamp t={t} t0={186.6} t1={190.8} text={"PREREQUISITE ✓"} size={62} y={600} rot={-6} color="#e8504a" font={FONT} />
    </>
  );
}

// Scene 11 (191.5 - 202): the coda, in silence: the entrance worth remembering
const CODA: [number, number, string][] = [
  [191.7, 193.7, "So I walked into the classroom,"],
  [193.7, 195.6, "raised my middle finger,"],
  [195.6, 197.4, "opened up the window wide,"],
  [197.4, 199.2, "and climbed to the other side."],
  [199.6, 202.0, "I went home for the day."],
];
function Coda({ t }: { t: number }) {
  const walkIn = ramp(t, 191.7, 193.5);
  const finger = between(t, 193.7, 195.6);
  const toWindow = ramp(t, 195.6, 197.0);
  const climb = ramp(t, 197.4, 199.0);
  const open = t >= 196.4;
  const heroX = t < 195.6 ? 20 + walkIn * 60 : 80 + toWindow * 62 + climb * 6;
  const heroY = FEET + 2 - climb * 66 - (climb > 0.6 ? (climb - 0.6) * 0 : 0);
  const gone = climb >= 0.98;
  const pose = t < 193.5 ? walkPose(t) : finger ? "fingerup" : toWindow < 1 && t >= 195.6 ? walkPose(t) : climb > 0 ? "armsup" : "stand";
  const face: Face = finger ? "flat" : climb > 0 ? "grin" : "flat";
  const c = t >= 199.4 ? { zoom: 1.6, cx: 142, cy: 120 } : cam(1.4, 90 + toWindow * 30, 6);
  return (
    <Stage bg={open ? "bg_studio_open" : "bg_studio_dawn"} {...c}>
      {[0, 1, 2, 3].map((i) => <Spr key={i} name={mate(i, t, "chair", finger ? "shock" : climb > 0 ? "shock" : "flat")} x={[22, 44, 66, 104][i]} y={FEET - 12} />)}
      <Spr name={teacher(t, finger || climb > 0 ? "shrug" : "chair", finger || climb > 0 ? "shock" : "flat")} x={164} y={FEET - 6} flip />
      {!gone && <Spr name={`hero_${pose}_0_${face}`} x={heroX} y={heroY} />}
      {finger && <div style={{ position: "absolute", left: heroX + 4, top: FEET - 52, width: 9, height: 9, background: "repeating-conic-gradient(#f2c39b 0% 25%, #d99a74 0% 50%) 0 0 / 3px 3px", border: "1px solid #1b1325" }} />}
      {finger && <PText x={heroX + 9} y={FEET - 62} size={4} color="#fff4e6">CENSORED</PText>}
      {t >= 199.0 && <Burst t={t} t0={199.0} x={150} y={110} n={22} spread={60} life={1.2} colors={["#ffd1a1", "#ff9e8a", "#fff4e6", "#e9b44c"]} />}
    </Stage>
  );
}
function CodaText({ t }: { t: number }) {
  const cur = CODA.find(([a, b]) => t >= a && t < b);
  if (!cur) return null;
  const [a, b, s] = cur;
  const n = Math.floor(clamp((t - a) / 0.9) * s.length);
  const last = s === CODA[CODA.length - 1][2];
  return (
    <div style={{ position: "absolute", left: 54, top: 1150, width: 972, opacity: 1 - (last ? 0 : ramp(t, b - 0.12, b)) }}>
      <div style={{ display: "inline-block", marginLeft: 36, background: "#ffd1a1", color: "#1b1325", fontFamily: FONT, fontWeight: 700, fontSize: 34, padding: "8px 20px 4px", border: "6px solid #1b1325", borderBottom: "none" }}>{last ? "THE END" : "YOU, LATER"}</div>
      <div style={{ background: "rgba(27,19,37,0.92)", border: "6px solid #1b1325", boxShadow: "inset 0 0 0 6px #6b4a7a", padding: "30px 42px 36px", minHeight: 150 }}>
        <div data-raea-role="caption" style={{ fontFamily: FONT, fontWeight: 700, fontSize: 64, lineHeight: 1.15, color: "#fff4e6", fontStyle: last ? "normal" : "normal" }}>{s.slice(0, n)}</div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ the title
function Title({ t }: { t: number }) {
  if (t > 6.2) return null;
  const inK = easeOut(ramp(t, 0.05, 0.6));
  const out = ramp(t, 5.6, 6.2);
  return (
    <div style={{ position: "absolute", left: 0, top: 250 - out * 60, width: 1080, opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 40, top: -30, width: 1000, height: 330, background: "rgba(27,19,37,0.85)", border: "6px solid #1b1325", boxShadow: "inset 0 0 0 6px #4a3a60" }} />
      <Big text={"NINE AM"} y={0} size={104} color="#e9b44c" scale={0.7 + 0.3 * inK} />
      <Big text={"AT ACTING SCHOOL"} y={150} size={56} color="#fff4e6" scale={0.7 + 0.3 * inK} />
      {t < 1.35 && Math.floor(t * 4) % 2 === 0 && <Big text={"PRESS START"} y={260} size={36} color="#fff4e6" font={FONT} />}
    </div>
  );
}

// ------------------------------------------------------------------ the whole piece
function Video() {
  const t = useT();
  let scene: React.ReactNode, over: React.ReactNode = null, box = true, red = false, night = false;
  if (t < 12.4) scene = <Arrival t={t} />;
  else if (t < 23.3) scene = <Training t={t} />;
  else if (t < 32.9) scene = <Threshold t={t} />;
  else if (t < 49.6) { scene = <Chorus t={t} t0={32.9} bg="bg_studio_morning" halfT={34.9} eyesT={36.9} nobodyT={38.4} againT={40.1} findT={42.1} viaT={44.0} layerT={45.9} item="coat" />; over = <ChorusOverlay t={t} t0={32.9} viaT={44.0} layerT={45.9} />; }
  else if (t < 76.2) { scene = <Exercises t={t} />; over = <ExercisesOverlay t={t} />; }
  else if (t < 79.9) scene = <Hallway t={t} />;
  else if (t < 97.7) { scene = <Chorus t={t} t0={79.9} bg="bg_studio_day" halfT={81.8} eyesT={84.1} nobodyT={85.5} againT={87.5} findT={89.4} viaT={91.2} layerT={93.0} item="sweater" />; over = <ChorusOverlay t={t} t0={79.9} viaT={91.2} layerT={93.0} />; }
  else if (t < 127.6) scene = <Ensemble t={t} />;
  else if (t < 142.3) { scene = <Bridge t={t} />; over = <BridgeNotes t={t} />; box = false; red = true; }
  else if (t < 157.4) { scene = <Frantic t={t} />; over = <FranticOverlay t={t} />; red = true; }
  else if (t < SONG_END) { scene = <Tired t={t} />; over = <TiredOverlay t={t} />; night = true; }
  else { scene = <Coda t={t} />; over = <CodaText t={t} />; box = false; }
  const hudHidden = 1 - ramp(t, 5.6, 6.4);
  return (
    <AbsoluteFill style={{ background: "#1b1325", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      {scene}
      {over}
      <Hud t={t} layers={layersAt(t)} dignity={dignityAt(t)} tuition={tuitionAt(t)} day={dayAt(t)} hidden={hudHidden} red={red} />
      {box && <LyricBox t={t} red={red} night={night} />}
      <Title t={t} />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <Composition id="nine-am" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(CODA_END * FPS)} />
));

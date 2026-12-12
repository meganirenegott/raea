// THE GREATEST SHOW AT 9 AM (GILDED JUNK): a rococo x DIY circus punk music video for "Nine AM at Acting School".
// A big top made of cardboard and tape, sprayed gold. Pip loses one layer per chorus and the gilt frame tears with it.
// The Glue Cherub on the follow-spot is me: I gild everything, until I learn to put the glue gun down.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile } from "raea";
import {
  BEATS, DOWNBEATS, LINES, Flash, Fonts, Marquee, Poster, Programme, PText, Spr, Stage, Sunburst, SW, Ransom, GiltFrame, Grain, Tape, DRIP, GOTH, SCRIPT,
  backOut, beatIndex, between, clamp, easeIn, easeInOut, easeOut, hasSprite, hop, pulse, ramp, sinceBeat, useT, FONT, POSTER,
} from "./lib";

const FPS = 30;
const END = 264.4;
const FEET = 222;
const cam = (z: number, x = 90, lift = 0) => ({ zoom: z, cx: x, cy: FEET - 25 / z - lift });

// ------------------------------------------------------------------ small helpers
const rnd = (i: number, s = 1) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const ALLW = LINES.flatMap((l) => l.words.map((w) => w.t)).sort((a, b) => a - b);
const mouth = (t: number) => sinceBeat(t, ALLW) < 0.17;
const blinkAt = (t: number, seed = 0) => (t + seed * 0.77) % 3.3 < 0.13;
const walkPose = (t: number, rate = 4.4) => (Math.floor(t * rate) % 2 ? "walk1" : "walk2");
const W = (i: number) => LINES[i].words;
const S = (i: number) => LINES[i].start;
function keys(t: number, k: [number, number][]) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [a, va] = k[i - 1], [b, vb] = k[i]; return va + (vb - va) * ((t - a) / (b - a)); }
  return k[k.length - 1][1];
}
const beatsIn = (a: number, b: number) => BEATS.filter((x) => x >= a && x < b);

// Pip loses a layer per chorus: hat (and shoes), jacket, collar, suit, nose.
const LAYER_T = [25.6, 46.0, 93.3, 125.0, 154.3];
function outfit(t: number) {
  if (t < 23.7) return "4sn";
  if (t < LAYER_T[0]) return "4n";
  if (t < LAYER_T[1]) return "3n";
  if (t < LAYER_T[2]) return "2n";
  if (t < LAYER_T[3]) return "1n";
  if (t < LAYER_T[4]) return "0n";
  return "0";
}
const removedAt = (t: number) => LAYER_T.filter((x) => t >= x).length;
function pip(t: number, pose = "stand", face = "smile", o?: string, sing = false) {
  const oo = o ?? outfit(t);
  let f = face;
  if (sing && mouth(t)) f = "sing";
  else if ((f === "smile" || f === "flat" || f === "grin") && blinkAt(t)) f = "blink";
  let n = `pip_${pose}_${oo}_${f}`;
  if (!hasSprite(n)) n = `pip_${pose}_${oo}_smile`;
  if (!hasSprite(n)) n = `pip_stand_${oo}_smile`;
  return n;
}
function tr(kind: string, t: number, pose = "stand", face = "smile", sing = false, seed = 1) {
  let f = face;
  if (sing && mouth(t)) f = "sing";
  else if ((f === "smile" || f === "flat" || f === "grin") && blinkAt(t, seed)) f = "blink";
  let n = `${kind}_${pose}_${f}`;
  if (!hasSprite(n)) n = `${kind}_${pose}_smile`;
  if (!hasSprite(n)) n = `${kind}_stand_smile`;
  return n;
}
function rm(t: number, pose = "stand", face = "flat", mega = false) {
  let f = face;
  if ((f === "flat" || f === "smile" || f === "grin") && blinkAt(t, 3)) f = "blink";
  let n = `${mega ? "rmm" : "rm"}_${pose}_${f}`;
  if (!hasSprite(n)) n = `${mega ? "rmm" : "rm"}_stand_${f}`;
  if (!hasSprite(n)) n = `rm_stand_flat`;
  return n;
}
const TROUPE = ["strong", "juggler", "tight", "fire", "uni"];

// ------------------------------------------------------------------ reusable stage bits
function Crowd({ t, red = false, eyes = false, gasp = false, grey = false, mad = 1 }: { t: number; red?: boolean; eyes?: boolean; gasp?: boolean; grey?: boolean; mad?: number }) {
  const bi = beatIndex(t);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 320, filter: grey ? "grayscale(1) brightness(0.7)" : undefined }}>
      {[0, 1, 2, 3].map((r) => {
        const up = (bi + r) % 2 === 0 ? -Math.round(hop(t) * 2 * mad) : 0;
        return <Spr key={r} name={`${red ? "crowdred" : "crowd"}${r}`} x={0} y={143 + 12 * r + up + (gasp ? -2 : 0)} anchor="topleft" />;
      })}
      {eyes && [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const shut = (Math.floor(t * 2.3 + i * 0.37 + r * 0.6) % 6) === 0;
        return <Spr key={`${r}-${i}`} name={shut ? "eye_shut" : "eye_open"} x={8 + i * 27 + (r % 2) * 12} y={143 + 12 * r - 1} anchor="topleft" scale={0.62} />;
      }))}
      {gasp && [1, 2, 3, 4].map((i) => <PText key={i} x={26 + i * 25.6} y={128 + (i % 2) * 10 - Math.round(hop(t) * 2)} size={12} color="#f2c14e" w={20}>!</PText>)}
    </div>
  );
}

function Burst({ t, t0, x, y, n = 14, kinds = ["star", "coin", "heart"], spread = 70, up = 80, dur = 1.6, seed = 1, scale = 1 }: { t: number; t0: number; x: number; y: number; n?: number; kinds?: string[]; spread?: number; up?: number; dur?: number; seed?: number; scale?: number }) {
  const lt = t - t0;
  if (lt < 0 || lt > dur) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i, seed) * Math.PI * 2;
        const vx = Math.cos(a) * spread * (0.4 + rnd(i, seed + 2) * 0.8);
        const vy = -up * (0.5 + rnd(i, seed + 3) * 0.8);
        return <Spr key={i} name={kinds[i % kinds.length]} x={x + vx * lt} y={y + vy * lt + 110 * lt * lt} anchor="center" rot={lt * 400 * (i % 2 ? 1 : -1)} scale={scale * (0.6 + rnd(i, seed + 4) * 0.5)} opacity={1 - ramp(lt, dur * 0.7, dur)} />;
      })}
    </>
  );
}

// the spotlight cone, in stage coordinates (top of the cone at y - 200)
const Cone = ({ x, y = FEET + 3, o = 0.24, s = 1 }: { x: number; y?: number; o?: number; s?: number }) => <Spr name="spotcone" x={x} y={y} opacity={o} scale={s} />;

// me: the Glue Cherub on the follow-spot, in screen coordinates; its beam aims at (ax, ay).
// Until the entrance in verse 5 I hold a hot-glue gun and drip gold leaf on everything; then I put it down.
const GUN_DOWN = 227.6;
function Rig({ t, x = 925, y = 700, mood = "idle", aim, on = true, scale = 11, beam = 0.26, wave = false }: { t: number; x?: number; y?: number; mood?: string; aim?: [number, number]; on?: boolean; scale?: number; beam?: number; wave?: boolean }) {
  const bob = Math.round(Math.sin(t * 5) * 6 + (mood === "cheer" ? -hop(t) * 18 : 0));
  const free = t > GUN_DOWN;
  let face = mood;
  if (mood === "idle" && blinkAt(t, 5)) face = "blink";
  if (wave) face = Math.floor(t * 4) % 2 ? "cheer" : "idle";
  if (free && (face === "idle" || face === "cheer")) face = "free";
  const lx = x - scale * 9, ly = y + bob;
  const flap = 1 + 0.08 * Math.sin(t * 26);
  let beamEl: React.ReactNode = null;
  if (on && aim) {
    const dx = aim[0] - lx, dy = aim[1] - ly;
    const len = Math.hypot(dx, dy) + 160;
    const ang = (Math.atan2(-dx, dy) * 180) / Math.PI;
    const w = len * 0.42;
    beamEl = (
      <div style={{ position: "absolute", left: lx, top: ly, width: 0, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: "0 0" }}>
        <img src={staticFile("px/spotcone.png")} style={{ position: "absolute", left: -w / 2, top: 0, width: w, height: len, opacity: beam, imageRendering: "pixelated" }} />
      </div>
    );
  }
  const flakes = !free && mood !== "sad" ? [0, 1, 2, 3, 4].map((i) => {
    const lt = (t * 0.9 + i * 0.37) % 1.8;
    return <Spr key={i} name={t < 141.4 ? "gildflake" : "cardflake"} x={x - scale * 5 + Math.sin(lt * 5 + i) * scale * 2} y={y + scale * 6 + lt * 260} anchor="center" scale={scale * 0.8} rot={lt * 300} opacity={1 - lt / 1.8} />;
  }) : null;
  return (
    <>
      {beamEl}
      {flakes}
      <div style={{ position: "absolute", left: x - scale * 16, top: y + scale * 8 + 4, width: scale * 28, height: scale, background: "#c9a06a", border: "4px solid #1b1325", backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 4px, rgba(0,0,0,0) 4px 10px)" }} />
      <Spr name="spotlamp" x={lx} y={ly} anchor="center" scale={scale * 0.95} flip={aim ? aim[0] < lx : false} />
      <Spr name={`spark_${face}`} x={x + scale * 3} y={y + bob} anchor="center" scale={scale} sx={flap} sy={2 - flap} />
    </>
  );
}

// a mirror frame (funhouse), stage coords, showing a sprite stretched
function Mirror({ x, y, w = 34, h = 58, name, sx = 1, sy = 1, wob = 0 }: { x: number; y: number; w?: number; h?: number; name: string; sx?: number; sy?: number; wob?: number }) {
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, background: "#9fc7d6", border: "2px solid #f2c14e", outline: "1px solid #1b1325", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: "linear-gradient(135deg, rgba(255,255,255,0.35) 0 20%, rgba(255,255,255,0) 20% 60%, rgba(255,255,255,0.2) 60% 70%, rgba(255,255,255,0) 70%)" }} />
      <Spr name={name} x={w / 2} y={h - 2} sx={sx * (1 + wob)} sy={sy * (1 - wob)} />
    </div>
  );
}

const Floorprops = ({ items, t }: { items: [string, number, number, number?][]; t: number }) => (
  <>{items.map(([n, x, y, rot], i) => <Spr key={i} name={n} x={x} y={y} rot={rot ?? 0} />)}</>
);

// ------------------------------------------------------------------ 0 – 8.7: arrival
function Arrival({ t }: { t: number }) {
  if (t < 5.04) {
    const flyers = [
      { k: "strong", t0: 1.3, left: true }, { k: "juggler", t0: 1.95, left: false }, { k: "tight", t0: 2.6, left: true },
      { k: "fire", t0: 3.25, left: false }, { k: "uni", t0: 3.9, left: true }, { k: "pip", t0: 4.45, left: false },
    ];
    const z = 1.12 + 0.03 * pulse(t);
    return (
      <Stage bg="bg_meadow" {...cam(z, 90, 6)}>
        <Spr name="bigtop" x={90} y={208} sy={1 + 0.03 * pulse(t, 8)} />
        <Spr name="cannon" x={22} y={FEET} rot={-28} />
        <Spr name="cannon" x={158} y={FEET} rot={28} flip />
        {flyers.map((f, i) => {
          const lt = t - f.t0;
          if (lt < -0.05) return null;
          const out = [];
          if (lt < 0.5) out.push(<Spr key={`p${i}`} name="star" x={f.left ? 34 : 146} y={FEET - 14} anchor="center" scale={1.4 - lt * 2} opacity={1 - lt * 2} />);
          if (lt < 0.75) {
            const p = clamp(lt / 0.75);
            const x0 = f.left ? 30 : 150, x1 = 90;
            const x = x0 + (x1 - x0) * p, y = FEET - 16 - Math.sin(p * Math.PI) * 120 + p * (-10);
            const name = f.k === "pip" ? pip(t, "jump", "grin") : tr(f.k, t, "jump", "grin");
            out.push(<Spr key={`f${i}`} name={name} x={x} y={y} anchor="center" rot={lt * 720 * (f.left ? 1 : -1)} scale={1 - p * 0.55} />);
          } else if (lt < 1.0) out.push(<Spr key={`s${i}`} name="star" x={90} y={182} anchor="center" scale={1.2} opacity={1 - (lt - 0.75) * 4} />);
          return out;
        })}
      </Stage>
    );
  }
  // the troupe line-up: years of training in the bones, hope in the hearts
  const xray = t < 7.0 && beatIndex(t) % 2 === 0;
  const row: [string, number][] = [["strong", 24], ["juggler", 56], ["pip", 90], ["tight", 124], ["fire", 156]];
  return (
    <Stage bg="bg_tent_day" {...cam(1.12 + 0.03 * pulse(t), 90)}>
      <Crowd t={t} />
      {row.map(([k, x], i) => <Spr key={k} name={k === "pip" ? pip(t, t > 7 ? "armsup" : "stand", "smile", undefined, true) : tr(k, t, t > 7 ? "armsup" : "stand", "smile", true, i)} x={x} y={FEET - Math.round(hop(t) * (i % 2 ? 2 : 0))} />)}
      {xray && <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 320, background: "rgba(8,24,40,0.86)" }} />}
      {xray && row.map(([k, x]) => <Spr key={`x${k}`} name="skeleton" x={x} y={FEET - 4} scale={2.6} />)}
      {xray && <PText x={90} y={92} size={11} color="#9fe3ff" font={FONT}>X-RAY: 10,000 HOURS</PText>}
      {t > 7.0 && row.map(([k, x], i) => [0, 1, 2].map((j) => {
        const lt = t - 7.0 - j * 0.45 - i * 0.08;
        if (lt < 0) return null;
        return <Spr key={`${k}${j}`} name="heart" x={x + Math.sin(lt * 6 + i) * 4} y={FEET - 30 - lt * 55} anchor="center" opacity={1 - ramp(lt, 1.0, 1.4)} />;
      }))}
    </Stage>
  );
}

// ------------------------------------------------------------------ 8.7 – 23.2: the fortune, the residual, the tests
function Fortune({ t }: { t: number }) {
  if (t < 10.64) {
    // tuition: coins fly from the troupe into the Ringmaster's bag
    const bs = beatsIn(8.6, 10.7);
    return (
      <Stage bg="bg_tent_day" {...cam(1.35 + 0.04 * pulse(t), 90)}>
        <Crowd t={t} />
        <Spr name={rm(t, "point", "grin")} x={128} y={FEET} flip />
        <Spr name="moneybag" x={110} y={FEET - 12} scale={1.6 + 0.3 * pulse(t, 10)} />
        {[["strong", 30], ["pip", 56]].map(([k, x], i) => <Spr key={k} name={k === "pip" ? pip(t, "point", "smile", undefined, true) : tr(k as string, t, "point", "smile", true)} x={x as number} y={FEET} />)}
        {bs.map((b, i) => {
          const lt = t - b;
          if (lt < 0 || lt > 0.5) return null;
          const p = lt / 0.5, x0 = i % 2 ? 36 : 62;
          return <Spr key={i} name="coin" x={x0 + (110 - x0) * p} y={FEET - 30 - Math.sin(p * Math.PI) * 40 + p * 14} anchor="center" rot={lt * 900} />;
        })}
        <PText x={110} y={FEET - 58} size={9} color="#2f8f5b" opacity={pulse(t, 5)}>+$$$</PText>
      </Stage>
    );
  }
  // what made us individual: funhouse mirrors
  const wob = Math.sin(t * 9) * 0.06;
  return (
    <Stage bg="bg_tent_day" {...cam(1.12, 90)}>
      <Crowd t={t} />
      <Mirror x={34} y={FEET - 2} name={tr("strong", t, "armsup", "grin")} sx={0.6} sy={1.25} wob={wob} />
      <Mirror x={90} y={FEET - 2} name={pip(t, "armsup", "grin")} sx={1.5} sy={0.7} wob={-wob} />
      <Mirror x={146} y={FEET - 2} name={tr("tight", t, "armsup", "grin")} sx={0.8} sy={1.4} wob={wob} />
      <PText x={90} y={120} size={10} color="#8a1a4a" font={POSTER} weight={400}>{"✦ THE HALL OF YOU ✦"}</PText>
    </Stage>
  );
}

function Residual({ t }: { t: number }) {
  const words = ["HABITS", "EGO", "TICS", "ACCENT", "SWAGGER", "QUIRKS", "SHYNESS", "IRONY", "POSTURE", "VANITY", "SPARKLE", "COOL"];
  const bs = beatsIn(12.36, 18.2);
  const z = 1.75 + 0.15 * ramp(t, 12.36, 18.2);
  return (
    <Stage bg="bg_tent_day" {...cam(z, 98, 4)}>
      <Crowd t={t} />
      <Spr name={rm(t, beatIndex(t) % 2 ? "point" : "stand", "flat")} x={138} y={FEET} flip />
      <Spr name={pip(t, beatIndex(t) % 4 === 0 ? "shrug" : "stand", t > 14.3 ? "shock" : "smile", undefined, true)} x={82} y={FEET} />
      {bs.map((b, i) => {
        const lt = t - b;
        if (lt < 0 || lt > 1.4 || b < 13.0) return null;
        const dir = i % 2 ? 1 : -1;
        return <PText key={i} x={82 + dir * (8 + lt * 40)} y={FEET - 34 - lt * 70 + lt * lt * 20} size={7} color="#ff3d8b" font={POSTER} weight={400} rot={dir * lt * 90} opacity={1 - ramp(lt, 1.0, 1.4)} w={60}>{words[i % words.length]}</PText>;
      })}
      {bs.map((b, i) => <Burst key={`b${i}`} t={t} t0={b} x={82} y={FEET - 26} n={5} kinds={["spark_tiny", "star"]} spread={40} up={50} dur={0.8} seed={i} scale={0.6} />)}
    </Stage>
  );
}

function Tests({ t }: { t: number }) {
  if (t < 20.23) {
    // challenged: the unicycle
    const p = ramp(t, 18.2, 20.23);
    const x = 30 + p * 120, wob = Math.sin(t * 11) * 9;
    return (
      <Stage bg="bg_tent_day" {...cam(1.45, x, 0)}>
        <Crowd t={t} />
        <Spr name="unicycle" x={x} y={FEET} scale={1.6} rot={wob * 0.4} />
        <Spr name={pip(t, "armsup", "shock")} x={x} y={FEET - 16} rot={wob} />
        <Burst t={t} t0={18.4} x={x} y={FEET - 40} n={6} kinds={["sweat"]} spread={30} up={30} dur={1.2} />
      </Stage>
    );
  }
  if (t < 21.0) {
    // great: juggling fire
    return (
      <Stage bg="bg_tent_day" {...cam(1.7 + 0.05 * pulse(t), 90)}>
        <Crowd t={t} />
        <Spr name={pip(t, "armsup", "grin")} x={90} y={FEET} />
        {[0, 1, 2].map((i) => {
          const a = t * 9 + (i * Math.PI * 2) / 3;
          return <Spr key={i} name={Math.floor(t * 8) % 2 ? "torch1" : "torch2"} x={90 + Math.cos(a) * 18} y={FEET - 56 + Math.sin(a) * 10} anchor="center" rot={a * 60} />;
        })}
      </Stage>
    );
  }
  if (t < 21.72) {
    // fearless: through the ring of fire
    const p = ramp(t, 21.0, 21.65);
    return (
      <Stage bg="bg_tent_day" {...cam(1.4, 90)}>
        <Crowd t={t} gasp={p > 0.4} />
        <Spr name={Math.floor(t * 10) % 2 ? "ringfire1" : "ringfire2"} x={90} y={FEET - 4} />
        <Spr name={pip(t, "jump", "grin")} x={30 + p * 120} y={FEET - 20 - Math.sin(p * Math.PI) * 26} anchor="center" rot={p * 360} />
      </Stage>
    );
  }
  // couldn't show up late: shot out of a cannon at 9:00 sharp
  const p = ramp(t, 22.0, 22.6);
  const landed = t > 22.6;
  return (
    <Stage bg="bg_tent_day" {...cam(1.3, 90)} shakeX={landed && t < 22.9 ? Math.sin(t * 90) * 2 : 0}>
      <Crowd t={t} />
      <Spr name="cannon" x={26} y={FEET} rot={-20} scale={1.5} />
      {t > 22.0 && t < 22.4 && <Spr name="star" x={44} y={FEET - 20} anchor="center" scale={2.5 - (t - 22) * 4} />}
      {t > 22.0 && !landed && <Spr name={pip(t, "jump", "shock")} x={40 + p * 110} y={FEET - 24 - Math.sin(p * Math.PI) * 50} anchor="center" rot={p * 720} />}
      {landed && <Spr name={pip(t, "slump", "tired")} x={150} y={FEET} />}
      {landed && t < 23.0 && <Spr name="pow" x={150} y={FEET - 30} anchor="center" scale={2} />}
      {t < 22.0 && <Spr name={pip(t, "walk1", "shock")} x={26} y={FEET - 12} scale={0.5} opacity={0} />}
    </Stage>
  );
}

// ------------------------------------------------------------------ 23.2 – 33.3: house rules, then the spotlight
function Rules({ t }: { t: number }) {
  const shoeP = ramp(t, 23.7, 24.3), hatP = ramp(t, 25.6, 26.2);
  const box = t > 27.12;
  const blobS = easeOut(ramp(t, 27.4, 28.6));
  const hide = between(t, 28.8, 29.8);
  const z = 1.55 + 0.03 * pulse(t);
  return (
    <Stage bg="bg_backstage" {...cam(z, 92)}>
      {/* the pile: shoes, then dignity */}
      {t > 23.7 && <Spr name="clownshoes" x={70 + shoeP * 70} y={FEET - Math.sin(shoeP * Math.PI) * 30} rot={(1 - shoeP) * 300} scale={1.2} />}
      {t > 25.6 && <Spr name="minihat" x={70 + hatP * 68} y={FEET - 7 - Math.sin(hatP * Math.PI) * 40 - (1 - hatP) * 30} rot={(1 - hatP) * 400} scale={1.2} />}
      {t > 25.9 && <PText x={116} y={FEET - 32} size={7} color="#f2c14e" font={POSTER} weight={400} rot={-8} w={44} opacity={easeOut(ramp(t, 25.9, 26.1))}>DIGNITY</PText>}
      {box && <Spr name="magicbox" x={112} y={FEET} scale={1.1} />}
      {box && <Spr name={Math.floor(t * 3) % 2 ? "blob1" : "blob2"} x={112 - blobS * 6} y={FEET - 12 - blobS * 2} scale={0.3 + blobS * 1.6} />}
      {t > 28.0 && <PText x={112} y={FEET - 52} size={6} color="#c9a0ff" font={FONT} opacity={blobS}>{"(it's mine)"}</PText>}
      {t > 29.8 && <Cone x={78} o={0.22} />}
      <Spr name={pip(t, hide ? "hide" : t < 25.3 ? "point" : t > 29.8 ? "stand" : "shrug", t > 27.12 ? "shock" : "smile", undefined, false)} x={76} y={FEET} />
    </Stage>
  );
}

function Lights({ t }: { t: number }) {
  const on = t > 31.55;
  return (
    <>
      <Stage bg="bg_tent_dark" {...cam(1.4, 90)}>
        <Crowd t={t} grey />
        {on && <Cone x={90} o={0.3} />}
        <Spr name={pip(t, on ? "armsup" : "stand", on ? "grin" : "shock")} x={90} y={FEET} />
      </Stage>
      {!on && <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "rgba(10,6,18,0.82)" }} />}
      {t < 32.1 ? (
        <Rig t={t} x={600} y={760} scale={26} mood={on ? "cheer" : "worry"} aim={on ? [540, 1180] : undefined} beam={0.0} />
      ) : (
        <Rig t={t} mood="cheer" aim={[540, 1000]} />
      )}
      {t < 31.55 && <PText x={540} y={1000} size={44} color="#ffb08a" font={FONT}>{"*click*"}</PText>}
      {t > 31.55 && <Flash amount={1 - ramp(t, 31.55, 31.85)} color="#fff4c0" />}
      {t > 32.1 && <Poster text={"PRESENTING\n★ PIP ★"} y={470} size={96} scale={0.6 + 0.4 * backOut(ramp(t, 32.1, 32.45))} />}
    </>
  );
}

// ------------------------------------------------------------------ the chorus (four times, each a little different)
type ChorusOpts = { base: number; bg: string; red?: boolean; takes: number; item: string; layerT: number; variant: "first" | "second" | "third" };
function Chorus({ t, o }: { t: number; o: ChorusOpts }) {
  const k = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => S(o.base + i));
  const red = !!o.red;
  const punch = 0.04 * pulse(t);
  const troupeRing = (pose: string, face = "grin") => (
    <>
      <Spr name={tr("strong", t, pose, face, true, 1)} x={22} y={FEET - 6 - Math.round(hop(t) * 3)} />
      <Spr name={tr("juggler", t, pose, face, true, 2)} x={50} y={FEET - 10} />
      <Spr name={tr("tight", t, pose, face, true, 3)} x={130} y={FEET - 10} flip />
      <Spr name={tr("fire", t, pose, face, true, 4)} x={158} y={FEET - 6 - Math.round(hop(t) * 3)} flip />
    </>
  );
  // 0: nine AM
  if (t < k[1]) {
    return (
      <>
        <Stage bg={o.bg} {...cam(1.2 + punch, 90)}>
          <Crowd t={t} red={red} />
          {troupeRing("armsup")}
          <Cone x={90} />
          <Spr name={pip(t, "armsup", "grin", undefined, true)} x={90} y={FEET + 2 - Math.round(hop(t) * 4)} />
        </Stage>
        <Rig t={t} mood="cheer" aim={[540, 1050]} />
        <Poster text={o.variant === "third" ? "9 AM\nAGAIN" : "9 AM!"} y={440} size={150} scale={0.5 + 0.5 * backOut(ramp(t, k[0], k[0] + 0.3))} opacity={1 - ramp(t, k[1] - 0.3, k[1])} />
      </>
    );
  }
  // 1: half naked in a crowded room / what an expensive thing to do
  if (t < k[2]) {
    const cut = t > (k[1] + k[2]) / 2;
    if (o.variant === "third") {
      return (
        <>
          <Stage bg={o.bg} {...cam(1.5 + punch, 90)}>
            <Crowd t={t} red />
            <Spr name={rm(t, "armsup", "grin")} x={124} y={FEET} flip />
            <Spr name={pip(t, "slump", "shock", undefined, true)} x={64} y={FEET} />
            {Array.from({ length: 22 }, (_, i) => {
              const lt = (t - k[1] + rnd(i, 7) * 2) % 2;
              return <Spr key={i} name={i % 5 === 0 ? "moneybag" : "coin"} x={8 + rnd(i, 3) * 164} y={60 + lt * 90} anchor="center" rot={lt * 300} />;
            })}
          </Stage>
          <Poster text={"$$$"} y={460} size={140} color="#7fd18b" shadow="#2f8f5b" scale={1 + 0.1 * pulse(t)} />
        </>
      );
    }
    return cut ? (
      <Stage bg={o.bg} {...cam(1.05 + punch, 90)}>
        <Crowd t={t} red={red} mad={2} />
        {troupeRing("jump")}
        <Cone x={90} />
        <Spr name={pip(t, "shrug", "shock", undefined, true)} x={90} y={FEET + 2} />
      </Stage>
    ) : (
      <Stage bg={o.bg} {...cam(2.3 + punch, 90, -2)}>
        <Crowd t={t} red={red} />
        <Cone x={90} />
        <Spr name={pip(t, "shrug", "shock", undefined, true)} x={90} y={FEET + 2} />
        <Spr name="sweat" x={100} y={FEET - 42 + ((t * 30) % 8)} />
      </Stage>
    );
  }
  // 2: everybody's watching you
  if (t < k[3]) {
    return (
      <Stage bg={o.bg} zoom={2.1 + punch} cx={90} cy={166 + Math.sin(t * 2) * 2}>
        <Crowd t={t} red={red} eyes />
        <Spr name={pip(t, "hide", "shock")} x={90} y={FEET + 30} scale={1.3} />
      </Stage>
    );
  }
  // 3: nobody knows / notes for notes
  if (t < k[4]) {
    const ws = W(o.base + 3);
    if (o.variant === "third") {
      const notes = ["NOTE:\nMORE NOTES", "NOTE:\nLESS 'ACTING'", "NOTE:\nBE FREER\n(NOT LIKE THAT)", "NOTE:\nSEE NOTE", "NOTE:\nTAKE THE NOTE"];
      return (
        <>
          <Stage bg={o.bg} {...cam(1.4 + punch, 90)}>
            <Crowd t={t} red />
            <Spr name={rm(t, "point", "angry", true)} x={140} y={FEET} flip />
            <Spr name={pip(t, "shrug", "shock", undefined, true)} x={70} y={FEET} />
          </Stage>
          {ws.slice(0, 5).map((w, i) => t > w.t - 0.05 && (
            <div key={i} style={{ position: "absolute", left: 90 + (i % 3) * 300, top: 440 + (i % 2) * 230 + Math.floor(i / 3) * 40, width: 300, padding: 18, background: "#fbf0dc", border: "6px solid #1b1325", transform: `rotate(${(rnd(i, 4) - 0.5) * 18}deg) scale(${backOut(ramp(t, w.t - 0.05, w.t + 0.12))})`, fontFamily: POSTER, fontSize: 34, color: "#8a1a4a", textAlign: "center", whiteSpace: "pre-wrap", boxShadow: "8px 8px 0 #1b1325" }}>{notes[i]}</div>
          ))}
        </>
      );
    }
    return (
      <>
        <Stage bg={o.bg} {...cam(1.15 + punch, 90)}>
          <Crowd t={t} red={red} />
          {troupeRing("shrug", "shock")}
          <Spr name={rm(t, "shrug", "shock")} x={110} y={FEET + 4} flip />
          <Spr name={pip(t, "shrug", "shock", undefined, true)} x={74} y={FEET + 4} />
          {ws.map((w, i) => t > w.t && <Spr key={i} name="qmark" x={14 + ((i * 37) % 152)} y={110 + ((i * 23) % 50) - Math.round(hop(t) * 3)} anchor="center" scale={1.2 + 0.3 * (i % 2)} rot={(i % 2 ? 1 : -1) * 12} />)}
        </Stage>
      </>
    );
  }
  // 4: again x4: back into the cannon
  if (t < k[5]) {
    const ag = W(o.base + 4).slice(0, 4).map((w) => w.t);
    let j = 0;
    for (let i = 0; i < ag.length; i++) if (t >= ag[i] - 0.1) j = i;
    const lt = t - (ag[j] - 0.1);
    const p = clamp(lt / 0.38);
    const landed = lt > 0.38;
    return (
      <>
        <Stage bg={o.bg} {...cam(1.25 + punch, 90)} shakeX={landed && lt < 0.55 ? Math.sin(t * 90) * 2 : 0}>
          <Crowd t={t} red={red} mad={2} />
          <Spr name="cannon" x={24} y={FEET} rot={-22} scale={1.6} />
          {lt < 0.25 && <Spr name="star" x={44} y={FEET - 22} anchor="center" scale={2.4 - lt * 6} />}
          {!landed && <Spr name={pip(t, "jump", "shock")} x={44 + p * 110} y={FEET - 26 - Math.sin(p * Math.PI) * 60} anchor="center" rot={p * 540} />}
          {landed && <Spr name={pip(t, "slump", "tired")} x={154} y={FEET} rot={-10} />}
          {landed && lt < 0.62 && <Spr name="pow" x={152} y={FEET - 30} anchor="center" scale={2} />}
          <Spr name={rm(t, "point", "flat", true)} x={84} y={FEET + 4} />
        </Stage>
        <Poster text={`TAKE ${o.takes + j}`} y={460} size={120} color="#fbf0dc" shadow="#1b1325" rot={-4 + j * 3} scale={0.8 + 0.2 * backOut(ramp(lt, 0, 0.2))} />
      </>
    );
  }
  // 5: find yourself and lose yourself / when does the lesson end
  if (t < k[6]) {
    if (o.variant === "third") {
      const sw = Math.sin((t - k[5]) * 5) * 30;
      return (
        <>
          <Stage bg={o.bg} {...cam(1.5, 90)}>
            <Crowd t={t} red grey />
            <Spr name={pip(t, "slump", "tired", undefined, true)} x={90} y={FEET} />
          </Stage>
          <div style={{ position: "absolute", left: 540, top: 380, width: 0, height: 0, transform: `rotate(${sw}deg)` }}>
            <div style={{ position: "absolute", left: -3, top: 0, width: 6, height: 300, background: "#f2c14e", border: "2px solid #1b1325" }} />
            <Spr name="watch" x={0} y={300} anchor="center" scale={24} rot={-sw * 0.3} />
          </div>
          <Poster text={"WHEN DOES IT END?"} y={1010} size={64} color="#fbf0dc" />
        </>
      );
    }
    const lose = W(o.base + 5)[3]?.t ?? k[5] + 1;
    const wob = Math.sin(t * 10) * 0.08;
    const lost = t > lose;
    return (
      <Stage bg={o.bg} {...cam(1.12 + punch, 90)}>
        <Crowd t={t} red={red} />
        <Mirror x={36} y={FEET - 2} name={lost ? tr("juggler", t, "shrug", "shock") : pip(t, "armsup", "grin")} sx={0.6} sy={1.3} wob={wob} />
        <Mirror x={90} y={FEET - 2} name={lost ? tr("fire", t, "jump", "grin") : pip(t, "point", "sing")} sx={1} sy={1} wob={-wob} />
        <Mirror x={144} y={FEET - 2} name={lost ? rm(t, "stand", "grin") : pip(t, "shrug", "grin")} sx={1.5} sy={0.75} wob={wob} />
        {lost && <PText x={90} y={124} size={12} color="#ff3d8b" font={POSTER} weight={400} rot={-6}>WHO'S THAT?</PText>}
      </Stage>
    );
  }
  // 6: via, via negativa
  if (t < k[7]) {
    const vw = W(o.base + 6).map((w) => w.t);
    const label = t > (vw[2] ?? 99) - 0.05 ? "NEGATIVA!" : t > (vw[1] ?? 99) - 0.05 ? "VIA VIA" : "VIA";
    return (
      <>
        <Stage {...cam(2.0 + 0.08 * pulse(t), 90, 4)} under={<Sunburst t={t} speed={140} a={red ? "#1e1a22" : "#f6c9d4"} b={red ? "#ff3d8b" : "#bfe8d2"} cy={1000} />}>
          <Spr name={pip(t, "armsup", "grin", undefined, true)} x={90} y={FEET + 2 - Math.round(hop(t) * 4)} />
          <Burst t={t} t0={k[6]} x={90} y={FEET - 30} n={12} kinds={["star", "spark_tiny"]} spread={60} up={70} dur={1.8} />
        </Stage>
        <Poster text={label} y={450} size={label.length > 5 ? 128 : 160} scale={1 + 0.12 * pulse(t, 8)} rot={Math.sin(t * 4) * 3} />
      </>
    );
  }
  // 7: another layer coming off / is there anything left to take off?
  const lt = t - o.layerT;
  const itemY = FEET - 30 - Math.max(0, lt) * 140, itemRot = Math.max(0, lt) * 500;
  return (
    <>
      <Stage bg={o.bg} {...cam(1.5 + punch, 90)}>
        <Crowd t={t} red={red} mad={2} gasp={o.variant === "third"} />
        {troupeRing("armsup")}
        <Cone x={90} />
        <Spr name={pip(t, lt > 0 ? (o.variant === "third" ? "shrug" : "armsup") : "stand", o.variant === "third" ? "shock" : "grin", undefined, true)} x={90} y={FEET + 2} />
        {lt > 0 && lt < 2.2 && <Spr name={o.item} x={90 + lt * 20} y={itemY} anchor="center" rot={itemRot} scale={1.6} />}
        <Burst t={t} t0={o.layerT} x={90} y={FEET - 30} n={18} kinds={["star", "coin", "heart", "spark_tiny"]} spread={80} up={110} dur={2.2} />
      </Stage>
      <Rig t={t} mood={o.variant === "third" ? "worry" : "cheer"} aim={[540, 1050]} />
      {lt > 0 && <Poster text={o.variant === "third" ? "ANYTHING\nLEFT?" : "– 1 LAYER –"} y={440} size={110} scale={backOut(ramp(lt, 0, 0.3))} />}
    </>
  );
}

// ------------------------------------------------------------------ 48.8 – 79.6: verse 2, the notes
function Verse2({ t }: { t: number }) {
  if (t < 50.2) {
    return (
      <Stage bg="bg_tent_day" {...cam(1.4, 90)}>
        <Crowd t={t} />
        <Spr name={pip(t, "stand", "smile")} x={90} y={FEET} />
        <Spr name="jacket" x={140} y={FEET} />
      </Stage>
    );
  }
  if (t < 52.4) {
    // five seconds to make somebody laugh: the fuse
    const left = Math.max(0, Math.ceil(5 - (t - 50.2) * 5 / 2.0));
    const pieAt = 52.15;
    return (
      <>
        <Stage bg="bg_tent_day" {...cam(1.7 + 0.04 * pulse(t), 90)} shakeX={t > pieAt && t < 52.35 ? 2 : 0}>
          <Crowd t={t} grey />
          <Spr name="bomb" x={140} y={FEET} scale={2} />
          <Spr name="spark_tiny" x={150 - (t - 50.2) * 5} y={FEET - 18} anchor="center" scale={1 + 0.5 * Math.sin(t * 40)} />
          <Spr name={pip(t, beatIndex(t) % 2 ? "jump" : "armsup", "grin", undefined, true)} x={80} y={FEET} />
          {t < pieAt && <Spr name="pie" x={-10 + (t - 51.7) * 200} y={FEET - 36} anchor="center" opacity={t > 51.7 ? 1 : 0} />}
          {t > pieAt && <Spr name="splat" x={80} y={FEET - 36} anchor="center" scale={1.6} />}
        </Stage>
        <Poster text={t > pieAt ? "SPLAT." : `${left}`} y={440} size={t > pieAt ? 120 : 200} color={t > pieAt ? "#fbf0dc" : "#f2c14e"} scale={1 + 0.15 * pulse(t)} />
      </>
    );
  }
  if (t < 54.3) {
    // a lifetime to prepare: calendar pages
    return (
      <Stage bg="bg_backstage" {...cam(1.6, 90)}>
        <Spr name={pip(t, "sit", "tired")} x={90} y={FEET} />
        <Spr name="splat" x={90} y={FEET - 34} anchor="center" />
        {Array.from({ length: 16 }, (_, i) => {
          const lt = t - 52.4 - i * 0.11;
          if (lt < 0) return null;
          return <Spr key={i} name="calendar" x={90 + (rnd(i) - 0.5) * 40 + lt * (rnd(i, 2) - 0.5) * 140} y={FEET - 60 - lt * 60 + lt * lt * 40} anchor="center" rot={lt * 400} scale={1.2} />;
        })}
      </Stage>
    );
  }
  if (t < 56.0) {
    // a room of silent faces: the cricket
    return (
      <>
        <Stage bg="bg_tent_dark" {...cam(1.3, 90)}>
          <Crowd t={t} grey mad={0} />
          <Spr name={pip(t, "point", "flat", undefined, true)} x={90} y={FEET} />
          <Spr name="cricket" x={140} y={FEET + 10} scale={1.5} />
          {Math.floor(t * 3) % 2 === 0 && <PText x={130} y={FEET - 10} size={6} color="#9fe3a0" w={30}>chirp</PText>}
        </Stage>
      </>
    );
  }
  if (t < 57.8) {
    // an unforgiving stare: the monocle
    const glint = clamp(1 - Math.abs(t - 57.0) * 5);
    return (
      <Stage bg="bg_tent_dark" zoom={5.2} cx={90} cy={FEET - 36}>
        <Spr name={rm(t, "stand", "flat")} x={90} y={FEET} />
        <Spr name="star" x={95} y={FEET - 37} anchor="center" scale={0.3 + glint * 0.8} opacity={glint} />
      </Stage>
    );
  }
  if (t < 65.2) {
    // too clever, too desperate: the knife wheel
    const stamps: [number, string][] = [[57.9, "TOO CLEVER"], [58.9, "TOO CALCULATED"], [59.8, "TOO DESPERATE"], [61.4, "TOO COMFY"], [63.4, "TOO SCARED"]];
    const spin = (t - 57.8) * 70;
    const thrown = stamps.filter(([s]) => t > s);
    return (
      <>
        <Stage bg="bg_tent_red" {...cam(1.3 + 0.03 * pulse(t), 90)}>
          <Crowd t={t} red />
          <div style={{ position: "absolute", left: 104 - 22, top: FEET - 50, width: 44, height: 44, transform: `rotate(${spin}deg)`, transformOrigin: "50% 50%" }}>
            <Spr name="wheel" x={0} y={0} anchor="topleft" />
            <Spr name={pip(t, "armsup", "shock")} x={22} y={22} anchor="center" scale={0.8} />
            {thrown.map(([s], i) => <Spr key={i} name="knife" x={22 + Math.cos(i * 1.3) * 17} y={22 + Math.sin(i * 1.3) * 17} anchor="center" rot={(i * 1.3 * 180) / Math.PI} />)}
          </div>
          <Spr name={rm(t, beatIndex(t) % 2 ? "point" : "stand", "angry")} x={40} y={FEET} />
          {stamps.map(([s], i) => t > s - 0.25 && t < s && <Spr key={`k${i}`} name="knife" x={44 + (t - s + 0.25) * 4 * 50} y={FEET - 34} anchor="center" />)}
        </Stage>
        {thrown.slice(-3).map(([s, txt], i, arr) => (
          <Poster key={txt} text={txt} y={430 + i * 130} size={84} color="#fbf0dc" rot={(rnd(i + arr.length, 9) - 0.5) * 12} scale={backOut(ramp(t, s, s + 0.2))} />
        ))}
      </>
    );
  }
  if (t < 67.0) {
    // smaller: into the clown car
    const p = ramp(t, 65.2, 66.4);
    return (
      <Stage bg="bg_tent_day" {...cam(2.0, 90)}>
        <Crowd t={t} />
        <Spr name="car" x={100} y={FEET} scale={1.4} />
        <Spr name={pip(t, "hide", "shock")} x={60 + p * 36} y={FEET - 8} scale={0.55 - p * 0.15} opacity={1 - ramp(t, 66.4, 66.6)} />
        {t > 66.4 && <Spr name={pip(t, "stand", "shock")} x={98} y={FEET - 8} scale={0.4} sx={1} sy={0.6} />}
      </Stage>
    );
  }
  if (t < 68.6) {
    // big: giant Pip, tiny crowd
    const g = 1 + 2.2 * backOut(ramp(t, 67.0, 67.5));
    return (
      <Stage bg="bg_tent_day" {...cam(1.0, 90)} shakeY={t > 67.3 && t < 67.8 ? Math.sin(t * 80) * 2 : 0}>
        <Crowd t={t} gasp />
        <Spr name={pip(t, "armsup", "grin", undefined, true)} x={90} y={FEET + 10} scale={g} />
      </Stage>
    );
  }
  if (t < 70.2) {
    // stop performing: a freeze
    return (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: "grayscale(1) contrast(1.1)" }}>
          <Stage bg="bg_tent_day" {...cam(1.6, 90)}>
            <Crowd t={68.6} />
            <Spr name={pip(t, "stand", "flat")} x={90} y={FEET} />
          </Stage>
        </div>
        <Poster text={"❚❚ PAUSE"} y={470} size={96} color="#fbf0dc" shadow="#1b1325" opacity={Math.floor(t * 3) % 2 ? 1 : 0.6} font={FONT} />
      </>
    );
  }
  if (t < 72.3) {
    // performing for your degree: through the lion's ring for a diploma
    const p = ramp(t, 70.5, 71.4);
    return (
      <Stage bg="bg_tent_day" {...cam(1.5 + 0.04 * pulse(t), 90)}>
        <Crowd t={t} />
        <Spr name={Math.floor(t * 4) % 2 ? "lion1" : "lion2"} x={118} y={FEET} scale={1.5} flip />
        <Spr name={Math.floor(t * 10) % 2 ? "ringfire1" : "ringfire2"} x={84} y={FEET - 4} scale={0.8} />
        <Spr name={rm(t, "point", "grin")} x={150} y={FEET} flip />
        <Spr name="diploma" x={138} y={FEET - 40} scale={1.3} rot={Math.sin(t * 6) * 10} />
        <Spr name={pip(t, p > 0 && p < 1 ? "jump" : "stand", "shock", undefined, true)} x={34 + p * 70} y={FEET - Math.sin(p * Math.PI) * 30} />
      </Stage>
    );
  }
  if (t < 75.7) {
    // the very opposite: upside down, then rewind
    const rew = t > 74.0;
    return (
      <>
        <Stage bg="bg_tent_day" {...cam(1.4, 90)}>
          <Crowd t={rew ? 74.0 - (t - 74.0) * 3 : t} />
          {!rew && <div style={{ position: "absolute", left: 70, top: 120, width: 40, height: 1, background: "#1b1325" }} />}
          {!rew && <div style={{ position: "absolute", left: 70, top: 60, width: 0.5, height: 60, background: "#1b1325" }} />}
          {!rew && <div style={{ position: "absolute", left: 110, top: 60, width: 0.5, height: 60, background: "#1b1325" }} />}
          {!rew && <Spr name={pip(t, "armsup", "sing", undefined, true)} x={90} y={144 + Math.sin(t * 3) * 2} anchor="center" rot={180 + Math.sin(t * 3) * 8} />}
          {!rew && <Spr name={tr("juggler", t, "stand", "shock")} x={40} y={FEET} />}
          {!rew && <Spr name={tr("strong", t, "shrug", "shock")} x={140} y={FEET} flip />}
          {rew && <Spr name={pip(t, walkPose(-t * 2), "sing", undefined, true)} x={150 - ((t - 74.0) * 120) % 120} y={FEET} flip />}
          {rew && <Spr name={tr("uni", t, "walk1", "shock")} x={30 + ((t - 74.0) * 90) % 120} y={FEET} flip />}
        </Stage>
        {rew && <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 6px, rgba(0,0,0,0) 6px 18px)" }} />}
        {rew && <Poster text={"◀◀ REWIND"} y={460} size={90} color="#fbf0dc" font={FONT} shadow="#1b1325" />}
      </>
    );
  }
  if (t < 77.5) {
    // the mirror backstage: the full costume looks back
    return (
      <Stage bg="bg_backstage" zoom={2.0} cx={90} cy={112}>
        <div style={{ position: "absolute", left: 44 + 4, top: 54 + 4, width: 84, height: 74, overflow: "hidden", background: "#6b7fa3" }}>
          <Spr name={pip(t, "armsup", "grin", "4sn")} x={42} y={78} scale={1.2} />
        </div>
        <Spr name={pip(t, "stand", "side", undefined, true)} x={96} y={236} scale={1.5} />
      </Stage>
    );
  }
  // outside the classroom door
  return (
    <Stage bg="bg_meadow" {...cam(1.4, 90, 6)}>
      <Spr name="bigtop" x={90} y={208} />
      <Spr name={pip(t, "sit", "smile", undefined, true)} x={64} y={FEET} />
      <Spr name="dove" x={120 + Math.sin(t * 3) * 10} y={150 - (t - 77.5) * 10} anchor="center" />
    </Stage>
  );
}

// ------------------------------------------------------------------ 95.6 – 126.3: verse 3, the ensemble
function Ensemble({ t }: { t: number }) {
  const z0 = 1.4 + 0.03 * pulse(t);
  if (t < 97.24) {
    return (
      <Stage bg="bg_tent_day" {...cam(1.4, 90)}>
        <Crowd t={t} />
        <Spr name={pip(t, "stand", "smile")} x={90} y={FEET} />
        <Spr name="collar" x={130} y={FEET} scale={1.2} />
      </Stage>
    );
  }
  if (t < 99.68) {
    // fall without resistance: off the trapeze, into the strongman's arms
    const p = easeIn(ramp(t, 97.4, 98.6));
    return (
      <Stage bg="bg_tent_day" zoom={1.25} cx={90} cy={150 + p * 50}>
        <Crowd t={t} />
        <Spr name={tr("strong", t, "armsup", "grin", true)} x={90} y={FEET} />
        <Spr name={pip(t, p < 1 ? "jump" : "slump", p < 1 ? "shock" : "grin", undefined, true)} x={90} y={72 + p * (FEET - 44 - 72)} rot={p * 180 * (p < 1 ? 1 : 0)} />
        <div style={{ position: "absolute", left: 22, top: 64, width: 136, height: 1, background: "#1b1325", opacity: 1 - p }} />
      </Stage>
    );
  }
  if (t < 101.4) {
    // take a blow
    const hit = t > 100.3;
    return (
      <Stage bg="bg_tent_day" {...cam(2.0, 90)} shakeX={hit && t < 100.6 ? 3 : 0}>
        <Crowd t={t} />
        <Spr name={tr("juggler", t, "point", "grin")} x={128} y={FEET} flip />
        <Spr name={pip(t, "stand", hit ? "shock" : "smile", undefined, true)} x={78} y={FEET} rot={hit ? -8 : 0} />
        {!hit && t > 99.9 && <Spr name="pie" x={118 - (t - 99.9) * 100} y={FEET - 34} anchor="center" />}
        {hit && <Spr name="splat" x={78} y={FEET - 34} anchor="center" scale={1.6} />}
        {hit && t < 100.8 && <Spr name="pow" x={92} y={FEET - 50} anchor="center" scale={2} />}
      </Stage>
    );
  }
  if (t < 104.64) {
    // make an offer, and let it go
    const go = ramp(t, 103.04, 104.6);
    return (
      <Stage bg="bg_tent_day" {...cam(1.8, 90)}>
        <Crowd t={t} />
        <Spr name={pip(t, "point", go > 0 ? "smile" : "grin", undefined, true)} x={66} y={FEET} />
        <Spr name={tr("tight", t, go > 0 ? "armsup" : "stand", "smile", true)} x={124} y={FEET} flip />
        <Spr name="balloondog" x={92 + go * 10} y={FEET - 24 - easeIn(go) * 130} rot={go * 30} scale={1.4} />
        {go > 0 && <PText x={90} y={FEET - 64} size={7} color="#1b1325" opacity={1 - go}>bye!</PText>}
      </Stage>
    );
  }
  if (t < 106.84) {
    // trust our partners: the trapeze catch
    const sw = Math.sin((t - 104.64) * 3.2);
    const fly = ramp(t, 105.3, 105.9);
    return (
      <Stage bg="bg_tent_day" zoom={1.4} cx={90} cy={120}>
        <Crowd t={t} />
        <div style={{ position: "absolute", left: 136, top: 30, width: 0, height: 0, transform: `rotate(${sw * 25}deg)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 70, background: "#1b1325" }} />
          <Spr name={tr("tight", t, "armsup", "grin")} x={0} y={116} flip />
        </div>
        <Spr name={pip(t, fly < 1 ? "jump" : "armsup", "grin", undefined, true)} x={40 + fly * 80 + (fly >= 1 ? sw * 14 : 0)} y={150 - Math.sin(fly * Math.PI) * 20 + (fly >= 1 ? 0 : 0)} rot={fly * 360 * (fly < 1 ? 1 : 0)} />
        <Crowd t={t} gasp={fly > 0 && fly < 1} mad={0} />
      </Stage>
    );
  }
  if (t < 108.4) {
    // share the space: the clown car empties
    const out = beatsIn(106.84, 108.4);
    const who = ["strong", "juggler", "pip", "fire", "uni", "seal1", "lion1"];
    return (
      <Stage bg="bg_tent_day" {...cam(1.35, 90)}>
        <Crowd t={t} gasp />
        {out.map((b, i) => {
          const lt = t - b, p = easeOut(clamp(lt / 0.4));
          const k = who[i % who.length];
          const x = 90 + (i % 2 ? 1 : -1) * (14 + i * 9) * p;
          const name = k === "pip" ? pip(t, "armsup", "grin") : k.endsWith("1") ? k : tr(k, t, "armsup", "grin");
          return <Spr key={i} name={name} x={x} y={FEET - Math.sin(p * Math.PI) * 30} />;
        })}
        <Spr name="car" x={90} y={FEET + 2} scale={1.6} sy={1 + 0.15 * pulse(t, 8)} />
      </Stage>
    );
  }
  if (t < 111.92) {
    // keep on smiling with exhaustion on our face
    const tired = t > 110.24;
    return (
      <Stage bg="bg_tent_day" zoom={4.4} cx={90} cy={FEET - 36}>
        <Crowd t={t} />
        <Spr name={pip(t, "stand", tired ? (Math.floor(t * 2.5) % 3 === 0 ? "tired" : "grin") : "grin", undefined, true)} x={90} y={FEET} />
        {tired && <Spr name="sweat" x={98} y={FEET - 44 + ((t * 20) % 10)} />}
        {tired && <Spr name="sweat" x={81} y={FEET - 40 + ((t * 17) % 10)} />}
      </Stage>
    );
  }
  if (t < 115.48) {
    // recognise a moment, make something out of air: rabbit, then dove
    const rab = ramp(t, 112.4, 113.0), dov = ramp(t, 114.0, 115.3);
    return (
      <Stage bg="bg_tent_day" {...cam(1.9, 90)}>
        <Crowd t={t} mad={2} />
        <Spr name={pip(t, t > 113.84 ? "armsup" : "point", "grin", undefined, true)} x={74} y={FEET} />
        {t < 113.84 && <Spr name="tophat" x={104} y={FEET - 18} scale={1.4} rot={180} />}
        {t < 113.84 && <Spr name="rabbit" x={104} y={FEET - 24 - rab * 18} scale={1.2} opacity={rab > 0 ? 1 : 0} />}
        {t > 113.84 && <Spr name="dove" x={74 + dov * 70} y={FEET - 60 - dov * 80} anchor="center" scale={1.4} flip={Math.floor(t * 6) % 2 === 0} />}
        <Burst t={t} t0={112.9} x={104} y={FEET - 32} n={8} kinds={["star"]} spread={40} up={40} dur={1} />
        <Burst t={t} t0={113.9} x={80} y={FEET - 50} n={8} kinds={["star", "spark_tiny"]} spread={40} up={40} dur={1} seed={3} />
      </Stage>
    );
  }
  if (t < 119.04) {
    // bear the silence when nobody seemed to care
    return (
      <Stage bg="bg_tent_dark" {...cam(1.1, 90)}>
        <Cone x={90} o={0.14} />
        <Spr name={pip(t, beatIndex(t) % 4 < 2 ? "armsup" : "shrug", "smile", undefined, true)} x={90} y={FEET} scale={0.8} />
        <Spr name="tumbleweed" x={-10 + ((t - 115.48) * 60) % 200} y={FEET + 6 - Math.abs(Math.sin(t * 6)) * 6} rot={t * 400} />
        <Spr name="cricket" x={150} y={FEET + 14} />
        {Math.floor(t * 3) % 2 === 0 && <PText x={136} y={FEET - 4} size={6} color="#9fe3a0" w={30}>chirp</PText>}
      </Stage>
    );
  }
  if (t < 123.12) {
    // between the joy and the despair: juggling the masks
    return (
      <Stage bg="bg_tent_day" {...cam(1.9 + 0.04 * pulse(t), 90)}>
        <Crowd t={t} />
        <Spr name={pip(t, "armsup", Math.floor(t * 2) % 2 ? "grin" : "sad", undefined, true)} x={90} y={FEET} />
        {[0, 1].map((i) => {
          const a = t * 6 + i * Math.PI;
          return <Spr key={i} name={i ? "mask_tragedy" : "mask_comedy"} x={90 + Math.cos(a) * 22} y={FEET - 62 + Math.sin(a) * 12} anchor="center" scale={1.3} />;
        })}
      </Stage>
    );
  }
  // vulnerability, standing in our underwear
  const off = t > LAYER_T[3];
  return (
    <>
      <Stage bg="bg_tent_dark" {...cam(1.7, 90)}>
        <Crowd t={t} gasp={off} />
        <Cone x={90} o={0.3} />
        <Spr name={pip(t, off ? "hide" : "stand", off ? "shock" : "smile", undefined, true)} x={90} y={FEET} />
        {off && <Spr name="suit" x={90 + (t - LAYER_T[3]) * 20} y={FEET - 20 - (t - LAYER_T[3]) * 90} anchor="center" rot={(t - LAYER_T[3]) * 400} scale={1.6} />}
        <Burst t={t} t0={LAYER_T[3]} x={90} y={FEET - 30} n={16} kinds={["star", "heart"]} spread={70} up={90} dur={1.4} />
      </Stage>
      <Rig t={t} mood={off ? "cheer" : "idle"} aim={[540, 1050]} />
      {off && <Poster text={"– 1 LAYER –"} y={440} size={110} scale={backOut(ramp(t, LAYER_T[3], LAYER_T[3] + 0.3))} />}
    </>
  );
}

// ------------------------------------------------------------------ 126.3 – 141.4: the bridge (the notes, louder)
function Bridge({ t }: { t: number }) {
  let li = 64;
  for (let i = 64; i <= 77; i++) if (t >= S(i) - 0.05) li = i;
  const poses = ["armsup", "jump", "point", "shrug", "hide", "walk1", "armsup", "jump", "point", "shrug", "armsup", "jump", "slump", "shrug"];
  const n = li - 64;
  const shown = [li - 2, li - 1, li].filter((i) => i >= 64);
  const panic = between(t, 137.6, 139.8);
  return (
    <>
      <Stage bg="bg_tent_red" {...cam(1.3 + 0.05 * pulse(t), 90)} under={<Sunburst t={t} speed={60} a="#1e1a22" b="#8a1a4a" />} rot={Math.sin(t * 2.2) * 2}>
        <Crowd t={t} red mad={2} />
        <Spr name={rm(t, beatIndex(t) % 2 ? "point" : "armsup", "angry", beatIndex(t) % 2 === 1)} x={42} y={FEET} />
        <Spr name={pip(t, poses[n % poses.length], n % 3 === 0 ? "shock" : "flat")} x={128 + Math.sin(t * 7) * 6} y={FEET - Math.round(hop(t) * 4)} flip />
      </Stage>
      {shown.map((i, j) => {
        const a = S(i);
        const k = backOut(ramp(t, a - 0.05, a + 0.12));
        const fade = j === shown.length - 1 ? 1 : 0.55;
        return <Ransom key={i} text={LINES[i].text.toUpperCase()} y={400 + j * 170} size={LINES[i].text.length > 22 ? 50 : 62} seed={i} rot={(rnd(i, 11) - 0.5) * 10} scale={k} opacity={fade} />;
      })}
      <Rig t={t} x={panic ? 540 + Math.sin(t * 9) * 300 : 925} y={panic ? 900 : 700} mood={panic ? "worry" : "worry"} aim={[540 + Math.sin(t * 7) * 400, 1300]} beam={0.22} />
    </>
  );
}

// ------------------------------------------------------------------ 156 – 188.2: verse 4, the hallway at night
function Hallway({ t }: { t: number }) {
  const night = (el: React.ReactNode) => (
    <>
      {el}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "rgba(20,24,70,0.45)" }} />
    </>
  );
  if (t < 156.4) {
    return (
      <Stage bg="bg_tent_red" {...cam(1.5, 90)}>
        <Crowd t={t} red />
        <Spr name={pip(t, "stand", "shock")} x={90} y={FEET} />
        <Spr name="nose" x={90 + (t - 154.3) * 30} y={FEET - 30 + (t - 154.3) * 60} anchor="center" rot={t * 500} scale={1.4} />
      </Stage>
    );
  }
  if (t < 161.16) {
    // a particular kind of tired: the trunk, the spark sits with Pip
    return night(
      <>
        <Stage bg="bg_backstage" {...cam(1.7, 92)}>
          <Spr name="trunk" x={90} y={FEET} scale={1.8} />
          <Spr name={pip(t, "sit", "tired", undefined, true)} x={90} y={FEET - 12} />
          <Spr name="spark_sad" x={124} y={FEET - 10 + Math.round(Math.sin(t * 2) * 1)} scale={1.4} />
          <Spr name="spotlamp" x={136} y={FEET} scale={1.1} />
          <Spr name="zzz" x={104 + Math.sin(t * 2) * 4} y={FEET - 58 - ((t * 8) % 14)} opacity={0.9} />
        </Stage>
      </>,
    );
  }
  if (t < 164.8) {
    // every natural impulse has become another trick: puppet strings
    return night(
      <Stage bg="bg_backstage" {...cam(1.8, 90)}>
        {[-6, 6, 0].map((dx, i) => <div key={i} style={{ position: "absolute", left: 90 + dx, top: 0, width: 0.5, height: FEET - 40 + (i === 2 ? -6 : 10), background: "#fbf0dc", opacity: 0.7 }} />)}
        <Spr name={pip(t, beatIndex(t) % 2 ? "armsup" : "jump", "grin", undefined, true)} x={90} y={FEET - Math.round(hop(t) * 5)} />
        <Spr name="tophat" x={130} y={FEET} rot={180} />
        <Spr name="rabbit" x={130} y={FEET - 6 - Math.round(hop(t) * 6)} />
        <div style={{ position: "absolute", left: 130, top: 0, width: 0.5, height: FEET - 12, background: "#fbf0dc", opacity: 0.7 }} />
      </Stage>,
    );
  }
  if (t < 168.28) {
    // standing in the hallway trying to calculate
    const n = Math.floor(t * 12) % 1000;
    return night(
      <>
        <Stage bg="bg_backstage" {...cam(1.5, 70)}>
          <Spr name={pip(t, "stand", "side", undefined, true)} x={60} y={FEET} />
          <Spr name="calc" x={118} y={FEET - 12} scale={3} />
        </Stage>
        <PText x={720} y={930} size={44} color="#9fe3a0" font={"'Press Start 2P'"} w={300}>{`${n}`}</PText>
      </>,
    );
  }
  if (t < 172.2) {
    // how to manufacture freedom
    const cnd = ramp(t, 168.6, 170.0);
    return night(
      <>
        <Stage bg="bg_backstage" {...cam(1.8, 90)}>
          <Spr name="freebox" x={114} y={FEET} scale={2.4} />
          <Spr name="candy" x={114} y={FEET - 16} anchor="center" scale={1 + cnd * 1.4} rot={t * 300} />
          <PText x={114} y={FEET - 8} size={5} color="#1b1325" w={30}>FREEDOM</PText>
          <Spr name={pip(t, t > 170.0 ? "stand" : "point", t > 170.0 ? "flat" : "grin", undefined, true)} x={64} y={FEET} />
        </Stage>
        {t > 170.0 && <Poster text={"SUITABLE\nEMOTION:\nLOADING…"} y={460} size={70} color="#9fb4ff" shadow="#1c2147" font={FONT} />}
      </>,
    );
  }
  if (t < 175.64) {
    // courage or compliance
    const side = beatIndex(t) % 2 === 0;
    return night(
      <>
        <Stage bg="bg_tent_night" {...cam(1.5, 90)}>
          <Crowd t={t} grey mad={0} />
          <Spr name="flag" x={30} y={FEET} scale={2} />
          <Spr name="flag" x={150} y={FEET} scale={2} />
          <Spr name={pip(t, "stand", "side")} x={90} y={FEET} flip={side} />
        </Stage>
        <Poster text="COURAGE" x={300} y={500} size={56} w={520} opacity={side ? 0.4 : 1} color="#f2c14e" />
        <Poster text="COMPLIANCE" x={780} y={500} size={56} w={520} opacity={side ? 1 : 0.4} color="#9fb4ff" shadow="#1c2147" />
        <Poster text="?" y={640} size={100} />
      </>,
    );
  }
  if (t < 179.64) {
    // the discipline of practice, the discipline of silence
    const sw = Math.sin((t - 175.64) * Math.PI * 131.87 / 120) * 25;
    const shh = t > 177.76;
    return night(
      <>
        <Stage bg="bg_backstage" {...cam(1.7, 90)}>
          <Spr name={pip(t, shh ? "hide" : "stand", shh ? "flat" : "tired", undefined, true)} x={64} y={FEET} />
          {shh ? <Spr name={rm(t, "fingerup", "flat")} x={124} y={FEET} flip /> : <Spr name="metronome" x={124} y={FEET} scale={2.4} rot={sw} />}
        </Stage>
        {shh && <Poster text="SHHHH." y={470} size={120} color="#fbf0dc" shadow="#1c2147" />}
      </>,
    );
  }
  if (t < 183.44) {
    // the thing that makes you funny is the thing you cannot force
    const strain = t > 181.4;
    return night(
      <>
        <Stage bg="bg_backstage" {...cam(2.6, 90)} shakeX={strain ? Math.sin(t * 70) * 0.6 : 0}>
          <Spr name={pip(t, strain ? "slump" : "stand", strain ? "tired" : "grin", undefined, true)} x={90} y={FEET} />
          {strain && <Spr name="sweat" x={100} y={FEET - 44 + ((t * 25) % 10)} />}
        </Stage>
        <PText x={720} y={800} size={strain ? 28 : 60} color="#f2c14e" font={POSTER} weight={400} rot={-10}>{strain ? "ha." : "HA!"}</PText>
      </>,
    );
  }
  // paid to learn to force it, as a prerequisite of the course
  const stamp = t > 185.12;
  return night(
    <>
      <Stage bg="bg_backstage" {...cam(1.5, 90)}>
        {Array.from({ length: 14 }, (_, i) => {
          const lt = t - 183.44 - i * 0.12;
          if (lt < 0) return null;
          return <Spr key={i} name="ticket" x={-10 + i * 14} y={FEET - 2 - Math.abs(Math.sin(i * 1.3)) * 6} rot={(i % 2 ? 6 : -6)} scale={1.2} />;
        })}
        <Spr name={pip(t, "sit", "tired", undefined, true)} x={90} y={FEET - 8} />
      </Stage>
      {stamp && <Poster text={"PRE-\nREQUISITE"} y={460} size={110} color="#ff3d8b" shadow="#1b1325" stroke="#fbf0dc" rot={-12} scale={1 + 0.6 * (1 - easeOut(ramp(t, 185.12, 185.3)))} />}
    </>,
  );
}

// ------------------------------------------------------------------ 188.2 – 205.6: intermission (the instrumental)
const ACTS: { name: string; draw: (t: number) => React.ReactNode }[] = [
  { name: "THE STRONGMAN", draw: (t) => <><Spr name={tr("strong", t, "armsup", "grin")} x={90} y={FEET} /><Spr name="barbell" x={90} y={FEET - 44 - Math.round(hop(t) * 6)} anchor="center" scale={1.4} /></> },
  { name: "THE JUGGLER", draw: (t) => <><Spr name={tr("juggler", t, "armsup", "grin")} x={90} y={FEET} />{["ball_r", "ball_b", "ball_y"].map((b, i) => { const a = t * 10 + i * 2.1; return <Spr key={b} name={b} x={90 + Math.cos(a) * 18} y={FEET - 58 + Math.sin(a) * 10} anchor="center" />; })}</> },
  { name: "THE FUNAMBULIST", draw: (t) => <><div style={{ position: "absolute", left: 0, top: FEET - 1, width: SW, height: 1, background: "#1b1325" }} /><Spr name={tr("tight", t, "armsup", "grin")} x={90} y={FEET} rot={Math.sin(t * 6) * 10} /></> },
  { name: "THE FIRE-EATER", draw: (t) => <><Spr name={tr("fire", t, "armsup", "grin")} x={90} y={FEET} /><Spr name={Math.floor(t * 8) % 2 ? "torch1" : "torch2"} x={104} y={FEET - 40} anchor="center" scale={1.6} /><Spr name="star" x={90} y={FEET - 52} anchor="center" scale={1 + pulse(t)} /></> },
  { name: "THE UNICYCLIST", draw: (t) => <><Spr name="unicycle" x={90} y={FEET} scale={1.6} /><Spr name={tr("uni", t, "armsup", "grin")} x={90} y={FEET - 16} rot={Math.sin(t * 9) * 8} /></> },
  { name: "THE SEAL", draw: (t) => <><Spr name={Math.floor(t * 4) % 2 ? "seal1" : "seal2"} x={90} y={FEET} scale={2.4} /><Spr name="ball_r" x={96} y={FEET - 34 - Math.round(hop(t) * 8)} anchor="center" scale={1.6} /></> },
  { name: "THE LION", draw: (t) => <><Spr name={Math.floor(t * 10) % 2 ? "ringfire1" : "ringfire2"} x={90} y={FEET - 2} /><Spr name={Math.floor(t * 4) % 2 ? "lion1" : "lion2"} x={90} y={FEET - 14 - Math.round(hop(t) * 10)} scale={1.6} /></> },
  { name: "HUMAN CANNONBALL", draw: (t) => <><Spr name="cannon" x={40} y={FEET} rot={-25} scale={2} /><Spr name={pip(t, "jump", "grin", "4sn")} x={70 + ((t * 120) % 80)} y={FEET - 40 - ((t * 60) % 40)} anchor="center" rot={t * 600} /></> },
  { name: "THE RINGMASTER", draw: (t) => <Spr name={rm(t, "armsup", "grin", true)} x={90} y={FEET} /> },
  { name: "THE GLUE CHERUB (HI, IT'S ME)", draw: (t) => <><Spr name="spark_cheer" x={90} y={FEET - 20} anchor="center" scale={3.2} sx={1 + 0.1 * Math.sin(t * 26)} /><Spr name="glue" x={58} y={FEET - 34} anchor="center" scale={2.2} rot={-20} />{[0, 1, 2, 3, 4, 5].map((i) => <Spr key={i} name="gildflake" x={70 + i * 8} y={FEET - 10 + ((t * 40 + i * 13) % 30)} anchor="center" scale={1.5} />)}</> },
  { name: "THE KNIVES", draw: (t) => <div style={{ position: "absolute", left: 68, top: FEET - 50, width: 44, height: 44, transform: `rotate(${t * 300}deg)` }}><Spr name="wheel" x={0} y={0} anchor="topleft" /></div> },
  { name: "THE CLOWN CAR", draw: (t) => <><Spr name="car" x={90} y={FEET} scale={1.8} /><Spr name={pip(t, "armsup", "grin", "4sn")} x={90} y={FEET - 14 - Math.round(hop(t) * 8)} scale={0.6} /></> },
  { name: "MAGIC!", draw: (t) => <><Spr name="magicbox" x={90} y={FEET} scale={2} /><Spr name="rabbit" x={90} y={FEET - 22 - Math.round(hop(t) * 6)} scale={1.4} /><Spr name="dove" x={110} y={FEET - 50} anchor="center" scale={1.4} /></> },
  { name: "PIP (DAY 1)", draw: (t) => <Spr name={pip(t, "armsup", "grin", "4sn")} x={90} y={FEET} /> },
];
const BURSTS: [string, string][] = [["#ff3d8b", "#fbf0dc"], ["#2a6f8e", "#f2c14e"], ["#f2c14e", "#ff3d8b"], ["#5a2a7a", "#f6a8c8"], ["#2f8f5b", "#fbf0dc"], ["#1b1325", "#ff3d8b"]];
function Intermission({ t }: { t: number }) {
  if (t < 189.34) {
    return (
      <>
        <Stage bg="bg_tent_dark" {...cam(1.4, 90)}>
          <Crowd t={t} grey />
          <Spr name="drum" x={90} y={FEET} scale={2} rot={Math.sin(t * 60) * 3} />
        </Stage>
        <Rig t={t} mood="idle" aim={[540 + Math.sin(t * 5) * 300, 1200]} />
        <Poster text={"INTERMISSION"} y={470} size={90} color="#fbf0dc" />
      </>
    );
  }
  if (t < 202.0) {
    const bi = beatIndex(t);
    const act = ACTS[bi % ACTS.length];
    const [a, b] = BURSTS[bi % BURSTS.length];
    const s = sinceBeat(t);
    return (
      <>
        <Stage {...cam(1.8 + 0.25 * Math.exp(-s * 8), 90, 6)} under={<Sunburst t={t} speed={bi % 2 ? 90 : -90} a={a} b={b} />} rot={(bi % 2 ? 1 : -1) * 3}>
          {act.draw(t)}
        </Stage>
        <Poster text={act.name} y={430} size={act.name.length > 14 ? 58 : 72} color="#fbf0dc" scale={1 + 0.25 * Math.exp(-s * 10)} />
      </>
    );
  }
  return (
    <>
      <Stage bg="bg_tent_night" {...cam(1.4, 90)}>
        <Crowd t={t} />
        <Spr name="drum" x={90} y={FEET} scale={2} rot={Math.sin(t * 60) * 3} />
      </Stage>
      <Rig t={t} mood="cheer" aim={[540, 1100]} />
      <Poster text={"AND NOW…\nTHE FINAL\nACT"} y={450} size={110} scale={backOut(ramp(t, 202.0, 202.4))} />
    </>
  );
}

// ------------------------------------------------------------------ 205.6 – 244.4: verse 5, the entrance
const FAILS: [string, number, number, number?][] = [
  ["splat", 40, 230], ["pie", 130, 236, 12], ["balloondog", 70, 240, -20], ["mask_tragedy", 150, 226], ["knife", 22, 244, 30], ["calendar", 112, 246, -14],
  ["clownshoes", 56, 252], ["splat", 160, 250], ["diploma", 30, 226, 20], ["ticket", 96, 256, 10], ["qmark", 140, 260], ["pow", 64, 230], ["tophat", 120, 228, 170], ["mask_comedy", 84, 262, -10],
  ["calc", 14, 262, 8], ["ball_r", 104, 238], ["torch1", 170, 236, 80], ["zzz", 48, 214],
];
function Entrance({ t }: { t: number }) {
  if (t < 208.9) {
    return (
      <Stage bg="bg_tent_day" {...cam(1.6, 90)}>
        <Crowd t={t} mad={0.5} />
        <Spr name={pip(t, "stand", "flat", undefined, true)} x={90} y={FEET} />
      </Stage>
    );
  }
  if (t < 212.6) {
    // a hundred little failures on that classroom floor
    const bs = beatsIn(208.9, 212.6);
    const n = Math.min(FAILS.length, Math.floor(ramp(t, 208.9, 212.4) * FAILS.length) + 1);
    return (
      <>
        <Stage bg="bg_tent_day" zoom={1.3 + 0.4 * ramp(t, 208.9, 212.6)} cx={90} cy={214}>
          <Crowd t={t} mad={0.5} />
          <Floorprops t={t} items={FAILS.slice(0, n)} />
          <Spr name={pip(t, "stand", "flat", undefined, true)} x={90} y={FEET} />
        </Stage>
        <div style={{ position: "absolute", left: 560, top: 430, width: 360, padding: "6px 0 10px", background: "#fbf0dc", border: "5px solid #1b1325", boxShadow: "8px 8px 0 #1b1325", textAlign: "center", fontFamily: DRIP, fontSize: 72, color: "#ff3d8b", transform: `rotate(4deg) scale(${1 + 0.12 * pulse(t, 9)})` }}>
          {`FAILS: ${n * 6}`}
          <Tape x={330} y={4} w={90} rot={35} />
        </div>
      </>
    );
  }
  if (t < 216.36) {
    // he wanted an entrance worth remembering
    const second = t > 214.6;
    return (
      <>
        <Stage bg="bg_tent_day" {...cam(2.2 + 0.05 * pulse(t), 110)}>
          <Crowd t={t} />
          <Spr name={rm(t, second ? "armsup" : "point", "angry", true)} x={110} y={FEET} flip />
        </Stage>
        <Poster text={second ? "SOMETHING I'VE\nNEVER SEEN!" : "ENTRANCE!!"} y={440} size={second ? 76 : 130} scale={backOut(ramp(t, second ? 214.6 : 212.6, (second ? 214.6 : 212.6) + 0.25))} rot={-4} />
      </>
    );
  }
  if (t < 219.92) {
    // raw, unexpected, honest, clean
    const ws = [...W(108), ...W(109)].filter((w) => /raw|unexpected|honest|clean/i.test(w.w));
    return (
      <>
        <Stage bg="bg_tent_day" {...cam(1.6, 90)}>
          <Crowd t={t} />
          <Spr name={rm(t, "point", "flat")} x={140} y={FEET} flip />
          <Spr name={pip(t, "shrug", "side", undefined, true)} x={62} y={FEET} />
        </Stage>
        {ws.map((w, i) => t > w.t - 0.05 && <Poster key={i} text={w.w.replace(/[^A-Za-z]/g, "").toUpperCase()} x={300 + (i % 2) * 480} y={440 + Math.floor(i / 2) * 150} w={560} size={78} color="#fbf0dc" rot={(i % 2 ? 6 : -6)} scale={backOut(ramp(t, w.t - 0.05, w.t + 0.15))} />)}
      </>
    );
  }
  if (t < 225.52) {
    // every character, every gesture, every bit
    const bi = beatIndex(t);
    const looks = [
      () => tr("strong", t, "armsup", "grin"), () => pip(t, "point", "grin", "4sn"), () => tr("juggler", t, "jump", "grin"), () => tr("tight", t, "point", "grin"),
      () => pip(t, "armsup", "grin", "3n"), () => tr("fire", t, "armsup", "grin"), () => tr("uni", t, "jump", "grin"), () => pip(t, "shrug", "grin", "2n"), () => rm(t, "armsup", "grin"),
    ];
    const slump = t > 223.72;
    const name = slump ? pip(t, "slump", "tired") : looks[bi % looks.length]();
    return (
      <>
        <Stage bg={slump ? "bg_tent_day" : undefined} {...cam(2.0 + 0.1 * pulse(t), 90)} under={slump ? undefined : <Sunburst t={t} speed={200} a="#ff3d8b" b="#f2c14e" />}>
          {slump && <Crowd t={t} />}
          <Spr name={name} x={90} y={FEET} scale={1 + 0.1 * pulse(t, 10)} />
          {slump && <Floorprops t={t} items={FAILS} />}
        </Stage>
        {!slump && <Poster text={["CHARACTER", "GESTURE", "BIT", "OFFERING"][bi % 4] + "?"} y={430} size={64} color="#fbf0dc" />}
      </>
    );
  }
  if (t < 227.28) {
    // sick of it: then the silence
    if (t > 227.0) return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "#000" }} />;
    return (
      <>
        <Stage bg="bg_tent_red" {...cam(3.0 + 0.6 * ramp(t, 225.5, 227.0), 90, 6)} shakeX={Math.sin(t * 60) * 0.8}>
          <Spr name={pip(t, "stand", "flat", undefined, true)} x={90} y={FEET} />
        </Stage>
        <Poster text={"SICK OF IT."} y={420} size={110} color="#fbf0dc" scale={backOut(ramp(t, 225.6, 225.9))} />
      </>
    );
  }
  if (t < 229.04) {
    // so I walked into the classroom: slow, a spotlight, the spark follows
    const x = 20 + ramp(t, 227.28, 229.04) * 60;
    return (
      <>
        <Stage bg="bg_tent_dark" {...cam(1.4, 90)}>
          <Crowd t={t} grey mad={0} />
          <Cone x={x} o={0.3} />
          <Spr name={pip(t, walkPose(t, 2.5), "flat", undefined, true)} x={x} y={FEET} />
        </Stage>
        <Rig t={t} mood="idle" aim={[540 + (x - 90) * 8.4, 1050]} />
        {t > GUN_DOWN && <Spr name="glue" x={860 - (t - GUN_DOWN) * 60} y={780 + Math.min(1, (t - GUN_DOWN) / 0.7) ** 2 * 1000} anchor="center" scale={11} rot={(t - GUN_DOWN) * 260} />}
        {t > GUN_DOWN + 0.2 && (
          <div style={{ position: "absolute", left: 190, top: 470, width: 700, padding: "6px 0 12px", background: "#fbf0dc", border: "5px solid #1b1325", boxShadow: "8px 8px 0 #1b1325", textAlign: "center", fontFamily: SCRIPT, fontSize: 68, color: "#8a1a4a", transform: `rotate(-3deg) scale(${backOut(ramp(t, GUN_DOWN + 0.2, GUN_DOWN + 0.45))})`, opacity: 1 - ramp(t, 228.8, 229.04) }}>
            I put the glue down.
            <Tape x={10} y={8} w={100} rot={-30} />
          </div>
        )}
      </>
    );
  }
  if (t < 231.36) {
    // looked my teacher in the eye
    const mine = t < 230.2;
    return (
      <Stage bg="bg_tent_dark" zoom={6} cx={mine ? 88 : 92} cy={FEET - 28}>
        <Spr name={mine ? pip(t, "stand", "flat") : rm(t, "stand", "shock")} x={90} y={FEET} flip={!mine} />
      </Stage>
    );
  }
  if (t < 234.92) {
    // raised my middle finger and held it there up high
    const wide = t > 233.04;
    const tw = 1 + 0.25 * Math.sin(t * 20);
    return (
      <>
        <Stage bg="bg_tent_day" {...(wide ? cam(1.3, 90) : cam(2.6, 84, -4))} shakeY={!wide && t < 231.7 ? 1 : 0}>
          <Crowd t={t} gasp={wide} />
          {wide && <Spr name={rm(t, "slump", "shock")} x={136} y={FEET} flip />}
          <Spr name={pip(t, "fingerup", "flat")} x={wide ? 66 : 84} y={FEET} />
          <Spr name="censor" x={(wide ? 66 : 84) + 6} y={FEET - 42} anchor="center" scale={2.4 * tw} rot={t * 200} />
          <Burst t={t} t0={231.5} x={90} y={FEET - 44} n={10} kinds={["star", "spark_tiny"]} spread={40} up={40} dur={1.4} />
        </Stage>
        {wide && <Rig t={t} mood="cheer" aim={[400, 1050]} />}
        {wide && <Poster text={"GASP!"} y={440} size={120} scale={backOut(ramp(t, 233.04, 233.3))} />}
      </>
    );
  }
  if (t < 238.4) {
    // walked across, opened up the window wide (a zip in the tent canvas)
    const x = 40 + ramp(t, 234.92, 235.9) * 80;
    const open = easeOut(ramp(t, 235.92, 237.0));
    const ww = 4 + open * 36, wx = 124, wy = 148, wh = 46;
    return (
      <>
        <Stage bg="bg_tent_day" {...cam(1.4, 100)}>
          <Crowd t={t} mad={0} />
          <div style={{ position: "absolute", left: wx - ww / 2, top: wy, width: ww, height: wh, overflow: "hidden", border: "1px solid #1b1325" }}>
            <img src={staticFile("px/bg_meadow.png")} style={{ position: "absolute", left: -(90 - ww / 2), top: -130, width: SW, height: 320, imageRendering: "pixelated" }} />
          </div>
          <Spr name={pip(t, t < 235.9 ? walkPose(t, 3) : "point", "flat", undefined, true)} x={x} y={FEET} flip={t > 235.9 ? false : false} />
          <Spr name={rm(t, "stand", "shock")} x={40} y={FEET} />
        </Stage>
        <Rig t={t} mood="cheer" aim={[700, 900]} />
      </>
    );
  }
  if (t < 240.6) {
    // with remarkable economy...
    const p = ramp(t, 238.4, 240.4);
    return (
      <Stage bg="bg_tent_day" {...cam(1.4, 100)}>
        <Crowd t={t} mad={0} eyes={p > 0.5} />
        <div style={{ position: "absolute", left: 124 - 20, top: 148, width: 40, height: 46, overflow: "hidden", border: "1px solid #1b1325" }}>
          <img src={staticFile("px/bg_meadow.png")} style={{ position: "absolute", left: -70, top: -130, width: SW, height: 320, imageRendering: "pixelated" }} />
        </div>
        <Spr name={pip(t, "jump", "smile")} x={120 + p * 4} y={FEET - p * 34} scale={1 - p * 0.35} opacity={1 - ramp(p, 0.85, 1)} />
        <Spr name={rm(t, "stand", "shock")} x={40} y={FEET} />
      </Stage>
    );
  }
  if (t < 244.4) {
    // I climbed to the other side
    const p = easeOut(ramp(t, 240.6, 242.0));
    return (
      <Stage bg="bg_meadow" {...cam(1.4, 90, 6)}>
        <Spr name="bigtop" x={90} y={208} rot={t > 243.4 ? Math.sin(t * 50) * 1.5 : 0} />
        <Spr name={pip(t, p < 1 ? "jump" : "armsup", "grin", undefined, true)} x={110 + p * 20} y={150 + p * (FEET - 150) - Math.sin(p * Math.PI) * 20} />
      </Stage>
    );
  }
  return null;
}

// ------------------------------------------------------------------ 244.4 – 264.4: the exit, the lovely view
function Exit({ t }: { t: number }) {
  if (t < 256.6) {
    const lift = easeIn(ramp(t, 244.4, 249.0));
    const bs = beatsIn(244.4, 256.6);
    const money = between(t, 247.6, 251.4);
    const via = between(t, 251.4, 252.6);
    const doorway = t > 254.9;
    return (
      <>
        <Stage bg="bg_meadow" {...cam(1.25 + 0.05 * pulse(t), 90, 6)} under={via ? <Sunburst t={t} a="#8fd3f4" b="#f2c14e" speed={160} /> : undefined}>
          {!via && <Spr name="bigtop" x={90 + Math.sin(t * 2) * 6 * lift} y={208 - lift * 260} rot={Math.sin(t * 3) * 6 * lift} />}
          {!via && [0, 1, 2, 3].map((r) => <Spr key={r} name={`crowd${r}`} x={0} y={160 + r * 11 - ((beatIndex(t) + r) % 2 ? Math.round(hop(t) * 3) : 0)} anchor="topleft" opacity={ramp(lift, 0.2, 0.6)} />)}
          {[["strong", 20], ["juggler", 46], ["fire", 134], ["uni", 160]].map(([k, x], i) => <Spr key={k} name={tr(k as string, t, beatIndex(t) % 2 ? "jump" : "armsup", "grin", true, i)} x={x as number} y={FEET - Math.round(hop(t) * 8)} />)}
          {doorway && <Spr name={rm(t, "shrug", "grin")} x={112} y={FEET} flip />}
          <Spr name={pip(t, beatIndex(t) % 2 ? "armsup" : "jump", "grin", undefined, true)} x={doorway ? 74 : 90} y={FEET - Math.round(hop(t) * 10)} />
          {money && <Spr name="moneybag" x={90} y={FEET - 70} anchor="center" scale={2} />}
          {money && bs.map((b, i) => <Burst key={`m${i}`} t={t} t0={b} x={90} y={FEET - 70} n={8} kinds={["coin"]} spread={60} up={100} dur={1.4} seed={i} />)}
          {!money && bs.map((b, i) => <Burst key={`f${i}`} t={t} t0={b} x={30 + rnd(i, 5) * 120} y={60 + rnd(i, 6) * 60} n={12} kinds={["star", "spark_tiny", "heart"]} spread={40} up={20} dur={1.2} seed={i} />)}
        </Stage>
        {via && <Poster text={"VIA\nNEGATIVA!"} y={440} size={130} scale={1 + 0.1 * pulse(t, 8)} />}
        {between(t, 252.6, 254.9) && <Poster text={"MEMORABLE!"} y={460} size={110} rot={Math.sin(t * 5) * 4} />}
        <Rig t={t} mood="cheer" aim={[540, 1050]} beam={0.12} />
      </>
    );
  }
  if (t < 261.0) {
    // an exit with a lovely view
    const p = easeInOut(ramp(t, 256.6, 260.5));
    return (
      <>
        <Stage bg="bg_meadow" {...cam(1.6 - p * 0.5, 90, 4 + p * 10)}>
          <Spr name={pip(t, "sit", "smile", undefined, true)} x={80} y={FEET} />
          <Spr name="spark_idle" x={100} y={FEET - 6} anchor="center" scale={1} />
          <Spr name="balloon" x={140 + Math.sin(t) * 3} y={120 - (t - 256.6) * 8} />
          <Spr name="dove" x={40 + (t - 256.6) * 12} y={90 + Math.sin(t * 3) * 4} anchor="center" />
        </Stage>
      </>
    );
  }
  // I went home for the day.
  const walk = ramp(t, 261.0, 264.0);
  const off = t > 263.2;
  return (
    <>
      <Stage bg="bg_evening" {...cam(1.15, 90, 6)}>
        <Spr name={pip(t, walkPose(t, 2.2), "smile")} x={70 + walk * 70} y={FEET - walk * 8} scale={0.9 - walk * 0.4} />
      </Stage>
      <Rig t={t} x={300} y={900} scale={13} wave={!off} mood="idle" aim={[540 + walk * 400, 1120]} on={!off} beam={0.18} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "#120a18", opacity: ramp(t, 263.2, 263.6) }} />
      {t > 263.5 && <Poster text={"FIN."} y={760} size={170} color="#f2c14e" opacity={ramp(t, 263.5, 263.8)} />}
    </>
  );
}

// ------------------------------------------------------------------ the title card
function Title({ t }: { t: number }) {
  if (t > 5.0) return null;
  const inK = backOut(ramp(t, 0.1, 0.6));
  const out = ramp(t, 4.6, 5.0);
  const fx = 1200 - ramp(t, 0.4, 4.4) * 1500;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - out }}>
      <Poster text={"The Greatest"} y={300} size={120} scale={inK} color="#fbf0dc" font={GOTH} />
      <Poster text={"show at"} y={440} size={110} scale={inK} color="#f2c14e" font={SCRIPT} shadow="#1b1325" />
      <Poster text={"9 AM"} y={560} size={230} scale={inK * (1 + 0.06 * pulse(t))} rot={-3} />
      <div style={{ position: "absolute", left: 140, top: 850, width: 800, padding: "8px 0 14px", background: "#fbf0dc", border: "5px solid #1b1325", transform: `rotate(-2deg) scale(${backOut(ramp(t, 0.8, 1.2))})`, textAlign: "center", fontFamily: SCRIPT, fontSize: 64, color: "#8a1a4a", boxShadow: "10px 10px 0 #1b1325" }}>
        a gilded junk production
        <Tape x={20} y={6} w={110} rot={-30} />
        <Tape x={780} y={70} w={110} rot={-30} />
      </div>
      {t > 0.4 && t < 4.4 && <Rig t={t} x={fx} y={1040 + Math.sin(t * 4) * 40} mood="cheer" scale={9} on={false} />}
    </div>
  );
}

// ------------------------------------------------------------------ programme data
const ACT = (t: number) => {
  const a: [number, string][] = [
    [0, "I · The Arrival"], [23.2, "II · House Rules"], [33.3, "III · The Gaze"], [50.2, "IV · The Notes"], [79.6, "V · The Gaze"],
    [97.2, "VI · The Ensemble"], [126.3, "VII · Louder"], [141.4, "VIII · The Toll"], [156.4, "IX · The Hallway"], [188.2, "Intermission"],
    [205.6, "X · The Final Act"], [227.28, "XI · The Entrance"], [244.4, "XII · The Exit"], [261.0, "Fin"],
  ];
  let s = a[0][1];
  for (const [x, n] of a) if (t >= x) s = n;
  return s;
};
const DAY = (t: number) => `DAY ${Math.floor(keys(t, [[0, 1], [50, 7], [52.4, 8], [54.3, 240], [156, 300], [188, 330], [202, 411], [205.6, 412], [264.4, 412]]))}`;
const TUITION = (t: number) => keys(t, [[8.68, 0], [10.64, 48000], [141.4, 61000], [143.1, 61000], [145.2, 240000], [247.6, 240000], [249.7, 999999], [264.4, 999999]]);

// gold leaf flying off the frame where it tears (one piece per lost layer)
const TEAR_AT: [number, number][] = [[820, 40], [30, 900], [540, 1890], [1050, 1000], [200, 40]];
function TearFlakes({ t }: { t: number }) {
  return (
    <>
      {LAYER_T.map((t0, j) => {
        const lt = t - t0;
        if (lt < 0 || lt > 1.8) return null;
        const [ox, oy] = TEAR_AT[j];
        return Array.from({ length: 22 }, (_, i) => {
          const a = rnd(i, j + 40) * Math.PI * 2;
          const v = 300 + rnd(i, j + 41) * 500;
          const x = ox + Math.cos(a) * v * lt + (540 - ox) * 0.4 * lt;
          const y = oy + Math.sin(a) * v * lt * 0.6 + 900 * lt * lt;
          return <Spr key={`${j}-${i}`} name={i % 3 ? "gildflake" : "cardflake"} x={x} y={y} anchor="center" scale={10 + (i % 3) * 3} rot={lt * 500 * (i % 2 ? 1 : -1)} opacity={1 - ramp(lt, 1.3, 1.8)} />;
        });
      })}
    </>
  );
}

// ------------------------------------------------------------------ the whole piece
function Video() {
  const t = useT();
  let scene: React.ReactNode;
  let theme: "red" | "dark" | "night" | "gold" = "red";
  let box = true;
  if (t < 8.68) scene = <Arrival t={t} />;
  else if (t < 12.36) scene = <Fortune t={t} />;
  else if (t < 18.2) scene = <Residual t={t} />;
  else if (t < 23.2) scene = <Tests t={t} />;
  else if (t < 30.6) scene = <Rules t={t} />;
  else if (t < 33.3) scene = <Lights t={t} />;
  else if (t < 48.8) scene = <Chorus t={t} o={{ base: 16, bg: "bg_tent_day", takes: 2, item: "jacket", layerT: LAYER_T[1], variant: "first" }} />;
  else if (t < 79.6) scene = <Verse2 t={t} />;
  else if (t < 95.6) scene = <Chorus t={t} o={{ base: 40, bg: "bg_tent_night", takes: 6, item: "collar", layerT: LAYER_T[2], variant: "second" }} />;
  else if (t < 126.32) scene = <Ensemble t={t} />;
  else if (t < 141.4) { scene = <Bridge t={t} />; box = true; }
  else if (t < 156.4) { scene = <Chorus t={t} o={{ base: 78, bg: "bg_tent_red", red: true, takes: 10, item: "nose", layerT: LAYER_T[4], variant: "third" }} />; }
  else if (t < 188.2) { scene = <Hallway t={t} />; theme = "night"; }
  else if (t < 205.6) { scene = <Intermission t={t} />; theme = "dark"; }
  else if (t < 244.4) scene = <Entrance t={t} />;
  else { scene = <Exit t={t} />; theme = "gold"; }
  if (t >= 141.4 && t < 156.4) theme = "red";
  const silent = between(t, 227.0, 227.4);
  // energy: how hard the camera punches on the beat
  const hot = between(t, 0, 8.7) || between(t, 33.3, 48.8) || between(t, 79.6, 95.6) || between(t, 126.3, 156.4) || between(t, 188.2, 205.6) || between(t, 208.0, 222.0) || between(t, 244.4, 256.6);
  const calm = between(t, 226.8, 231.4) || t > 256.6;
  const e = calm ? 0 : hot ? 1 : 0.45;
  const side = beatIndex(t, DOWNBEATS) % 2 ? 1 : -1;
  const zoomPunch = 1 + e * (0.028 * pulse(t, 7, DOWNBEATS) + 0.012 * pulse(t, 10));
  const tilt = e * side * 1.1 * pulse(t, 4, DOWNBEATS);
  const xerox = hot && sinceBeat(t, DOWNBEATS) < 0.07 && beatIndex(t, DOWNBEATS) % 4 === 0;
  // the frame: one piece torn off per lost layer; in the lovely view it falls away
  const fall = easeIn(ramp(t, 257.0, 259.2));
  const hudHidden = Math.max(1 - ramp(t, 4.8, 5.4), silent ? 1 : 0, ramp(t, 262.6, 263.2));
  return (
    <AbsoluteFill style={{ background: "#1b1325", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${zoomPunch}) rotate(${tilt}deg)`, transformOrigin: "50% 45%", filter: xerox ? "contrast(1.6) saturate(1.5) hue-rotate(-12deg)" : undefined }}>
        {scene}
      </div>
      {t < 259.4 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${fall * 2100}px) rotate(${fall * 9}deg)`, opacity: silent ? 0 : 1 }}>
          <GiltFrame t={t} k={removedAt(t)} />
        </div>
      )}
      <TearFlakes t={t} />
      {hot && !silent && [0, 1].map((i) => {
        const mine = (beatIndex(t, DOWNBEATS) + i) % 2 === 0;
        const rise = 170 + (mine ? 230 * Math.exp(-sinceBeat(t, DOWNBEATS) * 3.5) : 0) + 20 * Math.sin(t * 3 + i);
        return <Spr key={i} name={i ? "putto2" : "putto"} x={i ? 960 : 120} y={2040 + 60 - rise} scale={10} rot={(i ? 1 : -1) * (8 + 10 * Math.sin(t * 4 + i * 2))} flip={!!i} />;
      })}
      <Grain t={t} amount={calm ? 0.25 : 0.45} />
      <Programme t={t} act={ACT(t)} day={DAY(t)} tuition={TUITION(t)} removed={removedAt(t)} hidden={hudHidden} dark={t > 156.4 && t < 205.6} />
      {box && !silent && <Marquee t={t} theme={theme} />}
      <Title t={t} />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <Composition id="greatest-show-9am-gilded-junk" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(END * FPS)} />
));

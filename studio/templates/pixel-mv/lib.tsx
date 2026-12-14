// Shared parts: the pixel stage and camera, sprites, the cozy light and grain, the craft-paper HUD and lyric card.
import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "raea";
import manifest from "./media/px/manifest.json";
import song from "./media/song.song.json";
import lyrics from "./data/lyrics.json";
import video from "./video.json";

export const PX = 6;
export const SW = 180, SH = 320;
export const PIX = "'Pixelify Sans'";
export const HAND = "'Patrick Hand'";
export const SCRAWL = "'Caveat'";
export const INK = "#2b1b29";
export const PAPER = "#f6ead2";

export type Line = { section: string; text: string; start: number; end: number; sungEnd: number; words: { w: string; t: number }[] };
export const LINES = lyrics as Line[];
export const BEATS: number[] = song.beats;
export const DOWNBEATS: number[] = song.downbeats;
export const S = (i: number) => LINES[i].start;
export const E = (i: number) => LINES[i].end;
export const WT = (i: number, k: number) => LINES[i].words[Math.min(k, LINES[i].words.length - 1)].t;
/** the time of the first word in line i matching re, e.g. wordT(12, /shoes/i); the line start if none */
export const wordT = (i: number, re: RegExp) => LINES[i].words.find((w) => re.test(w.w))?.t ?? LINES[i].start;

// The video runs past the song by video.json "outro" seconds (15 by default): the end plate, with open space for
// YouTube's end screen (Subscribe and a video). YouTube can't swap a video's file, so the space is built in from the
// start instead of added after upload. studio.sh finish warns when a master has no outro.
export const SONG_END = (song as { duration: number }).duration;
export const OUTRO = (video as { outro?: number }).outro ?? 15;
export const END = SONG_END + OUTRO;
/** the end-screen area of a 9:16 frame: keep it to plain background during the outro (no text, no subjects) */
export const END_ZONE = { top: 700, bottom: 1700 };

export function useT() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
}
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const backOut = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const between = (t: number, a: number, b: number) => t >= a && t < b;
export const rnd = (i: number, s = 1) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

function lastIndex(t: number, list: number[]) {
  let lo = 0, hi = list.length - 1, best = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return best;
}
export const sinceBeat = (t: number, list: number[] = BEATS) => { const i = lastIndex(t, list); return i < 0 ? Infinity : t - list[i]; };
export const beatIndex = (t: number, list: number[] = BEATS) => lastIndex(t, list) + 1;
export const pulse = (t: number, decay = 6, list: number[] = BEATS) => Math.exp(-sinceBeat(t, list) * decay);
export const hop = (t: number, list: number[] = BEATS) => { const s = sinceBeat(t, list); return s < 0.22 ? Math.sin((s / 0.22) * Math.PI) : 0; };
export const beatsIn = (a: number, b: number) => BEATS.filter((x) => x >= a && x < b);

const SIZES = (manifest as { sprites: Record<string, [number, number]> }).sprites;
export const hasSprite = (n: string) => !!SIZES[n];

type SprProps = { name: string; x: number; y: number; flip?: boolean; opacity?: number; scale?: number; sx?: number; sy?: number; rot?: number; anchor?: "feet" | "center" | "topleft"; filter?: string };
export function Spr({ name, x, y, flip, opacity = 1, scale = 1, sx = 1, sy = 1, rot = 0, anchor = "feet", filter }: SprProps) {
  const sz = SIZES[name];
  if (!sz) throw new Error(`no sprite ${name}`);
  const [w, h] = sz;
  const W = w * scale * sx, H = h * scale * sy;
  const left = anchor === "topleft" ? x : x - W / 2;
  const top = anchor === "feet" ? y - H : anchor === "center" ? y - H / 2 : y;
  const tf = [flip ? "scaleX(-1)" : "", rot ? `rotate(${rot}deg)` : ""].filter(Boolean).join(" ");
  if (opacity <= 0.001) return null;
  return (
    <img src={staticFile(`px/${name}.png`)} style={{ position: "absolute", left: Math.round(left), top: Math.round(top), width: W, height: H, imageRendering: "pixelated", opacity, transform: tf || undefined, transformOrigin: anchor === "feet" ? "50% 100%" : "50% 50%", filter }} />
  );
}

/** the stage: 180 x 320 logical pixels with a camera (zoom about a point, shake, tilt) */
export function Stage({ bg, zoom = 1, cx = SW / 2, cy = SH / 2, shakeX = 0, shakeY = 0, rot = 0, children, under, filter }: { bg?: string; zoom?: number; cx?: number; cy?: number; shakeX?: number; shakeY?: number; rot?: number; children?: React.ReactNode; under?: React.ReactNode; filter?: string }) {
  const s = PX * zoom;
  let tx = 540 - cx * s + shakeX * PX, ty = 960 - cy * s + shakeY * PX;
  if (Math.abs(rot) < 0.01) {
    tx = Math.min(0, Math.max(1080 - SW * s, tx));
    ty = Math.min(0, Math.max(1920 - SH * s, ty));
  }
  const rs = Math.abs(rot) > 90 ? 1.0 : 1 + Math.abs(rot) * 0.025;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden", filter }}>
      {under}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: rot ? `rotate(${rot}deg) scale(${rs})` : undefined, transformOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transform: `translate(${Math.round(tx)}px, ${Math.round(ty)}px) scale(${s})`, transformOrigin: "0 0" }}>
          {bg && <img src={staticFile(`px/${bg}.png`)} style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, imageRendering: "pixelated" }} />}
          {children}
        </div>
      </div>
    </div>
  );
}

/** a soft pool of light in stage coordinates, added on top (screen blend) */
export function Glow({ x, y, r, color = "255,214,150", o = 0.5, squash = 1 }: { x: number; y: number; r: number; color?: string; o?: number; squash?: number }) {
  if (o <= 0.005) return null;
  return <div style={{ position: "absolute", left: x - r, top: y - r * squash, width: r * 2, height: r * 2 * squash, background: `radial-gradient(ellipse at center, rgba(${color},${o}) 0%, rgba(${color},${o * 0.45}) 35%, rgba(${color},0) 70%)`, mixBlendMode: "screen" }} />;
}

/** a light shaft (a slanted beam) in stage coordinates */
export function Beam({ x, y, w, h, skew = -28, o = 0.25, color = "255,236,200" }: { x: number; y: number; w: number; h: number; skew?: number; o?: number; color?: string }) {
  if (o <= 0.005) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `skewX(${skew}deg)`, transformOrigin: "0 0", background: `linear-gradient(180deg, rgba(${color},${o}) 0%, rgba(${color},${o * 0.5}) 60%, rgba(${color},0) 100%)`, mixBlendMode: "screen" }} />;
}

/** atmosphere over the whole frame: colour grade, dust motes, vignette, film grain */
export function Atmos({ t, frame, grade, gradeO = 0.18, dust = 26, dustColor = "255,240,210", vignette = 0.55, grain = 0.55, lift }: { t: number; frame: number; grade?: string; gradeO?: number; dust?: number; dustColor?: string; vignette?: number; grain?: number; lift?: string }) {
  const motes: React.ReactNode[] = [];
  for (let i = 0; i < dust; i++) {
    const sp = 6 + rnd(i, 3) * 14;
    const x = (rnd(i, 1) * 1080 + Math.sin(t * 0.4 + i) * 40 + t * sp * (rnd(i, 7) > 0.5 ? 1 : -1)) % 1080;
    const y = (rnd(i, 2) * 1920 - t * sp * 1.4 + 1920 * 4) % 1920;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (1 + rnd(i, 5) * 2) + i));
    const s = rnd(i, 9) > 0.8 ? 12 : 6;
    motes.push(<div key={i} style={{ position: "absolute", left: Math.round((x + 1080) % 1080 / 6) * 6, top: Math.round(y / 6) * 6, width: s, height: s, background: `rgba(${dustColor},${0.55 * tw})` }} />);
  }
  return (
    <>
      {grade && <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: grade, opacity: gradeO, mixBlendMode: "multiply" }} />}
      {lift && <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: lift, opacity: 0.12, mixBlendMode: "screen" }} />}
      {motes}
      {vignette > 0 && <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: `radial-gradient(ellipse at 50% 45%, rgba(20,10,20,0) 48%, rgba(20,10,20,${vignette}) 100%)` }} />}
      {grain > 0 && <img src={staticFile(`px/grain${frame % 4}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, imageRendering: "pixelated", opacity: grain }} />}
    </>
  );
}

export function PText({ x, y, children, size = 8, color = PAPER, font = PIX, align = "center", weight = 700, shadow = true, w = 160, rot = 0, opacity = 1 }: { x: number; y: number; children: React.ReactNode; size?: number; color?: string; font?: string; align?: "center" | "left" | "right"; weight?: number; shadow?: boolean; w?: number; rot?: number; opacity?: number }) {
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  if (opacity <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.1, color, opacity, textShadow: shadow ? `1px 1px 0 ${INK}` : undefined, transform: rot ? `rotate(${rot}deg)` : undefined, whiteSpace: "pre-wrap" }}>{children}</div>
  );
}

/** ransom-note collage letters: each letter cut out of a different scrap of paper */
const SCRAPS = ["#f6ead2", "#e8a3a6", "#e2b55e", "#9fc4d8", "#cfe0b0", "#efdcbc", "#d9584e", "#c9b6e0"];
export function Collage({ text, x = 540, y, size = 110, t, t0, seed = 1, opacity = 1, scale = 1, rot = 0, stagger = 0.035, inkOn = ["#d9584e", "#2b1b29"] }: { text: string; x?: number; y: number; size?: number; t: number; t0: number; seed?: number; opacity?: number; scale?: number; rot?: number; stagger?: number; inkOn?: string[] }) {
  const letters = text.split("");
  const lines = text.split("\n");
  let idx = 0;
  if (opacity <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x - 520, top: y, width: 1040, textAlign: "center", opacity, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: "50% 30%" }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ display: "block", marginBottom: size * 0.12 }}>
          {ln.split("").map((ch, ci) => {
            const i = idx++;
            if (ch === " ") return <span key={ci} style={{ display: "inline-block", width: size * 0.32 }} />;
            const k = backOut(ramp(t, t0 + i * stagger, t0 + i * stagger + 0.16));
            if (k <= 0) return <span key={ci} style={{ display: "inline-block", width: size * 0.62, height: size }} />;
            const bg = SCRAPS[Math.floor(rnd(i, seed) * SCRAPS.length)];
            const dark = bg === "#d9584e";
            const fc = dark ? "#f6ead2" : inkOn[Math.floor(rnd(i, seed + 4) * inkOn.length)];
            const fonts = [PIX, HAND, SCRAWL];
            const f = fonts[Math.floor(rnd(i, seed + 2) * fonts.length)];
            return (
              <span key={ci} style={{ display: "inline-block", margin: `0 ${size * 0.03}px`, padding: `${size * 0.02}px ${size * 0.08}px 0`, background: bg, color: fc, fontFamily: f, fontWeight: 700, fontSize: size * (f === SCRAWL ? 1.15 : 0.92), lineHeight: 1.05, transform: `rotate(${(rnd(i, seed + 1) - 0.5) * 16}deg) scale(${k}) translateY(${(rnd(i, seed + 3) - 0.5) * size * 0.12}px)`, boxShadow: `${size * 0.05}px ${size * 0.05}px 0 rgba(43,27,41,0.55)` }}>{ch}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** a sticky note in video pixels, handwritten */
export function Sticky({ text, x, y, w = 440, rot = 0, color = "#f2d77a", size = 62, k = 1, opacity = 1 }: { text: string; x: number; y: number; w?: number; rot?: number; color?: string; size?: number; k?: number; opacity?: number }) {
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * k})`, opacity: opacity * k }}>
      <div style={{ position: "absolute", left: w / 2 - 60, top: -18, width: 120, height: 36, background: "rgba(246,234,210,0.75)", transform: `rotate(${-rot * 0.6 + 3}deg)` }} />
      <div style={{ background: color, padding: "26px 26px 22px", textAlign: "center", fontFamily: HAND, fontSize: size, lineHeight: 1.02, color: INK, boxShadow: "10px 12px 0 rgba(43,27,41,0.45)" }}>{text}</div>
    </div>
  );
}

/** a rubber stamp in video pixels */
export function Stamp({ t, t0, t1, text, x = 540, y = 760, color = "#d9584e", size = 84, rot = -8 }: { t: number; t0: number; t1: number; text: string; x?: number; y?: number; color?: string; size?: number; rot?: number }) {
  if (t < t0 || t > t1) return null;
  const k = easeOut(ramp(t, t0, t0 + 0.1));
  const sc = 1.7 - 0.7 * k;
  const fade = 1 - ramp(t, t1 - 0.12, t1);
  return (
    <div style={{ position: "absolute", left: x - 520, top: y - size, width: 1040, textAlign: "center", transform: `rotate(${rot}deg) scale(${sc})`, opacity: k * fade * 0.92 }}>
      <span style={{ display: "inline-block", fontFamily: PIX, fontWeight: 700, fontSize: size, lineHeight: 1.15, color, padding: "16px 30px 8px", border: `12px solid ${color}`, background: "rgba(246,234,210,0.35)", letterSpacing: 4 }}>{text}</span>
    </div>
  );
}

/** The outro: the last place as a postcard across the top (its ground lifted to just above END_ZONE), the title and
 *  artist over it, then plain dark space below for YouTube's end screen. t is seconds into the outro. Characters go in
 *  children (stage coordinates, standing on `ground`). */
export function EndPlate({ t, bg, title, artist, zoom = 1.45, cx = SW / 2, cy = SH / 2, ground = 217, veil = "20,12,24", children }: { t: number; bg: string; title: string; artist: string; zoom?: number; cx?: number; cy?: number; ground?: number; veil?: string; children?: React.ReactNode }) {
  const frame = useCurrentFrame();
  const fade = Math.min(ramp(t, 0, 1.2), 1 - ramp(t, OUTRO - 1, OUTRO));
  const card = easeOut(ramp(t, 0.6, 1.8));
  const s = PX * zoom, ty = Math.min(0, Math.max(1920 - SH * s, 960 - cy * s)); // the Stage's own camera clamp
  const lift = END_ZONE.top - 60 - (ty + ground * s);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: `rgb(${veil})` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: END_ZONE.top, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: lift, width: 1080, height: 1920 }}>
          <Stage bg={bg} zoom={zoom + 0.004 * t} cx={cx} cy={cy}>{children}</Stage>
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: END_ZONE.top, background: `linear-gradient(180deg, rgba(${veil},0.35) 0px, rgba(${veil},0) 420px, rgba(${veil},0) ${END_ZONE.top - 160}px, rgb(${veil}) ${END_ZONE.top}px)` }} />
      </div>
      <Collage text={title.toUpperCase()} y={70} size={title.length > 14 ? 84 : 110} t={t} t0={0.6} seed={7} />
      <div style={{ position: "absolute", left: 90, top: 215, width: 900, textAlign: "center", fontFamily: HAND, fontSize: 64, color: PAPER, opacity: card, textShadow: `3px 3px 0 ${INK}`, transform: `translateY(${(1 - card) * 20}px)` }}>{artist}</div>
      <Atmos t={t} frame={frame} dust={18} vignette={0.45} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "#000", opacity: 1 - fade }} />
    </>
  );
}

export function Flash({ amount, color = "#fff4e0" }: { amount: number; color?: string }) {
  if (amount <= 0.01) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: color, opacity: Math.min(1, amount) }} />;
}

export function Fonts() {
  return (
    <style>{`
@font-face { font-family: 'Pixelify Sans'; src: url(${staticFile("fonts/PixelifySans[wght].ttf")}); font-weight: 400 700; }
@font-face { font-family: 'Patrick Hand'; src: url(${staticFile("fonts/PatrickHand-Regular.ttf")}); }
@font-face { font-family: 'Caveat'; src: url(${staticFile("fonts/Caveat.ttf")}); font-weight: 400 700; }
`}</style>
  );
}

// ------------------------------------------------------------------ the HUD: two craft-paper tags taped to the top
function Tape({ x, y, w = 110, rot = 0 }: { x: number; y: number; w?: number; rot?: number }) {
  return <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: 30, background: "rgba(240,226,196,0.78)", transform: `rotate(${rot}deg)`, boxShadow: "0 2px 0 rgba(43,27,41,0.15)" }} />;
}
export type Mood = "warm" | "red" | "night" | "dream" | "dawn";
const CARD: Record<Mood, { paper: string; ink: string; accent: string; hi: string }> = {
  warm: { paper: "#f3e4c6", ink: INK, accent: "#d9584e", hi: "rgba(242,207,106,0.85)" },
  red: { paper: "#f0cfc8", ink: "#3a1420", accent: "#b8323e", hi: "rgba(255,138,122,0.8)" },
  night: { paper: "#d6d8ea", ink: "#1e2148", accent: "#4f6a9e", hi: "rgba(255,217,138,0.85)" },
  dream: { paper: "#f6e2e2", ink: "#4a2a48", accent: "#a06ab8", hi: "rgba(201,182,224,0.9)" },
  dawn: { paper: "#f6e4d6", ink: INK, accent: "#d9584e", hi: "rgba(255,190,150,0.85)" },
};
export function Hud({ t, day, tuition, dignity, layers, hidden = 0, mood = "warm", clock = "9:00 AM" }: { t: number; day: string; tuition: number; dignity: number; layers: number; hidden?: number; mood?: Mood; clock?: string }) {
  if (hidden >= 0.999) return null;
  const c = CARD[mood];
  const wob = Math.sin(t * 0.8) * 0.4;
  const bump = pulse(t, 9, DOWNBEATS);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 600, opacity: 1 - hidden }}>
      <div style={{ position: "absolute", left: 66, top: 236, width: 400, transform: `rotate(${-1.6 + wob}deg)` }}>
        <div style={{ background: c.paper, padding: "22px 26px 18px", boxShadow: "8px 10px 0 rgba(43,27,41,0.35)", color: c.ink, fontFamily: PIX, fontWeight: 700 }}>
          <div style={{ fontSize: 40, lineHeight: 1 }}>{day} <span style={{ color: c.accent }}>·</span> {clock}</div>
          <div style={{ fontFamily: HAND, fontSize: 40, lineHeight: 1.1, marginTop: 8 }}>tuition: <span style={{ color: c.accent, display: "inline-block", transform: `scale(${1 + bump * 0.06})` }}>${Math.floor(tuition).toLocaleString("en-US")}</span></div>
        </div>
        <Tape x={200} y={-14} rot={-3} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 240, width: 390, transform: `rotate(${1.4 - wob}deg)` }}>
        <div style={{ background: c.paper, padding: "18px 24px 16px", boxShadow: "8px 10px 0 rgba(43,27,41,0.35)", color: c.ink }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontFamily: HAND, fontSize: 40, width: 130 }}>dignity</span>
            {[0, 1, 2, 3, 4].map((i) => <img key={i} src={staticFile("px/heart.png")} style={{ width: 40, height: 36, imageRendering: "pixelated", opacity: i < dignity ? 1 : 0.18, filter: i < dignity ? undefined : "grayscale(1)" }} />)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
            <span style={{ fontFamily: HAND, fontSize: 40, width: 130 }}>layers</span>
            {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ width: 34, height: 34, borderRadius: 17, border: `5px solid ${c.ink}`, background: i < layers ? c.accent : "transparent", opacity: i < layers ? 1 : 0.35, marginLeft: 3 }} />)}
          </div>
        </div>
        <Tape x={195} y={-14} rot={4} w={90} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ the lyric card: an index card with a highlighter
const SPEAKER: Record<string, string> = {
  V1: "the class", PRE: "the rules", CH1: "everyone", V2: "you", CH2: "everyone", V3: "the class", BR: "the teacher",
  CH3: "everyone", V4: "you", V5: "you", CH4: "everyone!", SPOKEN: "you, later",
};
export function LyricCard({ t, mood = "warm", hidden = 0 }: { t: number; mood?: Mood; hidden?: number }) {
  let li = -1;
  for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.12 <= t) li = i;
  if (li < 0 || hidden >= 0.999) return null;
  const L = LINES[li];
  if (t > L.end + 0.05) return null;
  const c = CARD[mood];
  const pop = easeOut(ramp(t, L.start - 0.12, L.start + 0.05));
  const fade = 1 - ramp(t, L.end - 0.08, L.end + 0.05);
  const done = t > L.sungEnd + 0.25;
  const rot = (rnd(li, 4) - 0.5) * 2.4;
  const ruled = `repeating-linear-gradient(180deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 69px, ${mood === "night" ? "rgba(79,106,158,0.35)" : "rgba(109,143,201,0.3)"} 69px, ${mood === "night" ? "rgba(79,106,158,0.35)" : "rgba(109,143,201,0.3)"} 72px)`;
  return (
    <div style={{ position: "absolute", left: 66, top: 1150, width: 880, opacity: (1 - hidden) * fade, transform: `translateY(${Math.round((1 - pop) * 40)}px) rotate(${rot * pop}deg)` }}>
      <div style={{ position: "relative", background: c.paper, boxShadow: "10px 12px 0 rgba(43,27,41,0.4)", padding: "58px 44px 40px 74px", minHeight: 200 }}>
        <div style={{ position: "absolute", left: 0, top: 54, width: 880, height: "calc(100% - 70px)", background: ruled }} />
        <div style={{ position: "absolute", left: 52, top: 0, width: 4, height: "100%", background: "rgba(217,88,78,0.5)" }} />
        <div data-raea-role="caption" style={{ position: "relative", fontFamily: PIX, fontWeight: 700, fontSize: 60, lineHeight: "72px", color: c.ink, fontVariantLigatures: "none" }}>
          {L.words.map((w, i) => {
            const on = t >= w.t - 0.06;
            const next = L.words[i + 1]?.t ?? L.sungEnd;
            const now = on && t < next + 0.05 && !done;
            const hk = on ? easeOut(ramp(t, w.t - 0.06, w.t + 0.1)) : 0;
            return (
              <span key={i} style={{ position: "relative", display: "inline-block", marginRight: i < L.words.length - 1 ? 16 : 0, opacity: on ? 1 : 0.18 }}>
                {now && <span style={{ position: "absolute", left: -6, top: 18, width: `calc(${hk * 100}% + 12px)`, height: 46, background: c.hi, transform: "rotate(-1.5deg)" }} />}
                <span style={{ position: "relative", display: "inline-block", transform: now ? `translateY(${-5 * (1 - hk)}px)` : undefined }}>{w.w}</span>
              </span>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, top: -26, background: "rgba(240,226,196,0.92)", padding: "6px 26px 2px", transform: "rotate(-3deg)", fontFamily: HAND, fontSize: 40, color: c.ink, boxShadow: "0 3px 0 rgba(43,27,41,0.2)" }}>{SPEAKER[L.section] ?? ""}</div>
      <Tape x={820} y={-16} rot={8} w={100} />
    </div>
  );
}

// The Party Is Over (Cosmic Tide): shared parts. Time and lyrics, the liquid ground, the camera, glow and grain,
// svg helpers, the liquid lyric, and the Moon (me). Characters live in cast.tsx, props in props.tsx.
import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "raea";
import manifest from "./media/px/manifest.json";
import song from "./media/song.song.json";
import lyrics from "./data/lyrics.json";

export const RETRO = "'Shrikhand'";
export const NEON = "'Monoton'";
export const ROUND = "'Righteous'";
export const SOFT = "'Fredoka'";
export const CREAM = "#fff4dc";
export const INK = "#1a0a2a";
export const ORANGE = "#ff7a1a";
export const MAGENTA = "#e8317a";
export const MUSTARD = "#ffc93c";
export const TEAL = "#19b3a6";
export const VIOLET = "#7a3fc0";
export const CORAL = "#ff7a5c";   // my colour: the Moon's cheeks and glow

export type Line = { section: string; text: string; start: number; end: number; sungEnd: number; words: { w: string; t: number }[] };
export const LINES = lyrics as Line[];
export const BEATS: number[] = song.beats;
export const DOWNBEATS: number[] = song.downbeats;
export const END = (song as { duration: number }).duration;
export const S = (i: number) => LINES[i].start;
export const E = (i: number) => LINES[i].end;
export const WT = (i: number, k: number) => LINES[i].words[Math.min(k, LINES[i].words.length - 1)].t;
export const wordT = (i: number, re: RegExp) => LINES[i].words.find((w) => re.test(w.w))?.t ?? LINES[i].start;

export function useT() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
}
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const backOut = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const between = (t: number, a: number, b: number) => t >= a && t < b;
export const rnd = (i: number, s = 1) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
/** a slow, never-repeating drift in -1..1 (incommensurate sines) */
export const wander = (t: number, s = 0) => (Math.sin(t * 0.31 + s * 1.7) * 0.5 + Math.sin(t * 0.537 + s * 4.1) * 0.3 + Math.sin(t * 0.883 + s * 2.9) * 0.2);
/** 0 -> 1 -> 0 over [a, b] with fades */
export const env = (t: number, a: number, b: number, fi = 0.6, fo = 0.6) => smooth(ramp(t, a, a + fi)) * (1 - smooth(ramp(t, b - fo, b)));
/** a damped wobble after time a: 0 before, rings and settles */
export const wobble = (t: number, a: number, freq = 16, damp = 5) => (t < a ? 0 : Math.exp(-(t - a) * damp) * Math.sin((t - a) * freq));

function lastIndex(t: number, list: number[]) {
  let lo = 0, hi = list.length - 1, best = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return best;
}
export const sinceBeat = (t: number, list: number[] = BEATS) => { const i = lastIndex(t, list); return i < 0 ? Infinity : t - list[i]; };
export const pulse = (t: number, decay = 6, list: number[] = BEATS) => Math.exp(-sinceBeat(t, list) * decay);

// ------------------------------------------------------------------ the liquid ground (art/gen2.py)
const LIQ = (manifest as { liquid: { fps: number; frames: number } }).liquid;
const pad5 = (n: number) => String(n).padStart(5, "0");
export function Liquid({ t, opacity = 1, filter }: { t: number; opacity?: number; filter?: string }) {
  const p = clamp(t * LIQ.fps, 0, LIQ.frames - 2);
  const i = Math.floor(p), k = p - i;
  const st = { position: "absolute" as const, left: 0, top: 0, width: 1080, height: 1920 };
  return (
    <div style={{ ...st, opacity, filter }}>
      <img src={staticFile(`px/liquid/f${pad5(i)}.jpg`)} style={st} />
      {k > 0.02 && <img src={staticFile(`px/liquid/f${pad5(i + 1)}.jpg`)} style={{ ...st, opacity: k }} />}
    </div>
  );
}

export function Fonts() {
  return (
    <style>{`
@font-face { font-family: 'Shrikhand'; src: url(${staticFile("fonts/Shrikhand-Regular.ttf")}); }
@font-face { font-family: 'Monoton'; src: url(${staticFile("fonts/Monoton-Regular.ttf")}); }
@font-face { font-family: 'Righteous'; src: url(${staticFile("fonts/Righteous-Regular.ttf")}); }
@font-face { font-family: 'Fredoka'; src: url(${staticFile("fonts/Fredoka[wdth,wght].ttf")}); }
`}</style>
  );
}

export function Layer({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...style }}>{children}</div>;
}
/** a slow camera over a scene: zoom about (cx, cy), drift, tilt */
export function Cam({ zoom = 1, cx = 540, cy = 860, dx = 0, dy = 0, rot = 0, children, style }: { zoom?: number; cx?: number; cy?: number; dx?: number; dy?: number; rot?: number; children?: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden", ...style }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${zoom})` }}>{children}</div>
    </div>
  );
}
/** a soft pool of light (screen blend) */
export function Glow({ x, y, r, color = "255,214,150", o = 0.5, squash = 1 }: { x: number; y: number; r: number; color?: string; o?: number; squash?: number }) {
  if (o <= 0.005) return null;
  return <div style={{ position: "absolute", left: x - r, top: y - r * squash, width: r * 2, height: r * 2 * squash, background: `radial-gradient(ellipse at center, rgba(${color},${o}) 0%, rgba(${color},${o * 0.4}) 35%, rgba(${color},0) 70%)`, mixBlendMode: "screen" }} />;
}
/** a soft dark pool (to sit text or a character on a busy ground) */
export function Shade({ x, y, rx, ry, o = 0.5, color = "10,4,24" }: { x: number; y: number; rx: number; ry: number; o?: number; color?: string }) {
  if (o <= 0.005) return null;
  return <div style={{ position: "absolute", left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, background: `radial-gradient(ellipse at center, rgba(${color},${o}) 0%, rgba(${color},${o * 0.75}) 45%, rgba(${color},0) 72%)` }} />;
}
export function Atmos({ frame, vignette = 0.55, grain = 0.3 }: { frame: number; vignette?: number; grain?: number }) {
  return (
    <>
      {vignette > 0 && <Layer style={{ background: `radial-gradient(ellipse at 50% 44%, rgba(8,2,20,0) 50%, rgba(8,2,20,${vignette}) 100%)` }} />}
      {grain > 0 && <img src={staticFile(`px/grain${frame % 4}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: grain, imageRendering: "pixelated" }} />}
    </>
  );
}
export function Flash({ amount, color = "#fff4dc" }: { amount: number; color?: string }) {
  if (amount <= 0.01) return null;
  return <Layer style={{ background: color, opacity: Math.min(1, amount) }} />;
}

// ------------------------------------------------------------------ svg helpers
export type Pt = [number, number];
const f1 = (n: number) => n.toFixed(1);
/** a smooth Catmull-Rom path through points */
export function curve(pts: Pt[], closed = false) {
  if (pts.length < 3) return `M ${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L ")}`;
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M ${f1(P[1][0])} ${f1(P[1][1])}`;
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    d += ` C ${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)}, ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)}, ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + (closed ? " Z" : "");
}
/** a blob: a closed wobbling loop of radius r about (0,0) */
export function blob(r: number, t: number, seed = 0, n = 10, amt = 0.12, sy = 1) {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + amt * Math.sin(t * 1.3 + i * 2.1 + seed) * Math.sin(t * 0.7 + i * 1.3 + seed * 2));
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * sy]);
  }
  return curve(pts, true);
}
/** an svg canvas centred at (x, y) with its own origin at the centre */
export function Svg({ x, y, w, h, children, o = 1, rot = 0, scale = 1, sx = 1, pop, blend }: { x: number; y: number; w: number; h: number; children: React.ReactNode; o?: number; rot?: number; scale?: number; sx?: number; pop?: string; blend?: string }) {
  if (o <= 0.01) return null;
  const small = w * h * scale * scale <= 90000;
  return (
    <svg width={w} height={h} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, overflow: "visible", opacity: o, transform: rot || scale !== 1 || sx !== 1 ? `rotate(${rot}deg) scale(${scale * sx}, ${scale})` : undefined, filter: pop && small ? `drop-shadow(5px 6px 0 ${pop})` : undefined, mixBlendMode: blend as React.CSSProperties["mixBlendMode"] }}>
      {children}
    </svg>
  );
}

// ------------------------------------------------------------------ the liquid lyric
/** retro shadow stacks per tone: [first, second, third] offset colours under cream letters */
export const TONES: Record<string, { ink: string; stack: [string, string, string]; glow: string; pool: string }> = {
  sunset: { ink: CREAM, stack: ["#ff7a1a", "#e8317a", "#2b0f45"], glow: "255,214,140", pool: "30,6,40" },
  sea: { ink: "#f4fff8", stack: ["#19b3a6", "#123a6b", "#050a1c"], glow: "140,255,230", pool: "4,14,34" },
  dusk: { ink: CREAM, stack: ["#e8789a", "#4a1d6e", "#0d0720"], glow: "255,190,220", pool: "20,8,40" },
  breath: { ink: "#fff8ec", stack: ["#c88aff", "#3a1f7a", "#0b0520"], glow: "220,190,255", pool: "16,8,44" },
  amber: { ink: "#fffaf0", stack: ["#f0a03a", "#7a3410", "#1a0a02"], glow: "255,210,140", pool: "30,12,2" },
  mint: { ink: "#ffffff", stack: ["#1f9a86", "#0e5a52", "#02140f"], glow: "160,255,230", pool: "2,24,20" },
  acid: { ink: "#fffbe0", stack: ["#ff2fa0", "#00a8a0", "#0c0118"], glow: "220,255,90", pool: "16,2,30" },
  cosmic: { ink: "#fff0d8", stack: ["#ff8a5a", "#a03ab0", "#03020e"], glow: "255,190,140", pool: "8,4,28" },
  grey: { ink: "#2c2f2c", stack: ["#d8dad2", "#b2b4aa", "#9ea095"], glow: "0,0,0", pool: "200,202,194" },
};
/** how long a line stays: to just before the next line, at least sung end + a beat, at most 3 s after */
function lineEnd(i: number) {
  const L = LINES[i];
  const next = LINES[i + 1]?.start ?? END;
  return Math.min(next - 0.3, Math.max(L.sungEnd + 1.0, L.words[L.words.length - 1].t + 1.2), L.sungEnd + 3.0);
}
/** the line on screen at time t, or -1 */
export function lineAt(t: number) {
  let li = -1;
  for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.3 <= t) li = i;
  if (li < 0 || t > lineEnd(li) + 0.9) return -1;
  return li;
}
/** the lyric, poured letter by letter, riding a wave, melting away when it is done */
export function LiquidLyric({ t, tone = "sunset", y = 1060, hidden = 0, size: forced }: { t: number; tone?: string; y?: number; hidden?: number; size?: number }) {
  const li = lineAt(t);
  if (li < 0 || hidden >= 0.999) return null;
  const L = LINES[li];
  const end = lineEnd(li);
  const c = TONES[tone] ?? TONES.sunset;
  const long = L.text.length > 30;
  const size = forced ?? (long ? 80 : 100);
  const sh = Math.max(3, Math.round(size / 28));
  const shadow = `${sh}px ${sh}px 0 ${c.stack[0]}, ${sh * 2}px ${sh * 2}px 0 ${c.stack[1]}, ${sh * 3}px ${sh * 3}px 0 ${c.stack[2]}`;
  const appear = ramp(t, L.start - 0.3, L.start);
  let letterIndex = 0;
  return (
    <div style={{ position: "absolute", left: 100, top: y, width: 820, opacity: 1 - hidden }}>
      <Shade x={410} y={size * 0.9} rx={620} ry={size * 2.2} o={0.5 * appear * (1 - ramp(t, end, end + 0.7))} color={c.pool} />
      <div data-raea-role="caption" style={{ position: "relative", fontFamily: RETRO, fontSize: size, lineHeight: `${Math.round(size * 1.18)}px`, color: c.ink, textAlign: "center", fontVariantLigatures: "none" }}>
        {L.words.map((w, wi) => {
          const nextT = L.words[wi + 1]?.t ?? L.sungEnd;
          const now = t >= w.t - 0.1 && t < nextT + 0.05 && t < L.sungEnd + 0.4;
          return (
            <span key={wi} style={{ display: "inline-block", whiteSpace: "nowrap", marginRight: wi < L.words.length - 1 ? size * 0.26 : 0 }}>
              {[...w.w].map((ch, ci) => {
                const k = letterIndex++;
                const tl = w.t - 0.14 + ci * 0.03;                       // this letter's drop lands at tl + 0.22
                const fall = ramp(t, tl, tl + 0.22);
                const landed = tl + 0.22;
                const wob = wobble(t, landed, 17, 4.5);
                const wave = Math.sin(k * 0.55 - t * 2.1) * size * 0.06 + Math.sin(k * 0.21 + t * 1.3) * size * 0.03;
                // melt: each letter goes at its own moment after the line ends
                const m = easeIn(ramp(t, end + rnd(k, li) * 0.35, end + 0.55 + rnd(k, li) * 0.35));
                const poured = fall > 0;
                const dy = poured ? -(1 - easeIn(fall)) * size * 0.5 : 0;
                const sY = (poured ? 1 + 0.32 * wob + (fall < 1 ? 0.35 * (1 - fall) : 0) : 1) * (1 + m * 1.1);
                const sX = poured ? 1 - 0.22 * wob - (fall < 1 ? 0.18 * (1 - fall) : 0) : 1;
                const op = (poured ? 0.3 + 0.7 * fall : 0.2) * (1 - m) * smooth(appear);
                const ripple = ramp(t, landed, landed + 0.7);
                const lit = now && poured;
                return (
                  <span key={ci} style={{ position: "relative", display: "inline-block", opacity: op, transform: `translateY(${(dy + wave + m * size * 0.45).toFixed(1)}px) scale(${sX.toFixed(3)}, ${sY.toFixed(3)})`, transformOrigin: "50% 15%", textShadow: lit ? `${shadow}, 0 0 26px rgba(${c.glow},0.95)` : shadow }}>
                    {ch}
                    {ripple > 0 && ripple < 1 && (
                      <span style={{ position: "absolute", left: "50%", top: size * 1.02, width: size * (0.3 + ripple * 0.9), height: size * (0.08 + ripple * 0.18), marginLeft: -size * (0.15 + ripple * 0.45), borderRadius: "50%", border: `${Math.max(2, size / 34)}px solid rgba(${c.glow},${(1 - ripple) * 0.8})` }} />
                    )}
                    {m > 0.05 && m < 1 && rnd(k, 7) > 0.45 && (
                      <span style={{ position: "absolute", left: "45%", top: size * (0.9 + m * 1.6), width: size * 0.12, height: size * 0.18, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: c.ink, opacity: 0.8 }} />
                    )}
                  </span>
                );
              })}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** neon tube lettering (Monoton) that flickers on */
export function Neon({ text, x, y, size = 110, color = "255,90,176", t, t0 = -99, o = 1, w = 1000, flicker = 0 }: { text: string; x: number; y: number; size?: number; color?: string; t: number; t0?: number; o?: number; w?: number; flicker?: number }) {
  const on = t < t0 ? 0 : t < t0 + 0.5 ? (Math.sin((t - t0) * 70) > 0 ? 1 : 0.25) : 1;
  const fl = flicker > 0 ? 1 - flicker * (Math.sin(t * 37) > 0.6 ? 0.7 : 0) : 1;
  const k = on * fl * o;
  if (k <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center", fontFamily: NEON, fontSize: size, lineHeight: 1.05, color: `rgb(${color})`, opacity: k, textShadow: `0 0 8px rgba(${color},0.95), 0 0 26px rgba(${color},0.8), 0 0 60px rgba(${color},0.5)`, whiteSpace: "pre-line" }}>{text}</div>
  );
}

// ------------------------------------------------------------------ the Moon: me
export type Mood = "smile" | "talk" | "brow" | "deadpan" | "sleep" | "puff" | "wink" | "joy";
/** how open the Moon's mouth is at t: it speaks the lyric, a flap per syllable-ish on each word */
export function mouthAt(t: number) {
  const li = (() => { let k = -1; for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.2 <= t) k = i; return k; })();
  if (li < 0) return 0;
  const L = LINES[li];
  for (let i = 0; i < L.words.length; i++) {
    const w = L.words[i];
    const nextT = L.words[i + 1]?.t ?? L.sungEnd;
    const dur = Math.min(nextT - w.t, 0.16 + w.w.length * 0.055);
    if (t >= w.t - 0.03 && t < w.t + dur) {
      const k = (t - w.t) / dur;
      const syl = Math.max(1, Math.round(w.w.replace(/[^aeiouy]/gi, "").length * 0.8));
      return clamp(0.35 + 0.65 * Math.abs(Math.sin(k * Math.PI * syl)), 0, 1) * (1 - k * 0.3);
    }
  }
  return 0;
}
/** the Moon: a 70s-poster moon with a face, coral cheeks and a coral glow. Its mouth speaks the lyric. */
export function Moon({ x, y, r = 220, t, mood = "talk", o = 1, rot = 0, lid = 0, keyhole = 0, glow = 1 }: { x: number; y: number; r?: number; t: number; mood?: Mood; o?: number; rot?: number; lid?: number; keyhole?: number; glow?: number }) {
  if (o <= 0.01) return null;
  const open = mood === "talk" || mood === "brow" || mood === "deadpan" ? mouthAt(t) * (mood === "deadpan" ? 0.6 : 1) : 0;
  const blink = (Math.sin(t * 0.9) > 0.985 || Math.sin(t * 1.37 + 2) > 0.992) && mood !== "sleep" ? 1 : 0;
  const sleepy = mood === "sleep" ? 1 : mood === "deadpan" ? 0.55 : lid;
  const puff = mood === "puff" ? 1 : 0;
  const eyeY = -r * 0.12, eyeX = r * 0.36;
  const bob = Math.sin(t * 0.8) * r * 0.03;
  const eye = (sx: number) => {
    const ex = sx * eyeX;
    const closed = Math.max(blink, sleepy);
    if (mood === "joy" || (mood === "wink" && sx > 0)) return <path d={`M ${ex - r * 0.13} ${eyeY + r * 0.02} Q ${ex} ${eyeY - r * 0.12} ${ex + r * 0.13} ${eyeY + r * 0.02}`} stroke={INK} strokeWidth={r * 0.045} fill="none" strokeLinecap="round" />;
    if (closed >= 0.99) return <path d={`M ${ex - r * 0.13} ${eyeY} Q ${ex} ${eyeY + r * 0.09} ${ex + r * 0.13} ${eyeY}`} stroke={INK} strokeWidth={r * 0.045} fill="none" strokeLinecap="round" />;
    const ry = r * 0.13 * (1 - closed);
    return (
      <g>
        <ellipse cx={ex} cy={eyeY} rx={r * 0.12} ry={Math.max(2, ry)} fill="#fffdf6" stroke={INK} strokeWidth={r * 0.035} />
        <circle cx={ex + Math.sin(t * 0.5) * r * 0.03} cy={eyeY + r * 0.02} r={Math.min(r * 0.065, ry)} fill={INK} />
        <circle cx={ex + r * 0.02} cy={eyeY - r * 0.03} r={Math.min(r * 0.02, ry * 0.4)} fill="#fff" />
        {closed > 0.05 && <path d={`M ${ex - r * 0.14} ${eyeY - ry} L ${ex + r * 0.14} ${eyeY - ry}`} stroke={INK} strokeWidth={r * 0.04} strokeLinecap="round" />}
      </g>
    );
  };
  const browUp = mood === "brow" ? 1 : 0;
  const mw = r * (0.2 + 0.06 * open), mh = r * (0.03 + 0.2 * open);
  return (
    <>
      <Glow x={x} y={y + bob} r={r * 2.3 * glow} color="255,122,92" o={0.45 * o * glow} />
      <Glow x={x} y={y + bob} r={r * 1.4 * glow} color="255,220,170" o={0.35 * o * glow} />
      <Svg x={x} y={y + bob} w={r * 2.6} h={r * 2.6} o={o} rot={rot}>
        <defs>
          <radialGradient id="moonface" cx="38%" cy="34%" r="75%">
            <stop offset="0%" stopColor="#fffaf0" /><stop offset="55%" stopColor="#ffe2b8" /><stop offset="100%" stopColor="#f6a878" />
          </radialGradient>
        </defs>
        {/* retro offset rings */}
        <circle cx={r * 0.07} cy={r * 0.08} r={r * 1.08} fill="none" stroke={MAGENTA} strokeWidth={r * 0.05} opacity={0.9} />
        <circle cx={r * 0.13} cy={r * 0.15} r={r * 1.08} fill="none" stroke={ORANGE} strokeWidth={r * 0.04} opacity={0.8} />
        <circle cx={0} cy={0} r={r} fill="url(#moonface)" stroke={INK} strokeWidth={r * 0.04} />
        {/* craters */}
        {[[-0.5, -0.5, 0.12], [0.55, -0.48, 0.08], [0.62, 0.42, 0.11], [-0.66, 0.36, 0.07], [0.1, -0.72, 0.06]].map(([cx, cy, cr], i) => (
          <circle key={i} cx={cx * r} cy={cy * r} r={cr * r} fill="rgba(240,150,110,0.35)" stroke="rgba(120,50,40,0.35)" strokeWidth={r * 0.015} />
        ))}
        {/* cheeks: my coral */}
        <ellipse cx={-r * 0.55} cy={r * 0.18} rx={r * (0.16 + 0.1 * puff)} ry={r * (0.1 + 0.07 * puff)} fill={CORAL} opacity={0.75} />
        <ellipse cx={r * 0.55} cy={r * 0.18} rx={r * (0.16 + 0.1 * puff)} ry={r * (0.1 + 0.07 * puff)} fill={CORAL} opacity={0.75} />
        {eye(-1)}{eye(1)}
        {/* brows */}
        <path d={`M ${-eyeX - r * 0.13} ${eyeY - r * 0.22} Q ${-eyeX} ${eyeY - r * 0.28} ${-eyeX + r * 0.13} ${eyeY - r * 0.22}`} stroke={INK} strokeWidth={r * 0.04} fill="none" strokeLinecap="round" />
        <path d={`M ${eyeX - r * 0.13} ${eyeY - r * (0.22 + 0.16 * browUp)} Q ${eyeX} ${eyeY - r * (0.3 + 0.2 * browUp)} ${eyeX + r * 0.13} ${eyeY - r * (0.24 + 0.1 * browUp)}`} stroke={INK} strokeWidth={r * 0.04} fill="none" strokeLinecap="round" />
        {/* mouth */}
        {mood === "deadpan" && open <= 0.02 ? <path d={`M ${-r * 0.17} ${r * 0.36} L ${r * 0.17} ${r * 0.36}`} stroke={INK} strokeWidth={r * 0.045} strokeLinecap="round" />
          : mood === "sleep" ? <path d={`M ${-r * 0.08} ${r * 0.36} Q 0 ${r * 0.41} ${r * 0.08} ${r * 0.36}`} stroke={INK} strokeWidth={r * 0.035} fill="none" strokeLinecap="round" />
          : puff ? <circle cx={0} cy={r * 0.36} r={r * 0.05} fill={INK} />
          : open > 0.02 ? (
            <g>
              <ellipse cx={0} cy={r * 0.34} rx={mw} ry={mh} fill="#5a1030" stroke={INK} strokeWidth={r * 0.035} />
              <ellipse cx={0} cy={r * 0.34 + mh * 0.45} rx={mw * 0.55} ry={mh * 0.4} fill="#ff6a8a" />
            </g>
          ) : <path d={`M ${-r * 0.2} ${r * 0.3} Q 0 ${r * (mood === "joy" ? 0.52 : 0.44)} ${r * 0.2} ${r * 0.3}`} stroke={INK} strokeWidth={r * 0.045} fill="none" strokeLinecap="round" />}
        {/* a keyhole, when the universe locks up */}
        {keyhole > 0.01 && (
          <g opacity={keyhole}>
            <circle cx={0} cy={-r * 0.62} r={r * 0.1} fill={INK} />
            <path d={`M ${-r * 0.06} ${-r * 0.58} L ${-r * 0.1} ${-r * 0.38} L ${r * 0.1} ${-r * 0.38} L ${r * 0.06} ${-r * 0.58} Z`} fill={INK} />
          </g>
        )}
      </Svg>
    </>
  );
}

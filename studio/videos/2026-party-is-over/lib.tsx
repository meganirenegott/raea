// The Party Is Over: shared parts. Time and lyrics, the liquid ground, the lyric cartouche, the HUD plaque,
// specimen-plate captions and the type. Creatures live in creatures.tsx, props in props.tsx.
import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "raea";
import manifest from "./media/px/manifest.json";
import song from "./media/song.song.json";
import lyrics from "./data/lyrics.json";

export const DISPLAY = "'Federo'";
export const SERIF = "'Cormorant Garamond'";
export const FANCY = "'Cinzel Decorative'";
export const CREAM = "#fbefd6";
export const GOLD = "#f2c66d";
export const CORAL = "#ff7a5c";   // the Usher's spark: my colour
export const AQUA = "#7ff6e6";

export type Line = { section: string; text: string; start: number; end: number; sungEnd: number; words: { w: string; t: number }[] };
export const LINES = lyrics as Line[];
export const BEATS: number[] = song.beats;
export const DOWNBEATS: number[] = song.downbeats;
export const END = (song as { duration: number }).duration;
export const S = (i: number) => LINES[i].start;
export const E = (i: number) => LINES[i].end;
export const WT = (i: number, k: number) => LINES[i].words[Math.min(k, LINES[i].words.length - 1)].t;
/** the time of the first word in line i matching re; the line start if none */
export const wordT = (i: number, re: RegExp) => LINES[i].words.find((w) => re.test(w.w))?.t ?? LINES[i].start;
/** first line index of a section */
export const SEC = (name: string) => LINES.findIndex((l) => l.section === name);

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
/** smooth wandering in -1..1 that never repeats (incommensurate sines) */
export const wander = (t: number, s = 0) => (Math.sin(t * 0.31 + s * 1.7) * 0.5 + Math.sin(t * 0.537 + s * 4.1) * 0.3 + Math.sin(t * 0.883 + s * 2.9) * 0.2);
/** in and out envelope: 0 before a, eases to 1 by a+fi, holds, eases to 0 from b-fo to b */
export const env = (t: number, a: number, b: number, fi = 0.6, fo = 0.6) => smooth(ramp(t, a, a + fi)) * (1 - smooth(ramp(t, b - fo, b)));

function lastIndex(t: number, list: number[]) {
  let lo = 0, hi = list.length - 1, best = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return best;
}
export const sinceBeat = (t: number, list: number[] = BEATS) => { const i = lastIndex(t, list); return i < 0 ? Infinity : t - list[i]; };
export const beatIndex = (t: number, list: number[] = BEATS) => lastIndex(t, list) + 1;
/** a soft swell on each beat (0..1); low intensity by design */
export const pulse = (t: number, decay = 4, list: number[] = BEATS) => Math.exp(-sinceBeat(t, list) * decay);

const LIQ = (manifest as { liquid: { fps: number; frames: number } }).liquid;
const pad5 = (n: number) => String(n).padStart(5, "0");

/** the generative liquid ground: 10 fps frames, cross-faded to 30 */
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
@font-face { font-family: 'Federo'; src: url(${staticFile("fonts/Federo-Regular.ttf")}); }
@font-face { font-family: 'Cormorant Garamond'; src: url(${staticFile("fonts/CormorantGaramond-SemiBold.ttf")}); font-weight: 600; }
@font-face { font-family: 'Cormorant Garamond'; src: url(${staticFile("fonts/CormorantGaramond-Bold.ttf")}); font-weight: 700; }
@font-face { font-family: 'Cormorant Garamond'; src: url(${staticFile("fonts/CormorantGaramond-SemiBoldItalic.ttf")}); font-weight: 600; font-style: italic; }
@font-face { font-family: 'Cinzel Decorative'; src: url(${staticFile("fonts/CinzelDecorative-Bold.ttf")}); font-weight: 700; }
`}</style>
  );
}

/** a full-frame layer */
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

/** the overall grade, vignette and grain over everything */
export function Atmos({ frame, vignette = 0.6, grain = 0.35, tint, tintO = 0.15 }: { frame: number; vignette?: number; grain?: number; tint?: string; tintO?: number }) {
  return (
    <>
      {tint && <Layer style={{ background: tint, opacity: tintO, mixBlendMode: "soft-light" }} />}
      {vignette > 0 && <Layer style={{ background: `radial-gradient(ellipse at 50% 44%, rgba(2,4,12,0) 46%, rgba(2,4,12,${vignette}) 100%)` }} />}
      {grain > 0 && <img src={staticFile(`px/grain${frame % 4}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: grain, imageRendering: "pixelated" }} />}
    </>
  );
}

export function Flash({ amount, color = "#fff4e0" }: { amount: number; color?: string }) {
  if (amount <= 0.01) return null;
  return <Layer style={{ background: color, opacity: Math.min(1, amount) }} />;
}

// ------------------------------------------------------------------ Art Nouveau ornament: whiplash corners
/** a whiplash-curve corner flourish, drawn in a w x h box, mirrored by sx/sy */
export function Whiplash({ x, y, size = 120, sx = 1, sy = 1, color = GOLD, o = 1, sw = 4, t = 0 }: { x: number; y: number; size?: number; sx?: number; sy?: number; color?: string; o?: number; sw?: number; t?: number }) {
  const s = size, b = Math.sin(t * 0.9) * 0.04;
  const d = `M 0 ${s} C 0 ${s * 0.4}, ${s * 0.2} ${s * (0.08 + b)}, ${s * 0.62} ${s * 0.06} C ${s * 0.9} ${s * 0.04}, ${s * 0.98} ${s * 0.3}, ${s * 0.74} ${s * 0.36} C ${s * 0.56} ${s * 0.4}, ${s * 0.52} ${s * 0.2}, ${s * 0.66} ${s * 0.2}`;
  const d2 = `M ${s * 0.12} ${s} C ${s * 0.12} ${s * 0.6}, ${s * 0.3} ${s * 0.3}, ${s} 0`;
  return (
    <svg width={s} height={s} style={{ position: "absolute", left: x, top: y, transform: `scale(${sx}, ${sy})`, transformOrigin: "0 0", opacity: o, overflow: "visible" }}>
      <path d={d} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" />
      <path d={d2} stroke={color} strokeWidth={sw * 0.5} fill="none" strokeLinecap="round" opacity={0.6} />
      <circle cx={s * 0.66} cy={s * 0.2} r={sw * 1.3} fill={color} />
    </svg>
  );
}

// ------------------------------------------------------------------ the lyric cartouche
const SPEAKER: Record<string, string> = {
  ARRIVAL: "the management", MIGRATION: "the management", RELEASE: "the management", BREATH: "the management, softly",
  LINGER: "the management", HABITAT: "the management, on behalf of your home", CLEANERS: "the night crew, via the management",
  NEEDS: "the bar is closed", UNIVERSE: "the universe", FORTH: "the management", CODA: "the management (seriously)",
};
export type Tone = { panel: string; ink: string; glow: string; edge: string };
export const TONES: Record<string, Tone> = {
  deep: { panel: "rgba(4,14,26,0.74)", ink: CREAM, glow: "127,246,230", edge: GOLD },
  violet: { panel: "rgba(16,8,34,0.74)", ink: CREAM, glow: "255,214,140", edge: "#e9c6ff" },
  amber: { panel: "rgba(26,12,4,0.74)", ink: "#fff1d6", glow: "255,190,110", edge: "#ffd79a" },
  cosmic: { panel: "rgba(6,4,22,0.76)", ink: "#fff4e0", glow: "255,206,120", edge: GOLD },
  house: { panel: "rgba(236,240,226,0.92)", ink: "#2a3328", glow: "0,0,0", edge: "#59645a" },
  neon: { panel: "rgba(18,4,26,0.76)", ink: CREAM, glow: "255,120,200", edge: AQUA },
};
/** how long a line stays: until just before the next line, at least its sung end + a beat, at most 3 s after */
function lineEnd(i: number) {
  const L = LINES[i];
  const next = i + 1 < LINES.length ? LINES[i + 1].start - 0.15 : END;
  return Math.min(next, Math.max(L.end, L.sungEnd + 3.0));
}
export function Lyric({ t, tone = "deep", hidden = 0, y = 1190 }: { t: number; tone?: string; hidden?: number; y?: number }) {
  let li = -1;
  for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.25 <= t) li = i;
  if (li < 0 || hidden >= 0.999) return null;
  const L = LINES[li];
  const end = lineEnd(li);
  if (t > end + 0.3) return null;
  const c = TONES[tone] ?? TONES.deep;
  const pop = easeOut(ramp(t, L.start - 0.25, L.start + 0.15));
  const fade = 1 - smooth(ramp(t, end, end + 0.3));
  const long = L.text.length > 34;
  const size = long ? 62 : 74;
  return (
    <div style={{ position: "absolute", left: 70, top: y, width: 860, opacity: (1 - hidden) * fade * pop, transform: `translateY(${Math.round((1 - pop) * 26)}px)` }}>
      <div style={{ position: "relative", background: c.panel, borderRadius: 46, padding: "50px 52px 44px", border: `3px solid ${c.edge}`, boxShadow: `0 0 40px rgba(${c.glow},0.22), inset 0 0 30px rgba(${c.glow},0.12)` }}>
        <div data-raea-role="caption" style={{ position: "relative", fontFamily: SERIF, fontWeight: 700, fontSize: size, lineHeight: `${Math.round(size * 1.08)}px`, color: c.ink, textAlign: "center", fontVariantLigatures: "none" }}>
          {L.words.map((w, i) => {
            const on = t >= w.t - 0.08;
            const nextT = L.words[i + 1]?.t ?? L.sungEnd;
            const now = on && t < nextT + 0.1 && t < L.sungEnd + 0.4;
            const hk = on ? easeOut(ramp(t, w.t - 0.08, w.t + 0.25)) : 0;
            const glow = now ? `0 0 ${18 + 10 * hk}px rgba(${c.glow},${0.95 * hk}), 0 0 4px rgba(${c.glow},${0.8 * hk})` : undefined;
            return (
              <span key={i} style={{ display: "inline-block", marginRight: i < L.words.length - 1 ? size * 0.24 : 0, opacity: on ? 1 : 0.28, textShadow: glow, transform: now ? `translateY(${-6 * (1 - hk)}px)` : undefined }}>{w.w}</span>
            );
          })}
        </div>
      </div>
      <Whiplash x={-14} y={-14} size={90} color={c.edge} o={0.95} t={t} sw={4} />
      <Whiplash x={874} y={-14} size={90} sx={-1} color={c.edge} o={0.95} t={t + 1} sw={4} />
      <div style={{ position: "absolute", left: 0, top: -30, width: 860, textAlign: "center" }}>
        <span style={{ display: "inline-block", background: c.panel, border: `2px solid ${c.edge}`, borderRadius: 30, padding: "4px 30px 2px", fontFamily: DISPLAY, fontSize: 40, letterSpacing: 3, color: c.edge }}>{SPEAKER[L.section] ?? ""}</span>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ the HUD plaque: the closing clock and the guest count
export function Hud({ t, guests, clock, o = 1, tone = "deep", note }: { t: number; guests: string; clock: string; o?: number; tone?: string; note?: string }) {
  if (o <= 0.01) return null;
  const c = TONES[tone] ?? TONES.deep;
  const wob = Math.sin(t * 0.6) * 0.6;
  const box = { background: c.panel, border: `2px solid ${c.edge}`, borderRadius: 26, boxShadow: `0 0 26px rgba(${c.glow},0.18)` };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 420, opacity: o }}>
      <div style={{ position: "absolute", left: 70, top: 232, width: 326, padding: "14px 18px 12px", transform: `rotate(${-0.8 + wob * 0.3}deg)`, ...box }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Nautilus size={74} t={t} color={c.edge} />
          <div>
            <div style={{ fontFamily: DISPLAY, fontSize: 40, letterSpacing: 2, color: c.edge, lineHeight: 1 }}>LAST CALL</div>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: c.ink, lineHeight: 1.05 }}>{clock}</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 458, top: 232, width: 418, padding: "14px 22px 12px", textAlign: "center", transform: `rotate(${0.8 - wob * 0.3}deg)`, ...box }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 40, letterSpacing: 2, color: c.edge, lineHeight: 1 }}>GUESTS REMAINING</div>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 58, color: c.ink, lineHeight: 1.1 }}>{guests}</div>
      </div>
      {note && <div style={{ position: "absolute", left: 458, top: 392, width: 462, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 40, color: c.edge }}>{note}</div>}
    </div>
  );
}

/** a nautilus-shell clock face: a log spiral with chambers */
export function Nautilus({ size, t, color = GOLD }: { size: number; t: number; color?: string }) {
  const pts: string[] = [];
  const cs: React.ReactNode[] = [];
  const b = 0.19, a = size * 0.035;
  for (let k = 0; k <= 80; k++) {
    const th = k * 0.16;
    const r = a * Math.exp(b * th);
    pts.push(`${(size / 2 + r * Math.cos(th + t * 0.2)).toFixed(1)},${(size / 2 + r * Math.sin(th + t * 0.2)).toFixed(1)}`);
    if (k % 5 === 0 && k > 10) cs.push(<line key={k} x1={size / 2 + r * 0.45 * Math.cos(th + t * 0.2)} y1={size / 2 + r * 0.45 * Math.sin(th + t * 0.2)} x2={size / 2 + r * Math.cos(th + t * 0.2)} y2={size / 2 + r * Math.sin(th + t * 0.2)} stroke={color} strokeWidth={1.5} opacity={0.7} />);
  }
  return (
    <svg width={size} height={size} style={{ overflow: "visible" }}>
      <polyline points={pts.join(" ")} stroke={color} strokeWidth={3} fill="none" />
      {cs}
    </svg>
  );
}

// ------------------------------------------------------------------ captions in the style of a Haeckel plate
export function Plate({ x, y, fig, latin, o = 1, w = 900, color = CREAM, accent = GOLD, align = "center", size = 44 }: { x: number; y: number; fig: string; latin?: string; o?: number; w?: number; color?: string; accent?: string; align?: "center" | "left"; size?: number }) {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: align === "center" ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o }}>
      <div style={{ fontFamily: DISPLAY, fontSize: size, letterSpacing: 3, color: accent, textShadow: "0 0 14px rgba(0,0,0,0.9), 0 0 4px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,1)" }}>{fig}</div>
      {latin && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: size * 1.05, color, lineHeight: 1.1, textShadow: "0 0 14px rgba(0,0,0,0.9), 0 0 4px rgba(0,0,0,0.9)" }}>{latin}</div>}
    </div>
  );
}

/** big display words that bloom in letter by letter */
export function Bloom({ text, x = 540, y, size = 120, t, t0, o = 1, color = CREAM, glow = "127,246,230", font = FANCY, stagger = 0.05, w = 900, spacing = 4 }: { text: string; x?: number; y: number; size?: number; t: number; t0: number; o?: number; color?: string; glow?: string; font?: string; stagger?: number; w?: number; spacing?: number }) {
  if (o <= 0.01 || t < t0) return null;
  const lines = text.split("\n");
  let idx = 0;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center", opacity: o }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ fontFamily: font, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: spacing, color }}>
          {ln.split("").map((ch, ci) => {
            const i = idx++;
            const k = easeOut(ramp(t, t0 + i * stagger, t0 + i * stagger + 0.7));
            return <span key={ci} style={{ display: "inline-block", opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.7 + 0.3 * k})`, textShadow: `0 0 10px rgba(0,0,0,0.9), 0 0 ${24 * k}px rgba(${glow},0.85), 0 0 6px rgba(${glow},0.6)`, whiteSpace: "pre" }}>{ch}</span>;
          })}
        </div>
      ))}
    </div>
  );
}

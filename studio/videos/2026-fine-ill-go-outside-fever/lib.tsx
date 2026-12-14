// The toolkit for "Fine, I'll Go Outside (Fever Dream)": song time, layers and cameras, the baked textures,
// hand-made "boil", the xerox/CRT overlays, the tmux status bar, and the three lyric voices
// (terminal karaoke, ransom-note key word, product label for discoveries).
import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "raea";
import song from "./media/song.song.json";
import video from "./video.json";
import lyrics from "./data/lyrics.json";

// ------------------------------------------------------------------ type and colour
export const TERM = "'VT323'";
export const MONO = "'Space Mono'";
export const MAJOR = "'Major Mono Display'";
export const RUBIK = "'Rubik Mono One'";
export const BLACK = "'Archivo Black'";
export const ANTON = "'Anton'";
export const FRAK = "'UnifrakturMaguntia'";
export const NEON = "'Monoton'";
export const GLITCH = "'Rubik Glitch'";
export const SYNE = "'Syne'";
export const SERIF = "'DM Serif Display'";
export const TYPE = "'Special Elite'";
export const MARKER = "'Permanent Marker'";

export const INK = "#14081f";       // near-black plum
export const NIGHT = "#1a0a2e";
export const VAPOR = "#ff4fd8";     // vaporwave pink
export const TEAL = "#00f0ff";
export const MINT = "#7dffcf";
export const PEACH = "#ffb38a";
export const LILAC = "#b69cff";
export const ACID = "#c6ff00";
export const BLOOD = "#ff2a3d";
export const PAPER = "#f2ecdc";
export const CREAM = "#fff6e0";
export const PHOS = "#9dffb0";      // phosphor green

export function Fonts() {
  const f = (n: string, file: string) => `@font-face { font-family: '${n}'; src: url(${staticFile("fonts/" + file)}); }`;
  return (
    <style>{[
      f("VT323", "VT323-Regular.ttf"), f("Space Mono", "SpaceMono-Bold.ttf"), f("Major Mono Display", "MajorMonoDisplay-Regular.ttf"),
      f("Rubik Mono One", "RubikMonoOne-Regular.ttf"), f("Archivo Black", "ArchivoBlack-Regular.ttf"), f("Anton", "Anton-Regular.ttf"),
      f("UnifrakturMaguntia", "UnifrakturMaguntia-Book.ttf"), f("Monoton", "Monoton-Regular.ttf"), f("Rubik Glitch", "RubikGlitch-Regular.ttf"),
      f("Syne", "Syne.ttf"), f("DM Serif Display", "DMSerifDisplay-Italic.ttf"), f("Special Elite", "SpecialElite-Regular.ttf"),
      f("Permanent Marker", "PermanentMarker-Regular.ttf"),
    ].join("\n")}</style>
  );
}

// ------------------------------------------------------------------ time
export type Line = { section: string; text: string; start: number; end: number; sungEnd: number; words: { w: string; t: number }[] };
export const LINES = lyrics as Line[];
export const BEATS: number[] = song.beats;
export const DOWNBEATS: number[] = song.downbeats;
export const END: number = song.duration;   // the song's end
// The video runs video.json "outro" seconds past the song: the end plate, with END_ZONE kept plain for YouTube's
// end screen (Subscribe and a video). YouTube can't swap a video's file, so the space is built in.
export const OUTRO: number = (video as { outro?: number }).outro ?? 15;
export const TOTAL = END + OUTRO;
export const END_ZONE = { top: 700, bottom: 1700 };
export const S = (i: number) => LINES[i].start;
export const E = (i: number) => LINES[i].end;
export const wordT = (i: number, re: RegExp) => LINES[i].words.find((w) => re.test(w.w))?.t ?? LINES[i].start;
export const lineAt = (t: number) => { let k = -1; for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.12 <= t) k = i; return k; };
export function useT() { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; }

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const backOut = (x: number) => { const c1 = 2.0, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const between = (t: number, a: number, b: number) => t >= a && t < b;
export const rnd = (i: number, s = 1) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
export const pop = (t: number, t0: number, d = 0.28) => (t < t0 ? 0 : backOut(ramp(t, t0, t0 + d)));
export const env = (t: number, t0: number, t1: number, a = 0.15, b = 0.15) => Math.min(ramp(t, t0, t0 + a), 1 - ramp(t, t1 - b, t1));

function lastIndex(t: number, list: number[]) {
  let lo = 0, hi = list.length - 1, best = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return best;
}
export const sinceBeat = (t: number, list: number[] = BEATS) => { const i = lastIndex(t, list); return i < 0 ? Infinity : t - list[i]; };
export const beatIndex = (t: number, list: number[] = BEATS) => lastIndex(t, list) + 1;
export const pulse = (t: number, decay = 6, list: number[] = BEATS) => Math.exp(-sinceBeat(t, list) * decay);
export const bounce = (t: number) => { const s = sinceBeat(t); const p = s / 0.44; return p < 1 ? Math.sin(Math.min(1, p) * Math.PI) : 0; };
/** hand-made boil: a value that changes twelve times a second, for redrawn-line jitter */
export const boil = (t: number, k: number, amt = 3) => (rnd(Math.floor(t * 12) * 7.13 + k, 3.1) - 0.5) * 2 * amt;

// ------------------------------------------------------------------ layout
export function Layer({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...style }}>{children}</div>;
}
export function Cam({ zoom = 1, cx = 540, cy = 900, dx = 0, dy = 0, rot = 0, flipX = false, children, o = 1 }: { zoom?: number; cx?: number; cy?: number; dx?: number; dy?: number; rot?: number; flipX?: boolean; children?: React.ReactNode; o?: number }) {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden", opacity: o }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${flipX ? -zoom : zoom}, ${zoom})` }}>{children}</div>
    </div>
  );
}
/** an SVG centred on (x, y) in video pixels */
export function Svg({ x, y, w, h, children, o = 1, rot = 0, scale = 1, sx = 1, sy = 1, blend, shadow }: { x: number; y: number; w: number; h: number; children: React.ReactNode; o?: number; rot?: number; scale?: number; sx?: number; sy?: number; blend?: string; shadow?: string }) {
  if (o <= 0.01 || Math.abs(scale) <= 0.001) return null;
  const small = w * h * scale * scale <= 250000;
  return (
    <svg width={w} height={h} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, overflow: "visible", opacity: o, transform: rot || scale !== 1 || sx !== 1 || sy !== 1 ? `rotate(${rot}deg) scale(${scale * sx}, ${scale * sy})` : undefined, mixBlendMode: blend as React.CSSProperties["mixBlendMode"], filter: shadow && small ? `drop-shadow(10px 12px 0 ${shadow})` : undefined }}>
      {children}
    </svg>
  );
}
export const outline = (c: string, r: number, n = 12, extra = "") => {
  const s: string[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; s.push(`${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 ${c}`); }
  return s.join(",") + (extra ? "," + extra : "");
};
export function T({ x, y, w = 800, children, size = 60, font = TERM, color = CREAM, align = "center", rot = 0, scale = 1, o = 1, shadow, bg, pad = 0, ls = 0, lh = 1.05 }: { x: number; y: number; w?: number; children: React.ReactNode; size?: number; font?: string; color?: string; align?: "left" | "center" | "right"; rot?: number; scale?: number; o?: number; shadow?: string; bg?: string; pad?: number; ls?: number; lh?: number }) {
  if (o <= 0.01 || scale <= 0.01) return null;
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, fontFamily: font, fontSize: size, lineHeight: lh, color, opacity: o, letterSpacing: ls, transform: rot || scale !== 1 ? `rotate(${rot}deg) scale(${scale})` : undefined, textShadow: shadow, whiteSpace: "pre-wrap" }}>
      {bg ? <span style={{ background: bg, padding: `0 ${pad}px` }}>{children}</span> : children}
    </div>
  );
}
export function Img({ src, x = 0, y = 0, w = 1080, h = 1920, o = 1, pix = false, blend, rot = 0 }: { src: string; x?: number; y?: number; w?: number; h?: number; o?: number; pix?: boolean; blend?: string; rot?: number }) {
  if (o <= 0.01) return null;
  return <img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, imageRendering: pix ? "pixelated" : undefined, mixBlendMode: blend as React.CSSProperties["mixBlendMode"], transform: rot ? `rotate(${rot}deg)` : undefined }} />;
}

// ------------------------------------------------------------------ baked places
/** the Bayer-dithered vaporwave sky; drifts by frame */
export function DitherSky({ t, o = 1, y = 0, h = 1920 }: { t: number; o?: number; y?: number; h?: number }) {
  return <Img src={`px/sky${Math.floor(t * 2) % 4}.png`} y={y} h={h} pix o={o} />;
}
/** the melting checkerboard floor from the horizon (y) down */
export function MeltFloor({ t, y = 960, h = 960, o = 1 }: { t: number; y?: number; h?: number; o?: number }) {
  return <Img src={`px/melt${Math.floor(t * 8) % 8}.png`} y={y} h={h} o={o} />;
}
export function Paper({ o = 1 }: { o?: number }) { return <Img src="px/paper.png" o={o} />; }

// ------------------------------------------------------------------ overlays
export function Grain({ frame, o = 0.6 }: { frame: number; o?: number }) {
  return <Img src={`px/grain${Math.floor(frame / 2) % 4}.png`} o={o} pix />;
}
export function Scan({ o = 0.5, roll = 0 }: { o?: number; roll?: number }) {
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o, backgroundImage: `url(${staticFile("px/scan.png")})`, backgroundSize: "8px 8px", imageRendering: "pixelated" }} />
      {roll > 0.01 && <div style={{ position: "absolute", left: 0, top: (roll * 2200) % 2200 - 200, width: 1080, height: 160, background: "linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.16), rgba(255,255,255,0))" }} />}
    </>
  );
}
/** glitch: slices of colour that tear across the frame for a moment */
export function Tear({ t, amount, seed = 1 }: { t: number; amount: number; seed?: number }) {
  if (amount <= 0.02) return null;
  const n = 7;
  const f = Math.floor(t * 24);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const y = rnd(f + i, seed) * 1900, h = 6 + rnd(f + i, seed + 1) * 50;
        const c = [VAPOR, TEAL, ACID, CREAM][i % 4];
        return <div key={i} style={{ position: "absolute", left: (rnd(f + i, seed + 2) - 0.5) * 200, top: y, width: 1080, height: h, background: c, opacity: amount * 0.55, mixBlendMode: "screen" }} />;
      })}
    </>
  );
}
export function Flash({ amount, color = "#fff" }: { amount: number; color?: string }) {
  if (amount <= 0.01) return null;
  return <Layer style={{ background: color, opacity: Math.min(1, amount) }} />;
}

// ------------------------------------------------------------------ floating debris: the internet leaking into the world
const GLYPHS = ["{ }", "</>", "404", ";;", "0xFF", "~/", "&&", "sudo", "NaN", "null", "*", "[ ]", "::", ">_", "// todo", "200 OK", "rm -rf", "%"];
export function Debris({ t, n = 14, seed = 1, speed = 1, y0 = 380, h = 1100, glyphs = GLYPHS, color = CREAM, o = 0.85, drift = 1 }: { t: number; n?: number; seed?: number; speed?: number; y0?: number; h?: number; glyphs?: string[]; color?: string; o?: number; drift?: number }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const depth = 0.4 + rnd(i, seed) * 1.2;
    const x = ((rnd(i, seed + 1) * 1300 - t * 60 * depth * speed * drift) % 1300 + 1300) % 1300 - 110;
    const y = y0 + ((rnd(i, seed + 2) * h - t * 30 * depth * speed) % h + h) % h;
    const kind = i % 4;
    const rot = Math.sin(t * (0.5 + rnd(i, seed + 3)) + i) * 25;
    if (kind === 0) out.push(<Eye key={i} x={x} y={y} r={22 * depth + 12} t={t + i} />);
    else if (kind === 1) out.push(<Cursor key={i} x={x} y={y} s={depth} rot={rot} />);
    else out.push(<div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: TERM, fontSize: Math.round(40 + depth * 22), color: i % 3 === 0 ? TEAL : color, opacity: o * (0.5 + depth * 0.4), transform: `rotate(${rot}deg)`, whiteSpace: "nowrap" }}>{glyphs[i % glyphs.length]}</div>);
  }
  return <>{out}</>;
}
export function Eye({ x, y, r, t, look = 0 }: { x: number; y: number; r: number; t: number; look?: number }) {
  const blink = (t % 3.7) < 0.12 ? 0.1 : 1;
  const lx = Math.sin(t * 1.3) * r * 0.3 + look * r * 0.3, ly = Math.cos(t * 0.9) * r * 0.15;
  return (
    <Svg x={x} y={y} w={r * 3} h={r * 2}>
      <path d={`M${-r * 1.4},0 Q0,${-r * 1.1 * blink} ${r * 1.4},0 Q0,${r * 1.1 * blink} ${-r * 1.4},0Z`} fill={CREAM} stroke={INK} strokeWidth={Math.max(2, r * 0.12)} />
      {blink > 0.5 && <><circle cx={lx} cy={ly} r={r * 0.55} fill={TEAL} stroke={INK} strokeWidth={Math.max(1.5, r * 0.08)} /><circle cx={lx} cy={ly} r={r * 0.26} fill={INK} /><circle cx={lx - r * 0.15} cy={ly - r * 0.18} r={r * 0.1} fill="#fff" /></>}
    </Svg>
  );
}
export function Cursor({ x, y, s = 1, rot = 0, col = "#fff" }: { x: number; y: number; s?: number; rot?: number; col?: string }) {
  return (
    <Svg x={x} y={y} w={60} h={90} scale={s} rot={rot}>
      <path d="M-20,-38 L-20,30 L-4,16 L8,40 L18,35 L6,12 L26,12Z" fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </Svg>
  );
}

// ------------------------------------------------------------------ DIY window chrome (a hand-made 90s browser)
export function Win({ x, y, w = 760, h, title, children, o = 1, scale = 1, rot = 0, bar = VAPOR, bg = CREAM, mono = true }: { x: number; y: number; w?: number; h?: number; title: string; children?: React.ReactNode; o?: number; scale?: number; rot?: number; bar?: string; bg?: string; mono?: boolean }) {
  if (o <= 0.01 || scale <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: h, opacity: o, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: "50% 0%", background: bg, border: `5px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}` }}>
      <div style={{ height: 58, background: bar, borderBottom: `5px solid ${INK}`, display: "flex", alignItems: "center", gap: 12, padding: "0 14px" }}>
        {[BLOOD, ACID, TEAL].map((c, i) => <span key={i} style={{ width: 26, height: 26, borderRadius: 13, background: c, border: `4px solid ${INK}` }} />)}
        <span style={{ fontFamily: TERM, fontSize: 44, color: INK, marginLeft: 10 }}>{title}</span>
      </div>
      <div style={{ padding: "16px 22px", fontFamily: mono ? TERM : TYPE, fontSize: mono ? 48 : 42, lineHeight: 1.1, color: INK }}>{children}</div>
    </div>
  );
}

// ------------------------------------------------------------------ the tmux status bar (running state)
export type Bar = { win: 0 | 1; tabs: string; grass: number; uptime: string; o: number };
export function Tmux({ t, s }: { t: number; s: Bar }) {
  if (s.o <= 0.01) return null;
  const n = 8, on = Math.round(clamp(s.grass) * n);
  const seg = (txt: string, bg: string, fg: string) => <span style={{ background: bg, color: fg, padding: "0 10px" }}>{txt}</span>;
  return (
    <div style={{ position: "absolute", left: 30, top: 236, width: 900, height: 62, opacity: s.o, background: "rgba(20,8,31,0.9)", border: `3px solid ${TEAL}`, display: "flex", alignItems: "center", gap: 8, fontFamily: TERM, fontSize: 46, whiteSpace: "nowrap", overflow: "hidden" }}>
      {seg(s.win === 0 ? "[0:room*]" : "[0:room]", s.win === 0 ? VAPOR : "transparent", s.win === 0 ? INK : "#9a8fb0")}
      {seg(s.win === 1 ? "[1:outside*]" : "[1:outside]", s.win === 1 ? ACID : "transparent", s.win === 1 ? INK : "#9a8fb0")}
      <span style={{ color: CREAM }}>tabs:</span><span style={{ color: s.tabs === "0" ? ACID : VAPOR }}>{s.tabs}</span>
      <span style={{ color: CREAM, marginLeft: 6 }}>grass:</span><span style={{ color: ACID }}>{"#".repeat(on)}</span><span style={{ color: "#5a4a70" }}>{"-".repeat(n - on)}</span>
    </div>
  );
}

// ------------------------------------------------------------------ the lyric: three voices
export type Key = { w: string; v: "r" | "p" | "-"; at?: RegExp; sub?: string; price?: string };
const PAPERS = [PAPER, "#ffe14d", VAPOR, TEAL, "#111", "#fff", ACID, PEACH, LILAC];
const CUT_FONTS = [BLACK, ANTON, FRAK, TYPE, MARKER, RUBIK, SERIF, MAJOR, GLITCH];

/** ransom-note letters, each cut from a different paper and font, slammed on one by one */
export function Ransom({ text, x = 540, y, size = 120, t, t0, seed = 1, o = 1, w = 900, jump = 0 }: { text: string; x?: number; y: number; size?: number; t: number; t0: number; seed?: number; o?: number; w?: number; jump?: number }) {
  if (o <= 0.01 || t < t0) return null;
  let idx = 0;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center", opacity: o, lineHeight: 1 }}>
      {text.split("").map((ch, ci) => {
        const i = idx++;
        if (ch === " ") return <span key={ci} style={{ display: "inline-block", width: size * 0.3 }} />;
        const k = backOut(ramp(t, t0 + i * 0.03, t0 + i * 0.03 + 0.14));
        const bg = PAPERS[Math.floor(rnd(i, seed) * PAPERS.length)];
        const dark = bg === "#111" || bg === TEAL && rnd(i, seed + 9) > 0.5;
        const font = CUT_FONTS[Math.floor(rnd(i, seed + 3) * CUT_FONTS.length)];
        const rot = (rnd(i, seed + 4) - 0.5) * 16 + boil(t, i, 1.2);
        const sz = size * (0.82 + rnd(i, seed + 5) * 0.3);
        return (
          <span key={ci} style={{ display: "inline-block", margin: `0 ${size * 0.03}px`, padding: `${size * 0.04}px ${size * 0.08}px`, background: bg, color: dark ? CREAM : bg === VAPOR || bg === "#111" ? CREAM : INK, fontFamily: font, fontSize: sz, lineHeight: 1.0, transform: `rotate(${rot + (jump ? Math.sin(t * 9 + i) * 10 * jump : 0)}deg) scale(${k * (1 + 0.12 * jump * bounce(t + i * 0.05))}) translateY(${(rnd(i, seed + 6) - 0.5) * size * 0.15 - bounce(t + i * 0.05) * size * 0.35 * jump}px)`, boxShadow: `5px 6px 0 rgba(20,8,31,0.65)`, textTransform: rnd(i, seed + 7) > 0.5 ? "uppercase" : undefined }}>{ch}</span>
        );
      })}
    </div>
  );
}

export function RansomKey({ t, i, k, jump = 0 }: { t: number; i: number; k: Key; jump?: number }) {
  const t0 = k.at ? wordT(i, k.at) - 0.06 : S(i);
  if (t < t0) return null;
  const out = 1 - ramp(t, E(i) - 0.08, E(i) + 0.02);
  const len = k.w.length;
  const size = Math.min(130, 860 / Math.max(3, len * 0.78));
  const slam = 1 + 0.4 * Math.exp(-(t - t0) * 16);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: out, transform: `scale(${slam}) rotate(${(i % 2 ? 1 : -1) * 3}deg)`, transformOrigin: "540px 1220px" }}>
      <Ransom text={k.w} y={1150} size={size} t={t} t0={t0} seed={i * 3 + 1} jump={jump} />
      <div style={{ position: "absolute", left: 120 + (i % 3) * 230, top: 1132, width: 130, height: 36, background: "rgba(255,246,224,0.65)", transform: `rotate(${(i % 2 ? 1 : -1) * 12}deg)` }} />
    </div>
  );
}

/** product packaging for discoveries: a label with a barcode */
export function Product({ t, i, k }: { t: number; i: number; k: Key }) {
  const t0 = k.at ? wordT(i, k.at) - 0.06 : S(i);
  if (t < t0) return null;
  const out = 1 - ramp(t, E(i) - 0.08, E(i) + 0.02);
  const sc = pop(t, t0, 0.3);
  const bars = Array.from({ length: 26 }, (_, j) => 3 + Math.floor(rnd(j, i) * 4) * 3);
  return (
    <div style={{ position: "absolute", left: 70, top: 1110, width: 860, height: 210, opacity: out, transform: `scale(${sc}) rotate(${(i % 2 ? 1 : -1) * 2.5}deg)`, transformOrigin: "50% 50%", background: CREAM, border: `5px solid ${INK}`, boxShadow: `10px 10px 0 ${VAPOR}`, display: "flex" }}>
      <div style={{ flex: 1, padding: "10px 20px" }}>
        <div style={{ fontFamily: BLACK, fontSize: Math.min(84, 1100 / Math.max(6, k.w.length)), color: INK, lineHeight: 1.0, letterSpacing: -2 }}>{k.w}<span style={{ fontSize: 40, verticalAlign: "top" }}>™</span></div>
        <div style={{ fontFamily: TERM, fontSize: 44, color: INK, marginTop: 8 }}>{k.sub ?? "(assorted) · 1 unit"}</div>
      </div>
      <div style={{ width: 190, borderLeft: `5px dashed ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, background: "#fff" }}>
        <div style={{ fontFamily: ANTON, fontSize: 64, color: BLOOD, lineHeight: 1 }}>{k.price ?? "$0.00"}</div>
        <div style={{ display: "flex", gap: 2, height: 64, alignItems: "stretch" }}>{bars.map((b, j) => <div key={j} style={{ width: b > 6 ? 4 : 2, background: INK, marginRight: b > 9 ? 2 : 0 }} />)}</div>
      </div>
      <div style={{ position: "absolute", right: -30, top: -50, width: 120, height: 120, borderRadius: 60, background: ACID, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: RUBIK, fontSize: 40, color: INK, transform: `rotate(${t * 60}deg)` }}>NEW</div>
    </div>
  );
}

/** terminal karaoke: the line as a shell command, each word lit in inverse video as it is sung */
function Shell({ t, i }: { t: number; i: number }) {
  const L = LINES[i];
  const a = ramp(t, L.start - 0.12, L.start + 0.02);
  const out = 1 - ramp(t, L.end - 0.04, L.end + 0.08);
  if (a <= 0 || out <= 0) return null;
  const len = L.text.length;
  const size = len > 34 ? 66 : len > 24 ? 76 : 90;
  const toks = L.text.split(" ");
  const blink = Math.floor(t * 4) % 2 === 0;
  // the prompt types itself in
  const typed = Math.floor(ramp(t, L.start - 0.12, L.start + 0.1) * 100);
  return (
    <div style={{ position: "absolute", left: 66, top: 1346, width: 860, opacity: out, fontFamily: TERM, fontSize: size, lineHeight: 0.98, color: CREAM, textAlign: "left" }}>
      <span style={{ color: TEAL, fontSize: size * 0.7 }}>{"~/" + (i < 14 ? "room" : "outside") + " $ "}</span>
      {toks.map((w, k) => {
        const wt = L.words[Math.min(k, L.words.length - 1)]?.t ?? L.start;
        const nt = k + 1 < L.words.length ? L.words[k + 1].t : L.sungEnd;
        const sung = t >= wt;
        const cur = sung && t < nt;
        const jump = cur ? Math.sin(clamp((t - wt) / 0.2) * Math.PI) * 10 : 0;
        return (
          <span key={k} style={{ display: "inline-block", marginRight: size * 0.22, padding: "0 6px", transform: `translateY(${-jump}px)`, background: cur ? VAPOR : sung ? "rgba(0,240,255,0.0)" : "transparent", color: cur ? INK : sung ? CREAM : "rgba(255,246,224,0.42)", textShadow: cur ? undefined : `4px 4px 0 ${INK}`, opacity: typed > 0 ? 1 : 0 }}>
            {w}
            {cur && blink && <span style={{ display: "inline-block", width: size * 0.42, height: size * 0.8, marginLeft: 4, background: INK, verticalAlign: "-8%" }} />}
          </span>
        );
      })}
    </div>
  );
}

export function Lyric({ t, keys, hide = false }: { t: number; keys: Key[]; hide?: boolean }) {
  if (hide) return null;
  const i = lineAt(t);
  if (i < 0 || t > E(i) + 0.1) return null;
  const k = keys[i] ?? { w: "", v: "-" };
  return (
    <>
      <div style={{ position: "absolute", left: 30, top: 1330, width: 920, height: 170, background: "linear-gradient(90deg, rgba(20,8,31,0.78), rgba(20,8,31,0.35))", opacity: 1 - ramp(t, E(i) - 0.04, E(i) + 0.08) }} />
      {k.v === "r" && <RansomKey t={t} i={i} k={k} />}
      {k.v === "p" && <Product t={t} i={i} k={k} />}
      <Shell t={t} i={i} />
    </>
  );
}

// The toolkit for "Fine, I'll Go Outside": timing on the song, the webcore paper layer (HUD, popups, stickers),
// the three lyric voices (Swiss punk key word, bubblegum karaoke line, arcade discovery banner), backgrounds.
import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "raea";
import song from "./media/song.song.json";
import lyrics from "./data/lyrics.json";

// ------------------------------------------------------------------ type and colour
export const SWISS = "'Archivo Black'";
export const COND = "'Anton'";
export const GUM = "'Chewy'";
export const BUBBLE = "'Rubik Bubbles'";
export const ARC = "'PS2P'";
export const ARCX = "'Bungee Shade'";
export const BUNGEE = "'Bungee'";
export const ROUND = "'Fredoka'";
export const INK = "#1a0b2e";
export const PINK = "#ff2bd6";
export const HOT = "#ff1f4f";
export const YEL = "#ffe600";
export const CYAN = "#00f0ff";
export const LIME = "#7dff3a";
export const VIO = "#8a3dff";
export const ORANGE = "#ff8a00";
export const CORAL = "#ff6f4a";
export const SWRED = "#ff2a1a";
export const WHITE = "#ffffff";

export function Fonts() {
  const f = (n: string, file: string) => `@font-face { font-family: '${n}'; src: url(${staticFile("fonts/" + file)}); }`;
  return (
    <style>{[
      f("Archivo Black", "ArchivoBlack-Regular.ttf"), f("Anton", "Anton-Regular.ttf"), f("Chewy", "Chewy-Regular.ttf"),
      f("Rubik Bubbles", "RubikBubbles-Regular.ttf"), f("PS2P", "PressStart2P-Regular.ttf"), f("Bungee Shade", "BungeeShade-Regular.ttf"),
      f("Bungee", "Bungee-Regular.ttf"), f("Fredoka", "Fredoka.ttf"),
    ].join("\n")}</style>
  );
}

// ------------------------------------------------------------------ time
export type Line = { section: string; text: string; start: number; end: number; sungEnd: number; words: { w: string; t: number }[] };
export const LINES = lyrics as Line[];
export const BEATS: number[] = song.beats;
export const DOWNBEATS: number[] = song.downbeats;
export const END: number = song.duration;
export const S = (i: number) => LINES[i].start;
export const E = (i: number) => LINES[i].end;
export const WT = (i: number, k: number) => LINES[i].words[Math.min(k, LINES[i].words.length - 1)].t;
/** the time of the first word in line i matching re; the line start if none */
export const wordT = (i: number, re: RegExp) => LINES[i].words.find((w) => re.test(w.w))?.t ?? LINES[i].start;
export const lineAt = (t: number) => { let k = -1; for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.12 <= t) k = i; return k; };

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
export const backOut = (x: number) => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const elastic = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1);
export const between = (t: number, a: number, b: number) => t >= a && t < b;
export const rnd = (i: number, s = 1) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
/** pop-in scale: 0 before t0, overshoots, settles at 1 */
export const pop = (t: number, t0: number, d = 0.28) => (t < t0 ? 0 : backOut(ramp(t, t0, t0 + d)));
/** an envelope: rises over `a` from t0, holds, falls over `b` before t1 */
export const env = (t: number, t0: number, t1: number, a = 0.15, b = 0.15) => Math.min(ramp(t, t0, t0 + a), 1 - ramp(t, t1 - b, t1));

function lastIndex(t: number, list: number[]) {
  let lo = 0, hi = list.length - 1, best = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return best;
}
export const sinceBeat = (t: number, list: number[] = BEATS) => { const i = lastIndex(t, list); return i < 0 ? Infinity : t - list[i]; };
export const beatIndex = (t: number, list: number[] = BEATS) => lastIndex(t, list) + 1;
export const pulse = (t: number, decay = 6, list: number[] = BEATS) => Math.exp(-sinceBeat(t, list) * decay);
export const hop = (t: number, list: number[] = BEATS) => { const s = sinceBeat(t, list); return s < 0.22 ? Math.sin((s / 0.22) * Math.PI) : 0; };
/** a bounce on every beat (0..1), for walking and dancing */
export const bounce = (t: number) => { const s = sinceBeat(t); const p = s / 0.44; return p < 1 ? Math.sin(Math.min(1, p) * Math.PI) : 0; };

// ------------------------------------------------------------------ layout
export function Layer({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...style }}>{children}</div>;
}
/** a camera over a scene: zoom about (cx, cy), drift, tilt */
export function Cam({ zoom = 1, cx = 540, cy = 900, dx = 0, dy = 0, rot = 0, children }: { zoom?: number; cx?: number; cy?: number; dx?: number; dy?: number; rot?: number; children?: React.ReactNode }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${zoom})` }}>{children}</div>
    </div>
  );
}
/** an SVG drawn around (x, y) in video pixels; children use a centred viewBox */
export function Svg({ x, y, w, h, children, o = 1, rot = 0, scale = 1, sx = 1, sy = 1, sticker, blend }: { x: number; y: number; w: number; h: number; children: React.ReactNode; o?: number; rot?: number; scale?: number; sx?: number; sy?: number; sticker?: string; blend?: string }) {
  if (o <= 0.01 || scale <= 0.001) return null;
  const small = w * h * scale * scale <= 260000;
  return (
    <svg width={w} height={h} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, overflow: "visible", opacity: o, transform: rot || scale !== 1 || sx !== 1 || sy !== 1 ? `rotate(${rot}deg) scale(${scale * sx}, ${scale * sy})` : undefined, filter: sticker && small ? `drop-shadow(0 0 0 ${sticker}) drop-shadow(8px 10px 0 rgba(26,11,46,0.55))` : undefined, mixBlendMode: blend as React.CSSProperties["mixBlendMode"] }}>
      {children}
    </svg>
  );
}

/** outline as a ring of text shadows (the renderer has no text-stroke) */
export const outline = (c: string, r: number, n = 16, extra = "") => {
  const s: string[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; s.push(`${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 ${c}`); }
  return s.join(",") + (extra ? "," + extra : "");
};

/** an emoji sticker: a colour emoji, white sticker edge, drop shadow */
export function Emo({ e, x, y, size = 160, rot = 0, scale = 1, o = 1, edge = true, flip = false }: { e: string; x: number; y: number; size?: number; rot?: number; scale?: number; o?: number; edge?: boolean; flip?: boolean }) {
  if (o <= 0.01 || scale <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - size, top: y - size * 0.62, width: size * 2, textAlign: "center", fontSize: size, lineHeight: 1.2, opacity: o, transform: `rotate(${rot}deg) scale(${flip ? -scale : scale}, ${scale})`, textShadow: edge ? outline("#fff", Math.max(3, size * 0.045), 12, `${size * 0.05}px ${size * 0.07}px 0 rgba(26,11,46,0.45)`) : undefined }}>{e}</div>
  );
}

/** text in a box, the general tool for labels */
export function T({ x, y, w = 800, children, size = 60, font = SWISS, color = INK, align = "center", rot = 0, scale = 1, o = 1, shadow, bg, pad = 0, ls = 0, lh = 1.05, upper = false }: { x: number; y: number; w?: number; children: React.ReactNode; size?: number; font?: string; color?: string; align?: "left" | "center" | "right"; rot?: number; scale?: number; o?: number; shadow?: string; bg?: string; pad?: number; ls?: number; lh?: number; upper?: boolean }) {
  if (o <= 0.01 || scale <= 0.01) return null;
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, fontFamily: font, fontSize: size, lineHeight: lh, color, opacity: o, letterSpacing: ls, transform: rot || scale !== 1 ? `rotate(${rot}deg) scale(${scale})` : undefined, textShadow: shadow, whiteSpace: "pre-wrap", textTransform: upper ? "uppercase" : undefined }}>
      {bg ? <span style={{ background: bg, padding: `0 ${pad}px`, boxDecorationBreak: "clone" }}>{children}</span> : children}
    </div>
  );
}

// ------------------------------------------------------------------ webcore paper
/** a retro OS dialog box, remixed in bubblegum colours */
export function Popup({ x, y, w = 760, title, children, buttons = [], pressed = -1, scale = 1, rot = 0, o = 1, bar = `linear-gradient(90deg, ${PINK}, ${VIO} 55%, ${CYAN})`, icon }: { x: number; y: number; w?: number; title: string; children?: React.ReactNode; buttons?: string[]; pressed?: number; scale?: number; rot?: number; o?: number; bar?: string; icon?: string }) {
  if (o <= 0.01 || scale <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, opacity: o, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: "50% 0%", background: "#d8d4e8", border: `6px solid ${INK}`, boxShadow: `inset 5px 5px 0 #fff, inset -5px -5px 0 #8f88a8, 14px 16px 0 rgba(26,11,46,0.55)` }}>
      <div style={{ height: 70, background: bar, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px 0 18px", borderBottom: `5px solid ${INK}` }}>
        <span style={{ fontFamily: ROUND, fontWeight: 700, fontSize: 42, color: "#fff", textShadow: `3px 3px 0 ${INK}` }}>{title}</span>
        <span style={{ width: 50, height: 50, background: "#d8d4e8", border: `4px solid ${INK}`, fontFamily: ROUND, fontWeight: 700, fontSize: 40, lineHeight: "44px", textAlign: "center", color: INK }}>x</span>
      </div>
      <div style={{ padding: "22px 28px 26px", display: "flex", gap: 22, alignItems: "center" }}>
        {icon && <span style={{ fontSize: 110, lineHeight: 1 }}>{icon}</span>}
        <div style={{ fontFamily: ROUND, fontWeight: 600, fontSize: 48, lineHeight: 1.12, color: INK, flex: 1 }}>{children}</div>
      </div>
      {buttons.length > 0 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 28, padding: "0 20px 26px" }}>
          {buttons.map((b, i) => (
            <span key={i} style={{ fontFamily: ROUND, fontWeight: 700, fontSize: 44, padding: "6px 34px", color: i === pressed ? "#fff" : INK, background: i === pressed ? HOT : "#ece9f6", border: `5px solid ${INK}`, boxShadow: i === pressed ? `inset 4px 4px 0 rgba(0,0,0,0.35)` : `inset -4px -4px 0 #8f88a8, inset 4px 4px 0 #fff`, transform: i === pressed ? "translate(3px,3px)" : undefined }}>{b}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/** a progress bar with chunky segments */
export function Progress({ x, y, w, h = 56, k, color = LIME, label, o = 1 }: { x: number; y: number; w: number; h?: number; k: number; color?: string; label?: string; o?: number }) {
  if (o <= 0.01) return null;
  const n = Math.max(1, Math.floor(w / 34));
  const on = Math.round(clamp(k) * n);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, background: "#fff", border: `5px solid ${INK}`, display: "flex", gap: 4, padding: 4, boxSizing: "border-box", boxShadow: `8px 8px 0 rgba(26,11,46,0.5)` }}>
      {Array.from({ length: n }, (_, i) => <div key={i} style={{ flex: 1, background: i < on ? color : "transparent" }} />)}
      {label && <div style={{ position: "absolute", left: 0, top: h + 6, width: w, textAlign: "center", fontFamily: ARC, fontSize: 40, color: "#fff", textShadow: outline(INK, 5, 12) }}>{label}</div>}
    </div>
  );
}

/** a sunburst of alternating rays (the meme-maximalist default backdrop for any reveal) */
export function Burst({ t, a = PINK, b = YEL, speed = 30, cx = 540, cy = 820, o = 1, n = 18 }: { t: number; a?: string; b?: string; speed?: number; cx?: number; cy?: number; o?: number; n?: number }) {
  if (o <= 0.01) return null;
  const step = 360 / n;
  return <Layer style={{ opacity: o, background: `repeating-conic-gradient(from ${t * speed}deg at ${cx}px ${cy}px, ${a} 0deg ${step / 2}deg, ${b} ${step / 2}deg ${step}deg)` }} />;
}

/** a scrolling checkerboard floor of the early web */
export function Checker({ t, a = "#fff", b = PINK, size = 120, speed = 80, o = 1, rot = -12 }: { t: number; a?: string; b?: string; size?: number; speed?: number; o?: number; rot?: number }) {
  const off = (t * speed) % (size * 2);
  return (
    <Layer style={{ opacity: o, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -600 + off, top: -600 + off, width: 2400, height: 3200, transform: `rotate(${rot}deg)`, background: `repeating-conic-gradient(${a} 0% 25%, ${b} 0% 50%)`, backgroundSize: `${size * 2}px ${size * 2}px` }} />
    </Layer>
  );
}

/** confetti and emoji sprinkles that burst from (x, y) at t0 and fall */
export function Confetti({ t, t0, x = 540, y = 800, n = 40, seed = 1, emojis, spread = 1, dur = 2.4 }: { t: number; t0: number; x?: number; y?: number; n?: number; seed?: number; emojis?: string[]; spread?: number; dur?: number }) {
  const u = t - t0;
  if (u < 0 || u > dur) return null;
  const cols = [PINK, YEL, CYAN, LIME, VIO, ORANGE, "#fff"];
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = rnd(i, seed) * Math.PI * 2, v = (500 + rnd(i, seed + 1) * 900) * spread;
    const px = x + Math.cos(a) * v * u * 0.9, py = y + Math.sin(a) * v * u * 0.7 + 1300 * u * u;
    const r = u * (200 + rnd(i, seed + 2) * 500) * (i % 2 ? 1 : -1);
    const o = 1 - ramp(u, dur * 0.7, dur);
    if (emojis && i % 3 === 0) {
      out.push(<div key={i} style={{ position: "absolute", left: px - 40, top: py - 40, fontSize: 70, lineHeight: 1, transform: `rotate(${r}deg)`, opacity: o }}>{emojis[i % emojis.length]}</div>);
    } else {
      const c = cols[i % cols.length];
      out.push(<div key={i} style={{ position: "absolute", left: px, top: py, width: 26, height: i % 4 === 0 ? 26 : 14, borderRadius: i % 4 === 0 ? 13 : 2, background: c, border: `3px solid ${INK}`, transform: `rotate(${r}deg)`, opacity: o }} />);
    }
  }
  return <>{out}</>;
}

/** twinkling four-point sparkles scattered over an area */
export function Sparkles({ t, n = 14, seed = 3, x0 = 40, y0 = 380, w = 1000, h = 760, color = "#fff", size = 70 }: { t: number; n?: number; seed?: number; x0?: number; y0?: number; w?: number; h?: number; color?: string; size?: number }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const ph = (t * (0.9 + rnd(i, seed) * 1.4) + rnd(i, seed + 4)) % 1;
    const k = Math.sin(ph * Math.PI);
    const s = size * (0.5 + rnd(i, seed + 2)) * k;
    if (s < 4) continue;
    const x = x0 + rnd(i, seed + 1) * w, y = y0 + rnd(i, seed + 3) * h;
    out.push(
      <svg key={i} width={s * 2} height={s * 2} viewBox="-1 -1 2 2" style={{ position: "absolute", left: x - s, top: y - s, transform: `rotate(${t * 90 + i * 30}deg)` }}>
        <path d="M0,-1 Q0.12,-0.12 1,0 Q0.12,0.12 0,1 Q-0.12,0.12 -1,0 Q-0.12,-0.12 0,-1Z" fill={i % 3 === 0 ? YEL : color} />
      </svg>,
    );
  }
  return <>{out}</>;
}

export function Flash({ amount, color = "#fff" }: { amount: number; color?: string }) {
  if (amount <= 0.01) return null;
  return <Layer style={{ background: color, opacity: Math.min(1, amount) }} />;
}
export function Grain({ frame, o = 0.35 }: { frame: number; o?: number }) {
  return <img src={staticFile(`px/grain${Math.floor(frame / 2) % 4}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o, imageRendering: "pixelated" }} />;
}
export function Halftone({ o = 0.12, x = 0, y = 0, w = 1080, h = 1920 }: { o?: number; x?: number; y?: number; w?: number; h?: number }) {
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, backgroundImage: `url(${staticFile("px/halftone.png")})`, backgroundSize: "48px 48px" }} />;
}
export function Glitter({ t, o = 0.8 }: { t: number; o?: number }) {
  const f = Math.floor(t * 8) % 3;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o, backgroundImage: `url(${staticFile("px/glitter.png")})`, backgroundSize: "1080px 1920px", backgroundPosition: `${f * 37}px ${f * 53}px`, imageRendering: "pixelated", mixBlendMode: "screen" }} />;
}

// ------------------------------------------------------------------ the HUD: a webcore toolbar
export type HudState = { tabs: string; grass: number; found: string[]; o: number; grassDone: boolean };
export function Hud({ t, s }: { t: number; s: HudState }) {
  if (s.o <= 0.01) return null;
  const b = pulse(t, 9);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 400, opacity: s.o }}>
      <div style={{ position: "absolute", left: 36, top: 236, height: 64, padding: "0 20px", background: INK, border: `5px solid ${YEL}`, borderRadius: 34, display: "flex", alignItems: "center", gap: 12, transform: `rotate(-2deg) scale(${1 + 0.03 * b})`, boxShadow: `7px 7px 0 ${PINK}` }}>
        <span style={{ fontFamily: ARC, fontSize: 40, color: YEL }}>TABS</span>
        <span style={{ fontFamily: ARC, fontSize: 40, color: s.tabs === "0" ? LIME : "#fff" }}>{s.tabs}</span>
      </div>
      <div style={{ position: "absolute", left: 452, top: 232, width: 470, height: 72, background: "#fff", border: `5px solid ${INK}`, borderRadius: 14, transform: "rotate(1.5deg)", boxShadow: `7px 7px 0 ${CYAN}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 62, width: `${clamp(s.grass) * 100}%`, background: `repeating-linear-gradient(115deg, ${LIME} 0 22px, #3fd400 22px 40px)` }} />
        <div style={{ position: "absolute", left: 0, top: 9, width: 460, textAlign: "center", fontFamily: ARC, fontSize: 40, color: INK, textShadow: outline("#fff", 3, 10) }}>{s.grassDone ? "GRASS 100%!" : `GRASS ${Math.round(clamp(s.grass) * 100)}%`}</div>
      </div>
      {s.found.length > 0 && (
        <div style={{ position: "absolute", left: 36, top: 316, height: 58, padding: "0 14px", background: "rgba(255,255,255,0.92)", border: `5px solid ${INK}`, borderRadius: 12, display: "flex", alignItems: "center", gap: 4, transform: "rotate(-1deg)" }}>
          <span style={{ fontFamily: ARC, fontSize: 40, color: HOT, marginRight: 10 }}>{s.found.length}</span>
          {s.found.slice(-14).map((e, i) => <span key={i} style={{ fontSize: 44, lineHeight: 1 }}>{e}</span>)}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ the lyric: three voices
/** per line: the key word, and its voice: s = Swiss punk block, a = arcade discovery, x = achievement, - = none */
export type Key = { w: string; v: "s" | "a" | "x" | "-"; at?: RegExp; sub?: string; e?: string };
const SWISS_BG = [[SWRED, INK], [INK, YEL], [YEL, INK], ["#fff", SWRED], [CYAN, INK], [INK, "#fff"]];

function SwissKey({ t, i, k }: { t: number; i: number; k: Key }) {
  const t0 = k.at ? wordT(i, k.at) - 0.05 : S(i);
  if (t < t0) return null;
  const u = t - t0;
  const word = k.w.toUpperCase();
  const size = Math.min(150, 880 / Math.max(3, word.length * 0.82));
  const [bg, fg] = SWISS_BG[i % SWISS_BG.length];
  const rot = (i % 2 ? 1 : -1) * (3 + (i % 3) * 1.5);
  const slam = 1 + 0.55 * Math.exp(-u * 18);
  const shake = u < 0.18 ? Math.sin(u * 90) * 10 * (1 - u / 0.18) : 0;
  const out = 1 - ramp(t, E(i) - 0.08, E(i) + 0.02);
  const y = 1150;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: out }}>
      <div style={{ position: "absolute", left: 40, top: y - 6, width: 900, height: 4, background: INK, opacity: 0.85 }} />
      <div style={{ position: "absolute", left: 40, top: y - 52, fontFamily: COND, fontSize: 40, color: INK, background: "#fff", padding: "0 10px", letterSpacing: 2 }}>{`Nº ${String(i + 1).padStart(2, "0")} — ${LINES[i].section}`}</div>
      <div style={{ position: "absolute", left: 40 + shake, top: y, width: 900, textAlign: i % 3 === 2 ? "right" : i % 3 === 1 ? "center" : "left", transform: `rotate(${rot}deg) scale(${slam})`, transformOrigin: "50% 50%" }}>
        <span style={{ fontFamily: SWISS, fontSize: size, lineHeight: 1.02, color: fg, background: bg, padding: "0 18px", letterSpacing: -size * 0.04, boxShadow: `12px 12px 0 ${bg === INK ? PINK : INK}` }}>{word}</span>
      </div>
    </div>
  );
}

function ArcadeKey({ t, i, k, ach }: { t: number; i: number; k: Key; ach?: boolean }) {
  const t0 = k.at ? wordT(i, k.at) - 0.05 : S(i);
  if (t < t0) return null;
  const u = t - t0;
  const out = 1 - ramp(t, E(i) - 0.08, E(i) + 0.02);
  const word = k.w.toUpperCase();
  const size = Math.min(130, 880 / Math.max(3, word.length * 0.78));
  const blink = Math.floor(u * 6) % 2 === 0;
  const sc = pop(t, t0, 0.3);
  const y = 1120;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: out }}>
      <div style={{ position: "absolute", left: 40, top: y, width: 900, height: 66, background: ach ? "#1d1d1d" : INK, border: `5px solid ${ach ? LIME : YEL}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${sc})` }}>
        {ach && <span style={{ fontSize: 46, lineHeight: 1 }}>🏆</span>}
        <span style={{ fontFamily: ARC, fontSize: 40, color: blink ? (ach ? LIME : YEL) : "#fff" }}>{k.sub ?? (ach ? "ACHIEVEMENT UNLOCKED" : "NEW DISCOVERY!")}</span>
      </div>
      <div style={{ position: "absolute", left: 40, top: y + 74, width: 900, textAlign: "center", transform: `scale(${sc * (1 + 0.06 * pulse(t, 8))}) rotate(${Math.sin(u * 7) * 2}deg)` }}>
        <span style={{ fontFamily: word.length > 6 ? BUNGEE : ARCX, fontSize: size, lineHeight: 1.05, color: i % 2 ? CYAN : YEL, textShadow: word.length > 6 ? outline(INK, 7, 16, `9px 9px 0 ${PINK}, 15px 15px 0 ${INK}`) : `7px 7px 0 ${PINK}, 14px 14px 0 ${INK}` }}>{word}</span>
      </div>
      {u < 1.2 && <div style={{ position: "absolute", left: 700, top: y - 30 - u * 120, fontFamily: ARC, fontSize: 48, color: LIME, opacity: 1 - ramp(u, 0.8, 1.2), textShadow: outline(INK, 5, 12) }}>{ach ? "+1000G" : "+100"}</div>}
    </div>
  );
}

/** the bubblegum karaoke line: puffy white letters filling with yellow as sung, the current word bouncing */
function Karaoke({ t, i, y = 1348, dim = false }: { t: number; i: number; y?: number; dim?: boolean }) {
  const L = LINES[i];
  const a = pop(t, L.start - 0.12, 0.22);
  const out = 1 - ramp(t, L.end - 0.04, L.end + 0.08);
  if (a <= 0 || out <= 0) return null;
  const len = L.text.length;
  const size = len > 34 ? 60 : len > 24 ? 70 : 84;
  const toks = L.text.split(" ");
  // the karaoke fill: each sheet word against its timed word (same count by construction)
  return (
    <div style={{ position: "absolute", left: 50, top: y, width: 880, textAlign: "center", opacity: out * (dim ? 0.85 : 1), transform: `scale(${0.8 + 0.2 * a})`, transformOrigin: "50% 50%", lineHeight: 1.18 }}>
      {toks.map((w, k) => {
        const wt = L.words[Math.min(k, L.words.length - 1)]?.t ?? L.start;
        const nt = k + 1 < L.words.length ? L.words[k + 1].t : L.sungEnd;
        const fill = clamp((t - wt) / Math.max(0.12, Math.min(0.5, nt - wt)));
        const cur = t >= wt && t < nt;
        const jump = cur ? Math.sin(clamp((t - wt) / 0.22) * Math.PI) * 18 : 0;
        const sc = cur ? 1.12 : 1;
        const col = k % 3 === 0 ? YEL : k % 3 === 1 ? "#7ff9ff" : "#b6ff7a";
        return (
          <span key={k} style={{ display: "inline-block", position: "relative", margin: `0 ${size * 0.13}px`, transform: `translateY(${-jump}px) scale(${sc})`, fontFamily: GUM, fontSize: size, color: "#fff", textShadow: outline(PINK, size * 0.085, 16, `${size * 0.06}px ${size * 0.1}px 0 ${INK}`) }}>
            {w}
            {fill > 0 && (
              <span style={{ position: "absolute", left: 0, top: 0, width: `${fill * 100}%`, overflow: "hidden", whiteSpace: "nowrap", color: col, textShadow: outline(INK, size * 0.085, 16, `${size * 0.06}px ${size * 0.1}px 0 ${PINK}`) }}>{w}</span>
            )}
          </span>
        );
      })}
    </div>
  );
}

/** the full lyric block for the line being sung */
export function Lyric({ t, keys, hide = false }: { t: number; keys: Key[]; hide?: boolean }) {
  if (hide) return null;
  const i = lineAt(t);
  if (i < 0 || t > E(i) + 0.1) return null;
  const k = keys[i] ?? { w: "", v: "-" };
  return (
    <>
      {k.v === "s" && <SwissKey t={t} i={i} k={k} />}
      {k.v === "a" && <ArcadeKey t={t} i={i} k={k} />}
      {k.v === "x" && <ArcadeKey t={t} i={i} k={k} ach />}
      <Karaoke t={t} i={i} />
    </>
  );
}

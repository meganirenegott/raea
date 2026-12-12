// Shared parts of the circus video: the pixel stage and camera, sprites, the marquee lyric board, the programme HUD.
import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "raea";
import manifest from "./media/px/manifest.json";
import song from "./media/song.song.json";
import lyrics from "./data/lyrics.json";

export const PX = 6;
export const SW = 180, SH = 320;
export const FONT = "'Pixelify Sans'";
export const POSTER = "'Rye'";
export const ARCADE = "'Press Start 2P'";

export type Line = { section: string; text: string; start: number; end: number; sungEnd: number; words: { w: string; t: number }[] };
export const LINES = lyrics as Line[];
export const BEATS: number[] = song.beats;
export const DOWNBEATS: number[] = song.downbeats;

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

function lastIndex(t: number, list: number[]) {
  let lo = 0, hi = list.length - 1, best = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return best;
}
export const sinceBeat = (t: number, list: number[] = BEATS) => { const i = lastIndex(t, list); return i < 0 ? Infinity : t - list[i]; };
export const beatIndex = (t: number, list: number[] = BEATS) => lastIndex(t, list) + 1;
export const pulse = (t: number, decay = 6, list: number[] = BEATS) => Math.exp(-sinceBeat(t, list) * decay);
export const hop = (t: number, list: number[] = BEATS) => { const s = sinceBeat(t, list); return s < 0.22 ? Math.sin((s / 0.22) * Math.PI) : 0; };

const SIZES = (manifest as { sprites: Record<string, [number, number]> }).sprites;
export const hasSprite = (n: string) => !!SIZES[n];

type SprProps = { name: string; x: number; y: number; flip?: boolean; opacity?: number; scale?: number; sx?: number; sy?: number; rot?: number; z?: number; anchor?: "feet" | "center" | "topleft" };
export function Spr({ name, x, y, flip, opacity = 1, scale = 1, sx = 1, sy = 1, rot = 0, z, anchor = "feet" }: SprProps) {
  const sz = SIZES[name];
  if (!sz) throw new Error(`no sprite ${name}`);
  const [w, h] = sz;
  const W = w * scale * sx, H = h * scale * sy;
  const left = anchor === "topleft" ? x : x - W / 2;
  const top = anchor === "feet" ? y - H : anchor === "center" ? y - H / 2 : y;
  const tf = [flip ? "scaleX(-1)" : "", rot ? `rotate(${rot}deg)` : ""].filter(Boolean).join(" ");
  return (
    <img src={staticFile(`px/${name}.png`)} style={{ position: "absolute", left: Math.round(left), top: Math.round(top), width: W, height: H, imageRendering: "pixelated", opacity, transform: tf || undefined, transformOrigin: anchor === "feet" ? "50% 100%" : "50% 50%", zIndex: z }} />
  );
}

/** the stage: 180 x 320 logical pixels, with a camera (zoom about a point, shake, tilt) */
export function Stage({ bg, zoom = 1, cx = SW / 2, cy = SH / 2, shakeX = 0, shakeY = 0, rot = 0, children, under }: { bg?: string; zoom?: number; cx?: number; cy?: number; shakeX?: number; shakeY?: number; rot?: number; children?: React.ReactNode; under?: React.ReactNode }) {
  const s = PX * zoom;
  let tx = 540 - cx * s + shakeX * PX, ty = 960 - cy * s + shakeY * PX;
  if (!rot) {
    tx = Math.min(0, Math.max(1080 - SW * s, tx));
    ty = Math.min(0, Math.max(1920 - SH * s, ty));
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
      {under}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: rot ? `rotate(${rot}deg) scale(${Math.abs(rot) > 90 ? 1 : 1 + Math.abs(rot) * 0.03})` : undefined, transformOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transform: `translate(${Math.round(tx)}px, ${Math.round(ty)}px) scale(${s})`, transformOrigin: "0 0" }}>
          {bg && <img src={staticFile(`px/${bg}.png`)} style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, imageRendering: "pixelated" }} />}
          {children}
        </div>
      </div>
    </div>
  );
}

/** a sunburst behind everything: two colours, turning */
export function Sunburst({ t, a = "#c8324a", b = "#f6e7c8", speed = 20, opacity = 1, cx = 540, cy = 860 }: { t: number; a?: string; b?: string; speed?: number; opacity?: number; cx?: number; cy?: number }) {
  const size = 2800;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden", background: a, opacity }}>
      <div style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, width: size, height: size, transform: `rotate(${t * speed}deg)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: size, height: size, background: b, maskImage: `url(${staticFile("px/sunburst.png")})`, maskSize: "100% 100%", WebkitMaskImage: `url(${staticFile("px/sunburst.png")})` }} />
        <img src={staticFile("px/sunburst.png")} style={{ position: "absolute", left: 0, top: 0, width: size, height: size, imageRendering: "pixelated", opacity: 0 }} />
      </div>
    </div>
  );
}

export function PText({ x, y, children, size = 8, color = "#f6e7c8", font = FONT, align = "center", weight = 700, shadow = true, w = 160, rot = 0, opacity = 1 }: { x: number; y: number; children: React.ReactNode; size?: number; color?: string; font?: string; align?: "center" | "left" | "right"; weight?: number; shadow?: boolean; w?: number; rot?: number; opacity?: number }) {
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.1, color, opacity, textShadow: shadow ? "1px 1px 0 #1b1325" : undefined, transform: rot ? `rotate(${rot}deg)` : undefined, whiteSpace: "pre-wrap" }}>{children}</div>
  );
}

/** big poster type in video pixels: a fat drop shadow, an outline */
export function Poster({ text, x = 540, y, size = 120, color = "#f2c14e", font = POSTER, opacity = 1, rot = 0, scale = 1, w = 1040, stroke = "#1b1325", shadow = "#c8324a" }: { text: string; x?: number; y: number; size?: number; color?: string; font?: string; opacity?: number; rot?: number; scale?: number; w?: number; stroke?: string; shadow?: string }) {
  const d = Math.max(4, Math.round(size / 14));
  const outline = [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => `${dx * d * 0.6}px ${dy * d * 0.6}px 0 ${stroke}`)).join(",");
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center", fontFamily: font, fontSize: size, lineHeight: 1.08, color, opacity, transform: `rotate(${rot}deg) scale(${scale})`, textShadow: `${outline}, ${d * 1.6}px ${d * 1.6}px 0 ${shadow}, ${d * 2.2}px ${d * 2.2}px 0 ${stroke}`, whiteSpace: "pre-wrap" }}>{text}</div>
  );
}

export function Flash({ amount, color = "#fff4e6" }: { amount: number; color?: string }) {
  if (amount <= 0.01) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: color, opacity: Math.min(1, amount) }} />;
}

export function Fonts() {
  return (
    <style>{`
@font-face { font-family: 'Pixelify Sans'; src: url(${staticFile("fonts/PixelifySans[wght].ttf")}); font-weight: 400 700; }
@font-face { font-family: 'Press Start 2P'; src: url(${staticFile("fonts/PressStart2P-Regular.ttf")}); }
@font-face { font-family: 'Rye'; src: url(${staticFile("fonts/Rye-Rye-Regular.ttf")}); }
`}</style>
  );
}

// ------------------------------------------------------------------ the programme (HUD)
const ITEMS = ["minihat", "jacket", "collar", "suit", "nose"];
export function Programme({ t, act, day, tuition, removed, hidden = 0, dark = false }: { t: number; act: string; day: string; tuition: number; removed: number; hidden?: number; dark?: boolean }) {
  const blink = Math.floor(t * 2) % 2 === 0;
  const box: React.CSSProperties = { background: dark ? "rgba(28,16,30,0.9)" : "rgba(246,231,200,0.95)", border: "6px solid #1b1325", boxShadow: "inset 0 0 0 6px " + (dark ? "#8e1f36" : "#c8324a"), padding: "14px 22px", fontFamily: FONT, color: dark ? "#f6e7c8" : "#1b1325", fontWeight: 700, lineHeight: 1 };
  return (
    <div style={{ position: "absolute", left: 40, top: 232, width: 1000, opacity: 1 - hidden, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div style={{ ...box, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ fontSize: 38 }}>{day} · 9{blink ? ":" : " "}00 AM</div>
        <div style={{ fontSize: 28, color: "#c8324a" }}>TUITION ${Math.floor(tuition).toLocaleString("en-US")}</div>
      </div>
      <div style={{ ...box, display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
        <div style={{ fontSize: 30, fontFamily: POSTER, fontWeight: 400, color: dark ? "#f2c14e" : "#8e1f36" }}>{act}</div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {ITEMS.map((n, i) => {
            const gone = i < removed;
            return (
              <div key={n} style={{ position: "relative", width: 56, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <img src={staticFile(`px/${n}.png`)} style={{ height: 36, imageRendering: "pixelated", opacity: gone ? 0.25 : 1 }} />
                {gone && <div style={{ position: "absolute", left: 4, top: 18, width: 48, height: 6, background: "#c8324a", transform: "rotate(-30deg)" }} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ the marquee lyric board
const SPEAKER: Record<string, string> = {
  V1: "THE TROUPE", PRE: "HOUSE RULES", CH1: "EVERYBODY", V2: "PIP", CH2: "EVERYBODY", V3: "THE TROUPE", BR: "THE RINGMASTER",
  CH3: "EVERYBODY", V4: "PIP", V5: "PIP", CH4: "EVERYBODY!", SPOKEN: "PIP",
};
export function Marquee({ t, top = 1140, hidden = 0, theme = "red" }: { t: number; top?: number; hidden?: number; theme?: "red" | "dark" | "night" | "gold" }) {
  let li = -1;
  for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.12 <= t) li = i;
  if (li < 0) return null;
  const L = LINES[li];
  if (t > L.end + 0.05) return null;
  const pop = easeOut(ramp(t, L.start - 0.12, L.start + 0.04));
  const fade = 1 - ramp(t, L.end - 0.1, L.end + 0.05);
  const board = { red: "#8e1f36", dark: "#2a1626", night: "#1c2147", gold: "#7a4a12" }[theme];
  const accent = theme === "night" ? "#9fb4ff" : "#f2c14e";
  const W = 1000, H = 250;
  const bulbs: React.ReactNode[] = [];
  const n = 44;
  const chase = beatIndex(t) % 3;
  for (let i = 0; i < n; i++) {
    const p = i / n;
    let x = 0, y = 0;
    const per = 2 * (W + H);
    const d = p * per;
    if (d < W) { x = d; y = 0; } else if (d < W + H) { x = W; y = d - W; } else if (d < 2 * W + H) { x = W - (d - W - H); y = H; } else { x = 0; y = H - (d - 2 * W - H); }
    const on = i % 3 === chase;
    bulbs.push(<div key={i} style={{ position: "absolute", left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, background: on ? "#fff4c0" : "#b8892a", boxShadow: on ? "0 0 14px 4px rgba(255,230,140,0.7)" : undefined, border: "3px solid #1b1325" }} />);
  }
  const done = t > L.sungEnd + 0.25;
  return (
    <div style={{ position: "absolute", left: 40, top, width: W, height: H + 70, opacity: (1 - hidden) * fade, transform: `translateY(${Math.round((1 - pop) * 30)}px) scale(${0.96 + 0.04 * pop})` }}>
      <div style={{ position: "absolute", left: 40, top: 0, background: accent, color: "#1b1325", fontFamily: POSTER, fontSize: 32, padding: "8px 22px 6px", border: "6px solid #1b1325" }}>{SPEAKER[L.section] ?? ""}</div>
      <div style={{ position: "absolute", left: 0, top: 58, width: W, height: H, background: board, border: "8px solid #1b1325", boxShadow: "inset 0 0 0 8px #f2c14e" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H }}>{bulbs}</div>
        <div data-raea-role="caption" style={{ position: "absolute", left: 46, top: 34, width: W - 150, fontFamily: FONT, fontWeight: 700, fontSize: 62, lineHeight: 1.14, color: "#f6e7c8", fontVariantLigatures: "none" }}>
          {L.words.map((w, i) => {
            const on = t >= w.t - 0.06;
            const next = L.words[i + 1]?.t ?? L.sungEnd;
            const now = on && t < next && !done;
            const k = now ? easeOut(ramp(t, w.t - 0.06, w.t + 0.08)) : 1;
            return <span key={i} style={{ display: "inline-block", color: now ? accent : "#f6e7c8", opacity: on ? 1 : 0, transform: now ? `translateY(${-6 * (1 - k)}px) scale(${1 + 0.08 * (1 - k)})` : undefined, marginRight: i < L.words.length - 1 ? 16 : 0 }}>{w.w}</span>;
          })}
        </div>
      </div>
    </div>
  );
}

// The shared parts of the video: the pixel stage, sprites, the HUD and the lyric box.
import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "raea";
import manifest from "./media/px/manifest.json";
import song from "./media/song.song.json";
import lyrics from "./data/lyrics.json";

export const PX = 6; // one logical pixel is 6 video pixels (180 x 320 stage)
export const SW = 180, SH = 320;
export const FONT = "'Pixelify Sans'";
export const TITLE_FONT = "'Press Start 2P'";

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
/** 0 before a, 1 after b, linear between */
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const snap = (x: number) => Math.round(x);

/** seconds since the last beat at or before t (Infinity if none) */
export function sinceBeat(t: number, list: number[] = BEATS) {
  let lo = 0, hi = list.length - 1, best = -1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (list[m] <= t) { best = m; lo = m + 1; } else hi = m - 1;
  }
  return best < 0 ? Infinity : t - list[best];
}
export function beatIndex(t: number, list: number[] = BEATS) {
  let n = 0;
  for (const b of list) { if (b <= t) n++; else break; }
  return n;
}
/** 1 on a beat, decaying to 0 */
export const pulse = (t: number, decay = 6, list: number[] = BEATS) => Math.exp(-sinceBeat(t, list) * decay);
/** a hop: 0..1..0 over the half-beat after each beat */
export const hop = (t: number, list: number[] = BEATS) => {
  const s = sinceBeat(t, list);
  return s < 0.22 ? Math.sin((s / 0.22) * Math.PI) : 0;
};

const SIZES = (manifest as { sprites: Record<string, [number, number]> }).sprites;

type SprProps = { name: string; x: number; y: number; flip?: boolean; opacity?: number; scale?: number; rot?: number; z?: number; anchor?: "feet" | "center" | "topleft" };
/** A sprite placed in stage pixels. anchor "feet" (default) puts (x, y) at the bottom centre. */
export function Spr({ name, x, y, flip, opacity = 1, scale = 1, rot = 0, z, anchor = "feet" }: SprProps) {
  const sz = SIZES[name];
  if (!sz) throw new Error(`no sprite ${name}`);
  const [w, h] = sz;
  const W = w * scale, H = h * scale;
  const left = anchor === "topleft" ? x : x - W / 2;
  const top = anchor === "feet" ? y - H : anchor === "center" ? y - H / 2 : y;
  const tf = [flip ? "scaleX(-1)" : "", rot ? `rotate(${rot}deg)` : ""].filter(Boolean).join(" ");
  return (
    <img
      src={staticFile(`px/${name}.png`)}
      style={{ position: "absolute", left: snap(left), top: snap(top), width: W, height: H, imageRendering: "pixelated", opacity, transform: tf || undefined, transformOrigin: "50% 50%", zIndex: z }}
    />
  );
}

/** The stage: 180 x 320 logical pixels, scaled to the frame, with a camera (zoom about a point, shake). */
export function Stage({ bg, zoom = 1, cx = SW / 2, cy = SH / 2, shakeX = 0, shakeY = 0, children, tint }: { bg?: string; zoom?: number; cx?: number; cy?: number; shakeX?: number; shakeY?: number; children?: React.ReactNode; tint?: string }) {
  const s = PX * zoom;
  // keep the point (cx, cy) at the centre of the frame
  let tx = 540 - cx * s + shakeX * PX, ty = 960 - cy * s + shakeY * PX;
  // never show past the stage's edges
  tx = Math.min(0, Math.max(1080 - SW * s, tx));
  ty = Math.min(0, Math.max(1920 - SH * s, ty));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transform: `translate(${Math.round(tx)}px, ${Math.round(ty)}px) scale(${s})`, transformOrigin: "0 0" }}>
        {bg && <img src={staticFile(`px/${bg}.png`)} style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, imageRendering: "pixelated" }} />}
        {children}
      </div>
      {tint && <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: tint }} />}
    </div>
  );
}

/** A label in pixel type, placed in stage pixels (drawn inside the stage, so it zooms with it). */
export function PText({ x, y, children, size = 8, color = "#fff4e6", font = FONT, align = "center", weight = 700, shadow = true, w = 160, rot = 0, opacity = 1 }: { x: number; y: number; children: React.ReactNode; size?: number; color?: string; font?: string; align?: "center" | "left" | "right"; weight?: number; shadow?: boolean; w?: number; rot?: number; opacity?: number }) {
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.1, color, opacity, textShadow: shadow ? "1px 1px 0 #1b1325" : undefined, transform: rot ? `rotate(${rot}deg)` : undefined, whiteSpace: "pre-wrap" }}>
      {children}
    </div>
  );
}

// ------------------------------------------------------------------ HUD
const SECTION_SPEAKER: Record<string, string> = {
  V1: "THE CLASS", PRE: "THE RULES", CH1: "EVERYONE", V2: "YOU", CH2: "EVERYONE", V3: "THE CLASS", BR: "THE TEACHER", CH3: "EVERYONE", V4: "YOU",
};

export function Hud({ t, layers, dignity, tuition, day = "DAY 1", hidden = 0, red = false }: { t: number; layers: number; dignity: number; tuition: number; day?: string; hidden?: number; red?: boolean }) {
  const blink = Math.floor(t * 2) % 2 === 0;
  const fg = red ? "#ffb3b3" : "#fff4e6";
  const box: React.CSSProperties = { background: "rgba(27,19,37,0.82)", border: "6px solid #1b1325", boxShadow: "inset 0 0 0 6px " + (red ? "#7a1f35" : "#4a3a60"), padding: "14px 24px", fontFamily: FONT, color: fg, fontSize: 40, fontWeight: 700, lineHeight: 1 };
  return (
    <div style={{ position: "absolute", left: 48, top: 232, width: 984, opacity: 1 - hidden, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div style={{ ...box, display: "flex", flexDirection: "column", gap: 12 }}>
        <div>{day} · 9{blink ? ":" : " "}00 AM</div>
        <div style={{ fontSize: 30, color: red ? "#ff7a7a" : "#e9b44c" }}>TUITION ${Math.floor(tuition).toLocaleString("en-US")}</div>
      </div>
      <div style={{ ...box, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-end" }}>
        <div style={{ display: "flex", gap: 8 }}>
          <span style={{ fontSize: 30, marginRight: 8, marginTop: 4 }}>DIGNITY</span>
          {[0, 1, 2, 3, 4].map((i) => (
            <img key={i} src={staticFile("px/heart.png")} style={{ width: 54, height: 48, imageRendering: "pixelated", opacity: i < dignity ? 1 : 0.18 }} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 30, marginRight: 8 }}>LAYERS</span>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ width: 30, height: 30, background: i < layers ? "#2f8f8a" : "transparent", border: "6px solid " + (i < layers ? "#1f6266" : "#463d52") }} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ lyric box
/** The current lyric in an RPG dialogue box: words type on as they're sung, the sung word lit. */
export function LyricBox({ t, top = 1150, hidden = 0, red = false, night = false }: { t: number; top?: number; hidden?: number; red?: boolean; night?: boolean }) {
  // the line on screen: the latest that has started, until it ends
  let li = -1;
  for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.12 <= t) li = i;
  if (li < 0) return null;
  const L = LINES[li];
  if (t > L.end + 0.05) return null;
  const pop = easeOut(ramp(t, L.start - 0.12, L.start + 0.05));
  const fade = 1 - ramp(t, L.end - 0.12, L.end + 0.05);
  const border = red ? "#7a1f35" : night ? "#2c3a6e" : "#4a3a60";
  const accent = red ? "#ff6b6b" : night ? "#9fb4ff" : "#e9b44c";
  const speaker = SECTION_SPEAKER[L.section] ?? "";
  const done = t > L.sungEnd + 0.2;
  return (
    <div style={{ position: "absolute", left: 54, top, width: 972, opacity: (1 - hidden) * Math.min(1, fade + 0.0), transform: `translateY(${Math.round((1 - pop) * 24)}px)` }}>
      <div style={{ display: "inline-block", marginLeft: 36, background: accent, color: "#1b1325", fontFamily: FONT, fontWeight: 700, fontSize: 34, padding: "8px 20px 4px", border: "6px solid #1b1325", borderBottom: "none" }}>{speaker}</div>
      <div style={{ background: "rgba(27,19,37,0.92)", border: "6px solid #1b1325", boxShadow: `inset 0 0 0 6px ${border}`, padding: "30px 42px 36px", minHeight: 150 }}>
        <div data-raea-role="caption" style={{ fontFamily: FONT, fontWeight: 700, fontSize: 64, lineHeight: 1.15, color: "#fff4e6", fontVariantLigatures: "none" }}>
          {L.words.map((w, i) => {
            const on = t >= w.t - 0.06;
            const next = L.words[i + 1]?.t ?? L.sungEnd;
            const now = on && t < next;
            return (
              <span key={i} style={{ color: now && !done ? accent : "#fff4e6", opacity: on ? 1 : 0.0 }}>
                {w.w}{i < L.words.length - 1 ? " " : ""}
              </span>
            );
          })}
          {done && Math.floor(t * 3) % 2 === 0 && <span style={{ color: accent }}> ▼</span>}
        </div>
      </div>
    </div>
  );
}

export function Fonts() {
  return (
    <style>{`
@font-face { font-family: 'Pixelify Sans'; src: url(${staticFile("fonts/PixelifySans[wght].ttf")}); font-weight: 400 700; }
@font-face { font-family: 'Press Start 2P'; src: url(${staticFile("fonts/PressStart2P-Regular.ttf")}); }
`}</style>
  );
}

/** a full-frame flash on a beat */
export function Flash({ amount, color = "#fff4e6" }: { amount: number; color?: string }) {
  if (amount <= 0.01) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: color, opacity: amount }} />;
}

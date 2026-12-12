// Shared parts of the Gilded Junk circus video (rococo x DIY circus punk): the pixel stage and camera, sprites, the marquee lyric board, the programme HUD.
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
export const SCRIPT = "'Pinyon Script'";
export const GOTH = "'Unifraktur'";
export const DRIP = "'Wet Paint'";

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
export function Sunburst({ t, a = "#f6c9d4", b = "#bfe8d2", speed = 20, opacity = 1, cx = 540, cy = 860 }: { t: number; a?: string; b?: string; speed?: number; opacity?: number; cx?: number; cy?: number }) {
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

export function PText({ x, y, children, size = 8, color = "#fbf0dc", font = FONT, align = "center", weight = 700, shadow = true, w = 160, rot = 0, opacity = 1 }: { x: number; y: number; children: React.ReactNode; size?: number; color?: string; font?: string; align?: "center" | "left" | "right"; weight?: number; shadow?: boolean; w?: number; rot?: number; opacity?: number }) {
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.1, color, opacity, textShadow: shadow ? "1px 1px 0 #1b1325" : undefined, transform: rot ? `rotate(${rot}deg)` : undefined, whiteSpace: "pre-wrap" }}>{children}</div>
  );
}

/** big poster type in video pixels: a fat drop shadow, an outline */
export function Poster({ text, x = 540, y, size = 120, color = "#f2c14e", font = DRIP, opacity = 1, rot = 0, scale = 1, w = 1040, stroke = "#1b1325", shadow = "#ff3d8b" }: { text: string; x?: number; y: number; size?: number; color?: string; font?: string; opacity?: number; rot?: number; scale?: number; w?: number; stroke?: string; shadow?: string }) {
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
@font-face { font-family: 'Pinyon Script'; src: url(${staticFile("fonts/PinyonScript.ttf")}); }
@font-face { font-family: 'Unifraktur'; src: url(${staticFile("fonts/Unifraktur.ttf")}); }
@font-face { font-family: 'Wet Paint'; src: url(${staticFile("fonts/WetPaint.ttf")}); }
`}</style>
  );
}

// ------------------------------------------------------------------ the programme (HUD): a photocopied zine page, taped up
const ITEMS = ["minihat", "jacket", "collar", "suit", "nose"];
export function Tape({ x, y, w = 110, rot = -20 }: { x: number; y: number; w?: number; rot?: number }) {
  return <div style={{ position: "absolute", left: x - w / 2, top: y - 16, width: w, height: 32, background: "rgba(200,202,212,0.88)", transform: `rotate(${rot}deg)`, boxShadow: "inset 0 0 0 2px rgba(120,124,140,0.5)", backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 6px, rgba(0,0,0,0) 6px 12px)" }} />;
}
export function Programme({ t, act, day, tuition, removed, hidden = 0, dark = false }: { t: number; act: string; day: string; tuition: number; removed: number; hidden?: number; dark?: boolean }) {
  const blink = Math.floor(t * 2) % 2 === 0;
  const paper = dark ? "#1e1a22" : "#fbf0dc";
  const ink = dark ? "#b6ff3d" : "#1b1325";
  const box: React.CSSProperties = { position: "relative", background: paper, border: "5px solid #1b1325", boxShadow: "10px 10px 0 rgba(27,19,37,0.85)", padding: "12px 22px", fontFamily: FONT, color: ink, fontWeight: 700, lineHeight: 1, backgroundImage: dark ? undefined : "radial-gradient(rgba(27,19,37,0.10) 1.5px, rgba(0,0,0,0) 1.6px)", backgroundSize: "9px 9px" };
  return (
    <div style={{ position: "absolute", left: 40, top: 236, width: 1000, opacity: 1 - hidden, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div style={{ ...box, transform: "rotate(-1.6deg)", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ fontSize: 40 }}>{day} · 9{blink ? ":" : " "}00</div>
        <div style={{ fontSize: 40, color: "#ff3d8b" }}>${Math.floor(tuition).toLocaleString("en-US")}</div>
        <Tape x={20} y={-6} w={90} rot={-35} />
      </div>
      <div style={{ ...box, transform: "rotate(1.3deg)", display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
        <div style={{ fontSize: 44, fontFamily: GOTH, fontWeight: 400, color: dark ? "#f2c14e" : "#8a1a4a" }}>{act}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {ITEMS.map((n, i) => {
            const gone = i < removed;
            return (
              <div key={n} style={{ position: "relative", width: 56, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <img src={staticFile(`px/${n}.png`)} style={{ height: 36, imageRendering: "pixelated", opacity: gone ? 0.3 : 1 }} />
                {gone && <div style={{ position: "absolute", left: 0, top: -4, width: 56, height: 52, fontFamily: DRIP, fontSize: 52, lineHeight: "52px", color: "#ff3d8b", textAlign: "center" }}>X</div>}
              </div>
            );
          })}
        </div>
        <Tape x={940} y={-6} w={90} rot={30} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ the lyric cartouche: a rococo frame cut out of a box, taped to the screen
const SPEAKER: Record<string, string> = {
  V1: "the troupe", PRE: "house rules", CH1: "everybody", V2: "Pip", CH2: "everybody", V3: "the troupe", BR: "the Marquise",
  CH3: "everybody", V4: "Pip", V5: "Pip", CH4: "everybody!", SPOKEN: "Pip",
};
const BULBS = ["#ff3d8b", "#b6ff3d", "#ffd23a", "#9fdbe0", "#ff7f6a", "#cdb6ec"];
export function Marquee({ t, top = 1140, hidden = 0, theme = "red", gilt = 1 }: { t: number; top?: number; hidden?: number; theme?: "red" | "dark" | "night" | "gold"; gilt?: number }) {
  let li = -1;
  for (let i = 0; i < LINES.length; i++) if (LINES[i].start - 0.12 <= t) li = i;
  if (li < 0) return null;
  const L = LINES[li];
  if (t > L.end + 0.05) return null;
  const pop = easeOut(ramp(t, L.start - 0.12, L.start + 0.04));
  const fade = 1 - ramp(t, L.end - 0.1, L.end + 0.05);
  const board = { red: "#3a0f24", dark: "#1e1a22", night: "#1c1f45", gold: "#4a2a10" }[theme];
  const accent = theme === "night" ? "#9fdbe0" : "#ff3d8b";
  const rim = gilt > 0.5 ? "#f2c14e" : "#c9a06a";
  const W = 1000, H = 250;
  const chase = beatIndex(t) % 3;
  const bulbs: React.ReactNode[] = [];
  const n = 17;
  for (let i = 0; i < n; i++) {
    const x = 30 + (i * (W - 60)) / (n - 1);
    const y = 18 + Math.sin((i / (n - 1)) * Math.PI) * 34;
    const on = i % 3 === chase;
    const col = BULBS[i % BULBS.length];
    bulbs.push(<div key={i} style={{ position: "absolute", left: x - 10, top: y - 2, width: 20, height: 28, borderRadius: "10px 10px 12px 12px", background: on ? col : "#4a4052", boxShadow: on ? `0 0 18px 6px ${col}88` : undefined, border: "3px solid #1b1325" }} />);
  }
  const done = t > L.sungEnd + 0.25;
  const wob = Math.sin(t * 3) * 0.4;
  return (
    <div style={{ position: "absolute", left: 40, top, width: W, height: H + 80, opacity: (1 - hidden) * fade, transform: `translateY(${Math.round((1 - pop) * 30)}px) scale(${0.96 + 0.04 * pop}) rotate(${wob}deg)` }}>
      <div style={{ position: "absolute", left: 0, top: 58, width: W, height: H, background: board, border: `12px solid ${rim}`, outline: "6px solid #1b1325", borderRadius: "140px 140px 140px 140px / 90px 90px 90px 90px", boxShadow: `inset 0 0 0 6px #1b1325, inset 0 0 0 12px ${gilt > 0.5 ? "#b8892a" : "#9c7644"}, 14px 14px 0 rgba(27,19,37,0.8)` }}>
        <div data-raea-role="caption" style={{ position: "absolute", left: 66, top: 44, width: W - 190, fontFamily: FONT, fontWeight: 700, fontSize: 62, lineHeight: 1.14, color: "#fbf0dc", fontVariantLigatures: "none" }}>
          {L.words.map((w, i) => {
            const on = t >= w.t - 0.06;
            const next = L.words[i + 1]?.t ?? L.sungEnd;
            const now = on && t < next && !done;
            const k = now ? easeOut(ramp(t, w.t - 0.06, w.t + 0.08)) : 1;
            return <span key={i} style={{ display: "inline-block", color: now ? accent : "#fbf0dc", opacity: on ? 1 : 0, transform: now ? `translateY(${-8 * (1 - k)}px) scale(${1 + 0.1 * (1 - k)}) rotate(${(i % 2 ? 1 : -1) * 3 * (1 - k)}deg)` : undefined, marginRight: i < L.words.length - 1 ? 16 : 0 }}>{w.w}</span>;
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 22, width: W, height: 70 }}>
        <svg width={W} height={70} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M 10 4 Q ${W / 2} 90 ${W - 10} 4`} stroke="#1b1325" strokeWidth={4} fill="none" /></svg>
        {bulbs}
      </div>
      <div style={{ position: "absolute", left: 60, top: 0, background: "#fbf0dc", color: "#8a1a4a", fontFamily: SCRIPT, fontSize: 54, lineHeight: "54px", padding: "4px 26px 4px", border: "4px solid #1b1325", transform: "rotate(-3deg)", boxShadow: "6px 6px 0 #1b1325" }}>{SPEAKER[L.section] ?? ""}</div>
      <Tape x={W - 30} y={290} w={120} rot={-38} />
      <Tape x={40} y={300} w={100} rot={30} />
    </div>
  );
}

// ------------------------------------------------------------------ ransom-note type: every word cut from a different magazine
const RN_FONTS = [DRIP, GOTH, POSTER, FONT, ARCADE, SCRIPT];
const RN_BG = ["#fbf0dc", "#ff3d8b", "#1e1a22", "#f2c14e", "#bfe8d2", "#cdb6ec", "#9fdbe0", "#ffd23a"];
const RN_FG = ["#1b1325", "#fbf0dc", "#b6ff3d", "#1b1325", "#8a1a4a", "#1b1325", "#1b1325", "#1b1325"];
export function Ransom({ text, x = 540, y, size = 76, scale = 1, opacity = 1, seed = 0, rot = 0, w = 960 }: { text: string; x?: number; y: number; size?: number; scale?: number; opacity?: number; seed?: number; rot?: number; w?: number }) {
  const r = (i: number, s: number) => { const v = Math.sin((i + seed * 31) * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 12px", opacity, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: "50% 0" }}>
      {text.split(" ").map((word, i) => {
        const k = Math.floor(r(i, 1) * RN_BG.length);
        const f = RN_FONTS[Math.floor(r(i, 2) * RN_FONTS.length)];
        const fs = f === ARCADE ? size * 0.62 : f === SCRIPT ? size * 1.15 : size;
        return <div key={i} style={{ background: RN_BG[k], color: RN_FG[k], fontFamily: f, fontSize: fs, lineHeight: 1.1, padding: "4px 14px", border: "4px solid #1b1325", transform: `rotate(${(r(i, 3) - 0.5) * 12}deg) translateY(${(r(i, 4) - 0.5) * 14}px)`, boxShadow: "6px 6px 0 #1b1325", fontWeight: f === FONT ? 700 : 400 }}>{word}</div>;
      })}
    </div>
  );
}

// ------------------------------------------------------------------ the gilt frame around everything; each lost layer tears a piece off it
export function GiltFrame({ t, k, opacity = 1 }: { t: number; k: number; opacity?: number }) {
  const s = 1 + 0.006 * pulse(t, 7, DOWNBEATS);
  return <img src={staticFile(`px/frame_${Math.max(0, Math.min(5, k))}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, imageRendering: "pixelated", opacity, transform: `scale(${s})`, transformOrigin: "50% 50%" }} />;
}

// photocopier grain: a page of specks, jumping every two frames
export function Grain({ t, amount = 0.5 }: { t: number; amount?: number }) {
  const f = Math.floor(t * 15);
  const dx = ((f * 37) % 13) * 6 - 36, dy = ((f * 53) % 11) * 6 - 30;
  return <img src={staticFile("px/grain.png")} style={{ position: "absolute", left: -60 + dx, top: -60 + dy, width: 1200, height: 2040, imageRendering: "pixelated", opacity: amount, mixBlendMode: "multiply" }} />;
}

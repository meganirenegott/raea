// v5: everything around the picture joins the party. The status bar bounces, warps and grows new gauges section by
// section; the lyric box changes its whole personality per section; cuts in the hot sections get wipes; old-web
// furniture (88x31 badges, under-construction signs, hit counters, marquees) leaks into the world.
import React from "react";
import {
  ACID, BLACK, BLOOD, CREAM, DOWNBEATS, E, INK, LILAC, LINES, Key, MINT, PEACH, PHOS, Product, RUBIK, RansomKey, S, TEAL, TERM, VAPOR,
  beatIndex, bounce, clamp, lineAt, outline, pulse, ramp, rnd, sinceBeat,
} from "./lib";

const BEAT = 60 / 136.83;
/** which part of the song: 0 room, 1 first chorus, 2 second verse, 3 second chorus, 4 the FAQ, 5 the bridge, 6 last chorus, 7 breakdown, 8 home */
export const eraOf = (i: number) => (i < 14 ? 0 : i < 28 ? 1 : i < 40 ? 2 : i < 48 ? 3 : i < 56 ? 4 : i < 64 ? 5 : i < 78 ? 6 : i < 84 ? 7 : 8);
const RAINBOW = [VAPOR, ACID, TEAL, PEACH, LILAC, MINT];

export type HudState = { win: 0 | 1; tabs: string; grass: number; o: number; legs: number; eyes: number; weird: number; hot: boolean; steps: number };

/** a number that scrambles for a moment after each beat */
function glitchNum(v: string, t: number, on: boolean) {
  if (!on || sinceBeat(t) > 0.09) return v;
  return v.split("").map((c, j) => (/[0-9]/.test(c) ? String(Math.floor(rnd(beatIndex(t) * 3 + j, 4) * 10)) : c)).join("");
}

export function Hud({ t, s }: { t: number; s: HudState }) {
  if (s.o <= 0.01) return null;
  const i = Math.max(0, lineAt(t));
  const era = eraOf(i);
  const b = s.hot ? bounce(t) : bounce(t) * 0.3;
  const db = s.hot ? pulse(t, 7, DOWNBEATS) : 0;
  const side = beatIndex(t, DOWNBEATS) % 2 ? 1 : -1;
  const wob = s.weird;
  const col = s.hot ? RAINBOW[beatIndex(t) % RAINBOW.length] : TEAL;
  const n = 8, on = Math.round(clamp(s.grass) * n);
  const seg = (txt: string, bg: string, fg: string, k: number) => (
    <span style={{ display: "inline-block", background: bg, color: fg, padding: "0 10px", transform: `translateY(${-bounce(t + k * 0.06) * 10 * (s.hot ? 1 : 0.3)}px) rotate(${Math.sin(t * 7 + k) * 3 * wob}deg)` }}>{txt}</span>
  );
  // row 1: the tmux bar itself, bouncing and leaning into the downbeats
  const row1 = (
    <div style={{ position: "absolute", left: 30, top: 236, width: 900, height: 62, background: "rgba(20,8,31,0.92)", border: `4px solid ${col}`, boxShadow: `${6 + db * 10}px ${6 + db * 10}px 0 ${s.hot ? RAINBOW[(beatIndex(t) + 2) % 6] : INK}`, display: "flex", alignItems: "center", gap: 8, fontFamily: TERM, fontSize: 46, whiteSpace: "nowrap", overflow: "hidden", transformOrigin: "480px 31px", transform: `translateY(${-b * 16}px) rotate(${side * db * 2.5 * (0.4 + wob)}deg) skewX(${Math.sin(t * Math.PI / BEAT) * 6 * wob}deg) scale(${1 + 0.04 * db}, ${1 - 0.05 * b * (s.hot ? 1 : 0)})` }}>
      {seg(s.win === 0 ? "[0:room*]" : "[0:room]", s.win === 0 ? VAPOR : "transparent", s.win === 0 ? INK : "#9a8fb0", 0)}
      {seg(s.win === 1 ? "[1:outside*]" : "[1:outside]", s.win === 1 ? ACID : "transparent", s.win === 1 ? INK : "#9a8fb0", 1)}
      <span style={{ color: CREAM }}>tabs:</span>
      <span style={{ display: "inline-block", color: s.tabs === "0" ? ACID : VAPOR, transform: `scale(${1 + 0.35 * pulse(t, 12) * (s.hot ? 1 : 0)})` }}>{glitchNum(s.tabs, t, s.hot)}</span>
      <span style={{ color: CREAM, marginLeft: 6 }}>grass:</span>
      {Array.from({ length: n }, (_, j) => (
        <span key={j} style={{ display: "inline-block", color: j < on ? RAINBOW[(j + Math.floor(t * 6)) % 6] : "#5a4a70", transform: `translateY(${j < on ? -Math.max(0, Math.sin(t * 10 - j * 0.7)) * 10 * (s.hot ? 1 : 0.3) : 0}px)` }}>{j < on ? "#" : "-"}</span>
      ))}
    </div>
  );
  // row 2 (from the first chorus): three gauges that change every bar, sliding in
  const bar = beatIndex(t, DOWNBEATS);
  const since = sinceBeat(t, DOWNBEATS);
  const gauges: [string, string][] = [
    ["steps", glitchNum(String(s.steps), t, s.hot)],
    ["vit.D", `${Math.min(100, Math.round(4 + s.weird * 96 + Math.sin(t) * 3))}%`],
    ["BPM", "136.83"],
    ["legs", String(2 + s.legs * 2)],
    ["eyes", String(1 + s.eyes)],
    ["sky", `${Math.round(clamp(s.weird * 1.4) * 100)}%`],
    ["mood", ["▁▂▃", "▃▅▂", "▅▇▅", "▇█▇", "▂▇█"][(beatIndex(t) + bar) % 5]],
    ["weird", `${Math.round(s.weird * 1000) / 10}%`],
    ["visitors", glitchNum(String(1 + bar * 37).padStart(6, "0"), t, true)],
    ["RAM", "grass"],
    ["uptime", `${Math.floor(Math.max(0, t - 37))}s`],
    ["birds", String(Math.max(0, Math.floor((t - 50) / 9)))],
  ];
  const row2 = era >= 1 && era !== 8 && (
    <div style={{ position: "absolute", left: 30, top: 312, width: 900, height: 50, display: "flex", gap: 10, fontFamily: TERM, fontSize: 40, whiteSpace: "nowrap" }}>
      {[0, 1, 2].map((k) => {
        const [name, val] = gauges[(bar * 3 + k) % gauges.length];
        const slide = (1 - clamp((since - k * 0.05) / 0.16)) * 500;
        const bg = RAINBOW[(bar + k * 2) % 6];
        return (
          <span key={k} style={{ display: "inline-block", padding: "0 12px", background: INK, border: `3px solid ${bg}`, color: CREAM, transform: `translateX(${slide}px) translateY(${-bounce(t + k * 0.1) * 14 * (s.hot ? 1 : 0.2)}px) rotate(${(k - 1) * 3 * Math.sin(t * 5 + k) * (0.3 + wob)}deg)` }}>
            <span style={{ color: bg }}>{name}:</span>{val}
          </span>
        );
      })}
    </div>
  );
  // row 3: an equaliser that pumps (second chorus on), then a marquee (last chorus on)
  const row3 = era >= 3 && era !== 4 && era !== 8 && (
    <div style={{ position: "absolute", left: 30, top: 370, width: 900, height: 40, overflow: "hidden", display: "flex", alignItems: "flex-end", gap: 4 }}>
      {era >= 6 ? (
        <div style={{ position: "absolute", left: 900 - ((t * 260) % 2400), top: -4, fontFamily: TERM, fontSize: 40, color: ACID, whiteSpace: "nowrap", textShadow: `3px 3px 0 ${INK}` }}>{"★ WELCOME 2 OUTSIDE ★ U R VISITOR #000001 ★ UNDER CONSTRUCTION ★ SIGN MY GUESTBOOK ★ BEST VIEWED WITH EYES ★"}</div>
      ) : (
        Array.from({ length: 36 }, (_, j) => <div key={j} style={{ width: 21, height: 6 + 34 * Math.abs(Math.sin(t * (6 + (j % 5)) + j)) * (0.4 + 0.6 * pulse(t, 6)), background: RAINBOW[j % 6], border: `2px solid ${INK}` }} />)
      )}
    </div>
  );
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: s.o }}>{row1}{row2}{row3}</div>;
}

// ------------------------------------------------------------------ the lyric box, with a personality per section
const PROMPT = ["~/room $", "~/outside $", "localhost says:", "~/outside $", "man outside", "~/grass $", "~/outside/!!! $", "[ boot ]", "~/ $"];
export function Karaoke({ t, keys, hide = false, weird = 0, hot = false }: { t: number; keys: Key[]; hide?: boolean; weird?: number; hot?: boolean }) {
  if (hide) return null;
  const i = lineAt(t);
  if (i < 0 || t > E(i) + 0.1) return null;
  const L = LINES[i];
  const era = eraOf(i);
  const k = keys[i] ?? { w: "", v: "-" };
  const out = 1 - ramp(t, L.end - 0.04, L.end + 0.08);
  const enter = ramp(t, L.start - 0.12, L.start + 0.1);
  if (out <= 0) return null;
  const len = L.text.length;
  const size = len > 34 ? 64 : len > 24 ? 74 : 86;
  const toks = L.text.split(" ");
  const b = hot ? bounce(t) : 0;
  const db = hot ? pulse(t, 7, DOWNBEATS) : 0;
  const side = beatIndex(t, DOWNBEATS) % 2 ? 1 : -1;
  const wildness = [0.1, 0.6, 0.4, 0.9, 0.15, 0.25, 1.2, 0.7, 0.05][era];
  const border = era === 3 || era === 6 ? RAINBOW[beatIndex(t) % 6] : era === 7 ? PHOS : era === 2 ? LILAC : era === 1 ? TEAL : "transparent";
  const bgBox = era === 2 ? CREAM : era === 7 ? "rgba(2,12,4,0.9)" : "rgba(20,8,31,0.82)";
  const ink = era === 2 ? INK : CREAM;
  const float = era === 5 ? Math.sin(t * 1.6) * 14 : 0;
  // the box flies in from a different side each line in the hot sections
  const fromX = hot ? (1 - easeOut(enter)) * (i % 2 ? 1100 : -1100) : 0;
  const boxT = `translateX(${fromX}px) translateY(${-b * 22 * wildness + float}px) rotate(${side * db * 3 * wildness + (era === 6 ? Math.sin(t * 5) * 2 : 0)}deg) skewX(${era === 6 ? Math.sin(t * Math.PI / BEAT) * 4 * weird : 0}deg) scale(${1 + 0.05 * db * wildness}, ${1 - 0.06 * b * wildness})`;
  const curK = L.words.findIndex((w, j) => t >= w.t && t < (j + 1 < L.words.length ? L.words[j + 1].t : L.sungEnd));
  return (
    <>
      {k.v === "r" && <RansomKey t={t} i={i} k={k} jump={hot ? 0.3 + weird * 0.9 : 0} />}
      {k.v === "p" && <Product t={t} i={i} k={k} />}
      <div style={{ position: "absolute", left: 40, top: 1318, width: 900, opacity: out, transformOrigin: "450px 90px", transform: boxT }}>
        <div style={{ position: "relative", background: bgBox, border: border === "transparent" ? "none" : `5px solid ${border}`, boxShadow: era === 6 ? `-8px 0 0 ${VAPOR}, 8px 0 0 ${TEAL}, 14px 14px 0 ${INK}` : era >= 1 ? `12px 12px 0 ${INK}` : undefined, padding: era === 2 ? "56px 18px 14px" : "14px 18px", fontFamily: TERM, fontSize: size, lineHeight: 1.0, color: ink, textAlign: "left" }}>
          {era === 2 && (
            <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 44, background: LILAC, borderBottom: `4px solid ${INK}`, display: "flex", alignItems: "center", gap: 10, paddingLeft: 12 }}>
              {[BLOOD, "#ffe14d", MINT].map((c, j) => <span key={j} style={{ width: 22, height: 22, borderRadius: 11, background: c, border: `3px solid ${INK}`, display: "inline-block" }} />)}
              <span style={{ fontFamily: TERM, fontSize: 40, color: INK }}>localhost says:</span>
            </div>
          )}
          {era !== 2 && <span style={{ color: era === 7 ? PHOS : TEAL, fontSize: size * 0.66 }}>{PROMPT[era] + " "}</span>}
          {toks.map((w, j) => {
            const wt = L.words[Math.min(j, L.words.length - 1)]?.t ?? L.start;
            const sung = t >= wt;
            const cur = j === curK;
            const u = t - wt;
            const popS = cur ? 1 + (0.1 + 0.16 * Math.min(1, wildness)) * Math.exp(-u * 8) : 1;
            const hop = cur ? Math.sin(clamp(u / 0.22) * Math.PI) * (12 + 30 * wildness) : 0;
            const wave = era === 5 ? Math.sin(t * 3 + j) * 8 : 0;
            const rot = era === 6 ? (rnd(j, i) - 0.5) * 14 + Math.sin(t * 8 + j) * 4 : cur ? Math.sin(u * 30) * 4 * wildness : 0;
            const wordCol = era === 6 && sung ? RAINBOW[(j + i) % 6] : era === 3 && sung ? RAINBOW[j % 6] : ink;
            return (
              <span key={j} style={{ display: "inline-block", marginRight: size * 0.22, padding: "0 6px", transform: `translateY(${-hop + wave}px) rotate(${rot}deg) scale(${popS})`, background: cur ? (era === 2 ? VAPOR : era === 7 ? PHOS : RAINBOW[(beatIndex(t) + j) % 6]) : "transparent", color: cur ? INK : sung ? wordCol : era === 2 ? "rgba(20,8,31,0.4)" : "rgba(255,246,224,0.42)", textShadow: cur || era === 2 ? undefined : `4px 4px 0 ${INK}` }}>
                {w}
              </span>
            );
          })}
          {/* the bouncing ball (choruses): a round bird hopping word to word */}
          {(era === 1 || era === 3 || era === 6) && curK >= 0 && (
            <div style={{ position: "absolute", left: 30 + (curK / Math.max(1, toks.length - 1)) * 760, top: -54 - Math.abs(Math.sin(((t - L.words[curK].t) / 0.3) * Math.PI)) * 50, width: 52, height: 52, borderRadius: 26, background: PEACH, border: `5px solid ${INK}` }}>
              <div style={{ position: "absolute", left: 10, top: 14, width: 9, height: 9, borderRadius: 5, background: INK }} />
              <div style={{ position: "absolute", left: 26, top: 14, width: 9, height: 9, borderRadius: 5, background: INK }} />
              <div style={{ position: "absolute", left: 17, top: 24, width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderTop: "9px solid #ff9a1f" }} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

// ------------------------------------------------------------------ wipes at the cuts
/** a 0.3 s wipe centred on the cut into line i, in one of six patterns */
export function Wipe({ t, on }: { t: number; on: boolean }) {
  if (!on) return null;
  const i = lineAt(t + 0.2);
  if (i < 1) return null;
  const cutAt = S(i) - 0.12;
  const p = (t - (cutAt - 0.13)) / 0.3;
  if (p <= 0 || p >= 1) return null;
  const cov = Math.sin(p * Math.PI);
  const kind = i % 6;
  const c1 = RAINBOW[i % 6], c2 = RAINBOW[(i + 3) % 6];
  const L = { position: "absolute" as const, left: 0, top: 0, width: 1080, height: 1920 };
  if (kind === 0) return <div style={{ ...L, background: `repeating-linear-gradient(${30 + i * 20}deg, ${c1} 0 ${cov * 70}px, transparent ${cov * 70}px 70px, ${c2} 70px ${70 + cov * 70}px, transparent ${70 + cov * 70}px 140px)` }} />;
  if (kind === 1) return <div style={{ ...L, background: `radial-gradient(circle at 50% 45%, transparent ${(1 - cov) * 1300}px, ${INK} ${(1 - cov) * 1300 + 1}px, ${INK} ${(1 - cov) * 1300 + 30}px, ${c1} ${(1 - cov) * 1300 + 31}px)` }} />;
  if (kind === 2) {
    const cells: React.ReactNode[] = [];
    for (let y = 0; y < 12; y++) for (let x = 0; x < 7; x++) {
      const d = clamp(cov * 1.6 - rnd(x * 13 + y, i) * 0.6);
      cells.push(<div key={x + "-" + y} style={{ position: "absolute", left: x * 160 + 80 - 85 * d, top: y * 160 + 80 - 85 * d, width: 170 * d, height: 170 * d, background: (x + y) % 2 ? c1 : c2, transform: `rotate(${d * 90}deg)` }} />);
    }
    return <div style={L}>{cells}</div>;
  }
  if (kind === 3) return <div style={{ ...L, background: `repeating-linear-gradient(0deg, ${c1} 0 ${cov * 96}px, transparent ${cov * 96}px 96px)` }} />;
  if (kind === 4) {
    // a giant CRT face sweeps across
    const x = -1200 + p * 3400;
    return (
      <div style={{ position: "absolute", left: x - 700, top: 260, width: 1400, height: 1300, background: "#d9d2c0", border: `16px solid ${INK}`, borderRadius: 120 }}>
        <div style={{ position: "absolute", left: 120, top: 120, width: 1130, height: 1030, background: "#06140c", borderRadius: 90, border: `12px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TERM, fontSize: 380, color: PHOS }}>(^o^)</div>
      </div>
    );
  }
  // stars burst (old-web sparkle)
  return (
    <div style={L}>
      {Array.from({ length: 22 }, (_, j) => { const r = 120 + cov * 420 * (0.6 + rnd(j, i)); return <div key={j} style={{ position: "absolute", left: rnd(j, i + 1) * 1080 - r / 2, top: 250 + rnd(j, i + 2) * 1300 - r / 2, width: r, height: r, background: RAINBOW[j % 6], clipPath: "polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)", transform: `rotate(${t * 300 + j * 20}deg)` }} />; })}
    </div>
  );
}

// ------------------------------------------------------------------ old-web furniture
const BADGES: [string, string, string][] = [["MADE WITH", "NOTEPAD", ACID], ["BEST VIEWED", "OUTSIDE", TEAL], ["VALID", "GRASS 4.0", VAPOR], ["POWERED BY", "MOSS", MINT], ["NO TABS", "ZONE", PEACH], ["I ♥", "DOGS", LILAC], ["GET", "SUNLIGHT", "#ffe14d"], ["ROCK", "CERTIFIED", CREAM]];
/** an 88x31 web button, drawn three times bigger */
export function Badge({ x, y, k, t, s = 1, rot = 0 }: { x: number; y: number; k: number; t: number; s?: number; rot?: number }) {
  const [a, bb, c] = BADGES[k % BADGES.length];
  return (
    <div style={{ position: "absolute", left: x - 132, top: y - 46, width: 264, height: 93, transform: `rotate(${rot}deg) scale(${s})`, border: `5px solid ${INK}`, background: `linear-gradient(180deg, ${c}, ${INK})`, display: "flex", boxShadow: `6px 6px 0 ${INK}` }}>
      <div style={{ width: 70, background: INK, color: c, fontFamily: TERM, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>{["@", "☺", "★", "▲", "♥", "✿"][k % 6]}</div>
      <div style={{ flex: 1, fontFamily: TERM, fontSize: 40, lineHeight: 0.92, color: Math.floor(t * 3 + k) % 2 ? CREAM : INK, padding: "2px 6px", textShadow: Math.floor(t * 3 + k) % 2 ? `2px 2px 0 ${INK}` : undefined }}>{a}<br />{bb}</div>
    </div>
  );
}
/** the under-construction barrier */
export function Construction({ x, y, s = 1, t, rot = 0 }: { x: number; y: number; s?: number; t: number; rot?: number }) {
  return (
    <div style={{ position: "absolute", left: x - 260, top: y - 150, width: 520, height: 300, transform: `rotate(${rot + Math.sin(t * 6) * 3}deg) scale(${s})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 520, height: 120, border: `6px solid ${INK}`, background: `repeating-linear-gradient(45deg, #ffe14d 0 40px, ${INK} 40px 80px)`, backgroundPosition: `${t * 120}px 0` }} />
      <div style={{ position: "absolute", left: 30, top: 128, width: 460, height: 70, background: "#ffe14d", border: `6px solid ${INK}`, fontFamily: BLACK, fontSize: 40, color: INK, textAlign: "center", lineHeight: "60px" }}>UNDER CONSTRUCTION</div>
      {[60, 440].map((lx, j) => <div key={j} style={{ position: "absolute", left: lx, top: 200, width: 20, height: 100, background: INK }} />)}
      <div style={{ position: "absolute", left: 470, top: -40, width: 46, height: 46, borderRadius: 23, background: Math.floor(t * 4) % 2 ? BLOOD : "#ffb02e", border: `5px solid ${INK}`, boxShadow: Math.floor(t * 4) % 2 ? `0 0 30px 10px ${BLOOD}` : undefined }} />
    </div>
  );
}
/** a spinning "www" globe gif */
export function Globe({ x, y, r = 60, t }: { x: number; y: number; r?: number; t: number }) {
  const sh = ((t * 2) % 1) * r * 2;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, overflow: "hidden", border: `5px solid ${INK}`, background: TEAL }}>
      {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: -r * 2 + sh + k * r * 2, top: 0, width: r * 2, height: r * 2, background: `radial-gradient(ellipse at 30% 40%, ${ACID} 0 18%, transparent 19%), radial-gradient(ellipse at 70% 65%, ${ACID} 0 22%, transparent 23%), radial-gradient(ellipse at 55% 20%, ${MINT} 0 10%, transparent 11%)` }} />)}
      <div style={{ position: "absolute", left: 0, top: r * 0.7, width: r * 2, textAlign: "center", fontFamily: RUBIK, fontSize: r * 0.6, color: INK, textShadow: outline(CREAM, 3, 8) }}>www</div>
    </div>
  );
}
export { S };

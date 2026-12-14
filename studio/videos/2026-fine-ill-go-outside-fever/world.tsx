// The places, each a stack of layers: the Den (a room inside its own monitor), OUTSIDE SUPPLY CO. (a supermarket
// whose ceiling is sky, aisles rushing past), the Relativity stairs, the vaporwave plaza, the door tunnel.
import React from "react";
import { staticFile } from "raea";
import {
  ACID, BLOOD, CREAM, Cam, DitherSky, INK, LILAC, Layer, MINT, MeltFloor, NIGHT, PEACH, Svg, TEAL, TERM, VAPOR, boil, rnd,
} from "./lib";
import { Bust, Can, FractalTree, Palm } from "./cast";

export const FEET = 1100;

// ------------------------------------------------------------------ the Den: terminal walls, cables, the monitor that shows the room
const CODE = [
  "while (true) { scroll(); }", "if (outside) throw new Error('no');", "$ tail -f ~/.feed", "for tab in tabs: keep(tab)",
  "// TODO: go outside (2019)", "sudo apt-get install motivation", "E: Unable to locate package motivation", "git commit -m 'one more'",
  "> tabs.length  // 847", "ping outside.local ... timeout", "while sun.down(): stay()", "404: sunlight not found",
];
function CodeWall({ t, o = 0.32, speed = 40, col = TEAL }: { t: number; o?: number; speed?: number; col?: string }) {
  const lh = 46;
  const off = (t * speed) % lh;
  return (
    <div style={{ position: "absolute", left: 20, top: 0, width: 1060, height: 1920, overflow: "hidden", opacity: o }}>
      {Array.from({ length: 44 }, (_, i) => {
        const k = i + Math.floor((t * speed) / lh);
        return <div key={i} style={{ position: "absolute", left: (k * 37) % 200, top: i * lh - off, fontFamily: TERM, fontSize: 40, color: k % 5 === 0 ? VAPOR : col, whiteSpace: "nowrap" }}>{CODE[k % CODE.length]}</div>;
      })}
    </div>
  );
}

function Cables({ t }: { t: number }) {
  return (
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
      {[0, 1, 2, 3, 4].map((i) => {
        const x0 = 80 + i * 220, sag = 300 + i * 60 + Math.sin(t * 1.2 + i) * 30;
        return <path key={i} d={`M${x0},0 Q${x0 + 120 + boil(t, i, 6)},${sag} ${x0 + 240},${80 + i * 40}`} fill="none" stroke={["#0a0414", VAPOR, TEAL, "#0a0414", ACID][i]} strokeWidth={14 - i} opacity={0.9} />;
      })}
    </svg>
  );
}

/** the den: a room, its monitor showing the room again (three levels deep) */
export function Den({ t, depth = 3, glow = 1, grey = false, rain = true }: { t: number; depth?: number; glow?: number; grey?: boolean; rain?: boolean }) {
  return (
    <Layer style={{ background: grey ? "linear-gradient(180deg,#1b1626,#0e0b16)" : `linear-gradient(180deg, ${NIGHT}, #2a0f3d 60%, #3b1450)`, overflow: "hidden" }}>
      <CodeWall t={t} o={grey ? 0.18 : 0.3} />
      {/* window with dithered rain */}
      <div style={{ position: "absolute", left: 690, top: 420, width: 320, height: 420, border: `12px solid ${INK}`, overflow: "hidden", background: "#0b0d2a" }}>
        {rain && Array.from({ length: 22 }, (_, i) => <div key={i} style={{ position: "absolute", left: rnd(i, 4) * 300, top: ((rnd(i, 5) * 420 + t * 700) % 460) - 40, width: 4, height: 34, background: "rgba(170,200,255,0.6)" }} />)}
        <div style={{ position: "absolute", left: 142, top: 0, width: 12, height: 420, background: INK }} />
      </div>
      <Cables t={t} />
      {/* floor: dark melting checker */}
      <div style={{ position: "absolute", left: 0, top: 1060, width: 1080, height: 860, background: "#120820" }} />
      <div style={{ position: "absolute", left: 0, top: 1060, width: 1080, height: 860, opacity: 0.35 }}><MeltFloor t={t * 0.3} y={0} h={860} /></div>
      {/* the desk and monitor, its screen showing the room again */}
      {depth > 0 && <Monitorframe t={t} depth={depth} glow={glow} />}
    </Layer>
  );
}
function Monitorframe({ t, depth, glow }: { t: number; depth: number; glow: number }) {
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: 980, width: 560, height: 40, background: "#3a2a4a", border: `6px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 90, top: 640, width: 460, height: 340, background: "#d9d2c0", border: `8px solid ${INK}`, borderRadius: 26 }}>
        <div style={{ position: "absolute", left: 26, top: 22, width: 392, height: 276, background: "#000", overflow: "hidden", borderRadius: 14 }}>
          {depth > 1 ? (
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${392 / 1080})`, transformOrigin: "0 0" }}>
              <Den t={t + 0.4} depth={depth - 1} glow={glow} rain={false} />
            </div>
          ) : (
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${TEAL}, ${VAPOR})` }} />
          )}
        </div>
      </div>
      {glow > 0 && <div style={{ position: "absolute", left: -260, top: 300, width: 1100, height: 1100, background: `radial-gradient(circle at 40% 45%, rgba(0,240,255,${0.28 * glow}), rgba(0,240,255,0) 60%)` }} />}
    </>
  );
}

// ------------------------------------------------------------------ OUTSIDE SUPPLY CO.: aisles under the sky, rushing past
const PRODUCTS: [string, string][] = [["AIR", TEAL], ["SUN", "#ffe14d"], ["RAIN", LILAC], ["WIND", MINT], ["MOSS", ACID], ["DOG", PEACH], ["SKY", "#5fd0ff"], ["ROCK", "#b3abc7"]];
export function Aisle({ t, speed = 1, sky = 1, o = 1, signs = true }: { t: number; speed?: number; sky?: number; o?: number; signs?: boolean }) {
  const vx = 540, vy = 820;
  const units: React.ReactNode[] = [];
  const N = 7;
  const ph = (t * 0.55 * speed) % 1;
  for (let k = N - 1; k >= 0; k--) {
    const z = k + 1 - ph;                      // depth: 1 (near) .. N (far)
    const sc = 1 / z;
    const near = 1 / Math.max(0.35, z - 1);
    for (const side of [-1, 1]) {
      const xIn = vx + side * 520 * sc, xOut = vx + side * 520 * near;
      const top = vy - 620 * sc, bot = vy + 560 * sc, topN = vy - 620 * near, botN = vy + 560 * near;
      const pts = `${xIn},${top} ${xOut},${topN} ${xOut},${botN} ${xIn},${bot}`;
      const idx = Math.floor(t * 0.55 * speed) + k;
      units.push(<polygon key={`${k}${side}`} points={pts} fill={side < 0 ? "#2b1f45" : "#33234f"} stroke={INK} strokeWidth={4} />);
      for (let r = 0; r < 4; r++) {
        const fy = (yy: number, n: number) => vy + (yy) * n;
        const yS = -620 + (r + 1) * 236;
        units.push(<polygon key={`s${k}${side}${r}`} points={`${xIn},${fy(yS, sc)} ${xOut},${fy(yS, near)} ${xOut},${fy(yS + 18, near)} ${xIn},${fy(yS + 18, sc)}`} fill={CREAM} stroke={INK} strokeWidth={3} />);
        const [lbl, col] = PRODUCTS[(idx * 3 + r + (side > 0 ? 4 : 0)) % PRODUCTS.length];
        const cx = (xIn + xOut) / 2, cy = (fy(yS - 90, sc) + fy(yS - 90, near)) / 2, cs = (sc + near) / 2;
        if (cs < 2.2) units.push(<Can key={`c${k}${side}${r}`} x={cx} y={cy} s={cs * 0.75} label={lbl} col={col} />);
      }
    }
    if (signs && k % 2 === 0) {
      const sy = vy - 560 * (1 / z), sw = 760 / z;
      const idx = Math.floor(t * 0.55 * speed) + k;
      const names = ["AISLE 7 · WEATHER", "AISLE ∞ · DOGS (ASSORTED)", "AISLE 3 · ROCKS, PLAIN", "AISLE 0 · FRESH AIR", "AISLE -1 · THE SKY"];
      units.push(
        <div key={`g${k}`} style={{ position: "absolute", left: vx - sw / 2, top: sy - 120 / z, width: sw, height: 110 / z, background: ACID, border: `${Math.max(2, 6 / z)}px solid ${INK}`, fontFamily: "'Archivo Black'", fontSize: Math.max(10, 50 / z), color: INK, textAlign: "center", lineHeight: `${100 / z}px`, whiteSpace: "nowrap", overflow: "hidden" }}>{names[idx % names.length]}</div>,
      );
    }
  }
  return (
    <Layer style={{ overflow: "hidden", opacity: o }}>
      <DitherSky t={t} o={sky} />
      {sky < 1 && <Layer style={{ background: "#e8e4f0", opacity: 1 - sky }} />}
      <MeltFloor t={t} y={vy} h={1920 - vy} />
      {units}
    </Layer>
  );
}

// ------------------------------------------------------------------ Relativity: staircases in every direction
export function Stair({ x, y, s = 1, rot = 0, steps = 7, col = CREAM, side = LILAC, t, walker }: { x: number; y: number; s?: number; rot?: number; steps?: number; col?: string; side?: string; t: number; walker?: number }) {
  const sw = 90, sh = 56;
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < steps; i++) {
    const bx = i * sw * 0.86 - steps * sw * 0.43, by = -i * sh;
    blocks.push(<path key={"t" + i} d={`M${bx},${by} l${sw * 0.86},0 l${sw * 0.5},${-sh * 0.6} l${-sw * 0.86},0Z`} fill={col} stroke={INK} strokeWidth={4} />);
    blocks.push(<path key={"f" + i} d={`M${bx},${by} l${sw * 0.86},0 l0,${sh} l${-sw * 0.86},0Z`} fill={side} stroke={INK} strokeWidth={4} />);
  }
  let fig = null;
  if (walker !== undefined) {
    const p = ((t * 0.5 + walker) % 1) * steps;
    const i = Math.floor(p);
    const fx = i * sw * 0.86 - steps * sw * 0.43 + sw * 0.45, fy = -i * sh - sh * 0.3 - Math.abs(Math.sin(p * Math.PI)) * 10;
    fig = (
      <g transform={`translate(${fx},${fy})`}>
        <rect x={-12} y={-70} width={24} height={44} fill={INK} />
        <rect x={-22} y={-104} width={44} height={36} rx={6} fill="#d9d2c0" stroke={INK} strokeWidth={4} />
        <rect x={-14} y={-98} width={28} height={22} fill={TEAL} />
        <line x1={-6} y1={-26} x2={-10 + Math.sin(p * 6) * 8} y2={0} stroke={INK} strokeWidth={6} />
        <line x1={6} y1={-26} x2={10 - Math.sin(p * 6) * 8} y2={0} stroke={INK} strokeWidth={6} />
      </g>
    );
  }
  return <Svg x={x} y={y} w={steps * sw + 200} h={steps * sh + 260} scale={s} rot={rot}>{blocks}{fig}</Svg>;
}
export function Relativity({ t, o = 1, warm = false }: { t: number; o?: number; warm?: boolean }) {
  const r = t * 4;
  return (
    <Layer style={{ background: warm ? `linear-gradient(180deg, ${PEACH}, ${VAPOR})` : `linear-gradient(180deg, #2a1050, ${VAPOR} 70%, ${PEACH})`, overflow: "hidden", opacity: o }}>
      <Layer style={{ opacity: 0.25, backgroundImage: `url(${staticFile("px/blocks.png")})` }} />
      <Cam rot={r} cx={540} cy={820}>
        <Stair x={540} y={820} s={1.2} t={t} walker={0} />
        <Stair x={300} y={520} s={0.9} rot={90} t={t} walker={0.3} col={ACID} side={TEAL} />
        <Stair x={780} y={1120} s={0.9} rot={-90} t={t} walker={0.6} col={VAPOR} side={LILAC} />
        <Stair x={540} y={420} s={0.8} rot={180} t={t} walker={0.15} col={MINT} side={PEACH} />
        <Stair x={260} y={1180} s={0.7} rot={45} t={t} walker={0.8} />
        <Stair x={840} y={480} s={0.7} rot={-135} t={t} walker={0.45} col={TEAL} side={VAPOR} />
      </Cam>
    </Layer>
  );
}

// ------------------------------------------------------------------ the vaporwave plaza (parallax: sky, sun, columns, busts, palms, floor)
export function Plaza({ t, scroll = 0, sun = 1, busts = true, palms = true, trees = false, o = 1 }: { t: number; scroll?: number; sun?: number; busts?: boolean; palms?: boolean; trees?: boolean; o?: number }) {
  const hor = 900;
  const par = (k: number, span: number, depth: number) => ((k * span - scroll * depth) % (span * 5) + span * 5) % (span * 5) - span;
  return (
    <Layer style={{ overflow: "hidden", opacity: o }}>
      <DitherSky t={t} h={hor + 40} />
      {sun > 0 && (
        <div style={{ position: "absolute", left: 300, top: hor - 440, width: 480, height: 480, borderRadius: 240, background: `linear-gradient(180deg, #ffe14d, ${VAPOR})`, overflow: "hidden", opacity: sun }}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} style={{ position: "absolute", left: 0, top: 230 + i * 36 + ((t * 24) % 36), width: 480, height: 6 + i * 3, background: "#2a1050" }} />)}
        </div>
      )}
      {/* far columns */}
      {[0, 1, 2, 3, 4].map((k) => {
        const x = par(k, 280, 0.25);
        return <div key={"c" + k} style={{ position: "absolute", left: x, top: hor - 420, width: 70, height: 420, backgroundImage: `url(${staticFile("px/marble.png")})`, backgroundSize: "180px 320px", border: `5px solid ${INK}`, boxShadow: `inset -14px 0 0 rgba(20,8,31,0.25)` }}><div style={{ position: "absolute", left: -20, top: -30, width: 100, height: 30, background: CREAM, border: `5px solid ${INK}` }} /></div>;
      })}
      <MeltFloor t={t} y={hor} h={1920 - hor} />
      {palms && [0, 1, 2, 3, 4].map((k) => <Palm key={"p" + k} x={par(k, 300, 0.6) + 80} y={hor + 60} s={0.8} t={t + k} />)}
      {trees && [0, 1, 2, 3].map((k) => <FractalTree key={"f" + k} x={par(k, 360, 0.6) + 100} y={hor + 80} s={0.6} t={t + k} depth={6} hue={k} />)}
      {busts && [0, 1, 2].map((k) => <Bust key={"b" + k} x={par(k, 480, 1.0) + 120} y={hor + 330} s={0.6} t={t + k} id={`p${k}`} shades={k === 1} legs />)}
    </Layer>
  );
}

// ------------------------------------------------------------------ doors inside doors (an endless zoom)
export function DoorTunnel({ t, speed = 1, o = 1 }: { t: number; speed?: number; o?: number }) {
  const z = Math.pow(2.2, (t * 0.7 * speed) % 1);
  const cols = [VAPOR, TEAL, ACID, LILAC, PEACH, MINT];
  const base = Math.floor(t * 0.7 * speed);
  return (
    <Layer style={{ background: INK, overflow: "hidden", opacity: o }}>
      {Array.from({ length: 7 }, (_, k) => {
        const sc = z * Math.pow(1 / 2.2, k - 1);
        const w = 640 * sc, h = 1000 * sc;
        return <div key={k} style={{ position: "absolute", left: 540 - w / 2, top: 880 - h / 2, width: w, height: h, background: cols[(k + base) % cols.length], border: `${Math.max(2, 14 * sc)}px solid ${INK}`, boxShadow: `inset 0 0 0 ${Math.max(1, 18 * sc)}px ${CREAM}` }} />;
      })}
      <div style={{ position: "absolute", left: 500, top: 840, width: 80, height: 80, borderRadius: 40, background: "#fff", boxShadow: "0 0 80px 40px #fff" }} />
    </Layer>
  );
}

/** a field of grass as a texture of strokes, swaying */
export function Grass({ t, y = 1060, h = 860, col = "#1fd68a", o = 1 }: { t: number; y?: number; h?: number; col?: string; o?: number }) {
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: h, opacity: o, overflow: "hidden", background: `linear-gradient(180deg, ${col}, #0a6b4a)` }}>
      <svg width={1080} height={200} style={{ position: "absolute", left: 0, top: -40 }}>
        {Array.from({ length: 60 }, (_, i) => { const x = i * 18 + rnd(i, 2) * 10; const sw = Math.sin(t * 2 + i * 0.4) * 12; return <path key={i} d={`M${x},200 Q${x + sw * 0.5},120 ${x + sw},${60 + rnd(i, 3) * 40}`} stroke={i % 3 ? "#0a6b4a" : ACID} strokeWidth={6} fill="none" />; })}
      </svg>
    </div>
  );
}

export { BLOOD, CREAM };

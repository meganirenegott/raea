// Props and places, in the same bioluminescent line work: translucent fills, glowing outlines, Art Nouveau curves.
// Every function draws into an <Svg> centred at (x, y); sizes in video pixels.
import React from "react";
import { CORAL, CREAM, DISPLAY, FANCY, GOLD, SERIF, clamp, easeOut, ramp, rnd, smooth } from "./lib";
import { Svg, curve } from "./creatures";

type Pt = [number, number];
const f1 = (n: number) => n.toFixed(1);
const ln = (pts: Pt[]) => "M " + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L ");
const T = (x: number, y: number, s: string, size: number, color: string, font = DISPLAY, anchor = "middle", extra: Record<string, unknown> = {}) => (
  <text x={x} y={y} fontFamily={font} fontSize={size} fill={color} textAnchor={anchor as "middle"} {...extra}>{s}</text>
);

// ------------------------------------------------------------------ the ballroom: whale-rib arches, lanterns, the mosaic dance floor
export function Ballroom({ t, lit = 1, o = 1, floorY = 1140, lanterns = 9, lanternsOn = 9, color = "#ffe0b0", sway = 1 }: { t: number; lit?: number; o?: number; floorY?: number; lanterns?: number; lanternsOn?: number; color?: string; sway?: number }) {
  const els: React.ReactNode[] = [];
  // ribs: three pairs, nested, meeting in pointed arches
  for (let k = 0; k < 3; k++) {
    const inset = k * 120, top = 360 + k * 110 - 960, base = floorY - 960;
    for (const side of [-1, 1]) {
      const bx = side * (520 - inset), tx = side * 16;
      const pts: Pt[] = [];
      for (let i = 0; i <= 14; i++) {
        const q = i / 14;
        const x = bx + (tx - bx) * Math.pow(q, 1.7) + side * Math.sin(q * Math.PI) * 60 + Math.sin(t * 0.4 + k + q * 3) * 6 * sway;
        const y = base - (base - top) * Math.sin(q * Math.PI / 2);
        pts.push([x, y]);
      }
      els.push(<path key={`r${k}${side}`} d={curve(pts)} stroke={color} strokeWidth={9 - k * 2} fill="none" opacity={0.85 - k * 0.15} strokeLinecap="round" />);
      els.push(<path key={`ri${k}${side}`} d={curve(pts.map(([x, y]) => [x - side * 14, y + 6] as Pt))} stroke={color} strokeWidth={2} fill="none" opacity={0.5} />);
      // vertebra knots
      pts.forEach(([x, y], i) => { if (i % 3 === 1) els.push(<circle key={`v${k}${side}${i}`} cx={f1(x)} cy={f1(y)} r={7 - k} fill={color} opacity={0.8} />); });
    }
  }
  // the mosaic floor (an ellipse in perspective, a radial Haeckel pattern)
  const fy = floorY - 960 + 0;
  const fl: React.ReactNode[] = [];
  for (let r = 1; r <= 4; r++) fl.push(<ellipse key={`fr${r}`} cx={0} cy={fy} rx={r * 120} ry={r * 26} stroke={color} strokeWidth={2} fill="none" opacity={0.55} />);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + t * 0.05;
    fl.push(<line key={`fs${i}`} x1={f1(Math.cos(a) * 120)} y1={f1(fy + Math.sin(a) * 26)} x2={f1(Math.cos(a) * 480)} y2={f1(fy + Math.sin(a) * 104)} stroke={color} strokeWidth={1.4} opacity={0.4} />);
  }
  const lights: React.ReactNode[] = [];
  return (
    <Svg x={540} y={960} w={1080} h={1920} o={o} glow={`rgba(255,220,170,${0.6 * lit})`}>
      <ellipse cx={0} cy={fy} rx={500} ry={110} fill={`rgba(255,210,160,${0.06 + 0.05 * lit})`} />
      {fl}
      {els}
      {lights}
    </Svg>
  );
}

/** a hanging lantern-jelly on a cord; lit 0..1 */
export function Lantern({ x, y, cord = 120, s = 60, t, lit = 1, seed = 1, color = "255,206,120" }: { x: number; y: number; cord?: number; s?: number; t: number; lit?: number; seed?: number; color?: string }) {
  const sw = Math.sin(t * 0.8 + seed) * 6;
  const by = y + cord;
  const ox = sw;
  const els = [
    <path key="c" d={`M 0 ${-cord} Q ${f1(ox * 0.5)} ${f1(-cord / 2)}, ${f1(ox)} 0`} stroke="#f6e2c0" strokeWidth={1.6} fill="none" opacity={0.7} />,
    <path key="b" d={`M ${f1(ox - s / 2)} ${s * 0.55} C ${f1(ox - s / 2)} ${-s * 0.05}, ${f1(ox + s / 2)} ${-s * 0.05}, ${f1(ox + s / 2)} ${s * 0.55} Q ${f1(ox + s * 0.25)} ${s * 0.68}, ${f1(ox)} ${s * 0.58} Q ${f1(ox - s * 0.25)} ${s * 0.68}, ${f1(ox - s / 2)} ${s * 0.55} Z`} fill={`rgba(${color},${0.15 + 0.6 * lit})`} stroke={`rgba(${color},${0.5 + 0.5 * lit})`} strokeWidth={2} />,
  ];
  for (let k = 0; k < 5; k++) {
    const xx = ox - s * 0.35 + k * s * 0.175;
    els.push(<path key={`t${k}`} d={`M ${f1(xx)} ${s * 0.6} q ${f1(Math.sin(t * 1.4 + k + seed) * 6)} ${s * 0.4}, ${f1(Math.sin(t + k) * 4)} ${s * 0.8}`} stroke={`rgba(${color},${0.4 + 0.5 * lit})`} strokeWidth={1.4} fill="none" />);
  }
  return (
    <>
      {lit > 0.05 && <div style={{ position: "absolute", left: x + ox - s * 2, top: by + s * 0.3 - s * 2, width: s * 4, height: s * 4, background: `radial-gradient(circle, rgba(${color},${0.45 * lit}) 0%, rgba(${color},0) 65%)`, mixBlendMode: "screen" }} />}
      <Svg x={x} y={by} w={s * 3} h={cord * 2 + s * 3} glow={lit > 0.1 ? `rgba(${color},${0.9 * lit})` : undefined}>{els}</Svg>
    </>
  );
}

// ------------------------------------------------------------------ memory bubbles: cameo frames with tiny scenes
export type Memory = "karaoke" | "conga" | "disco" | "love" | "spill" | "limbo";
export function MemoryBubble({ x, y, r, t, kind, o = 1, seed = 1 }: { x: number; y: number; r: number; t: number; kind: Memory; o?: number; seed?: number }) {
  const els: React.ReactNode[] = [];
  const sc = r / 100;
  const g = (k: string, n: React.ReactNode) => <g key={k} transform={`scale(${sc})`}>{n}</g>;
  const wob = Math.sin(t * 2 + seed);
  if (kind === "karaoke") els.push(g("k", <>
    <path d="M -40 10 C -40 -40, 10 -40, 10 10 Q -15 20, -40 10 Z" fill="rgba(255,140,200,0.4)" stroke="#ffc2ea" strokeWidth={3} transform={`rotate(${wob * 8} -15 0)`} />
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${-35 + k * 13} 14 q ${4 * wob} 20, 0 40`} stroke="#ffc2ea" strokeWidth={2} fill="none" />)}
    <line x1={20} y1={-10} x2={40} y2={30} stroke={GOLD} strokeWidth={5} /><circle cx={18} cy={-14} r={10} fill={GOLD} />
    {[0, 1, 2].map((k) => <path key={`n${k}`} d={`M ${30 + k * 14} ${-40 - k * 8 + wob * 4} q 6 -6 12 0`} stroke="#fff" strokeWidth={3} fill="none" />)}
  </>));
  if (kind === "conga") for (let k = 0; k < 4; k++) {
    const xx = -54 + k * 34, yy = Math.sin(t * 4 + k) * 8;
    els.push(g(`c${k}`, <>
      <ellipse cx={xx} cy={yy} rx={9} ry={18} fill="rgba(170,220,255,0.4)" stroke="#d8f0ff" strokeWidth={2.5} />
      <path d={`M ${xx - 8} ${yy - 4} q -14 ${-10 + Math.sin(t * 8 + k) * 6} -16 4 M ${xx + 8} ${yy - 4} q 14 ${-10 - Math.sin(t * 8 + k) * 6} 16 4`} stroke="#ffb0d0" strokeWidth={3} fill="none" />
      <circle cx={xx} cy={yy - 20} r={6} fill="#d8f0ff" />
    </>));
  }
  if (kind === "disco") {
    els.push(g("d", <>
      <circle cx={0} cy={0} r={34} fill="rgba(200,240,255,0.3)" stroke="#e8fbff" strokeWidth={3} />
      {[-20, 0, 20].map((k) => <line key={k} x1={-34} y1={k} x2={34} y2={k} stroke="#e8fbff" strokeWidth={1.5} />)}
      {[-20, 0, 20].map((k) => <ellipse key={`e${k}`} cx={0} cy={0} rx={Math.abs(Math.cos(t + k)) * 34} ry={34} stroke="#e8fbff" strokeWidth={1.5} fill="none" />)}
      {[0, 1, 2, 3, 4, 5].map((k) => { const a = k + t; return <line key={`b${k}`} x1={Math.cos(a) * 40} y1={Math.sin(a) * 40} x2={Math.cos(a) * 62} y2={Math.sin(a) * 62} stroke={GOLD} strokeWidth={3} />; })}
    </>));
  }
  if (kind === "love") {
    els.push(g("l", <>
      {[-1, 1].map((s) => <path key={s} d={`M ${s * 30 - 22} -10 C ${s * 30 - 22} -40, ${s * 30 + 22} -40, ${s * 30 + 22} -10 Z`} fill={s < 0 ? "rgba(255,140,200,0.45)" : "rgba(127,246,230,0.45)"} stroke={s < 0 ? "#ffc2ea" : "#b8fff4"} strokeWidth={3} />)}
      <path d={`M -30 -8 C -30 30, 30 30, 30 -8`} stroke="#fff" strokeWidth={2} fill="none" />
      <path d={`M -12 -48 c -6 -10, -18 -2, -10 8 l 10 10 l 10 -10 c 8 -10, -4 -18, -10 -8 z`} fill="#ff6fa8" transform={`translate(12 ${-4 + wob * 3}) scale(${1 + 0.1 * wob})`} />
    </>));
  }
  if (kind === "spill") {
    els.push(g("s", <>
      <path d="M -40 -30 L 20 -30 L -10 10 Z" fill="rgba(255,226,90,0.3)" stroke="#ffe25a" strokeWidth={3} transform="rotate(-30)" />
      <line x1={-10} y1={10} x2={-10} y2={40} stroke="#ffe25a" strokeWidth={3} transform="rotate(-30)" />
      {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={20 + k * 9} cy={-5 + k * 9 + wob * 2} r={5 - k * 0.6} fill="#7ff6e6" />)}
      <path d="M -20 -45 l 18 -18 l 6 30 z" fill="#ff8fc8" />
    </>));
  }
  if (kind === "limbo") {
    els.push(g("li", <>
      <line x1={-60} y1={-6} x2={60} y2={-6} stroke={GOLD} strokeWidth={4} />
      <path d={`M -10 30 C -10 ${10 - wob * 4}, 20 ${10 - wob * 4}, 20 30 Z`} fill="rgba(255,140,200,0.45)" stroke="#ffc2ea" strokeWidth={3} transform="rotate(-60 5 25)" />
    </>));
  }
  // the cameo frame: a scalloped gold ring
  const sc2: React.ReactNode[] = [];
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    sc2.push(<circle key={k} cx={f1(Math.cos(a) * r * 1.02)} cy={f1(Math.sin(a) * r * 1.02)} r={r * 0.045} fill={GOLD} opacity={0.9} />);
  }
  return (
    <Svg x={x} y={y} w={r * 2.6} h={r * 2.6} o={o} glow="rgba(255,220,150,0.7)">
      <circle cx={0} cy={0} r={r} fill="rgba(30,20,60,0.55)" stroke={GOLD} strokeWidth={3} />
      <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.18} fill="rgba(255,255,255,0.25)" />
      {els}
      {sc2}
    </Svg>
  );
}

// ------------------------------------------------------------------ the migration chart
export function Chart({ x, y, w = 820, h = 640, t, k = 1, o = 1 }: { x: number; y: number; w?: number; h?: number; t: number; k?: number; o?: number }) {
  const route: Pt[] = [[-w * 0.32, h * 0.22], [-w * 0.16, -h * 0.02], [w * 0.02, h * 0.12], [w * 0.16, -h * 0.12], [w * 0.3, -h * 0.26]];
  const d = curve(route);
  const shown = clamp(k);
  const els: React.ReactNode[] = [];
  // coastlines as wobbly contour blobs
  for (let i = 0; i < 4; i++) {
    const cx = (rnd(i, 3) - 0.5) * w * 0.8, cy = (rnd(i, 4) - 0.5) * h * 0.7;
    const pts: Pt[] = [];
    for (let a = 0; a < 12; a++) { const ang = (a / 12) * Math.PI * 2; const rr = 40 + rnd(a + i * 12, 5) * 50; pts.push([cx + Math.cos(ang) * rr * 1.4, cy + Math.sin(ang) * rr]); }
    els.push(<path key={`i${i}`} d={curve(pts, true)} stroke="#7fe0c8" strokeWidth={2} fill="rgba(127,224,200,0.08)" />);
  }
  // compass rose (a radiolarian)
  const rose: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + t * 0.05; const L = i % 4 === 0 ? 70 : i % 2 ? 30 : 46; rose.push(<line key={i} x1={0} y1={0} x2={f1(Math.cos(a) * L)} y2={f1(Math.sin(a) * L)} stroke={GOLD} strokeWidth={i % 4 === 0 ? 3 : 1.5} />); }
  // the whale icon riding the route
  const pt = route[Math.min(route.length - 1, Math.floor(shown * (route.length - 1)))];
  return (
    <Svg x={x} y={y} w={w + 80} h={h + 80} o={o} glow="rgba(255,220,150,0.5)">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={40} fill="rgba(6,20,30,0.78)" stroke={GOLD} strokeWidth={3} />
      <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={30} fill="none" stroke={GOLD} strokeWidth={1.2} strokeDasharray="6 8" />
      {els}
      <g transform={`translate(${w * 0.32} ${h * 0.26})`}>{rose}<circle r={10} fill={GOLD} /></g>
      <path d={d} stroke="#ffe0a0" strokeWidth={5} fill="none" strokeDasharray="14 12" strokeDashoffset={-t * 20} pathLength={1000} opacity={0.35} />
      <path d={d} stroke={CORAL} strokeWidth={6} fill="none" pathLength={1000} strokeDasharray={`${f1(shown * 1000)} 1000`} />
      <circle cx={route[0][0]} cy={route[0][1]} r={14} fill="#ff8fc8" />
      <circle cx={route[4][0]} cy={route[4][1]} r={16} fill="#ffe25a" />
      {T(route[0][0], route[0][1] + 64, "THE PARTY", 44, "#ffc2ea")}
      {T(route[4][0] - 30, route[4][1] + 64, "HOME", 52, "#ffe25a")}
      {T(0, -h / 2 + 76, "MIGRATIO NOCTURNA", 46, GOLD)}
      <g transform={`translate(${f1(pt[0])} ${f1(pt[1] - 26)}) scale(0.9)`}>
        <path d="M -40 0 C -30 -18, 20 -18, 34 -4 L 50 -16 L 46 0 L 50 16 L 34 4 C 20 18, -30 18, -40 0 Z" fill="rgba(127,246,230,0.4)" stroke="#b8fff4" strokeWidth={3} />
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ belongings: a shell clutch, a pearl, sunglasses
export function Belonging({ x, y, s = 1, kind, t, o = 1, rot = 0 }: { x: number; y: number; s?: number; kind: "clutch" | "pearl" | "shades" | "hat" | "shoe"; t: number; o?: number; rot?: number }) {
  const u = 50 * s;
  let n: React.ReactNode = null;
  if (kind === "clutch") n = <><path d={`M ${-u} 0 Q 0 ${-u * 1.3}, ${u} 0 L ${u * 0.8} ${u * 0.5} L ${-u * 0.8} ${u * 0.5} Z`} fill="rgba(255,140,200,0.35)" stroke="#ffc2ea" strokeWidth={3} />{[-0.6, -0.3, 0, 0.3, 0.6].map((k) => <line key={k} x1={0} y1={u * 0.5} x2={k * u * 1.4} y2={-u * 0.3} stroke="#ffc2ea" strokeWidth={1.5} />)}<path d={`M ${-u * 0.5} ${-u * 0.55} Q 0 ${-u * 1.4}, ${u * 0.5} ${-u * 0.55}`} stroke={GOLD} strokeWidth={3} fill="none" /></>;
  if (kind === "pearl") n = <><circle r={u * 0.5} fill="rgba(255,250,240,0.85)" stroke="#fff" strokeWidth={2} /><circle cx={-u * 0.15} cy={-u * 0.15} r={u * 0.15} fill="#fff" /></>;
  if (kind === "shades") n = <><circle cx={-u * 0.5} r={u * 0.38} fill="rgba(255,90,170,0.5)" stroke="#ffc2ea" strokeWidth={3} /><circle cx={u * 0.5} r={u * 0.38} fill="rgba(255,90,170,0.5)" stroke="#ffc2ea" strokeWidth={3} /><path d={`M ${-u * 0.12} 0 Q 0 ${-u * 0.15}, ${u * 0.12} 0`} stroke="#ffc2ea" strokeWidth={3} fill="none" /></>;
  if (kind === "hat") n = <><path d={`M ${-u * 0.45} ${u * 0.4} L 0 ${-u * 0.9} L ${u * 0.45} ${u * 0.4} Z`} fill="#ff5fa8" stroke="#ffe6f2" strokeWidth={2} /><circle cy={-u * 0.92} r={u * 0.14} fill="#7ff6e6" /></>;
  if (kind === "shoe") n = <><path d={`M ${-u} ${u * 0.2} L ${-u * 0.8} ${-u * 0.3} Q ${-u * 0.3} ${-u * 0.1}, ${u * 0.2} ${u * 0.05} L ${u * 0.7} ${u * 0.1} L ${u * 0.7} ${u * 0.3} Z`} fill="rgba(255,226,90,0.4)" stroke="#ffe25a" strokeWidth={3} /><line x1={u * 0.55} y1={u * 0.3} x2={u * 0.6} y2={u * 0.8} stroke="#ffe25a" strokeWidth={4} /></>;
  return <Svg x={x} y={y} w={u * 3} h={u * 3} o={o} rot={rot} glow="rgba(255,200,230,0.7)">{n}</Svg>;
}

// ------------------------------------------------------------------ the bentwood coat stand with shell coats
export function CoatStand({ x, y, h = 620, t, taken = 0, o = 1 }: { x: number; y: number; h?: number; t: number; taken?: number; o?: number }) {
  const els: React.ReactNode[] = [];
  els.push(<line key="p" x1={0} y1={h / 2} x2={0} y2={-h / 2} stroke="#e8c79a" strokeWidth={8} />);
  for (const s of [-1, 1]) {
    els.push(<path key={`f${s}`} d={`M 0 ${h * 0.38} C ${s * 40} ${h * 0.42}, ${s * 90} ${h * 0.46}, ${s * 110} ${h / 2}`} stroke="#e8c79a" strokeWidth={6} fill="none" />);
    els.push(<path key={`a${s}`} d={`M 0 ${-h * 0.42} C ${s * 30} ${-h * 0.42}, ${s * 70} ${-h * 0.36}, ${s * 80} ${-h * 0.28} c ${s * 6} ${12}, ${s * -10} ${18}, ${s * -14} ${8}`} stroke="#e8c79a" strokeWidth={5} fill="none" />);
    els.push(<path key={`b${s}`} d={`M 0 ${-h * 0.2} C ${s * 30} ${-h * 0.2}, ${s * 60} ${-h * 0.14}, ${s * 66} ${-h * 0.06}`} stroke="#e8c79a" strokeWidth={4} fill="none" />);
  }
  els.push(<circle key="top" cx={0} cy={-h / 2} r={12} fill="#e8c79a" />);
  // shells hanging, swaying; 'taken' lifts the last one away
  const hooks: Pt[] = [[-74, -h * 0.26], [74, -h * 0.26], [-60, -h * 0.04], [60, -h * 0.04]];
  const cols = ["#ffc2ea", "#b8fff4", "#ffe6b0", "#e2d0ff"];
  hooks.forEach(([hx, hy], i) => {
    const away = i === 3 ? smooth(clamp(taken)) : 0;
    const sw = Math.sin(t * 1.2 + i) * 6;
    const sx = hx + sw + away * 260, sy = hy + 46 - away * 320;
    const rr = 34;
    const spiral: Pt[] = [];
    for (let k = 0; k < 40; k++) { const a = k * 0.32; const r = rr * Math.exp(-0.06 * k); spiral.push([sx + Math.cos(a + t * 0.3) * r, sy + Math.sin(a + t * 0.3) * r * 1.1]); }
    els.push(<path key={`s${i}`} d={curve(spiral)} stroke={cols[i]} strokeWidth={5} fill={`${cols[i]}33`} opacity={1 - away * 0.2} />);
    if (away < 0.5) els.push(<line key={`h${i}`} x1={hx} y1={hy} x2={f1(sx)} y2={f1(sy - rr)} stroke="#e8c79a" strokeWidth={2} />);
    els.push(<rect key={`tg${i}`} x={f1(sx + 20)} y={f1(sy + 18)} width={30} height={20} rx={4} fill="#fbefd6" transform={`rotate(12 ${f1(sx + 20)} ${f1(sy + 18)})`} />);
  });
  return <Svg x={x} y={y} w={500} h={h * 2.2} o={o} glow="rgba(255,220,170,0.6)">{els}</Svg>;
}

// ------------------------------------------------------------------ the venue: a giant clam closing
export function Clam({ x, y, w = 900, t, close = 0, o = 1, sign = 1 }: { x: number; y: number; w?: number; t: number; close?: number; o?: number; sign?: number }) {
  const k = smooth(clamp(close));
  const gap = (1 - k) * w * 0.42 + 6;
  const valve = (up: number) => {
    const pts: Pt[] = [];
    const n = 9;
    for (let i = 0; i <= n * 2; i++) {
      const u = -1 + i / n;
      const bump = i % 2 ? 0 : w * 0.03;
      pts.push([u * w * 0.5, up * (gap / 2 + (w * 0.4 + bump) * Math.sqrt(Math.max(0, 1 - u * u * 0.92)))]);
    }
    const ribs: React.ReactNode[] = [];
    for (let i = 0; i <= n; i++) {
      const u = -1 + (2 * i) / n;
      ribs.push(<line key={i} x1={0} y1={f1(up * (gap / 2 + 10))} x2={f1(u * w * 0.48)} y2={f1(up * (gap / 2 + w * 0.39 * Math.sqrt(Math.max(0, 1 - u * u * 0.92))))} stroke="#f6d6ff" strokeWidth={2} opacity={0.6} />);
    }
    return <g key={up}><path d={`M ${-w / 2} ${f1(up * gap / 2)} ${curve(pts).replace("M", "L")} L ${w / 2} ${f1(up * gap / 2)} Z`} fill="rgba(80,40,120,0.55)" stroke="#f6d6ff" strokeWidth={4} />{ribs}</g>;
  };
  return (
    <Svg x={x} y={y} w={w * 1.2} h={w * 1.6} o={o} glow="rgba(220,180,255,0.7)">
      <ellipse cx={0} cy={0} rx={w * 0.4} ry={Math.max(4, gap * 0.4)} fill={`rgba(255,220,160,${0.22 * (1 - k)})`} />
      {valve(-1)}
      {valve(1)}
      {sign > 0.01 && <g opacity={sign} transform={`translate(0 ${f1(-w * 0.43)}) rotate(${Math.sin(t * 1.5) * 4})`}>
        <line x1={-80} y1={-70} x2={-60} y2={-20} stroke="#f6e2c0" strokeWidth={2} /><line x1={80} y1={-70} x2={60} y2={-20} stroke="#f6e2c0" strokeWidth={2} />
        <rect x={-170} y={-24} width={340} height={84} rx={20} fill="#2a0c24" stroke={GOLD} strokeWidth={4} />
        {T(0, 34, "CLOSING", 56, "#ffd27a", DISPLAY, "middle", { letterSpacing: 8 })}
      </g>}
    </Svg>
  );
}

// ------------------------------------------------------------------ a sea star letting go of the floor, arm by arm
export function SeaStar({ x, y, s = 160, t, peel = 0, o = 1, color = "#ffb08a" }: { x: number; y: number; s?: number; t: number; peel?: number; o?: number; color?: string }) {
  const arms: React.ReactNode[] = [];
  const pts: Pt[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const lift = smooth(clamp(peel * 5 - i));
    const curl = lift * 0.9;
    const L = s * (1 - 0.25 * lift);
    const tip: Pt = [Math.cos(a + curl * 0.3) * L, Math.sin(a + curl * 0.3) * L - lift * s * 0.35];
    const a2 = a + Math.PI / 5;
    pts.push(tip, [Math.cos(a2) * s * 0.38, Math.sin(a2) * s * 0.38]);
    for (let k = 1; k <= 4; k++) arms.push(<circle key={`${i}-${k}`} cx={f1(tip[0] * k / 5)} cy={f1(tip[1] * k / 5)} r={s * 0.035} fill="#fff2d0" />);
  }
  return (
    <Svg x={x} y={y} w={s * 3} h={s * 3} o={o} rot={peel * 40 + Math.sin(t) * 2} glow="rgba(255,170,130,0.8)">
      <path d={curve(pts, true)} fill="rgba(255,150,110,0.35)" stroke={color} strokeWidth={4} />
      {arms}
      <circle r={s * 0.08} fill="#fff2d0" />
    </Svg>
  );
}

// ------------------------------------------------------------------ the buffet: an oyster platter with one pearl, an empty glass
export function Buffet({ x, y, t, roll = 0, o = 1 }: { x: number; y: number; t: number; roll?: number; o?: number }) {
  const px = -40 + roll * 330, py = -36 + Math.max(0, roll - 0.55) * 900 * Math.max(0, roll - 0.55);
  return (
    <Svg x={x} y={y} w={1000} h={900} o={o} glow="rgba(255,220,170,0.6)">
      <path d="M -420 0 L 420 0 L 400 30 L -400 30 Z" fill="rgba(255,220,170,0.12)" stroke="#f6e2c0" strokeWidth={4} />
      {[-360, 360].map((lx) => <path key={lx} d={`M ${lx} 30 C ${lx} 120, ${lx * 0.9} 180, ${lx * 0.92} 260`} stroke="#f6e2c0" strokeWidth={5} fill="none" />)}
      <path d="M -200 -10 C -180 -80, 100 -90, 120 -10 Z" fill="rgba(200,190,230,0.3)" stroke="#e2d0ff" strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M ${-180 + k * 52} -12 q 26 -26 52 0`} stroke="#e2d0ff" strokeWidth={2} fill="none" />)}
      <circle cx={f1(px)} cy={f1(py)} r={20} fill="#fffaf0" stroke="#fff" strokeWidth={2} />
      <path d="M 230 -150 L 330 -150 L 280 -80 Z" fill="none" stroke="#b8fff4" strokeWidth={4} />
      <line x1={280} y1={-80} x2={280} y2={-14} stroke="#b8fff4" strokeWidth={4} /><line x1={250} y1={-10} x2={310} y2={-10} stroke="#b8fff4" strokeWidth={4} />
      <path d={`M -330 -10 q 20 -30 40 0`} stroke="#ffe6b0" strokeWidth={3} fill="none" />
      {T(-300, -40 + Math.sin(t) * 4, "~", 40, "#ffe6b0")}
    </Svg>
  );
}

// ------------------------------------------------------------------ the kelp gate: wrought-iron whiplash, swinging open
export function Gate({ x, y, t, open = 0, o = 1, w = 640, h = 820 }: { x: number; y: number; t: number; open?: number; o?: number; w?: number; h?: number }) {
  const k = smooth(clamp(open));
  const leaf = (side: number) => {
    const els: React.ReactNode[] = [];
    const sx = Math.cos(k * 1.25);
    for (let i = 0; i < 5; i++) {
      const xx = side * (w * 0.08 + i * w * 0.09);
      els.push(<path key={i} d={`M ${f1(xx)} ${h / 2} C ${f1(xx + side * 20)} ${h * 0.1}, ${f1(xx - side * 30)} ${-h * 0.2}, ${f1(xx + side * 10 * Math.sin(t + i))} ${f1(-h * 0.38 + i * 12)} c ${side * 20} -20, ${side * 40} 10, ${side * 20} 30`} stroke="#9af0c0" strokeWidth={4} fill="none" />);
    }
    els.push(<path key="f" d={`M ${side * w * 0.04} ${h / 2} L ${side * w * 0.48} ${h / 2} M ${side * w * 0.04} ${-h * 0.05} C ${side * w * 0.2} ${-h * 0.15}, ${side * w * 0.36} ${-h * 0.02}, ${side * w * 0.48} ${-h * 0.12}`} stroke="#9af0c0" strokeWidth={5} fill="none" />);
    return <g key={side} transform={`translate(${side * w * 0.5} 0) scale(${f1(sx)} 1) translate(${-side * w * 0.5} 0)`}>{els}</g>;
  };
  return (
    <Svg x={x} y={y} w={w * 1.4} h={h * 1.3} o={o} glow="rgba(140,240,190,0.7)">
      <path d={`M ${-w / 2} ${h / 2} L ${-w / 2} ${-h * 0.3} C ${-w / 2} ${-h * 0.62}, ${w / 2} ${-h * 0.62}, ${w / 2} ${-h * 0.3} L ${w / 2} ${h / 2}`} stroke="#9af0c0" strokeWidth={7} fill="none" />
      {leaf(-1)}
      {leaf(1)}
    </Svg>
  );
}

// ------------------------------------------------------------------ the mandala: a medusa seen from below (Aurelia, Haeckel plate style)
export function Mandala({ x, y, r, t, breath = 1, o = 1, color = "#ffe4a0", fill = "rgba(180,120,255,0.18)", spin = 0.03 }: { x: number; y: number; r: number; t: number; breath?: number; o?: number; color?: string; fill?: string; spin?: number }) {
  const R = r * breath;
  const els: React.ReactNode[] = [];
  const a0 = t * spin;
  // scalloped rim of 16 lappets
  const rim: Pt[] = [];
  for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2 + a0; const rr = R * (1 + 0.035 * Math.cos(i * Math.PI / 2) + 0.01 * Math.sin(t * 2 + i)); rim.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  els.push(<path key="rim" d={curve(rim, true)} fill={fill} stroke={color} strokeWidth={4} />);
  // fringe tentacles all around
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2 + a0;
    const L = R * (1.08 + 0.12 * Math.sin(t * 1.3 + i * 0.7));
    els.push(<line key={`f${i}`} x1={f1(Math.cos(a) * R)} y1={f1(Math.sin(a) * R)} x2={f1(Math.cos(a + 0.03 * Math.sin(t + i)) * L)} y2={f1(Math.sin(a + 0.03 * Math.sin(t + i)) * L)} stroke={color} strokeWidth={1.2} opacity={0.6} />);
  }
  // radial canals, branching
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + a0;
    els.push(<line key={`c${i}`} x1={f1(Math.cos(a) * R * 0.32)} y1={f1(Math.sin(a) * R * 0.32)} x2={f1(Math.cos(a) * R * 0.97)} y2={f1(Math.sin(a) * R * 0.97)} stroke={color} strokeWidth={1.6} opacity={0.6} />);
    if (i % 2) for (const s of [-1, 1]) els.push(<path key={`b${i}${s}`} d={`M ${f1(Math.cos(a) * R * 0.6)} ${f1(Math.sin(a) * R * 0.6)} Q ${f1(Math.cos(a + s * 0.08) * R * 0.8)} ${f1(Math.sin(a + s * 0.08) * R * 0.8)}, ${f1(Math.cos(a + s * 0.12) * R * 0.97)} ${f1(Math.sin(a + s * 0.12) * R * 0.97)}`} stroke={color} strokeWidth={1.1} fill="none" opacity={0.5} />);
  }
  // four horseshoe gonads
  for (let g = 0; g < 4; g++) {
    const a = (g / 4) * Math.PI * 2 + Math.PI / 4 + a0;
    const cx = Math.cos(a) * R * 0.3, cy = Math.sin(a) * R * 0.3;
    els.push(<path key={`g${g}`} d={`M ${f1(cx + Math.cos(a + 1.9) * R * 0.16)} ${f1(cy + Math.sin(a + 1.9) * R * 0.16)} A ${f1(R * 0.16)} ${f1(R * 0.16)} 0 1 1 ${f1(cx + Math.cos(a - 1.9) * R * 0.16)} ${f1(cy + Math.sin(a - 1.9) * R * 0.16)}`} stroke="#ff9fd0" strokeWidth={R * 0.05} fill="none" opacity={0.85} strokeLinecap="round" />);
  }
  // central mouth cross and concentric rings
  for (let m = 0; m < 4; m++) { const a = (m / 4) * Math.PI * 2 + a0 + Math.PI / 4; const c1 = Math.sin(t * 1.1 + m) * 0.5; els.push(<path key={`m${m}`} d={`M 0 0 Q ${f1(Math.cos(a + 0.5 + c1) * R * 0.14)} ${f1(Math.sin(a + 0.5 + c1) * R * 0.14)}, ${f1(Math.cos(a) * R * 0.2)} ${f1(Math.sin(a) * R * 0.2)} q ${f1(Math.cos(a + 1.6) * R * 0.05)} ${f1(Math.sin(a + 1.6) * R * 0.05)}, ${f1(Math.cos(a + 2.6) * R * 0.04)} ${f1(Math.sin(a + 2.6) * R * 0.04)}`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />); }
  for (let k = 1; k <= 3; k++) els.push(<circle key={`r${k}`} r={R * (0.55 + k * 0.12)} fill="none" stroke={color} strokeWidth={1} opacity={0.35} strokeDasharray="4 10" />);
  // photophores on the rim
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + a0; els.push(<circle key={`p${i}`} cx={f1(Math.cos(a) * R)} cy={f1(Math.sin(a) * R)} r={R * 0.025} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />); }
  return <Svg x={x} y={y} w={R * 2.8} h={R * 2.8} o={o} glow="rgba(255,220,160,0.7)">{els}</Svg>;
}

// ------------------------------------------------------------------ lanternfish (one, in video pixels), and the Guimard EXIT
export function Fish({ x, y, s = 1, t, dir = 1, color = "#bff8ff", o = 1, seed = 1 }: { x: number; y: number; s?: number; t: number; dir?: number; color?: string; o?: number; seed?: number }) {
  const u = 40 * s;
  const w = Math.sin(t * 8 + seed) * 0.25;
  return (
    <Svg x={x} y={y} w={u * 3} h={u * 2} o={o} glow={`${color}cc`}>
      <g transform={`scale(${dir} 1)`}>
        <path d={`M ${u} 0 C ${u * 0.6} ${-u * 0.5}, ${-u * 0.5} ${-u * 0.45}, ${-u * 0.7} 0 C ${-u * 0.5} ${u * 0.45}, ${u * 0.6} ${u * 0.5}, ${u} 0 Z`} fill={`${color}33`} stroke={color} strokeWidth={2.4} />
        <path d={`M ${-u * 0.65} 0 L ${-u * 1.15} ${f1(-u * (0.4 + w))} L ${-u * 1.05} 0 L ${-u * 1.15} ${f1(u * (0.4 - w))} Z`} fill={`${color}55`} stroke={color} strokeWidth={2} />
        <circle cx={u * 0.6} cy={-u * 0.08} r={u * 0.1} fill={color} />
        {[0, 1, 2, 3].map((k) => <circle key={k} cx={u * (0.3 - k * 0.25)} cy={u * 0.22} r={u * 0.06} fill={GOLD} />)}
      </g>
    </Svg>
  );
}
export function Sortie({ x, y, t, o = 1, s = 1, lit = 1 }: { x: number; y: number; t: number; o?: number; s?: number; lit?: number }) {
  const els: React.ReactNode[] = [];
  for (const side of [-1, 1]) {
    els.push(<path key={`st${side}`} d={`M ${side * 220} 300 C ${side * 220} 100, ${side * 250} -60, ${side * 210} -200 C ${side * 190} -260, ${side * 150} -280, ${side * 120} -250`} stroke="#8fd8a0" strokeWidth={12} fill="none" strokeLinecap="round" />);
    els.push(<path key={`lf${side}`} d={`M ${side * 220} 80 c ${side * 40} -20, ${side * 60} -60, ${side * 50} -110 M ${side * 222} 160 c ${side * -40} -20, ${side * -50} -60, ${side * -40} -100`} stroke="#8fd8a0" strokeWidth={5} fill="none" />);
    els.push(<ellipse key={`lamp${side}`} cx={side * 116} cy={-236} rx={18} ry={30} fill={`rgba(255,140,90,${0.3 + 0.6 * lit})`} stroke="#ffb08a" strokeWidth={3} transform={`rotate(${side * 30} ${side * 116} -236)`} />);
  }
  els.push(<path key="arch" d="M -220 -120 C -120 -170, 120 -170, 220 -120" stroke="#8fd8a0" strokeWidth={8} fill="none" />);
  els.push(<rect key="sign" x={-170} y={-150} width={340} height={80} rx={16} fill="#0b2a1c" stroke="#8fd8a0" strokeWidth={4} />);
  els.push(<React.Fragment key="tx">{T(0, -92, "EXIT", 58, "#ffe8b8", DISPLAY, "middle", { letterSpacing: 14 })}</React.Fragment>);
  els.push(<path key="door" d="M -150 300 L -150 -40 Q 0 -110, 150 -40 L 150 300 Z" fill="url(#sortieLight)" opacity={0.4 + 0.6 * lit} />);
  els.push(<defs key="defs"><linearGradient id="sortieLight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="rgba(255,236,190,0.75)" /><stop offset="100%" stopColor="rgba(255,180,120,0.05)" /></linearGradient></defs>);
  for (let s = 0; s < 4; s++) els.push(<path key={`stp${s}`} d={`M ${-130 + s * 14} ${300 - s * 60} L ${130 - s * 14} ${300 - s * 60}`} stroke="#8fd8a0" strokeWidth={3} opacity={0.6} />);
  return <Svg x={x} y={y} w={600} h={800} o={o} scale={s} glow={`rgba(255,150,100,${0.4 + 0.5 * lit})`}>{els}</Svg>;
}

// ------------------------------------------------------------------ the storyteller octopus, the chatty nudibranchs, speech bubbles
export function Octopus({ x, y, s = 1, t, o = 1, book = 1 }: { x: number; y: number; s?: number; t: number; o?: number; book?: number }) {
  const u = 100 * s;
  const els: React.ReactNode[] = [];
  for (let a = 0; a < 8; a++) {
    const base = -0.7 + (a / 7) * 1.4;
    const pts: Pt[] = [];
    for (let k = 0; k <= 10; k++) {
      const q = k / 10;
      const ang = Math.PI / 2 + base * (1 + q) + Math.sin(t * 1.2 + a + q * 4) * 0.4 * q;
      const r = u * 0.4 + q * u * 1.3;
      pts.push([Math.cos(ang) * r * 0.9, u * 0.3 + Math.sin(ang) * r * 0.55 + q * q * u * 0.3]);
    }
    els.push(<path key={a} d={curve(pts)} stroke="#ffb0d0" strokeWidth={u * 0.11 * 1} fill="none" strokeLinecap="round" opacity={0.85} />);
    els.push(<path key={`s${a}`} d={curve(pts)} stroke="#fff2f8" strokeWidth={2} strokeDasharray="2 12" fill="none" />);
  }
  els.push(<path key="h" d={`M ${-u * 0.55} ${u * 0.3} C ${-u * 0.7} ${-u * 0.9}, ${u * 0.7} ${-u * 0.9}, ${u * 0.55} ${u * 0.3} Z`} fill="rgba(255,120,180,0.35)" stroke="#ffc2ea" strokeWidth={4} />);
  for (const sd of [-1, 1]) els.push(<g key={`e${sd}`}><circle cx={sd * u * 0.22} cy={0} r={u * 0.1} fill="#fff" /><circle cx={sd * u * 0.22 + u * 0.03} cy={u * 0.02} r={u * 0.05} fill="#2a0c24" /></g>);
  // the open book
  if (book > 0.01) els.push(<g key="bk" opacity={book} transform={`translate(0 ${u * 0.75}) rotate(${Math.sin(t) * 3})`}>
    <path d={`M 0 0 C ${-u * 0.3} ${-u * 0.12}, ${-u * 0.6} ${-u * 0.1}, ${-u * 0.75} 0 L ${-u * 0.75} ${u * 0.45} C ${-u * 0.6} ${u * 0.35}, ${-u * 0.3} ${u * 0.33}, 0 ${u * 0.45} Z`} fill="#fbefd6" stroke={GOLD} strokeWidth={3} />
    <path d={`M 0 0 C ${u * 0.3} ${-u * 0.12}, ${u * 0.6} ${-u * 0.1}, ${u * 0.75} 0 L ${u * 0.75} ${u * 0.45} C ${u * 0.6} ${u * 0.35}, ${u * 0.3} ${u * 0.33}, 0 ${u * 0.45} Z`} fill="#fbefd6" stroke={GOLD} strokeWidth={3} />
    {[0, 1, 2, 3].map((k) => <line key={k} x1={-u * 0.62} y1={u * (0.08 + k * 0.08)} x2={-u * 0.12} y2={u * (0.08 + k * 0.08)} stroke="#a08060" strokeWidth={2} />)}
    {[0, 1, 2, 3].map((k) => <line key={`r${k}`} x1={u * 0.12} y1={u * (0.08 + k * 0.08)} x2={u * 0.62} y2={u * (0.08 + k * 0.08)} stroke="#a08060" strokeWidth={2} />)}
  </g>);
  return <Svg x={x} y={y} w={u * 4} h={u * 4} o={o} glow="rgba(255,150,200,0.7)">{els}</Svg>;
}

export function Nudibranch({ x, y, s = 1, t, dir = 1, o = 1, color = "#c9a6ff", talk = 0, seed = 1 }: { x: number; y: number; s?: number; t: number; dir?: number; o?: number; color?: string; talk?: number; seed?: number }) {
  const u = 80 * s;
  const body: Pt[] = [];
  for (let k = 0; k <= 12; k++) { const q = k / 12; body.push([-u + q * 2 * u, Math.sin(q * 3 + t * 1.3 + seed) * u * 0.06]); }
  const els: React.ReactNode[] = [];
  // cerata: a crest of glowing frills
  body.forEach(([bx, by], k) => {
    if (k > 1 && k < 11) for (const l of [-1, 0, 1]) {
      const a = -Math.PI / 2 + l * 0.35 + Math.sin(t * 2 + k + seed) * 0.12;
      const L = u * (0.3 - Math.abs(k - 6) * 0.02);
      const ex = bx + Math.cos(a) * L, ey = by - u * 0.16 + Math.sin(a) * L;
      els.push(<path key={`c${k}${l}`} d={`M ${f1(bx)} ${f1(by - u * 0.14)} Q ${f1(bx + Math.cos(a + 0.4) * L * 0.6)} ${f1(by - u * 0.14 + Math.sin(a + 0.4) * L * 0.6)}, ${f1(ex)} ${f1(ey)}`} stroke={k % 2 ? "#ffb08a" : color} strokeWidth={u * 0.07} strokeLinecap="round" fill="none" />);
      els.push(<circle key={`ct${k}${l}`} cx={f1(ex)} cy={f1(ey)} r={u * 0.045} fill={k % 2 ? "#fff2a8" : "#ffffff"} />);
    }
  });
  els.push(<path key="b" d={curve(body.map(([bx, by], k) => [bx, by - u * 0.2 * Math.sin(Math.PI * (0.15 + 0.7 * k / 12))] as Pt)) + " " + curve([...body].reverse().map(([bx, by]) => [bx, by + u * 0.16] as Pt)).replace("M", "L") + " Z"} fill={`${color}88`} stroke={color} strokeWidth={3.5} />);
  // rhinophores and a mouth that talks
  const hx = u, hy = body[12][1];
  els.push(<path key="r" d={`M ${f1(hx - u * 0.1)} ${f1(hy - u * 0.12)} l ${u * 0.05} ${-u * 0.3} M ${f1(hx)} ${f1(hy - u * 0.1)} l ${u * 0.12} ${-u * 0.26}`} stroke={color} strokeWidth={4} strokeLinecap="round" />);
  els.push(<circle key="e" cx={f1(hx - u * 0.05)} cy={f1(hy - u * 0.02)} r={u * 0.05} fill="#1a0c14" />);
  const m = talk * (0.5 + 0.5 * Math.abs(Math.sin(t * 11 + seed)));
  els.push(<ellipse key="m" cx={f1(hx + u * 0.08)} cy={f1(hy + u * 0.06)} rx={u * 0.05} ry={f1(u * 0.015 + u * 0.05 * m)} fill="#1a0c14" />);
  return <Svg x={x} y={y} w={u * 3} h={u * 2} o={o} glow={`${color}bb`}><g transform={`scale(${dir} 1)`}>{els}</g></Svg>;
}

/** an ornate speech bubble with words (in video pixels) */
export function Speech({ x, y, text, t, t0, o = 1, size = 46, w = 420, tail = -1, color = "#fbefd6", ink = "#2a0c24", rot = 0, pop = 0 }: { x: number; y: number; text: string; t: number; t0: number; o?: number; size?: number; w?: number; tail?: number; color?: string; ink?: string; rot?: number; pop?: number }) {
  if (t < t0 || o <= 0.01) return null;
  const k = easeOut(ramp(t, t0, t0 + 0.35));
  if (pop >= 1) return null;
  const ps = 1 + pop * 0.5;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, opacity: o * k * (1 - pop), transform: `rotate(${rot}deg) scale(${(0.6 + 0.4 * k) * ps})`, transformOrigin: tail < 0 ? "15% 100%" : "85% 100%" }}>
      <div style={{ background: color, borderRadius: 40, padding: "18px 26px 14px", textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: size, lineHeight: 1.05, color: ink, border: `3px solid ${GOLD}`, boxShadow: "0 0 24px rgba(255,220,160,0.45)" }}>{text}</div>
      <div style={{ position: "absolute", left: tail < 0 ? 50 : w - 90, bottom: -26, width: 40, height: 40, background: color, borderRight: `3px solid ${GOLD}`, borderBottom: `3px solid ${GOLD}`, transform: `rotate(${tail < 0 ? 35 : 55}deg) skew(12deg, 12deg)` }} />
    </div>
  );
}

// ------------------------------------------------------------------ a specimen plate: an ornate frame with figures and a title
export function SpecimenPlate({ x, y, w = 860, h = 760, t, o = 1, title, sub, children }: { x: number; y: number; w?: number; h?: number; t: number; o?: number; title: string; sub?: string; children?: React.ReactNode }) {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: "rgba(18,10,20,0.82)", border: `4px solid ${GOLD}`, borderRadius: 30, boxShadow: "0 0 50px rgba(255,210,140,0.3)" }} />
      <div style={{ position: "absolute", left: 16, top: 16, width: w - 32, height: h - 32, border: `1.5px solid ${GOLD}`, borderRadius: 22, opacity: 0.7 }} />
      <div style={{ position: "absolute", left: 0, top: 34, width: w, textAlign: "center", fontFamily: DISPLAY, fontSize: 48, letterSpacing: 5, color: GOLD }}>{title}</div>
      {sub && <div style={{ position: "absolute", left: 0, top: 92, width: w, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 44, color: CREAM }}>{sub}</div>}
      {children}
    </div>
  );
}

/** current streaks sweeping across (screened lines) */
export function Current({ t, o = 1, dir = 1, n = 18, color = "180,250,255", y0 = 400, y1 = 1150, speed = 900 }: { t: number; o?: number; dir?: number; n?: number; color?: string; y0?: number; y1?: number; speed?: number }) {
  if (o <= 0.01) return null;
  const ls: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const len = 180 + rnd(i, 4) * 320;
    const x = ((rnd(i, 2) * 1600 + t * speed * (0.6 + rnd(i, 3) * 0.8)) % 1600) - 300;
    const yy = y0 + rnd(i, 5) * (y1 - y0) + Math.sin(t * 2 + i) * 14;
    ls.push(<div key={i} style={{ position: "absolute", left: dir > 0 ? x : 1080 - x - len, top: yy, width: len, height: 3 + rnd(i, 6) * 3, borderRadius: 3, background: `linear-gradient(${dir > 0 ? 90 : 270}deg, rgba(${color},0) 0%, rgba(${color},0.7) 70%, rgba(${color},0) 100%)` }} />);
  }
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o, mixBlendMode: "screen" }}>{ls}</div>;
}

// ------------------------------------------------------------------ home: the scallop bed, the refrigerator, the houseplants, the habitat
export function ScallopBed({ x, y, s = 1, t, o = 1, open = 1 }: { x: number; y: number; s?: number; t: number; o?: number; open?: number }) {
  const u = 300 * s;
  const ribs: React.ReactNode[] = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; ribs.push(<line key={i} x1={0} y1={-u * 0.15} x2={f1(Math.cos(a) * u)} y2={f1(-u * 0.15 + Math.sin(a) * u * 0.9 * open)} stroke="#ffe0a0" strokeWidth={2.4} opacity={0.7} />); }
  const lid: Pt[] = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; const r = u * (i % 2 ? 1 : 1.04); lid.push([Math.cos(a) * r, -u * 0.15 + Math.sin(a) * r * 0.9 * open]); }
  const breathe = 1 + 0.02 * Math.sin(t * 1.2);
  return (
    <Svg x={x} y={y} w={u * 2.6} h={u * 2.2} o={o} glow="rgba(255,200,120,0.6)">
      <path d={curve(lid) + " Z"} fill="rgba(255,190,120,0.22)" stroke="#ffe0a0" strokeWidth={4} />
      {ribs}
      <path d={`M ${-u} 0 C ${-u} ${u * 0.45}, ${u} ${u * 0.45}, ${u} 0 Z`} fill="rgba(255,190,120,0.28)" stroke="#ffe0a0" strokeWidth={4} />
      <ellipse cx={-u * 0.45} cy={-u * 0.05} rx={u * 0.3} ry={u * 0.17 * breathe} fill="#fff6ea" stroke="#fff" strokeWidth={2} />
      <path d={`M ${-u * 0.1} ${-u * 0.12} C ${u * 0.3} ${-u * 0.3}, ${u * 0.9} ${-u * 0.2}, ${u * 0.92} ${u * 0.02} C ${u * 0.5} ${u * 0.16}, ${u * 0.1} ${u * 0.14}, ${-u * 0.1} ${u * 0.1} Z`} fill="rgba(120,220,150,0.45)" stroke="#a8f0c0" strokeWidth={3} />
      {[0, 1, 2].map((k) => T(u * (0.3 + k * 0.18), -u * (0.4 + k * 0.2) + Math.sin(t * 1.5 + k) * 8, "z", 44 + k * 10, "#ffe0a0", FANCY))}
    </Svg>
  );
}

export function Fridge({ x, y, s = 1, t, o = 1, door = 0.3, sad = 1 }: { x: number; y: number; s?: number; t: number; o?: number; door?: number; sad?: number }) {
  const u = 100 * s;
  const dk = Math.sin(clamp(door) * 1.2);
  const tear = (t * 0.5) % 1;
  return (
    <>
      <div style={{ position: "absolute", left: x - u * 2.2, top: y - u * 1.6, width: u * 4.4, height: u * 4.4, background: `radial-gradient(circle at 60% 50%, rgba(255,230,170,${0.5 * dk}) 0%, rgba(255,230,170,0) 60%)`, mixBlendMode: "screen" }} />
      <Svg x={x} y={y} w={u * 4} h={u * 5} o={o} glow="rgba(200,240,255,0.6)">
        <rect x={-u * 0.9} y={-u * 1.9} width={u * 1.8} height={u * 3.8} rx={u * 0.3} fill="rgba(200,230,255,0.18)" stroke="#dff4ff" strokeWidth={4} />
        <rect x={-u * 0.8} y={-u * 1.8} width={u * 1.6} height={u * 3.6} rx={u * 0.24} fill={`rgba(255,240,200,${0.6 * dk})`} />
        {[0, 1, 2].map((k) => <line key={k} x1={-u * 0.75} y1={-u * (1.0 - k * 0.8)} x2={u * 0.75} y2={-u * (1.0 - k * 0.8)} stroke="#ffe8b8" strokeWidth={3} opacity={dk} />)}
        <circle cx={-u * 0.3} cy={-u * 1.25} r={u * 0.16} fill="#ffb08a" opacity={dk} /><rect x={u * 0.1} y={-u * 0.62} width={u * 0.3} height={u * 0.4} rx={8} fill="#fbefd6" opacity={dk} />
        <g transform={`translate(${-u * 0.9} 0) scale(${f1(Math.cos(dk * 1.25))} 1) translate(${u * 0.9} 0)`}>
          <rect x={-u * 0.9} y={-u * 1.9} width={u * 1.8} height={u * 3.8} rx={u * 0.3} fill="rgba(40,70,110,0.85)" stroke="#dff4ff" strokeWidth={4} />
          <line x1={-u * 0.9} y1={-u * 0.7} x2={u * 0.9} y2={-u * 0.7} stroke="#dff4ff" strokeWidth={3} />
          <rect x={u * 0.62} y={-u * 1.5} width={u * 0.1} height={u * 0.6} rx={4} fill="#dff4ff" />
          {/* the face: big sad eyes */}
          {[-1, 1].map((sd) => <g key={sd}><circle cx={sd * u * 0.35} cy={u * 0.2} r={u * 0.2} fill="#fff" /><circle cx={sd * u * 0.35} cy={u * 0.26} r={u * 0.12} fill="#1a2440" /><circle cx={sd * u * 0.35 + u * 0.04} cy={u * 0.22} r={u * 0.04} fill="#fff" /><path d={`M ${sd * u * 0.5} ${u * (0.0 - 0.06 * sad)} L ${sd * u * 0.18} ${u * 0.02}`} stroke="#dff4ff" strokeWidth={4} strokeLinecap="round" /></g>)}
          <path d={`M ${-u * 0.2} ${u * 0.72} Q 0 ${u * (0.72 - 0.15 * sad)}, ${u * 0.2} ${u * 0.72}`} stroke="#dff4ff" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={`M ${-u * 0.42} ${u * (0.45 + tear * 0.6)} q -10 18 0 26 q 10 -8 0 -26`} fill="#9ff6ff" opacity={1 - tear} />
          {/* magnets: a starfish and a child's drawing of a whale */}
          <path d={`M ${-u * 0.55} ${-u * 1.45} l 8 18 l 20 2 l -15 13 l 5 20 l -18 -10 l -18 10 l 5 -20 l -15 -13 l 20 -2 z`} fill="#ffb08a" />
          <rect x={u * 0.05} y={-u * 1.6} width={u * 0.55} height={u * 0.45} fill="#fbefd6" transform={`rotate(6 ${u * 0.3} ${-u * 1.4})`} />
          <path d={`M ${u * 0.12} ${-u * 1.35} c 10 -14, 40 -14, 50 0 l 10 -8 l 0 16 l -10 -8 c -10 14, -40 14, -50 0`} stroke="#4f6a9e" strokeWidth={3} fill="none" />
        </g>
        {/* a hum: sound arcs */}
        {[0, 1, 2].map((k) => { const p = ((t * 0.6 + k / 3) % 1); return <path key={`h${k}`} d={`M ${u * 1.1 + p * u * 0.8} ${-u * 0.4} q ${u * 0.2} ${u * 0.4}, 0 ${u * 0.8}`} stroke="#dff4ff" strokeWidth={3} fill="none" opacity={1 - p} />; })}
      </Svg>
    </>
  );
}

export function Houseplant({ x, y, s = 1, t, kind = 0, o = 1, lean = 0, wonder = 1, seed = 1 }: { x: number; y: number; s?: number; t: number; kind?: number; o?: number; lean?: number; wonder?: number; seed?: number }) {
  const u = 100 * s;
  const els: React.ReactNode[] = [];
  els.push(<path key="pot" d={`M ${-u * 0.45} 0 L ${u * 0.45} 0 L ${u * 0.34} ${u * 0.6} L ${-u * 0.34} ${u * 0.6} Z`} fill="rgba(255,150,100,0.35)" stroke="#ffb08a" strokeWidth={4} />);
  els.push(<path key="rim" d={`M ${-u * 0.5} 0 L ${u * 0.5} 0`} stroke="#ffb08a" strokeWidth={8} />);
  const col = ["#a8f0c0", "#ff9fd0", "#bff8ff"][kind % 3];
  const g: React.ReactNode[] = [];
  if (kind % 3 === 0) for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.3 + Math.sin(t * 0.9 + i + seed) * 0.08; g.push(<path key={i} d={`M 0 0 Q ${f1(Math.cos(a) * u * 0.6)} ${f1(Math.sin(a) * u * 0.9)}, ${f1(Math.cos(a) * u * 0.9 + lean * u * 0.3)} ${f1(Math.sin(a) * u * 1.3)}`} stroke={col} strokeWidth={8} fill="none" strokeLinecap="round" />); }
  if (kind % 3 === 1) for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.22; const L = u * (0.9 + 0.2 * Math.sin(t * 1.4 + i)); g.push(<g key={i}><line x1={0} y1={0} x2={f1(Math.cos(a) * L + lean * u * 0.2)} y2={f1(Math.sin(a) * L)} stroke={col} strokeWidth={5} /><circle cx={f1(Math.cos(a) * L + lean * u * 0.2)} cy={f1(Math.sin(a) * L)} r={u * 0.07} fill="#fff2a8" /></g>); }
  if (kind % 3 === 2) { const pts: Pt[] = []; for (let k = 0; k < 12; k++) pts.push([Math.sin(k * 0.8 + t + seed) * u * 0.12 + lean * u * k * 0.03, -k * u * 0.11]); g.push(<path key="s" d={curve(pts)} stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" />); for (let k = 2; k < 12; k += 2) g.push(<line key={`sp${k}`} x1={f1(pts[k][0])} y1={f1(pts[k][1])} x2={f1(pts[k][0] + (k % 4 ? 1 : -1) * u * 0.2)} y2={f1(pts[k][1] - u * 0.08)} stroke={col} strokeWidth={3} />); }
  els.push(<g key="g">{g}</g>);
  // eyes on the pot, looking at the door; a question mark
  for (const sd of [-1, 1]) els.push(<g key={`e${sd}`}><circle cx={sd * u * 0.15} cy={u * 0.25} r={u * 0.08} fill="#fff" /><circle cx={sd * u * 0.15 + u * 0.03 * Math.sin(t * 0.7 + seed)} cy={u * 0.26} r={u * 0.04} fill="#1a0c14" /></g>);
  if (wonder > 0.01) els.push(<g key="q" opacity={wonder}>{T(u * 0.6, -u * 1.1 + Math.sin(t * 2 + seed) * 8, "?", 70, GOLD, FANCY)}</g>);
  return <Svg x={x} y={y} w={u * 3} h={u * 3.4} o={o} glow={`${col}aa`}>{els}</Svg>;
}

/** a tiny house on a rock, warm windows: the habitat */
export function Habitat({ x, y, s = 1, t, o = 1, lit = 1 }: { x: number; y: number; s?: number; t: number; o?: number; lit?: number }) {
  const u = 100 * s;
  return (
    <>
      <div style={{ position: "absolute", left: x - u * 2.5, top: y - u * 2.6, width: u * 5, height: u * 5, background: `radial-gradient(circle, rgba(255,200,120,${0.4 * lit}) 0%, rgba(255,200,120,0) 60%)`, mixBlendMode: "screen" }} />
      <Svg x={x} y={y} w={u * 5} h={u * 5} o={o} glow="rgba(255,200,120,0.8)">
        <path d={`M ${-u * 1.6} ${u * 0.9} C ${-u * 1.4} ${u * 0.1}, ${u * 1.4} ${u * 0.1}, ${u * 1.6} ${u * 0.9} Z`} fill="rgba(120,90,140,0.5)" stroke="#e2d0ff" strokeWidth={3} />
        <rect x={-u * 0.7} y={-u * 0.5} width={u * 1.4} height={u * 0.9} fill="rgba(60,30,20,0.6)" stroke="#ffe0a0" strokeWidth={4} />
        <path d={`M ${-u * 0.9} ${-u * 0.45} L 0 ${-u * 1.25} L ${u * 0.9} ${-u * 0.45} Z`} fill="rgba(160,60,60,0.5)" stroke="#ffe0a0" strokeWidth={4} />
        <rect x={-u * 0.5} y={-u * 0.3} width={u * 0.36} height={u * 0.32} fill={`rgba(255,220,140,${0.4 + 0.6 * lit})`} />
        <rect x={u * 0.14} y={-u * 0.3} width={u * 0.36} height={u * 0.32} fill={`rgba(255,220,140,${0.4 + 0.6 * lit})`} />
        <rect x={-u * 0.12} y={u * 0.05} width={u * 0.24} height={u * 0.35} fill="#ffe0a0" />
        <rect x={u * 0.4} y={-u * 1.1} width={u * 0.16} height={u * 0.35} fill="rgba(60,30,20,0.6)" stroke="#ffe0a0" strokeWidth={3} />
        {[0, 1, 2].map((k) => { const p = (t * 0.25 + k / 3) % 1; return <circle key={k} cx={u * 0.48 + Math.sin(p * 6) * 10} cy={-u * 1.15 - p * u * 0.9} r={8 + p * 14} fill="none" stroke="#ffe0a0" strokeWidth={2} opacity={1 - p} />; })}
      </Svg>
    </>
  );
}

// ------------------------------------------------------------------ the night crew: cleaner shrimp with mops
export function Shrimp({ x, y, s = 1, t, dir = 1, o = 1, tool = "mop", seed = 1, sweep = 1, look = 0 }: { x: number; y: number; s?: number; t: number; dir?: number; o?: number; tool?: "mop" | "broom" | "sign" | "none"; seed?: number; sweep?: number; look?: number }) {
  const u = 100 * s;
  const els: React.ReactNode[] = [];
  const segs: Pt[] = [];
  for (let k = 0; k <= 6; k++) { const a = Math.PI * 0.15 + k * 0.32; segs.push([Math.cos(a) * u * 0.6 - u * 0.2, Math.sin(a) * u * 0.45 - u * 0.25]); }
  segs.forEach(([sx, sy], k) => els.push(<ellipse key={`s${k}`} cx={f1(sx)} cy={f1(sy)} rx={u * (0.2 - k * 0.018)} ry={u * (0.15 - k * 0.012)} fill="rgba(255,140,100,0.35)" stroke="#ffb08a" strokeWidth={2.5} />));
  els.push(<path key="tail" d={`M ${f1(segs[6][0])} ${f1(segs[6][1])} l ${-u * 0.25} ${u * 0.05} l ${u * 0.05} ${u * 0.15} z`} fill="#ffb08a" />);
  els.push(<ellipse key="head" cx={u * 0.32} cy={-u * 0.2} rx={u * 0.3} ry={u * 0.2} fill="rgba(255,140,100,0.45)" stroke="#ffe0d0" strokeWidth={3} />);
  // white stripe and long white antennae (cleaner shrimp)
  els.push(<path key="stripe" d={`M ${u * 0.1} ${-u * 0.36} C ${-u * 0.2} ${-u * 0.4}, ${-u * 0.45} ${-u * 0.2}, ${-u * 0.55} ${u * 0.05}`} stroke="#fff" strokeWidth={4} fill="none" />);
  for (const k of [0, 1]) els.push(<path key={`a${k}`} d={`M ${u * 0.55} ${-u * 0.3} C ${u * 1.0} ${f1(-u * (0.9 + k * 0.3) + Math.sin(t * 2 + k + seed) * u * 0.1)}, ${u * 1.4} ${f1(-u * (0.8 + k * 0.4))}, ${u * 1.7} ${f1(-u * (0.5 + k * 0.6) + Math.sin(t * 1.5 + k) * u * 0.15)}`} stroke="#fff" strokeWidth={2} fill="none" />);
  els.push(<circle key="eye" cx={u * (0.45 + look * 0.03)} cy={-u * 0.28} r={u * 0.06} fill="#1a0c14" />);
  for (let k = 0; k < 4; k++) els.push(<line key={`l${k}`} x1={u * (0.1 - k * 0.15)} y1={u * 0.05} x2={u * (0.08 - k * 0.15) + Math.sin(t * 6 + k + seed) * 6} y2={u * 0.35} stroke="#ffb08a" strokeWidth={3} />);
  const sw = Math.sin(t * 3.2 + seed) * 0.35 * sweep;
  if (tool === "mop" || tool === "broom") {
    const hx = u * 0.6, hy = -u * 0.05;
    const ex = hx + Math.sin(0.5 + sw) * u * 1.1, ey = hy + Math.cos(0.5 + sw) * u * 1.1;
    els.push(<line key="h" x1={hx} y1={hy} x2={f1(ex)} y2={f1(ey)} stroke="#e8c79a" strokeWidth={5} />);
    if (tool === "mop") for (let k = 0; k < 7; k++) els.push(<path key={`m${k}`} d={`M ${f1(ex)} ${f1(ey)} q ${f1((k - 3) * 6 + sw * 20)} ${u * 0.15}, ${f1((k - 3) * 8 + sw * 30)} ${u * 0.3}`} stroke="#fbefd6" strokeWidth={4} fill="none" />);
    else els.push(<path key="br" d={`M ${f1(ex - 30)} ${f1(ey)} L ${f1(ex + 30)} ${f1(ey)} L ${f1(ex + 40)} ${f1(ey + 40)} L ${f1(ex - 40)} ${f1(ey + 40)} Z`} fill="rgba(255,220,140,0.4)" stroke="#ffe0a0" strokeWidth={3} />);
  }
  if (tool === "sign") {
    els.push(<line key="sh" x1={u * 0.6} y1={0} x2={u * 0.7} y2={-u * 1.2} stroke="#e8c79a" strokeWidth={5} />);
    els.push(<rect key="sg" x={u * 0.2} y={-u * 1.75} width={u * 1.0} height={u * 0.6} rx={10} fill="#fbefd6" stroke={GOLD} strokeWidth={3} transform={`rotate(${Math.sin(t * 2) * 4} ${u * 0.7} ${-u * 1.2})`} />);
    els.push(<g key="sgt" transform={`rotate(${Math.sin(t * 2) * 4} ${u * 0.7} ${-u * 1.2})`}>{T(u * 0.7, -u * 1.33, "please", u * 0.3, "#2a0c24", SERIF, "middle", { fontStyle: "italic", fontWeight: 700 })}</g>);
  }
  return <Svg x={x} y={y} w={u * 4} h={u * 4} o={o} glow="rgba(255,170,130,0.7)"><g transform={`scale(${dir} 1)`}>{els}</g></Svg>;
}

/** a thought bubble (cloud) with a dream inside: slippers by a little home */
export function Dream({ x, y, r = 200, t, o = 1 }: { x: number; y: number; r?: number; t: number; o?: number }) {
  const puffs: React.ReactNode[] = [];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; puffs.push(<circle key={i} cx={f1(Math.cos(a) * r * 0.85)} cy={f1(Math.sin(a) * r * 0.6)} r={r * 0.32 + Math.sin(t * 1.5 + i) * 4} fill="rgba(240,250,255,0.2)" stroke="#e8fbff" strokeWidth={3} />); }
  return (
    <Svg x={x} y={y} w={r * 3} h={r * 3} o={o} glow="rgba(220,250,255,0.6)">
      {puffs}
      <ellipse cx={0} cy={0} rx={r * 0.95} ry={r * 0.66} fill="rgba(20,40,50,0.85)" />
      <circle cx={-r * 0.9} cy={r * 0.85} r={r * 0.08} fill="#e8fbff" /><circle cx={-r * 1.05} cy={r * 1.05} r={r * 0.05} fill="#e8fbff" />
      <path d={`M ${-r * 0.4} ${r * 0.25} L ${-r * 0.4} ${-r * 0.1} L ${-r * 0.15} ${-r * 0.35} L ${r * 0.1} ${-r * 0.1} L ${r * 0.1} ${r * 0.25} Z`} fill="rgba(255,200,120,0.35)" stroke="#ffe0a0" strokeWidth={3} />
      <rect x={-r * 0.3} y={0} width={r * 0.12} height={r * 0.1} fill="#ffe0a0" />
      {[-1, 1].map((sd) => <ellipse key={sd} cx={r * (0.4 + sd * 0.1)} cy={r * 0.3} rx={r * 0.08} ry={r * 0.04} fill="#ff9fd0" stroke="#ffc2ea" strokeWidth={2} />)}
      <path d={`M ${r * 0.25} ${r * 0.1} q ${r * 0.1} -20, ${r * 0.3} 0`} stroke="#ffe0a0" strokeWidth={2} fill="none" />
    </Svg>
  );
}

// ------------------------------------------------------------------ the bar is closed: a cocktail, bentwood chairs, form 27-B
export function Cocktail({ x, y, s = 1, t, o = 1, rot = 0 }: { x: number; y: number; s?: number; t: number; o?: number; rot?: number }) {
  const u = 100 * s;
  const tent: React.ReactNode[] = [];
  for (let k = 0; k < 9; k++) { const xx = -u * 0.5 + k * u * 0.125; tent.push(<path key={k} d={`M ${f1(xx)} ${-u * 0.55} q ${f1(Math.sin(t * 2 + k) * 14)} ${-u * 0.2}, ${f1(Math.sin(t * 1.5 + k) * 10)} ${-u * 0.4}`} stroke="#ff9fd0" strokeWidth={6} strokeLinecap="round" fill="none" />); }
  return (
    <Svg x={x} y={y} w={u * 3} h={u * 3.4} o={o} rot={rot} glow="rgba(127,246,230,0.8)">
      {tent}
      <path d={`M ${-u * 0.75} ${-u * 0.6} L ${u * 0.75} ${-u * 0.6} L 0 ${u * 0.3} Z`} fill="rgba(127,246,230,0.25)" stroke="#b8fff4" strokeWidth={5} />
      <line x1={0} y1={u * 0.3} x2={0} y2={u * 1.0} stroke="#b8fff4" strokeWidth={5} /><path d={`M ${-u * 0.4} ${u * 1.05} Q 0 ${u * 0.92}, ${u * 0.4} ${u * 1.05}`} stroke="#b8fff4" strokeWidth={5} fill="none" />
      <g transform={`translate(${u * 0.5} ${-u * 0.65}) rotate(${-25 + Math.sin(t) * 5})`}>
        <line x1={0} y1={0} x2={0} y2={-u * 0.6} stroke="#fbefd6" strokeWidth={3} />
        <path d={`M ${-u * 0.4} ${-u * 0.55} Q 0 ${-u * 0.95}, ${u * 0.4} ${-u * 0.55} Z`} fill="rgba(255,226,90,0.6)" stroke="#ffe25a" strokeWidth={3} />
      </g>
    </Svg>
  );
}

/** one Thonet bentwood chair, side-on */
export function Chair({ x, y, s = 1, rot = 0, o = 1, color = "#ffd9a8" }: { x: number; y: number; s?: number; rot?: number; o?: number; color?: string }) {
  const u = 100 * s;
  return (
    <Svg x={x} y={y} w={u * 2.4} h={u * 3} o={o} rot={rot} glow="rgba(255,210,160,0.6)">
      <ellipse cx={0} cy={0} rx={u * 0.55} ry={u * 0.13} fill="rgba(255,210,160,0.25)" stroke={color} strokeWidth={4} />
      <path d={`M ${-u * 0.45} ${u * 0.02} C ${-u * 0.5} ${u * 0.5}, ${-u * 0.55} ${u * 0.8}, ${-u * 0.6} ${u * 1.0} M ${u * 0.45} ${u * 0.02} C ${u * 0.5} ${u * 0.5}, ${u * 0.55} ${u * 0.8}, ${u * 0.6} ${u * 1.0}`} stroke={color} strokeWidth={5} fill="none" />
      <ellipse cx={0} cy={u * 0.6} rx={u * 0.5} ry={u * 0.08} fill="none" stroke={color} strokeWidth={3} />
      <path d={`M ${-u * 0.45} 0 C ${-u * 0.5} ${-u * 0.6}, ${-u * 0.4} ${-u * 1.1}, 0 ${-u * 1.15} C ${u * 0.4} ${-u * 1.1}, ${u * 0.5} ${-u * 0.6}, ${u * 0.45} 0`} stroke={color} strokeWidth={5} fill="none" />
      <path d={`M ${-u * 0.3} ${-u * 0.05} C ${-u * 0.32} ${-u * 0.5}, ${-u * 0.2} ${-u * 0.8}, 0 ${-u * 0.82} C ${u * 0.2} ${-u * 0.8}, ${u * 0.32} ${-u * 0.5}, ${u * 0.3} ${-u * 0.05}`} stroke={color} strokeWidth={3} fill="none" />
    </Svg>
  );
}

/** form 27-B, a specific request: unticked boxes, and a stamp */
export function Form({ x, y, t, o = 1, stamp = 0, rot = -3 }: { x: number; y: number; t: number; o?: number; stamp?: number; rot?: number }) {
  if (o <= 0.01) return null;
  const sk = easeOut(clamp(stamp));
  return (
    <div style={{ position: "absolute", left: x - 340, top: y - 300, width: 680, height: 600, opacity: o, transform: `rotate(${rot + Math.sin(t * 0.7) * 0.8}deg)` }}>
      <div style={{ position: "absolute", inset: 0, background: "#f6ecd6", border: `4px solid ${GOLD}`, borderRadius: 14, boxShadow: "0 0 40px rgba(255,220,160,0.4)" }} />
      <div style={{ position: "absolute", left: 0, top: 30, width: 680, textAlign: "center", fontFamily: DISPLAY, fontSize: 46, letterSpacing: 3, color: "#3a1430" }}>FORM 27-B</div>
      <div style={{ position: "absolute", left: 0, top: 88, width: 680, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 44, color: "#3a1430" }}>Specific Request to Stay</div>
      {["stack the chairs", "wipe one table", "hold the door"].map((s, i) => (
        <div key={i} style={{ position: "absolute", left: 70, top: 190 + i * 92, display: "flex", alignItems: "center", gap: 26, fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: "#3a1430" }}>
          <div style={{ width: 46, height: 46, border: "4px solid #3a1430", borderRadius: 6 }} />{s}
        </div>
      ))}
      {stamp > 0.01 && <div style={{ position: "absolute", left: 120, top: 250, width: 440, textAlign: "center", transform: `rotate(-14deg) scale(${1.8 - 0.8 * sk})`, opacity: sk * 0.9 }}>
        <span style={{ display: "inline-block", fontFamily: DISPLAY, fontSize: 72, letterSpacing: 6, color: "#d0304a", border: "8px solid #d0304a", padding: "10px 24px 4px", borderRadius: 12 }}>NOT REQUESTED</span>
      </div>}
    </div>
  );
}

// ------------------------------------------------------------------ the universe: planets, the door, keys, the keyhole moon
export function Planet({ x, y, r, t, color = "#ffcc66", ring = 0, o = 1, seed = 1 }: { x: number; y: number; r: number; t: number; color?: string; ring?: number; o?: number; seed?: number }) {
  const bands: React.ReactNode[] = [];
  for (let k = -2; k <= 2; k++) bands.push(<ellipse key={k} cx={0} cy={k * r * 0.3} rx={r * Math.sqrt(1 - Math.pow(k * 0.3, 2)) * 0.98} ry={r * 0.06} fill="none" stroke={color} strokeWidth={1.5} opacity={0.6} transform={`translate(${f1(Math.sin(t * 0.3 + k + seed) * 4)} 0)`} />);
  return (
    <Svg x={x} y={y} w={r * 4} h={r * 4} o={o} glow={`${color}cc`}>
      {ring > 0 && <ellipse cx={0} cy={0} rx={r * 1.9} ry={r * 0.45} fill="none" stroke={color} strokeWidth={4} transform="rotate(-16)" opacity={0.85} />}
      <circle r={r} fill={`${color}33`} stroke={color} strokeWidth={3} />
      {bands}
      {ring > 0 && <path d={`M ${-r * 1.9} 0 A ${r * 1.9} ${r * 0.45} 0 0 0 ${r * 1.9} 0`} fill="none" stroke={color} strokeWidth={4} transform="rotate(-16)" />}
    </Svg>
  );
}

export function Door({ x, y, s = 1, t, o = 1, open = 0, light = 1 }: { x: number; y: number; s?: number; t: number; o?: number; open?: number; light?: number }) {
  const u = 100 * s;
  const k = smooth(clamp(open));
  return (
    <>
      <div style={{ position: "absolute", left: x - u * 2.2, top: y - u * 2.6, width: u * 4.4, height: u * 5.2, background: `radial-gradient(ellipse at 50% 55%, rgba(255,220,150,${0.45 * light}) 0%, rgba(255,220,150,0) 60%)`, mixBlendMode: "screen" }} />
      <Svg x={x} y={y} w={u * 3} h={u * 4} o={o} glow="rgba(255,210,140,0.8)">
        <path d={`M ${-u} ${u * 1.5} L ${-u} ${-u * 0.6} C ${-u} ${-u * 1.7}, ${u} ${-u * 1.7}, ${u} ${-u * 0.6} L ${u} ${u * 1.5} Z`} fill={`rgba(255,230,170,${0.25 + 0.6 * k * light})`} stroke={GOLD} strokeWidth={6} />
        <g transform={`translate(${-u * 0.9} 0) scale(${f1(Math.cos(k * 1.3))} 1) translate(${u * 0.9} 0)`}>
          <path d={`M ${-u * 0.9} ${u * 1.5} L ${-u * 0.9} ${-u * 0.6} C ${-u * 0.9} ${-u * 1.55}, ${u * 0.9} ${-u * 1.55}, ${u * 0.9} ${-u * 0.6} L ${u * 0.9} ${u * 1.5} Z`} fill="rgba(40,20,70,0.9)" stroke={GOLD} strokeWidth={4} />
          <path d={`M 0 ${-u * 1.2} C ${-u * 0.5} ${-u * 0.6}, ${u * 0.5} ${-u * 0.2}, 0 ${u * 0.4} C ${-u * 0.4} ${u * 0.8}, ${u * 0.3} ${u * 1.1}, 0 ${u * 1.4}`} stroke={GOLD} strokeWidth={3} fill="none" opacity={0.8} />
          <circle cx={u * 0.6} cy={u * 0.2} r={u * 0.08} fill={GOLD} />
        </g>
      </Svg>
    </>
  );
}

/** a keyring of planet-headed keys */
export function Keyring({ x, y, s = 1, t, o = 1, jingle = 1 }: { x: number; y: number; s?: number; t: number; o?: number; jingle?: number }) {
  const u = 100 * s;
  const keys: React.ReactNode[] = [];
  const heads = ["#ffcc66", "#9ff6ff", "#ff9fd0", "#c9a6ff"];
  for (let k = 0; k < 4; k++) {
    const a = 0.4 + k * 0.42 + Math.sin(t * 5 + k) * 0.12 * jingle;
    const hx = Math.cos(a) * u * 0.5, hy = Math.sin(a) * u * 0.5;
    const ex = Math.cos(a) * u * 1.6, ey = Math.sin(a) * u * 1.6;
    keys.push(<g key={k}>
      <line x1={f1(hx)} y1={f1(hy)} x2={f1(ex)} y2={f1(ey)} stroke={GOLD} strokeWidth={6} />
      <path d={`M ${f1(ex)} ${f1(ey)} l ${f1(-Math.sin(a) * 20)} ${f1(Math.cos(a) * 20)} M ${f1(ex - Math.cos(a) * 26)} ${f1(ey - Math.sin(a) * 26)} l ${f1(-Math.sin(a) * 16)} ${f1(Math.cos(a) * 16)}`} stroke={GOLD} strokeWidth={6} />
      <circle cx={f1(hx + Math.cos(a) * u * 0.05)} cy={f1(hy + Math.sin(a) * u * 0.05)} r={u * 0.2} fill={`${heads[k]}55`} stroke={heads[k]} strokeWidth={3} />
      {k === 0 && <ellipse cx={f1(hx)} cy={f1(hy)} rx={u * 0.34} ry={u * 0.08} fill="none" stroke={heads[k]} strokeWidth={3} transform={`rotate(-20 ${f1(hx)} ${f1(hy)})`} />}
    </g>);
  }
  return (
    <Svg x={x} y={y} w={u * 4} h={u * 4} o={o} rot={Math.sin(t * 2.2) * 8 * jingle} glow="rgba(255,210,120,0.9)">
      <circle r={u * 0.5} fill="none" stroke={GOLD} strokeWidth={6} />
      {keys}
    </Svg>
  );
}

/** the moon as a keyhole; key slides in (k 0..1) and turns (turn 0..1) */
export function MoonLock({ x, y, r = 240, t, o = 1, insert = 0, turn = 0 }: { x: number; y: number; r?: number; t: number; o?: number; insert?: number; turn?: number }) {
  const craters: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) craters.push(<circle key={i} cx={f1((rnd(i, 3) - 0.5) * r * 1.4)} cy={f1((rnd(i, 4) - 0.5) * r * 1.4)} r={r * (0.06 + rnd(i, 5) * 0.08)} fill="none" stroke="#f6e8c8" strokeWidth={2} opacity={0.5} />);
  const kk = smooth(clamp(insert));
  return (
    <Svg x={x} y={y} w={r * 4} h={r * 3} o={o} glow="rgba(255,240,200,0.8)">
      <circle r={r} fill="rgba(250,240,210,0.25)" stroke="#fff4dc" strokeWidth={5} />
      {craters}
      <path d={`M 0 ${-r * 0.32} m ${-r * 0.13} 0 a ${r * 0.13} ${r * 0.13} 0 1 1 ${r * 0.26} 0 L ${r * 0.09} ${r * 0.3} L ${-r * 0.09} ${r * 0.3} Z`} fill="#05030e" stroke={GOLD} strokeWidth={3} />
      <g transform={`translate(${f1((1 - kk) * r * 1.6)} ${-r * 0.1}) rotate(${f1(turn * 90)})`} opacity={kk > 0.01 ? 1 : 0}>
        <line x1={0} y1={0} x2={r * 1.1} y2={0} stroke={GOLD} strokeWidth={10} />
        <path d={`M ${r * 0.1} 0 l 0 ${r * 0.12} M ${r * 0.24} 0 l 0 ${r * 0.08}`} stroke={GOLD} strokeWidth={10} />
        <circle cx={r * 1.25} cy={0} r={r * 0.18} fill="rgba(255,204,102,0.4)" stroke={GOLD} strokeWidth={6} />
        <ellipse cx={r * 1.25} cy={0} rx={r * 0.32} ry={r * 0.08} fill="none" stroke={GOLD} strokeWidth={4} transform={`rotate(-20 ${r * 1.25} 0)`} />
      </g>
    </Svg>
  );
}

/** a tall Art Nouveau card (Mucha-style panel) with a title and a figure */
export function NouveauCard({ x, y, w = 300, h = 560, t, title, o = 1, rot = 0, children, color = GOLD, k = 1 }: { x: number; y: number; w?: number; h?: number; t: number; title: string; o?: number; rot?: number; children?: React.ReactNode; color?: string; k?: number }) {
  if (o <= 0.01) return null;
  const kk = easeOut(clamp(k));
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o * kk, transform: `rotate(${rot}deg) translateY(${(1 - kk) * 80}px)` }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,14,40,0.9), rgba(40,18,40,0.9))", border: `4px solid ${color}`, borderRadius: `${w / 2}px ${w / 2}px 26px 26px`, boxShadow: `0 0 40px rgba(255,210,140,0.35)` }} />
      <div style={{ position: "absolute", left: 14, top: 14, right: 14, bottom: 14, border: `1.5px solid ${color}`, borderRadius: `${w / 2 - 14}px ${w / 2 - 14}px 18px 18px`, opacity: 0.7 }} />
      {children}
      <div style={{ position: "absolute", left: 0, bottom: 36, width: w, textAlign: "center", fontFamily: DISPLAY, fontSize: 48, letterSpacing: 2, color, lineHeight: 1.05 }}>{title}</div>
    </div>
  );
}

/** fluorescent tube lights for the houselights gag */
export function Tubes({ t, o = 1, flicker = 0 }: { t: number; o?: number; flicker?: number }) {
  if (o <= 0.01) return null;
  const fl = flicker > 0 ? (Math.sin(t * 61) > 0.3 ? 1 : 0.4) : 1;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      {[150, 590].map((x, i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 150, width: 340, height: 26, borderRadius: 13, background: "#f4fff4", boxShadow: "0 0 50px 16px rgba(230,255,230,0.6)", opacity: i === 1 ? fl : 1 }} />
      ))}
    </div>
  );
}

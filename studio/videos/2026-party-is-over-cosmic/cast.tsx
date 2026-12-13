// The Party Is Over (Cosmic Tide): the characters. Flat, bold, rounded 70s shapes with dark ink outlines,
// every part moving on its own incommensurate rhythm so nothing loops.
import React from "react";
import { CORAL, CREAM, Glow, INK, MAGENTA, MUSTARD, ORANGE, Pt, Svg, TEAL, VIOLET, blob, clamp, curve, pulse, rnd, sinceBeat } from "./lib";

// ------------------------------------------------------------------ Shelly: the last guest, a hermit crab whose shell is a house
export type Pose = "dance" | "walk" | "cling" | "float" | "hide" | "reach" | "wave" | "sleep" | "sit" | "fall";
/** Shelly, standing at (x, y) (its feet), size s (1 = about 260 px tall). window: 0 dark .. 1 lit */
export function Shelly({ x, y, s = 1, t, pose = "dance", dir = 1, window: win = 0, o = 1, rot = 0, look = 0, coat = 0, smoke = 1 }: { x: number; y: number; s?: number; t: number; pose?: Pose; dir?: number; window?: number; o?: number; rot?: number; look?: number; coat?: number; smoke?: number }) {
  if (o <= 0.01) return null;
  const beat = pose === "dance" ? Math.exp(-Math.min(sinceBeat(t), 1) * 7) : 0;
  const bob = pose === "dance" ? -beat * 14 : pose === "walk" ? -Math.abs(Math.sin(t * 9)) * 6 : pose === "float" || pose === "fall" ? Math.sin(t * 1.6) * 6 : 0;
  const hidden = pose === "hide" || pose === "sleep" ? 1 : 0;
  const walk = pose === "walk" ? t * 9 : 0;
  const legs = [-1, -0.35, 0.35, 1].map((k, i) => {
    const sw = pose === "walk" ? Math.sin(walk + i * 1.6) * 10 : pose === "float" || pose === "fall" ? Math.sin(t * 2 + i) * 8 : 0;
    const lift = pose === "walk" ? Math.max(0, Math.sin(walk + i * 1.6)) * 8 : 0;
    const bx = 20 + k * 34, by = -42;
    const fx = bx + k * 16 + sw, fy = pose === "float" || pose === "fall" ? 8 : -lift;
    return <path key={i} d={`M ${bx} ${by} Q ${bx + k * 22} ${by - 12} ${fx} ${fy}`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />;
  });
  const legsFill = [-1, -0.35, 0.35, 1].map((k, i) => {
    const sw = pose === "walk" ? Math.sin(walk + i * 1.6) * 10 : pose === "float" || pose === "fall" ? Math.sin(t * 2 + i) * 8 : 0;
    const lift = pose === "walk" ? Math.max(0, Math.sin(walk + i * 1.6)) * 8 : 0;
    const bx = 20 + k * 34, by = -42;
    const fx = bx + k * 16 + sw, fy = pose === "float" || pose === "fall" ? 8 : -lift;
    return <path key={i} d={`M ${bx} ${by} Q ${bx + k * 22} ${by - 12} ${fx} ${fy}`} stroke="#ff6a4a" strokeWidth={7} fill="none" strokeLinecap="round" />;
  });
  // claws: angle by pose
  const clawUp = pose === "dance" ? [Math.sin(t * 5.6) * 25 - 60, Math.sin(t * 5.6 + 3.1) * 25 - 55] : pose === "wave" ? [-70 + Math.sin(t * 9) * 25, 10] : pose === "reach" || pose === "cling" ? [-5, 15] : pose === "fall" ? [-100, -95] : [15, 25];
  const claw = (side: number, ang: number, big: number) => {
    const ox = 52 + side * 4, oy = -78 + side * 10;
    const len = (pose === "reach" || pose === "cling" ? 70 : 52) * big;
    const pinch = pose === "cling" ? 0.1 : 0.45 + 0.35 * Math.sin(t * 4 + side);
    return (
      <g transform={`translate(${ox} ${oy}) rotate(${ang})`}>
        <path d={`M 0 0 L ${len} 0`} stroke={INK} strokeWidth={15} strokeLinecap="round" />
        <path d={`M 0 0 L ${len} 0`} stroke="#ff6a4a" strokeWidth={8} strokeLinecap="round" />
        <g transform={`translate(${len} 0)`}>
          <path d={`M 0 0 Q ${22 * big} ${-26 * big} ${42 * big} ${-10 * big - pinch * 10} L ${16 * big} 2 Z`} fill="#ff5a3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M 0 0 Q ${22 * big} ${20 * big} ${38 * big} ${8 * big + pinch * 12} L ${14 * big} 0 Z`} fill="#ff7a5a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </g>
    );
  };
  const eyeLook = look + Math.sin(t * 0.7) * 0.3;
  const stalk = (k: number) => {
    const sx = 58 + k * 22, sy = -92 + hidden * 40;
    const tip: Pt = [sx + 6 + Math.sin(t * 2.3 + k) * 5, sy - 44 + Math.cos(t * 1.9 + k) * 4];
    return (
      <g key={k}>
        <path d={`M ${sx} ${sy} Q ${sx + 4} ${sy - 24} ${tip[0]} ${tip[1]}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
        <path d={`M ${sx} ${sy} Q ${sx + 4} ${sy - 24} ${tip[0]} ${tip[1]}`} stroke="#ff6a4a" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={tip[0]} cy={tip[1]} r={14} fill="#fffdf6" stroke={INK} strokeWidth={4} />
        {pose === "sleep" ? <path d={`M ${tip[0] - 9} ${tip[1]} Q ${tip[0]} ${tip[1] + 6} ${tip[0] + 9} ${tip[1]}`} stroke={INK} strokeWidth={4} fill="none" />
          : <circle cx={tip[0] + eyeLook * 5} cy={tip[1] + 2} r={7} fill={INK} />}
      </g>
    );
  };
  const lit = clamp(win);
  const smokeN = smoke > 0 ? [0, 1, 2] : [];
  return (
    <>
      {lit > 0.02 && <Glow x={x - 18 * s * dir} y={y - 150 * s} r={170 * s} color="255,200,110" o={0.55 * lit * o} />}
      <Svg x={x} y={y - 120 * s} w={420} h={420} scale={s} sx={dir} rot={rot} o={o}>
        <g transform={`translate(-40 ${120 + bob})`}>
          {/* body and legs (behind the shell) */}
          <g opacity={1 - hidden}>
            {legs}{legsFill}
            <ellipse cx={46} cy={-64} rx={40} ry={32} fill="#ff6a4a" stroke={INK} strokeWidth={6} />
            <ellipse cx={52} cy={-72} rx={18} ry={10} fill="#ffa080" opacity={0.7} />
          </g>
          {/* the shell-house */}
          <g transform="translate(-22 -112)">
            <ellipse cx={8} cy={12} rx={98} ry={90} fill={MAGENTA} />
            <path d="M -88 30 C -100 -60, -20 -110, 50 -80 C 110 -55, 108 40, 60 78 C 10 112, -80 96, -88 30 Z" fill="url(#shellgrad)" stroke={INK} strokeWidth={7} />
            <defs>
              <linearGradient id="shellgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe08a" /><stop offset="55%" stopColor={MUSTARD} /><stop offset="100%" stopColor={ORANGE} /></linearGradient>
            </defs>
            {/* the spiral */}
            <path d="M 8 0 C 30 -6, 40 24, 16 34 C -14 46, -36 14, -24 -14 C -10 -48, 44 -54, 60 -18 C 76 22, 44 66, 0 66" stroke={ORANGE} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M 8 0 C 30 -6, 40 24, 16 34 C -14 46, -36 14, -24 -14 C -10 -48, 44 -54, 60 -18 C 76 22, 44 66, 0 66" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
            {/* chimney + smoke bubbles */}
            <rect x={22} y={-108} width={22} height={34} rx={3} fill="#c2641a" stroke={INK} strokeWidth={5} />
            {smokeN.map((i) => {
              const p = ((t * 0.45 + i / 3) % 1);
              return <circle key={i} cx={33 + Math.sin(t * 2 + i * 2) * 8 + p * 16} cy={-116 - p * 90} r={5 + p * 10} fill="none" stroke={CREAM} strokeWidth={3} opacity={(1 - p) * 0.8 * smoke} />;
            })}
            {/* the round window */}
            <circle cx={-34} cy={-24} r={23} fill={lit > 0.02 ? `rgb(${Math.round(30 + 225 * lit)},${Math.round(30 + 180 * lit)},${Math.round(70 + 40 * lit)})` : "#1e1a4a"} stroke={INK} strokeWidth={6} />
            <path d="M -57 -24 L -11 -24 M -34 -47 L -34 -1" stroke={INK} strokeWidth={4} />
            {/* the door and the mat */}
            <path d="M -66 72 L -66 34 Q -66 12 -46 12 Q -26 12 -26 34 L -26 72 Z" fill={TEAL} stroke={INK} strokeWidth={5} />
            <circle cx={-34} cy={46} r={3.5} fill={MUSTARD} stroke={INK} strokeWidth={1.5} />
            <rect x={-74} y={74} width={56} height={9} rx={4} fill={MAGENTA} stroke={INK} strokeWidth={3} />
          </g>
          {/* coat: a jellyfish draped over the shell */}
          {coat > 0.01 && (
            <g opacity={coat} transform={`translate(-20 ${-210 + (1 - coat) * -120})`}>
              <path d="M -100 40 C -100 -40, 100 -40, 100 40 Q 50 52 0 40 Q -50 52 -100 40 Z" fill="rgba(255,120,200,0.55)" stroke={INK} strokeWidth={5} />
              {[-70, -35, 0, 35, 70].map((cx, i) => <path key={i} d={`M ${cx} 44 q ${Math.sin(t * 3 + i) * 12} 40 0 80 t 0 70`} stroke="#ffb0e0" strokeWidth={6} fill="none" strokeLinecap="round" />)}
              <ellipse cx={-30} cy={6} rx={22} ry={10} fill="rgba(255,255,255,0.5)" />
            </g>
          )}
          {/* eyes and claws in front */}
          <g opacity={1 - hidden * 0.0}>{[0, 1].map(stalk)}</g>
          <g opacity={1 - hidden}>{claw(-1, clawUp[1], 0.75)}{claw(1, clawUp[0], 1)}</g>
          {pose === "sleep" && [0, 1, 2].map((i) => {
            const p = (t * 0.35 + i / 3) % 1;
            return <text key={i} x={60 + p * 50} y={-200 - p * 70} fontFamily="'Righteous'" fontSize={22 + p * 18} fill={CREAM} opacity={1 - p} stroke={INK} strokeWidth={1}>z</text>;
          })}
        </g>
      </Svg>
    </>
  );
}

// ------------------------------------------------------------------ the galaxy whale: a humpback whose body is a spiral galaxy
export function GalaxyWhale({ x, y, len = 900, t, dir = 1, o = 1, rot = 0, swim = 1 }: { x: number; y: number; len?: number; t: number; dir?: number; o?: number; rot?: number; swim?: number }) {
  if (o <= 0.01) return null;
  const k = len / 900;
  const fl = Math.sin(t * 1.5 * swim) * 16;      // flukes
  const fin = Math.sin(t * 1.1 * swim + 1) * 10;
  const body = "M 420 0 C 400 -70, 300 -118, 160 -120 C 20 -122, -140 -98, -260 -54 C -330 -28, -372 -14, -404 -10 L -404 10 C -372 14, -320 36, -250 60 C -130 100, 20 116, 160 110 C 310 104, 410 70, 420 0 Z";
  const arms = [0, 1, 2, 3].map((i) => {
    const a = t * 12 + i * 90;
    return <g key={i} transform={`translate(60 0) rotate(${a})`}>
      <path d="M 0 0 C 60 -10, 120 30, 140 90 C 150 120, 140 150, 120 170" stroke={i % 2 ? "rgba(255,140,220,0.6)" : "rgba(130,220,255,0.6)"} strokeWidth={26} fill="none" strokeLinecap="round" />
    </g>;
  });
  return (
    <>
      <Glow x={x} y={y} r={len * 0.55} color="160,120,255" o={0.35 * o} squash={0.45} />
      <Svg x={x} y={y} w={980} h={420} scale={k} sx={dir} rot={rot} o={o}>
        <defs>
          <radialGradient id="galaxy" cx="57%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#fff6d8" /><stop offset="10%" stopColor="#ffb0e8" /><stop offset="35%" stopColor="#6a3ad0" /><stop offset="70%" stopColor="#24166a" /><stop offset="100%" stopColor="#0c0a30" />
          </radialGradient>
          <clipPath id="whalebody"><path d={body} /></clipPath>
        </defs>
        {/* flukes */}
        <g transform={`translate(-400 0) rotate(${fl})`}>
          <path d="M 0 0 C -40 -20, -90 -90, -130 -100 C -110 -60, -120 -30, -150 -6 C -120 0, -120 0, -150 6 C -120 30, -110 60, -130 100 C -90 90, -40 20, 0 0 Z" fill="#24166a" stroke={CREAM} strokeWidth={5} />
        </g>
        <path d={body} fill="url(#galaxy)" stroke={CREAM} strokeWidth={6} />
        <g clipPath="url(#whalebody)">
          {arms}
          {Array.from({ length: 40 }).map((_, i) => {
            const sx = -380 + rnd(i, 3) * 790, sy = -110 + rnd(i, 4) * 220;
            const tw = 0.5 + 0.5 * Math.sin(t * (1 + rnd(i, 5) * 2) + i);
            return <circle key={i} cx={sx} cy={sy} r={1.5 + rnd(i, 6) * 3.5} fill="#fffbe8" opacity={0.4 + 0.6 * tw} />;
          })}
          {/* retro ventral pleats */}
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${300 - i * 10} ${40 + i * 14} C ${100} ${80 + i * 12}, ${-120} ${60 + i * 8}, ${-260} ${30 + i * 4}`} stroke={[ORANGE, MAGENTA, MUSTARD, TEAL, ORANGE][i]} strokeWidth={6} fill="none" opacity={0.75} />)}
        </g>
        {/* pectoral fin */}
        <g transform={`translate(120 70) rotate(${30 + fin})`}>
          <path d="M 0 0 C 40 30, 60 120, 30 220 C 10 160, -20 80, -20 20 Z" fill="#3a2490" stroke={CREAM} strokeWidth={5} />
          {[40, 90, 140, 190].map((yy, i) => <circle key={i} cx={i * 4 + 6} cy={yy} r={7} fill={MUSTARD} opacity={0.8} />)}
        </g>
        {/* eye */}
        <circle cx={310} cy={20} r={14} fill="#fffdf6" stroke={INK} strokeWidth={4} />
        <circle cx={314} cy={22} r={7} fill={INK} />
        <path d="M 294 4 Q 310 -6 326 4" stroke={CREAM} strokeWidth={4} fill="none" />
      </Svg>
    </>
  );
}

// ------------------------------------------------------------------ lava-lamp jellyfish: wax blobs rising inside the bell
const JC: [string, string, string][] = [[MAGENTA, ORANGE, "#ffb0e0"], [TEAL, "#8fe3c8", "#c8fff0"], [VIOLET, "#ff8ad0", "#e8c8ff"], [ORANGE, MUSTARD, "#ffe8a0"], ["#2a6ad0", "#7fc8ff", "#d8f0ff"]];
export function LavaJelly({ x, y, size = 160, t, seed = 0, hue = 0, o = 1, hat = false, rate = 1 }: { x: number; y: number; size?: number; t: number; seed?: number; hue?: number; o?: number; hat?: boolean; rate?: number }) {
  if (o <= 0.01) return null;
  const [c1, c2, c3] = JC[hue % JC.length];
  const pump = Math.sin(t * 2.2 * rate + seed);
  const sq = 1 + pump * 0.06;
  const id = `lava${seed}_${hue}`;
  const lamp = "M -60 0 C -64 -70, -40 -112, 0 -112 C 40 -112, 64 -70, 60 0 C 50 14, 30 20, 0 20 C -30 20, -50 14, -60 0 Z";
  const blobs = [0, 1, 2, 3].map((i) => {
    const p = ((t * 0.12 * rate + rnd(i, seed) + i * 0.25) % 1);
    return <path key={i} d={blob(10 + rnd(i, seed + 3) * 14, t, i + seed, 8, 0.25, 1.3)} transform={`translate(${Math.sin(t * 0.8 + i * 2 + seed) * 22} ${10 - p * 120})`} fill={c2} opacity={0.95} />;
  });
  return (
    <Svg x={x} y={y} w={220} h={360} scale={size / 160} o={o}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c3} /><stop offset="60%" stopColor={c1} /><stop offset="100%" stopColor={c1} /></linearGradient>
        <clipPath id={`${id}c`}><path d={lamp} /></clipPath>
      </defs>
      {/* tentacles: retro ribbons */}
      {[-40, -20, 0, 20, 40].map((tx, i) => {
        const pts: Pt[] = [];
        for (let j = 0; j <= 6; j++) pts.push([tx + Math.sin(t * 1.6 * rate + j * 0.8 + i + seed) * (6 + j * 4), 14 + j * 26]);
        return <g key={i}><path d={curve(pts)} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" /><path d={curve(pts)} stroke={[c1, c2, c3][i % 3]} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
      })}
      <g transform={`scale(${2 - sq}, ${sq})`}>
        <path d={lamp} fill={`url(#${id})`} stroke={INK} strokeWidth={6} />
        <g clipPath={`url(#${id}c)`}>{blobs}</g>
        <path d="M -36 -78 C -30 -96, -12 -102, 0 -100" stroke="rgba(255,255,255,0.7)" strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M -60 0 C -50 14, -30 20, 0 20 C 30 20, 50 14, 60 0" stroke={INK} strokeWidth={5} fill="none" />
      </g>
      {hat && (
        <g transform={`translate(8 -112) rotate(${-14 + Math.sin(t * 2 + seed) * 6})`}>
          <path d="M -20 4 L 0 -46 L 20 4 Z" fill={MUSTARD} stroke={INK} strokeWidth={4} />
          <path d="M -13 -14 L 13 -14 M -7 -30 L 7 -30" stroke={MAGENTA} strokeWidth={5} />
          <circle cx={0} cy={-48} r={6} fill={MAGENTA} stroke={INK} strokeWidth={3} />
        </g>
      )}
    </Svg>
  );
}

// ------------------------------------------------------------------ the disco urchin: a mirror ball with spines
export function DiscoUrchin({ x, y, r = 90, t, o = 1 }: { x: number; y: number; r?: number; t: number; o?: number }) {
  if (o <= 0.01) return null;
  const spin = t * 0.6;
  const tiles: React.ReactNode[] = [];
  for (let row = -4; row <= 4; row++) {
    const lat = (row / 5) * (Math.PI / 2);
    const ry = Math.sin(lat) * r, rr = Math.cos(lat) * r;
    const n = Math.max(4, Math.round(12 * Math.cos(lat)));
    for (let i = 0; i < n; i++) {
      const lon = (i / n) * Math.PI * 2 + spin;
      if (Math.cos(lon) < 0) continue;
      const tx = Math.sin(lon) * rr;
      const b = 0.5 + 0.5 * Math.sin(lon * 3 + t * 4 + row);
      tiles.push(<rect key={`${row}_${i}`} x={tx - 7 * Math.cos(lon)} y={ry - 6} width={14 * Math.cos(lon) + 1} height={12} fill={b > 0.85 ? "#ffffff" : b > 0.5 ? "#c8d0ff" : "#7a82c0"} stroke={INK} strokeWidth={1.2} />);
    }
  }
  return (
    <>
      <Glow x={x} y={y} r={r * 3} color="255,240,200" o={0.25 * o * (0.6 + 0.4 * pulse(t, 5))} />
      <Svg x={x} y={y} w={r * 3.4} h={r * 3.4} o={o}>
        {Array.from({ length: 18 }).map((_, i) => {
          const a = (i / 18) * Math.PI * 2 + Math.sin(t * 0.5) * 0.1;
          const l = r * (1.5 + 0.15 * Math.sin(t * 2 + i));
          return <path key={i} d={`M ${Math.cos(a) * r * 0.9} ${Math.sin(a) * r * 0.9} L ${Math.cos(a) * l} ${Math.sin(a) * l}`} stroke={i % 2 ? MAGENTA : ORANGE} strokeWidth={7} strokeLinecap="round" />;
        })}
        <circle cx={0} cy={0} r={r} fill="#3a3a7a" stroke={INK} strokeWidth={5} />
        {tiles}
        <circle cx={0} cy={0} r={r} fill="none" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => {
          const a = t * 1.7 + i * 2.1;
          const sp = 0.5 + 0.5 * Math.sin(t * 6 + i * 2);
          return <path key={i} d={`M ${Math.cos(a) * r * 0.6} ${Math.sin(a) * r * 0.5 - 14 * sp} l 0 ${28 * sp} M ${Math.cos(a) * r * 0.6 - 14 * sp} ${Math.sin(a) * r * 0.5} l ${28 * sp} 0`} stroke="#fff" strokeWidth={4} strokeLinecap="round" />;
        })}
      </Svg>
    </>
  );
}

// ------------------------------------------------------------------ a retro striped fish
export function Fish({ x, y, s = 1, t, dir = 1, color = ORANGE, stripe = MAGENTA, o = 1, seed = 0, rot = 0, pom = false, phones = false, sleep = false }: { x: number; y: number; s?: number; t: number; dir?: number; color?: string; stripe?: string; o?: number; seed?: number; rot?: number; pom?: boolean; phones?: boolean; sleep?: boolean }) {
  if (o <= 0.01) return null;
  const wag = Math.sin(t * 7 + seed) * 12;
  return (
    <Svg x={x} y={y} w={220} h={160} scale={s} sx={dir} rot={rot} o={o}>
      <g transform={`translate(-52 0) rotate(${wag})`}><path d="M 0 0 L -44 -32 Q -34 0 -44 32 Z" fill={stripe} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
      <path d="M -58 0 C -40 -46, 40 -50, 66 -6 C 70 0, 70 4, 66 8 C 40 50, -40 46, -58 0 Z" fill={color} stroke={INK} strokeWidth={5} />
      <path d="M -20 -38 C -12 -10, -12 10, -20 38 M 8 -42 C 16 -12, 16 12, 8 42" stroke={stripe} strokeWidth={10} fill="none" />
      <path d="M -6 -40 Q 10 -66 30 -40" fill={stripe} stroke={INK} strokeWidth={4} />
      {sleep ? <path d="M 36 -8 Q 44 -2 52 -8" stroke={INK} strokeWidth={4} fill="none" /> : <><circle cx={42} cy={-8} r={11} fill="#fffdf6" stroke={INK} strokeWidth={3} /><circle cx={45} cy={-7} r={5} fill={INK} /></>}
      <path d="M 56 14 Q 62 18 66 12" stroke={INK} strokeWidth={3} fill="none" />
      {phones && <g><path d="M 26 -30 C 30 -70, 70 -60, 62 -20" stroke={INK} strokeWidth={6} fill="none" /><rect x={18} y={-34} width={16} height={22} rx={6} fill={MAGENTA} stroke={INK} strokeWidth={3} /><rect x={54} y={-26} width={14} height={20} rx={6} fill={MAGENTA} stroke={INK} strokeWidth={3} /></g>}
      {pom && [0, 1].map((i) => <g key={i} transform={`translate(${i ? 30 : -20} ${46}) rotate(${Math.sin(t * 12 + i * 3) * 30})`}>{[0, 1, 2, 3, 4, 5].map((j) => <path key={j} d={`M 0 0 L ${Math.cos(j) * 24} ${Math.sin(j) * 24 + 10}`} stroke={i ? MUSTARD : TEAL} strokeWidth={6} strokeLinecap="round" />)}</g>)}
    </Svg>
  );
}

// ------------------------------------------------------------------ a seahorse (curled, retro), asleep or awake
export function Seahorse({ x, y, s = 1, t, color = MUSTARD, o = 1, dir = 1, sleep = false, seed = 0 }: { x: number; y: number; s?: number; t: number; color?: string; o?: number; dir?: number; sleep?: boolean; seed?: number }) {
  if (o <= 0.01) return null;
  const sway = Math.sin(t * 1.2 + seed) * 4;
  return (
    <Svg x={x} y={y} w={160} h={260} scale={s} sx={dir} rot={sway} o={o}>
      <path d="M 10 -100 C 40 -110, 56 -84, 40 -66 C 30 -54, 36 -40, 30 -20 C 24 10, -10 20, -12 50 C -14 80, 20 96, 28 76 C 34 60, 14 56, 10 66" stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d="M 10 -100 C 40 -110, 56 -84, 40 -66 C 30 -54, 36 -40, 30 -20 C 24 10, -10 20, -12 50 C -14 80, 20 96, 28 76 C 34 60, 14 56, 10 66" stroke={color} strokeWidth={24} fill="none" strokeLinecap="round" />
      <path d="M 40 -88 L 78 -80" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M 40 -88 L 78 -80" stroke={color} strokeWidth={7} strokeLinecap="round" />
      {[-60, -40, -20, 0, 20].map((yy, i) => <path key={i} d={`M ${30 - i * 6} ${yy} l -16 -4`} stroke={ORANGE} strokeWidth={5} strokeLinecap="round" />)}
      <path d="M 0 -110 l -6 -14 l 12 6 l 4 -14 l 6 14" stroke={MAGENTA} strokeWidth={5} fill="none" strokeLinejoin="round" />
      {sleep ? <path d="M 22 -94 Q 30 -88 38 -94" stroke={INK} strokeWidth={4} fill="none" /> : <><circle cx={30} cy={-94} r={8} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={32} cy={-93} r={4} fill={INK} /></>}
      <path d="M 44 -40 Q 60 -30 46 -14" fill={TEAL} stroke={INK} strokeWidth={4} />
    </Svg>
  );
}

// ------------------------------------------------------------------ the storytelling octopus
export function Octopus({ x, y, s = 1, t, color = VIOLET, o = 1, talk = 0, seed = 0 }: { x: number; y: number; s?: number; t: number; color?: string; o?: number; talk?: number; seed?: number }) {
  if (o <= 0.01) return null;
  const arms = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const pts: Pt[] = [];
    const base = -70 + i * 20;
    for (let j = 0; j <= 7; j++) {
      const c = j / 7;
      pts.push([base * (1 + c * 1.2) + Math.sin(t * 1.4 + i * 0.9 + j * 0.7 + seed) * 18 * c, 40 + j * 22 + Math.cos(t * 1.1 + i + j) * 6 * c]);
    }
    const tip = pts[pts.length - 1];
    return <g key={i}><path d={curve(pts)} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" /><path d={curve(pts)} stroke={color} strokeWidth={17} fill="none" strokeLinecap="round" /><circle cx={tip[0]} cy={tip[1]} r={6} fill={CORAL} /></g>;
  });
  const m = talk ? 0.3 + 0.7 * Math.abs(Math.sin(t * 9)) : 0;
  return (
    <Svg x={x} y={y} w={460} h={420} scale={s} o={o}>
      {arms}
      <path d="M -90 40 C -110 -60, -60 -130, 0 -130 C 60 -130, 110 -60, 90 40 C 60 60, -60 60, -90 40 Z" fill={color} stroke={INK} strokeWidth={7} />
      {[[-40, -80, 12], [30, -96, 9], [52, -50, 14], [-60, -30, 8], [0, -110, 6]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={MUSTARD} opacity={0.9} />)}
      <circle cx={-34} cy={-10} r={22} fill="#fffdf6" stroke={INK} strokeWidth={5} /><circle cx={-30} cy={-8} r={11} fill={INK} />
      <circle cx={34} cy={-10} r={22} fill="#fffdf6" stroke={INK} strokeWidth={5} /><circle cx={38} cy={-8} r={11} fill={INK} />
      <ellipse cx={0} cy={26} rx={16} ry={4 + m * 12} fill="#5a1030" stroke={INK} strokeWidth={4} />
      <path d="M -60 -50 Q -40 -66 -18 -54" stroke={INK} strokeWidth={5} fill="none" />
    </Svg>
  );
}

// ------------------------------------------------------------------ a gossiping clam
export function Clam({ x, y, s = 1, t, color = "#ff8ad0", o = 1, talk = 0, seed = 0, dir = 1, shut = 0 }: { x: number; y: number; s?: number; t: number; color?: string; o?: number; talk?: number; seed?: number; dir?: number; shut?: number }) {
  if (o <= 0.01) return null;
  const open = (1 - shut) * (talk ? 18 + 22 * Math.abs(Math.sin(t * 8 + seed)) : 14);
  const shell = (flip: number) => (
    <g transform={`scale(1 ${flip})`}>
      <path d="M -110 0 C -110 -70, 110 -70, 110 0 Z" fill={color} stroke={INK} strokeWidth={6} />
      {[-80, -48, -16, 16, 48, 80].map((cx, i) => <path key={i} d={`M ${cx * 0.4} -4 L ${cx} ${-50 + Math.abs(cx) * 0.18}`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
    </g>
  );
  return (
    <Svg x={x} y={y} w={260} h={200} scale={s} sx={dir} o={o}>
      <g transform={`translate(0 ${open * 0.3})`}>{shell(-1)}</g>
      <ellipse cx={0} cy={0} rx={96} ry={Math.max(2, open * 0.8)} fill="#5a1030" />
      {open > 8 && <><circle cx={-28} cy={-open * 0.1} r={9} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={-26} cy={-open * 0.1} r={4} fill={INK} /><circle cx={30} cy={-open * 0.1} r={9} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={32} cy={-open * 0.1} r={4} fill={INK} /></>}
      <circle cx={0} cy={open * 0.2} r={10} fill="#fffaf0" stroke={INK} strokeWidth={2} opacity={open > 10 ? 1 : 0} />
      <g transform={`translate(0 ${-open * 0.7})`}>{shell(1)}</g>
    </Svg>
  );
}

// ------------------------------------------------------------------ a cleaner shrimp, with a mop or a dream
export function Shrimp({ x, y, s = 1, t, dir = 1, o = 1, seed = 0, tool = "mop", sleep = false }: { x: number; y: number; s?: number; t: number; dir?: number; o?: number; seed?: number; tool?: "mop" | "broom" | "none"; sleep?: boolean }) {
  if (o <= 0.01) return null;
  const scrub = Math.sin(t * 5 + seed) * 18;
  return (
    <Svg x={x} y={y} w={300} h={240} scale={s} sx={dir} o={o}>
      {tool !== "none" && <g transform={`translate(${40 + scrub * 0.6} 10) rotate(${-20 + scrub * 0.5})`}>
        <path d="M 0 -90 L 0 70" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d="M 0 -90 L 0 70" stroke="#c2641a" strokeWidth={5} strokeLinecap="round" />
        {tool === "mop" ? [-24, -14, -4, 6, 16, 26].map((dx, i) => <path key={i} d={`M 0 70 Q ${dx} 88 ${dx * 1.2} 104`} stroke={CREAM} strokeWidth={7} fill="none" strokeLinecap="round" />)
          : <path d="M -26 70 L 26 70 L 34 104 L -34 104 Z" fill={MUSTARD} stroke={INK} strokeWidth={4} />}
      </g>}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -2.6 + i * 0.32;
        return <ellipse key={i} cx={Math.cos(a) * 60 - 10} cy={Math.sin(a) * 60 + 50} rx={26 - i * 2} ry={20 - i * 2} fill={i % 2 ? "#ff8a6a" : CORAL} stroke={INK} strokeWidth={5} />;
      })}
      <path d="M -70 30 L -104 4 L -96 40 Z" fill={CORAL} stroke={INK} strokeWidth={4} />
      <circle cx={34} cy={-6} r={10} fill="#fff" stroke={INK} strokeWidth={3} />
      {sleep ? <path d="M 28 -6 Q 34 -1 40 -6" stroke={INK} strokeWidth={3} fill="none" /> : <circle cx={36} cy={-5} r={4.5} fill={INK} />}
      <path d={`M 40 -14 Q 90 ${-70 + Math.sin(t * 3 + seed) * 10} 140 -40`} stroke={INK} strokeWidth={3} fill="none" />
      <path d={`M 36 -16 Q 70 ${-90 + Math.cos(t * 2.6 + seed) * 10} 120 -96`} stroke={INK} strokeWidth={3} fill="none" />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-10 + i * 16} 64 l ${-4 + Math.sin(t * 8 + i) * 4} 22`} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
    </Svg>
  );
}

/** a bubble, optionally holding a small scene */
export function Bubble({ x, y, r, o = 1, children, tint = "190,240,255" }: { x: number; y: number; r: number; o?: number; children?: React.ReactNode; tint?: string }) {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", overflow: "hidden", opacity: o, background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.5) 0%, rgba(${tint},0.18) 30%, rgba(${tint},0.06) 65%, rgba(${tint},0.45) 100%)`, border: `4px solid rgba(${tint},0.85)` }}>
      {children}
      <div style={{ position: "absolute", left: r * 0.35, top: r * 0.25, width: r * 0.35, height: r * 0.2, borderRadius: "50%", background: "rgba(255,255,255,0.75)", transform: "rotate(-30deg)" }} />
    </div>
  );
}

// The Party Is Over (Cosmic Tide): props. Same flat 70s language as the cast: thick ink, offset colour, sheen.
import React from "react";
import { CORAL, CREAM, Glow, INK, MAGENTA, MUSTARD, Neon, ORANGE, Pt, Svg, TEAL, VIOLET, blob, clamp, curve, easeOut, ramp, rnd } from "./lib";

/** a cocktail glass with a whole little ocean inside it (waves, a sun, a tiny boat) */
export function OceanCocktail({ x, y, s = 1, t, o = 1, rot = 0, sleepers = false }: { x: number; y: number; s?: number; t: number; o?: number; rot?: number; sleepers?: boolean }) {
  if (o <= 0.01) return null;
  const wave = (k: number) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 12; i++) pts.push([-104 + i * 17.3, -86 + k * 18 + Math.sin(t * 2.2 + i * 0.9 + k) * 6]);
    return pts;
  };
  return (
    <Svg x={x} y={y} w={300} h={380} scale={s} rot={rot} o={o}>
      <defs><clipPath id="cupclip"><path d="M -110 -110 L 110 -110 L 0 10 Z" /></clipPath></defs>
      <path d="M 0 10 L 0 120 M -60 130 L 60 130" stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <path d="M 0 10 L 0 120 M -60 130 L 60 130" stroke="#d8f6ff" strokeWidth={6} strokeLinecap="round" />
      <g clipPath="url(#cupclip)">
        <rect x={-120} y={-120} width={240} height={140} fill="#ff9a5a" />
        <circle cx={30} cy={-96} r={22} fill={MUSTARD} />
        {[0, 1, 2, 3].map((k) => <path key={k} d={`${curve(wave(k))} L 110 20 L -110 20 Z`} fill={[TEAL, "#1f7a9a", "#19507a", "#12305a"][k]} stroke={INK} strokeWidth={3} />)}
        <g transform={`translate(${-30 + Math.sin(t * 0.7) * 10} ${-88 + Math.sin(t * 2.2) * 5}) rotate(${Math.sin(t * 2) * 8})`}>
          <path d="M -16 0 L 16 0 L 10 8 L -10 8 Z" fill={CREAM} stroke={INK} strokeWidth={2} /><path d="M 0 0 L 0 -22 L 12 -4 Z" fill={MAGENTA} stroke={INK} strokeWidth={2} />
        </g>
      </g>
      <path d="M -110 -110 L 110 -110 L 0 10 Z" fill="rgba(220,250,255,0.18)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -80 -100 L -20 -40" stroke="rgba(255,255,255,0.7)" strokeWidth={6} strokeLinecap="round" />
      <g transform="translate(70 -120) rotate(20)"><path d="M 0 0 L -10 -60" stroke={INK} strokeWidth={6} /><path d="M -36 -60 Q -10 -96 16 -60 Z" fill={MAGENTA} stroke={INK} strokeWidth={4} /></g>
      {sleepers && <text x={-10} y={-130} fontFamily="'Righteous'" fontSize={30} fill={CREAM} stroke={INK} strokeWidth={1.5} opacity={0.5 + 0.5 * Math.sin(t * 2)}>z z</text>}
    </Svg>
  );
}

/** a retro bentwood chair (for the tower) */
export function Chair({ x, y, s = 1, rot = 0, o = 1, color = ORANGE }: { x: number; y: number; s?: number; rot?: number; o?: number; color?: string }) {
  if (o <= 0.01) return null;
  return (
    <Svg x={x} y={y} w={160} h={170} scale={s} rot={rot} o={o}>
      <path d="M -40 -70 Q -44 -10 -40 10 M 40 10 L 46 70 M -40 10 L -46 70 M 30 10 L 34 70" stroke={INK} strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d="M -40 -70 Q -44 -10 -40 10 M 40 10 L 46 70 M -40 10 L -46 70 M 30 10 L 34 70" stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M -40 -70 Q 0 -96 36 -66" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" /><path d="M -40 -70 Q 0 -96 36 -66" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={10} rx={50} ry={13} fill={MAGENTA} stroke={INK} strokeWidth={5} />
    </Svg>
  );
}

/** the shell-house interior: bed, fridge, houseplants. Each fades in by k */
export function Bed({ x, y, s = 1, t, o = 1 }: { x: number; y: number; s?: number; t: number; o?: number }) {
  if (o <= 0.01) return null;
  const breathe = 1 + Math.sin(t * 1.4) * 0.03;
  return (
    <Svg x={x} y={y} w={360} h={220} scale={s} o={o}>
      <rect x={-150} y={-70} width={30} height={130} rx={10} fill={ORANGE} stroke={INK} strokeWidth={6} />
      <rect x={120} y={-30} width={30} height={90} rx={10} fill={ORANGE} stroke={INK} strokeWidth={6} />
      <rect x={-130} y={0} width={260} height={40} rx={14} fill={CREAM} stroke={INK} strokeWidth={6} />
      <path d={`M -60 0 C -60 ${-36 * breathe}, 120 ${-36 * breathe}, 124 4 L 124 30 L -60 30 Z`} fill={TEAL} stroke={INK} strokeWidth={6} />
      {[-30, 10, 50, 90].map((cx, i) => <circle key={i} cx={cx} cy={-6} r={8} fill={MUSTARD} />)}
      <ellipse cx={-90} cy={-10} rx={36} ry={20} fill="#fffaf0" stroke={INK} strokeWidth={5} />
      <text x={-30} y={-60} fontFamily="'Righteous'" fontSize={34} fill={CREAM} stroke={INK} strokeWidth={1.5} opacity={0.6 + 0.4 * Math.sin(t * 2)}>z</text>
    </Svg>
  );
}
export function Fridge({ x, y, s = 1, t, o = 1, tear = 0 }: { x: number; y: number; s?: number; t: number; o?: number; tear?: number }) {
  if (o <= 0.01) return null;
  const sob = Math.sin(t * 7) * 2 * tear;
  return (
    <Svg x={x} y={y} w={220} h={360} scale={s} rot={sob} o={o}>
      <rect x={-80} y={-150} width={160} height={300} rx={34} fill="#8fe3c8" stroke={INK} strokeWidth={7} />
      <path d="M -80 -50 L 80 -50" stroke={INK} strokeWidth={6} />
      <rect x={54} y={-124} width={10} height={50} rx={5} fill={INK} /><rect x={54} y={-30} width={10} height={70} rx={5} fill={INK} />
      <circle cx={-30} cy={30} r={13} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={-28} cy={33} r={6} fill={INK} />
      <circle cx={22} cy={30} r={13} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={24} cy={33} r={6} fill={INK} />
      <path d="M -40 14 L -18 20 M 34 14 L 12 20" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M -18 74 Q -4 62 10 74" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {tear > 0 && <path d={`M -32 ${48 + ((t * 60) % 60)} q -6 10 0 14 q 6 -4 0 -14`} fill="#7fd8ff" stroke={INK} strokeWidth={2} opacity={tear} />}
      <rect x={-56} y={-130} width={40} height={30} rx={4} fill={MUSTARD} stroke={INK} strokeWidth={3} transform="rotate(-8 -36 -115)" />
      <circle cx={-10} cy={-90} r={11} fill={MAGENTA} stroke={INK} strokeWidth={3} />
    </Svg>
  );
}
/** a potted anemone with a face, looking around for you */
export function Anemone({ x, y, s = 1, t, o = 1, seed = 0, color = MAGENTA }: { x: number; y: number; s?: number; t: number; o?: number; seed?: number; color?: string }) {
  if (o <= 0.01) return null;
  const look = Math.sin(t * 0.9 + seed * 2);
  return (
    <Svg x={x} y={y} w={200} h={260} scale={s} o={o}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = -Math.PI / 2 + (i - 4) * 0.28;
        const pts: Pt[] = [];
        for (let j = 0; j <= 5; j++) pts.push([Math.cos(a) * j * 22 + Math.sin(t * 1.8 + i + j * 0.6 + seed) * j * 3, -20 + Math.sin(a) * j * 22]);
        return <g key={i}><path d={curve(pts)} stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" /><path d={curve(pts)} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" /></g>;
      })}
      <path d="M -50 -10 L 50 -10 L 38 70 L -38 70 Z" fill={ORANGE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-56} y={-20} width={112} height={20} rx={6} fill="#c2641a" stroke={INK} strokeWidth={5} />
      <circle cx={-16 + look * 6} cy={26} r={10} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={-14 + look * 9} cy={27} r={4.5} fill={INK} />
      <circle cx={16 + look * 6} cy={26} r={10} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={18 + look * 9} cy={27} r={4.5} fill={INK} />
      <path d="M -6 48 Q 2 44 10 48" stroke={INK} strokeWidth={3} fill="none" />
      <text x={34} y={-110} fontFamily="'Shrikhand'" fontSize={44} fill={MUSTARD} stroke={INK} strokeWidth={2} opacity={0.6 + 0.4 * Math.sin(t * 3 + seed)}>?</text>
    </Svg>
  );
}

/** a portal of retro rings opening in the water */
export function Portal({ x, y, r = 260, t, open = 1, o = 1 }: { x: number; y: number; r?: number; t: number; open?: number; o?: number }) {
  if (o <= 0.01 || open <= 0.01) return null;
  const cols = [MUSTARD, ORANGE, MAGENTA, VIOLET, TEAL, "#123a6b"];
  return (
    <>
      <Glow x={x} y={y} r={r * 1.6 * open} color="255,200,120" o={0.45 * o} />
      <Svg x={x} y={y} w={r * 2.4} h={r * 2.4} o={o} scale={easeOut(open)}>
        {cols.map((c, i) => {
          const rr = r * (1 - i * 0.15) * (1 + 0.03 * Math.sin(t * 3 - i));
          return <ellipse key={i} cx={Math.sin(t * 0.8 + i) * 6} cy={0} rx={rr} ry={rr * 1.12} fill={c} stroke={INK} strokeWidth={5} />;
        })}
        <ellipse cx={0} cy={0} rx={r * 0.12} ry={r * 0.14} fill="#fffaf0" />
      </Svg>
    </>
  );
}

/** a comet whose tail is a key: the universe's keys */
export function CometKey({ x, y, s = 1, t, o = 1, rot = 0, tail = 1 }: { x: number; y: number; s?: number; t: number; o?: number; rot?: number; tail?: number }) {
  if (o <= 0.01) return null;
  return (
    <>
      <Glow x={x} y={y} r={160 * s} color="255,220,140" o={0.5 * o} />
      <Svg x={x} y={y} w={520} h={200} scale={s} rot={rot} o={o}>
        {[0, 1, 2].map((i) => <path key={i} d={`M -40 ${-8 + i * 8} Q -180 ${-20 + i * 20 + Math.sin(t * 4 + i) * 8} ${-260 - i * 20} ${-30 + i * 30}`} stroke={[MUSTARD, ORANGE, MAGENTA][i]} strokeWidth={14 - i * 3} fill="none" strokeLinecap="round" opacity={tail * (0.9 - i * 0.2)} />)}
        <circle cx={-20} cy={0} r={34} fill={MUSTARD} stroke={INK} strokeWidth={6} />
        <circle cx={-20} cy={0} r={13} fill={INK} />
        <path d="M 14 0 L 150 0" stroke={INK} strokeWidth={18} strokeLinecap="round" /><path d="M 14 0 L 150 0" stroke={MUSTARD} strokeWidth={10} strokeLinecap="round" />
        <path d="M 110 0 L 110 26 M 136 0 L 136 34" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M 110 0 L 110 26 M 136 0 L 136 34" stroke={MUSTARD} strokeWidth={7} strokeLinecap="round" />
      </Svg>
    </>
  );
}

/** a hand made of a wave: the tide applauding, pushing, waving */
export function WaveHand({ x, y, s = 1, t, o = 1, dir = 1, clap = 0, seed = 0 }: { x: number; y: number; s?: number; t: number; o?: number; dir?: number; clap?: number; seed?: number }) {
  if (o <= 0.01) return null;
  const c = clap ? Math.abs(Math.sin(t * 6 + seed)) * 18 : 0;
  return (
    <Svg x={x} y={y} w={320} h={420} scale={s} sx={dir} rot={c * dir} o={o}>
      <path d="M -60 200 C -70 100, -80 40, -60 -20 C -50 -60, -30 -60, -26 -20 L -20 -100 C -18 -130, 6 -130, 8 -100 L 10 -120 C 12 -150, 38 -150, 40 -118 L 42 -100 C 46 -130, 72 -128, 72 -96 L 74 -60 C 80 -86, 104 -82, 102 -50 C 100 20, 90 100, 70 200 Z" fill={TEAL} stroke={INK} strokeWidth={7} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-50 + i * 10} ${190 - i * 50} C ${-10} ${170 - i * 50}, ${30} ${190 - i * 50}, ${70 - i * 4} ${170 - i * 50}`} stroke={["#8fe3c8", CREAM, "#19707a"][i]} strokeWidth={8} fill="none" strokeLinecap="round" />)}
      {[[-16, -96], [14, -116], [46, -96], [80, -56]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={6} fill={CREAM} opacity={0.8} />)}
    </Svg>
  );
}

/** a branching retro coral */
export function Coral({ x, y, s = 1, t, color = CORAL, o = 1, seed = 0 }: { x: number; y: number; s?: number; t: number; color?: string; o?: number; seed?: number }) {
  if (o <= 0.01) return null;
  const br = (x0: number, y0: number, a: number, l: number, d: number, k: number): React.ReactNode[] => {
    const sw = Math.sin(t * 0.9 + k + seed) * 0.08;
    const x1 = x0 + Math.cos(a + sw) * l, y1 = y0 + Math.sin(a + sw) * l;
    const out: React.ReactNode[] = [<path key={`${k}`} d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={INK} strokeWidth={8 + d * 7} strokeLinecap="round" />, <path key={`${k}c`} d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={color} strokeWidth={2 + d * 7} strokeLinecap="round" />];
    if (d > 0) out.push(...br(x1, y1, a - 0.45 - rnd(k, seed) * 0.2, l * 0.75, d - 1, k * 2 + 1), ...br(x1, y1, a + 0.45 + rnd(k, seed + 1) * 0.2, l * 0.75, d - 1, k * 2 + 2));
    else out.push(<circle key={`${k}d`} cx={x1} cy={y1} r={8} fill={MUSTARD} stroke={INK} strokeWidth={3} />);
    return out;
  };
  return <Svg x={x} y={y} w={360} h={360} scale={s} o={o}><g transform="translate(0 160)">{br(0, 0, -Math.PI / 2, 90, 3, 1)}</g></Svg>;
}

/** a tumbleweed of kelp, rolling */
export function Tumbleweed({ x, y, s = 1, t, o = 1 }: { x: number; y: number; s?: number; t: number; o?: number }) {
  if (o <= 0.01) return null;
  return (
    <Svg x={x} y={y} w={180} h={180} scale={s} rot={t * 140} o={o}>
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={blob(50 + i * 3, i * 1.3, i, 7, 0.35)} stroke={i % 2 ? "#8a7a3a" : "#5a8a3a"} strokeWidth={5} fill="none" transform={`rotate(${i * 40})`} />)}
    </Svg>
  );
}

/** the octopus's scroll: one more story, unrolling forever */
export function Scroll({ x, y, len, t, o = 1 }: { x: number; y: number; len: number; t: number; o?: number }) {
  if (o <= 0.01) return null;
  const pts: Pt[] = [];
  const n = Math.max(3, Math.floor(len / 40));
  for (let i = 0; i <= n; i++) pts.push([i * 40, Math.sin(i * 0.6 - t * 2) * 30 + i * 4]);
  const tail = pts[pts.length - 1];
  return (
    <Svg x={x} y={y} w={1400} h={500} o={o}>
      <g transform="translate(-60 0)">
        <path d={curve(pts)} stroke={INK} strokeWidth={70} fill="none" strokeLinecap="round" />
        <path d={curve(pts)} stroke={CREAM} strokeWidth={58} fill="none" strokeLinecap="round" />
        {pts.slice(1).map((p, i) => <path key={i} d={`M ${p[0] - 12} ${p[1] - 8} l 24 0 M ${p[0] - 14} ${p[1] + 6} l 20 0`} stroke="#a08a6a" strokeWidth={4} strokeLinecap="round" />)}
        <circle cx={tail[0]} cy={tail[1]} r={34} fill={MUSTARD} stroke={INK} strokeWidth={6} />
      </g>
    </Svg>
  );
}

/** a net of stars (for the trust fall), and a ribbon of stars (the universe's current) */
export function StarNet({ x, y, w = 600, t, sag = 0, o = 1 }: { x: number; y: number; w?: number; t: number; sag?: number; o?: number }) {
  if (o <= 0.01) return null;
  const n = 7, pts: Pt[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([(u - 0.5) * w, Math.sin(u * Math.PI) * (40 + sag * 80) + Math.sin(t * 2 + i) * 6]); }
  return (
    <Svg x={x} y={y} w={w + 100} h={300} o={o}>
      <path d={curve(pts)} stroke="rgba(255,230,160,0.8)" strokeWidth={4} fill="none" />
      <path d={curve(pts.map(([a, b]) => [a * 0.9, b + 40] as Pt))} stroke="rgba(255,230,160,0.6)" strokeWidth={3} fill="none" />
      {pts.map(([a, b], i) => <path key={i} d={`M ${a} ${b} L ${a * 0.9} ${b + 40}`} stroke="rgba(255,230,160,0.6)" strokeWidth={3} />)}
      {pts.map(([a, b], i) => <path key={`s${i}`} d={star(a, b, 14 + (i % 3) * 4)} fill={MUSTARD} stroke={INK} strokeWidth={3} />)}
    </Svg>
  );
}
export function star(cx: number, cy: number, r: number) {
  let d = "";
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; d += `${i ? "L" : "M"} ${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `; }
  return d + "Z";
}
/** a ribbon of stars flowing along a path from (x0,y0) to (x1,y1), carrying things */
export function StarRibbon({ t, x0, y0, x1, y1, o = 1, bend = 260, n = 40 }: { t: number; x0: number; y0: number; x1: number; y1: number; o?: number; bend?: number; n?: number }) {
  if (o <= 0.01) return null;
  const pts: Pt[] = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([x0 + (x1 - x0) * u + Math.sin(u * Math.PI * 2 + t * 0.6) * bend * 0.4, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -bend]); }
  return (
    <Svg x={540} y={960} w={1080} h={1920} o={o}>
      <g transform="translate(-540 -960)">
        <path d={curve(pts)} stroke="rgba(160,90,255,0.35)" strokeWidth={90} fill="none" strokeLinecap="round" />
        <path d={curve(pts)} stroke="rgba(255,200,240,0.35)" strokeWidth={36} fill="none" strokeLinecap="round" />
        {Array.from({ length: n }).map((_, i) => {
          const u = ((i / n + t * 0.05) % 1); const k = u * 10; const j = Math.min(9, Math.floor(k)); const f = k - j;
          const px = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f + (rnd(i, 2) - 0.5) * 60, py = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f + (rnd(i, 3) - 0.5) * 60;
          return <path key={i} d={star(px, py, 6 + rnd(i, 4) * 8)} fill={["#fff4c0", MUSTARD, "#ffb0e0"][i % 3]} opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />;
        })}
      </g>
    </Svg>
  );
}

/** the venue: a giant clam with a neon sign that flips OPEN -> CLOSED, then shuts */
export function Venue({ x, y, s = 1, t, closedAt, shutAt }: { x: number; y: number; s?: number; t: number; closedAt: number; shutAt: number }) {
  const shut = easeOut(ramp(t, shutAt, shutAt + 1.6));
  const gap = 150 * (1 - shut);
  const lip = (flip: number) => (
    <g transform={`scale(1 ${flip})`}>
      <path d="M -380 0 C -380 -230, 380 -230, 380 0 Z" fill={flip < 0 ? "#ff8ad0" : "#e8317a"} stroke={INK} strokeWidth={9} />
      {Array.from({ length: 11 }).map((_, i) => { const a = Math.PI + (i + 0.5) * (Math.PI / 11); return <path key={i} d={`M 0 -8 L ${Math.cos(a) * 360} ${Math.sin(a) * 200}`} stroke={INK} strokeWidth={4} opacity={0.4} />; })}
      {Array.from({ length: 10 }).map((_, i) => { const a = Math.PI + (i + 1) * (Math.PI / 11); return <circle key={`b${i}`} cx={Math.cos(a) * 330} cy={Math.sin(a) * 180} r={9} fill={MUSTARD} stroke={INK} strokeWidth={3} opacity={1 - shut * 0.6} />; })}
    </g>
  );
  const closed = t >= closedAt;
  return (
    <>
      <Glow x={x} y={y} r={420 * s} color="255,120,200" o={0.4 * (1 - shut)} />
      <Svg x={x} y={y} w={820} h={620} scale={s}>
        <g transform={`translate(0 ${gap * 0.4})`}>{lip(-1)}</g>
        <ellipse cx={0} cy={0} rx={360} ry={Math.max(2, gap * 0.55)} fill="#2b0f45" />
        {gap > 30 && <circle cx={0} cy={gap * 0.05} r={Math.min(60, gap * 0.4)} fill="#fffaf0" stroke={INK} strokeWidth={5} />}
        <g transform={`translate(0 ${-gap * 0.6})`}>{lip(1)}</g>
      </Svg>
      <Neon text={closed ? "CLOSED" : "OPEN"} x={x} y={y - 330 * s - gap * 0.6 * s} size={96 * s} color={closed ? "255,80,80" : "120,255,200"} t={t} t0={closed ? closedAt : -99} flicker={closed ? 0 : 0.35} w={900} />
    </>
  );
}

/** a neon arrow made of a school of fish */
export function ArrowSchool({ x, y, t, o = 1, s = 1 }: { x: number; y: number; t: number; o?: number; s?: number }) {
  if (o <= 0.01) return null;
  const pts: Pt[] = [];
  for (let i = 0; i < 7; i++) pts.push([-200 + i * 50, 0]);
  for (let i = 1; i < 4; i++) { pts.push([100 - i * 40, -i * 40]); pts.push([100 - i * 40, i * 40]); }
  return (
    <Svg x={x} y={y} w={520} h={340} scale={s} o={o}>
      {pts.map(([a, b], i) => {
        const p = (t * 1.5 + i * 0.13) % 1;
        const glow = 0.5 + 0.5 * Math.sin(t * 6 - i * 0.6);
        return <g key={i} transform={`translate(${a + Math.sin(t * 3 + i) * 5} ${b + Math.cos(t * 2.5 + i) * 5})`}>
          <ellipse cx={0} cy={0} rx={20} ry={11} fill={`rgba(120,255,220,${0.6 + 0.4 * glow})`} stroke={INK} strokeWidth={3} />
          <path d="M -18 0 L -32 -10 L -32 10 Z" fill="rgba(120,255,220,0.9)" stroke={INK} strokeWidth={2} />
          <circle cx={9} cy={-2} r={3} fill={INK} />
          {p < 0 && null}
        </g>;
      })}
    </Svg>
  );
}

export const clampO = (x: number) => clamp(x);

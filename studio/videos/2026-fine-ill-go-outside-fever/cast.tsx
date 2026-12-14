// The cast, drawn as if by hand (ink outlines that boil): localhost (a CRT for a head), the stilt dog, the
// low-poly rock, the compass-drawn round bird, the fractal tree, the sticky-note crow, the marble bust,
// the melting clock, the fridge-portal, canned goods, a palm, a shopping cart, the disco snail.
import React from "react";
import { staticFile } from "raea";
import { ACID, BLOOD, CREAM, INK, LILAC, MINT, PEACH, PHOS, Svg, TEAL, TERM, VAPOR, boil, clamp, rnd } from "./lib";

const K = INK;
const SW = 7;

// ------------------------------------------------------------------ localhost
export type Screen = { face?: string; err?: string; sky?: boolean; feed?: boolean; color?: string };
export type HostProps = { x: number; y: number; s?: number; t: number; screen?: Screen; walk?: number; aL?: number; aR?: number; boots?: boolean; socks?: boolean; coat?: boolean; hat?: boolean; rot?: number; flip?: boolean; o?: number; headless?: boolean; lean?: number; sy?: number; cord?: boolean; neck?: number; arm?: number; headAs?: React.ReactNode; legs?: number; wings?: number; tail?: number; eyes?: number };

function Limb({ x, y, a, len, w, col, t, k, end }: { x: number; y: number; a: number; len: number; w: number; col: string; t: number; k: number; end?: React.ReactNode }) {
  const r = (a * Math.PI) / 180;
  const mx = x + Math.sin(r) * len * 0.5 + boil(t, k, 3), my = y + Math.cos(r) * len * 0.5;
  const ex = x + Math.sin(r * 1.15) * len, ey = y + Math.cos(r * 1.15) * len;
  const d = `M${x},${y} Q${mx + Math.cos(r) * 18},${my} ${ex},${ey}`;
  return (
    <g>
      <path d={d} fill="none" stroke={K} strokeWidth={w + 12} strokeLinecap="round" />
      <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" />
      {end && <g transform={`translate(${ex},${ey})`}>{end}</g>}
    </g>
  );
}

/** the screen content of localhost's head (in head-local coordinates, 200 x 150 screen) */
export function ScreenFace({ t, sc }: { t: number; sc: Screen }) {
  if (sc.sky) {
    return (
      <g>
        <rect x={-100} y={-75} width={200} height={150} fill="#5fd0ff" />
        <rect x={-100} y={20} width={200} height={55} fill="#ffb3e6" opacity={0.8} />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={-80 + ((t * 30 + i * 80) % 260)} cy={-30 + i * 22} rx={30} ry={12} fill="#fff" />)}
        <circle cx={60} cy={-40} r={16} fill="#ffe14d" />
        {sc.face && <text x={0} y={30} textAnchor="middle" fontFamily="VT323" fontSize={56} fill={INK}>{sc.face}</text>}
      </g>
    );
  }
  if (sc.feed) {
    return (
      <g>
        <rect x={-100} y={-75} width={200} height={150} fill="#101030" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-86} y={-70 + ((i * 40 - t * 260) % 200 + 200) % 200} width={172} height={30} fill={[VAPOR, TEAL, ACID, PEACH, LILAC][i]} />)}
      </g>
    );
  }
  const col = sc.color ?? (sc.err ? BLOOD : PHOS);
  return (
    <g>
      <rect x={-100} y={-75} width={200} height={150} fill={sc.err ? "#200008" : "#06140c"} />
      {sc.err ? (
        <text x={0} y={8} textAnchor="middle" fontFamily="VT323" fontSize={sc.err.length > 9 ? 30 : 44} fill={col}>{Math.floor(t * 3) % 2 ? sc.err : sc.err.toLowerCase()}</text>
      ) : (
        <text x={0} y={18} textAnchor="middle" fontFamily="VT323" fontSize={sc.face && sc.face.length > 6 ? 50 : 64} fill={col}>{sc.face ?? "(-_-)"}</text>
      )}
      {[...Array(10)].map((_, i) => <line key={i} x1={-100} y1={-70 + i * 15} x2={100} y2={-70 + i * 15} stroke="#000" strokeWidth={3} opacity={0.25} />)}
    </g>
  );
}

export function Head({ t, screen = {}, k = 0 }: { t: number; screen?: Screen; k?: number }) {
  return (
    <g>
      <path d={`M-140,-110 L140,-110 L${150 + boil(t, k + 1, 2)},100 L-150,100Z`} fill="#d9d2c0" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-110,100 L-80,150 L80,150 L110,100Z" fill="#bdb4a0" stroke={K} strokeWidth={SW} />
      <rect x={-120} y={-92} width={240} height={176} rx={26} fill="#2a2530" stroke={K} strokeWidth={SW} />
      <g transform="translate(0,-4) scale(1.05)"><ScreenFace t={t} sc={screen} /></g>
      <rect x={-120} y={-92} width={240} height={176} rx={26} fill="none" stroke={K} strokeWidth={SW} />
      <circle cx={118} cy={86} r={7} fill={ACID} />
      <path d={`M-60,-110 Q${-70 + Math.sin(t * 6 + k) * 16},-160 ${-50 + Math.sin(t * 6 + k) * 30},-200`} fill="none" stroke={K} strokeWidth={6} />
      <circle cx={-50 + Math.sin(t * 6 + k) * 30} cy={-204} r={14} fill={Math.floor(t * 4 + k) % 2 ? VAPOR : ACID} stroke={K} strokeWidth={5} />
      <path d="M-128,-104 L-100,-126 M-70,-110 L-60,-128" stroke={K} strokeWidth={5} />
      {/* sticker on the case */}
      <rect x={70} y={-104} width={56} height={30} fill={VAPOR} stroke={K} strokeWidth={3} transform="rotate(12 98 -89)" />
    </g>
  );
}

/** localhost, feet at (x, y). s = 1 is about 600 px tall. */
export function Host({ x, y, s = 1, t, screen = { face: "(-_-)" }, walk = 0, aL = 15, aR = 15, boots, socks, coat, hat, rot = 0, flip, o = 1, headless, lean = 0, sy = 1, cord, neck = 0, arm = 1, headAs, legs = 0, wings = 0, tail = 0, eyes = 0 }: HostProps) {
  const hood = coat ? "#ff6a3d" : "#5b4a8a";
  const pants = "#2e3a5c";
  const legA = Math.sin(walk) * 22, legB = -Math.sin(walk) * 22;
  const lift = (w: number) => Math.max(0, -Math.sin(w)) * 22;
  const foot = (dx: number, sw: number, ph: number, k: number) => (
    <g transform={`translate(${dx + sw},${-lift(ph)})`}>
      <path d={`M-14,-250 Q${boil(t, k, 4)},-120 0,-40`} fill="none" stroke={K} strokeWidth={42} strokeLinecap="round" />
      <path d={`M-14,-250 Q${boil(t, k, 4)},-120 0,-40`} fill="none" stroke={pants} strokeWidth={30} strokeLinecap="round" />
      {socks && !boots && <rect x={-16} y={-62} width={34} height={30} fill={ACID} stroke={K} strokeWidth={5} />}
      {boots ? (
        <g>
          <path d="M-26,-74 L22,-74 L24,-24 Q66,-24 66,0 L-30,0Z" fill="#ffe14d" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M-26,-54 L22,-54" stroke={VAPOR} strokeWidth={8} />
          <text x={-2} y={-18} fontFamily="VT323" fontSize={30} fill={K}>★</text>
        </g>
      ) : (
        <path d="M-22,-38 L20,-38 Q60,-30 58,0 L-26,0Z" fill={socks ? ACID : "#e8e2d4"} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      )}
    </g>
  );
  return (
    <Svg x={x} y={y - 330 * s} w={700} h={780} scale={s} sx={flip ? -1 : 1} sy={sy} rot={rot} o={o}>
      <g transform={`translate(0,330) rotate(${lean})`}>
        {cord && <path d={`M60,-470 Q260,${-420 + Math.sin(t * 3) * 40} 220,-200 T 120,-20`} fill="none" stroke={K} strokeWidth={8} />}
        {tail > 0 && <TailSpring t={t} len={tail} />}
        {wings > 0 && [-1, 1].map((sd) => { const f = Math.sin(t * 14 + sd) * 40 * wings; return <path key={"w" + sd} d={`M${sd * 60},-420 Q${sd * 260},${-560 - f} ${sd * (330 + f * 0.6)},${-470 - f} Q${sd * 250},${-420 - f * 0.4} ${sd * 300},${-360 - f * 0.3} Q${sd * 200},-340 ${sd * 60},-330Z`} fill={sd > 0 ? TEAL : VAPOR} stroke={K} strokeWidth={SW} strokeLinejoin="round" opacity={Math.min(1, wings * 2)} />; })}
        {Array.from({ length: legs }, (_, j) => <g key={"x" + j}>{foot(-90 - j * 46, legB * 1.3, walk + j * 1.3, 20 + j)}{foot(90 + j * 46, legA * 1.3, walk + Math.PI + j * 1.3, 40 + j)}</g>)}
        {foot(-36, legA, walk, 1)}
        {foot(36, legB, walk + Math.PI, 2)}
        {/* hoodie: oversized, patched, safety-pinned */}
        <path d={`M-120,-230 Q${-140 + boil(t, 3, 3)},-420 -70,-460 L70,-460 Q${140 + boil(t, 4, 3)},-420 120,-230 Q0,-205 -120,-230Z`} fill={hood} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
        <rect x={-80} y={-330} width={70} height={56} fill={coat ? "#ffd04d" : VAPOR} stroke={K} strokeWidth={5} transform="rotate(-8 -45 -302)" />
        {Array.from({ length: eyes }, (_, j) => { const ex = -80 + ((j * 53) % 170), ey = -420 + ((j * 37) % 170); const bl = ((t + j * 0.43) % 2.2) < 0.1; return <g key={"e" + j}><ellipse cx={ex} cy={ey} rx={20} ry={bl ? 2 : 14} fill={CREAM} stroke={K} strokeWidth={4} />{!bl && <circle cx={ex + Math.sin(t * 3 + j) * 6} cy={ey} r={7} fill={K} />}</g>; })}
        <path d="M30,-380 l30,0 m-30,0 l4,-8 m26,8 l-4,-8" stroke="#ddd" strokeWidth={5} />
        {[[-90, -400], [-60, -260], [-20, -430], [10, -300], [50, -420], [80, -280], [95, -360], [-95, -320], [30, -250], [-40, -360]].map(([dx, dy], j) => <circle key={"d" + j} cx={dx} cy={dy} r={6} fill={K} opacity={0.22} />)}
        <path d="M-118,-300 l14,6 m6,-14 l14,6 m6,-14 l14,6" stroke={K} strokeWidth={4} opacity={0.5} />
        <path d="M-60,-300 L60,-300" stroke={K} strokeWidth={4} strokeDasharray="10 8" opacity={0.6} />
        {coat && [0, 1, 2].map((i) => <path key={i} d={`M-118,${-400 + i * 50} Q0,${-388 + i * 50} 118,${-400 + i * 50}`} fill="none" stroke={K} strokeWidth={4} opacity={0.45} />)}
        <Limb x={-100} y={-430} a={aL} len={210 * arm} w={30} col={hood} t={t} k={5} end={<circle r={20} fill="#e9c7a8" stroke={K} strokeWidth={6} />} />
        <Limb x={100} y={-430} a={-aR} len={210 * arm} w={30} col={hood} t={t} k={6} end={<circle r={20} fill="#e9c7a8" stroke={K} strokeWidth={6} />} />
        {/* neck and CRT head */}
        <rect x={-22} y={-490} width={44} height={40} fill="#e9c7a8" stroke={K} strokeWidth={6} />
        {neck > 2 && <Spring y0={-480} y1={-500 - neck} t={t} />}
        {headAs && <g transform={`translate(0,${-610 - neck})`}>{headAs}</g>}
        {!headless && !headAs && (
          <g transform={`translate(0,${-610 - neck}) rotate(${boil(t, 9, 1.5) + Math.sin(t * 9) * Math.min(12, neck * 0.04)})`}>
            <Head t={t} screen={screen} k={10} />
            {hat && <g><path d="M-150,-104 Q-150,-210 0,-214 Q150,-210 150,-104Z" fill={ACID} stroke={K} strokeWidth={SW} /><circle cx={0} cy={-226} r={22} fill={VAPOR} stroke={K} strokeWidth={6} /></g>}
          </g>
        )}
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ the stilt dog (a storey tall)
export function StiltDog({ x, y, s = 1, t, leg = 520, jacket = 0, flip, o = 1, col = "#e9b26a", neck = 0, nlegs = 4, long = 1 }: { x: number; y: number; s?: number; t: number; leg?: number; jacket?: number; flip?: boolean; o?: number; col?: string; neck?: number; nlegs?: number; long?: number }) {
  const st = (k: number) => Math.sin(t * 5 + k) * 26;
  const LX = (nlegs === 4 ? [-90, -50, 60, 100] : Array.from({ length: nlegs }, (_, k) => -120 + (k * 240) / (nlegs - 1))).map((v) => v * long);
  const legs = LX.map((lx, k) => {
    const sw = st(k * 1.7);
    return <path key={k} d={`M${lx},${-leg} L${lx + sw * 0.6},${-leg * 0.5} L${lx + sw},0`} fill="none" stroke={K} strokeWidth={11} strokeLinejoin="round" />;
  });
  const wag = Math.sin(t * 18) * 30;
  const puff = 1 + jacket;
  return (
    <Svg x={x} y={y - (leg + 120) * s / 2} w={560 * long} h={leg + 360} scale={s} sx={flip ? -1 : 1} o={o}>
      <g transform={`translate(0,${(leg + 120) / 2})`}>
        {legs}
        <path d={`M${120 * long},${-leg - 50} q40,-40 ${50 + wag},-70`} fill="none" stroke={K} strokeWidth={16} strokeLinecap="round" />
        {long === 1 ? <ellipse cx={0} cy={-leg - 30} rx={150} ry={70} fill={col} stroke={K} strokeWidth={SW} /> : <path d={`M${-150 * long + 40},${-leg - 100} ${Array.from({ length: 10 }, (_, q) => `L${-150 * long + 40 + ((q + 1) * (300 * long - 80)) / 10},${-leg - 100 + Math.sin(t * 6 + q) * 14}`).join(" ")} Q${150 * long + 30},${-leg - 100} ${150 * long + 30},${-leg - 30} Q${150 * long + 30},${-leg + 40} ${150 * long - 40},${-leg + 40} ${Array.from({ length: 10 }, (_, q) => `L${150 * long - 40 - ((q + 1) * (300 * long - 80)) / 10},${-leg + 40 + Math.sin(t * 6 + q + 2) * 14}`).join(" ")} Q${-150 * long - 30},${-leg + 40} ${-150 * long - 30},${-leg - 30} Q${-150 * long - 30},${-leg - 100} ${-150 * long + 40},${-leg - 100}Z`} fill={col} stroke={K} strokeWidth={SW} strokeLinejoin="round" />}
        {long === 1 && [[-60, -20, 34], [30, 10, 26], [90, -30, 20], [-10, 30, 16]].map(([sx, sy, r], j) => <ellipse key={"sp" + j} cx={sx} cy={-leg - 30 + sy} rx={r} ry={r * 0.7} fill="#9a5a2a" opacity={0.55} />)}
        {jacket > 0 && <g transform={`translate(0,${-leg - 30}) scale(${puff})`}><ellipse cx={0} cy={0} rx={130} ry={64} fill={BLOOD} stroke={K} strokeWidth={SW / puff} />{[-70, -20, 30, 80].map((qx, i) => <line key={i} x1={qx} y1={-56} x2={qx} y2={56} stroke={K} strokeWidth={4 / puff} opacity={0.5} />)}</g>}
        {neck > 2 && <path d={`M${-110 * long},${-leg - 50} C${-160 * long + Math.sin(t * 3) * 80},${-leg - 50 - neck * 0.4} ${-140 * long - Math.sin(t * 3) * 80},${-leg - 90 - neck * 0.7} ${-150 * long},${-leg - 90 - neck}`} fill="none" stroke={K} strokeWidth={52} strokeLinecap="round" />}
        {neck > 2 && <path d={`M${-110 * long},${-leg - 50} C${-160 * long + Math.sin(t * 3) * 80},${-leg - 50 - neck * 0.4} ${-140 * long - Math.sin(t * 3) * 80},${-leg - 90 - neck * 0.7} ${-150 * long},${-leg - 90 - neck}`} fill="none" stroke={col} strokeWidth={38} strokeLinecap="round" />}
        <g transform={`translate(${-150 * long},${-leg - 90 - neck}) rotate(${Math.sin(t * 4) * 8 + (neck > 2 ? Math.sin(t * 7) * 20 : 0)})`}>
          <path d="M-70,-10 Q-60,-80 0,-80 Q60,-80 70,-10 Q60,50 0,52 Q-60,50 -70,-10Z" fill={col} stroke={K} strokeWidth={SW} />
          <path d="M-60,-60 Q-120,-30 -96,50" fill="none" stroke={K} strokeWidth={22} strokeLinecap="round" />
          <circle cx={-24} cy={-20} r={12} fill={CREAM} stroke={K} strokeWidth={4} /><circle cx={-22} cy={-18} r={6} fill={K} />
          <circle cx={24} cy={-20} r={12} fill={CREAM} stroke={K} strokeWidth={4} /><circle cx={26} cy={-18} r={6} fill={K} />
          <ellipse cx={0} cy={14} rx={16} ry={11} fill={K} />
          <path d="M-6,30 Q0,64 10,30Z" fill={VAPOR} stroke={K} strokeWidth={4} />
        </g>
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ the low-poly rock (with price tag)
export function PolyRock({ x, y, s = 1, t, tag = true, o = 1, rot = 0, legs = false, eye = false, run = 1 }: { x: number; y: number; s?: number; t: number; tag?: boolean; o?: number; rot?: number; legs?: boolean; eye?: boolean; run?: number }) {
  const P: [number, number][] = [[-150, 60], [-120, -40], [-40, -100], [60, -90], [140, -20], [150, 60], [40, 90], [-60, 90], [10, -10]];
  const tris = [[0, 1, 8], [1, 2, 8], [2, 3, 8], [3, 4, 8], [4, 5, 8], [5, 6, 8], [6, 7, 8], [7, 0, 8]];
  const shades = ["#8f86a6", "#b3abc7", "#d6d0e6", "#a49bbd", "#7a7194", "#6a6185", "#8a82a3", "#9d95b8"];
  const wob = (i: number) => [P[i][0] + boil(t, i, 2), P[i][1] + boil(t, i + 20, 2)];
  return (
    <Svg x={x} y={y - 90 * s - (legs ? 150 * s : 0)} w={420} h={320} scale={s} rot={rot} o={o}>
      {legs && <><ChickenLeg x={-50} y={80} t={t * run} k={0} /><ChickenLeg x={50} y={80} t={t * run} k={Math.PI} /></>}
      {tris.map((tr, i) => {
        const pts = tr.map((j) => wob(j).join(",")).join(" ");
        return <polygon key={i} points={pts} fill={shades[(i + Math.floor(t * 2)) % shades.length]} stroke={K} strokeWidth={5} strokeLinejoin="round" />;
      })}
      {eye && <g transform="translate(0,-10)"><ellipse cx={0} cy={0} rx={70} ry={(t % 2.3) < 0.1 ? 4 : 52} fill={CREAM} stroke={K} strokeWidth={6} />{(t % 2.3) >= 0.1 && <><circle cx={Math.sin(t * 2.1) * 26} cy={Math.cos(t * 1.7) * 10} r={28} fill={VAPOR} stroke={K} strokeWidth={5} /><circle cx={Math.sin(t * 2.1) * 26} cy={Math.cos(t * 1.7) * 10} r={12} fill={K} /></>}</g>}
      {tag && <g transform={`translate(120,-80) rotate(${18 + Math.sin(t * 3) * 6})`}><line x1={-30} y1={30} x2={0} y2={0} stroke={K} strokeWidth={3} /><rect x={0} y={-30} width={110} height={56} fill={CREAM} stroke={K} strokeWidth={4} /><text x={55} y={8} textAnchor="middle" fontFamily="VT323" fontSize={40} fill={BLOOD}>$0.00</text></g>}
    </Svg>
  );
}

// ------------------------------------------------------------------ the round bird, with its compass construction
export function CompassBird({ x, y, r = 120, t, o = 1, construct = 1, legLen = 0, eyes = 0 }: { x: number; y: number; r?: number; t: number; o?: number; construct?: number; legLen?: number; eyes?: number }) {
  const a = t * 1.6;
  const blink = (t % 3) < 0.12;
  return (
    <Svg x={x} y={y} w={r * 3.4} h={r * 3.4} o={o}>
      {construct > 0 && (
        <g opacity={construct}>
          <circle cx={0} cy={0} r={r * 1.35} fill="none" stroke={TEAL} strokeWidth={3} strokeDasharray="12 10" />
          <line x1={-r * 1.6} y1={0} x2={r * 1.6} y2={0} stroke={TEAL} strokeWidth={2} />
          <line x1={0} y1={-r * 1.6} x2={0} y2={r * 1.6} stroke={TEAL} strokeWidth={2} />
          <line x1={0} y1={0} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke={VAPOR} strokeWidth={4} />
          <text x={Math.cos(a) * r * 0.5 + 8} y={Math.sin(a) * r * 0.5 - 8} fontFamily="VT323" fontSize={Math.max(24, r * 0.3)} fill={VAPOR}>r</text>
          <path d={`M${r * 1.2},0 A${r * 1.2},${r * 1.2} 0 0 1 ${Math.cos(a) * r * 1.2},${Math.sin(a) * r * 1.2}`} fill="none" stroke={ACID} strokeWidth={3} />
        </g>
      )}
      <circle cx={0} cy={0} r={r} fill={PEACH} stroke={K} strokeWidth={Math.max(5, r * 0.06)} />
      <circle cx={r * 0.08} cy={r * 0.3} r={r * 0.52} fill={CREAM} />
      {blink ? <><line x1={-r * 0.45} y1={-r * 0.25} x2={-r * 0.2} y2={-r * 0.25} stroke={K} strokeWidth={r * 0.06} /><line x1={r * 0.2} y1={-r * 0.25} x2={r * 0.45} y2={-r * 0.25} stroke={K} strokeWidth={r * 0.06} /></> : <><circle cx={-r * 0.32} cy={-r * 0.25} r={r * 0.1} fill={K} /><circle cx={r * 0.32} cy={-r * 0.25} r={r * 0.1} fill={K} /></>}
      <path d={`M${-r * 0.12},${-r * 0.05} L${r * 0.12},${-r * 0.05} L0,${r * 0.16}Z`} fill="#ff9a1f" stroke={K} strokeWidth={r * 0.04} />
      {legLen > 0 ? [-1, 1].map((sd) => { const sw = Math.sin(t * 9 + sd) * r * 0.4; return <path key={sd} d={`M${sd * r * 0.25},${r * 0.95} L${sd * r * 0.3 + sw * 0.5},${r + legLen * 0.5} L${sd * r * 0.2 + sw},${r + legLen} l${r * 0.3},0`} fill="none" stroke="#ff9a1f" strokeWidth={Math.max(5, r * 0.07)} strokeLinejoin="round" strokeLinecap="round" />; }) : <>
      <line x1={-r * 0.2} y1={r * 0.98} x2={-r * 0.24} y2={r * 1.25} stroke={K} strokeWidth={r * 0.05} />
      <line x1={r * 0.2} y1={r * 0.98} x2={r * 0.24} y2={r * 1.25} stroke={K} strokeWidth={r * 0.05} /></>}
      {Array.from({ length: eyes }, (_, j) => { const a = -2.6 + j * (2.2 / Math.max(1, eyes - 1)); const ex = Math.cos(a) * r * 0.62, ey = Math.sin(a) * r * 0.62 + r * 0.1; return <g key={j}><circle cx={ex} cy={ey} r={r * 0.13} fill={CREAM} stroke={K} strokeWidth={r * 0.03} /><circle cx={ex + Math.sin(t * 4 + j) * r * 0.04} cy={ey} r={r * 0.06} fill={K} /></g>; })}
    </Svg>
  );
}

// ------------------------------------------------------------------ the fractal tree (recursion, swaying)
export function FractalTree({ x, y, s = 1, t, depth = 7, o = 1, hue = 0, eyes = false }: { x: number; y: number; s?: number; t: number; depth?: number; o?: number; hue?: number; eyes?: boolean }) {
  const segs: React.ReactNode[] = [];
  const grow = (x0: number, y0: number, ang: number, len: number, d: number, k: number) => {
    const sway = Math.sin(t * 1.6 + d * 0.7 + k * 0.3) * (0.05 + (depth - d) * 0.012);
    const a = ang + sway;
    const x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
    segs.push(<line key={`${d}-${k}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke={d < 2 ? "#5a3a2a" : K} strokeWidth={Math.max(2, d * 3.2)} strokeLinecap="round" />);
    if (d <= 1) {
      if (eyes) {
        const bl = ((t + k * 0.37) % 2.9) < 0.12;
        segs.push(<g key={`l${k}`}><circle cx={x1} cy={y1} r={20} fill={CREAM} stroke={K} strokeWidth={4} />{!bl && <circle cx={x1 + Math.sin(t * 2 + k) * 7} cy={y1 + Math.cos(t * 1.6 + k) * 5} r={9} fill={[K, VAPOR, TEAL][k % 3]} />}</g>);
      } else segs.push(<circle key={`l${k}`} cx={x1} cy={y1} r={14} fill={[ACID, MINT, VAPOR, TEAL][(k + hue) % 4]} stroke={K} strokeWidth={3} />);
      return;
    }
    grow(x1, y1, a - 0.42, len * 0.74, d - 1, k * 2);
    grow(x1, y1, a + 0.38, len * 0.72, d - 1, k * 2 + 1);
  };
  grow(0, 0, 0, 150, depth, 1);
  return <Svg x={x} y={y - 300 * s} w={900} h={620} scale={s} o={o}><g transform="translate(0,300)">{segs}</g></Svg>;
}

// ------------------------------------------------------------------ the sticky-note crow (with secrets)
export function StickyCrow({ x, y, s = 1, t, o = 1 }: { x: number; y: number; s?: number; t: number; o?: number }) {
  const flap = Math.sin(t * 7) * 18;
  const notes = ["TODO", "psst", "???", "4:04", "lol"];
  return (
    <Svg x={x} y={y - 120 * s} w={460} h={360} scale={s} o={o}>
      {notes.map((n, i) => (
        <g key={i} transform={`translate(${20 + i * 34},${-40 - i * 8}) rotate(${-30 + i * 14 + flap})`}>
          <rect x={-40} y={-40} width={80} height={80} fill={[ACID, VAPOR, "#ffe14d", TEAL, PEACH][i]} stroke={K} strokeWidth={4} />
          <text x={0} y={10} textAnchor="middle" fontFamily="VT323" fontSize={30} fill={K}>{n}</text>
        </g>
      ))}
      <ellipse cx={0} cy={20} rx={100} ry={64} fill="#1c1430" stroke={K} strokeWidth={SW} />
      <circle cx={-90} cy={-40} r={56} fill="#1c1430" stroke={K} strokeWidth={SW} />
      <path d="M-140,-44 L-200,-28 L-140,-20Z" fill="#ffe14d" stroke={K} strokeWidth={5} />
      <circle cx={-104} cy={-54} r={14} fill={CREAM} /><circle cx={-108} cy={-52} r={7} fill={K} />
      <line x1={-20} y1={80} x2={-26} y2={120} stroke="#ffe14d" strokeWidth={8} /><line x1={20} y1={80} x2={26} y2={120} stroke="#ffe14d" strokeWidth={8} />
    </Svg>
  );
}

// ------------------------------------------------------------------ a marble bust (vaporwave), using the baked marble as a pattern
export function Bust({ x, y, s = 1, t, o = 1, shades = false, id = "m", gnome = false, legs = false }: { x: number; y: number; s?: number; t: number; o?: number; shades?: boolean; id?: string; gnome?: boolean; legs?: boolean }) {
  return (
    <Svg x={x} y={y - 230 * s - (legs ? 150 * s : 0)} w={420} h={520} scale={s} o={o} rot={Math.sin(t * 0.8) * 3 + (legs ? Math.sin(t * 9) * 5 : 0)}>
      {legs && <><ChickenLeg x={-60} y={230} t={t} k={0} /><ChickenLeg x={60} y={230} t={t} k={Math.PI} /></>}
      <defs><pattern id={`marble-${id}`} patternUnits="userSpaceOnUse" width={360} height={640} x={-180} y={-320}><image href={staticFile("px/marble.png")} width={360} height={640} /></pattern></defs>
      <g transform="translate(0,230)">
        <path d="M-150,0 L-130,-60 L130,-60 L150,0Z" fill={`url(#marble-${id})`} stroke={K} strokeWidth={SW} />
        <path d="M-140,-60 Q-150,-150 -60,-170 L-40,-200 L40,-200 L60,-170 Q150,-150 140,-60Z" fill={`url(#marble-${id})`} stroke={K} strokeWidth={SW} />
        <path d="M-70,-200 Q-90,-300 -50,-360 Q0,-400 50,-360 Q90,-300 70,-200 Q40,-180 0,-178 Q-40,-180 -70,-200Z" fill={`url(#marble-${id})`} stroke={K} strokeWidth={SW} />
        <path d="M-6,-300 L-20,-262 L4,-258" fill="none" stroke={K} strokeWidth={5} />
        <path d="M-24,-236 Q0,-226 24,-236" fill="none" stroke={K} strokeWidth={5} />
        <path d="M-44,-318 Q-30,-326 -16,-318 M16,-318 Q30,-326 44,-318" fill="none" stroke={K} strokeWidth={5} />
        {[-80, -60, -40, 40, 60, 80].map((cx, i) => <circle key={i} cx={cx * 0.8} cy={-372 + Math.abs(cx) * 0.3} r={16} fill={`url(#marble-${id})`} stroke={K} strokeWidth={4} />)}
        {shades && <g><rect x={-62} y={-336} width={54} height={30} rx={6} fill={K} /><rect x={8} y={-336} width={54} height={30} rx={6} fill={K} /><line x1={-8} y1={-326} x2={8} y2={-326} stroke={K} strokeWidth={5} /><rect x={-56} y={-332} width={20} height={8} fill={VAPOR} /></g>}
        {gnome && <g><path d="M-80,-350 Q-20,-560 70,-470 Q60,-410 80,-350Z" fill={BLOOD} stroke={K} strokeWidth={SW} /><path d="M-60,-240 Q0,-110 60,-240 Q40,-180 0,-170 Q-40,-180 -60,-240Z" fill={CREAM} stroke={K} strokeWidth={5} /></g>}
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ the melting clock (half past two, forever)
export function MeltClock({ x, y, s = 1, t, o = 1, h = 2, m = 30 }: { x: number; y: number; s?: number; t: number; o?: number; h?: number; m?: number }) {
  const d = 40 + Math.sin(t * 1.3) * 20;
  const ma = (m / 60) * 360, ha = ((h % 12) / 12) * 360 + (m / 60) * 30;
  return (
    <Svg x={x} y={y} w={420} h={420} scale={s} o={o}>
      <path d={`M-150,-20 Q-150,-150 0,-150 Q150,-150 150,-20 L150,0 Q140,${30 + d} 100,${40 + d * 1.6} Q70,${60 + d * 2.4} 40,${30 + d} Q0,${20 + d * 0.4} -40,${40 + d * 2} Q-80,${80 + d * 2.8} -110,${50 + d} Q-150,10 -150,-20Z`} fill={CREAM} stroke={K} strokeWidth={SW} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const sag = Math.max(0, Math.sin(a)) * d * 0.6; return <circle key={i} cx={Math.sin(a) * 118} cy={-Math.cos(a) * 118 * 0.6 - 30 + sag} r={6} fill={K} />; })}
      <line x1={0} y1={-30} x2={Math.sin((ha * Math.PI) / 180) * 60} y2={-30 - Math.cos((ha * Math.PI) / 180) * 40} stroke={K} strokeWidth={10} strokeLinecap="round" />
      <line x1={0} y1={-30} x2={Math.sin((ma * Math.PI) / 180) * 90} y2={-30 - Math.cos((ma * Math.PI) / 180) * 60 + d * 0.5} stroke={BLOOD} strokeWidth={7} strokeLinecap="round" />
    </Svg>
  );
}

// ------------------------------------------------------------------ the fridge: the portal out
export function Fridge({ x, y, s = 1, t, open = 0, o = 1, label = "OUTSIDE" }: { x: number; y: number; s?: number; t: number; open?: number; o?: number; label?: string }) {
  const w = Math.cos(open * 1.4);
  return (
    <Svg x={x} y={y - 330 * s} w={460} h={720} scale={s} o={o}>
      <defs><radialGradient id="fl" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.35" stopColor="#d6fff4" /><stop offset="0.7" stopColor={MINT} /><stop offset="1" stopColor={TEAL} /></radialGradient></defs>
      <g transform="translate(0,330)">
        <rect x={-170} y={-660} width={340} height={660} rx={20} fill="#e7e3ef" stroke={K} strokeWidth={SW} />
        <rect x={-150} y={-640} width={300} height={620} fill="url(#fl)" />
        {[-520, -400, -280].map((sy, i) => <line key={i} x1={-150} y1={sy} x2={150} y2={sy} stroke="#fff" strokeWidth={6} opacity={0.7} />)}
        <path d={`M-150,-200 Q-80,${-230 + Math.sin(t * 2) * 10} 0,-200 Q80,-170 150,-200 L150,-20 L-150,-20Z`} fill={ACID} opacity={0.85} />
        <g transform={`translate(-170,-660) scale(${w},1)`}>
          <rect x={0} y={0} width={340} height={660} rx={20} fill="#f4f0fb" stroke={K} strokeWidth={SW} />
          <rect x={290} y={150} width={18} height={180} rx={9} fill="#bdb6cc" stroke={K} strokeWidth={4} />
          <rect x={40} y={60} width={200} height={70} fill={VAPOR} stroke={K} strokeWidth={4} transform="rotate(-4 140 95)" />
          <text x={140} y={110} textAnchor="middle" fontFamily="Archivo Black" fontSize={36} fill={K} transform="rotate(-4 140 95)">{label}</text>
          <rect x={60} y={200} width={90} height={90} fill={ACID} stroke={K} strokeWidth={4} transform="rotate(8 105 245)" />
          <text x={105} y={258} textAnchor="middle" fontFamily="VT323" fontSize={44} fill={K} transform="rotate(8 105 245)">:)</text>
        </g>
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ canned goods
export function Can({ x, y, s = 1, label = "AIR", col = TEAL, t = 0, rot = 0, o = 1 }: { x: number; y: number; s?: number; label?: string; col?: string; t?: number; rot?: number; o?: number }) {
  return (
    <Svg x={x} y={y} w={180} h={240} scale={s} rot={rot} o={o}>
      <rect x={-70} y={-90} width={140} height={180} rx={12} fill={col} stroke={K} strokeWidth={6} />
      <ellipse cx={0} cy={-90} rx={70} ry={14} fill="#ddd" stroke={K} strokeWidth={6} />
      <rect x={-70} y={-40} width={140} height={70} fill={CREAM} stroke={K} strokeWidth={4} />
      <text x={0} y={-12} textAnchor="middle" fontFamily="Archivo Black" fontSize={label.length > 5 ? 22 : 30} fill={K}>CANNED</text>
      <text x={0} y={22} textAnchor="middle" fontFamily="Archivo Black" fontSize={label.length > 5 ? 26 : 36} fill={BLOOD}>{label}</text>
    </Svg>
  );
}

export function Palm({ x, y, s = 1, t, o = 1 }: { x: number; y: number; s?: number; t: number; o?: number }) {
  const sway = Math.sin(t * 1.4 + x) * 6;
  return (
    <Svg x={x} y={y - 300 * s} w={500} h={640} scale={s} o={o} rot={sway * 0.3}>
      <g transform="translate(0,300)">
        <path d="M-14,0 Q-30,-180 20,-400" fill="none" stroke={K} strokeWidth={40} />
        <path d="M-14,0 Q-30,-180 20,-400" fill="none" stroke="#c88a4a" strokeWidth={26} />
        {[-150, -100, -40, 20, 80, 140].map((a, i) => <path key={i} d={`M20,-400 q${Math.cos(((a + sway) * Math.PI) / 180) * 120},${-60 + Math.abs(a) * 0.3} ${Math.cos(((a + sway) * Math.PI) / 180) * 220},${20 + Math.abs(a) * 0.6}`} fill="none" stroke={i % 2 ? MINT : "#1fd68a"} strokeWidth={26} strokeLinecap="round" />)}
      </g>
    </Svg>
  );
}

export function Cart({ x, y, s = 1, t, o = 1, flip }: { x: number; y: number; s?: number; t: number; o?: number; flip?: boolean }) {
  const r = t * 400;
  return (
    <Svg x={x} y={y - 120 * s} w={360} h={280} scale={s} sx={flip ? -1 : 1} o={o}>
      <path d="M-160,-110 L-120,-110 L-80,60 L130,60 L160,-70 L-110,-70" fill="none" stroke={K} strokeWidth={10} strokeLinejoin="round" />
      {[-60, -10, 40, 90].map((gx, i) => <line key={i} x1={gx} y1={-70} x2={gx - 6} y2={60} stroke={K} strokeWidth={5} />)}
      <line x1={-100} y1={-10} x2={145} y2={-10} stroke={K} strokeWidth={5} />
      {[-60, 110].map((wx, i) => <g key={i} transform={`translate(${wx},100) rotate(${r})`}><circle r={22} fill={VAPOR} stroke={K} strokeWidth={6} /><line x1={-18} y1={0} x2={18} y2={0} stroke={K} strokeWidth={4} /></g>)}
    </Svg>
  );
}

export function DiscoSnail({ x, y, s = 1, t, o = 1, stalk = 1 }: { x: number; y: number; s?: number; t: number; o?: number; stalk?: number }) {
  const st = (stalk - 1) * 160, sw = Math.sin(t * 3) * 30 * stalk;
  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let a = 0; a < 8 + r * 5; a++) {
    const ang = (a / (8 + r * 5)) * Math.PI * 2 + t * 0.5 * (r % 2 ? 1 : -1);
    const rr = 34 + r * 34;
    tiles.push(<rect key={`${r}-${a}`} x={-13} y={-13} width={26} height={26} fill={[TEAL, VAPOR, ACID, CREAM, LILAC][(a + r + Math.floor(t * 9)) % 5]} stroke={K} strokeWidth={3} transform={`translate(${Math.cos(ang) * rr},${-160 + Math.sin(ang) * rr}) rotate(${(ang * 180) / Math.PI})`} />);
  }
  return (
    <Svg x={x} y={y - 170 * s} w={640} h={460} scale={s} o={o}>
      <g transform="translate(0,170)">
        <path d={`M-250,-110 Q-260,${-200 - st * 0.5} ${-230 - sw},${-250 - st} M-200,-110 Q-190,${-210 - st * 0.5} ${-170 + sw},${-240 - st}`} fill="none" stroke={K} strokeWidth={9} />
        <circle cx={-230 - sw} cy={-252 - st} r={18 * stalk} fill={CREAM} stroke={K} strokeWidth={5} /><circle cx={-170 + sw} cy={-242 - st} r={18 * stalk} fill={CREAM} stroke={K} strokeWidth={5} />
        <circle cx={-228 - sw} cy={-250 - st} r={8 * stalk} fill={K} /><circle cx={-168 + sw} cy={-240 - st} r={8 * stalk} fill={K} />
        <path d="M-290,0 Q-300,-110 -200,-110 L190,-40 Q250,-20 270,0Z" fill={MINT} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx={0} cy={-160} r={170} fill="#c7c1d6" stroke={K} strokeWidth={SW} />
        {tiles}
      </g>
    </Svg>
  );
}

export const clamp01 = clamp;
export { rnd, TERM };

// ------------------------------------------------------------------ v3: springs, chicken legs, the bots, floppy birds
/** an accordion spring neck from y0 up to y1 (local coordinates, x = 0) */
export function Spring({ y0, y1, t, w = 34 }: { y0: number; y1: number; t: number; w?: number }) {
  const n = Math.max(3, Math.round((y0 - y1) / 26));
  let d = `M0,${y0}`;
  for (let i = 1; i <= n; i++) d += ` L${(i % 2 ? 1 : -1) * w + Math.sin(t * 8 + i) * 4},${y0 + ((y1 - y0) * i) / n}`;
  d += ` L0,${y1}`;
  return <g><path d={d} fill="none" stroke={K} strokeWidth={16} strokeLinejoin="round" /><path d={d} fill="none" stroke="#bfc6d6" strokeWidth={8} strokeLinejoin="round" /></g>;
}
/** a chicken leg hanging from (x, y), length 150, walking with phase k */
export function ChickenLeg({ x, y, t, k, len = 150 }: { x: number; y: number; t: number; k: number; len?: number }) {
  const sw = Math.sin(t * 9 + k) * 28, lift = Math.max(0, Math.sin(t * 9 + k)) * 24;
  const kx = x + sw * 0.4 + 18, ky = y + len * 0.5, fx = x + sw, fy = y + len - lift;
  return (
    <g>
      <path d={`M${x},${y} L${kx},${ky} L${fx},${fy}`} fill="none" stroke={K} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M${x},${y} L${kx},${ky} L${fx},${fy}`} fill="none" stroke="#ffb02e" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M${fx - 30},${fy + 4} L${fx},${fy} L${fx + 30},${fy + 6} M${fx},${fy} L${fx + 4},${fy + 26}`} fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
}
/** a little helper robot: a radio body, a screen eye, noodle arms, one spring leg on a wheel, an antenna. feet at (x, y); s = 1 is ~330 px */
export function Bot({ x, y, s = 1, t, col = LILAC, face = "^_^", hop = 0, wave = 1, flip, o = 1, tall = 1 }: { x: number; y: number; s?: number; t: number; col?: string; face?: string; hop?: number; wave?: number; flip?: boolean; o?: number; tall?: number }) {
  const leg = 70 * tall + hop * 60;
  const aw = Math.sin(t * 8) * 50 * wave;
  const arm = (side: number) => `M${side * 80},-${leg + 90} C${side * 150},-${leg + 120 + aw * side} ${side * 120},-${leg + 220 + aw} ${side * (150 + aw * 0.4)},-${leg + 250 - aw * side}`;
  return (
    <Svg x={x} y={y - 230 * s} w={420} h={520} scale={s} sx={flip ? -1 : 1} o={o}>
      <g transform="translate(0,230)">
        <circle cx={0} cy={-26} r={26} fill={K} /><circle cx={0} cy={-26} r={12} fill={ACID} transform={`rotate(${t * 500} 0 -26)`} />
        <Spring y0={-40} y1={-leg - 10} t={t} w={18} />
        {[-1, 1].map((sd) => <g key={sd}><path d={arm(sd)} fill="none" stroke={K} strokeWidth={18} strokeLinecap="round" /><path d={arm(sd)} fill="none" stroke="#bfc6d6" strokeWidth={9} strokeLinecap="round" /></g>)}
        <rect x={-90} y={-leg - 160} width={180} height={150} rx={22} fill={col} stroke={K} strokeWidth={SW} />
        <rect x={-62} y={-leg - 140} width={124} height={74} rx={10} fill="#06140c" stroke={K} strokeWidth={5} />
        <text x={0} y={-leg - 88} textAnchor="middle" fontFamily="VT323" fontSize={face.length > 4 ? 40 : 50} fill={PHOS}>{(t % 3.1) < 0.12 ? "-_-" : face}</text>
        {[0, 1, 2].map((i) => <line key={i} x1={-56} y1={-leg - 50 + i * 12} x2={56} y2={-leg - 50 + i * 12} stroke={K} strokeWidth={5} />)}
        <path d={`M30,-${leg + 160} L${50 + Math.sin(t * 5) * 20},-${leg + 240}`} stroke={K} strokeWidth={6} />
        <circle cx={50 + Math.sin(t * 5) * 20} cy={-leg - 244} r={13} fill={Math.floor(t * 5) % 2 ? BLOOD : ACID} stroke={K} strokeWidth={5} />
      </g>
    </Svg>
  );
}
/** a floppy disk with bird wings */
export function FloppyBird({ x, y, s = 1, t, col = TEAL, o = 1 }: { x: number; y: number; s?: number; t: number; col?: string; o?: number }) {
  const f = Math.sin(t * 16) * 50;
  return (
    <Svg x={x} y={y} w={340} h={240} scale={s} o={o} rot={Math.sin(t * 2) * 10}>
      <path d={`M-40,-10 Q-110,${-60 - f} -170,${-20 - f} Q-110,${0 - f * 0.3} -40,20Z`} fill={CREAM} stroke={K} strokeWidth={5} />
      <path d={`M40,-10 Q110,${-60 - f} 170,${-20 - f} Q110,${0 - f * 0.3} 40,20Z`} fill={CREAM} stroke={K} strokeWidth={5} />
      <rect x={-60} y={-60} width={120} height={120} rx={8} fill={col} stroke={K} strokeWidth={6} />
      <rect x={-36} y={-60} width={72} height={40} fill="#d8d8e0" stroke={K} strokeWidth={4} />
      <rect x={-42} y={4} width={84} height={56} fill={CREAM} stroke={K} strokeWidth={4} />
      <circle cx={-14} cy={26} r={7} fill={K} /><circle cx={14} cy={26} r={7} fill={K} />
      <path d="M-8,40 L8,40 L0,52Z" fill="#ff9a1f" stroke={K} strokeWidth={3} />
    </Svg>
  );
}

/** a spring tail with a blinking bulb, from the hoodie's back (Host-local coordinates) */
export function TailSpring({ t, len }: { t: number; len: number }) {
  const n = 9; let d = "M90,-250";
  for (let i = 1; i <= n; i++) { const k = i / n; d += ` L${90 + k * len * 0.9 + (i % 2 ? 14 : -14)},${-250 + Math.sin(t * 7 + k * 4) * 60 * k - k * len * 0.4}`; }
  const ex = 90 + len * 0.9, ey = -250 + Math.sin(t * 7 + 4) * 60 - len * 0.4;
  return <g><path d={d} fill="none" stroke={K} strokeWidth={14} strokeLinejoin="round" /><path d={d} fill="none" stroke="#bfc6d6" strokeWidth={6} strokeLinejoin="round" /><circle cx={ex} cy={ey} r={22} fill={Math.floor(t * 4) % 2 ? ACID : VAPOR} stroke={K} strokeWidth={6} /></g>;
}
/** a spare CRT head that floats on its own */
export function MiniHead({ x, y, s = 0.4, t, face = "(o_o)", sky = false, rot = 0 }: { x: number; y: number; s?: number; t: number; face?: string; sky?: boolean; rot?: number }) {
  return <Svg x={x} y={y} w={360} h={360} scale={s} rot={rot}><Head t={t} screen={sky ? { sky: true } : { face }} k={Math.round(x)} /></Svg>;
}
/** a fish with long human legs in yellow boots, strolling */
export function LegFish({ x, y, s = 1, t, col = "#5fd0ff", o = 1, flip }: { x: number; y: number; s?: number; t: number; col?: string; o?: number; flip?: boolean }) {
  const w = t * 9;
  const leg = (dx: number, ph: number) => { const sw = Math.sin(w + ph) * 40, lift = Math.max(0, -Math.sin(w + ph)) * 30; return <g key={dx}><path d={`M${dx},-330 Q${dx + sw * 0.3 + 30},-170 ${dx + sw},${-40 - lift}`} fill="none" stroke={K} strokeWidth={30} strokeLinecap="round" /><path d={`M${dx},-330 Q${dx + sw * 0.3 + 30},-170 ${dx + sw},${-40 - lift}`} fill="none" stroke="#e9c7a8" strokeWidth={18} strokeLinecap="round" /><path d={`M${dx + sw - 22},${-70 - lift} L${dx + sw + 18},${-70 - lift} L${dx + sw + 20},${-24 - lift} Q${dx + sw + 60},${-24 - lift} ${dx + sw + 60},${-lift} L${dx + sw - 24},${-lift}Z`} fill="#ffe14d" stroke={K} strokeWidth={6} strokeLinejoin="round" /></g>; };
  return (
    <Svg x={x} y={y - 260 * s} w={560} h={620} scale={s} sx={flip ? -1 : 1} o={o} rot={Math.sin(w) * 4}>
      <g transform="translate(0,260)">
        {leg(-40, 0)}{leg(40, Math.PI)}
        <path d={`M-200,-420 Q-60,-540 120,-430 L220,${-500 + Math.sin(t * 12) * 30} L210,${-360 + Math.sin(t * 12) * 30} L120,-400 Q-60,-300 -200,-420Z`} fill={col} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
        {[-120, -60, 0, 60].map((sx, i) => <path key={i} d={`M${sx},-470 q20,30 0,60`} fill="none" stroke={K} strokeWidth={4} opacity={0.5} />)}
        <circle cx={-140} cy={-440} r={26} fill={CREAM} stroke={K} strokeWidth={5} /><circle cx={-146 + Math.sin(t * 3) * 6} cy={-440} r={12} fill={K} />
        <path d="M-200,-410 q-14,8 0,16" fill="none" stroke={K} strokeWidth={5} />
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ v5: canned goods with personality
/** a can in one of five shapes, with an optional face, legs that kick, and a lid that pops a spring snake */
export function FancyCan({ x, y, s = 1, t, label = "HEALTH", col = TEAL, shape = 0, face = false, legs = false, open = 0, rot = 0, o = 1, kick = 0 }: { x: number; y: number; s?: number; t: number; label?: string; col?: string; shape?: number; face?: boolean; legs?: boolean; open?: number; rot?: number; o?: number; kick?: number }) {
  const W = [140, 110, 180, 150, 120][shape % 5], H = [180, 250, 120, 170, 220][shape % 5];
  const top = -H / 2;
  const fs = Math.min(36, (W - 16) / Math.max(4, label.length) * 1.7);
  const pat = ["", `repeating-linear-gradient`, "", "", ""][0];
  void pat;
  const body = (() => {
    if (shape % 5 === 3) return <><path d={`M${-W / 2 + 10},${top + 20} Q${-W / 2 - 10},${top + 40} ${-W / 2},${H / 2 - 20} Q${-W / 2},${H / 2} ${-W / 2 + 20},${H / 2} L${W / 2 - 20},${H / 2} Q${W / 2},${H / 2} ${W / 2},${H / 2 - 20} Q${W / 2 + 10},${top + 40} ${W / 2 - 10},${top + 20}Z`} fill={col} stroke={K} strokeWidth={6} opacity={0.92} /><rect x={-W / 2 + 6} y={top} width={W - 12} height={26} rx={6} fill={BLOOD} stroke={K} strokeWidth={5} /></>;
    if (shape % 5 === 4) return <><rect x={-W / 2} y={top + 30} width={W} height={H - 30} rx={20} fill={col} stroke={K} strokeWidth={6} /><rect x={-20} y={top} width={40} height={34} fill="#ccc" stroke={K} strokeWidth={5} /><rect x={-10} y={top - 18} width={34} height={20} fill={BLOOD} stroke={K} strokeWidth={4} /></>;
    return <><rect x={-W / 2} y={top} width={W} height={H} rx={12} fill={col} stroke={K} strokeWidth={6} /><ellipse cx={0} cy={top} rx={W / 2} ry={14} fill="#ddd" stroke={K} strokeWidth={6} /></>;
  })();
  const stripes = Array.from({ length: Math.floor(W / 22) }, (_, j) => <line key={j} x1={-W / 2 + 10 + j * 22} y1={top + 8} x2={-W / 2 + 10 + j * 22} y2={H / 2 - 6} stroke={K} strokeWidth={3} opacity={0.12} />);
  const lid = open > 0;
  const springLen = open * 220;
  const kx = Math.sin(t * 9) * 26 * kick;
  return (
    <Svg x={x} y={y} w={W + 260} h={H + 520} scale={s} rot={rot} o={o}>
      {legs && [-1, 1].map((sd) => { const ph = Math.sin(t * 9 + (sd > 0 ? Math.PI : 0)); const up = Math.max(0, ph) * 70 * kick; return <g key={sd}><path d={`M${sd * W * 0.2},${H / 2 - 4} L${sd * W * 0.25 + kx * 0.3},${H / 2 + 50 - up * 0.5} L${sd * W * 0.3 + sd * up},${H / 2 + 90 - up}`} fill="none" stroke={K} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /><ellipse cx={sd * W * 0.3 + sd * up + sd * 12} cy={H / 2 + 92 - up} rx={22} ry={11} fill={VAPOR} stroke={K} strokeWidth={5} /></g>; })}
      {body}
      {stripes}
      <rect x={-W / 2 + 4} y={-30} width={W - 8} height={62} fill={CREAM} stroke={K} strokeWidth={4} />
      <text x={0} y={-6} textAnchor="middle" fontFamily="Archivo Black" fontSize={Math.min(20, fs * 0.7)} fill={K}>CANNED</text>
      <text x={0} y={22} textAnchor="middle" fontFamily="Archivo Black" fontSize={fs} fill={BLOOD}>{label}</text>
      {face && <g transform={`translate(0,${top + 34})`}><circle cx={-W * 0.18} cy={0} r={12} fill={CREAM} stroke={K} strokeWidth={4} /><circle cx={W * 0.18} cy={0} r={12} fill={CREAM} stroke={K} strokeWidth={4} /><circle cx={-W * 0.18 + Math.sin(t * 3) * 4} cy={1} r={5} fill={K} /><circle cx={W * 0.18 + Math.sin(t * 3) * 4} cy={1} r={5} fill={K} /><path d={`M${-W * 0.12},16 Q0,${30 + Math.sin(t * 9) * 8} ${W * 0.12},16`} fill="none" stroke={K} strokeWidth={4} /></g>}
      {lid && (
        <g>
          <path d={(() => { let d = `M0,${top}`; const n = 10; for (let j = 1; j <= n; j++) d += ` L${(j % 2 ? 1 : -1) * 22 + Math.sin(t * 12 + j) * 6},${top - (springLen * j) / n}`; return d; })()} fill="none" stroke={K} strokeWidth={12} strokeLinejoin="round" />
          <path d={(() => { let d = `M0,${top}`; const n = 10; for (let j = 1; j <= n; j++) d += ` L${(j % 2 ? 1 : -1) * 22 + Math.sin(t * 12 + j) * 6},${top - (springLen * j) / n}`; return d; })()} fill="none" stroke={ACID} strokeWidth={5} strokeLinejoin="round" />
          <g transform={`translate(0,${top - springLen - 26}) rotate(${Math.sin(t * 10) * 20})`}><circle r={34} fill={[VAPOR, ACID, TEAL, PEACH][Math.abs(Math.round(x)) % 4]} stroke={K} strokeWidth={6} /><circle cx={-11} cy={-6} r={6} fill={K} /><circle cx={11} cy={-6} r={6} fill={K} /><path d="M-12,10 Q0,22 12,10" fill="none" stroke={K} strokeWidth={4} /></g>
          <ellipse cx={-W * 0.5} cy={top - 40 - open * 60} rx={W / 2} ry={14} fill="#ddd" stroke={K} strokeWidth={6} transform={`rotate(${-40 - open * 200} ${-W * 0.5} ${top - 40 - open * 60})`} />
        </g>
      )}
    </Svg>
  );
}

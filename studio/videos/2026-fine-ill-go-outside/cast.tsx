// The cast, drawn in SVG with thick ink outlines like stickers: Bean (the hero), me (the assistant sparkle),
// the dog, the perfectly round bird, the crow, the gnome, the disco snail, the monitor, the little free library.
import React from "react";
import { CORAL, CYAN, HOT, INK, LIME, PINK, Svg, VIO, YEL, clamp } from "./lib";

const K = INK;
const SW = 9; // outline width

// ------------------------------------------------------------------ Bean
export type Outfit = { blanket?: boolean; socks?: boolean; boots?: boolean; coat?: boolean; hat?: boolean; leaf?: boolean; keys?: boolean; phone?: boolean; grey?: number; web?: boolean };
export type Eyes = "open" | "happy" | "wide" | "dead" | "closed" | "star" | "spiral";
export type Mouth = "flat" | "smile" | "grin" | "o" | "frown" | "wobble" | "scream";
export type BeanProps = { x: number; y: number; s?: number; o?: Outfit; aL?: number; aR?: number; eyes?: Eyes; mouth?: Mouth; walk?: number; squash?: number; rot?: number; flip?: boolean; look?: number; op?: number; sticker?: boolean; blush?: number };

function mixGrey(c: string, g = 0) {
  if (g <= 0) return c;
  const n = parseInt(c.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
  const l = 0.3 * r + 0.59 * gg + 0.11 * b;
  const m = (v: number) => Math.round(v + (l - v) * g);
  return `rgb(${m(r)},${m(gg)},${m(b)})`;
}

function Arm({ x, y, a, len = 118, col, hand, item }: { x: number; y: number; a: number; len?: number; col: string; hand: string; item?: React.ReactNode }) {
  const r = ((a + 0) * Math.PI) / 180;
  const ex = x + Math.sin(r) * len * Math.sign(x || 1), ey = y + Math.cos(r) * len;
  return (
    <g>
      <line x1={x} y1={y} x2={ex} y2={ey} stroke={K} strokeWidth={44} strokeLinecap="round" />
      <line x1={x} y1={y} x2={ex} y2={ey} stroke={col} strokeWidth={28} strokeLinecap="round" />
      <circle cx={ex} cy={ey} r={21} fill={hand} stroke={K} strokeWidth={SW} />
      {item && <g transform={`translate(${ex},${ey})`}>{item}</g>}
    </g>
  );
}

function Eye({ x, y, kind, look = 0 }: { x: number; y: number; kind: Eyes; look?: number }) {
  if (kind === "happy") return <path d={`M${x - 26},${y + 8} Q${x},${y - 26} ${x + 26},${y + 8}`} fill="none" stroke={K} strokeWidth={11} strokeLinecap="round" />;
  if (kind === "closed") return <path d={`M${x - 24},${y} Q${x},${y + 14} ${x + 24},${y}`} fill="none" stroke={K} strokeWidth={10} strokeLinecap="round" />;
  if (kind === "star") return <path d={`M${x},${y - 34} L${x + 10},${y - 10} L${x + 34},${y - 8} L${x + 15},${y + 8} L${x + 22},${y + 32} L${x},${y + 18} L${x - 22},${y + 32} L${x - 15},${y + 8} L${x - 34},${y - 8} L${x - 10},${y - 10}Z`} fill={YEL} stroke={K} strokeWidth={6} strokeLinejoin="round" />;
  if (kind === "spiral") return <g><circle cx={x} cy={y} r={30} fill="#fff" stroke={K} strokeWidth={8} /><path d={`M${x},${y} m-4,0 a4,4 0 1,1 8,0 a9,9 0 1,1 -17,0 a14,14 0 1,1 27,0`} fill="none" stroke={K} strokeWidth={5} /></g>;
  const ry = kind === "wide" ? 40 : 34, pr = kind === "wide" ? 9 : 15;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={28} ry={ry} fill="#fff" stroke={K} strokeWidth={8} />
      <circle cx={x + 6 + look * 8} cy={y + 6} r={pr} fill={K} />
      <circle cx={x + 1 + look * 8} cy={y - 2} r={5} fill="#fff" />
      {kind === "dead" && <path d={`M${x - 32},${y - 2} L${x + 32},${y - 2} L${x + 32},${y - ry - 6} L${x - 32},${y - ry - 6}Z`} fill="#ff9fc8" stroke={K} strokeWidth={8} />}
    </g>
  );
}

function MouthShape({ kind }: { kind: Mouth }) {
  const y = -258;
  switch (kind) {
    case "smile": return <path d={`M-30,${y} Q0,${y + 30} 30,${y}`} fill="none" stroke={K} strokeWidth={10} strokeLinecap="round" />;
    case "grin": return <path d={`M-42,${y - 6} Q0,${y + 62} 42,${y - 6}Z`} fill="#c4183c" stroke={K} strokeWidth={9} strokeLinejoin="round" />;
    case "o": return <ellipse cx={0} cy={y + 8} rx={16} ry={20} fill="#c4183c" stroke={K} strokeWidth={8} />;
    case "scream": return <ellipse cx={0} cy={y + 14} rx={30} ry={38} fill="#c4183c" stroke={K} strokeWidth={9} />;
    case "frown": return <path d={`M-26,${y + 14} Q0,${y - 10} 26,${y + 14}`} fill="none" stroke={K} strokeWidth={10} strokeLinecap="round" />;
    case "wobble": return <path d={`M-32,${y + 6} q8,-10 16,0 q8,10 16,0 q8,-10 16,0 q8,10 16,0`} fill="none" stroke={K} strokeWidth={9} strokeLinecap="round" />;
    default: return <line x1={-24} y1={y + 6} x2={24} y2={y + 6} stroke={K} strokeWidth={10} strokeLinecap="round" />;
  }
}

/** Bean, feet at (x, y). s = 1 is about 440 px tall. */
export function Bean({ x, y, s = 1, o = {}, aL = 10, aR = 10, eyes = "open", mouth = "smile", walk = 0, squash = 0, rot = 0, flip = false, look = 0, op = 1, sticker = true, blush = 1 }: BeanProps) {
  const g = o.grey ?? 0;
  const skin = mixGrey("#ffb0d0", g), hood = mixGrey("#b48cff", g), coat = mixGrey("#ff3b3b", g), boot = mixGrey(YEL, g), sock = mixGrey(LIME, g), hair = mixGrey("#5b2a86", g);
  const lw = Math.sin(walk) * 26, rw = -Math.sin(walk) * 26;
  const lift = (w: number) => Math.max(0, -Math.sin(w)) * 26;
  const body = o.coat ? coat : hood;
  const leg = (dx: number, sw: number, ph: number) => {
    const ly = -lift(ph);
    return (
      <g transform={`translate(${dx + sw},${ly})`}>
        <rect x={-19} y={-110} width={38} height={92} rx={16} fill={o.socks || o.boots ? sock : skin} stroke={K} strokeWidth={SW} />
        {o.socks && !o.boots && <><line x1={-15} y1={-70} x2={15} y2={-70} stroke={PINK} strokeWidth={10} /><line x1={-15} y1={-50} x2={15} y2={-50} stroke={PINK} strokeWidth={10} /></>}
        {o.boots ? (
          <g>
            <path d="M-30,-78 L26,-78 L28,-22 Q60,-22 62,0 L-34,0 Z" fill={boot} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
            <circle cx={-6} cy={-48} r={7} fill={K} /><circle cx={14} cy={-48} r={7} fill={K} />
            <path d="M-8,-30 Q4,-20 16,-30" fill="none" stroke={K} strokeWidth={5} strokeLinecap="round" />
          </g>
        ) : (
          <ellipse cx={8} cy={-12} rx={34} ry={16} fill={o.socks ? sock : skin} stroke={K} strokeWidth={SW} />
        )}
      </g>
    );
  };
  return (
    <Svg x={x} y={y - 230 * s} w={560} h={600} scale={s} rot={rot} sx={flip ? -1 : 1} sy={1 - squash} o={op} sticker={sticker ? "#fff" : undefined}>
      <g transform="translate(0,230)">
        {!o.blanket && leg(-42, lw, walk)}
        {!o.blanket && leg(42, rw, walk + Math.PI)}
        {/* body */}
        {!o.blanket && <path d="M-118,-110 Q-128,-250 -60,-262 L60,-262 Q128,-250 118,-110 Q110,-84 0,-84 Q-110,-84 -118,-110Z" fill={body} stroke={K} strokeWidth={SW} strokeLinejoin="round" />}
        {!o.blanket && o.coat && [0, 1, 2].map((i) => <path key={i} d={`M-112,${-210 + i * 40} Q0,${-196 + i * 40} 112,${-210 + i * 40}`} fill="none" stroke={K} strokeWidth={5} opacity={0.6} />)}
        {!o.blanket && !o.coat && <path d="M-40,-150 L40,-150 L34,-106 L-34,-106Z" fill={mixGrey("#9a6cf0", g)} stroke={K} strokeWidth={6} />}
        {/* arms */}
        {!o.blanket && <Arm x={-104} y={-220} a={aL} col={body} hand={skin} />}
        {!o.blanket && <Arm x={104} y={-220} a={aR} col={body} hand={skin} item={o.phone ? <g><rect x={-18} y={-30} width={36} height={60} rx={6} fill="#222" stroke={K} strokeWidth={5} /><rect x={-12} y={-24} width={24} height={46} fill={CYAN} /></g> : o.keys ? <text x={-6} y={30} fontSize={56}>🔑</text> : undefined} />}
        {/* blanket burrito */}
        {o.blanket && (
          <g>
            <path d="M-150,0 Q-170,-200 -110,-300 Q0,-360 110,-300 Q170,-200 150,0Z" fill={mixGrey("#3c7bff", g)} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
            {[-100, -40, 20, 80].map((xx, i) => <line key={i} x1={xx} y1={-320} x2={xx + 20} y2={0} stroke={mixGrey("#ffd400", g)} strokeWidth={14} opacity={0.75} />)}
            {[-240, -160, -80].map((yy, i) => <line key={"h" + i} x1={-150} y1={yy} x2={150} y2={yy + 10} stroke={mixGrey(PINK, g)} strokeWidth={12} opacity={0.6} />)}
          </g>
        )}
        {/* head */}
        <g transform={`translate(0,${o.blanket ? -10 : 0})`}>
          <ellipse cx={0} cy={-320} rx={122} ry={108} fill={skin} stroke={K} strokeWidth={SW} />
          {!o.hat && <path d="M-60,-418 Q-50,-470 -10,-430 Q10,-480 36,-428 Q70,-460 66,-410" fill={hair} stroke={K} strokeWidth={SW} strokeLinejoin="round" />}
          {o.hat && (
            <g>
              <path d="M-118,-350 Q-120,-460 0,-466 Q120,-460 118,-350Z" fill={mixGrey(CYAN, g)} stroke={K} strokeWidth={SW} />
              <rect x={-124} y={-372} width={248} height={36} rx={14} fill={mixGrey(HOT, g)} stroke={K} strokeWidth={SW} />
              <circle cx={0} cy={-472} r={26} fill={mixGrey(YEL, g)} stroke={K} strokeWidth={SW} />
            </g>
          )}
          {o.leaf && <path d="M40,-420 Q90,-470 120,-440 Q90,-400 40,-420Z" fill={LIME} stroke={K} strokeWidth={6} />}
          <Eye x={-44} y={-326} kind={eyes} look={look} />
          <Eye x={44} y={-326} kind={eyes} look={look} />
          {blush > 0 && <><ellipse cx={-84} cy={-280} rx={22} ry={13} fill="#ff5fa2" opacity={0.7 * blush} /><ellipse cx={84} cy={-280} rx={22} ry={13} fill="#ff5fa2" opacity={0.7 * blush} /></>}
          <MouthShape kind={mouth} />
          {o.web && <g stroke="#fff" strokeWidth={4} fill="none" opacity={0.9}><path d="M-120,-420 L-40,-340 M-120,-420 L-120,-330 M-120,-420 L-30,-420" /><path d="M-110,-380 Q-80,-385 -78,-412 M-100,-350 Q-60,-360 -55,-410" /></g>}
        </g>
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ me: the assistant sparkle
export function Me({ x, y, s = 1, t, mood = "smile", wave = 0, rot = 0, op = 1 }: { x: number; y: number; s?: number; t: number; mood?: "smile" | "grin" | "o" | "wink"; wave?: number; rot?: number; op?: number }) {
  const wob = Math.sin(t * 9) * 5;
  const arm = -60 + Math.sin(t * 14) * 40 * wave;
  return (
    <Svg x={x} y={y} w={420} h={420} scale={s} rot={rot + Math.sin(t * 3) * 6} o={op} sticker="#fff">
      <path d="M0,-170 C18,-60 60,-18 170,0 C60,18 18,60 0,170 C-18,60 -60,18 -170,0 C-60,-18 -18,-60 0,-170Z" fill={CORAL} stroke={K} strokeWidth={10} strokeLinejoin="round" />
      <path d="M0,-120 C10,-50 40,-14 110,0" fill="none" stroke="#ffb199" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
      <line x1={-60} y1={30} x2={-110} y2={30 + arm} stroke={K} strokeWidth={14} strokeLinecap="round" />
      <circle cx={-110} cy={30 + arm} r={14} fill="#fff" stroke={K} strokeWidth={6} />
      <line x1={60} y1={30} x2={110} y2={40} stroke={K} strokeWidth={14} strokeLinecap="round" />
      <circle cx={110} cy={40} r={14} fill="#fff" stroke={K} strokeWidth={6} />
      <circle cx={-30} cy={-18} r={26} fill="#fff" stroke={K} strokeWidth={7} />
      <circle cx={30} cy={-18} r={26} fill="#fff" stroke={K} strokeWidth={7} />
      {mood === "wink" ? <path d="M14,-18 L46,-18" stroke={K} strokeWidth={8} strokeLinecap="round" /> : <circle cx={30 + wob * 0.8} cy={-14 + Math.cos(t * 11) * 4} r={11} fill={K} />}
      <circle cx={-30 + wob} cy={-14 + Math.sin(t * 13) * 4} r={11} fill={K} />
      {mood === "o" ? <ellipse cx={0} cy={34} rx={13} ry={16} fill="#7a1530" stroke={K} strokeWidth={6} /> : mood === "grin" ? <path d="M-30,24 Q0,74 30,24Z" fill="#7a1530" stroke={K} strokeWidth={6} /> : <path d="M-22,28 Q0,50 22,28" fill="none" stroke={K} strokeWidth={7} strokeLinecap="round" />}
    </Svg>
  );
}

// ------------------------------------------------------------------ the dog (feet at x, y)
export function Dog({ x, y, s = 1, t, jacket = 0, flip = false, trick = 0, op = 1, col = "#ffcf8a", spot = "#b5651d", rot = 0 }: { x: number; y: number; s?: number; t: number; jacket?: number; flip?: boolean; trick?: number; op?: number; col?: string; spot?: string; rot?: number }) {
  const wag = Math.sin(t * 22) * 25;
  const step = Math.sin(t * 12) * 8;
  const puff = 1 + jacket * 0.9;
  return (
    <Svg x={x} y={y - 130 * s} w={520} h={360} scale={s} sx={flip ? -1 : 1} rot={rot + trick * 360} o={op} sticker="#fff">
      <g transform="translate(0,130)">
        <path d={`M150,-150 q40,-30 ${40 + wag * 0.6},-90`} fill="none" stroke={K} strokeWidth={26} strokeLinecap="round" />
        <path d={`M150,-150 q40,-30 ${40 + wag * 0.6},-90`} fill="none" stroke={col} strokeWidth={12} strokeLinecap="round" />
        {[-100, -50, 70, 120].map((lx, i) => <rect key={i} x={lx - 16} y={-80 + (i % 2 ? step : -step) * 0.3} width={32} height={80 - (i % 2 ? step : -step) * 0.3} rx={14} fill={col} stroke={K} strokeWidth={SW} />)}
        <ellipse cx={10} cy={-140} rx={170} ry={82} fill={col} stroke={K} strokeWidth={SW} />
        <ellipse cx={60} cy={-160} rx={44} ry={30} fill={spot} opacity={0.85} />
        {jacket > 0 && (
          <g transform={`translate(10,-140) scale(${puff})`}>
            <path d="M-130,-60 Q0,-110 130,-60 L140,40 Q0,80 -140,40Z" fill={HOT} stroke={K} strokeWidth={SW / puff} strokeLinejoin="round" />
            {[-80, -30, 20, 70].map((qx, i) => <path key={i} d={`M${qx},-84 Q${qx + 10},-10 ${qx},62`} fill="none" stroke={K} strokeWidth={5 / puff} opacity={0.5} />)}
            <rect x={-8} y={-96} width={16} height={160} fill={YEL} stroke={K} strokeWidth={4 / puff} />
          </g>
        )}
        <g transform={`translate(-150,-210) rotate(${Math.sin(t * 6) * 6})`}>
          <ellipse cx={0} cy={0} rx={86} ry={78} fill={col} stroke={K} strokeWidth={SW} />
          <path d="M-60,-50 Q-120,-40 -96,40 Q-70,30 -54,-20Z" fill={spot} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M50,-56 Q110,-50 96,30 Q70,24 54,-24Z" fill={spot} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
          <circle cx={-26} cy={-12} r={13} fill={K} /><circle cx={26} cy={-12} r={13} fill={K} />
          <circle cx={-22} cy={-17} r={4} fill="#fff" /><circle cx={30} cy={-17} r={4} fill="#fff" />
          <ellipse cx={0} cy={22} rx={20} ry={14} fill={K} />
          <path d="M-20,40 Q0,56 20,40" fill="none" stroke={K} strokeWidth={6} strokeLinecap="round" />
          <path d="M-8,46 Q0,80 10,46Z" fill="#ff6b8a" stroke={K} strokeWidth={5} />
        </g>
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ the perfectly round bird
export function RoundBird({ x, y, r = 120, t, op = 1, col = "#7ac8ff", belly = YEL, rot = 0 }: { x: number; y: number; r?: number; t: number; op?: number; col?: string; belly?: string; rot?: number }) {
  const blink = (t % 3) < 0.12;
  const flap = Math.sin(t * 20) * 14;
  return (
    <Svg x={x} y={y} w={300} h={300} scale={r / 100} rot={rot} o={op} sticker="#fff">
      <path d={`M-96,-10 q-40,${-20 + flap} -30,${30 + flap}`} fill={col} stroke={K} strokeWidth={7} />
      <circle cx={0} cy={0} r={100} fill={col} stroke={K} strokeWidth={8} />
      <ellipse cx={8} cy={40} rx={62} ry={48} fill={belly} />
      <path d={`M90,-6 q40,${-10 - flap} 34,${26 - flap}`} fill={col} stroke={K} strokeWidth={7} />
      {blink ? <><line x1={-40} y1={-28} x2={-16} y2={-28} stroke={K} strokeWidth={6} /><line x1={18} y1={-28} x2={42} y2={-28} stroke={K} strokeWidth={6} /></> : <><circle cx={-28} cy={-28} r={10} fill={K} /><circle cx={30} cy={-28} r={10} fill={K} /><circle cx={-25} cy={-32} r={3.5} fill="#fff" /><circle cx={33} cy={-32} r={3.5} fill="#fff" /></>}
      <path d="M-12,-8 L12,-8 L0,12Z" fill={ORANGE_} stroke={K} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={-56} cy={-2} rx={14} ry={8} fill="#ff7ab8" opacity={0.7} /><ellipse cx={58} cy={-2} rx={14} ry={8} fill="#ff7ab8" opacity={0.7} />
      <line x1={-20} y1={98} x2={-24} y2={124} stroke={ORANGE_} strokeWidth={7} /><line x1={20} y1={98} x2={24} y2={124} stroke={ORANGE_} strokeWidth={7} />
    </Svg>
  );
}
const ORANGE_ = "#ff9a1f";

// ------------------------------------------------------------------ the crow with secrets
export function Crow({ x, y, s = 1, t, op = 1, flip = false }: { x: number; y: number; s?: number; t: number; op?: number; flip?: boolean }) {
  const lean = Math.sin(t * 5) * 6;
  return (
    <Svg x={x} y={y - 120 * s} w={360} h={300} scale={s} sx={flip ? -1 : 1} rot={lean} o={op} sticker="#fff">
      <path d="M60,20 L170,60 L60,60Z" fill="#241b3a" stroke={K} strokeWidth={7} />
      <ellipse cx={0} cy={20} rx={90} ry={70} fill="#2d2147" stroke={K} strokeWidth={8} />
      <path d="M-40,0 Q20,-20 60,40 Q10,60 -40,40Z" fill="#3e2f66" stroke={K} strokeWidth={6} />
      <circle cx={-70} cy={-50} r={56} fill="#2d2147" stroke={K} strokeWidth={8} />
      <path d="M-118,-52 L-170,-38 L-118,-30Z" fill={YEL} stroke={K} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={-82} cy={-62} r={14} fill="#fff" /><circle cx={-86} cy={-60} r={7} fill={K} />
      <path d="M-100,-80 L-62,-76" stroke="#7d6bb0" strokeWidth={7} strokeLinecap="round" />
      <line x1={-20} y1={86} x2={-24} y2={120} stroke={YEL} strokeWidth={8} /><line x1={20} y1={86} x2={24} y2={120} stroke={YEL} strokeWidth={8} />
    </Svg>
  );
}

// ------------------------------------------------------------------ the ridiculous gnome
export function Gnome({ x, y, s = 1, t, op = 1, spin = 0 }: { x: number; y: number; s?: number; t: number; op?: number; spin?: number }) {
  return (
    <Svg x={x} y={y - 200 * s} w={360} h={460} scale={s} sx={Math.cos(spin)} o={op} sticker="#fff">
      <g transform="translate(0,200)">
        <rect x={-60} y={-60} width={50} height={60} rx={12} fill="#6b3b1b" stroke={K} strokeWidth={SW} />
        <rect x={10} y={-60} width={50} height={60} rx={12} fill="#6b3b1b" stroke={K} strokeWidth={SW} />
        <path d="M-90,-50 Q-100,-180 0,-190 Q100,-180 90,-50Z" fill="#2f7dff" stroke={K} strokeWidth={SW} />
        <rect x={-90} y={-110} width={180} height={22} fill="#5a2d0c" stroke={K} strokeWidth={6} />
        <rect x={-14} y={-114} width={28} height={30} fill={YEL} stroke={K} strokeWidth={5} />
        <path d="M-80,-200 Q0,-90 80,-200 Q60,-110 0,-96 Q-60,-110 -80,-200Z" fill="#fff" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx={0} cy={-230} r={60} fill="#ffc9a8" stroke={K} strokeWidth={SW} />
        <circle cx={0} cy={-214} r={22} fill="#ff7a7a" stroke={K} strokeWidth={6} />
        <rect x={-58} y={-262} width={52} height={30} rx={8} fill={K} /><rect x={6} y={-262} width={52} height={30} rx={8} fill={K} />
        <line x1={-6} y1={-250} x2={6} y2={-250} stroke={K} strokeWidth={6} />
        <path d="M-70,-262 Q-20,-470 60,-360 Q50,-300 70,-262Z" fill={HOT} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx={60} cy={-362} r={18} fill={YEL} stroke={K} strokeWidth={6} />
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ the marvelous disco snail
export function Snail({ x, y, s = 1, t, op = 1 }: { x: number; y: number; s?: number; t: number; op?: number }) {
  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < 5; r++) for (let a = 0; a < 6 + r * 4; a++) {
    const ang = (a / (6 + r * 4)) * Math.PI * 2 + t * 0.6;
    const rr = 26 + r * 30;
    const c = [CYAN, PINK, YEL, "#fff", VIO, LIME][(a + r + Math.floor(t * 8)) % 6];
    tiles.push(<rect key={`${r}-${a}`} x={Math.cos(ang) * rr - 12} y={-150 + Math.sin(ang) * rr - 12} width={24} height={24} fill={c} stroke={K} strokeWidth={3} transform={`rotate(${(ang * 180) / Math.PI} ${Math.cos(ang) * rr} ${-150 + Math.sin(ang) * rr})`} />);
  }
  return (
    <Svg x={x} y={y - 160 * s} w={620} h={440} scale={s} o={op} sticker="#fff">
      <g transform="translate(0,160)">
        <path d="M-260,0 Q-280,-60 -220,-80 L-180,-120 Q-170,-200 -150,-230 M-180,-120 Q-200,-210 -220,-240" fill="none" stroke={K} strokeWidth={10} />
        <circle cx={-150} cy={-236} r={16} fill={K} /><circle cx={-222} cy={-246} r={16} fill={K} />
        <path d="M-280,0 Q-300,-90 -200,-100 L180,-40 Q240,-20 260,0Z" fill="#a6ffcb" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx={-210} cy={-60} r={10} fill={K} /><path d="M-240,-34 Q-220,-20 -196,-34" fill="none" stroke={K} strokeWidth={6} />
        <circle cx={0} cy={-150} r={170} fill="#c9c9d9" stroke={K} strokeWidth={SW} />
        {tiles}
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ the monitor (with a face when hungry)
export function Monitor({ x, y, s = 1, t, face = "none", screen = CYAN, op = 1, children }: { x: number; y: number; s?: number; t: number; face?: "none" | "hungry" | "sweet"; screen?: string; op?: number; children?: React.ReactNode }) {
  const chomp = face === "hungry" ? Math.abs(Math.sin(t * 10)) : 0;
  return (
    <Svg x={x} y={y} w={640} h={600} scale={s} o={op} sticker="#fff">
      <rect x={-60} y={170} width={120} height={60} fill="#cfc9dd" stroke={K} strokeWidth={SW} />
      <rect x={-160} y={220} width={320} height={40} rx={12} fill="#cfc9dd" stroke={K} strokeWidth={SW} />
      <rect x={-290} y={-240} width={580} height={420} rx={40} fill="#e7e2f2" stroke={K} strokeWidth={SW} />
      <rect x={-250} y={-200} width={500} height={330} rx={20} fill={screen} stroke={K} strokeWidth={SW} />
      {children}
      {face === "hungry" && (
        <g>
          <circle cx={-90} cy={-90} r={42} fill="#fff" stroke={K} strokeWidth={8} /><circle cx={90} cy={-90} r={42} fill="#fff" stroke={K} strokeWidth={8} />
          <circle cx={-80} cy={-80} r={18} fill={K} /><circle cx={100} cy={-80} r={18} fill={K} />
          <path d="M-150,-150 L-40,-120 M150,-150 L40,-120" stroke={K} strokeWidth={14} strokeLinecap="round" />
          <path d={`M-170,${0 - chomp * 10} L170,${0 - chomp * 10} L150,${20 + chomp * 90} L-150,${20 + chomp * 90}Z`} fill="#5a0b25" stroke={K} strokeWidth={8} />
          {[-120, -60, 0, 60, 120].map((tx, i) => <path key={i} d={`M${tx - 22},${0 - chomp * 10} L${tx + 22},${0 - chomp * 10} L${tx},${34 - chomp * 6}Z`} fill="#fff" stroke={K} strokeWidth={4} />)}
        </g>
      )}
      {face === "sweet" && (
        <g>
          <path d="M-120,-60 Q-90,-100 -60,-60" fill="none" stroke={K} strokeWidth={12} strokeLinecap="round" />
          <path d="M60,-60 Q90,-100 120,-60" fill="none" stroke={K} strokeWidth={12} strokeLinecap="round" />
          <path d="M-50,10 Q0,50 50,10" fill="none" stroke={K} strokeWidth={12} strokeLinecap="round" />
          <ellipse cx={-150} cy={0} rx={26} ry={14} fill={PINK} opacity={0.6} /><ellipse cx={150} cy={0} rx={26} ry={14} fill={PINK} opacity={0.6} />
        </g>
      )}
    </Svg>
  );
}

// ------------------------------------------------------------------ the little free library
export function Library({ x, y, s = 1, t, open = 0, op = 1 }: { x: number; y: number; s?: number; t: number; open?: number; op?: number }) {
  return (
    <Svg x={x} y={y - 260 * s} w={420} h={560} scale={s} o={op} sticker="#fff">
      <g transform="translate(0,260)">
        <rect x={-20} y={-200} width={40} height={200} fill="#8a5a2b" stroke={K} strokeWidth={SW} />
        <path d="M-150,-470 L0,-560 L150,-470Z" fill={HOT} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
        <rect x={-130} y={-470} width={260} height={270} fill="#ffd36b" stroke={K} strokeWidth={SW} />
        <rect x={-100} y={-440} width={200} height={210} fill="#5b3a8c" stroke={K} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-90 + i * 32} y={-400 + (i % 2) * 10} width={26} height={150 - (i % 2) * 10} fill={[CYAN, PINK, LIME, YEL, "#fff", ORANGE_][i]} stroke={K} strokeWidth={4} />)}
        <g transform={`translate(-100,-440) scale(${1 - open},1)`}><rect x={0} y={0} width={200} height={210} fill="rgba(200,240,255,0.55)" stroke={K} strokeWidth={6} /></g>
        <text x={0} y={-480} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill="#fff" stroke={K} strokeWidth={8} paintOrder="stroke">FREE</text>
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ the googly-eyed rock
export function Rock({ x, y, s = 1, t, op = 1, crown = false }: { x: number; y: number; s?: number; t: number; op?: number; crown?: boolean }) {
  const jx = Math.sin(t * 17) * 5, jy = Math.cos(t * 13) * 5;
  return (
    <Svg x={x} y={y - 90 * s} w={360} h={300} scale={s} o={op} sticker="#fff">
      <path d="M-140,80 Q-160,0 -100,-50 Q-40,-100 40,-90 Q130,-70 150,10 Q160,80 120,90Z" fill="#9b93a8" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-80,-30 Q-30,-60 20,-50" fill="none" stroke="#cbc4d6" strokeWidth={12} strokeLinecap="round" />
      <circle cx={-34} cy={10} r={34} fill="#fff" stroke={K} strokeWidth={7} /><circle cx={44} cy={6} r={30} fill="#fff" stroke={K} strokeWidth={7} />
      <circle cx={-34 + jx} cy={14 + jy} r={14} fill={K} /><circle cx={44 - jy} cy={10 + jx} r={12} fill={K} />
      {crown && <path d="M-60,-86 L-60,-140 L-30,-110 L0,-150 L30,-110 L60,-140 L60,-86Z" fill={YEL} stroke={K} strokeWidth={7} strokeLinejoin="round" />}
    </Svg>
  );
}

// ------------------------------------------------------------------ the open door with light
export function Door({ x, y, s = 1, open = 0, op = 1, t }: { x: number; y: number; s?: number; open?: number; op?: number; t: number }) {
  return (
    <Svg x={x} y={y - 300 * s} w={440} h={640} scale={s} o={op}>
      <g transform="translate(0,300)">
        <rect x={-170} y={-610} width={340} height={610} fill={K} />
        <rect x={-150} y={-590} width={300} height={590} fill={`url(#doorlight)`} />
        <defs><radialGradient id="doorlight" cx="0.5" cy="0.6" r="0.7"><stop offset="0" stopColor="#fff" /><stop offset="0.4" stopColor={YEL} /><stop offset="1" stopColor={LIME} /></radialGradient></defs>
        <g transform={`translate(-150,-590) scale(${Math.cos(open * 1.35)},1)`}>
          <rect x={0} y={0} width={300} height={590} fill="#ff7ac0" stroke={K} strokeWidth={SW} />
          <rect x={30} y={30} width={240} height={220} fill="none" stroke={K} strokeWidth={6} />
          <rect x={30} y={290} width={240} height={260} fill="none" stroke={K} strokeWidth={6} />
          <circle cx={262} cy={300} r={16} fill={YEL} stroke={K} strokeWidth={5} />
        </g>
        <rect x={-130} y={-690} width={260} height={70} rx={10} fill="#1fbf4a" stroke={K} strokeWidth={7} />
        <text x={0} y={-640} textAnchor="middle" fontFamily="Archivo Black" fontSize={46} fill="#fff">OUTSIDE</text>
      </g>
    </Svg>
  );
}

/** a cobweb in a corner (a, b = arm length) */
export function Web({ x, y, s = 1, rot = 0, op = 1 }: { x: number; y: number; s?: number; rot?: number; op?: number }) {
  return (
    <Svg x={x} y={y} w={300} h={300} scale={s} rot={rot} o={op}>
      <g stroke="#fff" strokeWidth={4} fill="none" opacity={0.9}>
        <path d="M-150,-150 L150,150 M-150,-150 L-150,150 M-150,-150 L150,-150 M-150,-150 L0,150 M-150,-150 L150,0" />
        {[60, 120, 180, 240].map((r, i) => <path key={i} d={`M${-150 + r},-150 Q${-150 + r * 0.7},${-150 + r * 0.3} ${-150 + r * 0.72},${-150 + r * 0.72} Q${-150 + r * 0.3},${-150 + r * 0.7} -150,${-150 + r}`} />)}
      </g>
    </Svg>
  );
}

export const clamp01 = clamp;
export { LIME };

// "Dog, rock, bird, tree." happens four times, each word about 0.42 s long. Every time is built differently:
//   24 BLAST:   each word is a hard cut to its own world (the neck that won't stop, the rock that lands and runs,
//               the bird that divides, the tree full of eyes)
//   26 TOTEM:   the four stack into one creature, the camera pulling back word by word
//   74 KALEIDO: each word mirrored four ways, spinning
//   76 HEADS:   localhost's head is swapped for each thing in turn, and a choir of bots shows the word
import React from "react";
import {
  ACID, BLOOD, CREAM, Cam, DitherSky, Debris, E, Flash, INK, LILAC, Layer, MINT, MeltFloor, NIGHT, PEACH, RUBIK, S, Svg, TEAL, TERM, Tear, VAPOR,
  backOut, beatIndex, bounce, clamp, easeOut, lerp, outline, pulse, ramp, rnd, wordT,
} from "./lib";
import { Bot, CompassBird, FractalTree, Host, PolyRock, StiltDog } from "./cast";
import { FEET, Plaza, Relativity } from "./world";

const WORDS = ["DOG", "ROCK", "BIRD", "TREE"];
const RE = [/Dog/, /rock/, /bird/, /tree/];
const BG = [VAPOR, ACID, TEAL, NIGHT];
const pop = (u: number, d = 0.18) => (u < 0 ? 0 : backOut(clamp(u / d)));

function phaseAt(t: number, i: number) {
  const ts = RE.map((re) => wordT(i, re));
  let ph = 0;
  for (let k = 0; k < 4; k++) if (t >= ts[k] - 0.04) ph = k;
  return { ph, u: Math.max(0, t - ts[ph]), ts };
}

/** the big arcade word for the current thing */
function Word({ w, u, k, y = 1090 }: { w: string; u: number; k: number; y?: number }) {
  const sc = pop(u, 0.14) * (1 + 0.08 * Math.sin(u * 30));
  const col = [ACID, VAPOR, CREAM, ACID][k];
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, textAlign: "center", fontFamily: RUBIK, fontSize: Math.min(190, Math.round(860 / (w.length * 0.92))), color: col, transform: `rotate(${(k % 2 ? 1 : -1) * 5 + Math.sin(u * 40) * 2}deg) scale(${sc})`, textShadow: outline(INK, 8, 16, `14px 14px 0 ${INK}`) }}>{w}</div>
  );
}

/** a sunburst that spins */
function Burst({ c1, c2, t, o = 1 }: { c1: string; c2: string; t: number; o?: number }) {
  return <Layer style={{ background: `repeating-conic-gradient(from ${t * 90}deg at 50% 42%, ${c1} 0deg 12deg, ${c2} 12deg 24deg)`, opacity: o }} />;
}

/** the bird that divides: 1, 2, 4, 8 ... birds in a grid */
function Mitosis({ u, t, x0 = 40, y0 = 400, w = 1000, h = 900 }: { u: number; t: number; x0?: number; y0?: number; w?: number; h?: number }) {
  const gen = Math.min(6, Math.floor(u / 0.06));
  const n = 2 ** gen;
  const cols = Math.ceil(Math.sqrt(n * (w / h))), rows = Math.ceil(n / cols);
  const cw = w / cols, ch = h / rows, r = Math.min(cw, ch) * 0.38;
  return (
    <>
      {Array.from({ length: n }, (_, j) => (
        <CompassBird key={j} x={x0 + cw * ((j % cols) + 0.5) + Math.sin(t * 9 + j) * r * 0.15} y={y0 + ch * (Math.floor(j / cols) + 0.5) - bounce(t + j * 0.03) * r * 0.3} r={r} t={t + j * 0.21} construct={j === 0 ? 0.6 : 0} />
      ))}
    </>
  );
}

// ------------------------------------------------------------------ 24: BLAST
function Blast({ t, i }: { t: number; i: number }) {
  const { ph, u } = phaseAt(t, i);
  const shake = Math.exp(-u * 7);
  return (
    <>
      <Cam rot={Math.sin(u * 70) * 3 * shake} zoom={1 + 0.12 * shake}>
        {ph === 0 && (
          <>
            <Burst c1={VAPOR} c2="#ff8ae6" t={t} />
            <StiltDog x={640} y={FEET} s={0.85} t={t * 2} leg={380} neck={430 * easeOut(clamp(u / 0.3))} />
            {[0, 1, 2, 3, 4, 5].map((j) => <StiltDog key={j} x={(j * 220 + u * 900) % 1300 - 110} y={FEET + 60} s={0.22} t={t * 3 + j} leg={420} />)}
          </>
        )}
        {ph === 1 && (
          <>
            <Layer style={{ background: ACID }} />
            <MeltFloor t={t * 3} y={900} h={1020} />
            {u >= 0.1 && [0, 1, 2, 3, 4, 5].map((j) => {
              const a = (j / 6) * Math.PI * 2 + 0.3;
              const d = (u - 0.1) * 900;
              return <PolyRock key={j} x={540 + Math.cos(a) * d} y={FEET - 40 + Math.sin(a) * d * 0.4 - Math.sin(Math.min(1, (u - 0.1) * 3) * Math.PI) * 120} s={0.35} t={t + j} tag={false} legs eye run={2} rot={j * 40 + u * 400} />;
            })}
            <PolyRock x={540} y={u < 0.1 ? lerp(-300, FEET, (u / 0.1) ** 2) : FEET - 40} s={1.6} t={t} tag={false} legs={u >= 0.1} eye={u >= 0.1} run={2.5} rot={u < 0.1 ? 20 : Math.sin(t * 18) * 6} />
          </>
        )}
        {ph === 2 && (
          <>
            <DitherSky t={t * 3} />
            <Burst c1="rgba(255,255,255,0.35)" c2="rgba(255,255,255,0)" t={-t} />
            <Mitosis u={u} t={t} y0={380} h={700} />
          </>
        )}
        {ph === 3 && (
          <>
            <Layer style={{ background: `radial-gradient(circle at 50% 70%, ${VAPOR}, ${NIGHT} 60%)` }} />
            <Debris t={t} n={16} seed={24} glyphs={["✦", "*", "·", "+"]} color={CREAM} speed={3} />
            <FractalTree x={540} y={FEET + 40} s={1.5 * (0.4 + 0.6 * pop(u, 0.25))} t={t * 2} depth={Math.min(8, 3 + Math.floor(u / 0.025))} eyes />
          </>
        )}
      </Cam>
      <Word w={WORDS[ph]} u={u} k={ph} />
      <Flash amount={Math.exp(-u * 14) * 0.28} color={["#fff", "#fff", "#fff", VAPOR][ph]} />
      <Tear t={t} amount={Math.exp(-u * 9)} seed={ph + 2} />
    </>
  );
}

// ------------------------------------------------------------------ 26: TOTEM
function Totem({ t, i }: { t: number; i: number }) {
  const { ph, u, ts } = phaseAt(t, i);
  const since = (k: number) => t - ts[k];
  const drop = (k: number) => (since(k) < -0.04 ? null : -900 * (1 - pop(since(k), 0.22)));
  const zoom = lerp([1.45, 1.2, 1.0, 0.82][Math.max(0, ph - 1)], [1.45, 1.2, 1.0, 0.82][ph], easeOut(clamp(u / 0.2)));
  const sway = Math.sin(t * 5) * 4;
  const yd = drop(1), yb = drop(2), yt = drop(3);
  return (
    <>
      <Plaza t={t} scroll={t * 200} trees busts={false} />
      <Cam zoom={zoom} cy={760} rot={sway}>
        <StiltDog x={580} y={FEET} s={0.8} t={t * 2} leg={420} nlegs={8} />
        {yd !== null && <PolyRock x={600} y={690 + yd} s={0.9} t={t} tag={false} eye rot={sway} />}
        {yb !== null && <CompassBird x={600} y={430 + yb} r={88} t={t} construct={0} />}
        {yt !== null && <FractalTree x={600} y={345 + yt} s={0.75} t={t * 2} depth={Math.min(7, 2 + Math.floor(since(3) / 0.05))} eyes />}
      </Cam>
      {[0, 1, 2, 3].map((j) => <Bot key={j} x={j % 2 ? 980 : 100} y={700 + Math.floor(j / 2) * 330} s={0.5} t={t + j * 0.3} hop={bounce(t + j * 0.1)} col={[LILAC, MINT, PEACH, TEAL, ACID][j]} face={j % 2 ? "\\o/" : "^o^"} />)}
      <Word w={WORDS.slice(0, ph + 1).join("+")} u={u} k={ph} />
      <Flash amount={Math.exp(-u * 16) * 0.22} />
    </>
  );
}

// ------------------------------------------------------------------ 74: KALEIDO
function Tile({ t, ph, u }: { t: number; ph: number; u: number }) {
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 560, background: `repeating-conic-gradient(from ${t * 120}deg at 100% 100%, ${BG[ph]} 0deg 10deg, ${[PEACH, LILAC, ACID, VAPOR][ph]} 10deg 20deg)` }} />
      {ph === 0 && <StiltDog x={330} y={620} s={0.55} t={t * 3} leg={300} neck={260 + Math.sin(t * 6) * 80} />}
      {ph === 1 && <PolyRock x={300} y={420} s={1.0} t={t} tag={false} legs eye run={3} rot={u * 200} />}
      {ph === 2 && <CompassBird x={330} y={330} r={150 + 20 * Math.sin(t * 20)} t={t} construct={1} />}
      {ph === 3 && <FractalTree x={360} y={600} s={0.9} t={t * 3} depth={7} eyes />}
    </>
  );
}
function Kaleido({ t, i }: { t: number; i: number }) {
  const { ph, u } = phaseAt(t, i);
  const q: [number, number, number, number][] = [[0, 380, 1, 1], [540, 380, -1, 1], [0, 940, 1, -1], [540, 940, -1, -1]];
  return (
    <>
      <Layer style={{ background: INK }} />
      <Cam rot={t * 50} zoom={1.5 + 0.1 * pulse(t, 8)} cy={940}>
        {q.map(([x, y, sx, sy], k) => (
          <div key={k} style={{ position: "absolute", left: x, top: y, width: 540, height: 560, overflow: "hidden", transform: `scale(${sx}, ${sy})` }}>
            <Tile t={t} ph={ph} u={u} />
          </div>
        ))}
      </Cam>
      <Word w={WORDS[ph]} u={u} k={ph} />
      <Flash amount={Math.exp(-u * 14) * 0.3} color={BG[ph]} />
    </>
  );
}

// ------------------------------------------------------------------ 76: HEADS (localhost tries on each thing as a head)
function treeLines(x: number, y: number, a: number, len: number, d: number, t: number, out: React.ReactNode[], key = "r") {
  const x1 = x + Math.sin(a) * len, y1 = y - Math.cos(a) * len;
  out.push(<line key={key} x1={x} y1={y} x2={x1} y2={y1} stroke={INK} strokeWidth={d * 4 + 2} strokeLinecap="round" />);
  if (d === 0) { out.push(<circle key={key + "e"} cx={x1} cy={y1} r={14} fill={CREAM} stroke={INK} strokeWidth={3} />, <circle key={key + "p"} cx={x1 + Math.sin(t * 3) * 4} cy={y1} r={6} fill={INK} />); return; }
  const sw = Math.sin(t * 4 + d) * 0.12;
  treeLines(x1, y1, a - 0.45 + sw, len * 0.72, d - 1, t, out, key + "a");
  treeLines(x1, y1, a + 0.45 + sw, len * 0.72, d - 1, t, out, key + "b");
}
function HeadThing({ ph, t }: { ph: number; t: number }) {
  if (ph === 0) return (
    <g transform={`scale(2.2) rotate(${Math.sin(t * 8) * 10})`}>
      <path d="M-70,-10 Q-60,-80 0,-80 Q60,-80 70,-10 Q60,50 0,52 Q-60,50 -70,-10Z" fill="#e9b26a" stroke={INK} strokeWidth={6} />
      <path d={`M-60,-60 Q-130,${-30 + Math.sin(t * 20) * 30} -96,50 M60,-60 Q130,${-30 - Math.sin(t * 20) * 30} 96,50`} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <circle cx={-24} cy={-20} r={12} fill={CREAM} stroke={INK} strokeWidth={4} /><circle cx={24} cy={-20} r={12} fill={CREAM} stroke={INK} strokeWidth={4} />
      <circle cx={-22} cy={-18} r={6} fill={INK} /><circle cx={26} cy={-18} r={6} fill={INK} />
      <ellipse cx={0} cy={14} rx={16} ry={11} fill={INK} /><path d={`M-6,30 Q0,${70 + Math.sin(t * 30) * 10} 10,30Z`} fill={VAPOR} stroke={INK} strokeWidth={4} />
    </g>
  );
  if (ph === 1) {
    const P = [[-150, 60], [-120, -40], [-40, -110], [60, -100], [140, -20], [150, 60], [40, 90], [-60, 90]];
    return (
      <g transform={`rotate(${Math.sin(t * 12) * 6})`}>
        {P.map((p, k) => { const q = P[(k + 1) % P.length]; return <polygon key={k} points={`${p[0]},${p[1]} ${q[0]},${q[1]} 0,0`} fill={["#8f86a6", "#b3abc7", "#d6d0e6", "#a49bbd", "#7a7194", "#6a6185", "#8a82a3", "#9d95b8"][(k + Math.floor(t * 6)) % 8]} stroke={INK} strokeWidth={5} />; })}
        <ellipse cx={0} cy={-10} rx={64} ry={(t % 1.3) < 0.1 ? 4 : 46} fill={CREAM} stroke={INK} strokeWidth={6} />
        <circle cx={Math.sin(t * 5) * 24} cy={-10} r={20} fill={INK} />
      </g>
    );
  }
  if (ph === 2) return (
    <g transform={`scale(${1 + 0.1 * Math.sin(t * 25)})`}>
      <circle r={150} fill={PEACH} stroke={INK} strokeWidth={8} /><circle cx={12} cy={44} r={78} fill={CREAM} />
      <circle cx={-48} cy={-38} r={15} fill={INK} /><circle cx={48} cy={-38} r={15} fill={INK} />
      <path d="M-18,-8 L18,-8 L0,24Z" fill="#ff9a1f" stroke={INK} strokeWidth={5} />
      <circle r={185} fill="none" stroke={TEAL} strokeWidth={4} strokeDasharray="14 10" transform={`rotate(${t * 200})`} />
    </g>
  );
  const out: React.ReactNode[] = [];
  treeLines(0, 120, 0, 110, 6, t, out);
  return <g transform="translate(0,60) scale(0.72)">{out}</g>;
}
function Heads({ t, i }: { t: number; i: number }) {
  const { ph, u } = phaseAt(t, i);
  const neck = 340 * Math.exp(-u * 5) * pop(u, 0.12) + 80;
  return (
    <>
      <Relativity t={t} warm />
      <Burst c1="rgba(255,79,216,0.35)" c2="rgba(255,79,216,0)" t={t} />
      {[0, 1, 2, 3, 4, 5].map((j) => <Bot key={j} x={j % 2 ? 950 : 130} y={560 + Math.floor(j / 2) * 270 + bounce(t + j * 0.07) * -30} s={0.48} t={t + j * 0.4} hop={bounce(t + j * 0.1)} col={[LILAC, MINT, PEACH, TEAL, ACID, VAPOR][j]} face={WORDS[ph]} flip={j % 2 === 1} />)}
      <Host t={t} x={540} y={FEET + 40} s={0.9} coat hat={false} boots socks aL={150 + Math.sin(t * 9) * 20} aR={150 - Math.sin(t * 9) * 20} arm={1.5} neck={neck} headAs={<HeadThing ph={ph} t={t} />} sy={1 - 0.08 * pulse(t, 9)} />
      <Word w={WORDS[ph] + "?"} u={u} k={ph} />
      <Flash amount={Math.exp(-u * 16) * 0.22} />
    </>
  );
}

export function Summon({ t, i }: { t: number; i: number }) {
  if (i === 24) return <Blast t={t} i={i} />;
  if (i === 26) return <Totem t={t} i={i} />;
  if (i === 74) return <Kaleido t={t} i={i} />;
  return <Heads t={t} i={i} />;
}
export { S, E, rnd, beatIndex, BLOOD, TERM };

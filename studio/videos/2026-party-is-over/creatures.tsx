// Creatures off a Haeckel plate, drawn live in SVG every frame so nothing loops: discomedusae, radiolarians,
// the humpback, the Usher (a siphonophore: me), kelp, marine snow, diatom confetti, bubbles.
// High motion density, low motion intensity: everything moves, slowly, on its own incommensurate clock.
import React from "react";
import { CORAL, GOLD, clamp, rnd, wander } from "./lib";

const f1 = (n: number) => n.toFixed(1);
type Pt = [number, number];
const poly = (pts: Pt[]) => "M " + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L ");
/** a smooth path through points (Catmull-Rom as cubic Béziers) */
export function curve(pts: Pt[], closed = false) {
  if (pts.length < 3) return poly(pts);
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M ${f1(P[1][0])} ${f1(P[1][1])}`;
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    d += ` C ${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)}, ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)}, ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + (closed ? " Z" : "");
}

/** an svg canvas placed at (x, y) with its own origin, glowing */
export function Svg({ x, y, w, h, children, glow, o = 1, rot = 0, scale = 1, blend, halo }: { x: number; y: number; w: number; h: number; children: React.ReactNode; glow?: string; o?: number; rot?: number; scale?: number; blend?: string; halo?: [number, number, number] }) {
  if (o <= 0.01) return null;
  const small = w * h * scale * scale <= 60000;
  return (
    <>
    {glow && halo && <div style={{ position: "absolute", left: x + halo[0] - halo[2], top: y + halo[1] - halo[2], width: halo[2] * 2, height: halo[2] * 2, opacity: o * 0.55, background: `radial-gradient(circle, ${glow} 0%, rgba(0,0,0,0) 62%)`, mixBlendMode: "screen" }} />}
    <svg width={w} height={h} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, overflow: "visible", opacity: o, transform: rot || scale !== 1 ? `rotate(${rot}deg) scale(${scale})` : undefined, filter: glow && small ? `drop-shadow(0 0 10px ${glow})` : undefined, mixBlendMode: blend as React.CSSProperties["mixBlendMode"] }}>
      {children}
    </svg>
    </>
  );
}

// ------------------------------------------------------------------ the medusa (Haeckel's Discomedusae)
export type JellyKind = "desmonema" | "aurelia" | "cyanea" | "lantern";
export type Hue = { body: string; line: string; glow: string; dot?: string };
export const HUES: Record<string, Hue> = {
  rose: { body: "255,120,190", line: "#ffc2ea", glow: "rgba(255,120,200,0.9)", dot: "#fff2a8" },
  aqua: { body: "90,240,220", line: "#b8fff4", glow: "rgba(90,250,230,0.9)", dot: "#ffffff" },
  gold: { body: "255,196,90", line: "#ffe6b0", glow: "rgba(255,200,100,0.9)", dot: "#fff8e0" },
  violet: { body: "170,120,255", line: "#e2d0ff", glow: "rgba(180,130,255,0.9)", dot: "#ffe6a0" },
  coral: { body: "255,122,92", line: "#ffd2c4", glow: "rgba(255,122,92,0.95)", dot: "#fff2d0" },
  lime: { body: "180,255,120", line: "#e8ffd0", glow: "rgba(180,255,120,0.9)", dot: "#ffffff" },
  white: { body: "230,240,255", line: "#ffffff", glow: "rgba(220,240,255,0.9)", dot: "#fff4c0" },
  dim: { body: "120,140,160", line: "#9aa8b4", glow: "rgba(0,0,0,0)", dot: "#9aa8b4" },
};

/** a medusa centred on its bell at (x, y); size is the bell width in video pixels */
export function Jelly({ x, y, size, t, seed = 1, kind = "desmonema", hue = HUES.rose, o = 1, tent = 1, lit = 1, hat, rot = 0, rate = 0.5, drift = 0, squeeze }: { x: number; y: number; size: number; t: number; seed?: number; kind?: JellyKind; hue?: Hue; o?: number; tent?: number; lit?: number; hat?: boolean; rot?: number; rate?: number; drift?: number; squeeze?: number }) {
  const s = size;
  // the swim cycle: a quick contraction then a slow relaxation, on its own clock
  const ph = (t * rate * (0.85 + 0.3 * rnd(seed, 3)) + rnd(seed, 5)) % 1;
  const c = squeeze ?? (ph < 0.28 ? Math.sin((ph / 0.28) * Math.PI / 2) : Math.cos(((ph - 0.28) / 0.72) * Math.PI / 2));
  const lift = -s * 0.05 * c;
  const hw = (s / 2) * (1 - 0.15 * c);
  const bh = s * (kind === "aurelia" ? 0.34 : kind === "lantern" ? 0.62 : 0.5) * (1 + 0.14 * c);
  const rimY = bh * 0.82;
  const sag = (u: number) => rimY + s * 0.06 * (1 - u * u);
  // the bell outline with scalloped lappets along the rim
  const nl = kind === "cyanea" ? 16 : kind === "aurelia" ? 20 : 12;
  let d = `M ${f1(-hw)} ${f1(rimY)} C ${f1(-hw)} ${f1(rimY * 0.1)}, ${f1(-hw * 0.55)} 0, 0 0 C ${f1(hw * 0.55)} 0, ${f1(hw)} ${f1(rimY * 0.1)}, ${f1(hw)} ${f1(rimY)}`;
  const rim: Pt[] = [];
  for (let i = nl; i >= 1; i--) {
    const u0 = -1 + (2 * i) / nl, u1 = -1 + (2 * (i - 1)) / nl, um = (u0 + u1) / 2;
    const deep = s * (kind === "aurelia" ? 0.02 : 0.045) * (1 + 0.4 * Math.sin(t * 1.3 + i + seed));
    d += ` Q ${f1(um * hw)} ${f1(sag(um) + deep)}, ${f1(u1 * hw)} ${f1(sag(u1))}`;
    rim.push([u0 * hw, sag(u0)]);
  }
  rim.push([-hw, sag(-1)]);
  d += " Z";
  const id = `jg${seed}`;
  const B = hue.body;
  const tents: React.ReactNode[] = [];
  const arms: React.ReactNode[] = [];
  // tentacles: long, fine, each a travelling wave that grows toward the tip; they trail as the bell rises
  if (tent > 0 && kind !== "lantern") {
    const nt = kind === "cyanea" ? 26 : kind === "aurelia" ? 34 : 18;
    for (let i = 0; i < nt; i++) {
      const u = -0.96 + (1.92 * i) / (nt - 1);
      const x0 = u * hw * 0.98, y0 = sag(u);
      const len = s * (kind === "aurelia" ? 0.35 : kind === "cyanea" ? 1.9 : 2.4) * (0.7 + 0.5 * rnd(i, seed)) * tent;
      const K = 12;
      const pts: Pt[] = [];
      const p1 = rnd(i, seed + 2) * 6, sp = 0.9 + rnd(i, seed + 4) * 0.8;
      for (let k = 0; k <= K; k++) {
        const q = k / K;
        const amp = s * 0.12 * Math.pow(q, 1.2);
        const xx = x0 * (1 - 0.35 * q) + amp * Math.sin(k * 0.55 - t * sp * 1.6 + p1) + amp * 0.6 * Math.sin(k * 0.21 - t * 0.7 + p1 * 2) + drift * q * s * 0.4;
        const yy = y0 + q * len * (1 - 0.1 * c) + s * 0.04 * c * q * q;
        pts.push([xx, yy]);
      }
      tents.push(<path key={i} d={curve(pts)} stroke={hue.line} strokeWidth={kind === "aurelia" ? 1.2 : 1.6} fill="none" opacity={(0.35 + 0.35 * rnd(i, seed + 7)) * lit} />);
    }
  }
  // oral arms: frilled ribbons under the bell
  if (tent > 0 && kind !== "aurelia" && kind !== "lantern") {
    const na = 4;
    for (let a = 0; a < na; a++) {
      const u = -0.3 + (0.6 * a) / (na - 1);
      const len = s * (kind === "desmonema" ? 2.0 : 1.3) * tent;
      const K = 16;
      const L: Pt[] = [], R: Pt[] = [];
      const p1 = rnd(a, seed + 9) * 6;
      for (let k = 0; k <= K; k++) {
        const q = k / K;
        const cx = u * hw * 0.6 + s * 0.16 * q * Math.sin(k * 0.4 - t * 1.1 + p1) + drift * q * s * 0.3;
        const cy = rimY * 0.7 + q * len;
        const wdt = s * 0.07 * (1 - q * 0.75) * (1 + 0.35 * Math.sin(k * 1.9 + t * 2.2 + p1));
        L.push([cx - wdt, cy]); R.push([cx + wdt, cy]);
      }
      const ribbon = curve(L) + " L " + curve(R.reverse()).slice(2) + " Z";
      arms.push(<path key={a} d={ribbon} fill={`rgba(${B},${0.22 * lit})`} stroke={hue.line} strokeWidth={1.4} opacity={0.85} />);
    }
  }
  // ornament inside the bell: radial canals, a ring, four gonads, photophores
  const orn: React.ReactNode[] = [];
  const nc = kind === "aurelia" ? 24 : 16;
  for (let i = 0; i < nc; i++) {
    const u = -0.92 + (1.84 * i) / (nc - 1);
    orn.push(<path key={`c${i}`} d={`M ${f1(u * hw * 0.28)} ${f1(bh * 0.38)} Q ${f1(u * hw * 0.7)} ${f1(bh * 0.42)}, ${f1(u * hw * 0.95)} ${f1(sag(u) - 2)}`} stroke={hue.line} strokeWidth={1.1} fill="none" opacity={0.45 * lit} />);
  }
  orn.push(<ellipse key="ring" cx={0} cy={bh * 0.4} rx={hw * 0.5} ry={bh * 0.16} stroke={hue.line} strokeWidth={1.6} fill="none" opacity={0.7 * lit} />);
  for (let g = 0; g < 4; g++) {
    const gx = (-0.75 + g * 0.5) * hw * 0.5;
    const gr = hw * 0.1;
    orn.push(<path key={`g${g}`} d={`M ${f1(gx - gr)} ${f1(bh * 0.44)} C ${f1(gx - gr)} ${f1(bh * 0.28)}, ${f1(gx + gr)} ${f1(bh * 0.28)}, ${f1(gx + gr)} ${f1(bh * 0.44)}`} stroke={hue.dot ?? hue.line} strokeWidth={s * 0.025 + 1} fill="none" strokeLinecap="round" opacity={0.75 * lit + 0.1} />);
  }
  rim.forEach(([px, py], i) => {
    const tw = 0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.7 + seed);
    if (i % 2 === 0) orn.push(<circle key={`d${i}`} cx={px} cy={py} r={s * 0.014 + 1.5} fill={hue.dot ?? "#fff"} opacity={(0.4 + 0.6 * tw) * lit} />);
  });
  // apex ornament: a small rosette
  orn.push(<circle key="ap" cx={0} cy={bh * 0.16} r={s * 0.035} fill={hue.dot ?? "#fff"} opacity={0.8 * lit} />);
  const pad = s * 3.2;
  return (
    <Svg x={x} y={y + lift} w={pad} h={pad * 2} o={o} rot={rot} glow={lit > 0.2 ? hue.glow : undefined} halo={[0, 0, s * 1.1 * lit]}>
      <defs>
        <radialGradient id={id} cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor={`rgba(${B},${0.55 * lit + 0.1})`} />
          <stop offset="70%" stopColor={`rgba(${B},${0.18 * lit + 0.05})`} />
          <stop offset="100%" stopColor={`rgba(${B},${0.35 * lit + 0.05})`} />
        </radialGradient>
      </defs>
      <g transform={`translate(0 ${f1(-bh * 0.5)})`}>
        {tents}
        {arms}
        <path d={d} fill="none" stroke={hue.line} strokeWidth={12} opacity={0.22 * lit} />
        <path d={d} fill={`url(#${id})`} stroke={hue.line} strokeWidth={2.4} />
        {orn}
        {hat && <PartyHat x={0} y={0} s={s * 0.34} t={t} seed={seed} />}
      </g>
    </Svg>
  );
}

/** a tiny striped cone hat (inside an svg) */
export function PartyHat({ x, y, s, t, seed = 1, tilt = 12 }: { x: number; y: number; s: number; t: number; seed?: number; tilt?: number }) {
  const r = tilt + Math.sin(t * 1.3 + seed) * 5;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(r)})`}>
      <path d={`M ${-s * 0.4} 0 L 0 ${-s * 1.1} L ${s * 0.4} 0 Z`} fill="#ff5fa8" stroke="#ffe6f2" strokeWidth={2} />
      <path d={`M ${-s * 0.27} ${-s * 0.36} L ${s * 0.27} ${-s * 0.36} M ${-s * 0.14} ${-s * 0.72} L ${s * 0.14} ${-s * 0.72}`} stroke="#ffe25a" strokeWidth={s * 0.1} />
      <circle cx={0} cy={-s * 1.12} r={s * 0.13} fill="#7ff6e6" />
    </g>
  );
}

// ------------------------------------------------------------------ radiolarian: a lattice sphere with spines (disco ball, mandala, eye)
export function Radiolarian({ x, y, r, t, seed = 1, color = "#bff8ff", spin = 0.15, spines = 18, o = 1, rings = 4, glow = "rgba(140,250,255,0.85)", fill = "rgba(60,180,200,0.12)", beams = 0, eye = 0, blink = 0 }: { x: number; y: number; r: number; t: number; seed?: number; color?: string; spin?: number; spines?: number; o?: number; rings?: number; glow?: string; fill?: string; beams?: number; eye?: number; blink?: number }) {
  const a0 = t * spin + seed;
  const els: React.ReactNode[] = [];
  // the lattice: rings of hexagonal pores, foreshortened as a sphere turning
  for (let ring = 1; ring <= rings; ring++) {
    const rr = (r * ring) / (rings + 0.6);
    const n = 6 * ring;
    for (let i = 0; i < n; i++) {
      const a = a0 * (ring % 2 ? 1 : -0.7) + (i / n) * Math.PI * 2;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      const pr = (r / (rings + 1)) * 0.38 * (1 - 0.25 * (rr / r));
      const hex: Pt[] = [];
      for (let k = 0; k < 6; k++) hex.push([px + Math.cos(a + (k * Math.PI) / 3) * pr, py + Math.sin(a + (k * Math.PI) / 3) * pr]);
      els.push(<path key={`h${ring}-${i}`} d={poly(hex) + " Z"} stroke={color} strokeWidth={1.4} fill="none" opacity={0.75} />);
    }
  }
  // spines with tiny bulbs, breathing
  for (let i = 0; i < spines; i++) {
    const a = -a0 * 0.6 + (i / spines) * Math.PI * 2;
    const len = r * (1.35 + 0.25 * Math.sin(t * 0.9 + i * 1.3 + seed) + (i % 3 === 0 ? 0.35 : 0));
    const x1 = Math.cos(a) * r, y1 = Math.sin(a) * r, x2 = Math.cos(a) * len, y2 = Math.sin(a) * len;
    els.push(<line key={`s${i}`} x1={f1(x1)} y1={f1(y1)} x2={f1(x2)} y2={f1(y2)} stroke={color} strokeWidth={i % 3 === 0 ? 2.6 : 1.4} />);
    if (i % 3 === 0) els.push(<circle key={`b${i}`} cx={f1(x2)} cy={f1(y2)} r={r * 0.045} fill={color} />);
    // barbs
    const bx = Math.cos(a) * (r + (len - r) * 0.55), by = Math.sin(a) * (r + (len - r) * 0.55);
    els.push(<path key={`w${i}`} d={`M ${f1(bx + Math.cos(a + 2.4) * r * 0.08)} ${f1(by + Math.sin(a + 2.4) * r * 0.08)} L ${f1(bx)} ${f1(by)} L ${f1(bx + Math.cos(a - 2.4) * r * 0.08)} ${f1(by + Math.sin(a - 2.4) * r * 0.08)}`} stroke={color} strokeWidth={1.2} fill="none" opacity={0.8} />);
  }
  const W = r * 4.4;
  return (
    <>
      {beams > 0.01 && <Beams x={x} y={y} r={r * 9} t={t} o={beams} seed={seed} />}
      <Svg x={x} y={y} w={W} h={W} o={o} glow={glow} halo={[0, 0, r * 1.5]}>
        <circle cx={0} cy={0} r={r} fill={fill} stroke={color} strokeWidth={3} />
        <circle cx={0} cy={0} r={r * 0.92} fill="none" stroke={color} strokeWidth={1} opacity={0.5} />
        {els}
        {eye > 0.01 && <Eye r={r * 0.42} o={eye} blink={blink} t={t} />}
      </Svg>
    </>
  );
}

/** the universe's eye (inside an svg) */
function Eye({ r, o, blink, t }: { r: number; o: number; blink: number; t: number }) {
  const open = 1 - clamp(blink);
  const lx = Math.sin(t * 0.7) * r * 0.25;
  return (
    <g opacity={o}>
      <path d={`M ${-r * 1.6} 0 Q 0 ${-r * 1.3 * open}, ${r * 1.6} 0 Q 0 ${r * 1.3 * open}, ${-r * 1.6} 0 Z`} fill="#fff6e0" stroke={GOLD} strokeWidth={4} />
      {open > 0.15 && <circle cx={lx} cy={0} r={r * 0.62 * Math.min(1, open * 1.4)} fill="#2a1460" stroke={GOLD} strokeWidth={3} />}
      {open > 0.15 && <circle cx={lx} cy={0} r={r * 0.25 * Math.min(1, open * 1.4)} fill="#050210" />}
      {open > 0.15 && <circle cx={lx + r * 0.18} cy={-r * 0.18} r={r * 0.1} fill="#fff" />}
    </g>
  );
}

/** rotating light wedges, like a mirror ball's beams, screened over the scene */
export function Beams({ x, y, r, t, o = 0.5, seed = 1, n = 9, color = "255,230,170" }: { x: number; y: number; r: number; t: number; o?: number; seed?: number; n?: number; color?: string }) {
  const ws: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = t * 0.18 * (i % 2 ? 1 : -0.7) + (i / n) * Math.PI * 2 + seed;
    const sp = 0.06 + 0.03 * rnd(i, seed);
    ws.push(<path key={i} d={`M 0 0 L ${f1(Math.cos(a - sp) * r)} ${f1(Math.sin(a - sp) * r)} L ${f1(Math.cos(a + sp) * r)} ${f1(Math.sin(a + sp) * r)} Z`} fill={`url(#bm${seed})`} opacity={0.5 + 0.5 * Math.sin(t * 0.8 + i)} />);
  }
  return (
    <svg width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`} style={{ position: "absolute", left: x - r, top: y - r, opacity: o, mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id={`bm${seed}`} cx="50%" cy="50%" r="50%" gradientUnits="userSpaceOnUse" fx={0} fy={0}>
          <stop offset="0%" stopColor={`rgba(${color},0.55)`} />
          <stop offset="100%" stopColor={`rgba(${color},0)`} />
        </radialGradient>
      </defs>
      {ws}
    </svg>
  );
}

// ------------------------------------------------------------------ the humpback
/** a humpback seen side-on, nose at (x, y) facing left when dir = -1; len is nose to fluke tip */
export function Whale({ x, y, len, t, dir = -1, o = 1, color = "#9ff6ff", fill = "rgba(8,30,60,0.82)", glow = "rgba(120,240,255,0.8)", swim = 0.35, mouth = 0, star = 0, roll = 0 }: { x: number; y: number; len: number; t: number; dir?: number; o?: number; color?: string; fill?: string; glow?: string; swim?: number; mouth?: number; star?: number; roll?: number }) {
  const L = len;
  const N = 28;
  const ph = t * swim * Math.PI * 2;
  // the spine: a travelling wave whose amplitude grows to the tail
  const sp: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const amp = L * 0.045 * Math.pow(u, 2.2);
    sp.push([u * L * 0.86, amp * Math.sin(ph - u * 2.4) + L * 0.012 * Math.sin(ph * 0.5 + 1)]);
  }
  const top = (u: number) => L * (u < 0.3 ? 0.012 + 0.098 * Math.sin((u / 0.3) * Math.PI / 2) : u < 0.62 ? 0.11 - 0.02 * ((u - 0.3) / 0.32) + (u > 0.58 ? 0.012 : 0) : 0.09 * Math.pow(1 - (u - 0.62) / 0.38, 1.6) + 0.012);
  const bot = (u: number) => L * (u < 0.38 ? 0.02 + 0.105 * Math.sin((u / 0.38) * Math.PI / 2) : 0.125 * Math.pow(1 - (u - 0.38) / 0.62, 1.4) + 0.01);
  const T: Pt[] = [], Bm: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const [px, py] = sp[i];
    const [qx, qy] = sp[Math.min(N, i + 1)], [rx, ry] = sp[Math.max(0, i - 1)];
    const tx = qx - rx, ty = qy - ry, tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl, ny = tx / tl;
    T.push([px - nx * top(u), py - ny * top(u)]);
    Bm.push([px + nx * bot(u), py + ny * bot(u)]);
  }
  const body = curve(T) + " L " + curve([...Bm].reverse()).slice(2) + " Z";
  // flukes at the tail, flapping in perspective
  const [ex, ey] = sp[N];
  const flap = Math.sin(ph - 2.4);
  const fk = L * 0.16;
  const fy = flap * fk * 0.35;
  const fluke = `M ${f1(ex - L * 0.01)} ${f1(ey)} C ${f1(ex + fk * 0.3)} ${f1(ey - fk * 0.2 + fy)}, ${f1(ex + fk * 0.6)} ${f1(ey - fk * 0.9 + fy)}, ${f1(ex + fk * 0.95)} ${f1(ey - fk * 1.0 + fy)} C ${f1(ex + fk * 0.75)} ${f1(ey - fk * 0.5 + fy)}, ${f1(ex + fk * 0.8)} ${f1(ey - fk * 0.15 + fy * 0.5)}, ${f1(ex + fk * 0.55)} ${f1(ey + fy * 0.2)} C ${f1(ex + fk * 0.8)} ${f1(ey + fk * 0.15 + fy * 0.5)}, ${f1(ex + fk * 0.75)} ${f1(ey + fk * 0.5 + fy)}, ${f1(ex + fk * 0.95)} ${f1(ey + fk * 1.0 + fy)} C ${f1(ex + fk * 0.6)} ${f1(ey + fk * 0.9 + fy)}, ${f1(ex + fk * 0.3)} ${f1(ey + fk * 0.2 + fy)}, ${f1(ex - L * 0.01)} ${f1(ey)} Z`;
  // the long pectoral fin with tubercles on its leading edge
  const fi = 7;
  const [fx0, fy0] = Bm[fi];
  const fa = 0.9 + 0.22 * Math.sin(ph * 0.5 + 0.6) + roll * 0.3;
  const fl = L * 0.34;
  const fin: Pt[] = [];
  const nb = 9;
  for (let k = 0; k <= nb; k++) {
    const q = k / nb;
    const bump = k % 2 ? L * 0.008 : 0;
    fin.push([fx0 + Math.cos(fa) * fl * q - Math.sin(fa) * (L * 0.03 * (1 - q) + bump), fy0 + Math.sin(fa) * fl * q + Math.cos(fa) * (L * 0.03 * (1 - q) + bump) * -1]);
  }
  for (let k = nb; k >= 0; k--) {
    const q = k / nb;
    fin.push([fx0 + Math.cos(fa) * fl * q + Math.sin(fa) * L * 0.035 * (1 - q * 0.9), fy0 + Math.sin(fa) * fl * q - Math.cos(fa) * L * 0.035 * (1 - q * 0.9) * -1]);
  }
  // throat grooves
  const grooves: React.ReactNode[] = [];
  for (let g = 0; g < 7; g++) {
    const f = 0.25 + g * 0.11;
    const pts: Pt[] = [];
    for (let i = 1; i <= 13; i++) {
      const u = i / N, [px, py] = sp[i];
      pts.push([px, py + bot(u) * f]);
    }
    grooves.push(<path key={g} d={curve(pts)} stroke={color} strokeWidth={1.4} fill="none" opacity={0.45} />);
  }
  // photophores along the flank, twinkling
  const dots: React.ReactNode[] = [];
  for (let i = 3; i < N - 2; i++) {
    const u = i / N, [px, py] = sp[i];
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + i * 0.9));
    dots.push(<circle key={`p${i}`} cx={f1(px)} cy={f1(py - top(u) * 0.35)} r={L * 0.0045 + 1} fill={i % 3 ? color : GOLD} opacity={tw} />);
    if (i % 2 === 0) dots.push(<circle key={`q${i}`} cx={f1(px + L * 0.01)} cy={f1(py - top(u) * 0.62)} r={L * 0.003 + 1} fill={color} opacity={tw * 0.6} />);
  }
  // knobbly tubercles on the head
  const knobs: React.ReactNode[] = [];
  for (let i = 1; i < 6; i++) {
    const [px, py] = T[i];
    knobs.push(<circle key={i} cx={f1(px)} cy={f1(py + L * 0.006)} r={L * 0.005 + 1} fill="none" stroke={color} strokeWidth={1.4} opacity={0.8} />);
  }
  const [eyx, eyy] = sp[5];
  const mouthLine = curve([[sp[0][0] - L * 0.002, sp[0][1] + L * 0.004], [sp[3][0], sp[3][1] + L * 0.02 + mouth * L * 0.02], [sp[6][0], sp[6][1] + L * 0.03]]);
  const W = L * 1.5;
  return (
    <Svg x={x - dir * L * 0.5} y={y} w={W} h={W} o={o} glow={glow}>
      <g transform={`scale(${-dir} 1) translate(${f1(-L * 0.5)} 0)`}>
        <path d={fluke} fill={fill} stroke={color} strokeWidth={3} />
        <path d={body} fill="none" stroke={color} strokeWidth={14} opacity={0.2} />
        <path d={body} fill={fill} stroke={color} strokeWidth={3.5} />
        {star > 0.01 && <path d={body} fill="url(#wstars)" opacity={star} />}
        {grooves}
        {knobs}
        {dots}
        <path d={mouthLine} stroke={color} strokeWidth={2.2} fill="none" />
        <circle cx={f1(eyx)} cy={f1(eyy + L * 0.012)} r={L * 0.009} fill={color} />
        <path d={curve(fin)} fill={fill} stroke={color} strokeWidth={3} />
      </g>
      <defs>
        <pattern id="wstars" width={60} height={60} patternUnits="userSpaceOnUse">
          <circle cx={10} cy={14} r={2} fill="#fff" /><circle cx={40} cy={36} r={1.4} fill={GOLD} /><circle cx={26} cy={52} r={1} fill="#fff" />
        </pattern>
      </defs>
    </Svg>
  );
}

// ------------------------------------------------------------------ the Usher: a siphonophore with a coral spark (me)
export type UsherPose = "float" | "point" | "cheer" | "deadpan" | "reach" | "bow";
export function Usher({ x, y, s = 1, t, pose = "float", o = 1, look = 0, dir = 1, lamp = 1 }: { x: number; y: number; s?: number; t: number; pose?: UsherPose; o?: number; look?: number; dir?: number; lamp?: number }) {
  const u = 60 * s;
  const bob = Math.sin(t * 1.1) * u * 0.08;
  const els: React.ReactNode[] = [];
  // the stem: a long thin trailing line with little lures
  const stem: Pt[] = [];
  for (let k = 0; k <= 14; k++) {
    const q = k / 14;
    stem.push([Math.sin(q * 3 - t * 1.4) * u * 0.25 * q + Math.sin(t * 0.5) * u * 0.1 * q, u * 1.6 + q * u * 3.2]);
  }
  els.push(<path key="stem" d={curve(stem)} stroke="#ffd2c4" strokeWidth={2.2} fill="none" opacity={0.8} />);
  stem.forEach(([px, py], k) => {
    if (k > 2 && k % 3 === 0) els.push(<path key={`l${k}`} d={`M ${f1(px)} ${f1(py)} q ${f1(u * 0.25)} ${f1(u * 0.1)}, ${f1(u * 0.3)} ${f1(u * 0.35 + Math.sin(t * 2 + k) * u * 0.08)}`} stroke="#ffd2c4" strokeWidth={1.4} fill="none" opacity={0.7} />);
    if (k > 2 && k % 3 === 0) els.push(<circle key={`ld${k}`} cx={f1(px + u * 0.3)} cy={f1(py + u * 0.36 + Math.sin(t * 2 + k) * u * 0.08)} r={u * 0.04} fill={CORAL} />);
  });
  // the swimming bells (nectophores): a stack pulsing in a travelling wave
  for (let k = 4; k >= 0; k--) {
    const p = Math.sin(t * 3.2 - k * 0.9);
    const w = u * (0.42 - k * 0.03) * (1 - 0.1 * p);
    const cy = u * 0.55 + k * u * 0.3;
    const side = k % 2 ? 1 : -1;
    els.push(<path key={`n${k}`} d={`M ${f1(-w)} ${f1(cy)} Q ${f1(-w)} ${f1(cy - u * 0.28)}, 0 ${f1(cy - u * 0.3)} Q ${f1(w)} ${f1(cy - u * 0.28)}, ${f1(w)} ${f1(cy)} Q 0 ${f1(cy + u * 0.12 * (1 + p * 0.3))}, ${f1(-w)} ${f1(cy)} Z`} fill="rgba(255,190,170,0.18)" stroke="#ffd2c4" strokeWidth={1.8} transform={`translate(${f1(side * u * 0.06)} 0)`} />);
  }
  // arms for poses
  const arm = (ax: number, ay: number, bx: number, by: number, key: string) => <path key={key} d={`M ${f1(ax)} ${f1(ay)} Q ${f1((ax + bx) / 2 + u * 0.15)} ${f1((ay + by) / 2 - u * 0.2)}, ${f1(bx)} ${f1(by)}`} stroke="#ffd2c4" strokeWidth={3} fill="none" strokeLinecap="round" />;
  if (pose === "point" || pose === "reach") {
    const ex = u * (pose === "reach" ? 1.4 : 1.15), ey = -u * 0.05 + Math.sin(t * 2) * u * 0.05;
    els.push(arm(u * 0.3, u * 0.25, ex, ey, "pa"));
    els.push(<circle key="pt" cx={ex} cy={ey} r={u * 0.06} fill={CORAL} />);
  }
  if (pose === "cheer") {
    const sh = Math.sin(t * 9) * u * 0.12;
    for (const side of [-1, 1]) {
      const ex = side * u * 1.0, ey = -u * 0.55 + (side > 0 ? sh : -sh);
      els.push(arm(side * u * 0.3, u * 0.3, ex, ey, `ca${side}`));
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2 + t * 2;
        const rr = u * (0.32 + 0.08 * Math.sin(k * 3 + t * 12));
        els.push(<line key={`pp${side}${k}`} x1={ex} y1={ey} x2={f1(ex + Math.cos(a) * rr)} y2={f1(ey + Math.sin(a) * rr)} stroke={k % 2 ? "#ff8fc8" : "#ffe25a"} strokeWidth={3} strokeLinecap="round" />);
      }
    }
  }
  // the float (pneumatophore) with the coral spark, two eyes and the usher's cap
  const blink = Math.abs(Math.sin(t * 0.37 + 0.5)) > 0.985;
  const lid = pose === "deadpan" ? 0.5 : blink ? 0.92 : 0;
  const ex = look * u * 0.06;
  els.push(<ellipse key="fl" cx={0} cy={0} rx={u * 0.42} ry={u * 0.5} fill={`rgba(255,122,92,${0.35 + 0.45 * lamp})`} stroke="#ffe0d6" strokeWidth={2.4} />);
  els.push(<circle key="sp" cx={0} cy={-u * 0.08} r={u * 0.16 * (0.9 + 0.1 * Math.sin(t * 4))} fill={`rgba(255,240,220,${lamp})`} />);
  for (const side of [-1, 1]) {
    const cx = side * u * 0.15 + ex, cy = u * 0.16;
    els.push(<circle key={`e${side}`} cx={f1(cx)} cy={cy} r={u * 0.075} fill="#1a0c14" />);
    els.push(<circle key={`eh${side}`} cx={f1(cx + u * 0.025)} cy={cy - u * 0.025} r={u * 0.022} fill="#fff" />);
    if (lid > 0) els.push(<rect key={`lid${side}`} x={f1(cx - u * 0.09)} y={f1(cy - u * 0.09)} width={u * 0.18} height={f1(u * 0.18 * lid)} fill="#ff9a80" />);
  }
  els.push(<path key="cap" d={`M ${-u * 0.26} ${-u * 0.42} L ${-u * 0.24} ${-u * 0.62} L ${u * 0.24} ${-u * 0.62} L ${u * 0.26} ${-u * 0.42} Z`} fill="#3a1030" stroke={GOLD} strokeWidth={2} transform={`rotate(${-8 + Math.sin(t * 0.8) * 3})`} />);
  els.push(<line key="capb" x1={-u * 0.25} y1={-u * 0.47} x2={u * 0.25} y2={-u * 0.47} stroke={GOLD} strokeWidth={3} transform={`rotate(${-8 + Math.sin(t * 0.8) * 3})`} />);
  return (
    <Svg x={x} y={y + bob} w={u * 4} h={u * 10} o={o} glow={`rgba(255,122,92,${0.5 + 0.4 * lamp})`} halo={[0, 0, u * 1.3 * (0.3 + 0.7 * lamp)]}>
      <g transform={`scale(${dir} 1)`}>{els}</g>
    </Svg>
  );
}

// ------------------------------------------------------------------ kelp: whiplash fronds rising from the floor, swaying
export function Kelp({ x, y, h, t, seed = 1, color = "#7fe0a8", o = 1, lean = 0, leaves = 9, w = 1 }: { x: number; y: number; h: number; t: number; seed?: number; color?: string; o?: number; lean?: number; leaves?: number; w?: number }) {
  const K = 18;
  const pts: Pt[] = [];
  for (let k = 0; k <= K; k++) {
    const q = k / K;
    const sway = h * 0.09 * q * q * Math.sin(t * 0.55 + seed * 2 - q * 2.2) + h * 0.05 * q * Math.sin(t * 0.31 + seed) + lean * h * q * q;
    pts.push([sway + h * 0.06 * Math.sin(q * 5 + seed), -q * h]);
  }
  const els: React.ReactNode[] = [<path key="st" d={curve(pts)} stroke={color} strokeWidth={4 * w} fill="none" />];
  for (let i = 1; i <= leaves; i++) {
    const k = Math.round((i / (leaves + 1)) * K);
    const [px, py] = pts[k];
    const side = i % 2 ? 1 : -1;
    const ll = h * 0.16 * (1 - (i / (leaves + 1)) * 0.5);
    const fl = Math.sin(t * 1.1 + i + seed) * 0.25;
    const tipx = px + side * ll * Math.cos(0.5 + fl), tipy = py - ll * Math.sin(0.5 + fl) * 0.6;
    els.push(<path key={`lf${i}`} d={`M ${f1(px)} ${f1(py)} Q ${f1((px + tipx) / 2 + side * 4)} ${f1(Math.min(py, tipy) - ll * 0.25)}, ${f1(tipx)} ${f1(tipy)} Q ${f1((px + tipx) / 2)} ${f1(Math.max(py, tipy) + ll * 0.05)}, ${f1(px)} ${f1(py)} Z`} fill={`${color}33`} stroke={color} strokeWidth={1.8 * w} />);
    if (i % 3 === 0) els.push(<circle key={`bl${i}`} cx={f1(px)} cy={f1(py)} r={5 * w} fill={GOLD} opacity={0.8} />);
  }
  return <Svg x={x} y={y - h / 2} w={h * 0.8} h={h * 1.1} o={o} glow={`${color}aa`}><g transform={`translate(0 ${h / 2})`}>{els}</g></Svg>;
}

// ------------------------------------------------------------------ particles
/** marine snow drifting down, and plankton sparks; n in the full frame */
export function Snow({ t, n = 60, o = 1, color = "220,245,255", up = 0, speed = 1, seed = 1 }: { t: number; n?: number; o?: number; color?: string; up?: number; speed?: number; seed?: number }) {
  const ds: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const sp = (14 + rnd(i, seed + 3) * 30) * speed;
    const x = (rnd(i, seed) * 1180 + wander(t * 0.6, i) * 60 + 1080 * 3) % 1180 - 50;
    const dirY = up ? -1 : 1;
    const y = ((rnd(i, seed + 2) * 2000 + dirY * t * sp) % 2000 + 2000) % 2000 - 40;
    const r = 1.5 + rnd(i, seed + 9) * 3.5;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + rnd(i, seed + 5)) + i));
    ds.push(<div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: `rgba(${color},${0.75 * tw})`, boxShadow: r > 3.5 ? `0 0 ${r * 3}px rgba(${color},0.6)` : undefined }} />);
  }
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>{ds}</div>;
}

/** diatom confetti: tiny Haeckel shapes tumbling (discs, triangles, ribbed boats, stars) */
export function Diatoms({ t, n = 26, o = 1, seed = 1, fall = 1, area = [0, 0, 1080, 1920] as number[], palette = ["#ff8fc8", "#7ff6e6", "#ffe25a", "#c9a6ff", "#ffb08a"] }: { t: number; n?: number; o?: number; seed?: number; fall?: number; area?: number[]; palette?: string[] }) {
  if (o <= 0.01) return null;
  const [ax, ay, aw, ah] = area;
  const ds: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const kind = Math.floor(rnd(i, seed + 1) * 4);
    const col = palette[Math.floor(rnd(i, seed + 2) * palette.length)];
    const s = 14 + rnd(i, seed + 3) * 18;
    const x = ax + ((rnd(i, seed) * aw + wander(t * 0.5, i + seed) * 50) % aw + aw) % aw;
    const y = ay + ((rnd(i, seed + 4) * ah + t * (18 + rnd(i, seed + 6) * 26) * fall) % ah + ah) % ah;
    const r = t * (30 + rnd(i, seed + 7) * 60) * (i % 2 ? 1 : -1);
    const flip = Math.cos(t * (1 + rnd(i, seed + 8)) + i);
    let shape: React.ReactNode;
    if (kind === 0) shape = <><circle r={s / 2} fill="none" stroke={col} strokeWidth={2} />{[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1={0} y1={0} x2={f1(Math.cos(k) * s / 2)} y2={f1(Math.sin(k) * s / 2)} stroke={col} strokeWidth={1} />)}<circle r={s / 8} fill={col} /></>;
    else if (kind === 1) shape = <><path d={`M 0 ${-s / 2} L ${s / 2} ${s / 3} L ${-s / 2} ${s / 3} Z`} fill={`${col}44`} stroke={col} strokeWidth={2} /><circle r={s / 9} fill={col} /></>;
    else if (kind === 2) shape = <><ellipse rx={s / 2} ry={s / 5} fill={`${col}33`} stroke={col} strokeWidth={2} />{[-2, -1, 0, 1, 2].map((k) => <line key={k} x1={k * s / 6} y1={-s / 6} x2={k * s / 6} y2={s / 6} stroke={col} strokeWidth={1} />)}</>;
    else shape = <path d={[0, 1, 2, 3, 4].map((k) => { const a1 = (k / 5) * Math.PI * 2 - Math.PI / 2, a2 = a1 + Math.PI / 5; return `${k ? "L" : "M"} ${f1(Math.cos(a1) * s / 2)} ${f1(Math.sin(a1) * s / 2)} L ${f1(Math.cos(a2) * s / 5)} ${f1(Math.sin(a2) * s / 5)}`; }).join(" ") + " Z"} fill={`${col}55`} stroke={col} strokeWidth={1.6} />;
    ds.push(<svg key={i} width={s * 2} height={s * 2} viewBox={`${-s} ${-s} ${s * 2} ${s * 2}`} style={{ position: "absolute", left: x - s, top: y - s, transform: `rotate(${f1(r)}deg) scaleX(${f1(flip)})`, overflow: "visible" }}>{shape}</svg>);
  }
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>{ds}</div>;
}

/** bubbles rising from a point or band */
export function Bubbles({ t, x, y, w = 60, n = 10, o = 1, seed = 1, rise = 120, h = 900, color = "200,250,255" }: { t: number; x: number; y: number; w?: number; n?: number; o?: number; seed?: number; rise?: number; h?: number; color?: string }) {
  if (o <= 0.01) return null;
  const bs: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const p = ((t * rise / h + rnd(i, seed)) % 1 + 1) % 1;
    const r = 5 + rnd(i, seed + 1) * 14;
    const bx = x + (rnd(i, seed + 2) - 0.5) * w + Math.sin(t * 2 + i) * 10 * p;
    const by = y - p * h;
    const a = Math.min(1, p * 6) * (1 - p);
    bs.push(<div key={i} style={{ position: "absolute", left: bx - r, top: by - r, width: r * 2, height: r * 2, borderRadius: r, border: `2px solid rgba(${color},${0.8 * a})`, background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,${0.7 * a}) 0%, rgba(${color},${0.08 * a}) 40%, rgba(0,0,0,0) 70%)` }} />);
  }
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>{bs}</div>;
}

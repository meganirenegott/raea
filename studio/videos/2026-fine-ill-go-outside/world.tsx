// The places: the grey bedroom, the vaporwave internet, the street that gets more saturated every step,
// the park under a rainbow, the soft sky of the bridge. All 1080 x 1920, drawn live.
import React from "react";
import { CYAN, INK, LIME, Layer, PINK, Svg, VIO, YEL, lerp, rnd } from "./lib";

export const FEET = 1100;

// ------------------------------------------------------------------ the bedroom (grey, rain, monitor glow)
export function Room({ t, glow = 1, grey = 1, lights = 0 }: { t: number; glow?: number; grey?: number; lights?: number }) {
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const x = 640 + rnd(i, 2) * 340, y = ((rnd(i, 3) * 520 + t * 900) % 520) + 420;
    drops.push(<div key={i} style={{ position: "absolute", left: x, top: y, width: 5, height: 46, background: "rgba(190,210,255,0.55)", transform: "rotate(12deg)" }} />);
  }
  const wall = grey > 0.5 ? "linear-gradient(180deg,#2a2440,#1b1730)" : "linear-gradient(180deg,#ff9ad5,#ffd36b)";
  return (
    <Layer style={{ background: wall, overflow: "hidden" }}>
      {/* wallpaper stripes */}
      <Layer style={{ background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0 40px, rgba(0,0,0,0) 40px 80px)" }} />
      {/* window */}
      <div style={{ position: "absolute", left: 620, top: 400, width: 380, height: 560, background: grey > 0.5 ? "linear-gradient(180deg,#0d1030,#283060)" : "linear-gradient(180deg,#38c9ff,#b8f3ff)", border: `14px solid ${INK}`, overflow: "hidden" }}>
        {grey > 0.5 && drops.map((d) => d)}
        <div style={{ position: "absolute", left: 176, top: 0, width: 14, height: 560, background: INK }} />
        <div style={{ position: "absolute", left: 0, top: 266, width: 380, height: 14, background: INK }} />
      </div>
      {lights > 0 && <XmasLights t={t} y={430} x0={600} x1={1030} />}
      {/* floor */}
      <div style={{ position: "absolute", left: 0, top: 1060, width: 1080, height: 860, background: grey > 0.5 ? "#3a2f55" : "#7d4cff" }} />
      <div style={{ position: "absolute", left: 0, top: 1060, width: 1080, height: 860, background: "repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 6px, rgba(0,0,0,0) 6px 120px)" }} />
      {/* monitor glow */}
      {glow > 0 && <div style={{ position: "absolute", left: -200, top: 300, width: 1100, height: 1300, background: `radial-gradient(ellipse at 40% 45%, rgba(0,240,255,${0.35 * glow}) 0%, rgba(0,240,255,0) 60%)`, mixBlendMode: "screen" }} />}
    </Layer>
  );
}

// ------------------------------------------------------------------ the internet (vaporwave void)
export function Void({ t, hue = 0 }: { t: number; hue?: number }) {
  const lines: React.ReactNode[] = [];
  const hor = 980;
  for (let i = 0; i < 14; i++) {
    const k = ((i + (t * 1.6) % 1) / 14);
    const y = hor + Math.pow(k, 2.2) * 940;
    lines.push(<line key={"h" + i} x1={-540} y1={y - 960} x2={540} y2={y - 960} stroke={PINK} strokeWidth={2 + k * 8} />);
  }
  for (let i = -12; i <= 12; i++) lines.push(<line key={"v" + i} x1={i * 24} y1={hor - 960} x2={i * 260} y2={960} stroke={PINK} strokeWidth={5} />);
  const sky = hue ? "linear-gradient(180deg,#120033 0%,#5b0b8f 40%,#ff2bd6 75%,#ffb36b 100%)" : "linear-gradient(180deg,#05001a 0%,#2a0a6b 45%,#c21bd0 80%,#ff7ac0 100%)";
  return (
    <Layer style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: hor, background: sky }} />
      <div style={{ position: "absolute", left: 290, top: hor - 380, width: 500, height: 500, borderRadius: 250, background: `linear-gradient(180deg, ${YEL}, #ff4fa0)`, overflow: "hidden" }}>
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 0, top: 240 + i * 46 + ((t * 30) % 46), width: 500, height: 10 + i * 3, background: "#2a0a6b" }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, top: hor, width: 1080, height: 940, background: "linear-gradient(180deg,#1a0040,#3a0070)" }} />
      <Svg x={540} y={960} w={1080} h={1920}>{lines}</Svg>
    </Layer>
  );
}

// ------------------------------------------------------------------ outside: the street
/** sat 0..1: grey drizzle to full neon. scroll: px walked. */
export function Street({ t, sat = 1, scroll = 0, sun = 1, rainbow = 0 }: { t: number; sat?: number; scroll?: number; sun?: number; rainbow?: number }) {
  const sky = `linear-gradient(180deg, ${mix("#8b93a6", "#19c8ff", sat)} 0%, ${mix("#b9bfcc", "#a6f2ff", sat)} 45%, ${mix("#d6d6dc", "#ffb3ec", sat)} 100%)`;
  const houses: React.ReactNode[] = [];
  const HW = 300;
  const off = ((scroll * 0.6) % (HW * 6) + HW * 6) % (HW * 6);
  for (let i = -1; i < 7; i++) {
    const idx = i + Math.floor(scroll * 0.6 / (HW * 6)) * 6;
    const x = i * HW - (off % HW) - 40;
    const k = ((Math.floor((scroll * 0.6) / HW) + i) % 6 + 6) % 6;
    const col = mix("#a9a4b5", [PINK, YEL, CYAN, LIME, "#ff8a00", VIO][k], sat);
    const h = 260 + rnd(k, 4) * 120;
    houses.push(
      <div key={idx + "-" + i} style={{ position: "absolute", left: x, top: 1000 - h, width: 260, height: h }}>
        <div style={{ position: "absolute", left: -20, top: -110, width: 0, height: 0, borderLeft: "150px solid transparent", borderRight: "150px solid transparent", borderBottom: `120px solid ${mix("#6f6a7d", "#ff1f4f", sat)}` }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 260, height: h, background: col, border: `8px solid ${INK}`, boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: 40, top: 50, width: 70, height: 70, background: mix("#ddd", "#fff7a8", sat), border: `7px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 150, top: 50, width: 70, height: 70, background: mix("#ddd", "#fff7a8", sat), border: `7px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 95, top: h - 130, width: 70, height: 130, background: mix("#555", "#8a3dff", sat), border: `7px solid ${INK}`, borderBottom: "none" }} />
      </div>,
    );
  }
  const clouds: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const x = ((rnd(i, 9) * 1400 - t * (18 + i * 6) - scroll * 0.15) % 1500 + 1500) % 1500 - 260;
    const y = 420 + rnd(i, 8) * 260;
    clouds.push(<Cloud key={i} x={x} y={y} s={0.8 + rnd(i, 3) * 0.6} face={i % 2 === 0 && sat > 0.5} t={t} grey={1 - sat} />);
  }
  const lineOff = ((scroll % 240) + 240) % 240;
  return (
    <Layer style={{ background: sky, overflow: "hidden" }}>
      {sun > 0.01 && <Sun x={830} y={560} r={130} t={t} o={sun * sat} />}
      {rainbow > 0.01 && <Rainbow t={t} o={rainbow} />}
      {clouds}
      {houses}
      {/* hedge line */}
      <div style={{ position: "absolute", left: 0, top: 960, width: 1080, height: 60, background: mix("#61705c", "#1fd655", sat), borderTop: `8px solid ${INK}` }} />
      {/* sidewalk */}
      <div style={{ position: "absolute", left: 0, top: 1020, width: 1080, height: 120, background: mix("#9c9aa3", "#ffd9f2", sat), borderTop: `8px solid ${INK}`, borderBottom: `8px solid ${INK}` }} />
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: i * 240 - lineOff, top: 1020, width: 8, height: 120, background: INK, opacity: 0.5 }} />)}
      {/* grass below */}
      <div style={{ position: "absolute", left: 0, top: 1140, width: 1080, height: 780, background: `linear-gradient(180deg, ${mix("#4f6b4a", "#3dff5a", sat)}, ${mix("#3b4d38", "#00b86b", sat)})` }} />
      <div style={{ position: "absolute", left: 0, top: 1140, width: 1080, height: 780, background: "repeating-linear-gradient(100deg, rgba(0,0,0,0.08) 0 10px, rgba(0,0,0,0) 10px 46px)" }} />
    </Layer>
  );
}

export function mix(a: string, b: string, k: number) {
  const p = (c: string) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], Math.max(0, Math.min(1, k))))).join(",")})`;
}

export function Sun({ x, y, r, t, o = 1, shades = true }: { x: number; y: number; r: number; t: number; o?: number; shades?: boolean }) {
  if (o <= 0.01) return null;
  return (
    <>
      <div style={{ position: "absolute", left: x - r * 2.4, top: y - r * 2.4, width: r * 4.8, height: r * 4.8, borderRadius: r * 2.4, opacity: o * 0.7, background: `repeating-conic-gradient(from ${t * 25}deg, rgba(255,240,120,0.9) 0deg 10deg, rgba(255,240,120,0) 10deg 30deg)` }} />
      <Svg x={x} y={y} w={r * 2.4} h={r * 2.4} o={o} rot={Math.sin(t * 2) * 8}>
        <circle cx={0} cy={0} r={r} fill={YEL} stroke={INK} strokeWidth={9} />
        {shades ? (
          <g><rect x={-r * 0.7} y={-r * 0.3} width={r * 0.62} height={r * 0.36} rx={14} fill={INK} /><rect x={r * 0.08} y={-r * 0.3} width={r * 0.62} height={r * 0.36} rx={14} fill={INK} /><line x1={-r * 0.1} y1={-r * 0.16} x2={r * 0.1} y2={-r * 0.16} stroke={INK} strokeWidth={8} />
            <rect x={-r * 0.6} y={-r * 0.26} width={r * 0.16} height={r * 0.08} fill="#fff" opacity={0.8} /></g>
        ) : (
          <g><circle cx={-r * 0.32} cy={-r * 0.12} r={r * 0.09} fill={INK} /><circle cx={r * 0.32} cy={-r * 0.12} r={r * 0.09} fill={INK} /></g>
        )}
        <path d={`M${-r * 0.4},${r * 0.25} Q0,${r * 0.7} ${r * 0.4},${r * 0.25}`} fill="#ff4f7a" stroke={INK} strokeWidth={8} />
      </Svg>
    </>
  );
}

export function Cloud({ x, y, s = 1, face = false, t, grey = 0 }: { x: number; y: number; s?: number; face?: boolean; t: number; grey?: number }) {
  const c = mix("#ffffff", "#9aa0ad", grey);
  return (
    <Svg x={x} y={y} w={340} h={200} scale={s}>
      <path d="M-140,50 Q-170,0 -120,-20 Q-110,-80 -40,-70 Q0,-120 60,-80 Q130,-90 130,-20 Q175,10 140,50Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {face && <g><circle cx={-30} cy={0} r={8} fill={INK} /><circle cx={30} cy={0} r={8} fill={INK} /><path d={`M-16,18 Q0,${30 + Math.sin(t * 4) * 6} 16,18`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /><ellipse cx={-56} cy={14} rx={12} ry={7} fill={PINK} opacity={0.6} /><ellipse cx={56} cy={14} rx={12} ry={7} fill={PINK} opacity={0.6} /></g>}
    </Svg>
  );
}

export function Rainbow({ t, o = 1, y = 1040, r = 760 }: { t: number; o?: number; y?: number; r?: number }) {
  const cols = ["#ff1f4f", "#ff8a00", YEL, LIME, CYAN, VIO];
  return (
    <Svg x={540} y={y} w={1700} h={1700} o={o}>
      {cols.map((c, i) => <circle key={i} cx={0} cy={0} r={r - i * 46} fill="none" stroke={c} strokeWidth={48} />)}
      <circle cx={0} cy={0} r={r + 26} fill="none" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={0} r={r - 6 * 46 + 20} fill="none" stroke={INK} strokeWidth={6} />
    </Svg>
  );
}

export function XmasLights({ t, y, x0 = 40, x1 = 1040 }: { t: number; y: number; x0?: number; x1?: number }) {
  const n = Math.floor((x1 - x0) / 70);
  const cols = ["#ff1f4f", YEL, LIME, CYAN, PINK, "#ff8a00"];
  const out: React.ReactNode[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * 70, sag = Math.sin((i / n) * Math.PI) * 40;
    const on = (i + Math.floor(t * 6)) % 3 !== 0;
    out.push(<div key={i} style={{ position: "absolute", left: x - 14, top: y + sag, width: 28, height: 40, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: cols[i % cols.length], border: `4px solid ${INK}`, boxShadow: on ? `0 0 30px 12px ${cols[i % cols.length]}` : undefined, opacity: on ? 1 : 0.45 }} />);
  }
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={y + 100}><path d={`M${x0},${y} Q${(x0 + x1) / 2},${y + 90} ${x1},${y}`} fill="none" stroke={INK} strokeWidth={5} /></svg>
      {out}
    </>
  );
}

// ------------------------------------------------------------------ the park (rolling hills, trees)
export function Park({ t, sat = 1, scroll = 0, rainbow = 0, night = 0 }: { t: number; sat?: number; scroll?: number; rainbow?: number; night?: number }) {
  const trees: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) {
    const x = ((i * 220 - scroll * 0.5) % 1540 + 1540) % 1540 - 230;
    trees.push(<Tree key={i} x={x} y={1010 - (i % 2) * 30} s={0.8 + (i % 3) * 0.2} t={t} sat={sat} />);
  }
  const sky = night > 0.5 ? "linear-gradient(180deg,#0b0630,#3b1a7a 60%,#ff7ac0)" : `linear-gradient(180deg, ${mix("#9aa", "#00d0ff", sat)}, ${mix("#ccd", "#c9f7ff", sat)} 60%, ${mix("#ddd", "#fff1a8", sat)})`;
  return (
    <Layer style={{ background: sky, overflow: "hidden" }}>
      {night <= 0.5 && <Sun x={240} y={560} r={110} t={t} o={sat} shades={false} />}
      {rainbow > 0.01 && <Rainbow t={t} o={rainbow} />}
      <Svg x={540} y={1100} w={1600} h={600}>
        <path d={`M-800,40 Q-500,${-200 + Math.sin(t) * 10} -150,-20 Q200,${-260} 500,-40 Q700,-120 800,-60 L800,300 L-800,300Z`} fill={mix("#6b8a66", "#2bff6a", sat)} stroke={INK} strokeWidth={9} />
      </Svg>
      {trees}
      <div style={{ position: "absolute", left: 0, top: 1060, width: 1080, height: 860, background: `linear-gradient(180deg, ${mix("#4f6b4a", "#1fe04f", sat)}, ${mix("#3b4d38", "#00a85a", sat)})`, borderTop: `9px solid ${INK}` }} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const x = ((i * 150 - scroll) % 1200 + 1200) % 1200 - 60;
        return <div key={i} style={{ position: "absolute", left: x, top: 1080 + (i % 3) * 30, fontSize: 60, lineHeight: 1 }}>{["🌼", "🌷", "🌸", "🌻"][i % 4]}</div>;
      })}
    </Layer>
  );
}

export function Tree({ x, y, s = 1, t, sat = 1, handsome = false }: { x: number; y: number; s?: number; t: number; sat?: number; handsome?: boolean }) {
  const sway = Math.sin(t * 2 + x * 0.01) * 4;
  return (
    <Svg x={x} y={y - 220 * s} w={360} h={500} scale={s} rot={sway}>
      <g transform="translate(0,220)">
        <rect x={-26} y={-180} width={52} height={180} fill="#8a4b1f" stroke={INK} strokeWidth={8} />
        <circle cx={0} cy={-280} r={130} fill={mix("#55704f", "#18d14a", sat)} stroke={INK} strokeWidth={8} />
        <circle cx={-80} cy={-220} r={80} fill={mix("#55704f", "#3dff6e", sat)} stroke={INK} strokeWidth={8} />
        <circle cx={84} cy={-214} r={76} fill={mix("#55704f", "#00c94f", sat)} stroke={INK} strokeWidth={8} />
        {handsome && <g><rect x={-70} y={-300} width={56} height={30} rx={8} fill={INK} /><rect x={14} y={-300} width={56} height={30} rx={8} fill={INK} /><path d="M-30,-230 Q0,-210 30,-230" fill="none" stroke={INK} strokeWidth={7} /></g>}
      </g>
    </Svg>
  );
}

// ------------------------------------------------------------------ the bridge sky (soft pastel clouds, lying in the grass)
export function SoftSky({ t, k = 0 }: { t: number; k?: number }) {
  const clouds: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    const x = ((rnd(i, 5) * 1500 + t * (14 + i * 4)) % 1500) - 220;
    clouds.push(<Cloud key={i} x={x} y={430 + i * 110} s={1 + rnd(i, 2) * 0.8} face={i % 3 === 0} t={t} />);
  }
  return (
    <Layer style={{ background: `linear-gradient(180deg, ${mix("#ffd1f0", "#5fe3ff", k)}, ${mix("#c7f0ff", "#ffe36b", k)})`, overflow: "hidden" }}>
      {clouds}
    </Layer>
  );
}

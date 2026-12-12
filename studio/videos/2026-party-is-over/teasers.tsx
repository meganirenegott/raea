// The Party Is Over: what every teaser shares. A teaser replays moments of the full video (scenes.tsx) by a cut list
// (data/<teaser>.json, which also cuts its sound: art/teaser_audio.py), with its own running-state readout and the
// title blooming on a drop. teaser.tsx and teaser2.tsx are the teasers.
import React from "react";
import { AbsoluteFill, Audio, Mix, staticFile, useCurrentFrame } from "raea";
import { Atmos, Bloom, CREAM, Flash, Fonts, GOLD, Hud, Layer, Lyric, S, SERIF, Whiplash, clamp, easeOut, ramp, smooth, useT } from "./lib";
import { L, World, tone } from "./scenes";

export type Shot = { name: string; at: number; vis: number; aud: number; lyric?: boolean; flash?: boolean };
export type Cut = { end: number; drop: number; shots: Shot[]; count: [number, number | string][]; clock: [number, string][] };
const shotAt = (shots: Shot[], T: number) => { let i = 0; while (i + 1 < shots.length && shots[i + 1].at <= T) i++; return i; };

/** a running-state readout from keyframes: a number glides to the next number; a word holds until the next keyframe */
function keyed(keys: [number, number | string][], T: number) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= T) i++;
  const [a, va] = keys[i], next = keys[i + 1];
  if (typeof va === "string") return va;
  if (!next || typeof next[1] === "string") return String(va);
  return String(Math.round(va + (next[1] - va) * smooth(ramp(T, a, next[0]))));
}

/** the title on the drop: a cartouche like the lyric's, the name blooming in letter by letter */
function Title({ T, DROP }: { T: number; DROP: number }) {
  const k = easeOut(ramp(T, DROP - 0.05, DROP + 0.5));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 70, top: 1000, width: 860, height: 420, opacity: k, transform: `translateY(${Math.round((1 - k) * 40)}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 860, height: 420, borderRadius: 60, background: "rgba(8,6,24,0.78)", border: `3px solid ${GOLD}`, boxShadow: "0 0 60px rgba(255,200,120,0.3), inset 0 0 40px rgba(255,200,120,0.12)" }} />
      <Whiplash x={-14} y={-14} size={110} color={GOLD} o={0.95} t={T} sw={4} />
      <Whiplash x={874} y={-14} size={110} sx={-1} color={GOLD} o={0.95} t={T + 1} sw={4} />
      <Bloom text="THE PARTY" x={430} y={56} size={104} t={T} t0={DROP} stagger={0.04} color="#fff1d6" glow="255,206,120" w={840} />
      <Bloom text="IS OVER" x={430} y={180} size={104} t={T} t0={DROP + 0.3} stagger={0.05} color="#fff1d6" glow="255,206,120" w={840} />
      <div style={{ position: "absolute", left: 0, top: 318, width: 860, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 46, color: CREAM, opacity: smooth(ramp(T, DROP + 0.8, DROP + 1.4)) }}>
        last call at the Abyssal Ballroom
      </div>
    </div>
  );
}

/** a teaser: the full video's world replayed by a cut list, its own HUD readout, the title on the drop */
export function Teaser({ cut, audio }: { cut: Cut; audio: string }) {
  const T = useT();
  const frame = useCurrentFrame();
  const SHOTS = cut.shots, DROP = cut.drop;
  const i = shotAt(SHOTS, T), s = SHOTS[i];
  const t = s.vis + (T - s.at);                       // the song time this shot shows
  const montage = s.lyric === false;
  const house = t >= S(L.seriously) && t < S(L.goHome2);
  const since = T - s.at;
  const punch = montage ? 1.07 - 0.07 * easeOut(clamp(since / 0.5)) : 1;   // each montage shot settles in from a small push
  const flash = (montage || s.flash ? 0.28 * (1 - clamp(since / 0.18)) : 0) + 0.55 * (1 - clamp((T - DROP) / 0.35)) * (T >= DROP ? 1 : 0);
  const titled = smooth(ramp(T, DROP - 0.1, DROP + 0.25));
  return (
    <AbsoluteFill style={{ background: "#02060c", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile(audio)} />
      <Mix lufs={-14} ceiling={-1.5} />
      <Layer style={{ transform: `scale(${punch})`, transformOrigin: "540px 860px" }}>
        <World t={t} />
      </Layer>
      <Flash amount={flash} color={house ? "#ffffff" : "#fff4e0"} />
      <Atmos frame={frame} vignette={house ? 0.15 : 0.6} grain={0.3} />
      <Hud t={T} guests={keyed(cut.count, T)} clock={keyed(cut.clock, T)} o={smooth(ramp(T, 0, 0.3))} tone={house ? "house" : tone(t) === "neon" ? "neon" : tone(t)} />
      <Lyric t={t} tone={house ? "house" : tone(t)} hidden={montage ? 1 : titled} />
      <Title T={T} DROP={DROP} />
    </AbsoluteFill>
  );
}


// The Party Is Over: the 15-second teaser. Moments of the full video, recut to the song's own build and drop
// (data/teaser.json: one cut list for the pictures here and the sound in art/teaser_audio.py):
// the refrigerator's confession, a montage on the build, "another drink" on the drop, the houselights on
// "Seriously.", "Go home." and the title on the final drop. The guest count races to zero across the whole thing.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Atmos, Bloom, CREAM, FANCY, Flash, Fonts, GOLD, Hud, Layer, Lyric, S, SERIF, Whiplash, clamp, easeOut, ramp, smooth, useT } from "./lib";
import { FPS, L, World, tone } from "./scenes";
import cut from "./data/teaser.json";

type Shot = { name: string; at: number; vis: number; aud: number; lyric?: boolean };
const SHOTS = cut.shots as Shot[];
const DROP = cut.drop;
const shotAt = (T: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].at <= T) i++; return i; };

// the running state, compressed: the room empties in fifteen seconds
const COUNT: [number, number][] = [[0, 214], [3.6, 171], [6.47, 23], [9.9, 2]];
const SERIOUSLY = SHOTS.find((s) => s.name === "seriously")!.at;
function guests(T: number) {
  if (T >= DROP) return "0";
  if (T >= SERIOUSLY) return "1 (you)";   // from the houselights until the drop, you are the last guest
  let v = COUNT[0][1];
  for (let i = 1; i < COUNT.length; i++) {
    const [a, va] = COUNT[i - 1], [b, vb] = COUNT[i];
    if (T >= a && T < b) v = va + (vb - va) * smooth(ramp(T, a, b));
    if (T >= b) v = vb;
  }
  return String(Math.round(v));
}
const clock = (T: number) => (T >= DROP ? "3:00 AM" : T >= 9.95 ? "2:59 AM" : T >= 6.47 ? "2:58 AM" : "2:57 AM");

/** the title on the drop: a cartouche like the lyric's, the name blooming in letter by letter */
function Title({ T }: { T: number }) {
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

function Teaser() {
  const T = useT();
  const frame = useCurrentFrame();
  const i = shotAt(T), s = SHOTS[i];
  const t = s.vis + (T - s.at);                       // the song time this shot shows
  const montage = s.lyric === false;
  const house = t >= S(L.seriously) && t < S(L.goHome2);
  const since = T - s.at;
  const punch = montage ? 1.07 - 0.07 * easeOut(clamp(since / 0.5)) : 1;   // each montage shot settles in from a small push
  const flash = (montage || i === SHOTS.length - 2 ? 0.28 * (1 - clamp(since / 0.18)) : 0) + 0.55 * (1 - clamp((T - DROP) / 0.35)) * (T >= DROP ? 1 : 0);
  const titled = smooth(ramp(T, DROP - 0.1, DROP + 0.25));
  return (
    <AbsoluteFill style={{ background: "#02060c", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile("teaser.mp3")} />
      <Mix lufs={-14} ceiling={-1.5} />
      <Layer style={{ transform: `scale(${punch})`, transformOrigin: "540px 860px" }}>
        <World t={t} />
      </Layer>
      <Flash amount={flash} color={house ? "#ffffff" : "#fff4e0"} />
      <Atmos frame={frame} vignette={house ? 0.15 : 0.6} grain={0.3} />
      <Hud t={T} guests={guests(T)} clock={clock(T)} o={smooth(ramp(T, 0, 0.3))} tone={house ? "house" : tone(t) === "neon" ? "neon" : tone(t)} />
      <Lyric t={t} tone={house ? "house" : tone(t)} hidden={montage ? 1 : titled} />
      <Title T={T} />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="teaser" component={Teaser} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(cut.end * FPS)} />);

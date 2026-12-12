// The Party Is Over: last call at the Abyssal Ballroom, the full video. The world (scenes, running state) is in
// scenes.tsx, shared with the teaser; see NOTES.md for the idea and the scene list.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Atmos, END, Fonts, Hud, Lyric, S, env, ramp, smooth, useT } from "./lib";
import { FPS, L, World, clock, guests, tone } from "./scenes";

function Video() {
  const t = useT();
  const frame = useCurrentFrame();
  const house = t >= S(L.seriously) && t < S(L.goHome2);
  const hud = smooth(ramp(t, 9.5, 11)) * (1 - 0.6 * env(t, 101, 118.5, 1.5, 1.5)) * (1 - 0.5 * env(t, 186.2, 197.4, 1, 0.6)) * (1 - smooth(ramp(t, 290, 292)));
  return (
    <AbsoluteFill style={{ background: "#02060c", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} />
      <Mix lufs={-14} ceiling={-1.5} />
      <World t={t} />
      <Atmos frame={frame} vignette={house ? 0.15 : 0.6} grain={0.3} />
      <Hud t={t} guests={guests(t)} clock={clock(t)} o={hud} tone={house ? "house" : tone(t) === "neon" ? "neon" : tone(t)} />
      <Lyric t={t} tone={tone(t)} />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="music-video" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(END * FPS)} />);

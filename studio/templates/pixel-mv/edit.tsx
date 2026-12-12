// Starter edit: one scene, the hero dancing on the beat, the word-timed lyric card, grain and dust.
// Grow it scene by scene; the finished videos in ../ show the patterns (scene per section, Collage words,
// Sticky notes, Stamps, a running HUD). Run `studio.sh stills <slug> 5 30 60` to look, `studio.sh render <slug>` to finish.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Atmos, Beam, Collage, DOWNBEATS, Fonts, Glow, LINES, LyricCard, Spr, Stage, beatIndex, hop, pulse, useT } from "./lib";
import song from "./media/song.song.json";

const FPS = 30;
const END = (song as { duration: number }).duration;
const FEET = 217;
const cam = (z: number, x = 90) => { const zz = Math.max(z, 1.38); return { zoom: zz, cx: x, cy: FEET - 22 / zz }; };
const dance = (t: number, poses: string[]) => poses[beatIndex(t) % poses.length];

function Video() {
  const t = useT();
  const frame = useCurrentFrame();
  const chorus = LINES.find((l) => l.start <= t && t < l.end)?.section.startsWith("CH") ?? false;
  return (
    <AbsoluteFill style={{ background: "#1c1424", fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0" }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      <Stage bg="bg_studio_morning" {...cam(1.5 + 0.08 * pulse(t, 6, DOWNBEATS))} rot={(beatIndex(t, DOWNBEATS) % 2 ? 1 : -1) * 1.5 * pulse(t, 6, DOWNBEATS)}>
        <Beam x={95} y={64} w={24} h={170} o={0.25} />
        <Glow x={90} y={FEET - 24} r={40} o={0.3 + 0.3 * pulse(t)} />
        <Spr name={`hero_${dance(t, chorus ? ["armsup", "jump"] : ["stand", "point", "shrug"])}_2_smile`} x={90} y={FEET + 2 - hop(t) * 4} />
      </Stage>
      {t < 4 && <Collage text="TITLE" y={420} size={140} t={t} t0={0.2} seed={1} />}
      <Atmos t={t} frame={frame} grade="#ffcf9e" gradeO={0.16} dust={26} vignette={0.55} />
      <LyricCard t={t} mood="warm" />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="music-video" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(END * FPS)} />);

// Fine, I'll Go Outside (Fever Dream): the full video. The film itself (every scene, the HUD, the lyric box and the
// end plate) is film.tsx, which the teasers (teasers.tsx) replay too.
import React from "react";
import { AbsoluteFill, Audio, Composition, Mix, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Fonts, INK, TOTAL } from "./lib";
import { Film } from "./film";

const FPS = 30;

function Video() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Fonts />
      <Audio src={staticFile("song.mp3")} gainDb={-1.5} />
      <Mix lufs={-14} ceiling={-1.5} />
      <Film t={frame / FPS} frame={frame} />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="fine-ill-go-outside-fever" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(TOTAL * FPS)} />);

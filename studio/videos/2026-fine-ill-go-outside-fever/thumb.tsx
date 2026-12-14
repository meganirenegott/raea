// The YouTube thumbnail (16:9, 1280x720): key art composed from the video's own cast, not a frame. localhost in its
// fullest mutation (wings, tail, extra eyes) bursting out of a rainbow, a stilt dog and a chicken-legged rock beside
// it, the title as a ransom note on the right. The bottom-right corner stays clear for YouTube's duration badge.
// Render: raea render thumb.tsx -o <dir> --at 0, then save as youtube-thumbnail.jpg.
import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "raea";
import { ACID, CREAM, Fonts, INK, LILAC, MINT, PEACH, Ransom, T, TEAL, TERM, VAPOR } from "./lib";
import { Bot, CompassBird, Host, PolyRock, StiltDog } from "./cast";

function Thumb() {
  const t = 12.3;   // a still moment: no beat bounce on anyone
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden", fontVariantLigatures: "none" }}>
      <Fonts />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, background: `repeating-conic-gradient(from 8deg at 330px 380px, ${VAPOR} 0deg 10deg, ${ACID} 10deg 20deg, ${TEAL} 20deg 30deg, ${LILAC} 30deg 40deg)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, background: "radial-gradient(circle at 330px 380px, rgba(20,8,31,0) 0px, rgba(20,8,31,0) 260px, rgba(20,8,31,0.55) 700px)" }} />
      <StiltDog x={620} y={690} s={0.42} t={t} leg={420} neck={120} nlegs={6} long={1} />
      <PolyRock x={90} y={655} s={0.34} t={t} tag={false} legs eye run={0} />
      <CompassBird x={560} y={120} r={52} t={t} construct={0} legLen={90} eyes={3} />
      <Bot x={200} y={180} s={0.34} t={t} hop={0} col={ACID} face="^o^" tall={1} />
      <Host x={340} y={760} s={0.62} t={t} screen={{ sky: true, face: "^_^" }} boots socks aL={-40} aR={40} neck={60} arm={1.6} eyes={6} legs={1} wings={1.1} tail={200} />
      <div style={{ position: "absolute", left: 640, top: 60, width: 610, height: 480, background: "rgba(20,8,31,0.8)", border: `6px solid ${CREAM}`, boxShadow: `12px 12px 0 ${VAPOR}` }} />
      <Ransom text="FINE," x={945} y={90} size={110} t={10} t0={0} seed={61} w={600} />
      <Ransom text="I'LL GO" x={945} y={235} size={88} t={10} t0={0} seed={62} w={600} />
      <Ransom text="OUTSIDE" x={945} y={370} size={80} t={10} t0={0} seed={63} w={600} />
      <T x={945} y={572} w={600} size={52} font={TERM} color={INK} bg={ACID} pad={8}>{"Mimi Maximillion"}</T>
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="thumb" component={Thumb} width={1280} height={720} fps={30} durationInFrames={1} />);

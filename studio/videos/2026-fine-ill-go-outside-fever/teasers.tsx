// Fine, I'll Go Outside (Fever Dream): what both teasers share. A teaser replays the full video (film.tsx) at the
// song seconds of a cut list (data/teaser-<name>.json; art/teaser_audio.py cuts its sound to match). Cuts are hard and
// land on downbeats: a flash, a glitch tear and a zoom punch, so every cut hits like a beat. The title arrives as a
// ransom note with a "full video" tag. teaser-fine.tsx and teaser-stuff.tsx are the two teasers.
import React from "react";
import { AbsoluteFill, Audio, Mix, staticFile, useCurrentFrame } from "raea";
import { ACID, CREAM, Flash, Fonts, INK, LINES, Layer, Ransom, T, TERM, Tear, VAPOR, backOut, clamp, easeOut, lineAt, ramp } from "./lib";
import { Film } from "./film";
import video from "./video.json";

export type Shot = { name: string; at: number; vis: number; aud?: number };
export type Cut = { end: number; fade_out: number; card: { at: number; y: number; sub_only?: boolean }; shots: Shot[] };
const FPS = 30;
const shotAt = (shots: Shot[], T: number) => { let i = 0; while (i + 1 < shots.length && shots[i + 1].at <= T) i++; return i; };

/** the title: a ransom note slapped down on the beat, the artist and a "full video" tag under it */
function Card({ now, c }: { now: number; c: Cut["card"] }) {
  if (now < c.at) return null;
  const u = now - c.at;
  const tag = backOut(ramp(u, c.sub_only ? 0 : 0.7, (c.sub_only ? 0 : 0.7) + 0.3));
  return (
    <>
      {!c.sub_only && <Layer style={{ background: `rgba(20,8,31,${0.55 * easeOut(ramp(u, 0, 0.25))})` }} />}
      {!c.sub_only && <Ransom text="FINE, I'LL GO" y={c.y} size={104} t={now} t0={c.at} seed={61} jump={0.5} />}
      {!c.sub_only && <Ransom text="OUTSIDE!" y={c.y + 140} size={124} t={now} t0={c.at + 0.25} seed={62} jump={0.5} />}
      <div style={{ position: "absolute", left: 140, top: c.y + (c.sub_only ? 0 : 310), width: 800, transform: `scale(${tag}) rotate(${-3 + Math.sin(now * 7) * 2}deg)`, opacity: clamp(tag * 3) }}>
        <T x={400} y={0} size={56} font={TERM} color={INK} bg={ACID} pad={10}>{video.artist}</T>
        <T x={400} y={88} size={52} font={TERM} color={CREAM} bg={VAPOR} pad={10}>{"▶ full video on the channel"}</T>
      </div>
    </>
  );
}

/** a teaser: the full video replayed shot by shot, with only each shot's own lyric lines on screen */
export function Teaser({ cut, audio }: { cut: Cut; audio: string }) {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  const i = shotAt(cut.shots, T), s = cut.shots[i];
  const until = i + 1 < cut.shots.length ? cut.shots[i + 1].at : cut.end;
  const t = s.vis + (T - s.at);                       // the song second this shot shows
  const lo = s.vis, hi = s.vis + (until - s.at);
  const li = lineAt(t);
  const lyric = li >= 0 && LINES[li].start >= lo - 0.05 && LINES[li].start < hi - 0.15;
  const since = T - s.at;
  const hit = i > 0 ? Math.exp(-since * 9) : 0;        // each cut lands like a beat
  return (
    <AbsoluteFill style={{ background: INK, fontVariantLigatures: "none", fontFeatureSettings: "'liga' 0, 'clig' 0", overflow: "hidden" }}>
      <Fonts />
      <Audio src={staticFile(audio)} />
      <Mix lufs={-14} ceiling={-1.5} />
      <Layer style={{ transform: `scale(${1 + 0.08 * hit}) rotate(${(i % 2 ? 1 : -1) * 2 * hit}deg)`, transformOrigin: "540px 900px" }}>
        <Film t={t} frame={frame} lyric={lyric} />
      </Layer>
      {hit > 0.02 && <Tear t={T} amount={hit} seed={i * 7} />}
      <Flash amount={0.3 * hit} color={i % 2 ? VAPOR : "#fff6e0"} />
      <Card now={T} c={cut.card} />
      <Layer style={{ background: "#000", opacity: ramp(T, cut.end - cut.fade_out, cut.end) }} />
    </AbsoluteFill>
  );
}

export const frames = (cut: Cut) => Math.round(cut.end * FPS);

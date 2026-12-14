// Teaser "fine" (data/teaser-fine.json): "I don't wanna. Fine." in the dark room, the first chorus, then DOG, ROCK,
// BIRD, TREE and the title on "Let's go out and see."
import React from "react";
import { Composition, registerRoot } from "raea";
import { Cut, Teaser, frames } from "./teasers";
import cut from "./data/teaser-fine.json";

registerRoot(() => <Composition id="teaser-fine" component={() => <Teaser cut={cut as Cut} audio="teaser-fine.mp3" />} width={1080} height={1920} fps={30} durationInFrames={frames(cut as Cut)} />);

// Teaser "stuff" (data/teaser-stuff.json): the second verse's list of strange things, the kick line of cans on
// "There might be two!", the breakdown's "Saw a dog! Hey!", then the finale ring of every creature.
import React from "react";
import { Composition, registerRoot } from "raea";
import { Cut, Teaser, frames } from "./teasers";
import cut from "./data/teaser-stuff.json";

registerRoot(() => <Composition id="teaser-stuff" component={() => <Teaser cut={cut as Cut} audio="teaser-stuff.mp3" />} width={1080} height={1920} fps={30} durationInFrames={frames(cut as Cut)} />);

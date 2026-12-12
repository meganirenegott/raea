// The Party Is Over: the first 15-second teaser (data/teaser.json). The refrigerator's confession, a montage on the
// build, "another drink" on the drop, the houselights on "Seriously.", "Go home." and the title on the final drop.
// The guest count races from 214 to 0.
import React from "react";
import { Composition, registerRoot } from "raea";
import { FPS } from "./scenes";
import { Cut, Teaser } from "./teasers";
import cut from "./data/teaser.json";

registerRoot(() => <Composition id="teaser" component={() => <Teaser cut={cut as Cut} audio="teaser.mp3" />} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(cut.end * FPS)} />);

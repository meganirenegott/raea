// The Party Is Over: the second 15-second teaser (data/teaser2.json). "You do not need to help stack the chairs."
// over the octopus's chair tower, the long deadpan "Unless… specifically requested." on Form 27-B, "Be elsewhere."
// on the cards, a montage on the build (the migration chart, the closing clam, the shrimp's "please") and the title
// on the drop. You are the last guest the whole time.
import React from "react";
import { Composition, registerRoot } from "raea";
import { FPS } from "./scenes";
import { Cut, Teaser } from "./teasers";
import cut from "./data/teaser2.json";

registerRoot(() => <Composition id="teaser2" component={() => <Teaser cut={cut as Cut} audio="teaser2.mp3" />} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(cut.end * FPS)} />);

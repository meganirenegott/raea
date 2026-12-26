# The World Beyond the Table · second cut

A cat plays a game with a striped rubber ball in the house of a maker of automata. Six swipes send it out of reach. The entire house seems to be playing the same game.

## The rhythm of a return

Megan liked the first film’s visual direction and wanted the speed of its final rail ride to become ordinary. I used the 120.83–127.46 s ride as the reference. Its mean speed was just under 16 ball diameters per second. The recut keeps the warm, low camera, the same cat and ball, and the order of rooms. Short flights, reversals and crossings replace time spent waiting. The sphere travels over five times farther in the same piece of music.

The music still gets rests. The camera opens out, or the ball takes a longer arc through a sparse phrase. When the orchestra gives way to hollow notes at 101.09 s, the dial becomes a pinball table. The promise of safety is the change of sound. The ball itself has to keep working.

## Structure

| Elapsed time | Setup and payoff | Camera |
|---|---|---|
| 0–13.54 s | Five returns establish the triangle between paw and bells. The sixth serve breaks free. | Pull away from the stripe, show the triangle, drop in for the last blow. |
| 13.54–33.50 s | A loose glass threatens the ball. It comes down on the far end of the spoon and throws the ball clear. | Look down to read the orbit. Turn side-on to connect the glass, pivot and bowl. |
| 33.50–61.54 s | China passes the ball to the keyboard. The last five clicks become fast skips before the spring releases. | Alternate long views across the keys with lower, closer passes. |
| 61.54–94.50 s | The horn contracts. Oak falls behind the stripe. Five straight runs unwind into three loops. | Let each change of radius show against an edge of the frame. |
| 94.50–117.50 s | Drums lead to a clock with twelve sprung buttons. The falling press repeats the kitchen rescue at a much larger scale. | Open the shot in time to see both ends of the beam. |
| 117.50–149.21 s | A high rail takes the ball home. Four circuits around the cat lead to a shrinking spiral and the last soft kick. | The room crosses the frame on the overhead run. Tracking gives way to a close view of the stripe returning to its mark. |

## Image and movement review

Keep the red silhouette sharp even when the panning background is moving quickly. A 2560 × 1440 render gives the thin cream rings a better chance to survive encoding. The ball is excluded from the directional filter, the filter reaches at most one neighbouring pixel each way, and the texture noise is reduced. The quiet closing phrase carries the only sustained deceleration. Both the first and final pose put the center at (0, 1, 0).

The initial projection and raster checks exposed occlusion at the bell, the falling slats and the descending coil. Adjustments to viewpoints and rails preserved the sightline. The descending chute now meets the bridge exactly. The 3D speed checks include the vertical component. The separate screen-speed check removes shot cuts, since an edit can move the ball in the picture without adding an inch of travel.

## Architecture and palette

A continuous, open-front house with common floor, walls and a suspended return track. One ball radius is one model unit. Positive x runs toward the workshop, y is height and positive z faces the audience. The action passes across four connected bays. The rooms overlap in depth near the thresholds. The front stays open for the virtual camera.

| Bay | Fixed landmarks | Light and material | What to watch |
|---|---|---|---|
| Parlour, x below 32 | Table, three bells, cat and teacups | Tobacco wood, dark teal, apricot light | The six serves and the later home race |
| Kitchen, x 32–113 | Glass, open drawer, pivot and dishes | Cream glaze, blue glass, gold rims | The rescue |
| Music room, x 113–225 | Keys, beaters, horn and bridge | Deep blue, ivory and warm brass | The last five clicks |
| Workshop, x 225 and beyond | Three loops, clock dial, press and long rail | Dark walnut, brass and blue cloth | The press and the lever |

## Original asset inventory

Count families once regardless of how many instances or submeshes appear. There are two principals, the articulated tuxedo cat and the striped ball. The twenty action assemblies are the table, teacups with saucers, book row, roller, tiled counter and canisters, tumbler, sliding drawer with cutlery, spoon and pivot, dish stacks, keyboard and hammers, horn with turntable, falling bridge and grille, loop and gears, clock striker, upholstered lever with press, overhead rails, desk bells, sprung clock dial, return coil and tabletop race. These use the same geometric vocabulary across four environments.

Twelve additional dressing families are rugs, paintings, curtains, windows, plants, lamps, fitted drawers, wall clocks, sofas, kitchen crocks, bookcases and the orrery. Smaller trim, fasteners, architectural shell, fabric spools and material variants are excluded. The total is 34 counted families across four rooms. Every visible object is built from code for this film.

## Sources and credit

Megan supplied the creative brief and final Suno recording. The procedural modeling, cinematography, choreography and edit are by ChatGPT. The shared reference was the fixed Raea baseline acb6985dde1c1828184cce6ca1443b905f0d4707. For the animation vocabulary see the [assigned Game Developer reading](https://www.gamedeveloper.com/game-platforms/12-principles-for-game-animation). No visual assets or music from that reading were used. There are no outside meshes, image textures, stock footage, type, spoken credits or overlays in the film. The companion PDF uses IBM Plex Sans and Playfair Display.

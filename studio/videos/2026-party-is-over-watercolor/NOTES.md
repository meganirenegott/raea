# The Party Is Over (Watercolor)

**What it's really about:** a closing-time announcement spoken as a whale meditation: a kind, absurd,
slightly passive-aggressive lullaby that walks the last guests home. Same song as `2026-party-is-over`;
this is a new video with a new cast and a new look.

## The idea: a watercolor migration home
The whole sea is the venue, painted. The humpback is the example everyone is asked to follow; everyone else
is a guest who has stayed too long. Each spoken line gets its own small, literal-but-surreal picture, and the
film drifts from the deep (memories, a house built of light) through a reef that closes like a bar, into the cosmos, and
back to a single door that closes.

**Motion rule:** high motion density, low motion intensity. Everything breathes, drifts and sways; no
flashing, no beat-slamming. The song's loudness only nudges the wash's brightness by a few percent.

## Look (after *Song of the Sea*, 2014)
- **Ground:** a WebGL watercolor wash (`render/shader.js`): domain-warped pigment, pooling, wet edges,
  blooms, a second drifting pigment, flowing ornamental current lines and spiral motifs, light shafts,
  caustics, paper fibre and grain. It turns into nebula and stars for the universe section.
- **Creatures:** procedural Canvas2D, recomputed every frame from time and noise (no loops, no prerecorded
  assets). Bodies are layered translucent washes with darker wet edges; a separate emissive layer carries the
  bioluminescence and is bloomed in the shader.
- **Type:** Cormorant Garamond italic, word-timed. Letters rise in like something surfacing, bob, refract
  through a moving water distortion and dissolve upward into bubbles.
- **Palette arc:** deep indigo → teal with light shafts → blue-violet (breath) → teal (story) → warm teal
  (home) → sea green (cleaners, whale solo) → indigo (the bar closing) → cosmic violet → dark water.

## Cast (second pass: stranger, more bioluminescent, more painted)
Every body gets a painterly skin (`skin()` in `render/creatures2.js`): overlapping scales with a travelling
iridescent shimmer, ocelli (painted rings with glowing cores), photophore dots lit by slow waves, stippling,
wavy painted bands. Even the whale has scales.
- The humpback carries a whole town on its back: kelp, little lit houses, a lighthouse with a turning beam.
  A migration line of whales each carries a lantern. The calf follows in the solo.
- A painted ocean sunfish drifts through the opening dark; the party's disco ball was a radiolarian.
- Firefly squid: a swarm of light that builds shapes: a house at the first "go home.", a heart in the whale
  solo, an arrow at the door at "Seriously.", the house again at "Go home." that shrinks and floats through
  the door.
- The coat swims like a manta ray, then the octopus actually puts it on: arms through the sleeves, buttons
  done up one by one, a hat lands and is tipped, and it strolls off on its remaining arms (and wears it in the
  procession).
- Hermit crab with belongings stacked on its patterned shell; seahorses who find each other.
- Nudibranchs (frilly glowing cerata, polka dots), a vampire squid whose cloak opens like an umbrella, two
  barreleyes with transparent heads swivelling their green tube eyes during "one more conversation", a
  dragonfish with a lit barbel, radiolarians, sea angels, siphonophores, comb jellies.
- Clam and anemones close; the jellyfish lamps go out and then float up and away like released lanterns.
- The sea star lets go of its rock and turns into a star.
- Bed, refrigerator, potted plants with eyes, cottage; cleaner shrimp and wrasse; a crab whose stool stack
  spirals eight high.

## Third pass: 9:16, "the light left on"
The sea is a magical place you are reluctant to leave; home calls you back gently with warm light.
- **Format:** portrait 1080x1920 (design space in `render/lib.js`: `DW`, `DH`). Compositions are stacked vertically:
  things rise and dive, the camera travels up and down through the water.
- **Depth layers:** `onLayer('far' | 'near', fn)` draws onto half-resolution canvases. The shader fogs the far
  layer toward the water colour and softens it; the near layer is heavily out of focus (bokeh, dark fronds,
  huge passers-by) and sits in front of everything. The camera moves each layer at its own rate (far .4x,
  near 1.8x), so every move has parallax.
- **Two lights:** cool bioluminescence is the sea; warm amber is home. `homeLight()` registers warm sources
  (windows, lamps, doors); the shader blooms the two strongest and fans warm rays from them. `WARMK` warms the
  light shafts as home gets closer.
- **Home, expanded:** a tiny house lit at the surface far above from the first frame; the firefly-squid house
  has warm windows; lamp posts light the way to the exit; the habitat is a cut-away dollhouse in the deep
  (quilt turns itself down, jellyfish floor lamps click on, fridge opens and fish drift into its light, kettle
  on, plants turn to look, slippers walk off) with a sunken lit neighbourhood behind it; glass squid with warm
  lanterns inside become more common through the film.
- **New cast:** dumbo octopus (free to leave), chambered nautilus (and the universe as a nautilus galaxy),
  pyrosomes (tubes of travelling light), a gulper eel (one more conversation), sea pigs mopping the seafloor
  (the cleaners), glass squid. Plainer sprites got painterly skins: shrimp, wrasse, sea star, clam, anemone,
  plants, fridge, bed, cottage, stools, door.
- **Ending:** the camera rises to the surface. The house stands on a rock above the waterline under a night
  sky (`surfaceAt()` and `uSurf` in the shader); the swarm's arrow points up to it, the swarm-house shrinks
  into the front door, the door shuts, the sign flips to closed, the windows go dark one by one, and the porch
  light is left on, mirrored in the water, while the town-whale dives into the deep.

## No narrator
There is no narrator or host character: the voice stays off-screen, and the sea itself answers each line
(currents carry things away, doors open on their own, lamps go out). The firefly-squid house is the bookend.

**Camera:** keyframed moves on the painted layers (`CAM` in `render/main.js`) over a wash that stays put, so
everything has parallax: push-ins on the whale, a pull-out at "The ocean is vast", a sway with the breath, a
slow roll through the universe, a push into the door at the end of the procession.

## Running state
- Jellyfish lamps: lit at the reef bar, out one by one at "this establishment is closing", and again in the
  bar at the end of the night.
- The door: far away at "Move toward the exit", swinging open at "By leaving", made of light in the
  universe, the procession's destination at "Go forth", sign flipped to *closed* at "Go home".

## Scenes (times from data/lyrics.json)
| section | time | scene |
|---|---|---|
| ARRIVAL | 0–43 | Deep water, a painted sunfish, a radiolarian disco ball; memory bubbles pop at "And now…"; firefly squid build a house at "go home." |
| MIGRATION | 40–68 | The humpback glides past carrying its town; whales with lanterns migrate; hermit crab gathers belongings; seahorses find each other; the coat swims in and the octopus puts it on |
| CLOSING | 64–84 | The ocean is vast (huge space, tiny distant whale); jellyfish lamps go out, anemones retract, the giant clam closes |
| RELEASE | 80–106 | A sea star lets go and drifts up; jellies untether; manta rays leave; a lanternfish school streams out after them |
| BREATH | 104–122 | A giant jelly breathes in and out with ripples; a path of plankton lights to a distant door |
| LINGER | 120–143 | The anglerfish tells its story in bubbles; a current carries the conversation away |
| HABITAT | 143–163 | Slow pan: bed, refrigerator, houseplants turning to look, a cottage with a lit window |
| CLEANERS | 162–186 | Shrimp sweep, a wrasse dusts, they dream of houses; the exit swings open |
| WHALE SOLO | 183–199 | Mother and calf; whale song as flowing ribbons with spiral buds |
| NEEDS | 197–220 | The drink slides away, a conversation doesn't start, the stool stack; the crab freezes |
| UNIVERSE | 217–244 | The sea becomes space: constellation whale, a door of light, a keyring of stars |
| FORTH | 241–260 | The procession: every creature swims into the light; "Be elsewhere" scatters into motes |
| CODA | 256–298 | "Seriously." the swarm becomes an arrow at the door; "Go home." it becomes the house and floats through the door; the sign flips to closed, the door shuts, the last lamp goes out, the town-whale dives with its lights going off, fade to dark |

## How to make it
- Lyric timing: ElevenLabs speech-to-text word timestamps (`data/words.json`), mapped onto `data/lyrics.txt`
  to make `data/lyrics.json` (for captions and chapters). The renderer reads `data/words.json` directly.
- `data/energy.json`: the song's smoothed loudness at 30 fps (only a gentle glow).
- Stills: `node tools/stills.js stills/<round> 1080 1920 8 50 108 ...` (Playwright + the preinstalled Chromium).
- Render: `tools/render.sh` (about 1.1 s a frame per worker with SwiftShader; 4 workers ≈ 45 min), writes
  `out/raw.mp4`, then `studio.sh finish`, `youtube`, `drive` as for the other videos.
- Font: Cormorant Garamond (OFL), in `render/fonts/`.

## Fourth pass: the town on the whale, and the guests who won't leave

`render/creatures4.js`. Direction from the user: more texture, more animation, more whimsy; a hermit crab with a house on its
shell, bunny nudibranchs, a nautilus; more creatures who want to stay or are confused about leaving; architecture on the
whales more detailed and mystical (after Kyler Martz's lighthouse whales, kept in our style); coral keys; more interiors
like the fridge and houseplants.

- **Storybook architecture** (`archHouse`, `lightTower`, `ropeBridge`, `lightString`, `bunting`, `windmill`, `barnacle`,
  `coralTree`): clapboard and pen hatching, scale-shingled roofs (gable, cone, mansard, onion, dome), arched windows lit warm
  with curtains and shutters, chimneys breathing bubbles, balconies with flower lights, a clock gable. Line widths go through
  `PX()` so the same house works on a whale, on a crab, or far away.
- **The whale's town** (`whaleTown`, rewritten): barnacle crust with cirri, a striped stone lighthouse (gallery, glass
  lantern room, verdigris dome, fish weathervane, sweeping beam, fish circling it), a village on stilts with a rope ladder down
  the flank, a crooked stack of three houses, an onion-domed chapel, a windmill, a coral terrace, kelp garden, rope bridges
  hung with lanterns, bunting, string lights and a balloon lantern.
- **The hermit crab's manor** (`hermitHouse`): a whelk shell with a turret, a two-storey house, a mansard attic with an
  anemone roof garden, a lighthouse on the spire, a spiral stair, string lights, and a bunny nudibranch on the balcony.
  On "Gather your belongings" the belongings arrive on its washing line.
- **Bunny nudibranchs** (`bunnyNudi`): fuzz, speckles, black-tipped twitching ears, a gill-tuft tail, teacups, party hats.
  They take tea on the parlour sofa, sleep on the bed, live on the hermit's balcony, and hop in the procession.
- **The guests who would rather stay**: a mirrored disco-ball jellyfish that stops spinning at "And now..."; a pufferfish in
  a party hat that puffs up at "nothing more for you here"; a cuttlefish whose skin spells *one more? / new chat? / stack
  chairs? / ...fine.*; a conga line of crabs in party hats that goes the wrong way and gets confused at "By leaving".
- **The parlour** (`parlour`, Linger 120–143): a sitting room inside a whale's ribcage, with damask wallpaper, rib rafters,
  wainscot, two windows where town-whales pass, a bookshelf (a book swims off like a fish), a jellyfish chandelier, a fireplace
  whose fire is tiny jellyfish, a nautilus mantel clock, candles, and a painting of a lighthouse whale. The anglerfish
  reads in the armchair by its own lure. At "Have them somewhere else" the guests are swept out and the fire dies down.
- **Coral keys** (`coralKeys`, `coralKey`): a braided brain-coral ring sprouting little coral trees and anemones, with fish
  swimming through it. The keys hang on chain links of different lengths, and their bows are brain coral, staghorn, sea fan,
  organ-pipe and mushroom coral. Their shafts are ridged coral bone with polyps that open and close, and their teeth are coral
  branches. On "would like to lock up" the brain-coral key swims down to the door.
- More texture: the nautilus has iridescence, ocelli and a jet of bubbles. The far neighbourhoods are storybook houses with a
  lighthouse, and a lighthouse now stands beside home in the ending.

## Teasers (9:16): `data/teaser-<name>.json`, `tools/teaser.sh`

Two promos that share no scene and no part of the song. Each cut list is the single source for both the
picture (`tools/teaser.js` replays the renderer at `vis + (teaser time - at)` with `CUT` set, showing only the
shot's own lyric lines and the title card) and the sound (`tools/teaser_audio.py`, the same song seconds with equal-power
crossfades). Shots dissolve over 0.4 s.

- **home**, the light left on: the dollhouse ("Your bed awaits you. / Your refrigerator misses you."), then the
  surface house on "Seriously." and "Go home.", with the title over the final swell.
- **deep**, the vast strange sea: the town-whale on "Like the majestic humpback whale, / it is time to begin your
  migration.", the dressed octopus, clam and anemones on "The ocean is vast.", then the nautilus galaxy and the
  door on "Trust the universe.", with the title.

Pass-4 teasers (the pass-3 pair is kept in `out/pass3-teasers/`):

- **stay**, the guests who would rather not leave: the parlour with the bunny nudibranchs on the sofa and the angler
  reading ("one more story to tell"), the cuttlefish writing "new chat?" on its skin, the pufferfish puffing at
  "There is nothing more for you here", then the parlour swept clear on "Have them somewhere else." with the title.
- **manor**, the architecture: the hermit crab carrying its manor and lighthouse on "Gather your belongings.", the
  town-whale with its lighthouse in the instrumental swell, then the coral keys on "The universe has keys and would
  like to lock up." with the title as the brain-coral key flies to the door.

The 15 s cuts felt rushed on YouTube, so the posted Shorts are 30 s re-cuts of the same two ideas, with longer
shots and no fade-in (the first frame is the Short's preview): **stay-30** (36 s: parlour, pufferfish, the cuttlefish
and the chairs, back to the parlour for the title) and **manor-30** (28.6 s: manor, whale town, coral keys).

Render: `tools/teaser.sh home stills 1 6.9 14` to look, then `tools/teaser.sh home 4`, then
`EDIT=teaser-home studio/studio.sh finish 2026-party-is-over-watercolor`. Method: the `teaser` skill.

## YouTube (published)
Video https://youtu.be/0TFYjPPDaPI, public, with Shorts stay-30 and manor-30 linking to it (`video.json` `youtube`).
- **Outro** (`render/outro.js`, `tools/outro.sh`): 15 s after the last fade, made after the first upload because the
  end screen covered "go home." and the lighthouse. The house on its rock, dark now, the lighthouse sweeping, the
  title in the night sky, open water below for the end-screen boxes; a quiet sea under it. The master is 5:13. The
  first draft without it (RJ4ZCAqSUgk, in `youtube.replaced_drafts`) is to be deleted once the API quota allows,
  as the user asked; `out/*-HQ.mp4.no-outro.mp4` is its file and can go too.
- **Thumbnail** (`render/hero.js`, `tools/hero.js`): composed key art, rendered crisp (`window.CRISP`).
- **Channel** (`render/brand.js`, `tools/brand.js`): banner `channel-banner.jpg`; profile picture
  `channel-avatar.png` (the hermit's manor, the user's pick); subscribe button `subscribe-button.png`.
- The Drive archive still holds the pass-4 master without the outro.

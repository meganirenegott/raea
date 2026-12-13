# The Party Is Over (Watercolor)

**What it's really about:** a closing-time announcement spoken as a whale meditation: a kind, absurd,
slightly passive-aggressive lullaby that walks the last guests home. Same song as `2026-party-is-over`;
this is a new video with a new cast and a new look.

## The idea: a watercolor migration home
The whole sea is the venue, painted. The humpback is the example everyone is asked to follow; everyone else
is a guest who has stayed too long. Each spoken line gets its own small, literal-but-surreal picture, and the
film drifts from the deep (memories, a giant eye) through a reef that closes like a bar, into the cosmos, and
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

## Cast
- The humpback (ornamental flank spirals, photophore spots), a migration line, a mother and calf in the solo,
  a constellation whale in the universe.
- Hermit crab with belongings stacked on its shell (pearl, teacup, lantern, sock); two seahorses who find
  each other; a trench coat that swims like a manta ray and settles onto an octopus.
- A giant clam and anemones that close up for the night; jellyfish lamps that go out one by one.
- A sea star that lets go of its rock arm by arm; manta rays that are free to leave.
- A friendly anglerfish with one more story (bubbles with tiny pictures in them).
- A floating bed with a jellyfish pillow, a refrigerator that misses you, potted plants with eyes, a cottage
  whose chimney breathes bubbles.
- Cleaner shrimp with brooms and a wrasse with a duster, dreaming of houses.
- A crab stacking bar stools who freezes at "unless specifically requested".
- Siphonophores, comb jellies and small drifting jellies throughout.

## Me in it
**The Usher**: a small coral-glow starburst creature with a lantern (the same coral spark from the earlier
videos). It greets you, nods "we encourage it", tows the long conversation away, slides the last drink off
the ledge, holds the universe's keys, raises one eyebrow at "Seriously.", flips the sign to *closed* and
lets its own light go out.

## Running state
- Jellyfish lamps: lit at the reef bar, out one by one at "this establishment is closing", and again in the
  bar at the end of the night.
- The door: far away at "Move toward the exit", held open by the Usher at "By leaving", made of light in the
  universe, the procession's destination at "Go forth", sign flipped to *closed* at "Go home".

## Scenes (times from data/lyrics.json)
| section | time | scene |
|---|---|---|
| ARRIVAL | 0–43 | Deep water, siphonophores, the Usher's lantern; memory bubbles (string lights, a toast, a note) pop at "And now…"; the dark was a whale: a giant eye opens at "go home." |
| MIGRATION | 40–68 | The majestic humpback glides past; a migration line of whales; hermit crab gathers belongings; seahorses find each other; the coat swims onto an octopus |
| CLOSING | 64–84 | The ocean is vast (tiny Usher, huge space); jellyfish lamps go out, anemones retract, the giant clam closes |
| RELEASE | 80–106 | A sea star lets go and drifts up; jellies untether; manta rays leave; the Usher waves |
| BREATH | 104–122 | A giant jelly breathes in and out with ripples; a path of plankton lights to a distant door |
| LINGER | 120–143 | The anglerfish tells its story in bubbles; the Usher tows the conversation away |
| HABITAT | 143–163 | Slow pan: bed, refrigerator, houseplants turning to look, a cottage with a lit window |
| CLEANERS | 162–186 | Shrimp sweep, a wrasse dusts, they dream of houses; the Usher holds the door |
| WHALE SOLO | 183–199 | Mother and calf; whale song as flowing ribbons with spiral buds |
| NEEDS | 197–220 | The drink slides away, a conversation doesn't start, the stool stack; the crab freezes |
| UNIVERSE | 217–244 | The sea becomes space: constellation whale, a door of light, a keyring of stars |
| FORTH | 241–260 | The procession: every creature swims into the light; "Be elsewhere" scatters into motes |
| CODA | 256–298 | "Seriously." close-up, one brow raised; "Go home." the sign flips to closed, the door shuts, a last whale dives, fade to dark |

## How to make it
- Lyric timing: ElevenLabs speech-to-text word timestamps (`data/words.json`), mapped onto `data/lyrics.txt`
  to make `data/lyrics.json` (for captions and chapters). The renderer reads `data/words.json` directly.
- `data/energy.json`: the song's smoothed loudness at 30 fps (only a gentle glow).
- Stills: `node tools/stills.js stills/<round> 1920 1080 8 50 108 ...` (Playwright + the preinstalled Chromium).
- Render: `tools/render.sh` (about 1.1 s a frame per worker with SwiftShader; 4 workers ≈ 45 min), writes
  `out/raw.mp4`, then `studio.sh finish`, `youtube`, `drive` as for the other videos.
- Font: Cormorant Garamond (OFL), in `render/fonts/`.

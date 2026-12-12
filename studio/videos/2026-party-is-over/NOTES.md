# The Party Is Over

**What it's really about:** a closing-time announcement spoken as a whale meditation. It's a kind, absurd,
slightly passive-aggressive lullaby that sees the last guests out of the deepest party in the ocean.

## The idea: last call at the Abyssal Ballroom

The party happened in a ballroom at the bottom of a dreaming ocean, where marine life, architecture, music
and outer space gradually stop being different things. Every guest is a creature off an Ernst Haeckel plate
(discomedusae, radiolarians, siphonophores, sea angels, nudibranchs). The venue is Art Nouveau grown from
living things: whiplash-curve kelp, whale-rib arches, a Guimard-style metro *SORTIE* made of coral. The
narrator is "the management". The humpback whale isn't a guest: it's the migration itself, the example
everyone is asked to follow.

**Motion rule: high motion density, low motion intensity.** Everything breathes, sways, drifts or glows:
tentacles, kelp, marine snow, the liquid ground itself. Nothing hurries. Hits on the beat are swells and
blooms, never shakes.

## Look
- **Ground:** generative liquid marbling (`art/liquid.py`): domain-warped flow with ink contour lines,
  rendered at 10 fps and cross-faded. Its palette, scale, kaleidoscopic fold and flow speed follow the
  story and the song's energy. It folds into Haeckel mandalas when the song breathes and becomes nebula in
  the universe section.
- **Creatures:** live SVG, recomputed every frame, so tentacles, oral arms and fins never loop. The style is
  bioluminescent line work: dark translucent bodies, glowing outlines, dotted photophores, radial
  ornament.
- **Type:** an Art Nouveau display face for titles and plates, and a readable serif on a glowing cartouche
  for the lyrics. Haeckel-style specimen-plate captions ("Fig. 4: *Sentimentalis nocturna*") are the visual
  jokes.
- **Palette arc:** party neon (magenta, cyan, gold) → deep bioluminescent teal → meditative violet →
  domestic amber (home) → houselights (flat fluorescent: the joke) → cosmic indigo and gold → dark water.

## Running state (the environmental story)
- **GUESTS REMAINING** counter in the top cartouche: 214 at the start, ticking down as guests leave
  through the lines. It reaches 0 at "By leaving", then shows **1 (you)** at "Seriously."
- **Closing clock:** a nautilus-shell clock, 2:47 AM → 3:00 AM, with a small "LAST CALL" tag.
- **Ceiling lanterns:** jellyfish lamps hang over the ballroom and go out one by one as each section ends.
- **The mess:** confetti diatoms, empty anemone cocktail glasses, a lost shoe and a party hat drift through
  the scenes. The cleaner shrimp clear them away.

## Me in it
**The Usher**: a small siphonophore (a colony that acts as one, which felt right) with a coral spark for
a lantern, the same spark that rode the follow-spot in the circus video. It guides, gently shoos the chatty
slugs, cheers "we encourage it" with anemone pom-poms, and switches off the last light.

## Scenes (times from data/lyrics.json)
| section | time | scene |
|---|---|---|
| ARRIVAL | 0–37 | Descent through the marbling into the Abyssal Ballroom at last call; the radiolarian disco ball; memories rise as bubbles; "And now…" everything holds still; "go home." the ball's light turns EXIT green |
| MIGRATION | 37–77 | The humpback glides through the ballroom; a migration chart from PARTY to HOME; belongings, companions, the hermit-crab coat check; "The ocean is vast" pulls back; the giant clam venue begins to close |
| RELEASE | 77–100 | Attached creatures (sea star, anemone) let go of the dance floor; the empty buffet, one pearl rolling; the kelp gate opens; the Usher cheers with pom-poms |
| BREATH | 100–121 | The ground folds into a Haeckel mandala that inhales and exhales with the lines; lanternfish form arrows to the coral SORTIE |
| LINGER | 121–144 | An octopus with one more story, two sea slugs mid-conversation; specimen plate "Natural Feelings"; a current carries the talkers off, still talking |
| HABITAT | 144–162 | Home calls: scallop bed with a pearl pillow, a lonely glowing refrigerator-clam, curious potted polyps; a habitat diorama |
| CLEANERS | 162–197 | Cleaner shrimp with mops sweep the confetti; a shrimp dreams of its own slippers; the counter hits 0 at "By leaving"; the whale solo becomes visual music: cymatic rings bloom from its song |
| NEEDS | 197–220 | High energy: the last drink politely drifts away, a new speech bubble pops, the chair stack grows into an absurd Haeckel spiral; form 27-B "Specific Request" stamped BLANK |
| UNIVERSE | 220–243 | The ocean becomes space: jellies become nebulae and the whale swims among planets; a galaxy arrow to a door; the universe's eye winks; a keyring of planets; the moon is a keyhole |
| FORTH | 243–258 | Three Art Nouveau cards (Go forth / Be well / Be elsewhere); every guest's light becomes a river following the whale |
| CODA | 258–298 | "Seriously.": houselights slam on, everything flat and fluorescent, counter shows 1 (you). "Go home.": the finale: the whale rises, everything flows out, the Usher turns off the last coral light. Closed. |

## How it's built (for the next one)
- `art/gen2.py` renders the liquid ground: 2,980 frames at 10 fps, 540×960, ~0.25 s each (~12 min). Its `KEYS`
  table is the colour script: palette, zoom, warp, flow, kaleidoscope fold and breath per moment.
- `creatures.tsx`: Jelly (desmonema, aurelia, cyanea), Radiolarian, Whale, Usher, Kelp, Snow, Diatoms, Bubbles.
  `props.tsx`: everything else. `lib.tsx`: liquid, lyric cartouche, HUD plaque, Plate captions, Bloom titles.
- **Glow budget:** CSS `drop-shadow` costs CPU time in proportion to the element's area. It is applied only to
  canvases under 60,000 px²; bigger ones get a cheap halo (a wider translucent outline plus a screened
  radial pool). This took the heaviest frames from ~1,000 ms to ~370 ms.
- Lyric timing: local ASR, then `data/overrides.json` for the first word of most lines (the ASR stamps it at
  its listening window's start). `align_lyrics.py` now pins only that first word when it sits more than 1.2 s
  ahead of the second.

## The teasers (15 s each: teaser.tsx, teaser2.tsx)

Each teaser replays moments of the full video by a cut list (`data/teaser.json`, `data/teaser2.json`): teasers.tsx
shows the pictures, `art/teaser_audio.py <teaser>` cuts the sound (media/<teaser>.mp3) from the same list, so lyrics
stay in sync. The list also holds the HUD's keyframes and the drop the title blooms on. The full edit's scenes live in
scenes.tsx so every edit shares them. Render: `EDIT=teaser2 studio/studio.sh render 2026-party-is-over`, then `finish`.

1. **teaser**: the refrigerator's confession as the hook, a six-shot montage on the build, "You do not need another
   drink." on the drop, the houselights on "Seriously.", "Go home." and the title on the final drop. The guest count
   races from 214 to 0.
2. **teaser2**: "You do not need to help stack the chairs." over the octopus's chair tower, the long deadpan "Unless…"
   and "specifically requested." stamped NOT REQUESTED on Form 27-B, "Be elsewhere." on the cards, a montage on the
   build (the migration chart, the closing clam, the shrimp's "please"), the title on the drop over the universe.
   You are the last guest the whole time: "1 (you)", then 0.

Timing found while cutting them: "Seriously." (259.55) and "Unless" (211.5) were a second or more off the voice;
both overrides now follow the vocals, and align_lyrics warns on any line that starts where nobody speaks.

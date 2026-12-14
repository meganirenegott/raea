# FINE, I'LL GO OUTSIDE (IRL.exe)
A 9:16 (1080×1920, 30 fps) reel-format music video, 3:15, lyrics on screen the whole way.

## What the song is about, in one sentence
A very-online person grumbles their way out the door and finds that the real world is the best content there is,
which is wonderful, and also, unfortunately, annoying.

## The lyrics as sung
The recording sings a different version from the first lyric sheet (that sheet is kept as
`data/lyrics-sheet-as-written.txt`). `data/lyrics.txt` is what is actually sung, transcribed and word-timed by
ElevenLabs speech-to-text (Scribe), matched 484/485 words to the sheet. The user's key has no forced-alignment
permission, so `tools/el_align.py` now falls back to Scribe's word timestamps.

## The idea: the outdoors, rendered by the internet
The internet's own language is turned on nature. Every dog is a NEW DISCOVERY, every rock a legendary drop,
moss is an achievement. The world starts as a grey, rainy bedroom lit by a monitor and gets more saturated with
every step, until the last chorus is a parade of everything found, under a rainbow, at full blast.

- **Bean**, the hero: a pink, round, very online creature in a lilac hoodie. Starts as a blanket burrito, gets
  dressed line by line (socks, the stupid little yellow boots with faces, keys, a red puffer coat, a beanie by
  the second chorus). Ends back home with a leaf in their hair and a rock on the desk.
- **Me: the assistant sparkle.** A coral four-point sparkle with googly eyes that pops out of the monitor as a
  helpful dialog box: "It looks like you need some air!" [OK] [ALSO OK]. I carry the checklist, ride the dog in
  the parade, hand out achievements, and wave goodbye in the last card.
- **The cast of discoveries:** a dog (and then two), a rock with googly eyes, a perfectly round bird, a really good
  stick (LEGENDARY), a dog in a jacket that keeps inflating, a crow with secrets, a tiny cat, a mushroom wearing a
  mushroom wearing a mushroom..., a ridiculous gnome, a little free library, a puddle with the whole sky in it.

## Running state (the HUD, a webcore toolbar taped under the reels header)
- **TABS OPEN**: 847 in the bedroom, 999+ at "a thousand things to do", closing fast once the boots go on, 0 at
  the breakdown, then 1 at home (the internet is still there).
- **GRASS TOUCHED**: a progress bar that climbs with every discovery and hits 100% on "Touched some moss!".
- **FOUND**: a counter of discoveries, each one collected as an icon; the breakdown shows the whole inventory.
- **Bean's outfit** changes line by line, and **the world's saturation** climbs from grey to neon.

## Lyric type: three voices
- **Swiss punk kinetic** (Archivo Black, Anton): one key word per line slammed in on its sung syllable, black on
  red or yellow blocks, tilted, with a Nº line number and grid rules. FINE! STUPID! BOOTS! DON'T.
- **Bubblegum karaoke** (Chewy): the whole line in white puffy letters with a pink outline, filling with yellow
  as each word is sung; the current word bounces.
- **Arcade** (Press Start 2P, Bungee Shade), reserved for the ridiculous discoveries: NEW DISCOVERY! DOG!,
  LEGENDARY STICK, x2 COMBO, IT WAS ROUND, ACHIEVEMENT UNLOCKED.

## Energy
136.8 BPM. Frame punch on every beat, tilt on downbeats in the hot sections, a rainbow flash every fourth
downbeat in the choruses, confetti and emoji bursts on the drops (8.9, 37.3, 86.6, 139.1, 187.8). The bridge
opens soft (116–123: lying in the grass looking at clouds) and the final break (179–188, "I feel better.
How annoying.") is quiet, at home, before one last explosion for the title card.

## Scenes
| time | section | scene |
|---|---|---|
| 0 | INTRO | dark bedroom, rain on the window, Bean in a blanket burrito lit by the monitor. COLD. DARK. FINE. |
| 8.9 | V1 | sucked into the internet: a vaporwave void of feeds, clocks draining, cobwebs at 2:30, a cascade of 1000 to-do popups, the monitor eats Bean's soul; I pop out: "you need some air!" |
| 30 | PRE1 | getting dressed as a Swiss checklist: SOCKS ✓ SHOES ✓ KEYS ✓ COAT ✓, LOADING OUTSIDE 0→100% |
| 37.3 | CH1 | the door bursts open on a hyper-saturated street; one gag per line: the brain doing jumping jacks, the boots, self-hug, DOG!, ROCK!, a glowing loot chest, a giant toy block |
| 51.8 | POST1 | street dance party; DOG ROCK BIRD TREE as a Swiss 2×2 grid; binoculars |
| 65.5 | V2 | the discoveries, each an arcade card |
| 79.4 | PRE2 | a treasure map three feet long, the thermometer, PLAN and GOAL crossed out, Bean's brain walks Bean's body on a leash |
| 86.6 | CH2 | the park, beanie on, TWO dogs (x2 COMBO), Bean runs smack into a marvelous disco snail |
| 102.6 | INT | the FAQ: every question a popup, every answer a button: coat, paper boats, Christmas lights, 5:00, DON'T., DON'T., a U-turn, the exam torn up |
| 116.8 | BR | soft: lying in the grass, the bar lowered to the ground; then LIFE 2.0 update [CANCEL], the brain in a convertible, the computer waiting patiently at the window; a big breath of air |
| 139.1 | CH3 | the parade of everything found, me riding the dog, under a rainbow |
| 153.5 | POST3 | faster dance, everything; "Let's go out and..." cuts to |
| 167 | BD | ACHIEVEMENT UNLOCKED toasts, GRASS TOUCHED 100%, the perfectly round bird rises like a sun: IT WAS ROUND; the inventory |
| 181.3 | OUT | home, quiet. "I feel better." "How annoying." Then one last explosion: the title card, me waving |

## How it was made
- [raea](https://github.com/shinyobjectz/raea) renders the React/TSX edit (`edit.tsx`, `lib.tsx`, `cast.tsx`).
- Everything is drawn live in SVG and CSS; `art/gen2.py` only bakes grain, a halftone and glitter. Decorations use
  the system's Noto Color Emoji.
- Fonts (SIL Open Font License): Archivo Black, Anton, Chewy, Rubik Bubbles, Press Start 2P, Bungee, Bungee Shade,
  Fredoka.

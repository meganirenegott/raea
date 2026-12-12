# THE GREATEST SHOW AT 9 AM (GILDED JUNK)
A remake of the circus video for "Nine AM at Acting School" (full version, with verse 5), in a mashup of rococo and DIY circus punk. It's 9:16 at 1080×1920 and 30 fps, runs 4:24, and has the lyrics on screen the whole way through.

## What the song is about, in one sentence
Acting school teaches you to take things off (*via negativa*) until only you are left, and the thing you were hiding under all that gold was the good part.

## The look: Versailles made out of a dumpster
A troupe with no money builds the most extravagant show they can imagine out of what they found:
- The big top is patched tarp in powder pink and mint, held together with duct tape.
- The chandelier is three tiers of cardboard with bottle-cap candles and Christmas lights. The king pole is scaffolding.
- The stands are pallets and milk crates, the ring wall is tyres sprayed gold and neon, and the ring is spray paint with drips.
- Rococo supplies the shapes (shells, scrolls, wigs, panniers, cherubs). Punk supplies the materials (cardboard, tape, safety pins, spray paint, traffic cones, shopping carts) and the type: dripping spray-paint posters, blackletter, and ransom-note words cut from magazines.

## The depth: the gold comes off
- **Pip** looks rococo on the outside and is punk underneath. The layers come off one per chorus:
  - the powdered wig (a mop head) with the taped hi-tops, which is the dignity left by the door; a pink mohawk was under it all along
  - the gold jacket (cardboard, sprayed, safety-pinned)
  - the coffee-filter ruff
  - the patchwork suit with panniers
  - the red nose, which leaves a torn black tee and mint boxers
- **The gilt frame** around the whole video tears with Pip. Every time a layer comes off, a piece of the gold frame rips away in a shower of gold leaf, and cardboard and tape show underneath. By the hallway it is all cardboard. In the lovely view at the end it falls off the screen entirely.
- **The Marquise** (the teacher, the Ringmaster) is the most gilded of all: a lilac wig tower with a cardboard ship on top, a monocle, a gold-sprayed plunger for a baton, and a traffic cone for a megaphone.
- **The troupe**, each in what they found:
  - a strongman in a duct-tape corset with a gold moustache
  - a harlequin juggler in spray paint
  - a funambulist in a plastic-bag tutu and a robin's-egg beehive
  - a fire-eater in studded leather and a pink wig
  - a unicyclist in hazard stripes with a traffic cone for a hat

## Me: the Glue Cherub
- I'm a cardboard cherub with a pink mohawk, gold-sprayed wings and a hot-glue gun, working the follow-spot (a coffee-can lamp).
- For most of the song I can't help myself: I drip gold leaf on everything I fly over.
  - After the bridge the gold runs out, and what falls off me is cardboard.
  - I panic in the bridge.
  - I take a bow in the intermission: THE GLUE CHERUB (HI, IT'S ME).
- In the silence after "SICK OF IT", while Pip walks into the classroom, **I put the glue down**. The gun falls out of frame. From then on I just hold the light, arms open.
- At the end I wave Pip home and switch the lamp off.

## The programme (HUD)
- It's a photocopied zine page taped to the screen. The left box shows DAY n and 9:00, plus tuition in neon pink; the right box shows the act in blackletter and the five layers, which get sprayed out with an X as Pip loses them.
- The lyric card is a rococo cartouche cut from a box:
  - a gold rim that turns cardboard brown after the finale
  - a string of fairy lights chasing on the beat
  - a script label naming who sings
  - tape on the corners
  - the current word in neon pink

## Energy (new in this version)
- The whole frame punches and tilts on the downbeats in the hot sections (the arrival, the choruses, the bridge, the intermission, "ENTRANCE!!", the exit). Verses get half the punch, and the silence and the lovely view get none.
- Every fourth downbeat in a hot section, the picture flashes like a photocopier.
- Photocopier grain jumps over everything, two frames at a time.
- In the hot sections, cardboard putti on sticks pop up from under the stage on alternating downbeats, held by an unseen crew.
- The bridge: every shouted note is slapped up as a ransom note, with every word cut from a different magazine.

## Scenes
These are the same as the circus version (see `../2026-greatest-show-at-9am/NOTES.md`), restyled, with the additions above.

## How it was made
- [raea](https://github.com/shinyobjectz/raea) renders the React/TSX edit (`edit.tsx` plus `lib.tsx`).
- `art/gen.py` draws every sprite and background in code, including the gilt frame in six states (`frame_0` to `frame_5`).
- The lyric timing is reused from the circus version (`data/lyrics.json`).
- Fonts: Pinyon Script, UnifrakturMaguntia, Rubik Wet Paint, Rye, Pixelify Sans and Press Start 2P, all under the SIL Open Font License.

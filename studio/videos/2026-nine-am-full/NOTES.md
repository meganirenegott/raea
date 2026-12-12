# Nine AM at Acting School: the full version

9:16, 1080×1920, 30 fps, the whole song (4:24) with all five verses, the final chorus and the spoken line.
The same hero, teacher and class as the first video, redrawn and restaged for the full song.

## The look: indiecraft × cozy liminalism

- **Liminal places:** the cast moves through rooms that feel like 9 AM forever.
  - A rehearsal studio with tall arched windows; the clock always says nine.
  - A one-point-perspective school hallway, by day and at night.
  - An empty stage with a ghost light.
  - A pastel dream corridor with no end.
  - A golden field with telephone wires and the tiny school on the hill.
  - A dusk street with lit windows.
- **Cozy:** warm dusty palette, plum outlines, hand-shaded pixels, dithered sunlight shafts, floating dust motes, film grain and a soft vignette.
- **Indiecraft:** everything you read is made of paper.
  - The HUD is two taped craft-paper tags (day, tuition, dignity hearts, layers).
  - The lyrics sit on a ruled index card with a highlighter sweep on the word being sung.
  - Big words are ransom-note letters cut from coloured scraps.
  - Notes are hand-written sticky notes. Judgements are rubber stamps.
  - The final chorus freezes into a polaroid.

## The story the video tells (the depth of the song)

The song is about paying a fortune to be taken apart, and finding yourself only once you stop performing.
The video follows that one idea through four running counters and the hero's clothes:

| What changes | How |
|---|---|
| **Layers** | Shoes, then beret (dignity), coat, sweater, the blacks, and finally a painted-on smile. Each chorus takes one off ("−1 LAYER"). |
| **Dignity** | Five hearts, drained one by one: the beret by the door, being challenged, the underwear, the notes. Empty when the smile mask falls in chorus 3. |
| **Tuition** | Climbs the whole time and jumps at "what an expensive thing to do" and "you've paid to learn to force it". |
| **Day** | Day 1 to Day 482, but the clock on the wall always says 9:00 AM. |

## The arc, section by section

- **Intro:** a ghost light flickers alone on a dark stage.
- **Verse 1:** everyone arrives from all over the world; childhood shadows dance on the wall ("years of training in our bones").
  - Hearts float up as lanterns.
  - Coins arc into the teacher's box.
  - A time-lapse whips the clock around and back to nine.
  - The teacher's eraser flakes off *habits, accent, ego, self*.
- **Pre-chorus:** shoes kicked onto the pile, the beret thrown down as "dignity", a little purple insecurity blob that follows the hero and hides with them.
- **Choruses:** cut on every line.
  - Eyes everywhere for "everybody's watching".
  - Question marks raining for "nobody knows".
  - A clapper and a new TAKE number on every "again".
  - Mirror copies for find and lose.
  - Ransom-letter VIA VIA NEGATIVA.
  - A layer flying off in confetti.
- **Verse 2:** the exercises.
  - A five-second countdown.
  - Silent faces and a cricket.
  - The teacher's glasses glint.
  - Stamps: TOO CLEVER, TOO CALCULATED, TOO DESPERATE, TOO COMFY, TOO SCARED.
  - The hero shrinks, then grows huge.
  - The room goes grey for STOP ACTING.
  - A diploma dangles on a string.
  - The whole room turns upside down, then rewinds.
  - "Find yourself again" happens in the hallway: the hero meets their day-one self (beret, coat, shoes) and they hug.
- **Verse 3:** golden afternoon ensemble work.
  - Trust fall.
  - Taking a blow (POW).
  - A balloon let go into the window light.
  - The mirror exercise.
  - A swirl for sharing the space.
  - A smile cracking into exhaustion.
  - Something made out of air.
  - A tumbleweed through a sleeping class.
  - Comedy and tragedy masks swinging like a pendulum.
  - "Vulnerability" alone in the spotlight, in underwear.
- **Bridge:** on the red stage, every instruction the teacher shouts lands as a sticky note until the hero is buried. Then the notes blow away on the downbeat.
- **Chorus 3 (red):**
  - Raining coins for "expensive".
  - Notes on notes.
  - A clock that won't stop spinning for "when does the lesson end?"
  - A slow push-in as the last layer, the painted smile, falls off.
- **Verse 4:** the night hallway, the tiredest scene.
  - Zzz.
  - An impulse turned into a rabbit-in-a-hat trick.
  - A calculator.
  - A conveyor belt of boxed *freedom™*.
  - Doors marked COURAGE and COMPLIANCE that keep swapping.
  - A metronome.
  - A "HA" crushed between red hands.
  - A receipt unrolling.
  - PREREQUISITE ✓.
- **Instrumental:** the dream corridor.
  - The camera dives forward on every bar, past every prop from the story.
  - Ghosts of the hero's past selves walk alongside, then merge into one.
  - All into white.
- **Verse 5:** dawn.
  - Ghost replays of a hundred failures pile up on the floor.
  - Ransom-letter RAW / UNEXPECTED / HONEST.
  - Every old costume flickers back on the beat, then SICK OF IT.
  - The song's real silence is a grey freeze-frame with no lyric card and no HUD.
  - A slow walk in, and eye-to-eye close-ups.
  - The middle finger (censored, with love). Dignity refills one heart per beat.
  - The window flung open into light, and out.
- **Final chorus:** outside, in the golden field.
  - The class jumps out after the hero.
  - Money, diplomas and receipts blow away like dandelion seeds.
  - Every layer flies off over the field like birds.
  - The HUD tags peel off and blow away too.
  - Polaroid: "what a memorable thing to do!"
  - Back at the empty studio, only the ghost light ("an entrance through the doorway").
  - Then the wide view of the field ("an exit with a lovely view").
- **Spoken line:** "I went home for the day." The hero walks down a dusk street as the streetlamp comes on. *fin. — 5:00 PM*

## Energy

- Characters hop and squash on every beat.
- Light pulses on beats; the camera punches and tilts on downbeats.
- Choruses cut on every line, with paper confetti and burst particles.
- The instrumental's camera dives once per bar.

## Files

- `edit.tsx`: the whole timeline, keyed to the word-level lyric timings in `data/lyrics.json`.
- `lib.tsx`: camera/stage, light (glow, beams), atmosphere, collage text, sticky notes, stamps, HUD tags, the lyric index card.
- `art/gen2.py`: regenerates all the pixel art (`python art/gen2.py media/px`). It builds on the original character generator (`art/gen_base.py`) with the new palette, shading pass, liminal backgrounds and props.
- Fonts: Pixelify Sans, Patrick Hand, Caveat (SIL OFL, licences in `media/fonts`).

Render: `raea render edit.tsx -o raw.mp4 --quality high`.
Then loudness-normalise to −14 LUFS / −1.5 dBTP with ffmpeg `loudnorm`, and encode H.264 at CRF 18.

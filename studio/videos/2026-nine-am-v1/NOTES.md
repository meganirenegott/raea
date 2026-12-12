# Nine AM at Acting School: pixel music video

9:16, 1080×1920, 30 fps. The whole song (3:11) plus a 10-second silent ending, 3:22 in all.

## The idea

The video plays acting school like a video game. A HUD at the top tracks the cost of the experience:

- **DAY**: 1, 34, 88, 150… up to 481, and the clock always says **9:00 AM**. It is always nine in the morning at acting school.
- **TUITION**: keeps ticking up the whole time.
- **DIGNITY**: hearts that drop one at a time.
- **LAYERS**: five pips. The song's "via negativa" is staged literally: every chorus, one layer of the student comes off.
  - Beret (left with the shoes as "dignity")
  - Coat and scarf
  - Sweater
  - Rehearsal blacks
  - Finally, the painted-on smile

The lyrics sit in an RPG dialogue box with a speaker tab: THE CLASS, THE RULES, EVERYONE, YOU, THE TEACHER. Words type on as they're sung, and the current word is lit, karaoke style.

## Storyboard

| Time | Section | What you see |
|---|---|---|
| 0:00 | Title / V1 | Title screen over the school. Students arrive from everywhere with suitcases, planes overhead, hearts of hope. |
| 0:08 | "small fortune" | The student flings coins into the door and tuition rockets to $48,000. "Individual" puts them in a spotlight while everyone else fades. |
| 0:12 | "removing the residual" | The teacher takes a giant eraser to them. HABITS, ACCENT, EGO, TICS and SELF flake off. |
| 0:18 | "challenged / great / fearless" | Hero poses with bursts. "Couldn't show up late": snap zoom to the clock, everyone runs. |
| 0:23 | Pre-chorus | Shoes onto the pile under NO SHOES. The beret goes down beside them, labelled DIGNITY. A little purple "insecurity" creature appears and keeps popping out from behind their back. |
| 0:33 | Chorus 1 | NINE AM! The class dances. Eyes over every head on "Everybody's watching you". Everyone shrugs on "Nobody knows". "Again" restarts the scene: TAKE 2, 3, 4, 5. VIA NEGATIVA. The coat flies off: −1 LAYER. |
| 0:50 | V2 | A five-second stopwatch. A row of silent faces with a cricket. An extreme close-up of the teacher's glasses glinting. Red rubber stamps: TOO CLEVER, TOO DESPERATE, TOO COMFY, TOO SAD, BIGGER, SMALLER, STOP ACTING. They shrink, grow, chase a diploma on a string, and go upside down for "the very opposite". |
| 1:16 | "outside the classroom door" | In the hallway they meet their day-one self (beret, coat, shoes) and they hug. |
| 1:20 | Chorus 2 | Same game, daylight palette. The sweater comes off. |
| 1:37 | V3 | Trust fall, a stage slap (POW), a balloon offered and let go, mirror partners, a close-up of a smile going tired and sweaty, a pantomimed box that becomes real, a tumbleweed through the silence while the class sleeps, comedy and tragedy masks swinging like a pendulum. "Underwear": the blacks fly off under a spotlight. |
| 2:07 | Bridge | A black stage. Every shouted note slaps onto the screen as a sticky note until they bury the student. |
| 2:22 | Chorus 3 | Red. A wall of eyes, $$$, TAKE 6, 7, 8, 9. The clock spins wildly and stays at nine. "Is there anything left to take off?": a slow push-in as the painted smile drops off. LAYERS 0, DIGNITY 0. |
| 2:37 | V4 | The hallway at night. Z's that don't help, a spark that becomes a rabbit trick, a calculator, a FREEDOM™ factory, two identical doors marked COURAGE and COMPLIANCE that keep swapping, a metronome, "shhh". A "HA" squeezed by two hands until it pops. A receipt that keeps printing, then a PREREQUISITE ✓ stamp. |
| 3:11 | Silent ending | Your Verse 5 lines play as dialogue with no music: they walk into class, raise a (pixel-censored) middle finger, open the window and climb out. Dignity refills to five hearts. Ending card: "I went home for the day." |

## Feedback on the song

1. **The recording stops before the punchline.** The audio ends on "…as a prerequisite of the course" (about 3:09). The Instrumental, Verse 5 (the entrance and the window), the euphoric final chorus and the deadpan "I went home for the day" aren't in this track. That ending is the best thing in the lyric, so the video stages it silently after the music stops. It works as a deadpan beat, but if you can generate or record a longer take that includes Verse 5 and the final chorus, the video should cut to that instead. It's the payoff the whole song builds to.
2. **The arc is really strong.** It runs from bright, through frantic, to exhausted, which suits a "layers coming off" structure. The video leans into the colour change: warm morning, then day, then afternoon, then red, then night blue, then dawn for the escape.
3. **The bridge is the most visual moment.** Contradictory notes fired at the student ("More commitment! Less intention!") are exactly what drama-school people will recognise. Giving it the most chaos pays off.
4. **Small lyric note:** "You try to make it big / …while performing for your degree" is the one line where the rhyme slips (big / degree). Something like "…while performing for a gig" would land harder, if you ever revise.
5. **Why it lands with theatre people:** the shoes-off ritual, the circle of watching eyes, "Again!", via negativa, getting notes on notes, crying in the hallway. These are insider details, and the pixel-game framing keeps them playful rather than bitter until the last verse earns the bitterness.

## How it was made

- The pixel art is generated by `art/gen.py` (Python/PIL) at 180×320 and enlarged 6× in raea with nearest-neighbour scaling.
  - Characters come from a parametric sprite builder (poses × outfit layers × faces).
- The animation, camera, HUD and lyrics are in `edit.tsx` and `lib.tsx`, rendered with raea 0.1.17 on CPU (Mesa llvmpipe).
- Lyric timing:
  - The vocals were separated with Spleeter.
  - Word timestamps came from Whisper and Zipformer (sherpa-onnx).
  - The lyric sheet was aligned to those timestamps and line starts were corrected by hand (`data/lyrics.json`).
- Fonts: Pixelify Sans and Press Start 2P (SIL Open Font License).

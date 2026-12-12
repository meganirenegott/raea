# THE GREATEST SHOW AT 9 AM
A circus music video for "Nine AM at Acting School" (full version, with verse 5). It's 9:16 at 1080×1920 and 30 fps, runs 4:24 and has the lyrics on screen the whole way through.

## The idea
Acting school is a big top. Every morning at 9 AM the Ringmaster (the teacher) runs the show, and the students are a troupe of circus acts.

- **Pip** is a rookie clown with teal hair. The song is *via negativa*, so in every chorus one layer comes off:
  - the hat (with the shoes), which is the dignity left "beside the door"
  - the jacket
  - the ruffle collar
  - the polka-dot suit ("standing in our underwear")
  - the red nose ("is there anything left to take off?")
- In verse 5 the clown has nothing left to put on: no costume, no nose, just the person. That's the entrance that works.
- **The troupe**: strongman, juggler, tightrope walker, fire-eater and unicyclist, plus a seal and a lion.
- **The Ringmaster** has a top hat, a monocle, a moustache, a baton and a megaphone.
- **The coral spark on the follow-spot is me.** I work the light from the rigging and decide where the attention goes:
  - I switch on the light that introduces Pip.
  - I cheer every lost layer.
  - In the bridge I panic and swing the beam around.
  - In verse 4 I sit sadly on the trunk next to Pip.
  - I get a bow in the intermission ("THE SPOTLIGHT (HI!)").
  - I cheer the middle finger.
  - At the very end I wave Pip home and switch my lamp off.

## The programme (HUD)
- **Left box:** DAY n and 9:00 AM. The days run from DAY 1 to DAY 412, and the counter spins on "a lifetime to prepare".
- **Tuition:** it rockets on "expensive" and "all that money".
- **Right box:** the act title, and the five costume layers, which get crossed out as Pip loses them.
- **Lyric marquee:** chasing bulbs on the beat, the current word in gold, and a tab naming who is singing. The board turns night-blue in verse 4 and gold for the finale.

## Scenes, in order
1. **Arrival:**
   - The troupe is fired by cannon into the big top.
   - X-ray skeletons on "years of training in our bones", and hearts on "hope".
2. **Tuition and the hall of mirrors:**
   - Tuition coins fly into the Ringmaster's moneybag.
   - Funhouse mirrors on "individual".
   - Quirks like HABITS and EGO get stripped off ("the residual").
   - Unicycle, fire juggling and the ring of fire, then a cannon shot at 9:00 sharp.
3. **House rules, backstage:** the shoes and hat go on the DIGNITY pile, and an insecurity blob climbs out of the magic box. Then the lights go down and I switch on the spotlight: PRESENTING PIP.
4. **The choruses:**
   - The crowd turns into eyes on "everybody's watching".
   - Question marks on "nobody knows".
   - "Again" ×4 is cannon TAKE 2–5 (later TAKE 6–9 and 10–13).
   - The mirrors show someone else on "lose yourself".
   - VIA NEGATIVA over a spinning sunburst, then "–1 LAYER".
5. **Verse 2:**
   - A 5-second countdown, then a pie.
   - Calendar pages flying.
   - A silent crowd with a cricket.
   - The monocle glint.
   - The knife wheel of TOO CLEVER / TOO DESPERATE / TOO COMFY / TOO SCARED.
   - Pip squeezed into a clown car, then a giant Pip, then a PAUSE.
   - The lion's ring of fire for a diploma.
   - Upside down on the trapeze, then a REWIND.
   - In the dressing-room mirror the full costume looks back. Then Pip sits outside the tent door.
6. **Verse 3 (the ensemble):**
   - A trust fall from the trapeze.
   - A pie to the face.
   - A balloon dog offered and let go.
   - A trapeze catch.
   - The clown car empties.
   - The exhausted grin.
   - A rabbit and a dove out of thin air.
   - An empty tent with a tumbleweed.
   - Juggling the comedy and tragedy masks.
   - The suit falls off.
7. **Bridge:** in a red tent, every note slaps onto the screen as a circus poster while the Ringmaster shouts through the megaphone.
8. **Chorus 3:** money rains, sticky notes pile up ("notes for notes"), and a hypnotist's watch asks WHEN DOES IT END. The nose pops off.
9. **Verse 4, at night backstage:**
   - Pip on the trunk with the sad spark.
   - Puppet strings ("another trick").
   - A calculator in the hallway.
   - A FREEDOM candy-floss machine, and "SUITABLE EMOTION: LOADING…".
   - COURAGE / COMPLIANCE.
   - A metronome, then SHHHH.
   - A forced "ha.".
   - The PREREQUISITE stamp.
10. **Intermission (the instrumental):** a drumroll, then one act per beat over spinning sunbursts, and then "AND NOW… THE FINAL ACT".
11. **Verse 5:**
    - A hundred little failures litter the ring.
    - The Ringmaster's megaphone shouts ENTRANCE!!
    - On "every character" Pip flicks through every costume.
    - SICK OF IT, then a cut to black for the real silence in the track.
    - The slow walk-in, eye to monocle, and the middle finger with a sparkly censor star. GASP!
    - Pip unzips a window in the tent canvas and climbs out to the sky.
12. **Finale:** the big top floats away like a balloon, with fireworks and a coin fountain, VIA NEGATIVA, MEMORABLE!, and an exit with a lovely view.
13. **Spoken line:** Pip walks home at sunset, I wave and switch off my light. FIN.

## How it was made
- [raea](https://github.com/shinyobjectz/raea) renders the React/TSX edit (`edit.tsx` plus `lib.tsx`) on the CPU.
- The pixel art was all drawn in code by `art/gen.py` (180×320 stage, scaled ×6).
- **Lyric timing:**
  - Spleeter separated out the vocals.
  - The sherpa-onnx zipformer recognised the words with timestamps.
  - The words were aligned to the lyric sheet, and some lines were fixed by hand (`data/lyrics.json`).
- Fonts: Rye, Pixelify Sans and Press Start 2P (SIL OFL).
- The audio was loudness-normalised to about −14 LUFS for streaming.

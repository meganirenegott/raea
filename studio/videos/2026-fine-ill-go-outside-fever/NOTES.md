# FINE, I'LL GO OUTSIDE (FEVER DREAM)
The same song as `../2026-fine-ill-go-outside`, made again from nothing: no shared art, no shared characters, no
self-insert. 9:16 (1080×1920), 30 fps, 3:15. Lyrics and beats are the ElevenLabs-timed ones from the first version.

## The one sentence
Going outside, told as a journey through every layer between your room and the sky: the terminal, the
supermarket of the real, impossible stairs, a melting floor, until the screen where your face was shows clouds.

## The look: indie internet DIY, open source, vaporwave, punk zine, surreal
- **Chronically online programmer**: terminals, tmux status bars, man pages, `apt install socks`, systemd boot logs
  (`[ OK ] Started dog.service`), `touch grass`, `ls ~/outside`, segfaults, localhost, 404s, cursors, ASCII.
- **DIY punk zine**: photocopier grain, ransom-note letters cut from different fonts and papers, tape, marker,
  stapled paper. Everything is a little hand-made: lines "boil" (redrawn with a jitter twelve times a second).
- **Vaporwave**: pink-to-teal Bayer-dithered skies, a melting checkerboard floor to the horizon, marble, palms, busts,
  serif italics and wide-spaced letters.
- **Surreal (an Escher and Dalí fever dream)**: impossible staircases you climb forever, doors inside doors, a room
  inside its own monitor inside the room, a melting clock, a dog on stilts a storey tall, floating eyes, the world
  turning upside down in a puddle.
- **The store of the real** (inspired by immersive fake-supermarket art installations, nothing copied): OUTSIDE
  SUPPLY CO., a grocery whose ceiling is sky. Canned air, bottled weather, DOG (assorted), ROCK (plain), grass by the
  square metre. The fridge door is the portal out.

## Who
- **localhost**: a lanky figure in a thrift-store hoodie with a CRT monitor for a head. The screen is the face:
  ASCII expressions, then error messages, and by the end the screen shows the sky. Arc: `(-_-)` → `SEGFAULT` →
  `(°o°)` → `(^▽^)` → clouds.
- **The discoveries** are all strange: a dog on stilt legs, a low-poly rock with a price tag, a perfectly round bird
  drawn with compass construction lines, a recursive (fractal) tree, a crow made of sticky notes, a mushroom wearing
  a mushroom (Droste), a gnome bust in marble, a disco snail.

## Running state (a tmux status bar under the reels header)
`[0:room] [1:outside]` window tabs (the active one flips when the fridge opens), `tabs:` counting down from 847 to
0 (then 1 at home), `grass:` a bar that `touch grass` completes, `uptime` that resets when you leave the house.
localhost's screen face is the second running state.

## Lyric type
- **Terminal karaoke** (VT323): the line as a shell command, dim; each word lights up in inverse video as it is
  sung, with a block cursor riding the current word.
- **Ransom-note key word** (Archivo Black, Anton, Unifraktur, Special Elite, Permanent Marker, Rubik Mono One,
  Monoton): one word per line, each letter cut from a different paper, slammed and taped on.
- **Discoveries** get product packaging: a price label with a barcode, `DOG™ (assorted) · 1 unit · $0.00`.

## Energy
Frame punch on every beat, tilt and RGB split on downbeats in the hot sections, a scanline roll every fourth bar,
layered parallax everywhere (sky, far, mid, near, floating debris, overlay). The bridge opens soft; the
breakdown is a boot log; the final break is home, still, before one last explosion.

## How it was made
- [raea](https://github.com/shinyobjectz/raea) renders `edit.tsx` (with `lib.tsx`, `cast.tsx`, `world.tsx`).
- `art/gen2.py` bakes the bitmaps: xerox grain, scanlines, the melting floor (8 frames), the dithered sky (4 frames),
  marble, a diamond tile, zine paper. Everything else is live SVG and CSS. Fonts: `media/fonts/FONTS.txt`.

## Rounds of stills (what changed)
- The opening title sat under the tmux bar: moved down to y 345.
- The `apt install` terminal hid localhost: auto height, localhost smaller and moved left.
- The `man outside` pages were bare: a melting floor and drifting `-h`/`man` debris added behind them.
- The lying-in-the-grass label covered the head: moved up. The exam sheet lost its line breaks: `pre`.
- The finale title covered localhost: the figure is smaller and lower, and `$ exit` moved down.
- The boot-log stilt dog vanished on black: a grass strip and lilac glow behind it.

## v3: crazier (iteration on the user's notes)
- **"Dog, rock, bird, tree"** is no longer a card grid. Each word (about 0.42 s) is its own blast, and each of the
  four times is built differently (`summon.tsx`):
  - 24 BLAST: a dog whose neck shoots up, a rock that crashes, grows chicken legs and an eye and runs while its
    pebbles run off, a bird that divides 1 → 64, a tree that grows eyes.
  - 26 TOTEM: they land on each other into one creature (an eight-legged stilt dog, the rock, the bird, the tree).
  - 74 KALEIDO: each one mirrored four ways and spinning.
  - 76 HEADS: localhost's head is swapped for each in turn on a spring neck, and a choir of bots shows the word.
- **Robot whimsy:** localhost has an antenna and an accordion-spring neck that shoots its head up at every discovery.
  Helper bots (radio bodies, spring legs on wheels, noodle arms) tag along, cheer and dance in the finale.
- **Stranger proportions:** marble busts walk on chicken legs, the snail's eyes are on long stalks, and the thick-jacket
  dog has six legs and a growing neck. Rocks with legs walk the horizon, and floppy-disk birds fly overhead.
- **More motion:** a zoom punch on every line cut, a slow camera sway in the hot sections, a squash on the beat.
- Fixed: the line-cut flash ran on negative time in the 0.12 s before each line (lines switch early), which blew
  frames out to white at every cut; it is now clamped. The "dog, rock, bird, tree" flashes are softer.

## v4: the walk mutates (iteration on "even weirder")
- **localhost mutates as the walk goes on** (`mutate()` in edit.tsx):
  - the second verse brings longer arms and eyes on the hoodie
  - the pre-chorus grows a spring tail with a blinking bulb
  - the second chorus adds a second pair of legs
  - floppy-disk wings sprout at "go get some air"
  - in the last chorus there are three pairs of legs, six eyes and two spare CRT heads orbiting
  - in the breakdown, everything at once
  - back home, only the tail stays, as a souvenir
  - the finale is maximum
- **The world goes to jelly** on the beat (a skew and squash that grow with `weird(t)`). In the last chorus and the
  finale, the colours rotate a quarter turn on every bar.
- **BeatPops, the visual earworm:** on every beat in the hot sections, stickers pop in. Eyes, spare heads, floppy
  birds, many-eyed birds, rocks with legs, cans and `+1`/`?!` arrive one per beat at first, three per beat by the end.
- **New creatures:**
  - a fish with long human legs in yellow boots
  - centipede dogs with long rippling bodies and 10 to 18 stilt legs
  - long-legged many-eyed round birds
  - a colossal centipede dog stalking the second chorus
  - a giant walking fish crossing the last one
- v4 round 2: the finale is rebuilt as the big ending: a spinning rainbow burst, every creature in an orbiting ring
  (the centipede dog, the leg-fish, the many-eyed bird, the rock with legs, the running gnome, the snail, the crow,
  floppy birds) and the fully mutated localhost dancing over a row of bots. The colour flips stop before the
  finale so it stays bright.

## v5: the frame joins the party (`hud.tsx`)
- **The status bar is alive.** It bounces on every beat, leans into the downbeats, and skews more as the song gets
  weird. Its border and shadow cycle colours, the numbers scramble for a moment after each beat, and the grass
  blocks ripple. It grows rows by section:
  - from the first chorus: a second row of gauges that slide in every bar (steps, vitamin D, BPM, legs, eyes, sky %,
    a mood sparkline, weird %, a visitor hit counter, RAM: grass, uptime, birds)
  - in the second chorus: an equaliser that pumps
  - from the last chorus: an old-web marquee ("U R VISITOR #000001 ★ UNDER CONSTRUCTION ★ SIGN MY GUESTBOOK")
- **The lyric box has a personality per section:**
  - the room: a plain terminal
  - first chorus: neon, bouncing
  - second verse: a chat window that says "localhost says:"
  - second chorus: a rainbow border, rainbow words, and a round bird hopping word to word as the bouncing ball
  - the Q&A: a man page
  - the bridge: floating, with waving words
  - last chorus: a jelly skew, an RGB split, and every word tilted and coloured
  - breakdown: a green boot console
  
  In the hot sections the box flies in from alternate sides, and the ransom key letters jump on the beat more and
  more.
- **The canned goods evolve per chorus:**
  - a pyramid of ten varied cans (health, vibes, sleep, sunlight, serotonin, hugs, ...) in five shapes
  - a kick line of cans with faces and legs
  - a grid of cans that pop open on the beat, each releasing a smiling spring snake
- **Wipes at every cut in the hot sections**, cycling six patterns: diagonal stripes, an iris, tumbling blocks,
  blinds, a giant CRT face sweeping across, and an old-web star burst.
- **Old-web furniture and textures:**
  - 88x31 badges (MADE WITH NOTEPAD, BEST VIEWED OUTSIDE, VALID GRASS 4.0), spinning www globes and
    under-construction barriers join the beat stickers
  - the hoodie gets polka dots and stitches, and the dog gets spots
- **More bots per chorus:** two, then four, then six.

## The outro and the teasers
- **The outro:** the video runs 15 s past the song (`video.json` `outro`; `EndPlate` in `film.tsx`).
  - It shows the title and artist as a ransom note over a "~/home (souvenir.png)" postcard: localhost back on the
    couch with the tail it brought home, the rock and a sleepy bot.
  - A guestbook marquee runs along the bottom. y 700–1700 stays plain for YouTube's Subscribe and next-video elements.
- **Code layout:** `film.tsx` is the whole film at a song second. `edit.tsx` is the full video, and `teasers.tsx`
  replays the film through a cut list.
- **Teaser cuts:** cuts land on downbeats at the same offset on both sides, so the beat never stumbles. Each cut
  hits with a flash, a tear and a zoom punch. Only each shot's own lyric lines show. `art/teaser_audio.py <teaser>`
  cuts the sound.
- **`teaser-fine` (25.7 s), the reluctant start:**
  1. "I don't wanna. Fine." in the dark room
  2. the first chorus drop (the can pyramid)
  3. "Go outside, hey!" into DOG, ROCK, BIRD, TREE, the totem, and the title on "Let's go out and see."
- **`teaser-stuff` (30.3 s), everything out there is weirder:**
  1. the second verse's list (the good stick, the thick dog in a jacket)
  2. "There might be two!" and the kick line
  3. the breakdown's "Saw a dog! Hey!"
  4. the finale ring of every creature with the title

# The Ball at Rest · score notes

The supplied stereo Opus track is the timing source. The film's cue sheet owns all editorial decisions. The machine measurements in `analysis.json` are supporting evidence. Times below are elapsed seconds. Frames start at zero.

## What the recording does

| Time | Listening notes | Timing implication |
|---|---|---|
| 0–3.50 | A few rounded, high, hollow taps, a bass answer, then a sharp tick. The sound recedes almost to nothing before the next entrance. | Answer the taps with alternating bell and paw contacts. Keep the cat visible behind the ball. |
| 3.50–10.18 | A comic low reed or brass sound answers in short phrases. A sudden bright accent at 6.84 gives way to curling, tuned percussion. | Return the ball on the attacks around 3.50 and 6.84. Shorten the space between deflections. |
| 10.18–13.51 | Small pitched knocks about 205 ms apart hurry toward a much heavier strike. | The attack is at 13.5125, frame 324. The detected downbeat follows at 13.524 and the low sound blooms after it. |
| 13.51–26.83 | Clipped bowed strings, ticks and bass blows give way to a lyric high string line around 20.15. | The ear has time to follow a large arc on the sustained phrase. |
| 26.83–40.15 | The low comic voice returns. Strings rise through 33.49, 36.82 and 38.49, with a sharp reset at 40.15. | Keep the source of danger visible through the long build. |
| 40.15–53.36 | Short emphatic chords, little gaps and reedy sputters. A longer high note hangs over a thinning bass. | The exposed tap at 42.63 precedes the chord at 43.47. The long note can hold a question open. |
| 53.36–61.53 | Dry high taps take over. Low strings join at 56.65. A full hit at 59.92 decays under five exposed clicks at 60.33, 60.53, 60.72, 60.93 and 61.12. | The band drops out around the clicks. A fraction of a second of quiet follows the last one, then a decisive restart. |
| 61.53–74.72 | A springy bass pulse every 0.82 s, bright offbeats and returning rounded notes. The lower comic voice reenters around 68.12. | Establish a rhythm the viewer can predict. |
| 74.72–87.91 | Strings climb in layers over the pulse. Low answers gain weight at 81.31 and 84.61. | Let background events converge. The individual notes can run much faster than the shot changes. |
| 87.91–101.09 | Fast repeated chords open into soaring high strings. Accents at 94.51 and 97.80 precede a sudden drop in density. | The first orchestral summit gives way to an exceptionally clear false ending. |
| 101.09–117.50 | Hollow notes repeat with space between them. A low blow at 107.67 opens a darker figure. A rising wash gathers from 114.25. | The first part sounds secure. The swell reaches its most insistent point immediately before 117.50. |
| 117.50–127.47 | Heavy release, drum rattle and sharp clacks in close succession through 120.83. The texture shrinks to plucked notes and isolated, higher knocks. | Save the largest physical consequences for the release. Give the smaller sounds room to land. |
| 127.47–140.75 | Familiar measured bass, a rounded high wind sound and a gentler string lift around 134.10. | A reprise with less urgency. Let the intervals between physical reactions change independently of the steady accompaniment. |
| 140.75–149.21 | Sustained parts recede. Exposed pitched taps, a long low bloom starting 144.07, then two small low articulations at 146.84 and 147.26. | Keep the last resonance intact. Its stereo level falls below −85 dBFS at 148.86. Frame 3573 begins at 148.875, leaving eight frames for stillness. |

Instrument names describe timbre by ear. No stems, session files or player credits were provided. Breaks in the accompaniment often leave other notes or reverberation exposed. The automated stop labels should never be interpreted as digital silence.

## Grid and evidence

Raea 0.1.17 with beat_this small0 found 145.35 BPM and a four-beat bar, with 311 pulse detections. The tracker misses subdivisions during sparse passages and shifts to half-time around 88–117.5 s. For a consistent working grid, start at 0.167, treat 0.999 as a mid-bar pulse, divide double-length bars in two, and interpolate four pulses within each bar. This gives 87 complete working bars to the last long bass entrance near 144.13. Follow the remaining decay freely. The original detections remain in the JSON. The working grid is an interpretation.

| Window in seconds | Working bars | Average BPM |
|---|---:|---:|
| 0.167–13.524 | 8 | 143.74 |
| 13.524–40.182 | 16 | 144.05 |
| 40.182–56.677 | 10 | 145.50 |
| 56.677–61.561 | 3 | 147.42 |
| 61.561–87.940 | 16 | 145.57 |
| 87.940–101.107 | 8 | 145.82 |
| 101.107–117.513 | 10 | 146.29 |
| 117.513–140.762 | 14 | 144.52 |
| 140.762–144.133 | 2 | 142.39 |

A supplementary analysis uses 40 ms Hann windows every 5 ms on a mono 12 kHz analysis copy. It measures increases in log spectral magnitude over 15 ms. The 112 selected changes in the full or low band are estimates of attacks. The JSON also retains candidate high-frequency events at 2 kHz and up. These can include overtones. Distinct knocks give better sync landmarks than a bowed note or the crest of a long bass sound.

FFmpeg measured −16.1 LUFS integrated, 6.8 LU loudness range and −2.2 dBTP true peak. The stream reports 149.200 s. FFmpeg decodes 7,162,248 stereo sample frames at 48 kHz, or 149.2135 s. The 3,581 picture frames span 149.20833 s, within 6 ms of the full decode. Preserve all samples through the AAC encode. The release thresholds use both channels over 10 ms intervals. The energy trace uses 100 ms intervals.

## Reproduction

Place the supplied file at `media/The Ball at Rest.m4a`. Its SHA-256 is checked before analysis. From the production directory run the following with Python 3.12.16, NumPy 2.3.5, SciPy 1.17.0, Raea 0.1.17 and FFmpeg / ffprobe 7.1.6.

```sh
python analyse.py
python analyse.py --check
```

The first command regenerates `analysis.json` and keeps the complete Raea output in `work/raea/music.song.json`. The second checks stored values without requiring the recording. The optional Raea GPU plot failed in this environment. Use `python analyse.py --plot` with Matplotlib 3.10.8 for the CPU chart in `work/raea/song-map.png`. Neither path modifies the source recording.

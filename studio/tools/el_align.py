"""Word timestamps from ElevenLabs forced alignment (the cloud alternative to separate.py + asr_words.py).

usage: python el_align.py media/song.mp3 data/lyrics.txt work/words.json

The key comes from ELEVENLABS_API_KEY. In a Claude cloud session the key is saved as a network
secret for api.elevenlabs.io and the proxy adds it, so the placeholder below is replaced in flight.
The key needs the "forced_alignment" permission; a key with only "speech_to_text" falls back to Scribe's
word timestamps of what is actually sung (align_lyrics.py then matches them to the sheet like the local ASR's).
"""
import json, os, subprocess, sys

audio, sheet, out = sys.argv[1:4]
text = " ".join(l.strip() for l in open(sheet) if l.strip() and not l.strip().startswith("["))
key = os.environ.get("ELEVENLABS_API_KEY", "placeholder-replaced-by-proxy")
r = subprocess.run(["curl", "-sS", "--fail-with-body", "https://api.elevenlabs.io/v1/forced-alignment",
                    "-H", f"xi-api-key: {key}", "-F", f"file=@{audio}", "--form-string", f"text={text}"],
                   capture_output=True, text=True)
if r.returncode and "forced_alignment" in r.stdout:
    print("this key lacks forced_alignment: using ElevenLabs speech-to-text word timestamps instead")
    r = subprocess.run(["curl", "-sS", "--fail-with-body", "https://api.elevenlabs.io/v1/speech-to-text",
                        "-H", f"xi-api-key: {key}", "-F", f"file=@{audio}", "-F", "model_id=scribe_v1",
                        "-F", "timestamps_granularity=word"], capture_output=True, text=True)
if r.returncode:
    sys.exit(f"ElevenLabs alignment failed: {r.stdout or r.stderr}")
words = [{"w": w["text"], "t": round(w["start"], 2)} for w in json.loads(r.stdout)["words"]
         if w["text"].strip() and w.get("type", "word") == "word"]
json.dump(words, open(out, "w"))
print(f"{len(words)} words -> {out}")

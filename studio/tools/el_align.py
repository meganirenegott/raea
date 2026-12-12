"""Word timestamps from ElevenLabs forced alignment (the cloud alternative to separate.py + asr_words.py).

usage: python el_align.py media/song.mp3 data/lyrics.txt work/words.json

The key comes from ELEVENLABS_API_KEY. In a Claude cloud session the key is saved as a network
secret for api.elevenlabs.io and the proxy adds it, so the placeholder below is replaced in flight.
The key needs the "forced_alignment" permission.
"""
import json, os, subprocess, sys

audio, sheet, out = sys.argv[1:4]
text = " ".join(l.strip() for l in open(sheet) if l.strip() and not l.strip().startswith("["))
key = os.environ.get("ELEVENLABS_API_KEY", "placeholder-replaced-by-proxy")
r = subprocess.run(["curl", "-sS", "--fail-with-body", "https://api.elevenlabs.io/v1/forced-alignment",
                    "-H", f"xi-api-key: {key}", "-F", f"file=@{audio}", "--form-string", f"text={text}"],
                   capture_output=True, text=True)
if r.returncode:
    sys.exit(f"ElevenLabs forced alignment failed: {r.stdout or r.stderr}")
words = [{"w": w["text"], "t": round(w["start"], 2)} for w in json.loads(r.stdout)["words"] if w["text"].strip()]
json.dump(words, open(out, "w"))
print(f"{len(words)} words -> {out}")

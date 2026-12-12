# vocal stem: python separate.py song.wav vocals.wav (Spleeter 2-stem, on the CPU)
import sys, numpy as np, soundfile as sf, sherpa_onnx as s
import os; m = os.path.join(os.environ.get("STUDIO_MODELS", os.path.expanduser("~/.studio-models")), "sherpa-onnx-spleeter-2stems-fp16")
cfg = s.OfflineSourceSeparationConfig(model=s.OfflineSourceSeparationModelConfig(
    spleeter=s.OfflineSourceSeparationSpleeterModelConfig(vocals=f"{m}/vocals.fp16.onnx", accompaniment=f"{m}/accompaniment.fp16.onnx"),
    num_threads=4))
sep = s.OfflineSourceSeparation(cfg)
x, sr = sf.read(sys.argv[1], dtype="float32", always_2d=True)
out = sep.process(sr, np.ascontiguousarray(x.T))

stems = out.stems
v = np.array(stems[0].data)
sf.write(sys.argv[2], v.T, out.sample_rate)

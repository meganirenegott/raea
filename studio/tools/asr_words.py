# word-level timestamps: python asr_words.py vocals.wav words.json [window_s=12] [hop_s=6]
# word-level timestamps with a zipformer transducer over sliding windows of the vocal stem
import sys, json, numpy as np, soundfile as sf, sherpa_onnx as s
v, sr = sf.read(sys.argv[1], dtype="float32", always_2d=True); v=v.mean(axis=1)
n16=int(len(v)*16000/sr); v16=np.interp(np.linspace(0,len(v)-1,n16),np.arange(len(v)),v).astype(np.float32)
v16 = v16/ (np.abs(v16).max()+1e-9) * 0.8
import os; m=os.path.join(os.environ.get("STUDIO_MODELS", os.path.expanduser("~/.studio-models")), "sherpa-onnx-zipformer-en-2023-06-26")
rec=s.OfflineRecognizer.from_transducer(encoder=f"{m}/encoder-epoch-99-avg-1.int8.onnx",decoder=f"{m}/decoder-epoch-99-avg-1.onnx",joiner=f"{m}/joiner-epoch-99-avg-1.int8.onnx",tokens=f"{m}/tokens.txt",num_threads=4,decoding_method="modified_beam_search")
W=float(sys.argv[3]) if len(sys.argv)>3 else 12.0; H=float(sys.argv[4]) if len(sys.argv)>4 else 6.0; words=[]
t=0.0; dur=len(v16)/16000
while t<dur:
    a=int(t*16000); b=int(min(dur,t+W)*16000)
    st=rec.create_stream(); st.accept_waveform(16000,v16[a:b]); rec.decode_stream(st)
    r=st.result; toks=r.tokens; ts=r.timestamps
    # assemble words from BPE tokens (▁ marks word start)
    cur=None
    for tok,tt in zip(toks,ts):
        g=t+tt
        if tok.startswith("▁") or tok.startswith(" ") or cur is None:
            if cur: words.append(cur)
            cur={"w":tok.lstrip("▁ ").lower(),"t":round(g,2),"win":t}
        else: cur["w"]+=tok.lower()
    if cur: words.append(cur)
    t+=H
# keep words from each window's middle region to dedupe overlaps: window start t keeps [t+ (0 if first) , t+H+2)
keep=[]
for w in words:
    lo = w["win"] + (0 if w["win"]==0 else (W-H)/2)
    hi = w["win"] + H + (W-H)/2
    if lo <= w["t"] < hi: keep.append({"w":w["w"],"t":w["t"]})
keep.sort(key=lambda x:x["t"])
json.dump(keep,open(sys.argv[2],"w"))
print(len(keep)); print(" ".join(f"{w['w']}@{w['t']:.1f}" for w in keep))

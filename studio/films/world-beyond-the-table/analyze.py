# Analyse the score: tempo, beats, onsets, energy envelope, section boundaries. Writes cues/analysis.json
import json, sys, numpy as np, librosa
y, sr = librosa.load('audio/score.wav', sr=22050, mono=True)
dur = len(y)/sr
hop = 512
oenv = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
tempo, beats = librosa.beat.beat_track(onset_envelope=oenv, sr=sr, hop_length=hop)
bt = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
on = librosa.onset.onset_detect(onset_envelope=oenv, sr=sr, hop_length=hop, backtrack=False, delta=0.25)
ont = librosa.frames_to_time(on, sr=sr, hop_length=hop)
rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0]
db = librosa.amplitude_to_db(rms, ref=np.max)
cent = librosa.feature.spectral_centroid(y=y, sr=sr, hop_length=hop)[0]
# low band energy
S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop))
f = librosa.fft_frequencies(sr=sr, n_fft=2048)
low = S[f < 150].sum(0); high = S[f > 4000].sum(0)
def per_second(a, fn=np.mean):
    n = int(np.ceil(dur)); t = librosa.frames_to_time(np.arange(len(a)), sr=sr, hop_length=hop)
    return [float(fn(a[(t >= i) & (t < i+1)])) if ((t >= i) & (t < i+1)).any() else 0 for i in range(n)]
# sections by agglomerative clustering on chroma+mfcc
chroma = librosa.feature.chroma_cqt(y=y, sr=sr, hop_length=hop)
mfcc = librosa.feature.mfcc(y=y, sr=sr, hop_length=hop, n_mfcc=13)
feat = np.vstack([librosa.util.normalize(chroma, axis=1), librosa.util.normalize(mfcc, axis=1)])
bounds = librosa.segment.agglomerative(feat, 14)
bts = librosa.frames_to_time(bounds, sr=sr, hop_length=hop)
# strongest onsets
strength = oenv[on]
top = sorted(zip(ont.tolist(), strength.tolist()), key=lambda p: -p[1])[:60]
out = dict(duration=dur, tempo=float(np.atleast_1d(tempo)[0]), beats=[round(float(b),3) for b in bt],
  onsets=[round(float(o),3) for o in ont], onset_strength=[round(float(s),2) for s in strength],
  rms_db_per_second=[round(v,1) for v in per_second(db)], centroid_per_second=[round(v) for v in per_second(cent)],
  low_per_second=[round(v,1) for v in per_second(low)], high_per_second=[round(v,1) for v in per_second(high)],
  sections=[round(float(b),2) for b in bts], top_onsets=sorted([(round(t,3), round(s,2)) for t,s in top]))
json.dump(out, open('cues/analysis.json','w'))
print('dur',dur,'tempo',out['tempo'],'beats',len(bt),'onsets',len(ont))
print('sections',out['sections'])
print('db/s', ' '.join(f"{i}:{v:.0f}" for i,v in enumerate(out['rms_db_per_second'])))
print('low/s', ' '.join(f"{i}:{v:.0f}" for i,v in enumerate(out['low_per_second'])))
print('cent/s', ' '.join(f"{i}:{v/100:.0f}" for i,v in enumerate(out['centroid_per_second'])))
ibi=np.diff(bt); print('beat interval mean',ibi.mean(),'std',ibi.std(),'first beats',bt[:8],'last',bt[-4:])
print('top onsets',out['top_onsets'])
# tail: when does it go silent
t = librosa.frames_to_time(np.arange(len(db)), sr=sr, hop_length=hop)
for th in (-30,-40,-50,-60):
    idx=np.where(db>th)[0]; print('last above',th,'dB:',round(float(t[idx[-1]]),2), 'first above', round(float(t[idx[0]]),2))

"""abre tempo depois de algumas falas, sem mexer na voz: tempos.json, voz.wav e cortes.json"""

import json, numpy as np
from scipy.io import wavfile

T = json.load(open("tempos_v3.json"))
X = {"h4": 1.6, "h5": 0.6, "j1": 2.0}
sr, y = wavfile.read("voz_v3.wav")
cortes = []
ac = 0
N = {}
for k, v in T.items():
    n = {q: round(w + ac, 3) for q, w in v.items()}
    if k in X:
        cortes.append((v["fim"], X[k]))
        n["fim"] = round(n["fim"] + X[k], 3)
        ac += X[k]
    N[k] = n
json.dump(N, open("tempos.json", "w"))
out = []
p = 0
for t, d in cortes:
    i = int(t * sr)
    print(t, int(abs(y[i - 200 : i + 200]).max()), y.dtype)
    out += [y[p:i], np.zeros(int(round(d * sr)), y.dtype)]
    p = i
wavfile.write("voz.wav", sr, np.concatenate(out + [y[p:]]))
json.dump(cortes, open("cortes.json", "w"))
print(N["fim"])

"""Alinha cada trecho narrado com o roteiro, separa as falas e monta voz.wav, tempos.json e legendas"""

import sys, os, re, json, difflib, unicodedata, numpy as np, soundfile as sf, librosa

pass
from roteiro3 import F, N, V2
from faster_whisper import WhisperModel

SR = 48000
D = "voz/n3/"
ids = [f[0] for f in F]
OV = [f[0] for f in V2]
TV = {f[0]: f[1] for f in V2}
tx = {f[0]: f[1] for f in F}
gap = {f[0]: f[2] for f in F}
n = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
W = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
C = "voz/alinha.json"
A = json.load(open(C)) if os.path.exists(C) else {}
corte = {}
rel = []
for a in sorted(os.listdir(D)):
    y, s = librosa.load(D + a, sr=SR, mono=True)
    k = a + str(os.path.getsize(D + a)) + str(int(os.path.getmtime(D + a)))
    if k not in A:
        seg, _ = W.transcribe(
            librosa.resample(y, orig_sr=SR, target_sr=16000),
            language="pt",
            word_timestamps=True,
            condition_on_previous_text=False,
        )
        A[k] = [(w.word, w.start, w.end) for g in seg for w in g.words]
        json.dump(A, open(C, "w"))

    if a[0] == "b":
        NV = dict(N[int(a[1:3]) - 1][1])
        L = list(NV)
        tt = NV
    else:
        i0, i1 = a[:-4].split("_")
        L = [i for i in OV[OV.index(i0) : OV.index(i1) + 1] if TV[i]]
        tt = TV
    P = [(n(w), i) for i in L for w in tt[i].replace("<short pause>", "").split() if n(w)]
    Q = [n(w[0]) for w in A[k]]
    m = difflib.SequenceMatcher(None, [p[0] for p in P], Q, autojunk=False)
    mp = {}
    for b in m.get_matching_blocks():
        for j in range(b.size):
            mp[b.a + j] = b.b + j
    rel.append((round(m.ratio(), 2), a, " ".join(w[0].strip() for w in A[k])))
    r = librosa.feature.rms(y=y, frame_length=1024, hop_length=240)[0]
    lim = [0.0]
    for j in range(len(P) - 1):
        if P[j][1] != P[j + 1][1]:
            f = j / len(P) * len(y) / SR
            e = next((A[k][mp[q]][2] for q in range(j, max(-1, j - 4), -1) if q in mp), f)
            i = next((A[k][mp[q]][1] for q in range(j + 1, min(len(P), j + 5)) if q in mp), e + 0.5)
            a0, a1 = int(max(0, min(e, i) - 0.25) * 200), int((max(e, i) + 0.25) * 200)
            z = r[a0:a1]
            lim.append((a0 + int(np.argmin(np.convolve(z, np.ones(25) / 25, "same")))) / 200)
    if a[:3] == "b05":
        z = r[int(17.2 * 200) : int(18.2 * 200)]
        lim[2] = 17.2 + int(np.argmin(np.convolve(z, np.ones(25) / 25, "same"))) / 200
        print("b05", lim)
    lim.append(len(y) / SR)
    for i, (u, v) in zip(L, zip(lim, lim[1:])):
        if a[0] == "b" or corte.get(i, ("x",))[0][0] != "b":
            corte[i] = (a, u, v)
for x in sorted(rel)[:12]:
    print(*x)
V = {}
t = 0
out = []
T = {}
for i in ids:
    if tx[i]:
        if i not in corte:
            print("falta", i)
            sys.exit(1) if "--tudo" in sys.argv else None
            continue
        a, u, v = corte[i]
        if a not in V:
            V[a] = librosa.load(D + a, sr=SR)[0]
        y = V[a][int(u * SR) : int(v * SR)].copy()
        e = librosa.feature.rms(y=y, frame_length=1024, hop_length=240)[0]
        q = np.where(e > max(0.006, e.max() * 0.045))[0]
        y = y[max(0, q[0] * 240 - int(0.05 * SR)) : q[-1] * 240 + int(0.14 * SR)]
        y *= 0.09 / np.sqrt((y[np.abs(y) > 0.01] ** 2).mean())
        f = int(0.012 * SR)
        y[:f] *= np.linspace(0, 1, f)
        y[-f * 3 :] *= np.linspace(1, 0, f * 3)
        g = max(0.18, gap[i] * 0.8)
        d = len(y) / SR
        if i == "f3":
            import math

            k = math.floor((169.985 - (t + d + g)) * 30 + 1e-6)
            g = 169.985 - k / 30 - t - d
            print("f3", d, g, k)  # troca só esta fala: o resto anda um número inteiro de quadros
        T[i] = dict(ini=round(t, 3), fala=round(t + d, 3), fim=round(t + d + g, 3))
        out += [y, np.zeros(int((t + d + g) * SR) - int(t * SR) - len(y))]
    else:
        g = gap[i]
        T[i] = dict(ini=round(t, 3), fim=round(t + g, 3))
        out.append(np.zeros(int((t + g) * SR) - int(t * SR)))
        d = 0
    t = T[i]["fim"]
y = np.concatenate(out)
sf.write("voz.wav", y, SR)
json.dump(T, open("tempos.json", "w"))
print("total", round(t, 1), "fala", round(len(y) / SR, 1))


def h(s):
    return "%02d:%02d:%02d,%03d" % (s // 3600, s // 60 % 60, s % 60, round(s % 1 * 1000) % 1000)


o = []
k = 0
for i in ids:
    if not tx[i]:
        continue
    p = re.findall(r".+?(?:[.!?…]+(?=\s|$)|,(?=\s)|:(?=\s)|$)", tx[i])
    b = []
    for s in p:
        s = s.strip()
        if b and len(b[-1]) + len(s) < 74:
            b[-1] += " " + s
        elif s:
            b.append(s)
    c = []
    for s in b:
        while len(s) > 84:
            q = s.rfind(" ", 0, 76)
            c.append(s[:q])
            s = s[q + 1 :]
        c.append(s)
    tot = sum(map(len, c))
    u = T[i]["ini"]
    dd = T[i]["fala"] - u
    for s in c:
        v = u + dd * len(s) / tot
        k += 1
        q = s if len(s) < 44 else s[: s.rfind(" ", 0, len(s) // 2 + 8)] + "\n" + s[s.rfind(" ", 0, len(s) // 2 + 8) + 1 :]
        o.append(f"{k}\n{h(u)} --> {h(v)}\n{q}\n")
        u = v
open("legenda.srt", "w").write("\n".join(o).replace("em três dê", "em 3D").replace("três dê", "3D"))

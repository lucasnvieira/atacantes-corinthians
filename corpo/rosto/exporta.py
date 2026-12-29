from molde import *
import base64, subprocess, zlib, struct

med, R = canon(corpo(0, 0.5, 0.4))
S = selec(med, R)
b = med[:NB]
L = lados(b, R)
cab = R["cab"]
ol = R["olho"]
ey = (ol["E"][0] + ol["D"][0]) / 2
boca = R["boca"]
h = W[:NB, 2] > 0.6
or_ = b[h & (b[:, 1] < ey[1] + 0.03) & (b[:, 1] > ey[1] - 0.05)]
ore = or_[np.argmax(or_[:, 0])]
print("olho", ey.round(3), "boca", boca.round(3), "orelha", ore.round(3))
zc = ore[2] - 0.004
PH = np.array([0, 0.45, 0.8, 1.0, 1.18, 1.32, 1.5, 1.7, 2.0, 2.45, 3.1416])
HH = np.array([0.062, 0.064, 0.054, 0.034, 0.008, -0.018, 0.012, 0.004, -0.035, -0.066, -0.072])


def escalpo(p):
    fi = np.abs(np.arctan2(p[:, 0], p[:, 2] - zc))
    s = p[:, 1] - ey[1] - np.interp(fi, PH, HH)
    e = (
        (np.abs(p[:, 0]) > ore[0] - 0.013)
        & (np.abs(p[:, 1] - ore[1] + 0.004) < 0.036)
        & (np.abs(p[:, 2] - ore[2] + 0.004) < 0.03)
    )
    return np.where(e, -0.02, s)


# cabelo: faces do couro cabeludo
sc = escalpo(b)
S["cabelo"] = np.array([i for i in S["cabeca"] if (sc[TRI[i]] > -0.006).all()])
ORD = ["camisa", "manga", "mangal", "calcao", "braco", "mao", "perna", "meia", "cabeca", "cabelo"]
META = {
    "camisa": (1900, 1300, 800, 420, 110),
    "manga": (700, 500, 360, 220, 60),
    "mangal": (1100, 800, 500, 300, 80),
    "calcao": (900, 700, 460, 260, 70),
    "braco": (800, 560, 340, 180, 40),
    "mao": (2000, 1200, 520, 200, 36),
    "perna": (560, 440, 300, 160, 40),
    "meia": (460, 400, 280, 170, 48),
    "cabeca": (3200, 2200, 1100, 480, 110),
    "cabelo": (1500, 1100, 600, 260, 60),
}
PM = pecas(med, R, S)
partes = []
ent = []
PM["mangal"] = pecas(med, R, S, True)["mangal"]
for k in ORD:
    f = S[k]
    t = TRI[f]
    b_ = PM.get(k, b) if k in ("camisa", "manga", "mangal", "meia") else b
    L = lados(b_, R)
    yy = b_[:, 1]
    if k in ("camisa", "cabelo", "cabeca"):
        th = np.arctan2(b[:, 0], b[:, 2] - (0 if k == "camisa" else zc)) / (2 * np.pi) + 0.25
        th = np.where(th < 0, th + 1, th)
        chave = []
        for tr in t:
            u = th[tr]
            w = u.max() - u.min() > 0.5
            chave += [(int(a), 1 if w and th[a] < 0.5 else 0) for a in tr]
        y0, y1 = (0.852, 1.545) if k == "camisa" else ((ey[1] - 0.08, b[:, 1].max()) if k == "cabelo" else (1.42, 1.80))
        uvf = lambda a, c: np.array([th[a] + c, np.clip((yy[a] - y0) / (y1 - y0), 0, 1)])
    else:
        x = b[:, 0] > 0

        def tt(n):
            return np.where(x, L[n + "E"][0], L[n + "D"][0])

        if k == "manga":
            v = tt("b") / 0.6
        elif k == "mangal":
            v = np.where((W[:NB, 5] + W[:NB, 6] > 0.5), (0.28 + tt("a") * 0.27) / 0.55, tt("b") * 0.28 / 0.55)
        elif k == "meia":
            v = (tt("k") - 0.14) / 0.86
        else:
            v = b[:, 1]
        v = np.clip(v, 0, 1)
        chave = [(int(a), 0) for tr in t for a in tr]
        uvf = lambda a, c: np.array([(np.arctan2(b[a, 2], abs(b[a, 0]) - 0.2) / 6.2832) % 1, v[a]])
    vs = sorted(set(chave))
    mp = {c: i for i, c in enumerate(vs)}
    idx = [mp[c] for c in chave]
    U = np.array([uvf(*c) for c in vs])
    partes.append((k, vs, U))
    ent.append({"k": k, "pos": b_[[c[0] for c in vs]].ravel().tolist(), "uv": U.ravel().tolist(), "idx": idx, "meta": META[k]})
json.dump(ent, open("ent.json", "w"))
subprocess.run(["node", "reduz.mjs"], check=True)
sai = json.load(open("sai.json"))
# junta: só vértices usados no nível mais alto
_ = 0
IDV = []
UVQ = []
WI = []
WW = []
AF = []
PT = []
IB = []
base = 0
for (k, vs, U), lods in zip(partes, sai):
    us = sorted(set(lods[0]))
    mp = {o: i for i, o in enumerate(us)}
    ids = [vs[o][0] for o in us]
    for o in us:
        a = vs[o][0]
        IDV.append(a)
        UVQ.append(np.clip(U[o] / 2, 0, 1))
        w = W[a].copy()
        if k == "camisa":
            c_ = w[9:].sum()
            w[9:] *= 0.3
            w[0] += c_ * 0.7
        if k == "calcao":
            c_ = w[9:].sum()
            e_ = 0.7 * float(sm(0.79, 0.86, b[a, 1]))
            w[9:] *= 1 - e_
            w[0] += c_ * e_
        j = np.argsort(-w)[:4]
        q = w[j] / w[j].sum()
        q = np.round(q * 255).astype(int)
        q[0] += 255 - q.sum()
        WI.append(j)
        WW.append(q)
        AF.append(int(np.clip(sc[a] / 0.022, 0, 1) * 255) if k == "cabelo" else 0)
    L_ = []
    for l in lods:
        m = [mp[i] for i in l]
        L_.append([len(IB), len(m)])
        IB += m
    PT.append({"n": k, "v": base, "c": len(us), "l": L_})
    base += len(us)
print("vertices", base, [(p["n"], p["c"], [x[1] // 3 for x in p["l"]]) for p in PT])
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
IDV = np.array(IDV)
zc = float(zc)
J = {}
info = {}
for n, (al, m, a) in ELENCO.items():
    pw = ajusta(al, m, a, n)
    c, Rn = canon(corpoj(n, pw, m, a))
    P = pecas(c, Rn, S, n == "cassio")
    P["mangal" if n != "cassio" else "manga"] = P["camisa"]
    P["cabelo"] = P["cabeca"]
    pos = np.zeros((base, 3))
    for p in PT:
        s = slice(p["v"], p["v"] + p["c"])
        pos[s] = 0 if p["n"] == ("manga" if n == "cassio" else "mangal") else P[p["n"]][IDV[s]]
    assert np.abs(pos).max() < 2.1
    J[n] = {
        "p": b64(np.round(pos * 15000).astype("<i2")),
        "o": [[*map(lambda x: round(float(x), 4), Rn["olho"][s][0]), round(Rn["olho"][s][1], 4)] for s in "ED"],
    }
    info[n] = (round(pw, 2), al)
print(info)
RJ = {k: [round(float(x), 4) for x in R[k]] for k in R if k not in ("olho", "dcab")}
o = {
    "partes": PT,
    "uv": b64((np.array(UVQ) * 65535).astype("<u2")),
    "wi": b64(np.array(WI).astype("u1")),
    "ww": b64(np.array(WW).astype("u1")),
    "af": b64(np.array(AF).astype("u1")),
    "ix": b64(np.array(IB).astype("<u2")),
    "j": J,
    "zc": round(zc, 4),
    "r": RJ,
}
open("jogo_molde_fonte.js", "w").write(
    "/* Corpos do jogo: malha e formas do MakeHuman (domínio público, CC0), vestidas e reduzidas por gerar_molde. Rostos genéricos: não são retratos. */\nconst MOLDE="
    + json.dumps(o, separators=(",", ":"), ensure_ascii=False)
    + ";\n"
)
import os

print(os.path.getsize("jogo_molde_fonte.js"))

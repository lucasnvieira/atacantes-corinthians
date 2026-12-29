import os
import numpy as np, json

D = os.environ.get("MAKEHUMAN", "makehuman") + "/"
V = []
VT = []
F = []
FT = []
G = []
g = None
names = []
for l in open(D + "base.obj"):
    p = l.split()
    if not p:
        continue
    if p[0] == "v":
        V.append([float(x) for x in p[1:4]])
    elif p[0] == "vt":
        VT.append([float(x) for x in p[1:3]])
    elif p[0] == "g":
        g = p[1]
    elif p[0] == "f":
        a = [x.split("/") for x in p[1:]]
        F.append([int(x[0]) - 1 for x in a])
        FT.append([int(x[1]) - 1 for x in a])
        G.append(g)
V = np.array(V)
VT = np.array(VT)
G = np.array(G)


def alvo(n):
    d = np.zeros_like(V)
    for l in open(D + n + ".target"):
        if l[0] == "#" or not l.strip():
            continue
        p = l.split()
        d[int(p[0])] = [float(x) for x in p[1:4]]
    return d


_c = {}


def T(n):
    if n not in _c:
        _c[n] = alvo(n)
    return _c[n]


def corpo(peso=0, musc=0, afr=0, prop=0.6):
    v = V + T("caucasian-male-young") * (1 - afr) + T("african-male-young") * afr
    ws = {"averageweight": 1 - abs(peso), "maxweight": max(0, peso), "minweight": max(0, -peso)}
    for mn, mw in (("averagemuscle", 1 - musc), ("maxmuscle", musc)):
        for wn, ww in ws.items():
            if mw * ww:
                v = v + mw * ww * (T(f"universal-male-young-{mn}-{wn}") + prop * T(f"male-young-{mn}-{wn}-idealproportions"))
    return v


JV = {}
for f, gg in zip(F, G):
    if gg.startswith("joint-"):
        JV.setdefault(gg[6:], set()).update(f)


def junta(v, n):
    return v[list(JV[n])].mean(0)


CB = [i for i in range(len(F)) if G[i] == "body"]
_TV = None


def volume(v):
    global _TV
    if _TV is None:
        _TV = np.array([(F[i][0], F[i][a], F[i][a + 1]) for i in CB for a in range(1, len(F[i]) - 1)])
    a, b, c = v[_TV[:, 0]], v[_TV[:, 1]], v[_TV[:, 2]]
    return float((a * np.cross(b, c)).sum() / 6)


def volume_(v):
    s = 0
    for i in CB:
        f = F[i]
        for a in range(1, len(f) - 1):
            s += np.dot(v[f[0]], np.cross(v[f[a]], v[f[a + 1]])) / 6
    return s


if __name__ == "__main__":
    bv = sorted({x for i in CB for x in F[i]})
    print("body verts", len(bv), "faces", len(CB))
    for pr in [(0, 0), (0, 0.5), (0, 1), (1, 0), (1, 0.5), (-1, 0), (0.5, 0.3)]:
        v = corpo(*pr)
        b = v[bv]
        h = b[:, 1].max() - b[:, 1].min()
        s = 1.8 / h
        J = {
            n: (junta(v, n) - [0, b[:, 1].min(), 0]) * s
            for n in (
                "l-upper-leg",
                "l-knee",
                "l-ankle",
                "l-shoulder",
                "l-elbow",
                "l-hand",
                "l-clavicle",
                "neck",
                "head",
                "head-2",
                "pelvis",
                "spine-1",
                "spine-2",
                "spine-3",
                "spine-4",
                "l-eye",
            )
        }
        ln = lambda a, b: round(float(np.linalg.norm(J[a] - J[b])), 3)
        print(
            pr,
            "h",
            round(h, 2),
            "IMC",
            round(volume(v) * s**3 * 985 / 1.8**2, 1),
            "coxa",
            ln("l-upper-leg", "l-knee"),
            "can",
            ln("l-knee", "l-ankle"),
            "br",
            ln("l-shoulder", "l-elbow"),
            "an",
            ln("l-elbow", "l-hand"),
        )
        if pr == (0, 0.5):
            for k, x in J.items():
                print(k, x.round(3))
            hd = b[b[:, 1] > b[:, 1].max() - 0.25 / s]
            print("topo cab", hd.min(0) * s, hd.max(0) * s)

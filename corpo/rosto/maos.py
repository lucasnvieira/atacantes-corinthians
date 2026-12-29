"""Formas da mão: solta, dedo em riste e punho. Usa os ossos dos dedos do MakeHuman (CC0) para dobrar os vértices da mão do jogo.
Saída: maos.json com a diferença de cada vértice para a mão aberta e as direções do dedo e da palma."""

from molde import *
import base64, re, time

T0 = time.time()
s = open("jogo_molde_fonte.js").read()
M = json.loads(s[s.index("const MOLDE=") + 12 : s.rindex(";")])
pt = [p for p in M["partes"] if p["n"] == "mao"][0]
al, m, a = ELENCO["marcador"]
c, Rn = canon(corpoj("marcador", ajusta(al, m, a, "marcador"), m, a))
P = np.frombuffer(base64.b64decode(M["j"]["marcador"]["p"]), "<i2").reshape(-1, 3)[pt["v"] : pt["v"] + pt["c"]] / 15000
b = c[:NB]
hw = np.where(W[:NB, 7] + W[:NB, 8] > 0.01)[0]
D2 = ((P[:, None] - b[hw][None]) ** 2).sum(2)
ID = hw[D2.argmin(1)]
print("erro do pareamento (mm)", np.sqrt(D2.min(1)).max() * 1000)
WG = json.load(open(D + "default_weights.mhw"))["weights"]
wf = {}
for n, l in WG.items():
    if l and re.match(r"finger|metacarpal|wrist", n):
        v = np.zeros(len(V))
        q = np.array(l)
        v[q[:, 0].astype(int)] = q[:, 1]
        wf[n] = v[:NB]


def jun(A, B):
    k = np.minimum(sum(wf[x] for x in A), wf[B])
    return (b * k[:, None]).sum(0) / k.sum()


def rot(p, o, e, g):
    g = np.radians(g)
    v = p - o
    return o + v * np.cos(g) + np.cross(e, v) * np.sin(g) + np.outer(v @ e, e) * (1 - np.cos(g))


FORMAS = {
    "solta": {2: (16, 22, 10), 3: (24, 26, 12), 4: (28, 28, 12), 5: (30, 30, 14), 1: (4, 8, 8)},
    "dedo": {2: (-6, 3, 3), 3: (78, 98, 62), 4: (82, 100, 64), 5: (84, 98, 62), 1: (42, 32, 42)},
    "punho": {2: (74, 98, 62), 3: (78, 98, 62), 4: (82, 98, 62), 5: (84, 96, 60), 1: (38, 34, 44)},
}
out = {"n": {}}
VET = {}
novo = {f: b.copy() for f in FORMAS}
for sd, l, x in (("E", "L", 1), ("D", "R", -1)):
    pu = Rn["ma" + sd]
    J = {}
    for f in range(1, 6):
        meta = [k for k in wf if k.endswith("." + l) and k.startswith(("metacarpal", "wrist"))]
        n = lambda i: f"finger{f}-{i}.{l}"
        J[f] = [jun(meta, n(1)), jun([n(1)], n(2)), jun([n(2)], n(3))]
        k = wf[n(3)] > 0.6
        d = nor(J[f][2] - J[f][1])
        tip = b[k][((b[k] - J[f][2]) @ d).argmax()]
        J[f].append(tip)
    nn = nor(np.cross(J[2][0] - pu, J[5][0] - pu))  # normal do dorso ou da palma
    dv = np.mean(
        [
            (J[f][3] - J[f][0]) @ nn
            - ((J[f][1] - J[f][0]) @ nn) / np.linalg.norm(J[f][1] - J[f][0]) * np.linalg.norm(J[f][3] - J[f][0])
            for f in (2, 3, 4, 5)
        ]
    )
    if dv < 0:
        nn = -nn
    print(sd, "curvatura natural para a palma", round(float(dv), 4), "palma", nn.round(2))
    VET[sd] = {"f": nor(J[2][3] - J[2][0]).round(4).tolist(), "n": nn.round(4).tolist(), "t": (J[2][3] - pu).round(4).tolist()}
    for nome, F_ in FORMAS.items():
        p = b.copy()
        res = np.zeros_like(b)
        tot = np.zeros(NB)
        T = [(None, lambda q: q)]
        pes = []
        for f, (g1, g2, g3) in F_.items():
            O = [q.copy() for q in J[f]]
            if f == 1:
                d = nor(O[2] - O[0])
                e = nor(np.cross(d, nor(J[3][0] - O[0])))
                e = nor(e * 0.55 + nor(np.cross(d, nn)) * 0.75)
            else:
                d = nor(O[1] - O[0])
                e = nor(np.cross(d, nn))
            tr = lambda q: q

            def cad(q, n_, O=O, e=e, G=(g1, g2, g3)):
                for i in range(n_ - 1, -1, -1):
                    q = rot(q, O[i], e, G[i])
                return q

            for i in (1, 2, 3):
                k = wf[f"finger{f}-{i}.{l}"]
                ii = np.where(k > 0)[0]
                res[ii] += k[ii, None] * cad(b[ii], i)
                tot[ii] += k[ii]
        ii = np.where((tot > 0) & (b[:, 0] * x > 0))[0]
        novo[nome][ii] = res[ii] + (1 - np.minimum(1, tot[ii]))[:, None] * b[ii]
        if nome == "dedo":
            t = novo["dedo"]
            k = np.where(wf[f"finger2-3.{l}"] > 0.6)[0]
            u = nor(J[2][3] - J[2][0])
            tp = t[k][((t[k] - pu) @ u).argmax()]
            VET[sd]["t"] = (tp - pu).round(4).tolist()
            VET[sd]["f"] = (
                nor(tp - rot(J[2][1][None], J[2][0], nor(np.cross(nor(J[2][1] - J[2][0]), nn)), -6)[0]).round(4).tolist()
            )
for f in FORMAS:
    d = (novo[f] - b)[ID]
    out[f] = base64.b64encode(np.round(d * 15000).astype("<i2").tobytes()).decode()
    print(f, np.abs(d).max().round(3))
out = {"formas": {f: out[f] for f in FORMAS}, "v": VET}
json.dump(out, open("maos.json", "w"))
np.savez("ver.npz", b=b, **novo, TRI=TRI, W=W[:NB])
print(VET, time.time() - T0)

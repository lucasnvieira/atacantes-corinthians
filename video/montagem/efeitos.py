"""instantes de gol e de rótulo na tela, para a torcida e os cliques"""

import json, re

T = json.load(open("tempos.json"))
d = open("dados_filme.js").read()
M = json.loads(re.search(r"MARCA=(\{.*?\}\})", d)[1])
M5 = json.loads(re.search(r"MARCA5=(\{.*?\}\})", d)[1])
nq = json.loads(re.search(r"NQ=(\{.*?\})", d)[1])
I = lambda i: T[i]["ini"]
D = lambda a, b: T[b]["fim"] - I(a)
g = []
m = M5["5"]
g.append(I("h2") + (m["voo"] + 0.35) * (I("h2b") - I("h2")) / (m["voo"] + 1.4))
for i, k, f, e in (("h3", "7", 1.6, 0.35), ("h4", "9", 1.8, 0.35)):
    m = M5[k]
    g.append(I(i) + (m["voo"] + e) * D(i, i) / (m["voo"] + f))
g.append(I("h5") + (M5["6"]["voo"] + 0.3) * D("h5", "h5") / (M5["6"]["voo"] + 3.2))
d = D("j2", "j2")
G = M5["3"]["gol"]
N = G + 1.2
ini = max(0, N - d)
v = max(1, N / d)
g.append(I("j2") + (G - ini) / v)
g.append(I("pesc") + 6.7)
p = [
    I("a2") + 0.25,
    I("pesc") + 1.6,
    I("pesc") + 4.6,
    I("c6") + 5.4,
    I("c6") + 7.7,
    I("e6") + 2.2,
    I("h5") + max(0.2, (M5["6"]["voo"]) * D("h5", "h5") / (M5["6"]["voo"] + 3.2)),
]
json.dump({"torcida": [round(x, 2) for x in g], "pop": [round(x, 2) for x in p]}, open("efeitos.json", "w"))
print(open("efeitos.json").read())

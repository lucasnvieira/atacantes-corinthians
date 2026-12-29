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
g.append(I("h3") + M5["7"]["voo"] + 0.35)  # lances em velocidade real
c4 = max(0, M5["9"]["voo"] + 1.3 - D("h4", "h4"))
g.append(I("h4") + M5["9"]["voo"] + 0.35 - c4)
c5 = max(0, M5["6"]["voo"] + 2.1 - D("h5", "h5"))
g.append(I("h5") + M5["6"]["voo"] + 0.3 - c5)
d = D("j2", "j2")
G = M5["3"]["gol"]
N = G + 1.2
ini = max(0, N - d)
g.append(I("j2") + G - ini)
g.append(I("pesc") + 6.7)
p = [I("a2") + 0.25, I("pesc") + 1.6, I("pesc") + 4.6, I("c6") + 5.4, I("c6") + 7.7, I("e6") + 2.2, I("h5") + M5["6"]["voo"] - c5]
json.dump({"torcida": [round(x, 2) for x in g], "pop": [round(x, 2) for x in p]}, open("efeitos.json", "w"))
print(open("efeitos.json").read())

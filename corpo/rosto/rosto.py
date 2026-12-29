"""Rosto de um jogador com as formas prontas do MakeHuman (CC0).
Uso: python3 -I rosto.py <jogo_molde.js de origem> <saída> <jogador> <pesos.json>
Só cabeça e cabelo mudam; corpo, roupa e os outros jogadores ficam iguais."""

import sys, json, base64, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from mh import T, V, D
from molde import canon, corpoj, ajusta, ELENCO, NB

Z = np.load(os.environ.get("MH_ALVOS", "makehuman/targets.npz"))


def alvo(n):
    d = np.zeros_like(V)
    k = "targets/" + n
    d[Z[k + ".index"]] = Z[k + ".vector"].astype(float) * 1e-3
    return d


if __name__ == "__main__":
    orig, sai, nome, pes = sys.argv[1:5]
    P = json.load(open(pes))
    s = open(orig, encoding="utf8").read()
    i = s.index("const MOLDE=") + 12
    M, t = json.JSONDecoder().raw_decode(s[i:])
    f = i + t
    a = T("head-fat-decr")
    b = alvo("head/head-fat-decr")
    assert np.abs(a - b).max() < 0.002, np.abs(a - b).max()
    al, m, af = ELENCO[nome]
    pw = ajusta(al, m, af, nome)
    v0 = corpoj(nome, pw, m, af)
    c0, R0 = canon(v0)
    v1 = v0.copy()
    for n, w in P.items():
        L = [n] if not n.split("/")[1].startswith("*") else [n.replace("*", "l-"), n.replace("*", "r-")]
        for x in L:
            v1 = v1 + alvo(x) * w
    # a escala do corpo inteiro não pode mudar com o topo da cabeça
    alt = lambda v: v[:NB][:, 1].max() - v[:NB][:, 1].min()
    c1, R1 = canon(v0 + (v1 - v0))
    c1 = (c1 - R0["cab"]) * (alt(v1) / alt(v0)) + R0["cab"]
    pos = np.frombuffer(base64.b64decode(M["j"][nome]["p"]), "<i2").reshape(-1, 3).copy()
    for q in M["partes"]:
        if q["n"] not in ("cabeca", "cabelo"):
            continue
        for k in range(q["v"], q["v"] + q["c"]):
            p = pos[k] / 15000
            d = np.abs(c0[:NB] - p).sum(1)
            j = d.argmin()
            assert d[j] < 4e-4, d[j]
            y = np.clip((p[1] - 1.50) / 0.05, 0, 1)
            pos[k] = np.round((p + (c1[j] - c0[j]) * y * y * (3 - 2 * y)) * 15000)
    M["j"][nome]["p"] = base64.b64encode(pos.astype("<i2").tobytes()).decode()
    open(sai, "w", encoding="utf8").write(s[:i] + json.dumps(M, separators=(",", ":"), ensure_ascii=False) + s[f:])
    print("ok")

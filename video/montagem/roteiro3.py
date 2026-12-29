# roteiro da versão 3: ordem final com as falas antigas e as novas; silêncio depois de cada fala, em segundos
import json, sys
from roteiro import F as V2
from novas import N

ordem = json.load(open("ordem3.json"))
velho = {i: (t, g) for i, t, g in V2}
novo = {i: t for _, L in N for i, t in L}
GAP = dict(
    f2=0.6,
    c4=0.3,
    c5=0.3,
    d2=0.4,
    e1=0.6,
    e7=0.8,
    k1=0.5,
    k2=0.7,
    k3=0.7,
    k4=1.6,
    k5=1.0,
    k6=0.8,
    k7=1.0,
    k8=0.9,
    h7=0.7,
    r1=0.6,
    r2=0.8,
    r3=0.6,
    r4=0.9,
    s1=0.8,
    s2=0.8,
    t1=0.8,
    t2=9.0,
    j1=0.9,
    j2=1.4,
    j3=1.0,
    j4=1.8,
    f4=0.9,
    c3=0.35,
)
F = [(i, novo.get(i, velho.get(i, ("", 0))[0]), GAP.get(i, velho.get(i, ("", 0.4))[1])) for i in ordem]
if __name__ == "__main__":
    T0 = json.load(open("tempos_v2.json"))
    t = 0
    T = {}
    for i, s, g in F:
        if s:
            d = (T0[i]["fala"] - T0[i]["ini"]) if i not in novo else len(s) / 15.6
            g = max(0.18, g * 0.8)
            T[i] = dict(ini=round(t, 3), fala=round(t + d, 3), fim=round(t + d + g, 3))
        else:
            T[i] = dict(ini=round(t, 3), fim=round(t + g, 3))
        t = T[i]["fim"]
    json.dump(T, open("tempos.json", "w"))
    print("total", round(t / 60, 2), "min")
    print({i: round(T[i]["fala"] - T[i]["ini"], 1) for i in novo})

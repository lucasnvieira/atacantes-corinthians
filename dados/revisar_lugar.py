"""Aplica à base a segunda leitura do lugar em que a bola cruza a linha do gol.

Regra fixa, nesta ordem:
  1. resposta do autor (revisao/lugar_respostas.csv: clipe,lado,altura) vence tudo;
  2. a segunda leitura (revisao/lugar_ia.csv) troca a primeira;
  3. sem nenhuma das duas, fica a leitura antiga.
A leitura antiga nunca se perde: vai para lado_1/altura_1 na primeira execução.
A origem do chute (x, z) segue a mesma ideia: revisao/origem_ia.csv, medida por medir_origem.py.
Lado visto por quem chuta: E, C ou D (terços da trave). Altura: b, m ou a (terços).
"""

import csv, pathlib, collections

P = pathlib.Path(__file__).resolve().parents[1]
ler = lambda f: {r["clipe"]: r for r in csv.DictReader(open(f, encoding="utf-8-sig"))} if f.exists() else {}
base = list(csv.DictReader(open(P / "yuri_gols.csv", encoding="utf-8-sig")))
ia, gente = ler(P / "revisao/lugar_ia.csv"), ler(P / "revisao/lugar_respostas.csv")
origem = ler(P / "revisao/origem_ia.csv")
conta = collections.Counter()
for r in base:
    if "lado_1" not in r:
        r["lado_1"], r["altura_1"], r["conf_lugar"] = r["lado"], r["altura"], ""
    k = r["clipe"]
    if "x_1" not in r:
        r["x_1"], r["z_1"] = r["x"], r["z"]
    o = origem.get(k, dict(x=r["x_1"], z=r["z_1"]))
    r["x"], r["z"] = o["x"], o["z"]
    conta["origem corrigida"] += k in origem
    if k in gente:
        n, r["conf_lugar"] = gente[k], "revisada"
    elif k in ia:
        n, r["conf_lugar"] = ia[k], ia[k]["confianca"]
    else:
        n, r["conf_lugar"] = dict(lado=r["lado_1"], altura=r["altura_1"]), "confirmada"
    assert n["lado"] in "ECD" and n["altura"] in "bma" and n["lado"] and n["altura"], (k, n)
    r["lado"], r["altura"] = n["lado"], n["altura"]
    conta["sem lugar antes"] += not r["lado_1"]
    conta["lado trocado"] += bool(r["lado_1"]) and r["lado_1"] != r["lado"]
    conta["só altura mudou"] += r["lado_1"] == r["lado"] and r["altura_1"] != r["altura"]
    conta["igual"] += (r["lado_1"], r["altura_1"]) == (r["lado"], r["altura"])
    conta["confiança " + r["conf_lugar"]] += 1
assert len(base) == 87
with open(P / "yuri_gols.csv", "w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, base[0].keys())
    w.writeheader()
    w.writerows(base)
print(dict(conta))
print(collections.Counter(r["lado"] for r in base), collections.Counter(r["altura"] for r in base))
print("conferir no vídeo:", [(r["clipe"], r["adversario"], r["minuto"]) for r in base if r["conf_lugar"] == "baixa"])

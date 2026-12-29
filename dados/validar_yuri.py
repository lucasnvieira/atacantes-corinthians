"""Cruza a leitura do vídeo dos gols de Yuri Alberto com a base pública (Brasileirao_Dataset) e grava yuri_gols.csv.
Regra do minuto: relógio 18:44 no 1º tempo = minuto 19; acima de 45:00 vira acréscimo (45+n)."""

import csv, unicodedata
from collections import Counter, defaultdict
from pathlib import Path

raiz = Path(__file__).resolve().parent.parent
sem = lambda s: unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()


def do_relogio(tempo, rel):
    if not rel:
        return ""
    m = int(rel[:2]) + 1
    base = 45 * int(tempo)
    m += base - 45
    return f"{base}+{m - base}" if m > base else str(m)


num = lambda m: sum(map(int, m.split("+")))
jogos = {r["ID"]: r for r in csv.DictReader(open(raiz / "bronze/duque_jogos.csv", encoding="utf-8"))}
base = defaultdict(list)
for r in csv.DictReader(open(raiz / "bronze/duque_gols.csv", encoding="utf-8")):
    if r["atleta"] == "Yuri Alberto" and r["clube"] == "Corinthians":
        j = jogos[r["partida_id"]]
        d, m, a = j["data"].split("/")
        base[f"{a}-{m}-{d}"].append(
            (r["minuto"], r["tipo_de_gol"] == "Penalty", j["visitante"] if j["mandante"] == "Corinthians" else j["mandante"])
        )
linhas = [l for l in open(raiz / "bronze/yuri_video.csv", encoding="utf-8") if not l.startswith("#")]
seg = {
    r["clipe"]: r
    for r in csv.DictReader(l for l in open(raiz / "bronze/yuri_video2.csv", encoding="utf-8") if not l.startswith("#"))
}
saida, conta = [], Counter()
for g in csv.DictReader(linhas):
    rel = do_relogio(g["tempo"], g["relogio"])
    fonte = "Wikipédia" if g["minuto_publico"] else ""
    pub = g["minuto_publico"]
    if g["comp"] == "Brasileirão":
        L = base[g["data"]]
        assert L, g
        i = min(range(len(L)), key=lambda i: abs(num(L[i][0]) - num(rel)) if rel else 0)
        pub, pen, adv = L.pop(i)
        fonte = "Brasileirao_Dataset"
        assert pen == bool(g["penalti"]), g
        assert sem(adv)[:5] == sem(g["adversario"])[:5], (adv, g)
    dif = abs(num(pub) - num(rel)) if pub and rel else ""
    conta[
        (
            "liga" if g["comp"] == "Brasileirão" else "copas",
            "sem relógio" if not rel else "sem minuto público" if not pub else f"diferença {dif}",
        )
    ] += 1
    s = seg[g["clipe"]]  # a segunda leitura resolve o pé ou corrige a primeira
    if s["parte"]:
        conta[
            ("parte", "resolvida" if g["conf"] not in ("alta", "media") else "igual" if g["parte"] == s["parte"] else "corrigida")
        ] += 1
        g = {**g, "parte": s["parte"], "conf": "media"}
    g = {**g, **{c: s[c] for c in ("x", "z", "lado", "altura")}}
    saida.append(
        {
            **g,
            "minuto_publico": pub,
            "fonte_minuto": fonte or "vídeo",
            "minuto_video": rel,
            "diferenca": dif,
            "minuto": pub or rel,
        }
    )
assert not any(base.values()), "gol da base sem clipe"
assert len(saida) == 87
with open(raiz / "yuri_gols.csv", "w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, saida[0].keys())
    w.writeheader()
    w.writerows(saida)
for k, v in sorted(conta.items()):
    print(*k, v)
print("parte", Counter((g["parte"] or "-", g["conf"] or "-") for g in saida))
print("por ano", Counter(g["data"][:4] for g in saida))
print("por competição", Counter(g["comp"] for g in saida))
v = [g for g in saida if g["data"][:4] == "2024"]
print("2024 seguro", Counter(g["parte"] if g["conf"] in ("alta", "media") else "?" for g in v))
print("Agora rode dados/revisar_gols.py, que devolve as respostas humanas para yuri_gols.csv")

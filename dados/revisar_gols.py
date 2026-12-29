"""Aplica as respostas humanas sobre a parte do corpo, mede o acerto da leitura feita pela IA e atualiza yuri_gols.csv.

Uso: python dados/revisar_gols.py 1 "1D 2E 3C 4? ..."   (1 = rodada; D direita, E esquerda, C cabeça, O outra parte, ? não deu para ver)
     python dados/revisar_gols.py                       (só refaz as contas, por exemplo depois de validar_yuri.py)

Julgamento fica com quem vê o vídeo; a decisão sai daqui, sempre pela mesma regra:
  R1 resposta humana (D, E, C ou O) vale mais que a leitura da IA
  R2 resposta "?" vira "não sei", mesmo que a IA tenha arriscado
  R3 sem resposta humana, a leitura da IA vale se o nível de confiança dela acertar >= 80% dos lances já conferidos por uma pessoa
  R4 o resto fica "não sei" e entra na fila da próxima rodada
Placar da leitura: +1 acerto, -1 erro, 0 quando a IA disse que não sabia ou a pessoa também não viu.
"""

import csv, json, re, sys
from collections import Counter, defaultdict
from pathlib import Path

MINIMO = 0.80
args = [a for a in sys.argv[1:] if not a.startswith("--raiz=")]
raiz = next((Path(a[7:]) for a in sys.argv[1:] if a.startswith("--raiz=")), Path(__file__).resolve().parent.parent)
rev = raiz / "revisao"
ARQ = rev / "respostas.csv"


def wilson(a, n, z=1.96):
    """Faixa de 95% para uma taxa de acerto com poucos casos."""
    p, d = a / n, 1 + z * z / n
    m, r = p + z * z / (2 * n), z * ((p * (1 - p) + z * z / (4 * n)) / n) ** 0.5
    return (m - r) / d, (m + r) / d


def le(p):
    return list(csv.DictReader(open(p, encoding="utf-8-sig"))) if p.exists() else []


def grava(p, linhas):
    with open(p, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, linhas[0].keys())
        w.writeheader()
        w.writerows(linhas)


resp = {r["clipe"]: r for r in le(ARQ)}
if args:
    rodada, texto = args
    ordem = {o["n"]: str(o["clipe"]) for o in json.load(open(rev / f"ordem_{rodada}.json", encoding="utf-8"))}
    lido = [(int(n), p.upper()) for n, p in re.findall(r"(\d+)\s*[:=\-]?\s*([DECO?])(?![a-z])", texto, re.I)]
    rep, fora = [n for n, k in Counter(n for n, _ in lido).items() if k > 1], sorted({n for n, _ in lido} - set(ordem))
    if rep or fora or not lido:
        sys.exit(f"Repetidos: {rep}; fora da lista: {fora}; lidas: {len(lido)}")
    for n, p in lido:
        resp[ordem[n]] = dict(clipe=ordem[n], resposta=p, rodada=rodada)
    grava(ARQ, sorted(resp.values(), key=lambda r: int(r["clipe"])))
    print(f"rodada {rodada}: {len(lido)} respostas, faltam {sorted(set(ordem) - {n for n, _ in lido}) or 'nenhuma'}")

gols = le(raiz / "yuri_gols.csv")
for g in gols:  # a leitura original da IA fica guardada
    g.setdefault("parte_ia", g["parte"])
    g.setdefault("conf_ia", g["conf"])
nivel = lambda g: g["conf_ia"] if g["parte_ia"] and g["conf_ia"] in ("alta", "media", "baixa") else "sem leitura"
humano = {k: r["resposta"] for k, r in resp.items()}

placar = defaultdict(lambda: [0, 0])
for g in gols:
    h = humano.get(g["clipe"], "?")
    if h != "?" and g["parte_ia"]:
        placar[nivel(g)][h != g["parte_ia"]] += 1
passou = {n for n in ("alta", "media") if sum(placar[n]) and placar[n][0] / sum(placar[n]) >= MINIMO}

decisoes = []
for g in gols:
    h, n = humano.get(g["clipe"], ""), nivel(g)
    if h and h != "?":
        final, regra = h, "R1"
    elif h == "?":
        final, regra = "", "R2"
    elif n in passou:
        final, regra = g["parte_ia"], "R3"
    else:
        final, regra = "", "R4"
    g["parte"], g["conf"] = final, "revisada" if regra == "R1" else g["conf_ia"] if final else ""
    decisoes.append(
        dict(
            clipe=g["clipe"],
            data=g["data"],
            adversario=g["adversario"],
            leitura_ia=g["parte_ia"],
            confianca=n,
            resposta_humana=h,
            final=final,
            regra=regra,
        )
    )
grava(rev / "decisoes.csv", decisoes)
grava(raiz / "yuri_gols.csv", gols)

for n in ("alta", "media", "baixa"):
    a, e = placar[n]
    if a + e:
        lo, hi = wilson(a, a + e)
        print(f"{n}: {a} de {a + e} certos (faixa de 95%: {lo:.0%} a {hi:.0%}), placar {a - e:+d}")
conta = lambda L: dict(Counter(d["final"] or "não sei" for d in L))
print("aceitos sem revisão:", sorted(passou) or "nenhum", "| regras:", dict(Counter(d["regra"] for d in decisoes)))
print("final:", conta(decisoes), "| 2024:", conta([d for d in decisoes if d["data"][:4] == "2024"]))

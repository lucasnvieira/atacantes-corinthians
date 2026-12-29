"""Gera saida/dados.js a partir das tabelas silver: uma entrada por atacante, com um trecho por ano desde 2001."""

import csv, json
from pathlib import Path

raiz = Path(__file__).resolve().parent.parent
le = lambda n: list(csv.DictReader(open(raiz / n, encoding="utf-8-sig")))
nomes = {r["slug"]: r for r in le("silver_atacantes.csv")}
# os dez da História
dez = set("jo liedson carlos-tevez herrera ronaldo emerson-sheik guerrero angel-romero memphis-depay yuri-alberto".split())
# nomes que separam homônimos ou encurtam
curto = {"carlos-tevez": "Tévez", "gustavo": "Gustagol", "willian": "Willian Bigode", "willian-borges": "Willian Borges"}
nove = {
    r["slug"]: 1 if r["situacao"] == "confirmado" else 2
    for r in csv.DictReader(open(raiz / "camisas_9.csv", encoding="utf-8"))
    if r["situacao"] != "fora"
}
anos, antes = {}, {}
for r in le("silver_seculo_por_ano.csv"):
    anos.setdefault(r["slug"], []).append([int(r["ano"]), int(r["jogos"]), int(r["gols"]), int(r["assistencias"])])
for r in le("silver_perfis_por_ano.csv"):
    if int(r["ano"]) < 2001:
        a = antes.setdefault(r["slug"], [int(r["ano"]), 0, 0])
        a[0] = min(a[0], int(r["ano"]))
        a[1] += int(r["jogos"])
        a[2] += int(r["gols"])
T = [
    {
        "n": curto.get(s, nomes[s]["apelido"]),
        "nasc": nomes[s]["nascimento"],
        "p": int(s in dez),
        **({"c9": nove[s]} if s in nove else {}),
        "t": sorted(t),
        **({"antes": antes[s]} if s in antes else {}),
    }
    for s, t in anos.items()
    if s in nomes
]  # só quem está na lista de atacantes
T.sort(key=lambda j: (j["t"][0][0], j["n"]))
(raiz / "saida").mkdir(exist_ok=True)
(raiz / "saida/dados.js").write_text(
    "// Um atacante por linha. t = [ano, jogos, gols, assistências]; antes = [primeiro ano, jogos, gols] até 2000; c9 = centroavante.\nconst T=[\n"
    + ",\n".join(json.dumps(j, ensure_ascii=False, separators=(",", ":")) for j in T)
    + "\n];\n",
    encoding="utf-8",
)
print(len(T), "atacantes")

"""Gera saida/fichas.js: dados da ficha de cada atacante (F), gols por minuto do time (BT) e os 87 gols de Yuri Alberto (G)."""

import csv, json
from collections import Counter, defaultdict
from pathlib import Path

raiz = Path(__file__).resolve().parent.parent
le = lambda n: list(csv.DictReader(open(raiz / n, encoding="utf-8-sig")))
curto = {"carlos-tevez": "Tévez", "gustavo": "Gustagol", "willian": "Willian Bigode", "willian-borges": "Willian Borges"}
duque = {
    "Yuri Alberto": "yuri-alberto",
    "Jô": "jo",
    "Ángel Romero": "angel-romero",
    "Róger Guedes": "roger-guedes",
    "Vágner Love": "vagner-love",
    "Memphis Depay": "memphis-depay",
    "Paolo Guerrero": "guerrero",
    "Luciano da Rocha Neves": "luciano",
    "Gustavo Mosquito": "gustavo-mosquito",
    "Kaio César": "kaio-cesar",
    "Mauro Boselli": "mauro-boselli",
    "Lucca Borges de Brito": "lucca",
    "Guilherme Milhomem Gusmão": "guilherme",
    "Gustavo": "gustavo",
    "Leonardo Natel": "leo-natel",
    "Gustavo Mantuan": "gustavo-mantuan",
    "Gui Negão": "guilherme-negao",
    "Romarinho": "romarinho",
    "Talles Magno": "talles-magno",
    "Wesley Gassova": "wesley-gassova",
    "Wesley Gassova Ribeiro Teixeira": "wesley-gassova",
    "Stiven Mendoza": "stiven-mendoza",
    "Pedro Raul": "pedro-raul",
    "Giovane": "giovane-santana",
    "Giovane Santana do Nascimento": "giovane-santana",
}
acento = {
    "Sao Paulo": "São Paulo",
    "Atletico-GO": "Atlético-GO",
    "Atletico-MG": "Atlético-MG",
    "America-MG": "América-MG",
    "Gremio": "Grêmio",
    "Ceara": "Ceará",
    "Cuiaba": "Cuiabá",
    "Vitoria": "Vitória",
    "Criciuma": "Criciúma",
    "Goias": "Goiás",
    "Avai": "Avaí",
}
faixa = lambda m: (lambda b, ac: 2 if b == 45 and ac else 5 if b >= 90 else (b - 1) // 15)(int(m.split("+")[0]), "+" in m)
jogos = {r["ID"]: r for r in le("bronze/duque_jogos.csv")}
time, por = [0] * 6, defaultdict(lambda: ([0] * 6, Counter(), [0]))
for r in le("bronze/duque_gols.csv"):
    if r["clube"] != "Corinthians" or r["tipo_de_gol"] == "Gol Contra":
        continue
    time[faixa(r["minuto"])] += 1
    if s := duque.get(r["atleta"]):
        j = jogos[r["partida_id"]]
        a = j["visitante"] if j["mandante"] == "Corinthians" else j["mandante"]
        b, c, p = por[s]
        b[faixa(r["minuto"])] += 1
        c[acento.get(a, a)] += 1
        p[0] += r["tipo_de_gol"] == "Penalty"
nomes = {r["slug"]: r for r in le("silver_atacantes.csv")}
seculo = {r["slug"] for r in le("silver_seculo_por_ano.csv")} & set(nomes)
fichas = {r["slug"]: r for r in le("silver_fichas.csv")}
comp = {r["slug"]: r for r in le("complementos_ficha.csv")}
# dois perfis de 24/12 que não estão em arquivo salvo (resumo lido na página)
fichas["yuri-alberto"] = dict(
    titular="213",
    v="109",
    e="66",
    d="73",
    titulos="Paulista 2025|Copa do Brasil 2025|Supercopa 2026",
    estreia="2022-07-20",
    ultima="2026-12-02",
    competicoes=json.dumps(
        {
            "Campeonato Brasileiro": [134, 47],
            "Campeonato Paulista": [41, 16],
            "Copa do Brasil": [32, 9],
            "Copa Sul-Americana": [21, 11],
            "Libertadores da América": [17, 3],
            "Supercopa": [1, 1],
            "Amistosos": [2, 0],
        }
    ),
)
# Tévez: meutimao.com.br/noticia/178245; Liedson: meutimao.com.br/noticias-do-corinthians/436452 (vitórias, empates, derrotas e títulos)
fichas["carlos-tevez"] = dict(v="43", e="14", d="21", titulos="Brasileirão 2005")
fichas["liedson"] = dict(v="60", e="28", d="23", titulos="Paulista 2003|Brasileirão 2011|Libertadores 2012")
anos = defaultdict(list)
for n in ("silver_perfis_por_ano.csv", "silver_seculo_por_ano.csv"):
    for r in le(n):
        a = [int(r["ano"]), int(r["jogos"]), int(r["gols"]), int(r["assistencias"] or 0)]
        if a[0] not in {x[0] for x in anos[r["slug"]]}:
            anos[r["slug"]].append(a)
F = {}
for s in sorted(seculo):
    n, c, f = nomes[s], comp[s], fichas.get(s, {})
    d = dict(alt=int(c["altura_cm"] or n["altura_cm"]), t=sorted(anos[s]), cl=[x.split(">") for x in c["clubes"].split(";")])
    if s in {
        "luizao",
        "nilmar",
        "herrera",
        "ronaldo",
        "liedson",
        "guerrero",
        "vagner-love",
        "jo",
        "yuri-alberto",
        "memphis-depay",
    }:
        d["fig"] = s
    if c["camisas"]:
        d["cam"] = c["camisas"]
    if f.get("v"):
        d["ved"] = [int(f["v"]), int(f["e"]), int(f["d"])]
    if f.get("titular"):
        d["tit"] = int(f["titular"])
    if f.get("titulos"):
        d["tt"] = f["titulos"].split("|")
    if f.get("estreia"):
        d["est"] = f["estreia"]
    if f.get("competicoes", "{}") not in ("{}", ""):
        d["comp"] = [[k, *v] for k, v in sorted(json.loads(f["competicoes"]).items(), key=lambda x: -x[1][1])]
    if s in por:
        b, v, p = por[s]
        d["min"] = b
        d["vit"] = v.most_common(4)
        d["pen"] = p[0]
    F[curto.get(s, n["apelido"])] = d
G = [
    [
        g["data"],
        g["comp"],
        g["adversario"],
        g["mando"],
        g["minuto"],
        g["parte"] if g["conf"] in ("alta", "media", "revisada") else "",
        int(bool(g["penalti"])),
        1 if g["diferenca"] == "0" else 2 if g["diferenca"] else 0,
        float(g["x"]),
        float(g["z"]),
        g["lado"],
        g["altura"],
    ]
    + ([float(g["gol_x"]), float(g["gol_y"])] if g.get("gol_x") else [])
    for g in sorted(le("yuri_gols.csv"), key=lambda g: (g["data"], sum(map(int, g["minuto"].split("+")))))
]
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
(raiz / "saida").mkdir(exist_ok=True)
(raiz / "saida/fichas.js").write_text(
    "// F = ficha por atacante; BT = gols do time no Brasileirão desde 2014 por faixa de 15 min; G = gols de Yuri Alberto [data, competição, adversário, mando, minuto, parte, pênalti, conferência, x e z do chute em metros, lado e altura da entrada].\nconst F={\n"
    + ",\n".join(f"{j(k)}:{j(v)}" for k, v in F.items())
    + f"\n}};\nconst BT={j(time)};\nconst G=[\n"
    + ",\n".join(map(j, G))
    + "\n];\n// LB = gols lidos como centro e ainda não conferidos por uma pessoa.\nconst LB="
    + str(sum(g["lado"] == "C" and g["conf_lugar"] != "revisada" for g in le("yuri_gols.csv")))
    + ";\n",
    encoding="utf-8",
)
print(len(F), "fichas;", time, sum(time))
fal = [k for k, v in F.items() if "ved" not in v]
print("sem resultados:", fal, "| sem estreia:", [k for k, v in F.items() if "est" not in v])
b = [0] * 6
for g in G:
    b[faixa(g[4])] += 1
print("Yuri por faixa", b, "1T", sum(b[:3]), Counter(g[2] for g in G).most_common(12))
print("casa", Counter(g[3] for g in G))

"""Lê dos perfis salvos do Meu Timão o que a ficha de cada atacante precisa: titular, títulos, estreia, último jogo e gols por competição."""

import csv, html, json, re
from pathlib import Path

raiz = Path(__file__).resolve().parent.parent
MES = dict(zip("janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(), range(1, 13)))


def texto(arq):
    t = arq.read_bytes().decode("cp1252", "replace")
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t)))


def data(t, chave):
    m = re.search(chave + r".{0,160}? (\d{1,2})º? de (\w+) de (\d{4})", t)
    return f"{m[3]}-{MES[m[2]]:02d}-{int(m[1]):02d}" if m and m[2] in MES else ""


linhas = []
for arq in sorted((raiz / "bronze").glob("mt_perfil_*.html")):
    t, s = texto(arq), arq.stem[10:]
    tit = re.search(r"Jogos como titular: (\d+)", t)
    res = re.search(r"Resultados: (\d+) vitórias?, (\d+) empates? e (\d+) derrotas?", t)
    ti = re.search(r"Títulos de .{2,40}? conquistados no Corinthians: \d+ relembre (.*?) (?:Finais disputadas|Gols de)", t)
    titulos = [x.strip() for x in re.findall(r"[A-ZÀ-Ú].*?\d{4}", ti[1])] if ti else []
    comp = {}
    m = re.search(r"Competição Jogos Gols Amarelos Vermelhos (.*?) (?:Biografia|Relembre|Últimas)", t)
    if m:
        for n, j, g in re.findall(r"([A-ZÀ-Ú][^\d]*?) (\d+) (\d+) \d+ \d+", m[1]):
            comp[n.strip()] = [int(j), int(g)]
    i = t.rfind(" Biografia ")
    b = t[i + 11 : i + 4000] if i > 0 else ""
    b = re.split(r"Relembre todos os gols|Últimas atuações|Notícias", b)[0].strip()
    linhas.append(
        dict(
            slug=s,
            titular=tit[1] if tit else "",
            v=res[1] if res else "",
            e=res[2] if res else "",
            d=res[3] if res else "",
            titulos="|".join(x for x in titulos if "Sub-" not in x),
            estreia=data(t, r"estreou no (?:profissional do )?Corinthians em"),
            ultima=data(t, r"Última partida de"),
            competicoes=json.dumps(comp, ensure_ascii=False),
            bio=b,
        )
    )
with open(raiz / "silver_fichas.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, list(linhas[0]))
    w.writeheader()
    w.writerows(linhas)
print(
    len(linhas),
    "perfis;",
    sum(1 for l in linhas if l["estreia"]),
    "com estreia;",
    sum(1 for l in linhas if l["competicoes"] != "{}"),
    "com competições",
)

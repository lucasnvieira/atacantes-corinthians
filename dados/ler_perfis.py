"""Lê os perfis salvos (bronze/mt_perfil_*.html), confere as somas e grava uma linha por ano."""

import csv, html, re
from pathlib import Path

raiz = Path(__file__).resolve().parent.parent
limpa = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def texto(p):
    b = p.read_bytes()
    try:
        return b.decode("utf-8")
    except UnicodeDecodeError:
        return b.decode("cp1252", "replace")


def celulas(t):
    for tb in re.findall(r"(?s)<table.*?</table>", t):
        yield [[limpa(c) for c in re.findall(r"(?s)<t[dh].*?</t[dh]>", r)] for r in re.findall(r"(?s)<tr.*?</tr>", tb)]


lista = {}
for r in re.findall(r"(?s)<tr.*?</tr>", texto(raiz / "bronze/mt_todos_jogadores.html")):
    m = re.search(r"/jogador-do-corinthians/([^\"/]+)", r)
    c = [limpa(x) for x in re.findall(r"(?s)<td.*?</td>", r)]
    if m and len(c) >= 4 and c[-3].isdigit() and c[-2].isdigit():
        lista[m[1]] = (int(c[-3]), int(c[-2]))

linhas = []
for p in sorted((raiz / "bronze").glob("mt_perfil_*.html")):
    slug = p.stem.removeprefix("mt_perfil_")
    t = texto(p)
    anos, comp = [], []
    for tab in celulas(t):
        for c in tab:
            if len(c) >= 6 and re.fullmatch(r"(19|20)\d\d", c[0]):
                anos.append([int(x or 0) if x.isdigit() else None for x in c[:6]])
            elif len(c) == 5 and c[1].isdigit() and c[2].isdigit():
                comp.append((c[0], int(c[1]), int(c[2])))
    x = limpa(re.sub(r"(?s)<(script|style).*?</\1>", "", t))
    pega = lambda rx: (lambda m: int(m[1]) if m else None)(re.search(rx, x))
    pagina = (
        pega(r"Jogos pelo Corinthians: (\d+)"),
        pega(r"Gols de .{1,40}? pelo Corinthians: (\d+)"),
        pega(r"Assistências de .{1,40}?: (\d+)"),
    )
    soma = tuple(sum(a[i] for a in anos) for i in (1, 2, 3))
    s_comp = (sum(c[1] for c in comp), sum(c[2] for c in comp))
    # alguns perfis não trazem o total de assistências: nesse caso só jogos e gols são conferidos
    ok = bool(anos) and soma[:2] == pagina[:2] == lista.get(slug) and pagina[2] in (None, soma[2])
    fora = (pagina[0] - s_comp[0], pagina[1] - s_comp[1])  # jogos e gols que a tabela por competição não mostra
    print(
        slug,
        "OK" if ok else "DIFERENÇA",
        "| página",
        pagina,
        "| anos",
        soma,
        "| competições",
        s_comp,
        "sem competição",
        fora,
        "| lista",
        lista.get(slug),
        "| titular",
        pega(r"Jogos como titular: (\d+)"),
    )
    for a in sorted(anos):
        print("   ", *a[:4])
    print("   ", comp)
    linhas += [[slug, *a[:4], "ok" if ok else "conferir"] for a in sorted(anos)]
with open(raiz / "silver_perfis_por_ano.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow("slug ano jogos gols assistencias conferencia".split())
    w.writerows(linhas)

# Base do século: só 2001 em diante, somando os três do piloto que não vieram de página salva
seculo = [[*l[:5], "perfil salvo"] for l in linhas if l[1] >= 2001 and l[5] == "ok"]
tem = {l[0] for l in linhas}
with open(raiz / "piloto_10_por_ano.csv", encoding="utf-8-sig") as f:
    seculo += [
        [r["slug"], int(r["ano"]), r["jogos"], r["gols"], r["assistencias"], r["origem"]]
        for r in csv.DictReader(f)
        if r["slug"] not in tem
    ]
with open(raiz / "silver_seculo_por_ano.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow("slug ano jogos gols assistencias origem".split())
    w.writerows(sorted(seculo, key=lambda l: (l[0], int(l[1]))))
print("fora do século:", sorted(tem - {l[0] for l in seculo}))

"""Lista de atacantes desde 2001: une a lista do Meu Timão a três fontes de posição.
Ordem: perfil do Meu Timão > cartões do dataset de Adão Duque (2014+) > Wikidata. Dúvida vira 'conferir', nunca palpite."""

import csv, html, re, unicodedata, collections, datetime as dt
from pathlib import Path

raiz = Path(__file__).resolve().parent.parent
B = raiz / "bronze"
PART = {"de", "da", "do", "dos", "das", "e", "junior", "silva", "santos", "souza", "oliveira"}
toks = lambda s: [
    w
    for w in re.sub(r"[^a-z ]", " ", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()).split()
    if len(w) > 1
]
limpa = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def texto(p):
    b = p.read_bytes()
    try:
        return b.decode("utf-8")
    except UnicodeDecodeError:
        return b.decode("cp1252", "replace")


def data(s):
    try:
        return dt.date.fromisoformat(s)
    except ValueError:
        return None


mt = []
for r in re.findall(r"(?s)<tr.*?</tr>", texto(B / "mt_todos_jogadores.html")):
    s = re.search(r'/jogador-do-corinthians/([^"/]+)"[^>]*>(.*?)</a>', r, re.S)
    c = [limpa(x) for x in re.findall(r"(?s)<td.*?</td>", r)]
    if s and len(c) >= 5:
        ap = limpa(s[2])
        comp = c[-5][len(ap) :].strip() if c[-5].startswith(ap) else c[-5]
        mt.append(
            dict(
                slug=s[1],
                apelido=ap,
                nome=comp,
                nasc=data("-".join(reversed(c[-4].split("/")))),
                jogos=int(c[-3] or 0),
                gols=int(c[-2] or 0),
            )
        )

wd = {}
for r in csv.DictReader(open(B / "wikidata_corinthians.csv", encoding="utf-8")):
    d = wd.setdefault(
        r["p"].rsplit("/", 1)[1],
        dict(nome=r["pLabel"], nasc=data(r["nasc"][:10]), alt=r["alt"], foto=r["img"], pos=set(), ini=set(), fim=set()),
    )
    d["pos"] |= set(filter(None, r["pos"].split("|")))
    d["ini"].add(r["ini"][:4])
    d["fim"].add(r["fim"][:4])

perfil = {}
for p in B.glob("mt_perfil_*.html"):
    m = re.search(r"Posição: (\S+)", limpa(re.sub(r"(?s)<(script|style).*?</\1>", "", texto(p))))
    if m:
        perfil[p.stem.removeprefix("mt_perfil_")] = m[1].lower()

cart = collections.defaultdict(collections.Counter)
for r in csv.DictReader(open(B / "duque_cartoes.csv", encoding="utf-8-sig")):
    if r["clube"] == "Corinthians" and r["posicao"]:
        cart[r["atleta"]][r["posicao"]] += 1


def par_wd(j):
    n, a = set(toks(j["nome"])), set(toks(j["apelido"]))
    exato, perto = [], []
    for q, d in wd.items():
        w = set(toks(d["nome"]))
        comum = (n | a) & w
        if not comum or not j["nasc"] or not d["nasc"]:
            continue
        if j["nasc"] == d["nasc"]:
            exato.append(q)
        elif (len(comum - PART) >= 2 or a and a <= w and a - PART) and (
            abs((j["nasc"] - d["nasc"]).days) <= 366 or len(comum - PART) >= 3
        ):
            perto.append(q)
    c = exato or perto
    return (c[0], "data" if exato else "nome") if len(c) == 1 else (None, "ambíguo" if c else "")


def par_cart(j):
    n, a = toks(j["nome"]), toks(j["apelido"])
    if j["nasc"] and j["nasc"].year < 1974:
        return None
    c = [
        k
        for k in cart
        if toks(k) == a or toks(k) == n or (len(toks(k)) >= 2 and len(set(toks(k)) - PART) >= 2 and set(toks(k)) <= set(n + a))
    ]
    return c[0] if len(c) == 1 else None


# Meias mantidos no estudo por decisão do autor
MANTER = {"willian-borges", "jesse-lingard", "guilherme-biro", "gustavo-mantuan"}
ATQ = re.compile("forward|striker|winger|atacante", re.I)
sai, duv = [], []
for j in mt:
    q, como = par_wd(j)
    d = wd.get(q, {})
    k = par_cart(j)
    if j["slug"] in perfil:
        pos, fonte = perfil[j["slug"]], "perfil Meu Timão"
    elif k:
        pos, fonte = cart[k].most_common(1)[0][0], "cartões 2014+"
    elif d.get("pos"):
        pos, fonte = "|".join(sorted(d["pos"])), "wikidata"
    else:
        pos, fonte = "", ""
    fim = max(filter(None, d.get("fim", [])), default="")
    ini = min(filter(None, d.get("ini", [])), default="")
    recente = bool(k) or j["slug"] in perfil or max(fim, ini) >= "2001"
    linha = dict(
        slug=j["slug"],
        apelido=j["apelido"],
        nome=j["nome"],
        nascimento=j["nasc"] or "",
        jogos_total=j["jogos"],
        gols_total=j["gols"],
        posicao=pos,
        fonte_posicao=fonte,
        altura_cm=d.get("alt", "").replace(".0", ""),
        foto=d.get("foto", ""),
        wikidata=q or "",
        par=como,
        inicio_wd=ini,
        fim_wd=fim,
    )
    if recente and (ATQ.search(pos) or j["slug"] in MANTER):
        sai.append(linha)
    elif not pos and j["nasc"] and j["nasc"].year >= 1970:
        duv.append(linha)
for nome, L in (("silver_atacantes.csv", sai), ("conferir_posicao.csv", duv)):
    L.sort(key=lambda x: -x["gols_total"])
    with open(raiz / nome, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(L[0]))
        w.writeheader()
        w.writerows(L)
print("perfis", perfil)
print(
    "atacantes",
    len(sai),
    collections.Counter(x["fonte_posicao"] for x in sai),
    "altura",
    sum(bool(x["altura_cm"]) for x in sai),
    "foto",
    sum(bool(x["foto"]) for x in sai),
    "30+",
    sum(x["jogos_total"] >= 30 for x in sai),
)
print("pares por nome:", [(x["apelido"], x["nome"], wd[x["wikidata"]]["nome"]) for x in sai if x["par"] == "nome"])
print("top", [(x["apelido"], x["jogos_total"], x["gols_total"]) for x in sai[:22]])
print("novos cartões", [(x["apelido"], x["jogos_total"], x["gols_total"]) for x in sai if x["fonte_posicao"].startswith("cart")])
print(
    "conferir",
    len(duv),
    sum(x["jogos_total"] >= 30 for x in duv),
    [(x["apelido"], x["jogos_total"], x["gols_total"]) for x in duv[:40]],
)

import numpy as np, json, sys
from mh import *

nor = lambda a: a / np.maximum(1e-9, np.linalg.norm(a, axis=-1, keepdims=True))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# ossos do jogo. E = esquerda do jogador = +x
OS = ["quad", "tronco", "cab", "bE", "bD", "aE", "aD", "mE", "mD", "cE", "cD", "kE", "kD", "pE", "pD"]
IX = {n: i for i, n in enumerate(OS)}


def destino(n):
    s = "E" if n.endswith(".L") else "D" if n.endswith(".R") else ""
    b = n.split(".")[0]
    if b in ("root", "spine05") or b == "pelvis":
        return [("quad", 1)]
    if b == "spine04":
        return [("quad", 0.65), ("tronco", 0.35)]
    if b == "spine03":
        return [("quad", 0.25), ("tronco", 0.75)]
    if b in ("spine02", "spine01", "breast", "clavicle"):
        return [("tronco", 1)]
    if b == "shoulder01":
        return [("tronco", 0.6), ("b" + s, 0.4)]
    if b == "neck01":
        return [("tronco", 0.7), ("cab", 0.3)]
    if b == "neck02":
        return [("tronco", 0.4), ("cab", 0.6)]
    if b == "neck03":
        return [("cab", 0.9), ("tronco", 0.1)]
    if b.startswith("upperarm"):
        return [("b" + s, 1)]
    if b.startswith("lowerarm"):
        return [("a" + s, 1)]
    if b == "wrist" or b.startswith(("finger", "metacarpal")):
        return [("m" + s, 1)]
    if b.startswith("upperleg"):
        return [("c" + s, 1)]
    if b.startswith("lowerleg"):
        return [("k" + s, 1)]
    if b == "foot" or b.startswith("toe"):
        return [("p" + s, 1)]
    return [("cab", 1)]


NB = max(x for i in CB for x in F[i]) + 1
W = np.zeros((len(V), 15))
for n, l in json.load(open(D + "default_weights.mhw"))["weights"].items():
    if not l:
        continue
    a = np.array(l)
    ii = a[:, 0].astype(int)
    for d, p in destino(n):
        np.add.at(W[:, IX[d]], ii, a[:, 1] * p)
W = W / np.maximum(1e-9, W.sum(1, keepdims=True))
OB = 0.20
QB = 0.105
TR = 0.5


def canon(v):
    """leva a malha para o esqueleto do jogo: mesmas juntas para todos, com o volume de cada um"""
    b = v[:NB]
    s = 1.8 / (b[:, 1].max() - b[:, 1].min())
    v = v * s
    v = v - [0, v[:NB][:, 1].min(), 0]
    J = lambda n: junta(v, n)
    q0 = (J("l-upper-leg") + J("r-upper-leg")) / 2
    p0 = (J("l-shoulder") + J("r-shoulder")) / 2 + [0, 0.012, 0]
    q1 = np.array([0, 0.93, 0.0])
    p1 = q1 + [0, TR, 0]
    out = np.zeros_like(v)
    R = {"q": q1, "peito": p1}
    ey = np.array([0, 1.0, 0])
    M = {}

    def al(n, a0, b0, a1, l1):
        d = b0 - a0
        l = np.linalg.norm(d)
        u = d / l
        M[n] = lambda p, a0=a0, a1=a1, u=u, r=l1 / l: a1 + (p - a0) + np.outer((p - a0) @ u, u) * (r - 1)
        return a1 + u * l1

    def tro(p):
        t = (p[:, 1] - q0[1]) / (p0[1] - q0[1])
        c = q0[None] + t[:, None] * (p0 - q0)
        o = p - c
        o[:, 1] = 0
        return o + q1 + t[:, None] * (p1 - q1)

    M["quad"] = lambda p: np.where((p[:, 1] > q0[1])[:, None], tro(p), p - q0 + q1)
    M["tronco"] = lambda p: np.where((p[:, 1] < p0[1])[:, None], tro(p), p - p0 + p1)
    hc = J("l-eye") * [0, 1, 0] + [0, 0.004, 0.05 * 1]
    hc[2] = J("head")[2]
    cab = p1 + [0, 0.25, 0.03]
    M["cab"] = lambda p: p - hc + cab
    R["cab"] = cab
    R["dcab"] = cab - hc
    for s, l, x in (("E", "l-", 1), ("D", "r-", -1)):
        om = p1 + [x * OB, -0.012, 0]
        co = al("b" + s, J(l + "shoulder"), J(l + "elbow"), om, 0.28)
        ma = al("a" + s, J(l + "elbow"), J(l + "hand"), co, 0.27)
        h0 = J(l + "hand")
        M["m" + s] = lambda p, h0=h0, ma=ma: p - h0 + ma
        qd = q1 + [x * QB, 0, 0]
        jo = al("c" + s, J(l + "upper-leg"), J(l + "knee"), qd, 0.45)
        to = al("k" + s, J(l + "knee"), J(l + "ankle"), jo, 0.44)
        a0 = J(l + "ankle")
        M["p" + s] = lambda p, a0=a0, to=to: p - a0 + to
        R.update({"om" + s: om, "co" + s: co, "ma" + s: ma, "qd" + s: qd, "jo" + s: jo, "to" + s: to})
    for i, n in enumerate(OS):
        k = W[:, i] > 0
        if k.any():
            out[k] += W[k, i : i + 1] * M[n](v[k])
    # olhos: centro e raio do ajudante
    ol = {}
    for s, l in (("E", "l"), ("D", "r")):
        ii = sorted({x for f, g in zip(F, G) if g == "helper-%s-eye" % l for x in f})
        e = v[ii] - hc + cab
        ol[s] = ((e.max(0) + e.min(0)) / 2, float((e.max(0) - e.min(0)).max() / 2))
    R["olho"] = ol
    R["boca"] = junta(v, "mouth") - hc + cab
    return out, R


def normais(v, tris):
    n = np.zeros_like(v)
    a, b, c = v[tris[:, 0]], v[tris[:, 1]], v[tris[:, 2]]
    fn = np.cross(b - a, c - a)
    for i in range(3):
        np.add.at(n, tris[:, i], fn)
    return nor(n)


TRI = []
TUV = []
for i in CB:
    f, t = F[i], FT[i]
    for a in range(1, len(f) - 1):
        TRI.append((f[0], f[a], f[a + 1]))
        TUV.append((t[0], t[a], t[a + 1]))
TRI = np.array(TRI)
TUV = np.array(TUV)


def lados(p, R):
    """coordenada ao longo de cada membro (0 na primeira junta, 1 na segunda) e vetor radial"""
    o = {}
    for n, a, b in (("b", "om", "co"), ("a", "co", "ma"), ("c", "qd", "jo"), ("k", "jo", "to")):
        for s in "ED":
            A, B = R[a + s], R[b + s]
            u = B - A
            l = np.linalg.norm(u)
            u = u / l
            t = (p - A) @ u
            ra = p - A - np.outer(t, u)
            o[n + s] = (t / l, ra, np.linalg.norm(ra, axis=1), A, u, l)
    return o


GOLA = lambda z: 1.502 - 0.8 * np.clip(z, -0.05, 0.09)
OMB = lambda y: 0.162 + 0.14 * np.clip(y - 1.30, 0, 0.2)


def selec(v, R):
    """que faces formam cada peça de roupa e cada parte de pele (decidido uma vez, no corpo médio)"""
    p = v[:NB]
    L = lados(p, R)
    w = W[:NB]
    x, y, z = p.T
    S = {}
    arm = w[:, 3] + w[:, 4] + w[:, 5] + w[:, 6] + w[:, 7] + w[:, 8]
    leg = w[:, 9:].sum(1)
    tb = np.where(x > 0, L["bE"][0], L["bD"][0])
    ta = np.where(x > 0, L["aE"][0], L["aD"][0])
    tc = np.where(x > 0, L["cE"][0], L["cD"][0])
    tk = np.where(x > 0, L["kE"][0], L["kD"][0])
    noarm = (w[:, 3] + w[:, 4] > 0.5) | (w[:, 5] + w[:, 6] > 0.05)
    na = w[:, 5] + w[:, 6] > 0.5
    mao = w[:, 7] + w[:, 8] > 0.5
    rn = np.hypot(x, (z + 0.005))
    gola = (y > GOLA(z)) & (np.abs(x) < 0.15)
    costura = np.where(y > 1.285, np.abs(x) > OMB(y), noarm)
    tronco = (~costura) & (~mao) & (~na) & (w[:, 5] + w[:, 6] < 0.05) & (y > 0.845) & (~gola) & (w[:, 2] < 0.75)
    cu = lambda m, q="all": getattr(m[TRI], q)(1)
    nn = normais(p, TRI)
    S["camisa"] = np.where(cu(tronco) & (~cu(leg > 0.9)) & (~cu((y < 0.95) & (nn[:, 1] < -0.35) & (np.abs(x) < 0.09), "any")))[0]
    b1 = costura & (~na) & (~mao) & (~gola)
    S["manga"] = np.where(cu(tronco | b1 | na) & ~cu(tronco) & cu((tb < 0.62) & (~na) | tronco))[0]
    S["mangal"] = np.where(cu(tronco | b1 | na) & ~cu(tronco) & cu((ta < 0.93) | b1 | tronco))[0]
    cal = (y < 0.965) & (tc < 0.66) & (~mao) & (~na) & (~noarm) & (w[:, 11:].sum(1) < 0.3)
    S["calcao"] = np.where(cu(cal))[0]
    S["braco"] = np.where(cu((noarm | na) & ((tb > 0.45) | na) & (~mao) | mao) & ~cu(mao))[0]
    S["mao"] = np.where(cu(mao))[0]
    S["perna"] = np.where(cu((leg > 0.5) & (tc > 0.6) & (tk < 0.24) & (y > 0.3)))[0]
    pe = w[:, 13] + w[:, 14] > 0.5
    S["meia"] = np.where(cu((leg > 0.5) & (tk > 0.13) & (y > 0.07) & (tc > 0.6)))[0]
    S["cabeca"] = np.where(cu((w[:, 2] > 0.05) & (y > 1.42) & ((rn < 0.125) | (y > 1.54) | (w[:, 2] > 0.6))))[0]
    return S


def viz(tr):
    A = {}
    for a, b, c in tr:
        for i, j in ((a, b), (b, c), (c, a)):
            A.setdefault(i, set()).add(j)
            A.setdefault(j, set()).add(i)
    return A


_viz = {}


def alisa(p, tr, nome, n, lam=0.5, trava=None):
    if nome not in _viz:
        ids = np.unique(tr)
        A = viz(tr)
        m = max(len(A[i]) for i in ids)
        nb = np.array([(list(A[i]) * m)[:m] if 0 else list(A[i]) + [i] * (m - len(A[i])) for i in ids])
        ct = np.array([len(A[i]) for i in ids])
        # borda: aresta usada por um só triângulo
        from collections import Counter

        c = Counter(tuple(sorted(e)) for t in tr for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])))
        bo = np.zeros(NB, bool)
        for e, k in c.items():
            if k == 1:
                bo[list(e)] = True
        _viz[nome] = (ids, nb, ct, m, bo)
    ids, nb, ct, m, bo = _viz[nome]
    q = p.copy()
    liv = ~bo[ids]
    for _ in range(n):
        s = q[nb].sum(1) - q[ids] * (m - ct)[:, None]
        med = s / ct[:, None]
        d = (med - q[ids]) * lam
        # borda alisa só com a borda
        q[ids] += d * liv[:, None]
    return q


def pecas(v, R, S, goleiro=False, folga=1.0):
    """posição de cada vértice em cada peça, para um jogador"""
    p = v[:NB].copy()
    n = normais(p, TRI)
    w = W[:NB]
    x, y, z = p.T
    L = lados(p, R)
    P = {}

    def empurra(q, m):
        d = ((q - p) * n).sum(1)
        return q + n * np.maximum(0, m - d)[:, None]

    # ---- calção
    q = p + n * (0.012 - 0.007 * sm(0.86, 0.94, y))[:, None]
    for s, i in (("E", 9), ("D", 10)):
        t, ra, rr, A, u, l = L["c" + s]
        alv = np.maximum(rr + 0.012, 0.094 + 0.024 * np.clip(t, 0, 1))
        k = sm(0.4, 0.9, w[:, i]) * sm(0.0, 0.35, t)
        q = q * (1 - k[:, None]) + (A + np.outer(t * l, u) + ra / np.maximum(rr, 1e-6)[:, None] * alv[:, None]) * k[:, None]
    q = alisa(q, TRI[S["calcao"]], "cal", 10)
    q = empurra(q, 0.007)
    bo = _viz["cal"][4]
    for s, i in (("E", 9), ("D", 10)):
        t, ra, rr, A, u, l = L["c" + s]
        m = bo & (y < 0.86) & (np.sign(x) == (1 if s == "E" else -1))
        t1 = (q - A) @ u / l
        q[m] += np.outer((0.66 - t1[m]) * l, u)
    q = alisa(q, TRI[S["calcao"]], "cal", 2)
    P["calcao"] = q - n * (0.004 * sm(0.90, 0.95, y))[:, None]
    # ---- camisa: pano que cai do ponto mais saliente
    ids = np.unique(TRI[S["camisa"]])
    nt = 72
    ys = np.arange(0.80, 1.56, 0.01)
    H = np.zeros((len(ys), nt))
    zc = 0.0
    todos = np.where((w[:, 3:9].sum(1) < 0.25) & (y > 0.8) & (y < 1.56) & (w[:, 2] < 0.5) & (w[:, 9:].sum(1) < 0.95))[0]
    th = np.arctan2(x, z - zc)
    r = np.hypot(x, z - zc)
    bi = ((th / (2 * np.pi) + 0.5) * nt).astype(int) % nt
    by = np.clip(((y - 0.80) / 0.01).round().astype(int), 0, len(ys) - 1)
    for i in todos:
        H[by[i], bi[i]] = max(H[by[i], bi[i]], r[i])
    pc = P["calcao"][np.unique(TRI[S["calcao"]])]
    pc = pc[pc[:, 1] > 0.81]
    for i in range(len(pc)):
        a = int((np.arctan2(pc[i, 0], pc[i, 2]) / (2 * np.pi) + 0.5) * nt) % nt
        j = int(np.clip(round((pc[i, 1] - 0.80) / 0.01), 0, len(ys) - 1))
        H[j, a] = max(H[j, a], np.hypot(pc[i, 0], pc[i, 2]) - 0.002)
    for _ in range(4):  # preenche buracos
        Z = np.pad(H, ((1, 1), (0, 0)), "edge")
        viz_ = np.stack([np.roll(H, 1, 1), np.roll(H, -1, 1), Z[2:], Z[:-2]])
        cnt = (viz_ > 0).sum(0)
        H = np.where((H == 0) & (cnt > 0), viz_.sum(0) / np.maximum(cnt, 1), H)
    C = H + 0.012 * folga
    top = int((1.34 - 0.80) / 0.01)
    for i in range(top, -1, -1):
        C[i] = np.maximum(C[i], C[i + 1] - 0.0014)
    for _ in range(3):
        C = (np.roll(C, 1, 1) + 2 * C + np.roll(C, -1, 1)) / 4
    for _ in range(2):
        Z = np.pad(C, ((1, 1), (0, 0)), "edge")
        C = (Z[2:] + 2 * C + Z[:-2]) / 4
    f = (th / (2 * np.pi) + 0.5) * nt - 0.5
    i0 = np.floor(f).astype(int)
    a = f - i0
    g = np.clip((y - 0.80) / 0.01, 0, len(ys) - 1.001)
    j0 = g.astype(int)
    c = g - j0
    amo = lambda M: (
        (M[j0, i0 % nt] * (1 - a) + M[j0, (i0 + 1) % nt] * a) * (1 - c)
        + (M[j0 + 1, i0 % nt] * (1 - a) + M[j0 + 1, (i0 + 1) % nt] * a) * c
    )
    alvo = np.maximum(amo(C), r + 0.007 + 0.014 * (1 - sm(1.0, 1.06, y)))
    k = 1 - sm(1.30, 1.40, y)
    fora = p + n * (0.008 + 0.006 * (1 - sm(1.4, 1.5, y)) * folga)[:, None]
    e = alvo / np.maximum(r, 1e-6)
    dr = np.stack([x * e, y, (z - zc) * e + zc], 1)
    k = k * (1 - sm(0.0, 0.5, w[:, 3:9].sum(1)))
    cam = fora * (1 - k[:, None]) + dr * k[:, None]

    # ---- manga
    def mang(q, ate, longa):
        for s, i in (("E", 3), ("D", 4)):
            t, ra, rr, A, u, l = L["b" + s]
            wa = w[:, i]
            alv = (
                np.maximum(rr + 0.009, (0.0605 + 0.012 * np.clip(t, 0, 1)) if not longa else (0.062 - 0.012 * np.clip(t, 0, 1)))
                * 1.0
            )
            alv = np.maximum(alv, rr + 0.009)
            k = sm(0.35, 0.95, wa) * sm(0.02, 0.3, t)
            q = q * (1 - k[:, None]) + (A + np.outer(t * l, u) + ra / np.maximum(rr, 1e-6)[:, None] * alv[:, None]) * k[:, None]
            if longa:
                t2, ra2, r2, A2, u2, l2 = L["a" + s]
                wa = w[:, i + 2]
                k = sm(0.2, 0.8, wa)[:, None]
                alv = np.maximum(r2 + 0.007, 0.05 - 0.014 * np.clip(t2, 0, 1))
                q = q * (1 - k) + (A2 + np.outer(t2 * l2, u2) + ra2 / np.maximum(r2, 1e-6)[:, None] * alv[:, None]) * k
        return q

    tudo = np.concatenate([TRI[S["camisa"]], TRI[S["mangal" if goleiro else "manga"]]])
    q = mang(cam, 0.6, goleiro)
    nm = "cam" + str(goleiro)
    q = alisa(q, tudo, nm, 1)
    bo = _viz[nm][4] & np.isin(np.arange(NB), tudo)
    hem = bo & (y < 1.0)
    q[hem, 1] = 0.852
    for s, i, u0 in (("E", 5 if goleiro else 3, 0.0), ("D", 6 if goleiro else 4, 0.0)):
        t, ra, rr, A, u, l = L[("a" if goleiro else "b") + s]
        m = bo & (w[:, i] > 0.5) & (y < 1.40)
        tt = 1.03 if goleiro else 0.60
        t1 = (q - A) @ u / l
        q[m] += np.outer((tt - t1[m]) * l, u)
    m = bo & (y > 1.38) & (np.abs(x) < 0.16)
    for _ in range(12):
        ids, nb, ct, mx, _b = _viz[nm]
        lig = _b[nb] & m[nb] & (nb != ids[:, None])
        c2 = lig.sum(1)
        ok = m[ids] & (c2 > 0)
        med = (q[nb] * lig[:, :, None]).sum(1) / np.maximum(c2, 1)[:, None]
        q[ids[ok]] += (med[ok] - q[ids[ok]]) * 0.5
    q[m, 1] = q[m, 1] * 0.3 + GOLA(q[m, 2]) * 0.7
    q = alisa(q, tudo, nm, 6)
    q = empurra(q, 0.006)
    c1 = np.isin(np.arange(NB), TRI[S["camisa"]]) & np.isin(np.arange(NB), TRI[S["mangal" if goleiro else "manga"]])
    alv = np.sign(q[:, 0]) * OMB(q[:, 1])
    q[c1, 0] += np.clip(alv[c1] - q[c1, 0], -0.02, 0.02) * (q[c1, 1] > 1.28)
    q = empurra(q, 0.005)
    P["camisa"] = P["mangal" if goleiro else "manga"] = q
    # ---- meia e chuteira
    q = p + n * 0.0045
    q = empurra(alisa(q, TRI[S["meia"]], "mei", 4), 0.0035)
    bo = _viz["mei"][4]
    for s in "ED":
        t, ra, rr, A, u, l = L["k" + s]
        m = bo & (y > 0.3) & (np.sign(x) == (1 if s == "E" else -1))
        t1 = (q - A) @ u / l
        q[m] += np.outer((0.14 - t1[m]) * l, u)
    P["meia"] = q
    P["braco"] = P["perna"] = P["cabeca"] = p
    q = p.copy()
    if goleiro:
        for s, i in (("E", 7), ("D", 8)):
            k = w[:, i][:, None]
            h = R["ma" + s]
            u = nor(h - R["co" + s])
            q = q + ((p - h) * 0.2 + n * 0.006) * k
        q = alisa(q, TRI[S["mao"]], "mao", 3)
    P["mao"] = q
    return P


# peso real quando há fonte; nos outros, atleta de IMC comum. IMC medido pelo volume da malha (985 kg por m³)
ELENCO = {  # massa alvo (IMC), músculo, mistura do rosto, altura
    "Luizão": (24.6, 0.55, 0.25),
    "Nilmar": (22.0, 0.35, 0.55),
    "Herrera": (23.8, 0.5, 0.05),
    "Ronaldo": (30.9, 0.3, 0.5),
    "Liedson": (21.6, 0.35, 0.75),
    "Guerrero": (24.4, 0.75, 0.35),
    "Vagner Love": (24.6, 0.75, 0.95),
    "Jô": (24.0, 0.5, 0.9),
    "Yuri Alberto": (24.0, 0.6, 0.3),
    "Memphis Depay": (25.2, 1.0, 0.65),
    "cassio": (25.6, 0.7, 0.12),
    "marcador": (23.6, 0.5, 0.45),
    "Tévez": (23.6, 0.5, 0.45),
}
EXTRA = {
    "Ronaldo": {
        "stomach-pregnant-incr": 0.34,
        "stomach-tone-decr": 0.6,
        "head-fat-incr": 0.6,
        "neck-double-incr": 0.5,
        "neck-scale-horiz-incr": 0.4,
    },
    "cassio": {"neck-scale-horiz-incr": 0.3},
    "Liedson": {"head-fat-decr": 0.4},
    "Nilmar": {"head-fat-decr": 0.3},
}


def corpoj(n, p, m, a):
    v = corpo(p, m, a)
    for k, x in EXTRA.get(n, {}).items():
        v = v + x * T(k)
    return v


def imc(v):
    b = v[:NB]
    s = 1.8 / (b[:, 1].max() - b[:, 1].min())
    return volume(v) * s**3 * 985 / 1.8**2


def ajusta(al, m, a, n=""):
    lo, hi = -1.0, 2.0
    for _ in range(18):
        c = (lo + hi) / 2
        if imc(corpoj(n, c, m, a)) < al:
            lo = c
        else:
            hi = c
    return (lo + hi) / 2


if __name__ == "__main__":
    med, Rm = canon(corpo(0, 0.5, 0.4))
    S = selec(med, Rm)
    print({k: len(x) for k, x in S.items()})

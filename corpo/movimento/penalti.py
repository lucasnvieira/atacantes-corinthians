"""Acrescenta a jogo_animes.js o chute de pênalti captado com uma pessoa de verdade (acervo aberto da Carnegie Mellon, sujeitos 10 e 11).
O eixo da frente é a direção em que o pé de chute passa pela bola. O pé que apoia fica travado no ponto medido enquanto está no chão.
Uso: python penalti.py entrada/jogo_animes.js saida/jogo_animes.js [captura=10_05] [giro=24]"""

import sys, os, re, json, base64, struct
import numpy as np
import duplas as Z
from bvh import ler, fk

ANTES, DEPOIS = 1.5, 0.8
FPS = 120
ATRASO = 1  # o toque fica 8 ms depois do pico de velocidade do pé, com a bola à frente do pé de apoio
LADO = 0.03  # a bola encosta no lado de dentro do peito do pé, perto do tornozelo
RAIO, PEITO_PE = 0.11, 0.035  # raio da bola e meia altura do pé, em metros
# rumo da corrida: a captura vem quase reta; nos vídeos, a corrida chega de lado. O corpo inteiro gira em volta da bola
GIRO = 24
# a corrida começa mais de lado do que o chute: no último passo, com o pé de chute no ar e antes de o apoio pousar, o quadril vira para o gol
GIRO_CORRIDA = 8
SINAL = -1


def vira(t):
    u = np.clip((t + 0.31) / 0.18, 0, 1)
    return np.radians(GIRO_CORRIDA) * (1 - u * u * (3 - 2 * u))


# ritmo: tempo no jogo (s, zero no toque) -> tempo na captura. Quem foi captado corre mais devagar do que um profissional;
# o último passo fica cerca de 1,4 vez mais rápido, sem mudança brusca (um ajuste mais forte dava um tranco no quadril). O pouso do apoio fica em -0,12 s, como no vídeo
RITMO = [
    (-1.0, -1.36),
    (-0.8, -1.09),
    (-0.5, -0.675),
    (-0.3, -0.395),
    (-0.2, -0.255),
    (-0.117, -0.14),
    (-0.05, -0.055),
    (0, 0),
    (0.1, 0.1),
    (0.3, 0.29),
    (0.6, 0.57),
    (0.9, 0.8),
]


def ritmo(t):
    return curva(t, *map(np.array, zip(*RITMO)))


def curva(t, x, y):
    h = np.diff(x)
    d = np.diff(y) / h
    m = np.r_[
        d[0],
        [
            0 if a * b <= 0 else 3 * (h1 + h0) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b)
            for a, b, h0, h1 in zip(d[:-1], d[1:], h[:-1], h[1:])
        ],
        d[-1],
    ]  # curva sem voltas (Fritsch e Carlson)
    i = int(np.clip(np.searchsorted(x, t) - 1, 0, len(h) - 1))
    u = np.clip((t - x[i]) / h[i], 0, 1)
    return (
        y[i] * (1 + 2 * u) * (1 - u) ** 2
        + y[i + 1] * u * u * (3 - 2 * u)
        + h[i] * (m[i] * u * (1 - u) ** 2 - m[i + 1] * u * u * (1 - u))
    )


# giros pequenos (graus) só da perna de chute, achados por testes/ajusta_pose.js contra a silhueta do vídeo
AJ = {
    float(t) / 1000: v
    for t, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "penalti_ajuste.json"))).items()
}


def ajuste(t, j, solta):
    x = np.array([-0.6, *sorted(AJ), 0.5])
    g = np.array(
        [
            curva(t, x, np.array([0, *[AJ[k].get(str(j), [0, 0, 0])[e] for k in sorted(AJ)], 0.0])) if x[0] < t < x[-1] else 0
            for e in range(3)
        ],
        float,
    )
    if j >= 10:
        g = g * np.clip((t - solta) / 0.06, 0, 1)  # a perna de chute só recebe ajuste depois de sair do chão
    a = np.radians(g)
    n = np.linalg.norm(a)
    return np.array([*(a / n * np.sin(n / 2)), np.cos(n / 2)]) if n > 1e-9 else np.array([0, 0, 0, 1.0])


def dobra(a, b, l1, l2, d):
    v = b - a
    l = min(np.linalg.norm(v), l1 + l2 - 0.004)
    u = v / np.linalg.norm(v)
    x = (l1 * l1 - l2 * l2 + l * l) / (2 * l)
    h = np.sqrt(max(0, l1 * l1 - x * x))
    w = d - u * (d @ u)
    w /= np.linalg.norm(w)
    return a + u * x + w * h, a + u * l


def apoios(P, lim=0.55, minimo=0.07):
    """trechos em que o tornozelo quase não anda e está baixo"""
    v = np.r_[0, np.linalg.norm(np.diff(P[:, :2], axis=0), axis=1) * FPS]
    ok = (v < lim) & (P[:, 2] < np.percentile(P[:, 2], 5) + 0.05)
    S = []
    i = 0
    while i < len(ok):
        if ok[i]:
            j = i
            while j < len(ok) and ok[j]:
                j += 1
            if (j - i) / FPS >= minimo:
                S.append((i, j - 1))
            i = j
        else:
            i += 1
    return S


def gera(cap, fala=print):
    Z.suave.__defaults__ = (1.3,)
    X = fk(*ler(cap))
    per = np.linalg.norm(X["LeftUpLeg"][30] - X["LeftLeg"][30]) + np.linalg.norm(X["LeftLeg"][30] - X["LeftFoot"][30])
    s = 0.89 / per
    T = X["RightToeBase"]
    v = np.linalg.norm(T[2:] - T[:-2], axis=1) * s * FPS / 2
    j = int(v[5:-5].argmax()) + 6 + ATRASO
    f = T[j] - T[j - 4]
    f = Z.un(f * [1, 0, 1])
    up = np.array([0, 1.0, 0])
    r = np.cross(f, up)
    a = np.radians(GIRO)
    f = f * np.cos(a) - r * np.sin(a)
    r = np.cross(f, up)
    Mf = np.stack([-r, -f, up])
    i0, i1 = max(0, j - round(ANTES * FPS)), min(len(T) - 1, j + round(DEPOIS * FPS))
    o = Mf @ (X["Hips"][i0] * [1, 0, 1])
    H, q = Z.pessoa(X, Mf, o, s, i0, i1)
    P = Z.monta(H, q)
    c = j - i0
    # altura: o pé mais baixo encosta no chão (tornozelo a 8 cm), e o resto segue o que foi medido
    cp = np.minimum(X["LeftFoot"][i0:i1, 1], X["RightFoot"][i0:i1, 1]) * s
    alvo = 0.08 + np.clip(cp - np.percentile(cp, 10), 0, 0.12)
    m = np.minimum(P["toE"][:, 2], P["toD"][:, 2])
    H[:, 2] += Z.suave((alvo - m)[:, None], 6)[:, 0]
    P = Z.monta(H, q)
    # pés travados nos trechos de apoio medidos na captura, com entrada e saída suaves
    e = lambda R, w: R @ np.array(w, float)
    R0 = Z.qR(q[0])
    lados = {"E": (1, "Left", 7), "D": (-1, "Right", 10)}
    info = {}
    for L, (x, nome, a) in lados.items():
        med = (X[nome + "Foot"][i0:i1] * s) @ Mf.T
        S = apoios(med)
        A = P["to" + L]
        d = np.zeros((len(A), 3))
        w = np.zeros(len(A))
        info[L] = S
        for i, k in S:
            pos = A[i : k + 1].mean(0)
            pos[2] = 0.08
            if L == "E" and i <= c <= k:
                pos = A[c].copy()
                pos[2] = 0.08
            for n in range(max(0, i - 8), min(len(A), k + 9)):
                g = 1 if i <= n <= k else 1 - (i - n if n < i else n - k) / 9
                g = g * g * (3 - 2 * g)
                if g > w[n]:
                    w[n] = g
                    d[n] = (pos - A[min(max(n, i), k)] if not i <= n <= k else pos - A[n]) * g
        RF = R0 @ Z.qR(q[a]) @ Z.qR(q[a + 1]) @ Z.qR(q[a + 2])
        h = H + x * 0.1 * e(R0, [1, 0, 0])
        J = h + 0.45 * e(R0 @ Z.qR(q[a]), [0, 0, -1])
        jo = []
        to = []
        for n in range(len(A)):
            alv = A[n] + d[n]
            alv[2] = max(alv[2], 0.075)
            u, t = dobra(h[n], alv, 0.45, 0.44, J[n] - (h[n] + A[n]) / 2 + e(R0[n], [0, -1, 0]) * 0.02)
            jo.append(u)
            to.append(t)
        jo, to = np.array(jo), np.array(to)
        TT = lambda M: np.swapaxes(M, 1, 2)
        A1 = Z.arco(np.einsum("nji,nj->ni", R0, jo - h))
        RA = R0 @ Z.qR(A1)
        B1 = Z.arco(np.einsum("nji,nj->ni", RA, to - jo))
        RB = RA @ Z.qR(B1)
        q[a], q[a + 1], q[a + 2] = A1, B1, Z.mq(TT(RB) @ RF)
        info["pf" + L] = e(RF, [0, -1, 0])
    P = Z.monta(H, q)
    to, pf = P["toD"][c], info["pfD"][c]
    # bola no chão, encostada no peito do pé no instante do toque
    best = min(
        (
            (
                abs(
                    min(
                        np.linalg.norm(
                            np.array([to[0] + g * pf[0], -(to[1] + g * pf[1]) + 0, to[2] + g * pf[2]])
                            - np.array([to[0] + LADO * pf[0], y, RAIO])
                        )
                        for g in np.linspace(0, 0.17, 18)
                    )
                    - (RAIO + PEITO_PE)
                ),
                y,
            )
            for y in np.arange(-to[1] + 0.02, -to[1] + 0.45, 0.002)
        )
    )
    bola = (to[0] + LADO * pf[0], best[1])
    ap = [z for z in info["E"] if z[0] <= c <= z[1]]
    pe = P["toE"][c]
    fala(
        cap,
        "toque",
        round(c / FPS, 3),
        "pé %.1f m/s" % v[j - 1],
        "apoio de %s ms" % [(round((a - c) / 0.12), round((b - c) / 0.12)) for a, b in ap],
        "pé de apoio: %.0f cm ao lado, tornozelo %.0f cm atrás" % (abs(pe[0] - bola[0]) * 100, (bola[1] + pe[1]) * 100),
        "anda 50 ms antes %.1f mm" % (1000 * np.linalg.norm(P["toE"][c] - P["toE"][c - 6])),
        "quadril no início",
        H[0].round(2),
        "no toque",
        H[c].round(2),
        "direção",
        np.degrees(np.arctan2(H[c, 0] - H[0, 0], -(H[c, 1] - H[0, 1]))).round(0),
    )
    return H, q, P, c, bola, info


if __name__ == "__main__":
    ent, sai = sys.argv[1:3]
    cap = sys.argv[3] if len(sys.argv) > 3 else "10_05"
    L = open(ent).read()
    I = json.loads(re.search(r'const MOVIMENTOS=\{i:(\{.*?\}),d:"', L).group(1))
    D = bytearray(base64.b64decode(re.search(r'd:"([^"]+)"', L).group(1)))
    if "penalti" in I:
        a, n = I.pop("penalti")[:2]
        assert a + n == len(D) // 110
        D = D[: a * 110]
    GIRO = float(sys.argv[4]) if len(sys.argv) > 4 else GIRO
    H, q, P, c, b, info = gera(cap)
    n0 = len(D) // 110
    ct = -RITMO[0][0]
    n = round((ct + RITMO[-1][0]) * 50) + 1
    fim = [b for a, b in info["D"] if b < c][-1]
    solta = min((i * 0.02 - ct for i in range(n) if c + ritmo(i * 0.02 - ct) * FPS > fim), default=-0.4)
    print("perna de chute sai do chão em %.2f s" % solta)
    for i in range(n):
        t = i * 0.02 - ct
        f = min(len(H) - 1, max(0, c + ritmo(i * 0.02 - ct) * FPS))
        v = Z.pega(H, f) - [0, 0, 1]
        a = SINAL * vira(t)
        d = v[:2] - [b[0], -b[1]]
        v[:2] = [b[0] + d[0] * np.cos(a) - d[1] * np.sin(a), -b[1] + d[0] * np.sin(a) + d[1] * np.cos(a)]
        y0 = np.array([0, 0, np.sin(a / 2), np.cos(a / 2)])
        D += struct.pack("<3h", *[int(np.clip(round(x * 6000), -32767, 32767)) for x in v])
        for j, z in enumerate(q):
            w = Z.qm(Z.pega(z, f), ajuste(t, j, solta))
            D += struct.pack("<4h", *[int(round(x * 32000)) for x in (Z.qm(y0, w) if j == 0 else w)])
    I["penalti"] = [n0, n, [round(ct, 3), round(-b[0], 3), RAIO, round(b[1], 3)]]
    a = L.index("const MOVIMENTOS=")
    cab = L[:a]
    if "mocap.cs.cmu.edu" not in cab:
        cab = (
            cab.rstrip().removesuffix("*/").rstrip()
            + "\n   Corrida e chute do pênalti: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Gerado por corpo/movimento/penalti.py. */\n"
        )
    open(sai, "w").write(
        cab
        + "const MOVIMENTOS={i:"
        + json.dumps(I, separators=(",", ":"))
        + ',d:"'
        + base64.b64encode(bytes(D)).decode()
        + "\"};\nif(typeof module!=='undefined')module.exports=MOVIMENTOS;\n"
    )
    print("quadros", n, I["penalti"], "arquivo", len(L), "->", len(open(sai).read()))

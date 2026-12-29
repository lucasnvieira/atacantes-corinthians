"""Acrescenta a jogo_animes.js as cenas captadas com duas pessoas ao mesmo tempo (acervo aberto da Carnegie Mellon).
As duas pessoas dividem o mesmo chão: a origem é o quadril do artilheiro no primeiro quadro e a frente é a direção média dele.
Uso: python duplas.py entrada/jogo_animes.js saida/jogo_animes.js"""

import sys, re, json, base64, struct
import numpy as np
from bvh import ler, fk

# nome: artilheiro, companheiro, início e fim em segundos, contato (mão do companheiro, tempo inicial e final) ou None
# a rodada 11 usava 22_04, 22_05 e 22_07, que são cenas de CONSOLO (a pessoa abaixa a cabeça até 79 graus): não servem para gol
CENAS = {
    "toca": ("20_11", "21_11", 0.2, 1.76, "maos"),
    "baixa": ("20_12", "21_12", 0.14, 1.95, "maos"),
    "juntos": ("20_02", "21_02", 0.12, 1.91, None),
    "pulos": ("22_16", "23_16", 0.98, 2.9, None),
}
SO_B = set()
VELHAS = {"ombros", "lado", "mao"}
PULO = {"pulos": 0.4}


def un(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def mq(R):
    out = []
    for M in R:
        t = np.trace(M)
        if t > 0:
            s = np.sqrt(t + 1) * 2
            q = [(M[2, 1] - M[1, 2]) / s, (M[0, 2] - M[2, 0]) / s, (M[1, 0] - M[0, 1]) / s, 0.25 * s]
        else:
            i = int(np.argmax(np.diag(M)))
            j = (i + 1) % 3
            k = (i + 2) % 3
            s = np.sqrt(max(1e-9, 1 + M[i, i] - M[j, j] - M[k, k])) * 2
            q = [0] * 4
            q[i] = 0.25 * s
            q[j] = (M[j, i] + M[i, j]) / s
            q[k] = (M[k, i] + M[i, k]) / s
            q[3] = (M[k, j] - M[j, k]) / s
        out.append(q)
    return un(np.array(out))


def arco(d):  # giro mais curto que leva [0,0,-1] até d
    o = []
    for v in un(d):
        a = np.array([0, 0, -1.0])
        c = np.cross(a, v)
        w = 1 + a @ v
        o.append([1, 0, 0, 0] if w < 1e-6 else [*c, w])
    return un(np.array(o))


def qR(q):
    x, y, z, w = q.T
    return np.stack(
        [
            1 - 2 * (y * y + z * z),
            2 * (x * y - z * w),
            2 * (x * z + y * w),
            2 * (x * y + z * w),
            1 - 2 * (x * x + z * z),
            2 * (y * z - x * w),
            2 * (x * z - y * w),
            2 * (y * z + x * w),
            1 - 2 * (x * x + y * y),
        ],
        -1,
    ).reshape(-1, 3, 3)


C = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)  # colunas x,-z,y: eixos do arquivo vistos no corpo da captura


def suave(P, s=2.2):
    k = np.exp(-0.5 * (np.arange(-8, 9) / s) ** 2)
    k /= k.sum()
    return np.stack([np.convolve(np.pad(P[:, i], 8, "edge"), k, "valid") for i in range(P.shape[1])], 1)


def pessoa(X, Mf, o, s, i0, i1):
    v = lambda n: suave(X[n])[i0:i1] @ Mf.T
    R = lambda n: Mf @ X["R_" + n][i0:i1] @ C
    T = lambda M: np.swapaxes(M, 1, 2)
    R0, R1, R2 = R("Hips"), R("Spine1"), R("Head")
    q = [mq(R0), mq(T(R0) @ R1), mq(T(R1) @ R2)]
    # o tronco do jogo é uma linha só, do quadril ao pescoço: usa a direção medida e guarda o giro
    for L in ("Left", "Right"):
        a = v(L + "ForeArm") - v(L + "Arm")
        A = arco(np.einsum("nji,nj->ni", R1, a))
        RA = R1 @ qR(A)
        f = v(L + "Hand") - v(L + "ForeArm")
        q += [A, arco(np.einsum("nji,nj->ni", RA, f))]
    for L in ("Left", "Right"):
        a = v(L + "Leg") - v(L + "UpLeg")
        A = arco(np.einsum("nji,nj->ni", R0, a))
        RA = R0 @ qR(A)
        f = v(L + "Foot") - v(L + "Leg")
        B = arco(np.einsum("nji,nj->ni", RA, f))
        RB = RA @ qR(B)
        q += [A, B, mq(T(RB) @ R(L + "Foot"))]
    H = (v("Hips") - o) * s
    return H, q


def monta(H, q):  # mesmo esqueleto do jogo, em metros, no espaço do arquivo
    e = lambda R, w: R @ np.array(w, float)
    R0 = qR(q[0])
    R1 = R0 @ qR(q[1])
    P = {"q": H.copy()}
    pe = H + 0.13 * e(R0, [0, 0, 1]) + 0.37 * e(R1, [0, 0, 1])
    P["peito"] = pe
    for i, (L, x) in enumerate((("E", 1), ("D", -1))):
        O = pe + x * 0.2 * e(R1, [1, 0, 0]) - 0.012 * e(R1, [0, 0, 1])
        A = R1 @ qR(q[3 + 2 * i])
        B = A @ qR(q[4 + 2 * i])
        co = O + 0.28 * e(A, [0, 0, -1])
        P["om" + L] = O
        P["ma" + L] = co + 0.27 * e(B, [0, 0, -1])
        h = H + x * 0.1 * e(R0, [1, 0, 0])
        A = R0 @ qR(q[7 + 3 * i])
        B = A @ qR(q[8 + 3 * i])
        P["to" + L] = h + 0.45 * e(A, [0, 0, -1]) + 0.44 * e(B, [0, 0, -1])
    return P


def qm(a, b):
    x, y, z, w = a
    X, Y, Z, W = b
    return np.array(
        [
            w * X + x * W + y * Z - z * Y,
            w * Y - x * Z + y * W + z * X,
            w * Z + x * Y - y * X + z * W,
            w * W - x * X - y * Y - z * Z,
        ]
    )


def cabeca(q, base, k=0.6):
    # o marcador da cabeça tem um desvio fixo: tira a média da cena, guarda parte do movimento e soma a pose neutra do jogo
    q = np.array([v if v @ q[0] > 0 else -v for v in q])
    m = un(q.mean(0))
    c = m * [-1, -1, -1, 1]
    o = []
    for v in q:
        d = qm(c, v)
        d = d if d[3] > 0 else -d
        d = np.append(d[:3] * k, d[3])
        o.append(qm(base, d / np.linalg.norm(d)))
    return un(np.array(o))


BASE = None


def salto(S):
    # a gravação é um polichinelo: fecha as pernas (fica só a impulsão do joelho) e aproxima os dois, como quem pula abraçando a torcida
    for H, q in S:
        for a in (7, 10):
            z = np.array([v if v @ q[a][0] > 0 else -v for v in q[a]])
            r = np.abs(z @ np.array([0, 1, 0, 0]))  # componente de abertura lateral
            z[:, 1] *= 0.22
            q[a] = un(z)
    S[1][0][:, 0] += np.sign(S[0][0][:, 0].mean() - S[1][0][:, 0].mean()) * 0.5
    return S


def gera(nome):
    a, b, t0, t1, ct = CENAS[nome]
    X = [fk(*ler(n)) for n in (a, b)]
    i0, i1 = round(t0 * 120), round(t1 * 120) + 1
    for Y in X:
        i1 = min(i1, len(Y["Hips"]) - 1)
    per = [
        np.linalg.norm(Y["LeftUpLeg"][30] - Y["LeftLeg"][30]) + np.linalg.norm(Y["LeftLeg"][30] - Y["LeftFoot"][30]) for Y in X
    ]
    s = 0.89 / np.mean(per)
    f = un(np.mean(un(X[0]["R_Hips"][i0:i1, :, 2] * [1, 0, 1]), 0))
    up = np.array([0, 1.0, 0])
    r = np.cross(f, up)
    Mf = np.stack([-r, -f, up])
    o = Mf @ (X[0]["Hips"][i0] * [1, 0, 1])
    S = []
    for Y in X:
        H, q = pessoa(Y, Mf, o, s, i0, i1)
        P = monta(H, q)
        cap = np.minimum(suave(Y["LeftFoot"])[i0:i1, 1], suave(Y["RightFoot"])[i0:i1, 1])
        alvo = 0.08 + np.clip((cap - np.percentile(cap, 10)) * s, 0, PULO.get(nome, 0.1))
        m = np.minimum(P["toE"][:, 2], P["toD"][:, 2])
        H[:, 2] += suave((alvo - m)[:, None])[:, 0]
        q[2] = cabeca(q[2], BASE)
        S.append([H, q])
    A, B = [monta(*z) for z in S]
    if ct is None:
        pass
    elif ct != "maos":
        j0, j1 = round((ct[1] - t0) * 120), round((ct[2] - t0) * 120)
        tot = []
        for h in ct[0]:
            m = B["ma" + ("E" if h == "L" else "D")]
            d = [np.linalg.norm(m - A["om" + k], axis=1)[j0:j1].mean() for k in "ED"]
            k = "ED"[int(np.argmin(d))]
            if nome == "lado":
                k = "ED"[int(np.argmax(d))]  # o braço passa pelas costas até o ombro de lá
            alv = A["om" + k] + [0, 0, 0.075]
            tot.append((alv - m)[j0:j1].mean(0))
            print(
                "  ",
                nome,
                h,
                "ombro",
                k,
                "falta",
                tot[-1].round(3),
                "distância",
                np.linalg.norm(alv - m, axis=1)[j0:j1].mean().round(3),
            )
        dx = np.mean(tot, 0)
        dx[2] = 0
        S[1][0] += dx * min(1, 0.25 / max(0.01, np.linalg.norm(dx)))
        B = monta(*S[1])
        for h in ct[0]:
            m = B["ma" + ("E" if h == "L" else "D")]
            d = [np.linalg.norm(m - A["om" + k] - [0, 0, 0.075], axis=1)[j0:j1] for k in "ED"]
            print("   depois", h, [(x.mean().round(3), x.max().round(3)) for x in d])
    else:
        d = np.linalg.norm(A["maD"] - B["maD"], axis=1)
        j = int(d.argmin())
        dx = (A["maD"] - B["maD"])[j]
        print("  ", nome, "mãos a", d[j].round(3), "em", round(j / 120, 2), dx.round(3))
        CONT[nome] = round(j / 120, 2)
        dx[2] = 0
        S[1][0] += dx * 0.85
        B = monta(*S[1])
    print(
        nome,
        "quadris",
        np.linalg.norm((A["q"] - B["q"])[:, :2], axis=1)[::40].round(2),
        "escala",
        round(s, 3),
        "peito",
        np.linalg.norm((A["peito"] - B["peito"])[:, :2], axis=1).min().round(2),
    )
    if nome == "juntos":
        S[1][0][:, 0] -= np.sign((S[1][0] - S[0][0])[:, 0].mean()) * 0.12
    return salto(S) if nome == "pulos" else S


CONT = {}


def pega(z, k):
    i = int(k)
    t = k - i
    j = min(i + 1, len(z) - 1)
    b = z[j]
    if z.shape[1] == 4 and z[i] @ b < 0:
        b = -b
    v = z[i] * (1 - t) + b * t
    return v / np.linalg.norm(v) if z.shape[1] == 4 else v


if __name__ == "__main__":
    L = open(sys.argv[1]).read()
    I = json.loads(re.search(r'const MOVIMENTOS=\{i:(\{.*?\}),d:"', L).group(1))
    D = bytearray(base64.b64decode(re.search(r'd:"([^"]+)"', L).group(1)))
    for n in list(I):
        if n[:-1] in CENAS or n[:-1] in VELHAS and n[-1] in "12":
            del I[n]
    i0, nq = I["trota"][:2]
    Q = [np.array(struct.unpack_from("<4h", D, (i0 + i) * 110 + 6 + 16), float) for i in range(nq)]
    BASE = un(sum(v if v @ Q[0] > 0 else -v for v in Q))
    n0 = max(a[0] + a[1] for a in I.values())
    D = D[: n0 * 110]
    ini = len(D)
    for nome in CENAS:
        for k, (H, q) in enumerate(gera(nome)):
            if nome in SO_B and k == 0:
                continue
            n = int((len(H) - 1) / 2.4) + 1
            for i in range(n):
                f = i * 2.4
                v = pega(H, f) - [0, 0, 1]
                D += struct.pack("<3h", *[int(np.clip(round(x * 6000), -32767, 32767)) for x in v])
                for z in q:
                    D += struct.pack("<4h", *[int(round(x * 32000)) for x in pega(z, f)])
            I[nome + str(k + 1)] = [n0, n]
            n0 += n
    print("novos bytes", len(D) - ini, "contatos", CONT)
    cab = "/* Movimentos de futebol do Gameplay Football, de Bastiaan Konings Schuiling (domínio público, Unlicense), o motor aberto usado no Google Research Football. Gerado por corpo/movimento/exporta.py.\n   Cenas de duas pessoas: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Conversão para BVH de Bruce Hahne. Gerado por corpo/movimento/duplas.py. */\n"
    open(sys.argv[2], "w").write(
        cab
        + "const MOVIMENTOS={i:"
        + json.dumps(I, separators=(",", ":"))
        + ',d:"'
        + base64.b64encode(bytes(D)).decode()
        + "\"};\nif(typeof module!=='undefined')module.exports=MOVIMENTOS;\n"
    )

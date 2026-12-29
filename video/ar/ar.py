"""Túnel de vento em miniatura: o ar em volta de uma bola, em 3D.

Método de Boltzmann em rede (D3Q19) com modelo de turbulência de Smagorinsky.
O ar entra pela esquerda. A bola fica parada e o ar passa, como em um túnel de vento.
Casos: lisa (sem giro), giro (efeito), cadarco (costura saliente de um lado, sem giro).
A escala é menor que a de um chute real: a figura explica o mecanismo, não mede a força.
Uso: python ar.py <caso> <pasta de saída> [passos]
"""

import sys, time, json, numpy as np, numba as nb

nx, ny, nz, D, U = 176, 88, 88, 26.0, 0.1
RE = 2500  # um chute real passa de 300 mil
cx, cy, cz, R = 46.0, (ny - 1) / 2 + 0.3, (nz - 1) / 2 + 0.2, D / 2
E = np.array([(x, y, z) for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1) if abs(x) + abs(y) + abs(z) < 3], np.int64)
W = np.array([{0: 1 / 3, 1: 1 / 18, 2: 1 / 36}[int(abs(e).sum())] for e in E], np.float32)
OP = np.array([[int((E == -e).all(1).argmax())][0] for e in E], np.int64)
Ef = E.astype(np.float32)
PULO = (E[:, 0] * ny * nz + E[:, 1] * nz + E[:, 2]) * 19  # distância na memória até o vizinho de cada direção
F0, F1, F3, F45, F15, F05 = map(np.float32, (0, 1, 3, 4.5, 1.5, 0.5))


@nb.njit(parallel=True, fastmath=True)
def passo(f, g, S, perto, esp, feU, wx, wy, wz, tau0, cs2):
    fz = np.zeros((nx, 3))
    f1 = f.reshape(-1)
    tau0 = np.float32(tau0)
    ct = np.float32(18 * 1.41421356 * cs2)
    for x in nb.prange(nx):
        q = np.empty(19, np.float32)
        fe = np.empty(19, np.float32)
        a = 0.0
        b = 0.0
        c = 0.0
        for y in range(ny):
            for z in range(nz):
                if S[x, y, z]:
                    continue
                r = np.float32(0)
                u = np.float32(0)
                v = np.float32(0)
                w = np.float32(0)
                if not perto[x, y, z]:
                    # longe da bola e das bordas, basta ler os vizinhos
                    m = ((x * ny + y) * nz + z) * 19
                    for i in range(19):
                        q[i] = f1[m - PULO[i] + i]
                else:
                    for i in range(19):
                        X = x - E[i, 0]
                        Y = y - E[i, 1]
                        Z = z - E[i, 2]
                        if X < 0:
                            X = 0
                        elif X >= nx:
                            X = nx - 1
                        if Y < 0:
                            Y = ny - 1
                        elif Y >= ny:
                            Y = 0
                        if Z < 0:
                            Z = nz - 1
                        elif Z >= nz:
                            Z = 0
                        if S[X, Y, Z]:
                            # a superfície devolve o ar e, se gira, arrasta o ar com ela
                            px = x - 0.5 * E[i, 0] - cx
                            py = y - 0.5 * E[i, 1] - cy
                            pz = z - 0.5 * E[i, 2] - cz
                            su = wy * pz - wz * py
                            sv = wz * px - wx * pz
                            sw = wx * py - wy * px
                            o = f[x, y, z, OP[i]]
                            h = o + 6 * W[i] * (E[i, 0] * su + E[i, 1] * sv + E[i, 2] * sw)
                            a -= (o + h) * E[i, 0]
                            b -= (o + h) * E[i, 1]
                            c -= (o + h) * E[i, 2]
                            q[i] = h
                        else:
                            q[i] = f[X, Y, Z, i]
                for i in range(19):
                    r += q[i]
                    u += q[i] * Ef[i, 0]
                    v += q[i] * Ef[i, 1]
                    w += q[i] * Ef[i, 2]
                u /= r
                v /= r
                w /= r
                if x == 0:
                    r = np.float32(1)
                    u = np.float32(U)
                    v = np.float32(0)
                    w = np.float32(0)
                k = F15 * (u * u + v * v + w * w)
                pxx = F0
                pyy = F0
                pzz = F0
                pxy = F0
                pxz = F0
                pyz = F0
                for i in range(19):
                    eu = F3 * (Ef[i, 0] * u + Ef[i, 1] * v + Ef[i, 2] * w)
                    fe[i] = W[i] * r * (F1 + eu + F05 * eu * eu - k)
                    n = q[i] - fe[i]
                    pxx += n * Ef[i, 0] * Ef[i, 0]
                    pyy += n * Ef[i, 1] * Ef[i, 1]
                    pzz += n * Ef[i, 2] * Ef[i, 2]
                    pxy += n * Ef[i, 0] * Ef[i, 1]
                    pxz += n * Ef[i, 0] * Ef[i, 2]
                    pyz += n * Ef[i, 1] * Ef[i, 2]
                if x == 0:
                    for i in range(19):
                        g[x, y, z, i] = fe[i]
                    continue
                Q = np.sqrt(pxx * pxx + pyy * pyy + pzz * pzz + (F1 + F1) * (pxy * pxy + pxz * pxz + pyz * pyz))
                t = F05 * (tau0 + np.sqrt(tau0 * tau0 + ct * Q / r))
                t = F1 - F1 / t
                # regularizado: guarda só a parte física do desvio, o que mantém a conta estável
                tr = (pxx + pyy + pzz) / F3
                e0 = esp[x, y, z]  # espuma nas bordas: absorve as ondas de som, que senão ficam batendo no túnel
                for i in range(19):
                    ex = Ef[i, 0]
                    ey = Ef[i, 1]
                    ez = Ef[i, 2]
                    h = (
                        F45
                        * W[i]
                        * (
                            pxx * ex * ex
                            + pyy * ey * ey
                            + pzz * ez * ez
                            + (F1 + F1) * (pxy * ex * ey + pxz * ex * ez + pyz * ey * ez)
                            - tr
                        )
                    )
                    h = fe[i] + t * h
                    g[x, y, z, i] = h if e0 == 0 else h + e0 * (feU[i] - h)
        fz[x, 0] = a
        fz[x, 1] = b
        fz[x, 2] = c
    return fz


@nb.njit(parallel=True, fastmath=True)
def campo(f, S, V):
    for x in nb.prange(nx // 2):
        for y in range(ny // 2):
            for z in range(nz // 2):
                X = 2 * x
                Y = 2 * y
                Z = 2 * z
                if S[X, Y, Z]:
                    V[x, y, z, :] = 0
                    continue
                r = 0.0
                u = 0.0
                v = 0.0
                w = 0.0
                for i in range(19):
                    q = f[X, Y, Z, i]
                    r += q
                    u += q * E[i, 0]
                    v += q * E[i, 1]
                    w += q * E[i, 2]
                V[x, y, z, 0] = u / r / U
                V[x, y, z, 1] = v / r / U
                V[x, y, z, 2] = w / r / U


if __name__ == "__main__":
    caso, saida = sys.argv[1:3]
    N = int(sys.argv[3]) if len(sys.argv) > 3 else 3400
    X, Y, Z = np.meshgrid(np.arange(nx), np.arange(ny), np.arange(nz), indexing="ij")
    d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2 + (Z - cz) ** 2)
    S = d < R
    if caso == "cadarco":
        # costura saliente em cima, um pouco à frente do ponto mais alto
        a = np.arctan2(Y - cy, -(X - cx))
        S |= (d < R + 2.6) & (np.abs(a - 1.25) < 0.13) & (np.abs(Z - cz) < R * 0.62)
    nu = U * D / RE
    tau = 3 * nu + 0.5
    giro = -0.55 * U / R if caso == "giro" else 0.0  # de baixo para cima: o topo da bola anda junto com o ar
    perto = np.zeros_like(S)
    perto[[0, -1]] = perto[:, [0, -1]] = perto[:, :, [0, -1]] = True
    for e in E:
        perto |= np.roll(S, e, (0, 1, 2))
    b = np.minimum(np.minimum(Y, ny - 1 - Y), np.minimum(Z, nz - 1 - Z))
    esp = 0.12 * np.clip((9 - b) / 9, 0, 1) ** 2
    esp = np.maximum(
        esp, np.maximum(0.12 * np.clip((9 - X) / 9, 0, 1) ** 2, 0.05 * np.clip((X - (nx - 13)) / 12, 0, 1) ** 2)
    ).astype(np.float32)
    feU = np.array([W[i] * (1 + 3 * E[i, 0] * U + 4.5 * (E[i, 0] * U) ** 2 - 1.5 * U * U) for i in range(19)], np.float32)
    f = np.empty((nx, ny, nz, 19), np.float32)
    for i in range(19):
        f[..., i] = W[i] * (1 + 3 * E[i, 0] * U + 4.5 * (E[i, 0] * U) ** 2 - 1.5 * U * U)
    g = f.copy()
    V = np.zeros((nx // 2, ny // 2, nz // 2, 3), np.float32)
    F = []
    t0 = time.time()
    ini = N - 200 * 8
    n = 0
    # empurrão pequeno no começo, para a esteira não ficar simétrica por acaso
    f[60:70, 40:50, 30:40] *= 1.01
    saidas = np.lib.format.open_memmap(saida + f"/{caso}.npy", "w+", np.float16, (200, nx // 2, ny // 2, nz // 2, 3))
    for k in range(N):
        F.append(passo(f, g, S, perto, esp, feU, 0.0, 0.0, giro, tau, 0.12**2).sum(0))
        f, g = g, f
        if k >= ini and (k - ini) % 8 == 0:
            campo(f, S, V)
            saidas[n] = V
            n += 1
        if k % 500 == 0:
            print(k, round(time.time() - t0), F[-1], float(np.abs(f).max()), flush=True)
    F = np.array(F) / (0.5 * U * U * np.pi * R * R)
    np.save(saida + f"/{caso}_forca.npy", F)
    m = F[ini:].mean(0)
    json.dump(
        dict(
            caso=caso,
            Re=RE,
            arrasto=round(float(m[0]), 3),
            cima=round(float(m[1]), 3),
            lado=round(float(m[2]), 3),
            seg=round(time.time() - t0),
        ),
        open(saida + f"/{caso}.json", "w"),
    )
    print(open(saida + f"/{caso}.json").read())

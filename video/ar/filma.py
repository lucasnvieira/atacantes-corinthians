"""Filma a fumaça levada pelo ar calculado em ar.py. A bola e a fumaça são desenhadas aqui, ponto a ponto.
Uso: python filma.py <caso> <pasta> <quadro inicial> <quadro final> <saída.mp4 ou foto.png> [largura]"""

import sys, subprocess, numpy as np, numba as nb
from ar import nx, ny, nz, cx, cy, cz, R, U

C = np.array([cx, cy, cz])
fi = (1 + 5**0.5) / 2
ICO = np.array(
    [(0, s, t * fi) for s in (-1, 1) for t in (-1, 1)]
    + [(s, t * fi, 0) for s in (-1, 1) for t in (-1, 1)]
    + [(t * fi, 0, s) for s in (-1, 1) for t in (-1, 1)],
    float,
)
ICO /= np.linalg.norm(ICO[0])
FAC = np.array(
    [a + b + c for i, a in enumerate(ICO) for j, b in enumerate(ICO[:i]) for c in ICO[:j] if min(a @ b, b @ c, a @ c) > 0.4]
)
FAC /= np.linalg.norm(FAC, axis=1)[:, None]
PAN = np.vstack([ICO, FAC])


@nb.njit(parallel=True, fastmath=True)
def leva(P, V0, V1, w, dt):
    "move cada ponto com a velocidade do ar onde ele está (interpolada no espaço e no tempo)"
    for i in nb.prange(len(P)):
        if P[i, 3] < 0:
            continue
        px, py, pz = P[i, 0] / 2, P[i, 1] / 2, P[i, 2] / 2
        a = int(px)
        b = int(py)
        c = int(pz)
        if a < 0 or b < 0 or c < 0 or a >= V0.shape[0] - 1 or b >= V0.shape[1] - 1 or c >= V0.shape[2] - 1:
            P[i, 3] = -1
            continue
        fx = px - a
        fy = py - b
        fz = pz - c
        v0 = 0.0
        v1 = 0.0
        v2 = 0.0
        for d in range(8):
            I = d & 1
            J = (d >> 1) & 1
            K = d >> 2
            q = (fx if I else 1 - fx) * (fy if J else 1 - fy) * (fz if K else 1 - fz)
            v0 += q * (V0[a + I, b + J, c + K, 0] * (1 - w) + V1[a + I, b + J, c + K, 0] * w)
            v1 += q * (V0[a + I, b + J, c + K, 1] * (1 - w) + V1[a + I, b + J, c + K, 1] * w)
            v2 += q * (V0[a + I, b + J, c + K, 2] * (1 - w) + V1[a + I, b + J, c + K, 2] * w)
        P[i, 0] += v0 * dt
        P[i, 1] += v1 * dt
        P[i, 2] += v2 * dt
        P[i, 4] = np.sqrt(v0 * v0 + v1 * v1 + v2 * v2)
        ex = P[i, 0] - cx
        ey = P[i, 1] - cy
        ez = P[i, 2] - cz
        d = np.sqrt(ex * ex + ey * ey + ez * ez)
        if d < R + 0.3:
            P[i, 0] = cx + ex / d * (R + 0.3)
            P[i, 1] = cy + ey / d * (R + 0.3)
            P[i, 2] = cz + ez / d * (R + 0.3)


@nb.njit(fastmath=True)
def pinta(B, B2, P, cam, M, foc, W, H, r0):
    for i in range(len(P)):
        if P[i, 3] < 0:
            continue
        d0 = P[i, 0] - cam[0]
        d1 = P[i, 1] - cam[1]
        d2 = P[i, 2] - cam[2]
        X = M[0, 0] * d0 + M[0, 1] * d1 + M[0, 2] * d2
        Y = M[1, 0] * d0 + M[1, 1] * d1 + M[1, 2] * d2
        Z = M[2, 0] * d0 + M[2, 1] * d1 + M[2, 2] * d2
        u = W / 2 + foc * X / Z
        v = H / 2 - foc * Y / Z
        # atrás da bola não aparece
        L = np.sqrt(d0 * d0 + d1 * d1 + d2 * d2)
        o0 = cx - cam[0]
        o1 = cy - cam[1]
        o2 = cz - cam[2]
        t = (d0 * o0 + d1 * o1 + d2 * o2) / L
        h = o0 * o0 + o1 * o1 + o2 * o2 - t * t
        if h < R * R * 0.985 and L > t:
            continue
        F = B2 if h < (R + 3) ** 2 and L < t else B  # o que passa na frente da bola é pintado depois dela
        s = P[i, 4]
        k = min(1.0, max(0.0, (s - 0.35) / 0.65))
        k = k * k * (3 - 2 * k)
        cr = 0.98
        cg = 0.16 + 0.78 * k
        cb = 0.22 + 0.74 * k
        a = P[i, 5] * (1.15 - 0.35 * k) * min(1.0, (nx - 4 - P[i, 0]) / 30) * (150 / Z) ** 2
        r = r0 * 150 / Z
        q = int(3 * r + 1)
        u0 = int(u)
        v0 = int(v)
        for y in range(max(0, v0 - q), min(H, v0 + q + 1)):
            for x in range(max(0, u0 - q), min(W, u0 + q + 1)):
                g = a * np.exp(-((x - u) ** 2 + (y - v) ** 2) / (2 * r * r))
                F[y, x, 0] += g * cr
                F[y, x, 1] += g * cg
                F[y, x, 2] += g * cb


@nb.njit(parallel=True, fastmath=True)
def bola(I, cam, M, foc, W, H, ang, lace, PAN, ox=0.5, oy=0.5):
    ca = np.cos(ang)
    sa = np.sin(ang)
    l = np.array([-0.45, 0.75, 0.62])
    l /= np.sqrt((l * l).sum())
    for y in nb.prange(H):
        for x in range(W):
            c0 = (x + ox - W / 2) / foc
            c1 = -(y + oy - H / 2) / foc
            d = np.array(
                [
                    M[0, 0] * c0 + M[1, 0] * c1 + M[2, 0],
                    M[0, 1] * c0 + M[1, 1] * c1 + M[2, 1],
                    M[0, 2] * c0 + M[1, 2] * c1 + M[2, 2],
                ]
            )
            d /= np.sqrt((d * d).sum())
            o0 = cx - cam[0]
            o1 = cy - cam[1]
            o2 = cz - cam[2]
            t = d[0] * o0 + d[1] * o1 + d[2] * o2
            h = o0 * o0 + o1 * o1 + o2 * o2 - t * t
            if h > (R + 3.2) ** 2:
                continue
            hit = False
            s = t - (R + 3.2)
            liso = True
            corda = False
            zi = 0.0
            for k in range(70):
                p0 = cam[0] + d[0] * s - cx
                p1 = cam[1] + d[1] * s - cy
                p2 = cam[2] + d[2] * s - cz
                e = np.sqrt(p0 * p0 + p1 * p1 + p2 * p2)
                D = e - R
                liso = True
                if lace:
                    # aba de couro levemente saliente e seis voltas de cadarço cruzando por cima
                    g = max(0.0, abs(np.arctan2(p1, -p0) - 1.25) * R - 1.5)
                    zi = round((p2 + 6.6) / 2.64) * 2.64 - 6.6
                    zi = min(6.6, max(-6.6, zi))
                    aba = (
                        np.sqrt(max(0.0, abs(e - R) - 0.5) ** 2 + max(0.0, g - 0.5) ** 2 + max(0.0, abs(p2) - R * 0.6) ** 2)
                        - 0.35
                    )
                    vol = np.sqrt((e - R - 1.3) ** 2 + max(0.0, g - 0.4) ** 2 + (p2 - zi) ** 2) - 0.55
                    if aba < D:
                        D = aba
                        liso = False
                        corda = False
                    if vol < D:
                        D = vol
                        liso = False
                        corda = True
                if D < 0.02:
                    hit = True
                    break
                s += D * 0.7 + 0.004
                if s > t + R:
                    break
            if not hit:
                a = max(0.0, 1 - (np.sqrt(h) - R) * foc / t) if not lace else 0.0
                if a <= 0:
                    continue
                p0 = cam[0] + d[0] * t - cx
                p1 = cam[1] + d[1] * t - cy
                p2 = cam[2] + d[2] * t - cz
                e = np.sqrt(p0 * p0 + p1 * p1 + p2 * p2)
                liso = True
            else:
                a = 1.0
            n0 = p0 / e
            n1 = p1 / e
            n2 = p2 / e
            q0 = ca * n0 + sa * n1
            q1 = -sa * n0 + ca * n1
            if lace:
                if liso:
                    # couro: gomos em faixas, como nas bolas costuradas
                    A = np.array([abs(n0), abs(n1), abs(n2)])
                    k = int(A.argmax())
                    b = (n1, n2, n0)[k] / A[k] * 1.5
                    f = min(abs(b - 0.5), abs(b + 0.5))
                    A.sort()
                    f = min(f, (A[2] - A[1]) * 1.2)
                    z = 0.55 + 0.45 * min(1.0, f / 0.045)
                    c = (0.62 * z, 0.36 * z, 0.17 * z)
                else:
                    c = (0.7, 0.66, 0.56) if corda else (0.3, 0.16, 0.07)
                    # a corda é redonda: a sombra segue a volta dela, não a da bola
                    if corda:
                        w = (p2 - zi) / 0.55
                        w = min(0.95, max(-0.95, w))
                        n2 = n2 * 0.4 + w * 0.8
                        h = np.sqrt(n0 * n0 + n1 * n1 + n2 * n2)
                        n0 /= h
                        n1 /= h
                        n2 /= h
            else:
                m1 = -2.0
                m2 = -2.0
                k = 0
                for i in range(32):
                    g = PAN[i, 0] * q0 + PAN[i, 1] * q1 + PAN[i, 2] * n2
                    g = np.arccos(min(1.0, g))
                    g = -(g * g - (0.1206 if i < 12 else 0.1666))
                    if g > m1:
                        m2 = m1
                        m1 = g
                        k = i
                    elif g > m2:
                        m2 = g
                z = min(1.0, (m1 - m2) / 0.045)
                b = 0.09 if k < 12 else 0.9
                b = b * z + 0.3 * b * (1 - z) + (0.0 if k >= 12 else 0.03) * (1 - z)
                c = (b, b, b)
            df = max(0.0, n0 * l[0] + n1 * l[1] + n2 * l[2])
            v0 = -d[0]
            v1 = -d[1]
            v2 = -d[2]
            h0 = l[0] + v0
            h1 = l[1] + v1
            h2 = l[2] + v2
            hh = np.sqrt(h0 * h0 + h1 * h1 + h2 * h2)
            sp = max(0.0, (n0 * h0 + n1 * h1 + n2 * h2) / hh) ** 48 * (0.3 if not lace else 0.12)
            rim = (1 - max(0.0, n0 * v0 + n1 * v1 + n2 * v2)) ** 3 * 0.25
            for k in range(3):
                I[y, x, k] = I[y, x, k] * (1 - a) + a * (c[k] * (0.16 + 0.95 * df) + sp + rim * 0.6)


def camera(t):
    az = np.radians(-24 + 16 * t)
    el = np.radians(13 - 3 * t)
    alvo = np.array([84.0, 44.0, 44.0])
    dist = 205.0
    cam = alvo + dist * np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)])
    f = (alvo - cam) / dist
    r = np.cross(f, [0, 1, 0])
    r /= np.linalg.norm(r)
    return cam, np.array([r, np.cross(r, f), f])


def sopra(a, larg):
    "tira a luz da fumaça em volta (brilho), em resolução baixa"
    from scipy.ndimage import gaussian_filter

    b = a[::4, ::4]
    b = gaussian_filter(b, (larg, larg, 0))
    return np.repeat(np.repeat(b, 4, 0), 4, 1)[: a.shape[0], : a.shape[1]]


if __name__ == "__main__":
    caso, pasta, a, b, sai = sys.argv[1:6]
    a = int(a)
    b = int(b)
    W = int(sys.argv[6]) if len(sys.argv) > 6 else 1920
    H = W * 9 // 16
    V = np.load(f"{pasta}/{caso}.npy", mmap_mode="r")
    Q = len(V)
    rng = np.random.default_rng(9)
    sub = 2
    # fios de fumaça: um leque vertical no meio e dois mais fracos ao lado
    fio = [(y, z, 1.0 if z == 0 else 0.4) for z in (0, -7, 7) for y in np.arange(-24, 24.1, 3.0)]
    fio = np.array(fio)
    por = 5
    P = np.full((len(fio) * por * 640, 6), -1.0, np.float64)
    cab = 0
    dt = 0.8 / sub
    foc = W * 1.32
    r0 = 0.95 * W / 1920
    foto = sai.endswith(".png")
    if not foto:
        ff = subprocess.Popen(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgb24",
                "-s",
                f"{W}x{H}",
                "-r",
                "30",
                "-i",
                "-",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-crf",
                "16",
                "-pix_fmt",
                "yuv420p",
                sai,
            ],
            stdin=subprocess.PIPE,
        )
    cache = {}
    GT = np.exp(-(np.arange(-5, 6) ** 2) / (2 * 1.7**2))
    GT = (GT / GT.sum()).astype(np.float32)

    def q(i):
        i = min(i, Q - 1)
        if i not in cache:
            for k in [k for k in cache if k < i - 1]:
                del cache[k]
            # média curta no tempo: tira o som que ecoa no túnel e deixa só o vento
            j = np.clip(np.arange(i - 5, i + 6), 0, Q - 1)
            cache[i] = np.tensordot(GT, np.asarray(V[j.min() : j.max() + 1], np.float32)[j - j.min()], 1).astype(np.float32)
        return cache[i]

    def nasce():
        global cab
        n = len(fio) * por
        s = slice(cab, cab + n)
        cab = (cab + n) % len(P)
        y = np.repeat(fio, por, 0)
        P[s, 0] = 2 + rng.random(n) * dt
        P[s, 1] = cy + y[:, 0] + rng.normal(0, 0.11, n)
        P[s, 2] = cz + y[:, 1] + rng.normal(0, 0.11, n)
        P[s, 3] = 1
        P[s, 4] = 1
        P[s, 5] = 0.55 * y[:, 2]

    # antes de filmar, enche o túnel de fumaça
    pre = 560
    for k in range(pre):
        nasce()
        leva(P, q(0), q(0), 0.0, dt)
    for k in range(a * sub, b * sub):
        i, w = divmod(k, sub)
        nasce()
        leva(P, q(i), q(i + 1), w / sub, dt)
        if foto and k < b * sub - 1:
            continue
        t = k / (Q * sub)
        cam, M = camera(t)
        B = np.zeros((H, W, 3), np.float32)
        B2 = B.copy()
        pinta(B, B2, P, cam, M, foc, W, H, r0)
        B += 0.35 * sopra(B, 3 * W / 1920)
        I = 1 - np.exp(-1.25 * B)
        yy = np.linspace(-1, 1, H)[:, None, None]
        I = I + (1 - I) * np.array([0.047, 0.047, 0.05]) * (1 - 0.35 * yy**2)
        if caso == "cadarco":
            # quatro amostras por ponto, para o contorno do cadarço não ficar serrilhado
            Z = []
            for ox, oy in ((0.125, 0.375), (0.375, 0.875), (0.625, 0.125), (0.875, 0.625)):
                Z.append(I.copy())
                bola(Z[-1], cam, M, foc, W, H, 0.0, True, PAN, ox, oy)
            I = sum(Z) / 4
        else:
            bola(I, cam, M, foc, W, H, -0.034 * k / sub if caso == "giro" else 0.0, False, PAN, 0.5, 0.5)
        I = 1 - (1 - I) * np.exp(-1.25 * B2)
        o = (np.clip(I, 0, 1) * 255 + 0.5).astype(np.uint8)
        if foto:
            from PIL import Image

            Image.fromarray(o).save(sai)
        else:
            ff.stdin.write(o.tobytes())
    if not foto:
        ff.stdin.close()
        ff.wait()

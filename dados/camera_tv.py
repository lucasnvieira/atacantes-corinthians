"""Posição, direção e zoom da câmera da TV em quatro pênaltis do Yuri Alberto, pelas linhas da área e pelas traves.
x: metros à direita de quem ataca; y: altura; z: distância da linha do gol. Só medidas: nenhum quadro é guardado."""

import numpy as np, json, sys
from scipy.optimize import least_squares

T, P, G, A = 3.66, 9.16, 20.16, 2.44
tr = lambda s, b, t: [(b, (s * T, 0, 0)), (t, (s * T, A, 0))]
Q = {
    46: tr(-1, (424, 600), (422, 434))
    + tr(1, (676, 536), (676, 398))
    + [((510, 680), (-P, 0, 5.5)), ((1086, 518), (P, 0, 5.5)), ((728, 890), (-G, 0, 16.5))],
    85: tr(-1, (350, 564), (348, 422))
    + tr(1, (598, 506), (596, 374))
    + [((434, 644), (-P, 0, 5.5)), ((998, 484), (P, 0, 5.5)), ((648, 852), (-G, 0, 16.5)), ((1794, 444), (G, 0, 16.5))],
    68: tr(-1, (500, 542), (500, 376))
    + tr(1, (776, 480), (776, 332))
    + [((592, 634), (-P, 0, 5.5)), ((1230, 466), (P, 0, 5.5)), ((834, 874), (-G, 0, 16.5))],
    41: tr(1, (1442, 686), (1440, 524))
    + tr(-1, (1200, 630), (1200, 494))
    + [((1370, 762), (P, 0, 5.5)), ((808, 614), (-P, 0, 5.5)), ((1168, 970), (G, 0, 16.5)), ((10, 586), (-G, 0, 16.5))],
}


def proj(c, X):
    """c = [x,y,z da câmera, giro, inclinação, tombo, zoom]"""
    X = np.atleast_2d(np.array(X, float)) - c[:3]
    cy, sy, cp, sp, cr, sr = np.cos(c[3]), np.sin(c[3]), np.cos(c[4]), np.sin(c[4]), np.cos(c[5]), np.sin(c[5])
    f = np.array([sy * cp, sp, -cy * cp])
    r = np.array([cy, 0, sy])
    u = np.cross(r, f)
    r, u = r * cr + u * sr, u * cr - r * sr
    d = X @ f
    return np.stack([960 + c[6] * 1000 * (X @ r) / d, 540 - c[6] * 1000 * (X @ u) / d], 1)


def resolve(k):
    uv = np.array([a for a, _ in Q[k]], float)
    W = [b for _, b in Q[k]]
    b = None
    lado = 1 if k == 41 else -1
    for d in (40, 60, 80):
        for h in (15, 25):
            for z in (5, 20, 40):
                p = np.array([lado * d, h, z])
                v = np.array([0, 0, 5]) - p
                i = [*p, np.arctan2(v[0], -v[2]), np.arctan2(v[1], np.hypot(v[0], v[2])), 0, 2.5]
                try:
                    r = least_squares(
                        lambda c: (proj(c, W) - uv).ravel(), i, x_scale=[10, 10, 10, 0.1, 0.1, 0.05, 1], loss="soft_l1", f_scale=2
                    )
                except Exception:
                    continue
                if r.x[1] > 0 and (b is None or r.cost < b.cost):
                    b = r
    return b.x, np.linalg.norm(proj(b.x, W) - uv, axis=1)


if __name__ == "__main__":
    out = {}
    for k in Q:
        c, e = resolve(k)
        out[k] = [round(float(x), 5) for x in c]
        print(
            k,
            "câmera",
            c[:3].round(1),
            "zoom",
            c[6].round(2),
            "erro px médio %.1f pior %.1f" % (e.mean(), e.max()),
            "marca do pênalti em",
            proj(c, [0, 0.11, 11]).round(0)[0],
            "altura de 1,83 m =",
            (proj(c, [0, 0, 11]) - proj(c, [0, 1.83, 11]))[0, 1].round(0),
            "px",
        )
    if len(sys.argv) > 1:
        json.dump(out, open(sys.argv[1], "w"))

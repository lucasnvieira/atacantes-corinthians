"""A bola de futebol clássica: 12 pentágonos pretos e 20 hexágonos brancos (um icosaedro com as pontas cortadas), vista de lado."""

import numpy as np
from manim import *

F = (1 + 5**0.5) / 2
IC = np.array(
    [(0, a, b * F) for a in (-1, 1) for b in (-1, 1)]
    + [(a, b * F, 0) for a in (-1, 1) for b in (-1, 1)]
    + [(b * F, 0, a) for a in (-1, 1) for b in (-1, 1)],
    float,
)
IC /= np.linalg.norm(IC[0])


def gira(e, a):
    e = np.array(e, float) / np.linalg.norm(e)
    K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


def _base():
    """um pentágono quase de frente, levemente virado, para aparecer inteiro com os vizinhos em volta"""
    z = IC[0]
    e = np.cross(z, [0, 0, 1])
    M = gira(e, np.arccos(z[2])) if np.linalg.norm(e) > 1e-6 else np.eye(3)
    return gira([0, 1, 0], 0.2) @ gira([1, 0, 0], -0.24) @ M


def _arco(p, q, n=9):
    t = np.linspace(0, 1, n)[:, None]
    v = p * (1 - t) + q * t
    return v / np.linalg.norm(v, axis=1)[:, None]


def bola(r=0.3, claro="#f4f3ef", escuro="#17171a", costura="#8d8c88"):
    V_ = IC @ _base().T
    D = np.linalg.norm(V_[:, None] - V_[None], axis=2)
    viz = [[j for j in range(12) if 0.01 < D[i, j] < 1.1] for i in range(12)]
    c = lambda i, j: V_[i] * 2 / 3 + V_[j] / 3
    g = VGroup(Circle(r, stroke_width=0, fill_color=claro, fill_opacity=1))
    rim = 1

    def plano(P):
        o = []
        for p in P:
            n = np.hypot(p[0], p[1])
            o.append(np.array([p[0], p[1], 0]) * r * rim if p[2] >= 0 else np.array([p[0] / n, p[1] / n, 0]) * r * rim)
        return o

    for i in range(12):
        for j in viz[i]:
            if j > i:
                A = _arco(c(i, j), c(j, i))
                A = A[A[:, 2] > 0.16]
                if len(A) > 1:
                    g.add(VMobject(stroke_color=costura, stroke_width=max(1.1, r * 3.2)).set_points_as_corners(plano(A)))
    for i in range(12):
        z = V_[i]
        ref = np.cross(z, [0.3, 0.5, 0.8])
        ref /= np.linalg.norm(ref)
        y = np.cross(z, ref)
        L = sorted(viz[i], key=lambda j: np.arctan2(V_[j] @ y, V_[j] @ ref))
        P = np.vstack([_arco(c(i, L[k]), c(i, L[(k + 1) % 5]))[:-1] for k in range(5)])
        if (P[:, 2] > 0).sum() < 3:
            continue
        q = plano(P)
        g.add(VMobject(stroke_width=0, fill_color=escuro, fill_opacity=1).set_points_as_corners(q + [q[0]]))
    for k in range(7):
        g.add(
            Annulus(inner_radius=r * (0.72 + 0.04 * k), outer_radius=r, stroke_width=0, fill_color="#000000", fill_opacity=0.055)
        )
    return g

"""Mede de onde saiu o chute, usando as linhas da área como régua.

Cada quadro tem pontos de medida oficial conhecida (traves, cantos da pequena e da
grande área, encontro da meia-lua com a área). Eles ligam a imagem ao campo por uma
transformação de plano; aplicada ao pé de quem chuta, ela dá a posição em metros.
x: metros a partir do meio do gol, à direita de quem ataca. z: distância da linha.
"""

import numpy as np

T, P, G, M = 3.66, 9.16, 20.16, 7.31
# clipe: ([(pixel, campo)...], pé de quem chuta)
Q = {
    19: (
        [
            ((1009, 262), (-T, 0)),
            ((1124, 230), (T, 0)),
            ((1042, 299), (-P, 5.5)),
            ((1148, 400), (-G, 16.5)),
            ((1330, 222), (P, 5.5)),
            ((1703, 197), (G, 16.5)),
        ],
        (1462, 256),
    ),
    63: (
        [
            ((590, 700), (-T, 0)),
            ((757, 740), (T, 0)),
            ((705, 792), (P, 5.5)),
            ((568, 933), (G, 16.5)),
            ((888, 772), (P, 0)),
            ((248, 823), (M, 16.5)),
        ],
        (648, 762),
    ),
    72: (
        [
            ((1235, 307), (-T, 0)),
            ((1367, 281), (T, 0)),
            ((1277, 354), (-P, 5.5)),
            ((1585, 281), (P, 5.5)),
            ((1405, 470), (-G, 16.5)),
        ],
        (1462, 331),
    ),
    77: (
        [
            ((1468, 1755), (-T, 0)),
            ((1647, 1792), (T, 0)),
            ((1621, 1863), (P, 5.5)),
            ((1205, 1738), (-P, 5.5)),
            ((1180, 1920), (M, 16.5)),
        ],
        (1300, 1942),
    ),
}


def plano(p):
    A = []
    for (u, v), (x, z) in p:
        A += [[u, v, 1, 0, 0, 0, -x * u, -x * v, -x], [0, 0, 0, u, v, 1, -z * u, -z * v, -z]]
    A = np.array(A, float)
    e = np.array([1 / 1000, 1 / 1000, 1, 1 / 1000, 1 / 1000, 1, 1 / 1000, 1 / 1000, 1])
    return np.linalg.svd(A * e)[2][-1].reshape(3, 3) * e.reshape(3, 3)


def leva(H, q):
    r = H @ [*q, 1]
    return r[:2] / r[2]


for k, (p, pe) in Q.items():
    H = plano(p)
    erro = max(np.linalg.norm(leva(H, a) - b) for a, b in p)
    print(k, "x=%.1f z=%.1f" % tuple(leva(H, pe)), "pior desvio nos pontos de medida: %.2f m" % erro)

import os
import numpy as np

D = os.environ.get("CMU", "cmu-mocap/data") + "/"


def ler(n):
    s = n.split("_")[0]
    L = open(f"{D}{int(s):03d}/{n}.bvh", errors="ignore").read().split("\n")
    J = []
    pil = []
    i = 0
    while not L[i].startswith("MOTION"):
        w = L[i].split()
        if w and w[0] in ("ROOT", "JOINT"):
            J.append(dict(n=w[1], p=pil[-1] if pil else -1, ch=0))
            cur = len(J) - 1
        elif w and w[0] == "End":
            J.append(dict(n="fim_" + J[pil[-1]]["n"], p=pil[-1], ch=0))
            cur = len(J) - 1
        elif w and w[0] == "OFFSET":
            J[cur]["o"] = np.array(list(map(float, w[1:4])))
        elif w and w[0] == "CHANNELS":
            J[cur]["ch"] = int(w[1])
        elif w and w[0] == "{":
            pil.append(cur)
        elif w and w[0] == "}":
            pil.pop()
        i += 1
    M = np.array([list(map(float, l.split())) for l in L[i + 3 :] if l.strip()])
    return J, M


def rot(a, e):
    a = np.radians(a)
    c, s = np.cos(a), np.sin(a)
    R = np.zeros((len(a), 3, 3))
    k = (e + 1) % 3
    m = (e + 2) % 3
    R[:, e, e] = 1
    R[:, k, k] = c
    R[:, m, m] = c
    R[:, k, m] = -s
    R[:, m, k] = s
    return R


ESC = 0.0254 / 0.45 * 1.0  # unidade do acervo -> metros


def fk(J, M):
    P = {}
    G = {}
    c = 0
    out = {}
    for i, j in enumerate(J):
        if j["ch"] == 6:
            t = M[:, c : c + 3]
            c += 3
        else:
            t = np.tile(j["o"], (len(M), 1))
        if j["ch"]:
            z, y, x = M[:, c], M[:, c + 1], M[:, c + 2]
            c += 3
            R = rot(z, 2) @ rot(y, 1) @ rot(x, 0)
        else:
            R = np.tile(np.eye(3), (len(M), 1, 1))
        if j["p"] < 0:
            P[i], G[i] = t, R
        else:
            q = j["p"]
            P[i] = P[q] + np.einsum("nij,nj->ni", G[q], t)
            G[i] = G[q] @ R
        out[j["n"]] = P[i] * ESC
        out["R_" + j["n"]] = G[i]
    return out
